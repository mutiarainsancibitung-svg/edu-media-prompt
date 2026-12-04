/**
 * Layanan keamanan kriptografi, hashing password, enkripsi kode aktivasi,
 * token sesi, deteksi perangkat, dan rate limiting untuk Google Apps Script.
 */

function toSignedBytes(bytes) {
  var out = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = ((bytes[i] % 256) + 256) % 256;
    out.push(b > 127 ? b - 256 : b);
  }
  return out;
}

function bytesToHex(bytes) {
  var out = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i];
    if (b < 0) b += 256;
    var hex = b.toString(16);
    out.push(hex.length === 1 ? '0' + hex : hex);
  }
  return out.join('');
}

function hexToBytes(hex) {
  var clean = String(hex || '').trim();
  var out = [];
  for (var i = 0; i < clean.length; i += 2) {
    var val = parseInt(clean.substr(i, 2), 16);
    out.push(val > 127 ? val - 256 : val);
  }
  return out;
}

function utf8Bytes(str) {
  return Utilities.newBlob(String(str || ''), 'text/plain', 'raw').getBytes();
}

function sha256Hex(input) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(input || ''), Utilities.Charset.UTF_8);
  return bytesToHex(digest);
}

function sha256Bytes(inputBytes) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, toSignedBytes(inputBytes));
}

function hmacSha256Bytes(messageBytes, keyBytes) {
  return Utilities.computeHmacSha256Signature(toSignedBytes(messageBytes), toSignedBytes(keyBytes));
}

function hmacSha256Hex(messageStr, keyStr) {
  return bytesToHex(Utilities.computeHmacSha256Signature(utf8Bytes(messageStr), utf8Bytes(keyStr)));
}

function constantTimeEquals(a, b) {
  var s1 = String(a || '');
  var s2 = String(b || '');
  var diff = s1.length ^ s2.length;
  var len = Math.max(s1.length, s2.length);
  for (var i = 0; i < len; i++) {
    var c1 = i < s1.length ? s1.charCodeAt(i) : 0;
    var c2 = i < s2.length ? s2.charCodeAt(i) : 0;
    diff |= c1 ^ c2;
  }
  return diff === 0;
}

function randomBytes(count) {
  var out = [];
  while (out.length < count) {
    var seed = Utilities.getUuid() + '|' + Date.now() + '|' + Math.random() + '|' + out.length;
    var hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, seed, Utilities.Charset.UTF_8);
    for (var i = 0; i < hash.length && out.length < count; i++) {
      out.push((hash[i] + 256) % 256);
    }
  }
  return out;
}

function randomHex(byteCount) {
  return bytesToHex(randomBytes(byteCount || 32));
}

function randomCodeChars(length, alphabet) {
  var chars = alphabet || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var bytes = randomBytes(length * 2);
  var out = '';
  for (var i = 0; out.length < length && i < bytes.length; i++) {
    out += chars.charAt(bytes[i] % chars.length);
  }
  while (out.length < length) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function getAppSecretKey() {
  var key = getScriptProp('APP_SECRET_KEY', '');
  if (!key || key.length < 32) {
    key = randomHex(32);
    setScriptProp('APP_SECRET_KEY', key);
  }
  return key;
}

function hashAccessCode(code) {
  return sha256Hex(String(code || '').trim().toUpperCase());
}

/**
 * Enkripsi kode aktivasi terautentikasi (Encrypt-then-MAC: GAS-V1)
 * kompatibel dengan skrip migrasi Node.js dan GAS V8.
 */
function encryptAccessCode(plainCode) {
  var masterKey = getAppSecretKey();
  var encKey = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'ENC:' + masterKey, Utilities.Charset.UTF_8);
  var macKey = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'MAC:' + masterKey, Utilities.Charset.UTF_8);

  var nonce = randomBytes(16);
  var plainBytes = utf8Bytes(String(plainCode));
  var cipherBytes = [];

  for (var offset = 0; offset < plainBytes.length; offset += 32) {
    var blockIndex = Math.floor(offset / 32);
    var counterInput = nonce.concat([
      (blockIndex >> 24) & 0xff,
      (blockIndex >> 16) & 0xff,
      (blockIndex >> 8) & 0xff,
      blockIndex & 0xff
    ]);
    var keystream = hmacSha256Bytes(counterInput, encKey);
    for (var j = 0; j < 32 && offset + j < plainBytes.length; j++) {
      var pb = (plainBytes[offset + j] + 256) % 256;
      var kb = (keystream[j] + 256) % 256;
      cipherBytes.push(pb ^ kb);
    }
  }

  var macInput = utf8Bytes('MIM-ACCESS-CODE-GAS-V1|').concat(nonce).concat(cipherBytes);
  var macBytes = hmacSha256Bytes(macInput, macKey);
  var combined = toSignedBytes(nonce.concat(macBytes).concat(cipherBytes));
  return 'GAS-V1:' + Utilities.base64Encode(combined);
}

