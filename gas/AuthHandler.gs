/**
 * Handler autentikasi pengguna & administrator, registrasi berbasis kode,
 * pengikatan perangkat (device binding), referral, serta reset kata sandi via email.
 */

function getUserReferralCount(userId, allUsers) {
  var rows = allUsers || dbReadAll('users');
  var count = 0;
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].role) === 'user' && String(rows[i].referred_by_user_id) === String(userId)) {
      count++;
    }
  }
  return count;
}

function sanitizeUserPayload(userRow, referralCount) {
  var customLimit =
    userRow.max_devices !== undefined && String(userRow.max_devices).trim() !== ''
      ? normalizeDeviceLimit(userRow.max_devices, null)
      : null;
  return {
    id: Number(userRow.id),
    name: String(userRow.name || ''),
    email: String(userRow.email || ''),
    role: String(userRow.role || 'user'),
    status: String(userRow.status || 'active'),
    referralCode: String(userRow.referral_code || ''),
    referralCount: referralCount !== undefined ? referralCount : 0,
    mustChangePassword: String(userRow.must_change_password) === '1' || userRow.must_change_password === true,
    maxDevices: customLimit,
    expiresAt: String(userRow.expires_at || ''),
    createdAt: String(userRow.created_at || ''),
    lastLoginAt: String(userRow.last_login_at || '')
  };
}

function isUserAccountExpired(userRow) {
  if (!userRow) return false;
  var raw = String(userRow.expires_at || '').trim();
  if (!raw) return false;
  var exp = parseWibDateTime(raw);
  return Boolean(exp && exp.getTime() <= Date.now());
}

function createDeviceRecord(userId, clientMeta) {
  var token = randomHex(32);
  var details = detectDeviceDetails(clientMeta);
  var nowStr = formatWibDateTime();
  var device = dbInsert('device_bindings', {
    user_id: Number(userId),
    token_hash: sha256Hex(token),
    device_label: details.label,
    browser: details.browser,
    operating_system: details.os,
    device_type: details.type,
    first_seen_at: nowStr,
    last_seen_at: nowStr,
    is_active: '1'
  });
  return { deviceId: Number(device.id), deviceToken: token };
}

function createSessionRecord(userId, deviceId) {
  var sessionToken = randomHex(32);
  var nowStr = formatWibDateTime();
  var expiresAt = addHoursToNow(getSessionHours());
  dbInsert('sessions', {
    user_id: Number(userId),
    device_id: Number(deviceId),
    session_hash: sha256Hex(sessionToken),
    expires_at: expiresAt,
    revoked_at: '',
    created_at: nowStr,
    last_seen_at: nowStr
  });
  var userRow = dbFindOne('users', function (u) {
    return Number(u.id) === Number(userId);
  });
  if (userRow) {
    dbUpdateRowByIndex('users', userRow._rowIndex, function (u) {
      u.last_login_at = nowStr;
      return u;
    });
  }
  var devRow = dbFindOne('device_bindings', function (d) {
    return Number(d.id) === Number(deviceId);
  });
  if (devRow) {
    dbUpdateRowByIndex('device_bindings', devRow._rowIndex, function (d) {
      d.last_seen_at = nowStr;
      return d;
    });
  }
  return { sessionToken: sessionToken, expiresAt: expiresAt };
}

