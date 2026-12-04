/**
 * Lapisan database berbasis Google Sheets dengan dukungan LockService
 * untuk menggantikan tabel MySQL secara aman.
 */

function ensureSheetsExist() {
  var ss = getSpreadsheet();
  var sheetNames = Object.keys(SHEET_SCHEMAS);
  for (var i = 0; i < sheetNames.length; i++) {
    var name = sheetNames[i];
    var headers = SHEET_SCHEMAS[name];
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#fff7ed');
      sheet.setFrozenRows(1);
    } else if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#fff7ed');
      sheet.setFrozenRows(1);
    }
  }
  return ss;
}

function getDbSheet(sheetName) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    ensureSheetsExist();
    sheet = ss.getSheetByName(sheetName);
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

function sanitizeSheetCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  var str = String(value);
  // Cegah formula injection pada Google Sheets bila nilai diawali =, +, -, @
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function unsanitizeCell(value) {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return formatWibDateTime(value);
  return value;
}

function dbReadAll(sheetName) {
  var sheet = getDbSheet(sheetName);
  var lastRow = sheet.getLastRow();
  var headers = SHEET_SCHEMAS[sheetName];
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var results = [];
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var obj = { _rowIndex: i + 2 };
    var hasAny = false;
    for (var j = 0; j < headers.length; j++) {
      var val = unsanitizeCell(row[j]);
      if (val !== '') hasAny = true;
      obj[headers[j]] = val;
    }
    if (hasAny) {
      results.push(obj);
    }
  }
  return results;
}

function dbFindOne(sheetName, predicate) {
  var rows = dbReadAll(sheetName);
  for (var i = 0; i < rows.length; i++) {
    if (predicate(rows[i])) return rows[i];
  }
  return null;
}

function dbNextId(sheetName) {
  var rows = dbReadAll(sheetName);
  var maxId = 0;
  for (var i = 0; i < rows.length; i++) {
    var num = parseInt(rows[i].id, 10);
    if (!isNaN(num) && num > maxId) maxId = num;
  }
  return maxId + 1;
}

function dbInsert(sheetName, recordObj) {
  var sheet = getDbSheet(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var obj = {};
  for (var k in recordObj) {
    if (Object.prototype.hasOwnProperty.call(recordObj, k)) {
      obj[k] = recordObj[k];
    }
  }
  if (headers[0] === 'id' && (!obj.id || parseInt(obj.id, 10) < 1)) {
    obj.id = dbNextId(sheetName);
  }
  var rowValues = [];
  for (var i = 0; i < headers.length; i++) {
    var col = headers[i];
    rowValues.push(sanitizeSheetCell(obj[col] !== undefined ? obj[col] : ''));
  }
  var targetRow = Math.max(2, sheet.getLastRow() + 1);
  var range = sheet.getRange(targetRow, 1, 1, headers.length);
  range.setNumberFormat('@');
  // Kolom numerik tetap disimpan rapi
  range.setValues([rowValues]);
  SpreadsheetApp.flush();
  obj._rowIndex = targetRow;
  return obj;
}

function dbUpdateWhere(sheetName, predicate, updater) {
  var sheet = getDbSheet(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var rows = dbReadAll(sheetName);
  var updatedCount = 0;
  for (var i = 0; i < rows.length; i++) {
    var rowObj = rows[i];
    if (predicate(rowObj)) {
      var updatedObj = updater(rowObj) || rowObj;
      var values = [];
      for (var j = 0; j < headers.length; j++) {
        var col = headers[j];
        values.push(sanitizeSheetCell(updatedObj[col] !== undefined ? updatedObj[col] : ''));
      }
      var range = sheet.getRange(rowObj._rowIndex, 1, 1, headers.length);
      range.setNumberFormat('@');
      range.setValues([values]);
      updatedCount++;
    }
  }
  if (updatedCount > 0) SpreadsheetApp.flush();
  return updatedCount;
}

function dbDeleteWhere(sheetName, predicate) {
  var sheet = getDbSheet(sheetName);
  var rows = dbReadAll(sheetName);
  var deleted = 0;
  for (var i = rows.length - 1; i >= 0; i--) {
    if (predicate(rows[i])) {
      sheet.deleteRow(rows[i]._rowIndex);
      deleted++;
    }
  }
  if (deleted > 0) SpreadsheetApp.flush();
  return deleted;
}

function dbClearSheet(sheetName) {
  var sheet = getDbSheet(sheetName);
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
    SpreadsheetApp.flush();
  }
}

function getAppSetting(key, defaultValue) {
  var row = dbFindOne('app_settings', function (r) {
    return String(r.setting_key) === String(key);
  });
  if (!row) return defaultValue !== undefined ? defaultValue : '';
  return String(row.setting_value !== undefined ? row.setting_value : (defaultValue || ''));
}

function getAllAppSettingsMap() {
  var rows = dbReadAll('app_settings');
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    map[String(rows[i].setting_key)] = String(rows[i].setting_value || '');
  }
  return map;
}

function saveAppSetting(key, value) {
  var nowStr = formatWibDateTime();
  var found = dbUpdateWhere(
    'app_settings',
    function (r) { return String(r.setting_key) === String(key); },
    function (r) {
      r.setting_value = String(value);
      r.updated_at = nowStr;
      return r;
    }
  );
  if (found === 0) {
    dbInsert('app_settings', {
      setting_key: String(key),
      setting_value: String(value),
      updated_at: nowStr
    });
  }
}

function writeAuditLog(actorUserId, action, targetUserId, metadataObj) {
  try {
    dbInsert('audit_logs', {
      actor_user_id: actorUserId ? Number(actorUserId) : '',
      action: String(action || ''),
      target_user_id: targetUserId ? Number(targetUserId) : '',
      metadata: JSON.stringify(metadataObj || {}),
      created_at: formatWibDateTime()
    });
  } catch (err) {
    Logger.log('MIM audit log error: ' + err.message);
  }
}