function decryptAccessCode(payload) {
  var rawStr = String(payload || '').trim();
  if (!rawStr) return null;

  if (rawStr.indexOf('GAS-V1:') !== 0) {
    return null;
  }

  try {
    var b64 = rawStr.slice(7);
    var combined = Utilities.base64Decode(b64);
    if (!combined || combined.length < 49) return null;

    var nonce = combined.slice(0, 16);
    var macBytes = combined.slice(16, 48);
    var cipherBytes = combined.slice(48);

    var masterKey = getAppSecretKey();
    var encKey = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'ENC:' + masterKey, Utilities.Charset.UTF_8);
    var macKey = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'MAC:' + masterKey, Utilities.Charset.UTF_8);

    var macInput = utf8Bytes('MIM-ACCESS-CODE-GAS-V1|').concat(nonce).concat(cipherBytes);
    var expectedMac = hmacSha256Bytes(macInput, macKey);
    if (!constantTimeEquals(bytesToHex(macBytes), bytesToHex(expectedMac))) {
      return null;
    }

    var plainBytes = [];
    for (var offset = 0; offset < cipherBytes.length; offset += 32) {
      var blockIndex = Math.floor(offset / 32);
      var counterInput = nonce.concat([
        (blockIndex >> 24) & 0xff,
        (blockIndex >> 16) & 0xff,
        (blockIndex >> 8) & 0xff,
        blockIndex & 0xff
      ]);
      var keystream = hmacSha256Bytes(counterInput, encKey);
      for (var j = 0; j < 32 && offset + j < cipherBytes.length; j++) {
        var cb = (cipherBytes[offset + j] + 256) % 256;
        var kb = (keystream[j] + 256) % 256;
        plainBytes.push(cb ^ kb);
      }
    }

    return Utilities.newBlob(toSignedBytes(plainBytes)).getDataAsString('UTF-8');
  } catch (e) {
    return null;
  }
}

/**
 * PBKDF2-HMAC-SHA256 untuk password baru/reset di GAS.
 * Format: $pbkdf2-sha256$<iterations>$<saltHex>$<derivedHex>
 */
function pbkdf2Sha256(password, saltHex, iterations) {
  var passBytes = utf8Bytes(password);
  var saltBytes = hexToBytes(saltHex);
  var iter = iterations || 10000;

  // 1 block (32 bytes = SHA-256 output)
  var blockInput = saltBytes.concat([0, 0, 0, 1]);
  var u = hmacSha256Bytes(blockInput, passBytes);
  var t = u.slice();
  for (var i = 1; i < iter; i++) {
    u = hmacSha256Bytes(u, passBytes);
    for (var j = 0; j < 32; j++) {
      t[j] = ((t[j] + 256) % 256) ^ ((u[j] + 256) % 256);
    }
  }
  return bytesToHex(t);
}

function hashPassword(password, customIterations) {
  var salt = randomHex(16);
  var iterations = customIterations && Number(customIterations) >= 1000 ? Number(customIterations) : 8000;
  var derived = pbkdf2Sha256(password, salt, iterations);
  return '$pbkdf2-sha256$' + iterations + '$' + salt + '$' + derived;
}

function generateTemporaryPassword() {
  return 'Edu-' + randomCodeChars(4) + '-' + randomCodeChars(4);
}

function verifyPassword(password, storedHash) {
  var hash = String(storedHash || '').trim();
  if (!hash) return false;

  if (hash.indexOf('$pbkdf2-sha256$') === 0) {
    var parts = hash.split('$');
    if (parts.length !== 5) return false;
    var iter = parseInt(parts[2], 10);
    var saltHex = parts[3];
    var expectedHex = parts[4];
    if (!iter || !saltHex || !expectedHex) return false;
    var actualHex = pbkdf2Sha256(password, saltHex, iter);
    return constantTimeEquals(actualHex, expectedHex);
  }

  // Kompatibilitas penuh untuk hash bcrypt PHP ($2y$10$..., $2a$, $2b$) dari database SQL lama
  if (/^\$2[aby]\$\d{2}\$/.test(hash)) {
    return verifyBcryptHash(password, hash);
  }

  return false;
}