function requireAuthenticatedSession(sessionToken, deviceToken, allowedRoles) {
  var sToken = String(sessionToken || '').trim();
  var dToken = String(deviceToken || '').trim();
  if (!sToken || !dToken) {
    throw { code: 'UNAUTHORIZED', message: 'Silakan login terlebih dahulu.' };
  }

  var sessionHash = sha256Hex(sToken);
  var deviceHash = sha256Hex(dToken);

  var session = dbFindOne('sessions', function (s) {
    return constantTimeEquals(String(s.session_hash), sessionHash);
  });
  if (!session || String(session.revoked_at || '').trim() !== '') {
    throw { code: 'SESSION_INVALID', message: 'Sesi berakhir atau telah dicabut. Silakan login kembali.' };
  }

  var expDate = parseWibDateTime(session.expires_at);
  if (!expDate || expDate.getTime() <= Date.now()) {
    throw { code: 'SESSION_EXPIRED', message: 'Sesi login telah kedaluwarsa. Silakan login kembali.' };
  }

  var user = dbFindOne('users', function (u) {
    return Number(u.id) === Number(session.user_id);
  });
  if (!user || String(user.status) !== 'active') {
    throw { code: 'ACCOUNT_INACTIVE', message: 'Akun tidak ditemukan atau sedang dinonaktifkan.' };
  }
  if (String(user.role) === 'user' && isUserAccountExpired(user)) {
    throw {
      code: 'ACCOUNT_EXPIRED',
      message: 'Masa berlaku akun Anda berakhir pada ' + String(user.expires_at) + ' WIB. Hubungi administrator untuk perpanjangan.'
    };
  }

  var device = dbFindOne('device_bindings', function (d) {
    return Number(d.id) === Number(session.device_id) && Number(d.user_id) === Number(user.id);
  });
  if (!device || String(device.is_active) !== '1' || !constantTimeEquals(String(device.token_hash), deviceHash)) {
    throw {
      code: 'DEVICE_REVOKED',
      message: 'Perangkat tidak lagi diizinkan atau telah direset admin. Silakan login kembali.'
    };
  }

  if (allowedRoles && allowedRoles.length && allowedRoles.indexOf(String(user.role)) === -1) {
    throw { code: 'FORBIDDEN', message: 'Akses ditolak. Peran akun tidak sesuai dengan portal ini.' };
  }

  // Perbarui last_seen_at secara hemat (maksimal setiap 3 menit sekali) agar tidak membebani Sheet
  var nowMs = Date.now();
  var throttleMs = 3 * 60 * 1000;
  var nowStr = formatWibDateTime(new Date(nowMs));
  var sessLastSeen = parseWibDateTime(session.last_seen_at);
  if (!sessLastSeen || nowMs - sessLastSeen.getTime() >= throttleMs) {
    dbUpdateRowByIndex('sessions', session._rowIndex, function (s) {
      s.last_seen_at = nowStr;
      return s;
    });
  }
  var devLastSeen = parseWibDateTime(device.last_seen_at);
  if (!devLastSeen || nowMs - devLastSeen.getTime() >= throttleMs) {
    dbUpdateRowByIndex('device_bindings', device._rowIndex, function (d) {
      d.last_seen_at = nowStr;
      return d;
    });
  }

  return { user: user, device: device, session: session };
}

function handleGetPublicConfig() {
  var cached = getCachedJson(CACHE_PUBLIC_CONFIG_KEY);
  if (cached) {
    return jsonOk(cached);
  }

  ensureSheetsExist();
  var settings = getAllAppSettingsMap();
  var users = dbReadAll('users');
  var adminExists = false;
  for (var i = 0; i < users.length; i++) {
    if (String(users[i].role) === 'admin') {
      adminExists = true;
      break;
    }
  }
  var installed = settings.installed === '1' && adminExists;
  var logoUrl = settings.app_logo_url || '';
  if (!logoUrl && settings.app_logo_drive_id) {
    logoUrl = 'https://lh3.googleusercontent.com/d/' + settings.app_logo_drive_id;
  }

  var configData = {
    appName: settings.app_name || CONFIG_DEFAULTS.DEFAULT_APP_NAME,
    appTagline: settings.app_tagline !== undefined ? settings.app_tagline : CONFIG_DEFAULTS.DEFAULT_APP_TAGLINE,
    appCredit: settings.app_credit !== undefined ? settings.app_credit : CONFIG_DEFAULTS.DEFAULT_APP_CREDIT,
    appBaseUrl: getAllowedAppBaseUrl('', settings),
    appLogoUrl: logoUrl,
    appLogoFileName: settings.app_logo || '',
    maxDevicesPerUser: getGlobalDeviceLimit(settings),
    installed: installed,
    setupRequired: !adminExists
  };
  setCachedJson(CACHE_PUBLIC_CONFIG_KEY, configData, CACHE_PUBLIC_TTL);
  return jsonOk(configData);
}

