/**
 * Data Access Layer berbasis Google Sheets dengan Two-Tier Caching:
 * 1) Execution RAM cache (zero RPC berulang dalam 1 eksekusi request)
 * 2) CacheService ScriptCache (lintas request, otomatis diinvalidasi saat mutasi)
 * Dilengkapi batch insert (dbInsertMany), tail read (dbReadTail), dan O(1) row update.
 */

var _MEM_SHEET_MAP = null;
var _MEM_SCHEMA_READY = false;
var _MEM_TABLES = {};
var _MEM_NEXT_IDS = {};

var CACHE_SCHEMA_KEY = 'edu_schema_ready_v2';
var CACHE_PUBLIC_CONFIG_KEY = 'edu_pub_cfg_v2';
var CACHE_TBL_PREFIX = 'edu_tbl_v2_';
var CACHE_SEQ_PREFIX = 'edu_seq_v2_';
var CACHE_CHUNK_LIMIT = 45000;
var CACHE_MAX_CHUNKS = 5;
var CACHE_TABLE_TTL = 300;
var CACHE_PUBLIC_TTL = 900;

function resetExecutionMemoryCaches() {
  _MEM_SPREADSHEET = null;
  _MEM_SHEET_MAP = null;
  _MEM_SCHEMA_READY = false;
  _MEM_TABLES = {};
  _MEM_NEXT_IDS = {};
}

function getScriptCacheSafe() {
  try {
    return CacheService.getScriptCache();
  } catch (e) {
    return null;
  }
}