function isLegacyBcryptHash(storedHash) {
  return /^\$2[aby]\$\d{2}\$/.test(String(storedHash || '').trim());
}

function isValidEmail(email) {
  var e = String(email || '').trim().toLowerCase();
  if (!e || e.length > 190) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function generateUniqueActivationCode(existingHashSet) {
  for (var attempt = 0; attempt < 100; attempt++) {
    var part = randomCodeChars(8);
    var code = 'MIM-' + part.slice(0, 4) + '-' + part.slice(4, 8);
    var hash = hashAccessCode(code);
    if (!existingHashSet || !existingHashSet[hash]) {
      return code;
    }
  }
  throw new Error('Kode aktivasi unik gagal dibuat. Silakan coba kembali.');
}

function generateUniqueReferralCode(existingReferralSet) {
  for (var attempt = 0; attempt < 100; attempt++) {
    var code = 'MIMR-' + randomCodeChars(8);
    if (!existingReferralSet || !existingReferralSet[code]) {
      return code;
    }
  }
  throw new Error('Kode referral unik gagal dibuat. Silakan coba kembali.');
}

function detectDeviceDetails(clientMeta) {
  var meta = clientMeta || {};
  var ua = String(meta.userAgent || 'Browser').slice(0, 500);
  var browser = String(meta.browser || '').trim();
  if (!browser) {
    var browsers = [
      ['Edg', 'Microsoft Edge'],
      ['OPR', 'Opera'],
      ['Chrome', 'Google Chrome'],
      ['Firefox', 'Mozilla Firefox'],
      ['CriOS', 'Chrome iOS'],
      ['FxiOS', 'Firefox iOS'],
      ['Safari', 'Safari']
    ];
    browser = 'Browser tidak dikenali';
    for (var i = 0; i < browsers.length; i++) {
      if (ua.toLowerCase().indexOf(browsers[i][0].toLowerCase()) !== -1) {
        browser = browsers[i][1];
        break;
      }
    }
  }

  var os = String(meta.os || '').trim();
  if (!os) {
    var osList = [
      ['Windows', 'Windows'],
      ['Android', 'Android'],
      ['iPhone', 'iOS'],
      ['iPad', 'iPadOS'],
      ['Mac OS X', 'macOS'],
      ['Macintosh', 'macOS'],
      ['Linux', 'Linux']
    ];
    os = 'Sistem operasi tidak dikenali';
    for (var j = 0; j < osList.length; j++) {
      if (ua.toLowerCase().indexOf(osList[j][0].toLowerCase()) !== -1) {
        os = osList[j][1];
        break;
      }
    }
  }

  var type = String(meta.deviceType || '').trim();
  if (!type) {
    if (/iPad|Tablet/i.test(ua)) type = 'Tablet';
    else if (/Mobile|Android|iPhone|iPod/i.test(ua)) type = 'Mobile';
    else type = 'Desktop';
  }

  return {
    label: browser + ' / ' + os,
    browser: browser,
    os: os,
    type: type
  };
}

function getAttemptHashes(email, clientFingerprint) {
  var emailHash = sha256Hex(normalizeEmail(email));
  var ipHash = sha256Hex(String(clientFingerprint || 'client'));
  return { emailHash: emailHash, ipHash: ipHash };
}

function isLoginRateLimited(email, clientFingerprint) {
  var hashes = getAttemptHashes(email, clientFingerprint);
  var cutoffMs = Date.now() - CONFIG_DEFAULTS.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000;
  var rows = dbReadAll('login_attempts');
  var count = 0;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (String(r.email_hash) === hashes.emailHash && String(r.ip_hash) === hashes.ipHash) {
      var dt = parseWibDateTime(r.attempted_at);
      if (dt && dt.getTime() >= cutoffMs) {
        count++;
      }
    }
  }
  return count >= CONFIG_DEFAULTS.RATE_LIMIT_MAX_ATTEMPTS;
}

function recordLoginFailure(email, clientFingerprint) {
  var hashes = getAttemptHashes(email, clientFingerprint);
  dbInsert('login_attempts', {
    email_hash: hashes.emailHash,
    ip_hash: hashes.ipHash,
    attempted_at: formatWibDateTime()
  });
}

function clearLoginFailures(email, clientFingerprint) {
  var hashes = getAttemptHashes(email, clientFingerprint);
  dbDeleteWhere('login_attempts', function (r) {
    return String(r.email_hash) === hashes.emailHash && String(r.ip_hash) === hashes.ipHash;
  });
}