function handleSetupAdmin(payload) {
  return withDbLock(function () {
    ensureSheetsExist();
    var users = dbReadAll('users');
    for (var i = 0; i < users.length; i++) {
      if (String(users[i].role) === 'admin') {
        return jsonError('ALREADY_INSTALLED', 'Administrator sudah terdaftar. Halaman setup tidak dapat digunakan lagi.');
      }
    }

    var name = String(payload.name || '').trim();
    var email = normalizeEmail(payload.email);
    var password = String(payload.password || '');
    var confirmPassword = String(payload.confirmPassword || '');

    if (name.length < 2 || name.length > 120) {
      return jsonError('VALIDATION_ERROR', 'Nama administrator harus terdiri dari 2 sampai 120 karakter.');
    }
    if (!isValidEmail(email)) {
      return jsonError('VALIDATION_ERROR', 'Format email tidak valid.');
    }
    if (password.length < 12) {
      return jsonError('VALIDATION_ERROR', 'Kata sandi admin minimal 12 karakter.');
    }
    if (password !== confirmPassword) {
      return jsonError('VALIDATION_ERROR', 'Konfirmasi kata sandi tidak sama.');
    }

    var dup = dbFindOne('users', function (u) { return normalizeEmail(u.email) === email; });
    if (dup) {
      return jsonError('EMAIL_EXISTS', 'Email sudah terdaftar.');
    }

    var nowStr = formatWibDateTime();
    var adminUser = dbInsert('users', {
      name: name,
      email: email,
      referral_code: '',
      referred_by_user_id: '',
      password_hash: hashPassword(password),
      must_change_password: '0',
      role: 'admin',
      status: 'active',
      created_at: nowStr,
      last_login_at: ''
    });

    saveAppSetting('installed', '1');
    if (!getAppSetting('app_name', '')) saveAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME);
    if (!getAppSetting('app_tagline', '')) saveAppSetting('app_tagline', CONFIG_DEFAULTS.DEFAULT_APP_TAGLINE);
    if (!getAppSetting('app_credit', '')) saveAppSetting('app_credit', CONFIG_DEFAULTS.DEFAULT_APP_CREDIT);

    writeAuditLog(adminUser.id, 'setup_admin_created', adminUser.id, { email: email });
    return jsonOk({ email: email }, 'Akun administrator berhasil dibuat. Silakan login.');
  });
}

