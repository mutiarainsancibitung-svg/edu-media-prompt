/**
 * Handler Dashboard Administrator: kelola pengguna, kode aktivasi tunggal & massal,
 * lihat/ekspor kode, backup Google Drive, reset password via email, reset perangkat,
 * log aktivitas, dan pengaturan branding/logo ke Google Drive.
 */

function handleAdminDashboard(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['admin']);
    var readOpts = { bypassCache: Boolean(payload.forceRefresh) };
    if (readOpts.bypassCache) {
      _MEM_TABLES = {};
    }
    var allUsers = dbReadAll('users', readOpts);
    var allDevices = dbReadAll('device_bindings', readOpts);
    var allCodes = dbReadAll('access_codes', readOpts);
    var settingsMap = getAllAppSettingsMap(readOpts);
    var allLogs = dbReadTail('audit_logs', 100, readOpts);
    var globalDeviceLimit = getGlobalDeviceLimit(settingsMap);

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
      var customLimit = getUserCustomDeviceLimit(usr.id, settingsMap);
      var effLimit = customLimit !== null ? customLimit : globalDeviceLimit;

      normalUsers.push({
        id: Number(usr.id),
        name: String(usr.name || ''),
        email: String(usr.email || ''),
        status: String(usr.status || 'active'),
        mustChangePassword: String(usr.must_change_password) === '1',
        referralCode: String(usr.referral_code || ''),
        referralCount: referralCounts[uidStr] || 0,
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
    for (var c = 0; c < allCodes.length; c++) {
      var codeRow = allCodes[c];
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
      devicePolicy: {
        maxDevicesPerUser: globalDeviceLimit,
        options: [1, 2, 3, 5, 0]
      },
      stats: {
        totalUsers: totalUsers,
        activeUsers: activeUsers,
        availableCodes: availableCodes,
        activeDevices: activeDevices,
        totalReferrals: totalReferrals
      },
      users: normalUsers.slice(0, 500),
      codes: codeItems.slice(0, 200),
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

      writeAuditLog(auth.user.id, 'access_code_created', null, {
        assigned_email: assignedEmail || null,
        expires_days: days
      });

      return jsonOk(
        { code: code, assignedEmail: assignedEmail, expiresAt: expiresAt },
        'Kode aktivasi berhasil dibuat dan dienkripsi.'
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

      writeAuditLog(auth.user.id, 'bulk_access_codes_created', null, {
        created_count: createdCodes.length,
        registered_skipped_count: registeredSkipped.length,
        invalid_count: invalidEmails.length,
        duplicate_count: duplicateCount
      });

      return jsonOk({
        createdCodes: createdCodes,
        summary: {
          generated: createdCodes.length,
          registered: registeredSkipped,
          invalidCount: invalidEmails.length,
          duplicateCount: duplicateCount
        }
      }, createdCodes.length + ' kode berhasil dibuat.');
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
        var key = 'user_device_limit_' + String(targetUserId);
        if (rawUserLimit === null || rawUserLimit === '' || String(rawUserLimit).trim() === 'global') {
          deleteAppSetting(key);
          writeAuditLog(auth.user.id, 'user_device_limit_updated', targetUserId, { mode: 'global' });
          messages.push('Batas perangkat ' + target.email + ' dikembalikan mengikuti pengaturan global.');
        } else {
          var parsedUser = normalizeDeviceLimit(rawUserLimit, -1);
          if (parsedUser < 0) {
            return jsonError('VALIDATION_ERROR', 'Nilai batas perangkat pengguna tidak valid.');
          }
          saveAppSetting(key, String(parsedUser));
          writeAuditLog(auth.user.id, 'user_device_limit_updated', targetUserId, {
            max_devices: parsedUser
          });
          messages.push(
            parsedUser === 0
              ? 'Akun ' + target.email + ' kini diizinkan login di Tanpa Batas perangkat.'
              : 'Akun ' + target.email + ' dibatasi maksimal ' + parsedUser + ' perangkat.'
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
        logo_changed: logoChanged,
        logo_removed: removeLogo && !(logoUpload && logoUpload.base64),
        max_devices_per_user: savedDeviceLimit
      });

      return jsonOk({
        appName: newName,
        appTagline: newTagline,
        appCredit: newCredit,
        appLogoUrl: savedLogoUrl,
        appLogoFileName: savedFileName,
        maxDevicesPerUser: savedDeviceLimit
      }, 'Pengaturan aplikasi berhasil disimpan ke Google Sheets & Google Drive.');
    });
  } catch (err) {
    return jsonError(err.code || 'ERROR', err.message || 'Gagal menyimpan pengaturan aplikasi.');
  }
}
