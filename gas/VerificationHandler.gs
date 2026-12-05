/**
 * Pengajuan verifikasi pembayaran publik dan proses review oleh administrator.
 */

function handleSubmitPaymentVerification(payload) {
  var fullName = String(payload.fullName || '').trim();
  var email = normalizeEmail(payload.email);
  var deviceName = String(payload.deviceName || '').trim();
  var institution = String(payload.institution || '').trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return jsonError('VALIDATION_ERROR', 'Nama lengkap harus 2 sampai 120 karakter.');
  }
  if (!isValidEmail(email)) {
    return jsonError('VALIDATION_ERROR', 'Format email tidak valid.');
  }
  if (deviceName.length < 2 || deviceName.length > 120) {
    return jsonError('VALIDATION_ERROR', 'Nama perangkat harus 2 sampai 120 karakter.');
  }
  if (institution.length < 2 || institution.length > 160) {
    return jsonError('VALIDATION_ERROR', 'Nama instansi harus 2 sampai 160 karakter.');
  }

  ensureSheetsExist();
  var existingPending = dbFindOne('payment_verifications', function (row) {
    return normalizeEmail(row.email) === email && String(row.status || '') === 'pending';
  });
  if (existingPending) {
    return jsonError('VERIFICATION_PENDING', 'Email ini masih memiliki pengajuan yang menunggu verifikasi admin.');
  }

  var proof = null;
  try {
    proof = savePaymentProofToDrive(payload.proofData, payload.proofMimeType, payload.proofFileName);
    var inserted = withDbLock(function () {
      ensureSheetsExist();
      return dbInsert('payment_verifications', {
        full_name: fullName,
        email: email,
        device_name: deviceName,
        institution: institution,
        proof_file_id: proof.fileId,
        proof_file_name: proof.fileName,
        proof_mime_type: proof.mimeType,
        proof_url: proof.webViewLink,
        status: 'pending',
        admin_note: '',
        reviewed_by: '',
        reviewed_at: '',
        created_at: formatWibDateTime()
      });
    });

    writeAuditLog('', 'payment_verification_submitted', null, {
      verification_id: Number(inserted.id),
      email: email
    });

    return jsonOk({
      id: Number(inserted.id),
      fullName: fullName,
      email: email,
      status: 'pending',
      createdAt: String(inserted.created_at || '')
    }, 'Bukti pembayaran berhasil dikirim dan menunggu verifikasi admin.');
  } catch (err) {
    if (proof && proof.fileId) deleteDriveFileSafely(proof.fileId);
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menyimpan pengajuan verifikasi pembayaran.');
  }
}

function ensureVerificationAccessCode(verification, adminUserId) {
  var targetEmail = normalizeEmail(verification.email);
  var targetName = String(verification.full_name || '').trim();
  var existingEnc = String(verification.issued_code_encrypted || '').trim();
  var existingCodeId = verification.issued_code_id ? Number(verification.issued_code_id) : null;

  var allCodes = dbReadAll('access_codes');
  var hashSet = {};
  var reusableCode = '';
  var reusableId = existingCodeId;

  for (var i = 0; i < allCodes.length; i++) {
    hashSet[String(allCodes[i].code_hash)] = true;
  }

  if (existingEnc) {
    var decodedStored = decryptAccessCode(existingEnc);
    if (decodedStored) {
      reusableCode = decodedStored;
      if (!reusableId) {
        var storedHash = hashAccessCode(decodedStored);
        for (var j = 0; j < allCodes.length; j++) {
          if (constantTimeEquals(String(allCodes[j].code_hash), storedHash)) {
            reusableId = Number(allCodes[j].id);
            break;
          }
        }
      }
    }
  }

  if (!reusableCode && targetEmail) {
    for (var k = 0; k < allCodes.length; k++) {
      var row = allCodes[k];
      if (
        normalizeEmail(row.assigned_email) === targetEmail &&
        String(row.status) === 'active' &&
        Number(row.used_count || 0) < Number(row.max_uses || 1)
      ) {
        var decExisting = decryptAccessCode(row.code_encrypted);
        if (decExisting) {
          reusableCode = decExisting;
          reusableId = Number(row.id);
          existingEnc = String(row.code_encrypted || '');
          break;
        }
      }
    }
  }

  if (reusableCode) {
    return {
      code: reusableCode,
      codeId: reusableId || '',
      codeEncrypted: existingEnc || encryptAccessCode(reusableCode),
      createdNew: false
    };
  }

  var freshCode = generateUniqueActivationCode(hashSet);
  var freshEnc = encryptAccessCode(freshCode);
  var inserted = dbInsert('access_codes', {
    code_hash: hashAccessCode(freshCode),
    code_encrypted: freshEnc,
    assigned_email: targetEmail,
    created_by: Number(adminUserId),
    expires_at: '',
    max_uses: '1',
    used_count: '0',
    used_by_user_id: '',
    used_at: '',
    status: 'active',
    created_at: formatWibDateTime(),
    assigned_name: targetName,
    max_devices: '',
    account_expires_at: ''
  });

  return {
    code: freshCode,
    codeId: Number(inserted.id),
    codeEncrypted: freshEnc,
    createdNew: true
  };
}