function handleLogin(payload, clientMeta) {
  var portal = String(payload.portal || 'user') === 'admin' ? 'admin' : 'user';
  var email = normalizeEmail(payload.email);
  var password = String(payload.password || '');
  var providedDeviceToken = String(payload.deviceToken || '').trim();
  var fingerprint = String(payload.clientFingerprint || 'browser');

  if (!email || !password) {
    return jsonError('VALIDATION_ERROR', 'Email dan kata sandi wajib diisi.');
  }

  return withDbLock(function () {
    ensureSheetsExist();
    if (isLoginRateLimited(email, fingerprint)) {
      return jsonError('RATE_LIMITED', 'Terlalu banyak percobaan login. Tunggu 15 menit lalu coba kembali.');
    }

    var user = dbFindOne('users', function (u) {
      return normalizeEmail(u.email) === email;
    });

    if (!user || !verifyPassword(password, user.password_hash)) {
      recordLoginFailure(email, fingerprint);
      writeAuditLog(null, 'login_failed', user ? user.id : null, { reason: 'invalid_credentials', portal: portal });
      return jsonError('INVALID_CREDENTIALS', 'Email atau kata sandi tidak sesuai.');
    }

    if (String(user.role) !== portal) {
      writeAuditLog(user.id, 'login_wrong_portal', user.id, { attempted_portal: portal });
      var msg = portal === 'admin'
        ? 'Akun ini bukan administrator. Gunakan halaman login pengguna.'
        : 'Akun administrator harus masuk melalui portal /admin.';
      return jsonError('WRONG_PORTAL', msg);
    }

    if (String(user.status) !== 'active') {
      recordLoginFailure(email, fingerprint);
      writeAuditLog(user.id, 'login_blocked_suspended', user.id, {});
      return jsonError(
        'ACCOUNT_SUSPENDED',
        portal === 'admin'
          ? 'Akun administrator ini sedang dinonaktifkan.'
          : 'Akun ini sedang dinonaktifkan. Hubungi administrator.'
      );
    }

    if (portal === 'user' && isUserAccountExpired(user)) {
      recordLoginFailure(email, fingerprint);
      writeAuditLog(user.id, 'login_blocked_expired', user.id, { expires_at: String(user.expires_at) });
      return jsonError(
        'ACCOUNT_EXPIRED',
        'Masa berlaku akun Anda telah berakhir pada ' + String(user.expires_at) + ' WIB. Hubungi administrator untuk perpanjangan.'
      );
    }

    // Upgrade hash bcrypt lama ke PBKDF2-SHA256 secara transparan setelah verifikasi berhasil
    if (isLegacyBcryptHash(user.password_hash)) {
      dbUpdateWhere(
        'users',
        function (u) { return Number(u.id) === Number(user.id); },
        function (u) { u.password_hash = hashPassword(password); return u; }
      );
    }

    var devices = dbReadAll('device_bindings').filter(function (d) {
      return Number(d.user_id) === Number(user.id);
    });

    var activeDevices = [];
    var matchedActiveDevice = null;
    var tokenHash = providedDeviceToken ? sha256Hex(providedDeviceToken) : '';

    for (var i = 0; i < devices.length; i++) {
      var d = devices[i];
      if (String(d.is_active) === '1') {
        activeDevices.push(d);
        if (!matchedActiveDevice && tokenHash && constantTimeEquals(String(d.token_hash), tokenHash)) {
          matchedActiveDevice = d;
        }
      }
    }

    var finalDeviceId;
    var finalDeviceToken;

    if (portal === 'user') {
      var maxDevices = getEffectiveDeviceLimit(user);
      if (matchedActiveDevice) {
        finalDeviceId = Number(matchedActiveDevice.id);
        finalDeviceToken = providedDeviceToken;
      } else if (maxDevices > 0 && activeDevices.length >= maxDevices) {
        recordLoginFailure(email, fingerprint);
        writeAuditLog(user.id, 'login_device_rejected', user.id, {
          active_devices: activeDevices.length,
          max_devices: maxDevices
        });
        var firstLabel = String((activeDevices[0] && activeDevices[0].device_label) || 'Perangkat terdaftar');
        var lockMessage =
          maxDevices === 1
            ? 'Akun ini sudah terikat pada 1 perangkat lain (' +
              firstLabel +
              '). Hubungi admin untuk reset perangkat atau menambah batas perangkat.'
            : 'Batas maksimal ' +
              maxDevices +
              ' perangkat aktif telah tercapai (' +
              activeDevices.length +
              '/' +
              maxDevices +
              ' terpakai). Hubungi admin untuk reset salah satu perangkat.';
        return jsonError('DEVICE_LOCKED', lockMessage);
      } else {
        var created = createDeviceRecord(user.id, clientMeta);
        finalDeviceId = created.deviceId;
        finalDeviceToken = created.deviceToken;
        writeAuditLog(user.id, 'device_bound_on_login', user.id, {
          device_id: finalDeviceId,
          active_count_after: activeDevices.length + 1,
          max_devices: maxDevices
        });
      }
    } else {
      // Admin dapat login di banyak perangkat secara bersamaan
      if (!matchedActiveDevice) {
        var adminCreated = createDeviceRecord(user.id, clientMeta);
        finalDeviceId = adminCreated.deviceId;
        finalDeviceToken = adminCreated.deviceToken;
        writeAuditLog(user.id, 'admin_device_bound_on_login', user.id, {});
      } else {
        finalDeviceId = Number(matchedActiveDevice.id);
        finalDeviceToken = providedDeviceToken;
      }
    }

    clearLoginFailures(email, fingerprint);
    var sess = createSessionRecord(user.id, finalDeviceId);
    writeAuditLog(user.id, 'login_success', user.id, { device_id: finalDeviceId, portal: portal });

    var refCount = portal === 'user' ? getUserReferralCount(user.id) : 0;
    return jsonOk({
      sessionToken: sess.sessionToken,
      deviceToken: finalDeviceToken,
      expiresAt: sess.expiresAt,
      user: sanitizeUserPayload(user, refCount)
    }, 'Login berhasil.');
  });
}

