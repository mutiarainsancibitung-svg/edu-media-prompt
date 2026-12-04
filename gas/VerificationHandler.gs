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

function handleAdminReviewPaymentVerification(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var verificationId = Number(payload.verificationId);
    var newStatus = String(payload.status || '').trim().toLowerCase();
    var adminNote = String(payload.adminNote || '').trim().slice(0, 500);
    if (!verificationId || ['approved', 'rejected'].indexOf(newStatus) === -1) {
      return jsonError('VALIDATION_ERROR', 'ID pengajuan atau keputusan verifikasi tidak valid.');
    }

    var updated = withDbLock(function () {
      return dbUpdateWhere('payment_verifications', function (row) {
        return Number(row.id) === verificationId;
      }, function (row) {
        row.status = newStatus;
        row.admin_note = adminNote;
        row.reviewed_by = String(auth.user.id);
        row.reviewed_at = formatWibDateTime();
        return row;
      });
    });

    if (!updated) {
      return jsonError('NOT_FOUND', 'Pengajuan verifikasi tidak ditemukan.');
    }

    writeAuditLog(auth.user.id, 'payment_verification_' + newStatus, null, {
      verification_id: verificationId,
      note: adminNote || null
    });

    return jsonOk({ id: verificationId, status: newStatus }, newStatus === 'approved'
      ? 'Pembayaran disetujui.'
      : 'Pengajuan pembayaran ditolak.');
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memperbarui status verifikasi.');
  }
}
