/**
 * Konfigurasi pusat untuk backend Google Apps Script (Edu-Prompt Media).
 * Nilai sensitif disimpan di Script Properties (Project Settings -> Script Properties).
 */

var CONFIG_DEFAULTS = {
  SESSION_HOURS: 12,
  RESET_EXPIRY_MINUTES: 30,
  RATE_LIMIT_MAX_ATTEMPTS: 10,
  RATE_LIMIT_WINDOW_MINUTES: 15,
  RESET_LIMIT_MAX_ATTEMPTS: 5,
  MAX_DEVICES_PER_USER: 1,
  MAX_PAYMENT_PROOF_BYTES: 5 * 1024 * 1024,
  DRIVE_FOLDER_NAME: 'EduPromptMedia_Assets',
  BACKUP_SUBFOLDER_NAME: 'Backups',
  PAYMENT_PROOF_SUBFOLDER_NAME: 'Bukti_Pembayaran',
  DEFAULT_APP_NAME: 'Edu-Prompt Media',
  DEFAULT_APP_TAGLINE: 'by Sulthan Hadist',
  DEFAULT_APP_CREDIT: 'by Sulthan Hadist',
  DEFAULT_APP_URL: 'https://generatormedia.sditmutiarainsan.sch.id'
};

var _MEM_SPREADSHEET = null;

var SHEET_SCHEMAS = {
  users: [
    'id',
    'name',
    'email',
    'referral_code',
    'referred_by_user_id',
    'password_hash',
    'must_change_password',
    'role',
    'status',
    'created_at',
    'last_login_at',
    'max_devices',
    'expires_at'
  ],
  access_codes: [
    'id',
    'code_hash',
    'code_encrypted',
    'assigned_email',
    'created_by',
    'expires_at',
    'max_uses',
    'used_count',
    'used_by_user_id',
    'used_at',
    'status',
    'created_at',
    'assigned_name',
    'max_devices',
    'account_expires_at'
  ],
  device_bindings: [
    'id',
    'user_id',
    'token_hash',
    'device_label',
    'browser',
    'operating_system',
    'device_type',
    'first_seen_at',
    'last_seen_at',
    'is_active'
  ],
  sessions: [
    'id',
    'user_id',
    'device_id',
    'session_hash',
    'expires_at',
    'revoked_at',
    'created_at',
    'last_seen_at'
  ],
  audit_logs: [
    'id',
    'actor_user_id',
    'action',
    'target_user_id',
    'metadata',
    'created_at'
  ],
  login_attempts: [
    'id',
    'email_hash',
    'ip_hash',
    'attempted_at'
  ],
  app_settings: [
    'setting_key',
    'setting_value',
    'updated_at'
  ],
  password_resets: [
    'id',
    'user_id',
    'email_hash',
    'token_hash',
    'code_hash',
    'expires_at',
    'used_at',
    'requested_by',
    'created_at'
  ],
  payment_verifications: [
    'id',
    'full_name',
    'email',
    'device_name',
    'institution',
    'proof_file_id',
    'proof_file_name',
    'proof_mime_type',
    'proof_url',
    'status',
    'admin_note',
    'reviewed_by',
    'reviewed_at',
    'decision_email_sent',
    'decision_email_error',
    'decision_email_sent_at',
    'created_at',
    'issued_code_id',
    'issued_code_encrypted'
  ]
};

function getScriptProp(key, fallbackValue) {
  var props = PropertiesService.getScriptProperties();
  var val = props.getProperty(key);
  if (val === null || val === undefined || String(val).trim() === '') {
    return fallbackValue !== undefined ? fallbackValue : '';
  }
  return String(val).trim();
}

function setScriptProp(key, value) {
  PropertiesService.getScriptProperties().setProperty(key, String(value));
}

function getSpreadsheet() {
  if (_MEM_SPREADSHEET) {
    return _MEM_SPREADSHEET;
  }
  var id = getScriptProp('SPREADSHEET_ID', '');
  if (id) {
    _MEM_SPREADSHEET = SpreadsheetApp.openById(id);
    return _MEM_SPREADSHEET;
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    setScriptProp('SPREADSHEET_ID', active.getId());
    _MEM_SPREADSHEET = active;
    return _MEM_SPREADSHEET;
  }
  throw new Error('SPREADSHEET_ID belum diatur di Script Properties dan script tidak terikat ke Google Sheet.');
}

function normalizeDeviceLimit(rawValue, fallbackValue) {
  var fallback = fallbackValue !== undefined ? fallbackValue : CONFIG_DEFAULTS.MAX_DEVICES_PER_USER;
  if (rawValue === null || rawValue === undefined) {
    return fallback;
  }
  var clean = String(rawValue).trim().toLowerCase();
  if (!clean || clean === 'global' || clean === 'ikut global' || clean === 'ikut pengaturan global' || clean === 'default') {
    return fallback;
  }
  if (clean === 'tanpa batas' || clean === 'unlimited' || clean === 'bebas' || clean === '0' || clean === '∞') {
    return 0;
  }
  var matchDigits = clean.match(/\d+/);
  var parsed = matchDigits ? parseInt(matchDigits[0], 10) : NaN;
  if (isNaN(parsed) || parsed < 0) {
    return fallback;
  }
  if (parsed > 25) {
    return 25;
  }
  return parsed;
}