function handleRegister(payload, clientMeta) {
  var name = String(payload.name || '').trim();
  var email = normalizeEmail(payload.email);
  var password = String(payload.password || '');
  var confirmPassword = String(payload.confirmPassword || '');
  var activationCode = String(payload.activationCode || '').trim().toUpperCase();
  var referralCodeInput = String(payload.referralCode || '').trim().toUpperCase();

  if (name.length < 2 || name.length > 120) {
    return jsonError('VALIDATION_ERROR', 'Nama harus terdiri dari 2 sampai 120 karakter.');
  }
  if (!isValidEmail(email)) {
    return jsonError('VALIDATION_ERROR', 'Format email tidak valid.');
  }
  if (password.length < 8) {
    return jsonError('VALIDATION_ERROR', 'Kata sandi minimal 8 karakter.');
  }
  if (password !== confirmPassword) {
    return jsonError('VALIDATION_ERROR', 'Konfirmasi kata sandi tidak sama.');
  }
  if (!activationCode) {
    return jsonError('VALIDATION_ERROR', 'Masukkan kode aktivasi dari admin.');
  }

  return withDbLock(function () {
    ensureSheetsExist();
    var codeHash = hashAccessCode(activationCode);
    var access = dbFindOne('access_codes', function (c) {
      return constantTimeEquals(String(c.code_hash), codeHash) && String(c.status) === 'active';
    });

    if (!access) {
      return jsonError('INVALID_CODE', 'Kode aktivasi tidak valid, sudah digunakan, atau dicabut.');
    }
    var usedCount = Number(access.used_count || 0);
    var maxUses = Number(access.max_uses || 1);
    if (usedCount >= maxUses) {
      return jsonError('CODE_USED', 'Kode aktivasi sudah mencapai batas pemakaian.');
    }
    if (String(access.expires_at || '').trim() !== '') {
      var exp = parseWibDateTime(access.expires_at);
      if (exp && exp.getTime() <= Date.now()) {
        return jsonError('CODE_EXPIRED', 'Kode aktivasi sudah kedaluwarsa.');
      }
    }
    var assignedEmail = normalizeEmail(access.assigned_email);
    if (assignedEmail && assignedEmail !== email) {
      return jsonError('EMAIL_MISMATCH', 'Kode ini hanya dapat digunakan oleh email yang ditentukan admin.');
    }

    var existingUsers = dbReadAll('users');
    var existingReferralSet = {};
    var referrerId = '';

    for (var i = 0; i < existingUsers.length; i++) {
      var u = existingUsers[i];
      if (normalizeEmail(u.email) === email) {
        return jsonError('EMAIL_EXISTS', 'Email sudah terdaftar. Silakan login atau hubungi admin.');
      }
      if (u.referral_code) {
        existingReferralSet[String(u.referral_code).toUpperCase()] = true;
      }
    }

    if (referralCodeInput) {
      if (!/^MIMR-[A-HJ-NP-Z2-9]{8}$/.test(referralCodeInput)) {
        return jsonError('INVALID_REFERRAL', 'Format kode referral tidak valid. Periksa kembali kode yang dimasukkan.');
      }
      var referrer = null;
      for (var j = 0; j < existingUsers.length; j++) {
        if (
          String(existingUsers[j].referral_code).toUpperCase() === referralCodeInput &&
          String(existingUsers[j].role) === 'user' &&
          String(existingUsers[j].status) === 'active'
        ) {
          referrer = existingUsers[j];
          break;
        }
      }
      if (!referrer) {
        return jsonError('INVALID_REFERRAL', 'Kode referral tidak ditemukan atau pemilik akun sedang tidak aktif.');
      }
      referrerId = Number(referrer.id);
    }

    var newReferralCode = generateUniqueReferralCode(existingReferralSet);
    var nowStr = formatWibDateTime();
    var inheritedMaxDevices =
      access.max_devices !== undefined && String(access.max_devices).trim() !== ''
        ? String(normalizeDeviceLimit(access.max_devices, ''))
        : '';
    var inheritedExpiresAt = String(access.account_expires_at || '').trim();
    var newUser = dbInsert('users', {
      name: name,
      email: email,
      referral_code: newReferralCode,
      referred_by_user_id: referrerId,
      password_hash: hashPassword(password),
      must_change_password: '0',
      role: 'user',
      status: 'active',
      created_at: nowStr,
      last_login_at: nowStr,
      max_devices: inheritedMaxDevices,
      expires_at: inheritedExpiresAt
    });

    var nextUsed = usedCount + 1;
    var nextStatus = nextUsed >= maxUses ? 'used' : 'active';
    dbUpdateWhere(
      'access_codes',
      function (c) { return Number(c.id) === Number(access.id); },
      function (c) {
        c.used_count = String(nextUsed);
        c.status = nextStatus;
        c.used_by_user_id = String(newUser.id);
        c.used_at = nowStr;
        return c;
      }
    );

    var deviceCreated = createDeviceRecord(newUser.id, clientMeta);
    var sess = createSessionRecord(newUser.id, deviceCreated.deviceId);

    writeAuditLog(newUser.id, 'user_registered', newUser.id, {
      email: email,
      access_code_id: Number(access.id),
      device_id: deviceCreated.deviceId,
      referral_code: newReferralCode,
      referred_by_user_id: referrerId || null
    });

    return jsonOk({
      sessionToken: sess.sessionToken,
      deviceToken: deviceCreated.deviceToken,
      expiresAt: sess.expiresAt,
      user: sanitizeUserPayload(newUser, 0)
    }, 'Registrasi berhasil! Akun telah diaktifkan.');
  });
}