function getCachedJson(key) {
  var cache = getScriptCacheSafe();
  if (!cache) return null;
  try {
    var raw = cache.get(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function setCachedJson(key, value, ttlSeconds) {
  var cache = getScriptCacheSafe();
  if (!cache) return false;
  try {
    var raw = JSON.stringify(value);
    if (raw.length > CACHE_CHUNK_LIMIT) return false;
    cache.put(key, raw, ttlSeconds || 300);
    return true;
  } catch (e) {
    return false;
  }
}

function removeCachedKey(key) {
  var cache = getScriptCacheSafe();
  if (!cache) return;
  try {
    cache.remove(key);
  } catch (e) {
    // Abaikan error cache
  }
}

function shouldUseTableScriptCache(sheetName) {
  // audit_logs terus bertambah besar; pembacaan cukup via dbReadTail tanpa menyita kuota cache
  return sheetName !== 'audit_logs';
}

function readTableFromScriptCache(sheetName) {
  var cache = getScriptCacheSafe();
  if (!cache || !shouldUseTableScriptCache(sheetName)) return null;
  try {
    var metaKey = CACHE_TBL_PREFIX + sheetName + '_m';
    var metaRaw = cache.get(metaKey);
    if (!metaRaw) return null;
    var meta = JSON.parse(metaRaw);
    if (!meta || !meta.chunks || meta.chunks < 1 || meta.chunks > CACHE_MAX_CHUNKS) {
      return null;
    }
    var keys = [];
    for (var i = 0; i < meta.chunks; i++) {
      keys.push(CACHE_TBL_PREFIX + sheetName + '_c' + i);
    }
    var map = cache.getAll(keys);
    var combined = '';
    for (var j = 0; j < keys.length; j++) {
      if (!map[keys[j]]) return null;
      combined += map[keys[j]];
    }
    var parsed = JSON.parse(combined);
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}

function writeTableToScriptCache(sheetName, rows) {
  var cache = getScriptCacheSafe();
  if (!cache || !shouldUseTableScriptCache(sheetName)) return false;
  try {
    var raw = JSON.stringify(rows || []);
    if (raw.length > CACHE_CHUNK_LIMIT * CACHE_MAX_CHUNKS) {
      return false;
    }
    var chunks = Math.max(1, Math.ceil(raw.length / CACHE_CHUNK_LIMIT));
    var payload = {};
    for (var i = 0; i < chunks; i++) {
      payload[CACHE_TBL_PREFIX + sheetName + '_c' + i] = raw.slice(
        i * CACHE_CHUNK_LIMIT,
        (i + 1) * CACHE_CHUNK_LIMIT
      );
    }
    payload[CACHE_TBL_PREFIX + sheetName + '_m'] = JSON.stringify({ chunks: chunks });
    cache.putAll(payload, CACHE_TABLE_TTL);
    return true;
  } catch (e) {
    return false;
  }
}

function invalidateSheetCache(sheetName, keepSeq) {
  var cache = getScriptCacheSafe();
  if (!cache) return;
  try {
    var keys = [CACHE_TBL_PREFIX + sheetName + '_m'];
    if (!keepSeq) {
      keys.push(CACHE_SEQ_PREFIX + sheetName);
    }
    if (sheetName === 'app_settings' || sheetName === 'users') {
      keys.push(CACHE_PUBLIC_CONFIG_KEY);
    }
    cache.removeAll(keys);
  } catch (e) {
    // Abaikan error cache
  }
}

function invalidateAllSheetCaches() {
  var names = Object.keys(SHEET_SCHEMAS);
  var cache = getScriptCacheSafe();
  _MEM_TABLES = {};
  _MEM_NEXT_IDS = {};
  _MEM_SHEET_MAP = null;
  _MEM_SCHEMA_READY = false;
  if (!cache) return;
  try {
    var keys = [CACHE_PUBLIC_CONFIG_KEY, CACHE_SCHEMA_KEY];
    for (var i = 0; i < names.length; i++) {
      keys.push(CACHE_TBL_PREFIX + names[i] + '_m');
      keys.push(CACHE_SEQ_PREFIX + names[i]);
    }
    cache.removeAll(keys);
  } catch (e) {
    // Abaikan error cache
  }
}

function getSheetMap(ss) {
  if (_MEM_SHEET_MAP) return _MEM_SHEET_MAP;
  var sheets = ss.getSheets();
  var map = {};
  for (var i = 0; i < sheets.length; i++) {
    map[sheets[i].getName()] = sheets[i];
  }
  _MEM_SHEET_MAP = map;
  return map;
}

function createSchemaSheet(ss, sheetName) {
  var headers = SHEET_SCHEMAS[sheetName];
  var sheet = ss.insertSheet(sheetName);
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setNumberFormat('@');
  headerRange.setValues([headers]);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#dbeafe');
  sheet.setFrozenRows(1);
  if (!_MEM_SHEET_MAP) _MEM_SHEET_MAP = {};
  _MEM_SHEET_MAP[sheetName] = sheet;
  return sheet;
}

function ensureSheetsExist() {
  var ss = getSpreadsheet();
  if (_MEM_SCHEMA_READY) {
    return ss;
  }

  var cache = getScriptCacheSafe();
  if (cache) {
    try {
      if (cache.get(CACHE_SCHEMA_KEY) === '1') {
        _MEM_SCHEMA_READY = true;
        return ss;
      }
    } catch (e) {
      // Lanjutkan pengecekan manual jika cache error
    }
  }

  var map = getSheetMap(ss);
  var names = Object.keys(SHEET_SCHEMAS);
  for (var i = 0; i < names.length; i++) {
    var sheetName = names[i];
    var headers = SHEET_SCHEMAS[sheetName];
    var sheet = map[sheetName];
    if (!sheet) {
      createSchemaSheet(ss, sheetName);
    } else if (sheet.getLastRow() === 0) {
      var hr = sheet.getRange(1, 1, 1, headers.length);
      hr.setNumberFormat('@');
      hr.setValues([headers]);
      hr.setFontWeight('bold');
      hr.setBackground('#dbeafe');
      sheet.setFrozenRows(1);
    }
  }

  if (cache) {
    try {
      cache.put(CACHE_SCHEMA_KEY, '1', 21600);
    } catch (e) {
      // Abaikan error cache
    }
  }
  _MEM_SCHEMA_READY = true;
  return ss;
}

function getDbSheet(sheetName) {
  var ss = getSpreadsheet();
  var map = getSheetMap(ss);
  var sheet = map[sheetName];
  if (!sheet) {
    sheet = createSchemaSheet(ss, sheetName);
  }
  return sheet;
}

function withDbLock(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function sanitizeSheetCell(val) {
  if (val === null || val === undefined) return '';
  var s = String(val);
  if (/^[=+\-@]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function unsanitizeCell(val) {
  if (val === null || val === undefined) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
  }
  var s = String(val);
  if (/^'[=+\-@]/.test(s)) {
    return s.slice(1);
  }
  return s;
}

function cloneRowObj(row) {
  var copy = {};
  var keys = Object.keys(row);
  for (var i = 0; i < keys.length; i++) {
    copy[keys[i]] = row[keys[i]];
  }
  return copy;
}

function cloneRowList(rows) {
  var out = new Array(rows.length);
  for (var i = 0; i < rows.length; i++) {
    out[i] = cloneRowObj(rows[i]);
  }
  return out;
}

function mapRawMatrixToObjects(sheetName, values, startRowIndex) {
  var headers = SHEET_SCHEMAS[sheetName];
  var out = [];
  for (var r = 0; r < values.length; r++) {
    var rowArr = values[r];
    var obj = {};
    var hasAny = false;
    for (var c = 0; c < headers.length; c++) {
      var cellVal = unsanitizeCell(rowArr[c]);
      if (cellVal !== '') hasAny = true;
      obj[headers[c]] = cellVal;
    }
    if (hasAny) {
      obj._rowIndex = startRowIndex + r;
      out.push(obj);
    }
  }
  return out;
}

function computeMaxId(rows) {
  var maxId = 0;
  for (var i = 0; i < rows.length; i++) {
    var idNum = Number(rows[i].id || 0);
    if (idNum > maxId) maxId = idNum;
  }
  return maxId;
}

function dbReadAll(sheetName, options) {
  var bypassCache = Boolean(options && options.bypassCache);

  if (!bypassCache && _MEM_TABLES[sheetName]) {
    return cloneRowList(_MEM_TABLES[sheetName]);
  }

  if (!bypassCache && shouldUseTableScriptCache(sheetName)) {
    var fromCache = readTableFromScriptCache(sheetName);
    if (fromCache) {
      _MEM_TABLES[sheetName] = fromCache;
      if (SHEET_SCHEMAS[sheetName][0] === 'id') {
        _MEM_NEXT_IDS[sheetName] = computeMaxId(fromCache) + 1;
      }
      return cloneRowList(fromCache);
    }
  }

  var sheet = getDbSheet(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var lastRow = sheet.getLastRow();
  var out = [];

  if (lastRow > 1) {
    var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
    out = mapRawMatrixToObjects(sheetName, values, 2);
  }

  _MEM_TABLES[sheetName] = out;
  if (headers[0] === 'id') {
    _MEM_NEXT_IDS[sheetName] = computeMaxId(out) + 1;
  }
  writeTableToScriptCache(sheetName, out);
  return cloneRowList(out);
}

function dbReadTail(sheetName, maxRows, options) {
  var limit = Math.max(1, Number(maxRows || 100));
  var bypassCache = Boolean(options && options.bypassCache);

  if (!bypassCache && _MEM_TABLES[sheetName]) {
    var cached = _MEM_TABLES[sheetName];
    var slice = cached.length > limit ? cached.slice(cached.length - limit) : cached;
    return cloneRowList(slice);
  }

  if (!bypassCache && shouldUseTableScriptCache(sheetName)) {
    var all = dbReadAll(sheetName, options);
    return all.length > limit ? all.slice(all.length - limit) : all;
  }

  var sheet = getDbSheet(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  var startDataRow = Math.max(2, lastRow - limit + 1);
  var count = lastRow - startDataRow + 1;
  var values = sheet.getRange(startDataRow, 1, count, headers.length).getValues();
  return mapRawMatrixToObjects(sheetName, values, startDataRow);
}

function dbFindOne(sheetName, predicate) {
  var rows = dbReadAll(sheetName);
  for (var i = 0; i < rows.length; i++) {
    if (predicate(rows[i])) return rows[i];
  }
  return null;
}

function dbNextId(sheetName) {
  if (_MEM_NEXT_IDS[sheetName] > 0) {
    return _MEM_NEXT_IDS[sheetName];
  }
  if (_MEM_TABLES[sheetName]) {
    var nextFromMem = computeMaxId(_MEM_TABLES[sheetName]) + 1;
    _MEM_NEXT_IDS[sheetName] = nextFromMem;
    return nextFromMem;
  }

  var cache = getScriptCacheSafe();
  if (cache) {
    try {
      var seqRaw = cache.get(CACHE_SEQ_PREFIX + sheetName);
      if (seqRaw) {
        var seqVal = parseInt(seqRaw, 10);
        if (!isNaN(seqVal) && seqVal > 0) {
          _MEM_NEXT_IDS[sheetName] = seqVal;
          return seqVal;
        }
      }
    } catch (e) {
      // Abaikan error cache
    }
  }

  // Baca hanya kolom A (ID) daripada seluruh kolom untuk efisiensi
  var sheet = getDbSheet(sheetName);
  var lastRow = sheet.getLastRow();
  var maxId = 0;
  if (lastRow > 1) {
    var idCol = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < idCol.length; i++) {
      var idVal = Number(idCol[i][0] || 0);
      if (idVal > maxId) maxId = idVal;
    }
  }
  var computed = maxId + 1;
  _MEM_NEXT_IDS[sheetName] = computed;
  if (cache) {
    try {
      cache.put(CACHE_SEQ_PREFIX + sheetName, String(computed), CACHE_TABLE_TTL);
    } catch (e) {
      // Abaikan
    }
  }
  return computed;
}

function buildSheetRowArray(headers, obj) {
  var rowValues = new Array(headers.length);
  for (var i = 0; i < headers.length; i++) {
    rowValues[i] = sanitizeSheetCell(obj[headers[i]] !== undefined ? obj[headers[i]] : '');
  }
  return rowValues;
}

function dbInsertMany(sheetName, records) {
  if (!records || records.length === 0) return [];

  var sheet = getDbSheet(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var hasIdCol = headers[0] === 'id';
  var nextId = hasIdCol ? dbNextId(sheetName) : 0;
  var startRow = Math.max(2, sheet.getLastRow() + 1);
  var matrix = new Array(records.length);
  var createdObjs = new Array(records.length);
  var maxAssignedId = nextId - 1;

  for (var r = 0; r < records.length; r++) {
    var src = records[r] || {};
    var copy = cloneRowObj(src);
    if (hasIdCol) {
      if (!copy.id) {
        copy.id = String(nextId);
        nextId += 1;
      } else {
        copy.id = String(copy.id);
      }
      var numId = Number(copy.id || 0);
      if (numId > maxAssignedId) maxAssignedId = numId;
    }

    var normalizedObj = {};
    for (var h = 0; h < headers.length; h++) {
      var key = headers[h];
      normalizedObj[key] = copy[key] !== undefined && copy[key] !== null ? String(copy[key]) : '';
    }
    normalizedObj._rowIndex = startRow + r;
    matrix[r] = buildSheetRowArray(headers, normalizedObj);
    createdObjs[r] = normalizedObj;
  }

  var targetRange = sheet.getRange(startRow, 1, matrix.length, headers.length);
  targetRange.setNumberFormat('@');
  targetRange.setValues(matrix);

  if (hasIdCol) {
    var updatedNextId = Math.max(nextId, maxAssignedId + 1);
    _MEM_NEXT_IDS[sheetName] = updatedNextId;
    var cache = getScriptCacheSafe();
    if (cache) {
      try {
        cache.put(CACHE_SEQ_PREFIX + sheetName, String(updatedNextId), CACHE_TABLE_TTL);
      } catch (e) {
        // Abaikan
      }
    }
  }

  if (_MEM_TABLES[sheetName]) {
    for (var k = 0; k < createdObjs.length; k++) {
      _MEM_TABLES[sheetName].push(cloneRowObj(createdObjs[k]));
    }
  }

  invalidateSheetCache(sheetName, true);
  return createdObjs;
}

function dbInsert(sheetName, record) {
  var inserted = dbInsertMany(sheetName, [record]);
  return inserted[0];
}

function dbUpdateRowByIndex(sheetName, rowIndex, updater) {
  var idx = Number(rowIndex || 0);
  if (idx < 2) return false;

  var sheet = getDbSheet(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var currentObj = null;
  var memPos = -1;

  if (_MEM_TABLES[sheetName]) {
    var list = _MEM_TABLES[sheetName];
    for (var i = 0; i < list.length; i++) {
      if (Number(list[i]._rowIndex) === idx) {
        currentObj = cloneRowObj(list[i]);
        memPos = i;
        break;
      }
    }
  }

  if (!currentObj) {
    var rawRow = sheet.getRange(idx, 1, 1, headers.length).getValues()[0];
    currentObj = mapRawMatrixToObjects(sheetName, [rawRow], idx)[0];
    if (!currentObj) return false;
  }

  var updated = typeof updater === 'function' ? updater(currentObj) : currentObj;
  var rowValues = buildSheetRowArray(headers, updated);
  var range = sheet.getRange(idx, 1, 1, headers.length);
  range.setNumberFormat('@');
  range.setValues([rowValues]);

  updated._rowIndex = idx;
  if (_MEM_TABLES[sheetName] && memPos >= 0) {
    _MEM_TABLES[sheetName][memPos] = cloneRowObj(updated);
  } else {
    delete _MEM_TABLES[sheetName];
  }

  invalidateSheetCache(sheetName, true);
  return true;
}

function dbUpdateWhere(sheetName, predicate, updater) {
  var rows = dbReadAll(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var sheet = getDbSheet(sheetName);
  var updates = [];

  for (var i = 0; i < rows.length; i++) {
    if (predicate(rows[i])) {
      var updated = updater(cloneRowObj(rows[i]));
      updated._rowIndex = rows[i]._rowIndex;
      updates.push({
        memIndex: i,
        rowIndex: Number(rows[i]._rowIndex),
        obj: updated
      });
    }
  }

  if (updates.length === 0) return 0;

  // Gabungkan baris berurutan agar hanya menulis blok minimal ke Google Sheets
  updates.sort(function (a, b) {
    return a.rowIndex - b.rowIndex;
  });

  var startIdx = 0;
  while (startIdx < updates.length) {
    var endIdx = startIdx;
    while (
      endIdx + 1 < updates.length &&
      updates[endIdx + 1].rowIndex === updates[endIdx].rowIndex + 1
    ) {
      endIdx += 1;
    }
    var count = endIdx - startIdx + 1;
    var matrix = new Array(count);
    for (var m = 0; m < count; m++) {
      matrix[m] = buildSheetRowArray(headers, updates[startIdx + m].obj);
    }
    var blockRange = sheet.getRange(updates[startIdx].rowIndex, 1, count, headers.length);
    blockRange.setNumberFormat('@');
    blockRange.setValues(matrix);
    startIdx = endIdx + 1;
  }

  if (_MEM_TABLES[sheetName]) {
    for (var u = 0; u < updates.length; u++) {
      _MEM_TABLES[sheetName][updates[u].memIndex] = cloneRowObj(updates[u].obj);
    }
  }

  invalidateSheetCache(sheetName, true);
  return updates.length;
}

function dbDeleteWhere(sheetName, predicate) {
  var rows = dbReadAll(sheetName);
  var sheet = getDbSheet(sheetName);
  var deleted = 0;

  for (var i = rows.length - 1; i >= 0; i--) {
    if (predicate(rows[i])) {
      sheet.deleteRow(rows[i]._rowIndex);
      deleted += 1;
    }
  }

  if (deleted > 0) {
    SpreadsheetApp.flush();
    delete _MEM_TABLES[sheetName];
    delete _MEM_NEXT_IDS[sheetName];
    invalidateSheetCache(sheetName, false);
  }
  return deleted;
}

function dbClearSheet(sheetName) {
  var sheet = getDbSheet(sheetName);
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
    SpreadsheetApp.flush();
  }
  delete _MEM_TABLES[sheetName];
  delete _MEM_NEXT_IDS[sheetName];
  invalidateSheetCache(sheetName, false);
}

function getAllAppSettingsMap(options) {
  var rows = dbReadAll('app_settings', options);
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    map[String(rows[i].setting_key)] = String(rows[i].setting_value || '');
  }
  return map;
}

function getAppSetting(key, fallback) {
  var map = getAllAppSettingsMap();
  if (Object.prototype.hasOwnProperty.call(map, key) && map[key] !== '') {
    return map[key];
  }
  return fallback !== undefined ? fallback : '';
}

function saveAppSetting(key, value) {
  var nowStr = formatWibDateTime();
  var existing = dbFindOne('app_settings', function (s) {
    return String(s.setting_key) === String(key);
  });
  if (existing) {
    dbUpdateRowByIndex('app_settings', existing._rowIndex, function (row) {
      row.setting_value = String(value);
      row.updated_at = nowStr;
      return row;
    });
  } else {
    dbInsert('app_settings', {
      setting_key: String(key),
      setting_value: String(value),
      updated_at: nowStr
    });
  }
}

function deleteAppSetting(key) {
  return dbDeleteWhere('app_settings', function (s) {
    return String(s.setting_key) === String(key);
  });
}

function getGlobalDeviceLimit(settingsMap) {
  var map = settingsMap || getAllAppSettingsMap();
  return normalizeDeviceLimit(map.max_devices_per_user, CONFIG_DEFAULTS.MAX_DEVICES_PER_USER);
}

function getUserCustomDeviceLimit(userIdOrObj, settingsMap) {
  var userRow = null;
  var uid = 0;
  if (userIdOrObj && typeof userIdOrObj === 'object') {
    userRow = userIdOrObj;
    uid = Number(userRow.id || 0);
  } else {
    uid = Number(userIdOrObj || 0);
    if (uid > 0) {
      userRow = dbFindOne('users', function (u) {
        return Number(u.id) === uid;
      });
    }
  }
  if (userRow && userRow.max_devices !== undefined && String(userRow.max_devices).trim() !== '') {
    return normalizeDeviceLimit(userRow.max_devices, null);
  }
  var map = settingsMap || getAllAppSettingsMap();
  var key = 'user_device_limit_' + String(uid);
  if (!Object.prototype.hasOwnProperty.call(map, key) || String(map[key]).trim() === '') {
    return null;
  }
  return normalizeDeviceLimit(map[key], null);
}

function getEffectiveDeviceLimit(userIdOrObj, settingsMap) {
  var map = settingsMap || getAllAppSettingsMap();
  var customLimit = getUserCustomDeviceLimit(userIdOrObj, map);
  if (customLimit !== null) {
    return customLimit;
  }
  return getGlobalDeviceLimit(map);
}

function setUserDeviceLimit(userId, rawLimitOrGlobal) {
  var uid = Number(userId || 0);
  if (uid < 1) return null;
  var target = dbFindOne('users', function (u) {
    return Number(u.id) === uid;
  });
  if (!target) return null;

  var normalizedStr = '';
  if (
    rawLimitOrGlobal !== null &&
    rawLimitOrGlobal !== undefined &&
    String(rawLimitOrGlobal).trim() !== '' &&
    String(rawLimitOrGlobal).trim().toLowerCase() !== 'global'
  ) {
    var num = normalizeDeviceLimit(rawLimitOrGlobal, -1);
    if (num >= 0) normalizedStr = String(num);
  }

  dbUpdateRowByIndex('users', target._rowIndex, function (u) {
    u.max_devices = normalizedStr;
    return u;
  });
  deleteAppSetting('user_device_limit_' + String(uid));
  return normalizedStr === '' ? null : Number(normalizedStr);
}

function writeAuditLog(actorUserId, actionName, targetUserId, metadataObj) {
  try {
    dbInsert('audit_logs', {
      actor_user_id: actorUserId ? String(actorUserId) : '',
      action: String(actionName || ''),
      target_user_id: targetUserId ? String(targetUserId) : '',
      metadata: metadataObj ? JSON.stringify(metadataObj) : '',
      created_at: formatWibDateTime()
    });
  } catch (err) {
    Logger.log('MIM audit log error: ' + err.message);
  }
}