function getSessionHours() {
  var hours = parseInt(getScriptProp('SESSION_HOURS', String(CONFIG_DEFAULTS.SESSION_HOURS)), 10);
  return isNaN(hours) || hours < 1 ? CONFIG_DEFAULTS.SESSION_HOURS : hours;
}

function getResetExpiryMinutes() {
  var mins = parseInt(getScriptProp('RESET_EXPIRY_MINUTES', String(CONFIG_DEFAULTS.RESET_EXPIRY_MINUTES)), 10);
  return isNaN(mins) || mins < 5 ? CONFIG_DEFAULTS.RESET_EXPIRY_MINUTES : mins;
}

function normalizeAppBaseUrl(rawUrl) {
  var val = String(rawUrl || '').trim();
  if (!val) return '';
  if (!/^https?:\/\//i.test(val)) {
    val = 'https://' + val;
  }
  var m = val.match(/^(https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?)(?:\/.*)?$/);
  if (!m) return '';
  return m[1].toLowerCase();
}

function getAllowedAppBaseUrl(requestedOrigin, settingsMap) {
  var configuredInDb = '';
  if (settingsMap && typeof settingsMap === 'object' && settingsMap.app_base_url) {
    configuredInDb = normalizeAppBaseUrl(settingsMap.app_base_url);
  } else if (typeof getAppSetting === 'function') {
    configuredInDb = normalizeAppBaseUrl(getAppSetting('app_base_url', ''));
  }
  if (configuredInDb) {
    return configuredInDb;
  }

  var configuredProp = normalizeAppBaseUrl(getScriptProp('APP_BASE_URL', ''));
  if (configuredProp && configuredProp.indexOf('.pages.dev') === -1) {
    return configuredProp;
  }

  var origin = normalizeAppBaseUrl(requestedOrigin);
  if (
    origin &&
    origin.indexOf('.pages.dev') === -1 &&
    origin.indexOf('localhost') === -1 &&
    origin.indexOf('127.0.0.1') === -1
  ) {
    return origin;
  }

  return normalizeAppBaseUrl(CONFIG_DEFAULTS.DEFAULT_APP_URL) || 'https://generatormedia.sditmutiarainsan.sch.id';
}

function nowDate() {
  return new Date();
}

function formatWibDateTime(dateObj) {
  var d = dateObj instanceof Date ? dateObj : new Date();
  return Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
}

function parseWibDateTime(str) {
  if (!str) return null;
  if (str instanceof Date) return str;
  var raw = String(str).trim();
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    raw = raw + ' 23:59:59';
  }
  // Mendukung 'YYYY-MM-DD HH:mm:ss' atau ISO string
  var iso = raw.indexOf('T') !== -1 ? raw : raw.replace(' ', 'T') + '+07:00';
  var parsed = new Date(iso);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function parseExpiryInputToWib(rawInput) {
  if (rawInput === null || rawInput === undefined) return '';
  var raw = String(rawInput).trim();
  var lower = raw.toLowerCase();
  if (!raw || lower === '0' || lower === 'tanpa batas' || lower === 'unlimited' || lower === 'selamanya') {
    return '';
  }
  if (/^\d+$/.test(raw)) {
    var daysNum = parseInt(raw, 10);
    return daysNum <= 0 ? '' : addDaysToNow(daysNum);
  }
  var daysMatch = lower.match(/^(\d+)\s*hari$/);
  if (daysMatch) {
    var dCount = parseInt(daysMatch[1], 10);
    return dCount <= 0 ? '' : addDaysToNow(dCount);
  }
  var normalized = raw;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
    normalized = normalized.replace('T', ' ') + ':00';
  }
  var parsed = parseWibDateTime(normalized);
  if (!parsed) {
    throw { code: 'VALIDATION_ERROR', message: 'Format masa berlaku "' + raw + '" tidak valid.' };
  }
  return formatWibDateTime(parsed);
}

function addHoursToNow(hours) {
  var d = new Date(Date.now() + hours * 3600 * 1000);
  return formatWibDateTime(d);
}

function addMinutesToNow(minutes) {
  var d = new Date(Date.now() + minutes * 60 * 1000);
  return formatWibDateTime(d);
}

function addDaysToNow(days) {
  var d = new Date(Date.now() + days * 24 * 3600 * 1000);
  return formatWibDateTime(d);
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonOk(data, message) {
  return jsonResponse({
    ok: true,
    message: message || '',
    data: data !== undefined ? data : null
  });
}

function jsonError(code, message, extra) {
  var payload = {
    ok: false,
    error: {
      code: code || 'ERROR',
      message: message || 'Permintaan gagal diproses.'
    }
  };
  if (extra) {
    payload.data = extra;
  }
  return jsonResponse(payload);
}