function handleGetSessionUser(payload) {
  try {
    var allowed = payload.portal ? [String(payload.portal)] : [];
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, allowed);
    var refCount = String(auth.user.role) === 'user' ? getUserReferralCount(auth.user.id) : 0;
    return jsonOk({
      user: sanitizeUserPayload(auth.user, refCount)
    });
  } catch (err) {
    return jsonError(err.code || 'UNAUTHORIZED', err.message || 'Sesi tidak valid.');
  }
}

function handleLogout(payload) {
  var sToken = String(payload.sessionToken || '').trim();
  if (sToken) {
    var sHash = sha256Hex(sToken);
    var nowStr = formatWibDateTime();
    var targetUserId = null;
    withDbLock(function () {
      dbUpdateWhere(
        'sessions',
        function (s) {
          if (constantTimeEquals(String(s.session_hash), sHash) && !s.revoked_at) {
            targetUserId = Number(s.user_id);
            return true;
          }
          return false;
        },
        function (s) {
          s.revoked_at = nowStr;
          return s;
        }
      );
      writeAuditLog(targetUserId, 'logout', targetUserId, { portal: payload.portal || 'user' });
    });
  }
  return jsonOk(null, 'Anda telah keluar dari aplikasi.');
}

function handleChangePassword(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['user']);
    var currentPassword = String(payload.currentPassword || '');
    var newPassword = String(payload.newPassword || '');
    var confirmPassword = String(payload.confirmPassword || '');

    if (!verifyPassword(currentPassword, auth.user.password_hash)) {
      return jsonError('INVALID_PASSWORD', 'Kata sandi saat ini tidak sesuai.');
    }
    if (newPassword.length < 8) {
      return jsonError('VALIDATION_ERROR', 'Kata sandi baru minimal 8 karakter.');
    }
    if (newPassword !== confirmPassword) {
      return jsonError('VALIDATION_ERROR', 'Konfirmasi kata sandi baru tidak sama.');
    }
    if (currentPassword === newPassword || verifyPassword(newPassword, auth.user.password_hash)) {
      return jsonError('SAME_PASSWORD', 'Kata sandi baru harus berbeda dari kata sandi sementara atau saat ini.');
    }

    withDbLock(function () {
      dbUpdateWhere(
        'users',
        function (u) { return Number(u.id) === Number(auth.user.id); },
        function (u) {
          u.password_hash = hashPassword(newPassword);
          u.must_change_password = '0';
          return u;
        }
      );
      writeAuditLog(auth.user.id, 'user_password_changed', auth.user.id, {});
    });

    return jsonOk({ mustChangePassword: false }, 'Kata sandi berhasil diperbarui.');
  } catch (err) {
    return jsonError(err.code || 'UNAUTHORIZED', err.message || 'Gagal memperbarui kata sandi.');
  }
}