function handleAdminReviewPaymentVerification(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var verificationId = Number(payload.verificationId);
    var newStatus = String(payload.status || '').trim().toLowerCase();
    var adminNote = String(payload.adminNote || '').trim().slice(0, 500);
    if (!verificationId || ['approved', 'rejected'].indexOf(newStatus) === -1) {
      return jsonError('VALIDATION_ERROR', 'ID pengajuan atau keputusan verifikasi tidak valid.');
    }

    ensureSheetsExist();
    var verification = dbFindOne('payment_verifications', function (row) {
      return Number(row.id) === verificationId;
    });
    if (!verification) {
      return jsonError('NOT_FOUND', 'Pengajuan verifikasi tidak ditemukan.');
    }

    var reviewedAt = formatWibDateTime();
    var issued = null;

    var updated = withDbLock(function () {
      if (newStatus === 'approved') {
        issued = ensureVerificationAccessCode(verification, auth.user.id);
      }
      return dbUpdateWhere('payment_verifications', function (row) {
        return Number(row.id) === verificationId;
      }, function (row) {
        row.status = newStatus;
        row.admin_note = adminNote;
        row.reviewed_by = String(auth.user.id);
        row.reviewed_at = reviewedAt;
        if (issued) {
          row.issued_code_id = String(issued.codeId || '');
          row.issued_code_encrypted = issued.codeEncrypted;
        }
        return row;
      });
    });

    if (!updated) {
      return jsonError('NOT_FOUND', 'Pengajuan verifikasi tidak ditemukan.');
    }

    var emailSent = false;
    var emailError = '';
    var targetEmail = normalizeEmail(verification.email);
    var targetName = String(verification.full_name || 'Pengguna');
    var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
    var registrationUrl =
      baseUrl && issued && issued.code
        ? baseUrl +
          '/register?email=' +
          encodeURIComponent(targetEmail) +
          '&code=' +
          encodeURIComponent(issued.code) +
          '&name=' +
          encodeURIComponent(targetName)
        : '';

    try {
      sendPaymentVerificationDecisionEmail({
        to: targetEmail,
        fullName: targetName,
        status: newStatus,
        adminNote: adminNote,
        reviewedAt: reviewedAt,
        appName: getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME),
        accessCode: issued ? issued.code : '',
        registrationUrl: registrationUrl,
        loginUrl: baseUrl ? baseUrl + '/login' : '',
        verificationUrl: baseUrl ? baseUrl + '/verification' : ''
      });
      emailSent = true;
    } catch (mailErr) {
      emailError = mailErr.message || String(mailErr);
    }

    withDbLock(function () {
      return dbUpdateWhere('payment_verifications', function (row) {
        return Number(row.id) === verificationId;
      }, function (row) {
        row.decision_email_sent = emailSent ? '1' : '0';
        row.decision_email_error = emailError;
        row.decision_email_sent_at = emailSent ? reviewedAt : '';
        return row;
      });
    });

    writeAuditLog(auth.user.id, 'payment_verification_' + newStatus, null, {
      verification_id: verificationId,
      email: String(verification.email || ''),
      issued_code_id: issued ? Number(issued.codeId || 0) : null,
      email_sent: emailSent,
      email_error: emailError || null,
      note: adminNote || null
    });

    var decisionMessage = newStatus === 'approved'
      ? 'Pembayaran disetujui. Kode aktivasi: ' + (issued ? issued.code : '-') + '.'
      : 'Pengajuan pembayaran ditolak.';
    return jsonOk({
      id: verificationId,
      status: newStatus,
      email: targetEmail,
      accessCode: issued ? issued.code : '',
      issuedCodeId: issued && issued.codeId ? Number(issued.codeId) : null,
      registrationUrl: registrationUrl,
      emailSent: emailSent,
      emailError: emailError
    }, emailSent
      ? decisionMessage + ' Email keputusan telah dikirim ke pengguna.'
      : decisionMessage + ' Status & kode tersimpan, tetapi email gagal dikirim.');
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memperbarui status verifikasi.');
  }
}
