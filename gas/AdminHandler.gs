/**
 * Handler Dashboard Administrator: kelola pengguna, kode aktivasi tunggal & massal,
 * lihat/ekspor kode, backup Google Drive, reset password via email, reset perangkat,
 * log aktivitas, dan pengaturan branding/logo ke Google Drive.
 */

function handleAdminDashboard(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    ensureSheetsExist();
    var readOpts = { bypassCache: Boolean(payload.forceRefresh) };
    if (readOpts.bypassCache) {
      _MEM_TABLES = {};
    }
    var allUsers = dbReadAll('users', readOpts);
    var allDevices = dbReadAll('device_bindings', readOpts);
    var allCodes = dbReadAll('access_codes', readOpts);
    var allVerifications = dbReadAll('payment_verifications', readOpts);
    var settingsMap = getAllAppSettingsMap(readOpts);
    var allLogs = dbReadTail('audit_logs', 100, readOpts);
    var globalDeviceLimit = getGlobalDeviceLimit(settingsMap);
    var schemaStatus = checkDatabaseSchemaSyncStatus(readOpts.bypassCache);
    var emailQuotaRemaining = null;
    var emailQuotaError = '';
    try {
      emailQuotaRemaining = Number(MailApp.getRemainingDailyQuota());
      if (isNaN(emailQuotaRemaining)) emailQuotaRemaining = null;
    } catch (quotaErr) {
      emailQuotaError = quotaErr.message || String(quotaErr);
    }

    var userById = {};
    var referralCounts = {};
    var activeDevicesByUser = {};
    var normalUsers = [];
    var totalUsers = 0;
    var activeUsers = 0;
    var totalReferrals = 0;
    var activeDevices = 0;

    for (var i = 0; i < allUsers.length; i++) {
      var u = allUsers[i];
      userById[String(u.id)] = u;
      if (String(u.role) === 'user' && String(u.referred_by_user_id || '').trim() !== '') {
        var refId = String(u.referred_by_user_id);
        referralCounts[refId] = (referralCounts[refId] || 0) + 1;
        totalReferrals++;
      }
    }

    for (var d = 0; d < allDevices.length; d++) {
      var dev = allDevices[d];
      if (String(dev.is_active) === '1') {
        var owner = userById[String(dev.user_id)];
        if (owner && String(owner.role) === 'user') {
          var uidKey = String(dev.user_id);
          if (!activeDevicesByUser[uidKey]) activeDevicesByUser[uidKey] = [];
          activeDevicesByUser[uidKey].push({
            id: Number(dev.id),
            label: String(dev.device_label || 'Browser'),
            browser: String(dev.browser || ''),
            os: String(dev.operating_system || ''),
            type: String(dev.device_type || ''),
            lastSeenAt: String(dev.last_seen_at || ''),
            createdAt: String(dev.first_seen_at || dev.created_at || '')
          });
          activeDevices++;
        }
      }
    }

    for (var k = 0; k < allUsers.length; k++) {
      var usr = allUsers[k];
      if (String(usr.role) !== 'user') continue;
      totalUsers++;
      if (String(usr.status) === 'active') activeUsers++;
      var uidStr = String(usr.id);
      var userDevices = activeDevicesByUser[uidStr] || [];
      userDevices.sort(function (a, b) {
        return String(b.lastSeenAt || b.createdAt).localeCompare(String(a.lastSeenAt || a.createdAt));
      });
      var customLimit = getUserCustomDeviceLimit(usr, settingsMap);
      var effLimit = customLimit !== null ? customLimit : globalDeviceLimit;
      var acctExpStr = String(usr.expires_at || '');
      var acctExpDate = parseWibDateTime(acctExpStr);
      var acctIsExpired = Boolean(acctExpDate && acctExpDate.getTime() <= Date.now());

      normalUsers.push({
        id: Number(usr.id),
        name: String(usr.name || ''),
        email: String(usr.email || ''),
        status: String(usr.status || 'active'),
        mustChangePassword: String(usr.must_change_password) === '1',
        referralCode: String(usr.referral_code || ''),
        referralCount: referralCounts[uidStr] || 0,
        expiresAt: acctExpStr,
        isExpired: acctIsExpired,
        createdAt: String(usr.created_at || ''),
        lastLoginAt: String(usr.last_login_at || ''),
        device: userDevices[0] || null,
        devices: userDevices,
        deviceCount: userDevices.length,
        customDeviceLimit: customLimit,
        effectiveDeviceLimit: effLimit
      });
    }

    normalUsers.sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    var availableCodes = 0;
    var nowMs = Date.now();
    var codeItems = [];
    var codeById = {};
    var codeByAssignedEmail = {};
    for (var c = 0; c < allCodes.length; c++) {
      var codeRow = allCodes[c];
      codeById[String(codeRow.id)] = codeRow;
      var assignedKey = normalizeEmail(codeRow.assigned_email);
      if (assignedKey) {
        var existingByMail = codeByAssignedEmail[assignedKey];
        if (!existingByMail || String(codeRow.status) === 'active' || Number(codeRow.id) > Number(existingByMail.id)) {
          codeByAssignedEmail[assignedKey] = codeRow;
        }
      }
      var expDate = parseWibDateTime(codeRow.expires_at);
      var isExpired = expDate && expDate.getTime() <= nowMs;
      var status = String(codeRow.status || 'active');
      if (status === 'active' && Number(codeRow.used_count || 0) < Number(codeRow.max_uses || 1) && !isExpired) {
        availableCodes++;
      }
      var creator = userById[String(codeRow.created_by)] || null;
      var usedBy = userById[String(codeRow.used_by_user_id)] || null;
      codeItems.push({
        id: Number(codeRow.id),
        assignedEmail: String(codeRow.assigned_email || ''),
        assignedName: String(codeRow.assigned_name || ''),
        maxDevices:
          codeRow.max_devices !== undefined && String(codeRow.max_devices).trim() !== ''
            ? normalizeDeviceLimit(codeRow.max_devices, null)
            : null,
        accountExpiresAt: String(codeRow.account_expires_at || ''),
        expiresAt: String(codeRow.expires_at || ''),
        maxUses: Number(codeRow.max_uses || 1),
        usedCount: Number(codeRow.used_count || 0),
        usedByUserId: codeRow.used_by_user_id ? Number(codeRow.used_by_user_id) : null,
        usedByEmail: usedBy ? String(usedBy.email) : '',
        usedByName: usedBy ? String(usedBy.name) : '',
        usedAt: String(codeRow.used_at || ''),
        status: status,
        effectiveStatus: status === 'active' && isExpired ? 'expired' : status,
        createdAt: String(codeRow.created_at || ''),
        creatorEmail: creator ? String(creator.email) : ''
      });
    }

    codeItems.sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    var pendingVerifications = 0;
    var verificationItems = [];
    for (var v = 0; v < allVerifications.length; v++) {
      var verification = allVerifications[v];
      var verificationStatus = String(verification.status || 'pending');
      if (verificationStatus === 'pending') pendingVerifications++;
      var reviewer = userById[String(verification.reviewed_by)] || null;

      var matchedCodeRow = null;
      var resolvedIssuedCode = '';
      if (verification.issued_code_id && codeById[String(verification.issued_code_id)]) {
        matchedCodeRow = codeById[String(verification.issued_code_id)];
      }
      if (verification.issued_code_encrypted) {
        try {
          resolvedIssuedCode = decryptAccessCode(verification.issued_code_encrypted);
        } catch (decErr) {
          resolvedIssuedCode = '';
        }
      }
      if (!matchedCodeRow && verificationStatus === 'approved') {
        matchedCodeRow = codeByAssignedEmail[normalizeEmail(verification.email)] || null;
      }
      if (!resolvedIssuedCode && matchedCodeRow && matchedCodeRow.code_encrypted) {
        try {
          resolvedIssuedCode = decryptAccessCode(matchedCodeRow.code_encrypted);
        } catch (decErr2) {
          resolvedIssuedCode = '';
        }
      }

      verificationItems.push({
        id: Number(verification.id),
        fullName: String(verification.full_name || ''),
        email: String(verification.email || ''),
        deviceName: String(verification.device_name || ''),
        institution: String(verification.institution || ''),
        proofFileName: String(verification.proof_file_name || ''),
        proofMimeType: String(verification.proof_mime_type || ''),
        proofUrl: String(verification.proof_url || ''),
        status: verificationStatus,
        adminNote: String(verification.admin_note || ''),
        reviewedBy: reviewer ? String(reviewer.email || '') : '',
        reviewedAt: String(verification.reviewed_at || ''),
        decisionEmailSent: String(verification.decision_email_sent || '') === '1',
        decisionEmailError: String(verification.decision_email_error || ''),
        decisionEmailSentAt: String(verification.decision_email_sent_at || ''),
        issuedCode: resolvedIssuedCode,
        issuedCodeId: matchedCodeRow ? Number(matchedCodeRow.id) : (verification.issued_code_id ? Number(verification.issued_code_id) : null),
        issuedCodeStatus: matchedCodeRow ? String(matchedCodeRow.status || '') : '',
        issuedCodeUsed: matchedCodeRow ? Number(matchedCodeRow.used_count || 0) > 0 : false,
        createdAt: String(verification.created_at || '')
      });
    }
    verificationItems.sort(function (a, b) {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    allLogs.sort(function (a, b) {
      return String(b.created_at).localeCompare(String(a.created_at));
    });
    var logItems = [];
    for (var l = 0; l < Math.min(allLogs.length, 40); l++) {
      var lg = allLogs[l];
      var actor = userById[String(lg.actor_user_id)] || null;
      logItems.push({
        id: Number(lg.id),
        action: String(lg.action || ''),
        actorEmail: actor ? String(actor.email) : 'Sistem',
        targetUserId: lg.target_user_id ? Number(lg.target_user_id) : null,
        metadata: String(lg.metadata || ''),
        createdAt: String(lg.created_at || '')
      });
    }

    return jsonOk({
      admin: sanitizeUserPayload(auth.user, 0),
      appBaseUrl: getAllowedAppBaseUrl('', settingsMap),
      schemaStatus: schemaStatus,
      devicePolicy: {
        maxDevicesPerUser: globalDeviceLimit,
        options: [1, 2, 3, 5, 0]
      },
      emailQuota: {
        available: emailQuotaRemaining !== null,
        remaining: emailQuotaRemaining,
        checkedAt: formatWibDateTime(),
        status: emailQuotaRemaining === null
          ? 'unavailable'
          : emailQuotaRemaining <= 0
          ? 'empty'
          : emailQuotaRemaining <= 10
          ? 'low'
          : 'available',
        error: emailQuotaError
      },
      stats: {
        totalUsers: totalUsers,
        activeUsers: activeUsers,
        availableCodes: availableCodes,
        activeDevices: activeDevices,
        totalReferrals: totalReferrals,
        pendingVerifications: pendingVerifications
      },
      users: normalUsers.slice(0, 500),
      codes: codeItems.slice(0, 200),
      verifications: verificationItems.slice(0, 300),
      logs: logItems
    });
  } catch (err) {
    return jsonError(err.code || 'UNAUTHORIZED', err.message || 'Gagal memuat dashboard administrator.');
  }
}

function handleAdminCreateCode(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var assignedEmail = normalizeEmail(payload.assignedEmail);
    var days = parseInt(payload.expiresDays || '0', 10);
    if ([0, 1, 7, 30].indexOf(days) === -1) days = 0;

    if (assignedEmail && !isValidEmail(assignedEmail)) {
      return jsonError('VALIDATION_ERROR', 'Email tujuan kode tidak valid.');
    }

    return withDbLock(function () {
      var existing = dbReadAll('access_codes');
      var hashSet = {};
      for (var i = 0; i < existing.length; i++) {
        hashSet[String(existing[i].code_hash)] = true;
      }

      var code = generateUniqueActivationCode(hashSet);
      var expiresAt = days === 0 ? '' : addDaysToNow(days);
      var nowStr = formatWibDateTime();

      dbInsert('access_codes', {
        code_hash: hashAccessCode(code),
        code_encrypted: encryptAccessCode(code),
        assigned_email: assignedEmail,
        created_by: Number(auth.user.id),
        expires_at: expiresAt,
        max_uses: '1',
        used_count: '0',
        used_by_user_id: '',
        used_at: '',
        status: 'active',
        created_at: nowStr
      });

      var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
      var registrationUrl = baseUrl && assignedEmail
        ? baseUrl + '/register?email=' + encodeURIComponent(assignedEmail) + '&code=' + encodeURIComponent(code)
        : '';
      var verificationUrl = baseUrl ? baseUrl + '/verification' : '';
      var emailSent = false;
      var emailError = '';
      if (assignedEmail) {
        try {
          sendAccessInvitationEmail({
            to: assignedEmail,
            appName: getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME),
            accessCode: code,
            expiresLabel: expiresAt ? expiresAt + ' WIB' : 'Tanpa batas waktu',
            registrationUrl: registrationUrl,
            verificationUrl: verificationUrl
          });
          emailSent = true;
        } catch (mailErr) {
          emailError = mailErr.message || String(mailErr);
        }
      }

      writeAuditLog(auth.user.id, 'access_code_created', null, {
        assigned_email: assignedEmail || null,
        expires_days: days,
        email_sent: emailSent
      });

      return jsonOk(
        {
          code: code,
          assignedEmail: assignedEmail,
          expiresAt: expiresAt,
          registrationUrl: registrationUrl,
          emailSent: emailSent,
          emailError: emailError
        },
        assignedEmail && emailSent
          ? 'Kode dibuat. Link pendaftaran dan kode undangan telah dikirim ke email tujuan.'
          : 'Kode aktivasi berhasil dibuat dan dienkripsi.'
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal membuat kode aktivasi.');
  }
}

function handleAdminCreateBulkCodes(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var rawEmails = String(payload.bulkEmails || '').trim();
    var days = parseInt(payload.expiresDays || '0', 10);
    if ([0, 1, 7, 30].indexOf(days) === -1) days = 0;
    if (!rawEmails) {
      return jsonError('VALIDATION_ERROR', 'Masukkan minimal satu alamat email.');
    }

    var tokens = rawEmails.split(/[\s,;]+/).filter(Boolean);
    if (tokens.length > 200) {
      return jsonError('VALIDATION_ERROR', 'Maksimal 200 alamat email untuk satu kali generate.');
    }

    var emailMap = {};
    var invalidEmails = [];
    var duplicateCount = 0;
    for (var t = 0; t < tokens.length; t++) {
      var em = normalizeEmail(tokens[t]);
      if (!isValidEmail(em)) {
        invalidEmails.push(em);
        continue;
      }
      if (emailMap[em]) {
        duplicateCount++;
        continue;
      }
      emailMap[em] = true;
    }
    var uniqueEmails = Object.keys(emailMap);
    if (uniqueEmails.length === 0) {
      return jsonError('VALIDATION_ERROR', 'Tidak ada email valid. Gunakan satu email per baris atau pisahkan koma.');
    }

    return withDbLock(function () {
      var users = dbReadAll('users');
      var registeredSet = {};
      for (var u = 0; u < users.length; u++) {
        registeredSet[normalizeEmail(users[u].email)] = true;
      }

      var existingCodes = dbReadAll('access_codes');
      var hashSet = {};
      for (var c = 0; c < existingCodes.length; c++) {
        hashSet[String(existingCodes[c].code_hash)] = true;
      }

      var expiresAt = days === 0 ? '' : addDaysToNow(days);
      var nowStr = formatWibDateTime();
      var createdCodes = [];
      var recordsToInsert = [];
      var registeredSkipped = [];

      for (var i = 0; i < uniqueEmails.length; i++) {
        var targetEmail = uniqueEmails[i];
        if (registeredSet[targetEmail]) {
          registeredSkipped.push(targetEmail);
          continue;
        }
        var code = generateUniqueActivationCode(hashSet);
        var hash = hashAccessCode(code);
        hashSet[hash] = true;

        recordsToInsert.push({
          code_hash: hash,
          code_encrypted: encryptAccessCode(code),
          assigned_email: targetEmail,
          created_by: Number(auth.user.id),
          expires_at: expiresAt,
          max_uses: '1',
          used_count: '0',
          used_by_user_id: '',
          used_at: '',
          status: 'active',
          created_at: nowStr
        });
        createdCodes.push({ email: targetEmail, code: code });
      }

      if (recordsToInsert.length > 0) {
        dbInsertMany('access_codes', recordsToInsert);
      }

      var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
      var verificationUrl = baseUrl ? baseUrl + '/verification' : '';
      var appName = getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME);
      var remainingQuota = 100;
      try {
        if (typeof MailApp.getRemainingDailyQuota === 'function') {
          remainingQuota = MailApp.getRemainingDailyQuota();
        }
      } catch (quotaErr) {
        // Gunakan batas aman bawaan bila kuota tidak tersedia pada environment test.
      }
      var emailsSent = 0;
      var emailsFailed = 0;
      for (var e = 0; e < createdCodes.length; e++) {
        var invitation = createdCodes[e];
        invitation.registrationUrl = baseUrl
          ? baseUrl + '/register?email=' + encodeURIComponent(invitation.email) + '&code=' + encodeURIComponent(invitation.code)
          : '';
        invitation.emailSent = false;
        invitation.emailError = '';
        if (emailsSent >= remainingQuota) {
          invitation.emailError = 'Kuota email harian MailApp habis.';
          emailsFailed++;
          continue;
        }
        try {
          sendAccessInvitationEmail({
            to: invitation.email,
            appName: appName,
            accessCode: invitation.code,
            expiresLabel: expiresAt ? expiresAt + ' WIB' : 'Tanpa batas waktu',
            registrationUrl: invitation.registrationUrl,
            verificationUrl: verificationUrl
          });
          invitation.emailSent = true;
          emailsSent++;
        } catch (mailErr) {
          invitation.emailError = mailErr.message || String(mailErr);
          emailsFailed++;
        }
      }

      writeAuditLog(auth.user.id, 'bulk_access_codes_created', null, {
        created_count: createdCodes.length,
        registered_skipped_count: registeredSkipped.length,
        invalid_count: invalidEmails.length,
        duplicate_count: duplicateCount,
        emails_sent: emailsSent,
        emails_failed: emailsFailed
      });

      return jsonOk({
        createdCodes: createdCodes,
        summary: {
          generated: createdCodes.length,
          registered: registeredSkipped,
          invalidCount: invalidEmails.length,
          duplicateCount: duplicateCount,
          emailsSent: emailsSent,
          emailsFailed: emailsFailed
        }
      }, createdCodes.length + ' kode berhasil dibuat; ' + emailsSent + ' email undangan terkirim.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal membuat kode massal.');
  }
}

function handleAdminViewCode(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var codeId = Number(payload.codeId || 0);
    if (codeId < 1) return jsonError('VALIDATION_ERROR', 'ID kode aktivasi tidak valid.');

    return withDbLock(function () {
      var record = dbFindOne('access_codes', function (c) { return Number(c.id) === codeId; });
      if (!record) return jsonError('NOT_FOUND', 'Data kode aktivasi tidak ditemukan.');

      var plain = decryptAccessCode(record.code_encrypted);
      var reissued = false;
      if ((!plain || !constantTimeEquals(String(record.code_hash), hashAccessCode(plain))) &&
          (String(record.status) === 'active' || String(record.status) === 'used')) {
        var allCodes = dbReadAll('access_codes');
        var hashSet = {};
        for (var i = 0; i < allCodes.length; i++) hashSet[String(allCodes[i].code_hash)] = true;
        plain = generateUniqueActivationCode(hashSet);
        var enc = encryptAccessCode(plain);
        var newHash = hashAccessCode(plain);
        dbUpdateWhere(
          'access_codes',
          function (c) { return Number(c.id) === codeId; },
          function (c) { c.code_hash = newHash; c.code_encrypted = enc; return c; }
        );
        reissued = true;
        writeAuditLog(auth.user.id, 'access_code_reissued_on_view', record.used_by_user_id || null, { code_id: codeId });
      }

      if (!plain) {
        return jsonError('DECRYPT_ERROR', 'Kode tidak dapat didekripsi. Periksa APP_SECRET_KEY pada Script Properties.');
      }

      var usedBy = record.used_by_user_id
        ? dbFindOne('users', function (u) { return Number(u.id) === Number(record.used_by_user_id); })
        : null;

      writeAuditLog(auth.user.id, 'access_code_viewed', record.used_by_user_id || null, { code_id: codeId });
      return jsonOk({
        id: codeId,
        code: plain,
        reissued: reissued,
        assignedEmail: String(record.assigned_email || ''),
        usedByEmail: usedBy ? String(usedBy.email) : '',
        usedByName: usedBy ? String(usedBy.name) : '',
        usedCount: Number(record.used_count || 0)
      });
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal melihat kode aktivasi.');
  }
}

function handleAdminUpdateCodeExpiry(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var codeId = Number(payload.codeId || 0);
    var rawExpiry = String(payload.expiresAt || '').trim();
    if (codeId < 1) return jsonError('VALIDATION_ERROR', 'ID kode aktivasi tidak valid.');

    var expiryValue = '';
    if (rawExpiry !== '') {
      // Format YYYY-MM-DDTHH:mm atau YYYY-MM-DD HH:mm:ss
      var normalized = rawExpiry.indexOf('T') !== -1 ? rawExpiry.replace('T', ' ') + ':00' : rawExpiry;
      var parsed = parseWibDateTime(normalized);
      if (!parsed) return jsonError('VALIDATION_ERROR', 'Format tanggal kedaluwarsa tidak valid.');
      expiryValue = formatWibDateTime(parsed);
    }

    return withDbLock(function () {
      var record = dbFindOne('access_codes', function (c) { return Number(c.id) === codeId; });
      if (!record) return jsonError('NOT_FOUND', 'Kode aktivasi tidak ditemukan.');
      if (String(record.status) !== 'active' && String(record.status) !== 'used') {
        return jsonError('INVALID_STATUS', 'Masa berlaku hanya dapat diubah untuk kode active atau used.');
      }
      dbUpdateWhere(
        'access_codes',
        function (c) { return Number(c.id) === codeId; },
        function (c) { c.expires_at = expiryValue; return c; }
      );
      writeAuditLog(auth.user.id, 'access_code_expiry_updated', null, {
        code_id: codeId,
        assigned_email: String(record.assigned_email || ''),
        expires_at: expiryValue || null
      });
      return jsonOk(
        { expiresAt: expiryValue },
        expiryValue === ''
          ? 'Kode aktivasi diperbarui tanpa batas kedaluwarsa.'
          : 'Tanggal kedaluwarsa kode aktivasi berhasil diperbarui.'
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memperbarui masa berlaku kode.');
  }
}

function handleAdminRevokeCode(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var codeId = Number(payload.codeId || 0);
    return withDbLock(function () {
      dbUpdateWhere(
        'access_codes',
        function (c) { return Number(c.id) === codeId && String(c.status) === 'active' && Number(c.used_count || 0) === 0; },
        function (c) { c.status = 'revoked'; return c; }
      );
      writeAuditLog(auth.user.id, 'access_code_revoked', null, { code_id: codeId });
      return jsonOk(null, 'Kode yang belum digunakan telah dicabut.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal mencabut kode.');
  }
}

function handleAdminDeleteCode(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var codeId = Number(payload.codeId || 0);
    return withDbLock(function () {
      var rec = dbFindOne('access_codes', function (c) { return Number(c.id) === codeId; });
      if (!rec) return jsonError('NOT_FOUND', 'Kode aktivasi tidak ditemukan.');
      dbDeleteWhere('access_codes', function (c) { return Number(c.id) === codeId; });
      writeAuditLog(auth.user.id, 'access_code_deleted', rec.used_by_user_id || null, {
        code_id: codeId,
        assigned_email: String(rec.assigned_email || ''),
        used_count: Number(rec.used_count || 0),
        previous_status: String(rec.status || '')
      });
      return jsonOk(null, 'Data kode aktivasi berhasil dihapus.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menghapus kode.');
  }
}

function handleAdminToggleUser(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var userId = Number(payload.userId || 0);
    var newStatus = String(payload.newStatus || '');
    if (userId < 1 || (newStatus !== 'active' && newStatus !== 'suspended')) {
      return jsonError('VALIDATION_ERROR', 'Permintaan status pengguna tidak valid.');
    }

    return withDbLock(function () {
      var target = dbFindOne('users', function (u) { return Number(u.id) === userId && String(u.role) === 'user'; });
      if (!target) return jsonError('NOT_FOUND', 'Akun pengguna tidak ditemukan.');

      dbUpdateWhere(
        'users',
        function (u) { return Number(u.id) === userId; },
        function (u) { u.status = newStatus; return u; }
      );
      if (newStatus === 'suspended') {
        var nowStr = formatWibDateTime();
        dbUpdateWhere(
          'sessions',
          function (s) { return Number(s.user_id) === userId && String(s.revoked_at || '').trim() === ''; },
          function (s) { s.revoked_at = nowStr; return s; }
        );
      }
      writeAuditLog(auth.user.id, 'user_status_changed', userId, { status: newStatus });
      return jsonOk(null, newStatus === 'active' ? 'Akun pengguna diaktifkan.' : 'Akun pengguna dinonaktifkan.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal mengubah status pengguna.');
  }
}

/**
 * Reset password oleh admin: membuat password sementara, memaksa ganti password saat login,
 * mencabut sesi aktif, DAN mengirimkan email pemberitahuan ke email pengguna.
 */
function handleAdminResetPassword(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var userId = Number(payload.userId || 0);
    if (userId < 1) return jsonError('VALIDATION_ERROR', 'ID pengguna tidak valid.');

    return withDbLock(function () {
      var target = dbFindOne('users', function (u) { return Number(u.id) === userId && String(u.role) === 'user'; });
      if (!target) {
        return jsonError('NOT_FOUND', 'Akun tidak ditemukan atau bukan akun pengguna.');
      }

      var temporaryPassword = randomHex(10);
      var nowStr = formatWibDateTime();

      dbUpdateWhere(
        'users',
        function (u) { return Number(u.id) === userId; },
        function (u) {
          u.password_hash = hashPassword(temporaryPassword);
          u.must_change_password = '1';
          return u;
        }
      );

      dbUpdateWhere(
        'sessions',
        function (s) { return Number(s.user_id) === userId && String(s.revoked_at || '').trim() === ''; },
        function (s) { s.revoked_at = nowStr; return s; }
      );

      var emailSent = false;
      var emailError = '';
      try {
        var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
        sendAdminResetPasswordEmail({
          to: target.email,
          name: target.name,
          appName: getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME),
          temporaryPassword: temporaryPassword,
          loginUrl: baseUrl ? baseUrl + '/login' : ''
        });
        emailSent = true;
      } catch (mailErr) {
        emailError = mailErr.message;
      }

      writeAuditLog(auth.user.id, 'user_password_reset_by_admin', userId, {
        email: String(target.email),
        email_sent: emailSent
      });

      return jsonOk(
        {
          email: String(target.email),
          temporaryPassword: temporaryPassword,
          emailSent: emailSent,
          emailError: emailError
        },
        emailSent
          ? 'Password sementara dibuat dan telah dikirim langsung ke email pengguna.'
          : 'Password sementara dibuat, namun pengiriman email gagal. Salin password sementara secara manual.'
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal mereset password pengguna.');
  }
}

function handleAdminResetDevice(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var userId = Number(payload.userId || 0);
    var deviceId = Number(payload.deviceId || 0);
    return withDbLock(function () {
      var target = dbFindOne('users', function (u) { return Number(u.id) === userId && String(u.role) === 'user'; });
      if (!target) return jsonError('NOT_FOUND', 'Akun pengguna tidak ditemukan.');

      var nowStr = formatWibDateTime();
      if (deviceId > 0) {
        var devFound = dbFindOne('device_bindings', function (d) {
          return Number(d.id) === deviceId && Number(d.user_id) === userId && String(d.is_active) === '1';
        });
        if (!devFound) {
          return jsonError('NOT_FOUND', 'Perangkat aktif yang dipilih tidak ditemukan.');
        }
        dbUpdateWhere(
          'sessions',
          function (s) {
            return Number(s.user_id) === userId && Number(s.device_id) === deviceId && String(s.revoked_at || '').trim() === '';
          },
          function (s) { s.revoked_at = nowStr; return s; }
        );
        dbUpdateRowByIndex('device_bindings', devFound._rowIndex, function (d) {
          d.is_active = '0';
          return d;
        });
        writeAuditLog(auth.user.id, 'device_reset_by_admin', userId, { device_id: deviceId });
        return jsonOk(null, 'Perangkat "' + String(devFound.device_label || '#' + deviceId) + '" berhasil dilepas.');
      }

      dbUpdateWhere(
        'sessions',
        function (s) { return Number(s.user_id) === userId && String(s.revoked_at || '').trim() === ''; },
        function (s) { s.revoked_at = nowStr; return s; }
      );
      dbUpdateWhere(
        'device_bindings',
        function (d) { return Number(d.user_id) === userId && String(d.is_active) === '1'; },
        function (d) { d.is_active = '0'; return d; }
      );
      writeAuditLog(auth.user.id, 'device_reset_by_admin', userId, { scope: 'all' });
      return jsonOk(null, 'Semua ikatan perangkat pengguna direset. Pengguna dapat login dari perangkat baru.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal mereset perangkat.');
  }
}

function handleAdminUpdateDevicePolicy(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var hasGlobal = payload.maxDevicesPerUser !== undefined && payload.maxDevicesPerUser !== null && String(payload.maxDevicesPerUser).trim() !== '';
    var targetUserId = Number(payload.userId || 0);
    var hasUserLimit = targetUserId > 0 && payload.userDeviceLimit !== undefined;

    if (!hasGlobal && !hasUserLimit) {
      return jsonError('VALIDATION_ERROR', 'Pilih pengaturan batas perangkat yang ingin disimpan.');
    }

    return withDbLock(function () {
      var messages = [];

      if (hasGlobal) {
        var parsedGlobal = normalizeDeviceLimit(payload.maxDevicesPerUser, -1);
        if (parsedGlobal < 0) {
          return jsonError('VALIDATION_ERROR', 'Nilai batas perangkat global tidak valid.');
        }
        saveAppSetting('max_devices_per_user', String(parsedGlobal));
        writeAuditLog(auth.user.id, 'device_policy_updated', null, {
          max_devices_per_user: parsedGlobal
        });
        messages.push(
          parsedGlobal === 0
            ? 'Batas perangkat global diatur ke Tanpa Batas (multi-device).'
            : 'Batas perangkat global diatur maksimal ' + parsedGlobal + ' perangkat per akun.'
        );
      }

      if (hasUserLimit) {
        var target = dbFindOne('users', function (u) {
          return Number(u.id) === targetUserId && String(u.role) === 'user';
        });
        if (!target) {
          return jsonError('NOT_FOUND', 'Akun pengguna tidak ditemukan.');
        }
        var rawUserLimit = payload.userDeviceLimit;
        var updatedCustom = setUserDeviceLimit(targetUserId, rawUserLimit);
        if (updatedCustom === null) {
          writeAuditLog(auth.user.id, 'user_device_limit_updated', targetUserId, { mode: 'global' });
          messages.push('Batas perangkat ' + target.email + ' dikembalikan mengikuti pengaturan global.');
        } else {
          writeAuditLog(auth.user.id, 'user_device_limit_updated', targetUserId, {
            max_devices: updatedCustom
          });
          messages.push(
            updatedCustom === 0
              ? 'Akun ' + target.email + ' kini diizinkan login di Tanpa Batas perangkat.'
              : 'Akun ' + target.email + ' dibatasi maksimal ' + updatedCustom + ' perangkat.'
          );
        }
      }

      var currentGlobal = getGlobalDeviceLimit();
      return jsonOk(
        { maxDevicesPerUser: currentGlobal },
        messages.join(' ')
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memperbarui kebijakan perangkat.');
  }
}

function normalizeOptionalUserMaxDevicesStr(rawDevice) {
  if (rawDevice === null || rawDevice === undefined) return '';
  var s = String(rawDevice).trim().toLowerCase();
  if (!s || s === 'global' || s === 'ikut global' || s === 'ikut pengaturan global' || s === 'default') {
    return '';
  }
  var parsed = normalizeDeviceLimit(rawDevice, -1);
  if (parsed < 0) return '';
  return String(parsed);
}

function formatDeviceLimitText(maxDevicesStr, globalLimit) {
  if (!maxDevicesStr && maxDevicesStr !== '0') {
    return globalLimit === 0 ? 'Tanpa Batas (Global)' : globalLimit + ' Perangkat (Global)';
  }
  var n = Number(maxDevicesStr);
  return n === 0 ? 'Tanpa Batas' : n + ' Perangkat';
}

function resolveManualCodeString(rawCode, existingHashSet) {
  var trimmed = String(rawCode || '').trim().toUpperCase();
  if (!trimmed || trimmed.indexOf('AUTO') === 0) {
    var gen = generateUniqueActivationCode(existingHashSet);
    existingHashSet[hashAccessCode(gen)] = true;
    return gen;
  }
  var cleaned = trimmed.replace(/[^A-Z0-9\-_]/g, '');
  if (cleaned.length < 4 || cleaned.length > 64) {
    throw { code: 'VALIDATION_ERROR', message: 'Kode aktivasi kustom harus 4-64 karakter huruf/angka/tanda hubung.' };
  }
  var h = hashAccessCode(cleaned);
  if (existingHashSet[h]) {
    throw { code: 'CODE_EXISTS', message: 'Kode "' + cleaned + '" sudah terdaftar. Gunakan kode lain atau pilih Generate Otomatis.' };
  }
  existingHashSet[h] = true;
  return cleaned;
}

/**
 * Pendaftaran User Manual oleh Admin:
 * 1. Nama Lengkap, 2. Email, 3. Generate Kode, 4. Masa Berlaku, 5. Jumlah Device
 */
function handleAdminCreateUserManual(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var name = String(payload.name || '').trim();
    var email = normalizeEmail(payload.email);
    var rawCode = String(payload.accessCode || '');
    var rawExpiry = payload.expiresAt !== undefined && String(payload.expiresAt).trim() !== ''
      ? payload.expiresAt
      : payload.expiresDays;
    var maxDevicesStr = normalizeOptionalUserMaxDevicesStr(payload.maxDevices);
    var sendEmailFlag = payload.sendEmail !== false;

    if (name.length < 2 || name.length > 120) {
      return jsonError('VALIDATION_ERROR', 'Nama lengkap harus 2 sampai 120 karakter.');
    }
    if (!isValidEmail(email)) {
      return jsonError('VALIDATION_ERROR', 'Format email pengguna tidak valid.');
    }

    var expiresAtStr = parseExpiryInputToWib(rawExpiry);

    return withDbLock(function () {
      ensureSheetsExist();
      var allUsers = dbReadAll('users');
      var referralSet = {};
      for (var u = 0; u < allUsers.length; u++) {
        if (normalizeEmail(allUsers[u].email) === email) {
          return jsonError('EMAIL_EXISTS', 'Email "' + email + '" sudah terdaftar sebagai akun pengguna.');
        }
        if (allUsers[u].referral_code) {
          referralSet[String(allUsers[u].referral_code).toUpperCase()] = true;
        }
      }

      var allCodes = dbReadAll('access_codes');
      var hashSet = {};
      for (var c = 0; c < allCodes.length; c++) {
        hashSet[String(allCodes[c].code_hash)] = true;
      }

      var finalCode = resolveManualCodeString(rawCode, hashSet);
      var tempPassword = generateTemporaryPassword();
      var newReferralCode = generateUniqueReferralCode(referralSet);
      var nowStr = formatWibDateTime();

      var newUser = dbInsert('users', {
        name: name,
        email: email,
        referral_code: newReferralCode,
        referred_by_user_id: '',
        password_hash: hashPassword(tempPassword),
        must_change_password: '1',
        role: 'user',
        status: 'active',
        created_at: nowStr,
        last_login_at: '',
        max_devices: maxDevicesStr,
        expires_at: expiresAtStr
      });

      dbInsert('access_codes', {
        code_hash: hashAccessCode(finalCode),
        code_encrypted: encryptAccessCode(finalCode),
        assigned_email: email,
        created_by: Number(auth.user.id),
        expires_at: expiresAtStr,
        max_uses: '1',
        used_count: '1',
        used_by_user_id: String(newUser.id),
        used_at: nowStr,
        status: 'used',
        created_at: nowStr,
        assigned_name: name,
        max_devices: maxDevicesStr,
        account_expires_at: expiresAtStr
      });

      var globalLimit = getGlobalDeviceLimit();
      var deviceLimitLabel = formatDeviceLimitText(maxDevicesStr, globalLimit);
      var expiresLabel = expiresAtStr ? expiresAtStr + ' WIB' : 'Tanpa batas waktu';

      var emailSent = false;
      var emailError = '';
      if (sendEmailFlag) {
        try {
          var appName = getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME);
          var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
          var loginUrl = baseUrl ? baseUrl + '/login' : '';
          sendWelcomeAccountEmail({
            to: email,
            name: name,
            appName: appName,
            accessCode: finalCode,
            temporaryPassword: tempPassword,
            expiresLabel: expiresLabel,
            deviceLimitLabel: deviceLimitLabel,
            loginUrl: loginUrl
          });
          emailSent = true;
        } catch (mailErr) {
          emailError = mailErr.message || String(mailErr);
        }
      }

      writeAuditLog(auth.user.id, 'user_manual_registered_by_admin', newUser.id, {
        email: email,
        expires_at: expiresAtStr || null,
        max_devices: maxDevicesStr || 'global',
        email_sent: emailSent
      });

      return jsonOk(
        {
          id: Number(newUser.id),
          name: name,
          email: email,
          code: finalCode,
          temporaryPassword: tempPassword,
          expiresAt: expiresAtStr,
          expiresLabel: expiresLabel,
          maxDevices: maxDevicesStr === '' ? null : Number(maxDevicesStr),
          deviceLimitLabel: deviceLimitLabel,
          emailSent: emailSent,
          emailError: emailError
        },
        'Pengguna "' + name + '" berhasil didaftarkan.'
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal mendaftarkan pengguna manual.');
  }
}

/**
 * Generate & Daftarkan User Massal (dari Upload Template Excel ber-trigger atau daftar form).
 * Menggunakan batch write dbInsertMany untuk kecepatan tinggi.
 */
function handleAdminBulkRegisterUsers(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var rawEntries = Array.isArray(payload.entries) ? payload.entries : [];
    var sendEmails = Boolean(payload.sendEmails);

    if (rawEntries.length === 0) {
      return jsonError('VALIDATION_ERROR', 'Daftar pengguna kosong. Unggah file Excel atau masukkan minimal 1 baris data.');
    }
    if (rawEntries.length > 200) {
      return jsonError('VALIDATION_ERROR', 'Maksimal 200 pengguna untuk satu kali proses massal.');
    }

    return withDbLock(function () {
      ensureSheetsExist();
      var existingUsers = dbReadAll('users');
      var emailExistsSet = {};
      var referralSet = {};
      for (var u = 0; u < existingUsers.length; u++) {
        emailExistsSet[normalizeEmail(existingUsers[u].email)] = true;
        if (existingUsers[u].referral_code) {
          referralSet[String(existingUsers[u].referral_code).toUpperCase()] = true;
        }
      }

      var existingCodes = dbReadAll('access_codes');
      var hashSet = {};
      for (var c = 0; c < existingCodes.length; c++) {
        hashSet[String(existingCodes[c].code_hash)] = true;
      }

      var nextUserId = dbNextId('users');
      var nextCodeId = dbNextId('access_codes');
      var nowStr = formatWibDateTime();
      var globalLimit = getGlobalDeviceLimit();

      var usersBatch = [];
      var codesBatch = [];
      var results = [];
      var createdMetaList = [];
      var createdCount = 0;
      var skippedCount = 0;
      var seenBatchEmail = {};
      var pbkdf2Iterations = rawEntries.length > 5 ? 1000 : 8000;

      for (var i = 0; i < rawEntries.length; i++) {
        var row = rawEntries[i] || {};
        var name = String(row.name || '').trim();
        var email = normalizeEmail(row.email);
        var rawCode = String(row.accessCode || '');
        var rawExpiry = row.expiresAt !== undefined && String(row.expiresAt).trim() !== ''
          ? row.expiresAt
          : row.expiresDays;
        var maxDevicesStr = normalizeOptionalUserMaxDevicesStr(row.maxDevices);

        if (!name && !email) continue;

        if (name.length < 2 || !isValidEmail(email)) {
          skippedCount++;
          results.push({
            name: name || '-',
            email: email || '-',
            code: '',
            temporaryPassword: '',
            expiresAt: '',
            expiresLabel: '-',
            deviceLimitLabel: '-',
            status: 'skipped',
            note: 'Nama atau format email tidak valid',
            emailSent: false
          });
          continue;
        }

        if (emailExistsSet[email] || seenBatchEmail[email]) {
          skippedCount++;
          results.push({
            name: name,
            email: email,
            code: '',
            temporaryPassword: '',
            expiresAt: '',
            expiresLabel: '-',
            deviceLimitLabel: '-',
            status: 'skipped',
            note: 'Email sudah terdaftar atau duplikat di file',
            emailSent: false
          });
          continue;
        }

        var expiresAtStr = '';
        try {
          expiresAtStr = parseExpiryInputToWib(rawExpiry);
        } catch (expErr) {
          skippedCount++;
          results.push({
            name: name,
            email: email,
            code: '',
            temporaryPassword: '',
            expiresAt: '',
            expiresLabel: '-',
            deviceLimitLabel: '-',
            status: 'skipped',
            note: expErr.message || 'Format masa berlaku tidak valid',
            emailSent: false
          });
          continue;
        }

        var finalCode = '';
        try {
          finalCode = resolveManualCodeString(rawCode, hashSet);
        } catch (codeErr) {
          skippedCount++;
          results.push({
            name: name,
            email: email,
            code: String(rawCode || ''),
            temporaryPassword: '',
            expiresAt: '',
            expiresLabel: '-',
            deviceLimitLabel: '-',
            status: 'skipped',
            note: codeErr.message || 'Kode aktivasi konflik',
            emailSent: false
          });
          continue;
        }

        seenBatchEmail[email] = true;
        emailExistsSet[email] = true;

        var assignedUserId = nextUserId++;
        var assignedCodeId = nextCodeId++;
        var tempPassword = generateTemporaryPassword();
        var referralCode = generateUniqueReferralCode(referralSet);
        referralSet[referralCode] = true;

        usersBatch.push({
          id: String(assignedUserId),
          name: name,
          email: email,
          referral_code: referralCode,
          referred_by_user_id: '',
          password_hash: hashPassword(tempPassword, pbkdf2Iterations),
          must_change_password: '1',
          role: 'user',
          status: 'active',
          created_at: nowStr,
          last_login_at: '',
          max_devices: maxDevicesStr,
          expires_at: expiresAtStr
        });

        codesBatch.push({
          id: String(assignedCodeId),
          code_hash: hashAccessCode(finalCode),
          code_encrypted: encryptAccessCode(finalCode),
          assigned_email: email,
          created_by: Number(auth.user.id),
          expires_at: expiresAtStr,
          max_uses: '1',
          used_count: '1',
          used_by_user_id: String(assignedUserId),
          used_at: nowStr,
          status: 'used',
          created_at: nowStr,
          assigned_name: name,
          max_devices: maxDevicesStr,
          account_expires_at: expiresAtStr
        });

        var devLabel = formatDeviceLimitText(maxDevicesStr, globalLimit);
        var expLabel = expiresAtStr ? expiresAtStr + ' WIB' : 'Tanpa Batas';
        var resultEntry = {
          userId: assignedUserId,
          name: name,
          email: email,
          code: finalCode,
          temporaryPassword: tempPassword,
          expiresAt: expiresAtStr,
          expiresLabel: expLabel,
          deviceLimitLabel: devLabel,
          status: 'created',
          note: 'Akun aktif siap digunakan',
          emailSent: false
        };
        createdMetaList.push(resultEntry);
        results.push(resultEntry);
        createdCount++;
      }

      if (usersBatch.length > 0) {
        dbInsertMany('users', usersBatch);
        dbInsertMany('access_codes', codesBatch);
      }

      var emailsSent = 0;
      if (sendEmails && createdMetaList.length > 0) {
        var remainingQuota = 100;
        try {
          if (typeof MailApp.getRemainingDailyQuota === 'function') {
            remainingQuota = MailApp.getRemainingDailyQuota();
          }
        } catch (qErr) {
          // Abaikan jika mock/environment tidak punya getRemainingDailyQuota
        }
        var appName = getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME);
        var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
        var loginUrl = baseUrl ? baseUrl + '/login' : '';
        for (var m = 0; m < createdMetaList.length && emailsSent < remainingQuota; m++) {
          var item = createdMetaList[m];
          try {
            sendWelcomeAccountEmail({
              to: item.email,
              name: item.name,
              appName: appName,
              accessCode: item.code,
              temporaryPassword: item.temporaryPassword,
              expiresLabel: item.expiresLabel,
              deviceLimitLabel: item.deviceLimitLabel,
              loginUrl: loginUrl
            });
            item.emailSent = true;
            emailsSent++;
          } catch (mailErr) {
            item.note = 'Akun dibuat (email gagal: ' + (mailErr.message || 'kuota habis') + ')';
            break;
          }
        }
      }

      writeAuditLog(auth.user.id, 'bulk_users_registered_by_admin', null, {
        created_count: createdCount,
        skipped_count: skippedCount,
        emails_sent: emailsSent
      });

      return jsonOk(
        {
          results: results,
          summary: {
            createdCount: createdCount,
            skippedCount: skippedCount,
            emailsSent: emailsSent
          }
        },
        createdCount + ' pengguna berhasil didaftarkan' + (skippedCount > 0 ? ' (' + skippedCount + ' dilewati).' : '.')
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memproses pendaftaran massal.');
  }
}

function handleAdminUpdateUserExpiry(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var userId = Number(payload.userId || 0);
    if (userId < 1) return jsonError('VALIDATION_ERROR', 'ID pengguna tidak valid.');

    var expiresAtStr = parseExpiryInputToWib(
      payload.expiresAt !== undefined ? payload.expiresAt : payload.expiresDays
    );

    return withDbLock(function () {
      var target = dbFindOne('users', function (u) {
        return Number(u.id) === userId && String(u.role) === 'user';
      });
      if (!target) return jsonError('NOT_FOUND', 'Akun pengguna tidak ditemukan.');

      dbUpdateRowByIndex('users', target._rowIndex, function (row) {
        row.expires_at = expiresAtStr;
        return row;
      });
      writeAuditLog(auth.user.id, 'user_expiry_updated_by_admin', userId, {
        expires_at: expiresAtStr || null
      });
      return jsonOk(
        { expiresAt: expiresAtStr },
        expiresAtStr
          ? 'Masa berlaku ' + target.email + ' diperbarui hingga ' + expiresAtStr + ' WIB.'
          : 'Masa berlaku ' + target.email + ' diubah menjadi Tanpa Batas.'
      );
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memperbarui masa berlaku akun.');
  }
}

function handleAdminUpgradeDatabase(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var report = upgradeDatabaseSchema();
    writeAuditLog(auth.user.id, 'database_schema_upgraded', null, {
      schema_version: report.schemaVersion,
      migrated_device_overrides: report.migratedDeviceOverrides
    });
    return jsonOk(report, 'Struktur kolom dan isi database Google Sheets berhasil diperbarui.');
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal memperbarui struktur database.');
  }
}

function handleAdminDeleteUser(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var userId = Number(payload.userId || 0);
    return withDbLock(function () {
      var target = dbFindOne('users', function (u) { return Number(u.id) === userId && String(u.role) === 'user'; });
      if (!target) return jsonError('NOT_FOUND', 'Akun pengguna tidak ditemukan.');

      writeAuditLog(auth.user.id, 'user_deleted', null, {
        deleted_user_id: userId,
        deleted_user_email: String(target.email),
        deleted_user_name: String(target.name)
      });

      dbDeleteWhere('sessions', function (s) { return Number(s.user_id) === userId; });
      dbDeleteWhere('device_bindings', function (d) { return Number(d.user_id) === userId; });
      dbDeleteWhere('password_resets', function (r) { return Number(r.user_id) === userId; });
      deleteAppSetting('user_device_limit_' + String(userId));
      dbUpdateWhere(
        'access_codes',
        function (c) { return Number(c.used_by_user_id) === userId; },
        function (c) { c.used_by_user_id = ''; return c; }
      );
      dbDeleteWhere('users', function (u) { return Number(u.id) === userId && String(u.role) === 'user'; });

      return jsonOk(null, 'Akun pengguna ' + target.email + ' beserta sesi dan perangkat terkait berhasil dihapus.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menghapus pengguna.');
  }
}

function collectExportableCodeRows() {
  var allUsers = dbReadAll('users');
  var userById = {};
  for (var u = 0; u < allUsers.length; u++) {
    userById[String(allUsers[u].id)] = allUsers[u];
  }

  var allCodes = dbReadAll('access_codes');
  allCodes.sort(function (a, b) { return Number(a.id) - Number(b.id); });

  var hashSet = {};
  for (var h = 0; h < allCodes.length; h++) hashSet[String(allCodes[h].code_hash)] = true;

  var exportRows = [['Nomor', 'Email', 'Kode']];
  var num = 0;
  for (var i = 0; i < allCodes.length; i++) {
    var rec = allCodes[i];
    if (String(rec.status) !== 'active' && String(rec.status) !== 'used') continue;

    var code = decryptAccessCode(rec.code_encrypted);
    if (!code || !constantTimeEquals(String(rec.code_hash), hashAccessCode(code))) {
      code = generateUniqueActivationCode(hashSet);
      var newHash = hashAccessCode(code);
      hashSet[newHash] = true;
      var newEnc = encryptAccessCode(code);
      dbUpdateWhere(
        'access_codes',
        function (c) { return Number(c.id) === Number(rec.id); },
        function (c) { c.code_hash = newHash; c.code_encrypted = newEnc; return c; }
      );
      writeAuditLog(null, 'access_code_reissued_during_export', null, { code_id: Number(rec.id) });
    }
    num++;
    var usedUser = rec.used_by_user_id ? userById[String(rec.used_by_user_id)] : null;
    var email = String(rec.assigned_email || '').trim() || (usedUser ? String(usedUser.email || '') : '');
    exportRows.push([String(num), email, code]);
  }
  return exportRows;
}

function handleAdminExportCodes(payload) {
  try {
    requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    return withDbLock(function () {
      var rows = collectExportableCodeRows();
      return jsonOk({ rows: rows });
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Ekspor kode aktivasi gagal.');
  }
}

function handleAdminBackupToDrive(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    return withDbLock(function () {
      var rows = collectExportableCodeRows();
      var driveFile = backupActivationCodesToDrive(rows, auth.user.email);
      writeAuditLog(auth.user.id, 'access_codes_backed_up_to_drive', null, {
        file_id: driveFile.fileId,
        file_name: driveFile.fileName
      });
      return jsonOk(driveFile, 'Backup kode aktivasi berhasil disimpan ke Google Drive.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menyimpan backup ke Google Drive.');
  }
}

function handleAdminDeleteAuditLog(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var logId = Number(payload.logId || 0);
    return withDbLock(function () {
      var rec = dbFindOne('audit_logs', function (l) { return Number(l.id) === logId; });
      if (!rec) return jsonError('NOT_FOUND', 'Log aktivitas tidak ditemukan.');
      dbDeleteWhere('audit_logs', function (l) { return Number(l.id) === logId; });
      writeAuditLog(auth.user.id, 'audit_log_deleted', null, {
        deleted_log_id: logId,
        deleted_action: String(rec.action || ''),
        deleted_created_at: String(rec.created_at || '')
      });
      return jsonOk(null, 'Log aktivitas yang dipilih berhasil dihapus.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menghapus log aktivitas.');
  }
}

function handleAdminClearAuditLogs(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    return withDbLock(function () {
      var count = dbReadAll('audit_logs').length;
      dbClearSheet('audit_logs');
      writeAuditLog(auth.user.id, 'audit_logs_cleared', null, { deleted_count: count });
      return jsonOk(null, 'Riwayat log aktivitas berhasil dibersihkan.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal membersihkan log.');
  }
}

function handleAdminUpdateSettings(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var newName = String(payload.appName || '').trim();
    var newTagline = String(payload.appTagline || '').trim();
    var newCredit = String(payload.appCredit || '').trim();
    var hasDomainInput = payload.appBaseUrl !== undefined && payload.appBaseUrl !== null;
    var rawAppBaseUrl = hasDomainInput ? String(payload.appBaseUrl).trim() : '';
    var resolvedBaseUrl = '';
    if (hasDomainInput) {
      if (!rawAppBaseUrl) {
        resolvedBaseUrl = CONFIG_DEFAULTS.DEFAULT_APP_URL;
      } else {
        resolvedBaseUrl = normalizeAppBaseUrl(rawAppBaseUrl);
        if (!resolvedBaseUrl) {
          return jsonError(
            'VALIDATION_ERROR',
            'Format Domain / URL aplikasi tidak valid. Contoh: https://generatormedia.sditmutiarainsan.sch.id'
          );
        }
      }
    }
    var removeLogo = !!payload.removeLogo;
    var logoUpload = payload.logoUpload || null; // { base64, mimeType, filename }

    if (!newName) return jsonError('VALIDATION_ERROR', 'Nama aplikasi wajib diisi.');
    if (newName.length > 80) return jsonError('VALIDATION_ERROR', 'Nama aplikasi maksimal 80 karakter.');
    if (newTagline.length > 120) return jsonError('VALIDATION_ERROR', 'Subjudul aplikasi maksimal 120 karakter.');
    if (newCredit.length > 100) return jsonError('VALIDATION_ERROR', 'Kredit/pembuat aplikasi maksimal 100 karakter.');

    return withDbLock(function () {
      var oldDriveId = getAppSetting('app_logo_drive_id', '');
      var savedFileName = getAppSetting('app_logo', '');
      var savedDriveId = oldDriveId;
      var savedLogoUrl = getAppSetting('app_logo_url', '');
      var logoChanged = false;

      if (logoUpload && logoUpload.base64) {
        var uploaded = saveLogoToDrive(logoUpload.base64, logoUpload.mimeType, logoUpload.filename);
        savedFileName = uploaded.filename;
        savedDriveId = uploaded.fileId;
        savedLogoUrl = uploaded.url;
        logoChanged = true;
        if (oldDriveId && oldDriveId !== savedDriveId) {
          deleteDriveFileSafely(oldDriveId);
        }
      } else if (removeLogo) {
        savedFileName = '';
        savedDriveId = '';
        savedLogoUrl = '';
        logoChanged = true;
        if (oldDriveId) {
          deleteDriveFileSafely(oldDriveId);
        }
      }

      saveAppSetting('app_name', newName);
      saveAppSetting('app_tagline', newTagline);
      saveAppSetting('app_credit', newCredit);
      saveAppSetting('app_logo', savedFileName);
      saveAppSetting('app_logo_drive_id', savedDriveId);
      saveAppSetting('app_logo_url', savedLogoUrl);

      if (hasDomainInput) {
        saveAppSetting('app_base_url', resolvedBaseUrl);
        setScriptProp('APP_BASE_URL', resolvedBaseUrl);
      } else {
        resolvedBaseUrl = getAllowedAppBaseUrl('', getAllAppSettingsMap());
      }

      var savedDeviceLimit = getGlobalDeviceLimit();
      if (payload.maxDevicesPerUser !== undefined && payload.maxDevicesPerUser !== null && String(payload.maxDevicesPerUser).trim() !== '') {
        var parsedLimit = normalizeDeviceLimit(payload.maxDevicesPerUser, -1);
        if (parsedLimit >= 0) {
          saveAppSetting('max_devices_per_user', String(parsedLimit));
          savedDeviceLimit = parsedLimit;
        }
      }

      writeAuditLog(auth.user.id, 'app_branding_updated', auth.user.id, {
        app_name: newName,
        app_tagline: newTagline,
        app_credit: newCredit,
        app_base_url: resolvedBaseUrl,
        logo_changed: logoChanged,
        logo_removed: removeLogo && !(logoUpload && logoUpload.base64),
        max_devices_per_user: savedDeviceLimit
      });

      return jsonOk({
        appName: newName,
        appTagline: newTagline,
        appCredit: newCredit,
        appBaseUrl: resolvedBaseUrl,
        appLogoUrl: savedLogoUrl,
        appLogoFileName: savedFileName,
        maxDevicesPerUser: savedDeviceLimit
      }, 'Pengaturan aplikasi & domain berhasil disimpan ke Google Sheets & Google Drive.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menyimpan pengaturan aplikasi.');
  }
}