/**
 * Fitur baru: Pengguna dapat meminta reset kata sandi sendiri & menerima email tautan + kode verifikasi.
 */
function handleRequestPasswordReset(payload) {
  var email = normalizeEmail(payload.email);
  if (!isValidEmail(email)) {
    return jsonError('VALIDATION_ERROR', 'Masukkan alamat email yang valid.');
  }

  return withDbLock(function () {
    ensureSheetsExist();
    var emailHash = sha256Hex(email);
    var cutoffMs = Date.now() - 15 * 60 * 1000;
    var recentRequests = dbReadAll('password_resets').filter(function (r) {
      if (String(r.email_hash) !== emailHash) return false;
      var dt = parseWibDateTime(r.created_at);
      return dt && dt.getTime() >= cutoffMs;
    });

    if (recentRequests.length >= CONFIG_DEFAULTS.RESET_LIMIT_MAX_ATTEMPTS) {
      return jsonError('RATE_LIMITED', 'Terlalu banyak permintaan reset untuk email ini. Tunggu 15 menit lalu coba kembali.');
    }

    var user = dbFindOne('users', function (u) {
      return normalizeEmail(u.email) === email && String(u.role) === 'user' && String(u.status) === 'active';
    });

    var neutralMsg =
      'Jika email terdaftar dan berstatus aktif, tautan dan kode verifikasi reset kata sandi telah dikirim ke email Anda.';

    if (!user) {
      writeAuditLog(null, 'password_reset_requested_unknown', null, { email_hash: emailHash });
      return jsonOk({ emailSent: true }, neutralMsg);
    }

    var rawToken = randomHex(24);
    var rawCode = randomCodeChars(6, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
    var expiryMinutes = getResetExpiryMinutes();
    var expiresAt = addMinutesToNow(expiryMinutes);
    var nowStr = formatWibDateTime();

    dbInsert('password_resets', {
      user_id: Number(user.id),
      email_hash: emailHash,
      token_hash: sha256Hex(rawToken),
      code_hash: sha256Hex(rawCode.toUpperCase()),
      expires_at: expiresAt,
      used_at: '',
      requested_by: 'user',
      created_at: nowStr
    });

    var appName = getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME);
    var baseUrl = getAllowedAppBaseUrl(payload.appOrigin);
    var resetUrl = baseUrl ? baseUrl + '/reset-password?token=' + encodeURIComponent(rawToken) : '';

    try {
      sendUserPasswordResetEmail({
        to: user.email,
        name: user.name,
        appName: appName,
        resetUrl: resetUrl,
        resetCode: rawCode,
        expiresMinutes: expiryMinutes
      });
      writeAuditLog(user.id, 'password_reset_requested', user.id, { email: user.email, via: 'email' });
    } catch (mailErr) {
      writeAuditLog(user.id, 'password_reset_email_failed', user.id, { error: mailErr.message });
      return jsonError(
        'EMAIL_SEND_FAILED',
        'Sistem gagal mengirim email reset saat ini (' + mailErr.message + '). Hubungi administrator.'
      );
    }

    return jsonOk({ emailSent: true }, neutralMsg);
  });
}

function handleConfirmPasswordReset(payload) {
  var token = String(payload.token || '').trim();
  var email = normalizeEmail(payload.email);
  var code = String(payload.code || '').trim().toUpperCase();
  var newPassword = String(payload.newPassword || '');
  var confirmPassword = String(payload.confirmPassword || '');

  if (!token && (!email || !code)) {
    return jsonError('VALIDATION_ERROR', 'Gunakan tautan reset dari email atau masukkan email beserta kode verifikasi.');
  }
  if (newPassword.length < 8) {
    return jsonError('VALIDATION_ERROR', 'Kata sandi baru minimal 8 karakter.');
  }
  if (newPassword !== confirmPassword) {
    return jsonError('VALIDATION_ERROR', 'Konfirmasi kata sandi baru tidak sama.');
  }

  return withDbLock(function () {
    ensureSheetsExist();
    var tokenHash = token ? sha256Hex(token) : '';
    var emailHash = email ? sha256Hex(email) : '';
    var codeHash = code ? sha256Hex(code) : '';

    var resets = dbReadAll('password_resets');
    var matchedReset = null;
    for (var i = resets.length - 1; i >= 0; i--) {
      var r = resets[i];
      if (String(r.used_at || '').trim() !== '') continue;
      if (tokenHash && constantTimeEquals(String(r.token_hash), tokenHash)) {
        matchedReset = r;
        break;
      }
      if (
        !tokenHash &&
        emailHash &&
        codeHash &&
        constantTimeEquals(String(r.email_hash), emailHash) &&
        constantTimeEquals(String(r.code_hash), codeHash)
      ) {
        matchedReset = r;
        break;
      }
    }

    if (!matchedReset) {
      return jsonError('INVALID_RESET_TOKEN', 'Tautan atau kode verifikasi reset tidak valid atau sudah digunakan.');
    }

    var expDate = parseWibDateTime(matchedReset.expires_at);
    if (!expDate || expDate.getTime() <= Date.now()) {
      return jsonError('EXPIRED_RESET_TOKEN', 'Tautan atau kode verifikasi reset telah kedaluwarsa. Ajukan permintaan baru.');
    }

    var user = dbFindOne('users', function (u) {
      return Number(u.id) === Number(matchedReset.user_id) && String(u.role) === 'user' && String(u.status) === 'active';
    });
    if (!user) {
      return jsonError('USER_NOT_FOUND', 'Akun pengguna tidak ditemukan atau sedang dinonaktifkan.');
    }

    var nowStr = formatWibDateTime();
    dbUpdateWhere(
      'users',
      function (u) { return Number(u.id) === Number(user.id); },
      function (u) {
        u.password_hash = hashPassword(newPassword);
        u.must_change_password = '0';
        return u;
      }
    );

    // Tandai seluruh token reset terbuka milik user ini sebagai terpakai
    dbUpdateWhere(
      'password_resets',
      function (r) { return Number(r.user_id) === Number(user.id) && String(r.used_at || '').trim() === ''; },
      function (r) { r.used_at = nowStr; return r; }
    );

    // Cabut semua sesi login aktif
    dbUpdateWhere(
      'sessions',
      function (s) { return Number(s.user_id) === Number(user.id) && String(s.revoked_at || '').trim() === ''; },
      function (s) { s.revoked_at = nowStr; return s; }
    );

    writeAuditLog(user.id, 'password_reset_completed', user.id, { via: tokenHash ? 'link' : 'code' });

    try {
      sendPasswordChangedNoticeEmail({
        to: user.email,
        name: user.name,
        appName: getAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME),
        changedAtWib: nowStr
      });
    } catch (mailErr) {
      Logger.log('Notice email error: ' + mailErr.message);
    }

    return jsonOk(null, 'Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.');
  });
}

function handleGetReferral(payload) {
  try {
    var auth = requireAuthenticatedSession(payload.sessionToken, payload.deviceToken, ['user']);
    var users = dbReadAll('users');
    var referralCode = String(auth.user.referral_code || '').trim();

    if (!referralCode) {
      var existingCodes = {};
      for (var i = 0; i < users.length; i++) {
        if (users[i].referral_code) existingCodes[String(users[i].referral_code)] = true;
      }
      referralCode = generateUniqueReferralCode(existingCodes);
      withDbLock(function () {
        dbUpdateWhere(
          'users',
          function (u) { return Number(u.id) === Number(auth.user.id); },
          function (u) { u.referral_code = referralCode; return u; }
        );
      });
    }

    var count = getUserReferralCount(auth.user.id, users);
    return jsonOk({
      referralCode: referralCode,
      referralCount: count,
      userName: String(auth.user.name || '')
    });
  } catch (err) {
    return jsonError(err.code || 'UNAUTHORIZED', err.message || 'Gagal memuat informasi referral.');
  }
}
