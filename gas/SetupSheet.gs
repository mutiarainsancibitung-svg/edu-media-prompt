/**
 * Jalankan fungsi `setupDatabase()` SATU KALI dari editor Google Apps Script
 * untuk menyiapkan semua sheet database, folder Google Drive, dan kunci enkripsi.
 */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Edu-Prompt DB')
      .addItem('1. Siapkan 8 Sheet & Folder Drive', 'setupDatabase')
      .addItem('2. Import MIGRATION_BUNDLE.json dari Drive', 'menuImportDatabaseFromDriveJson')
      .addItem('3. Cek Status & Integritas Data', 'menuVerifyDatabaseStatus')
      .addItem('4. Update Struktur & Kolom Database', 'menuUpgradeDatabaseSchema')
      .addToUi();
  } catch (e) {
    // Abaikan jika dijalankan di luar Spreadsheet UI
  }
}

function menuImportDatabaseFromDriveJson() {
  var importedSummary = importDatabaseFromDriveJson();
  try {
    SpreadsheetApp.getUi().alert(
      'Impor Database Selesai',
      'Seluruh data berhasil diimpor:\n' +
        Object.keys(importedSummary)
          .map(function (k) { return '- ' + k + ': ' + importedSummary[k] + ' baris'; })
          .join('\n'),
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  } catch (e) {
    // Abaikan di luar UI
  }
}

function menuVerifyDatabaseStatus() {
  var report = verifyDatabaseStatus();
  try {
    SpreadsheetApp.getUi().alert('Status Database Google Sheets', JSON.stringify(report, null, 2), SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (e) {
    // Abaikan di luar UI
  }
}

function menuUpgradeDatabaseSchema() {
  var report = upgradeDatabaseSchema();
  try {
    SpreadsheetApp.getUi().alert(
      'Update Database Selesai',
      'Struktur 9 sheet berhasil disinkronkan.\nOverride device dimigrasi: ' + (report.migratedDeviceOverrides || 0),
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  } catch (e) {
    // Abaikan di luar UI
  }
}

function checkDatabaseSchemaSyncStatus(forceFresh) {
  var cacheKey = 'edu_schema_sync_v2';
  if (!forceFresh) {
    var cached = getCachedJson(cacheKey);
    if (cached) return cached;
  }

  var ss = getSpreadsheet();
  var map = getSheetMap(ss);
  var names = Object.keys(SHEET_SCHEMAS);
  var missingBySheet = {};
  var outdatedCount = 0;

  for (var i = 0; i < names.length; i++) {
    var sheetName = names[i];
    var expected = SHEET_SCHEMAS[sheetName];
    var sheet = map[sheetName];
    if (!sheet) {
      missingBySheet[sheetName] = expected.slice();
      outdatedCount++;
      continue;
    }
    var lastCol = sheet.getLastColumn();
    if (lastCol < 1 || sheet.getLastRow() < 1) {
      missingBySheet[sheetName] = expected.slice();
      outdatedCount++;
      continue;
    }
    var currentHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
      return String(h || '').trim();
    });
    while (currentHeaders.length > 0 && currentHeaders[currentHeaders.length - 1] === '') {
      currentHeaders.pop();
    }
    var missing = [];
    for (var j = 0; j < expected.length; j++) {
      if (currentHeaders.indexOf(expected[j]) === -1) {
        missing.push(expected[j]);
      }
    }
    if (missing.length > 0 || currentHeaders.length !== expected.length) {
      missingBySheet[sheetName] = missing;
      outdatedCount++;
    }
  }

  var result = {
    needsUpgrade: outdatedCount > 0,
    outdatedCount: outdatedCount,
    missingBySheet: missingBySheet
  };
  setCachedJson(cacheKey, result, 600);
  return result;
}

function upgradeDatabaseSchema() {
  return withDbLock(function () {
    var ss = getSpreadsheet();
    _MEM_SHEET_MAP = null;
    var map = getSheetMap(ss);
    var names = Object.keys(SHEET_SCHEMAS);
    var summary = {};

    for (var i = 0; i < names.length; i++) {
      var sheetName = names[i];
      var targetHeaders = SHEET_SCHEMAS[sheetName];
      var sheet = map[sheetName];

      if (!sheet) {
        createSchemaSheet(ss, sheetName);
        summary[sheetName] = { action: 'created', addedColumns: targetHeaders.slice(), rows: 0 };
        continue;
      }

      var lastRow = sheet.getLastRow();
      var lastCol = Math.max(1, sheet.getLastColumn());
      if (lastRow === 0) {
        var hr = sheet.getRange(1, 1, 1, targetHeaders.length);
        hr.setNumberFormat('@');
        hr.setValues([targetHeaders]);
        hr.setFontWeight('bold');
        hr.setBackground('#dbeafe');
        sheet.setFrozenRows(1);
        summary[sheetName] = { action: 'initialized_headers', addedColumns: targetHeaders.slice(), rows: 0 };
        continue;
      }

      var rawHeaderRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
      var currentHeaders = [];
      for (var c = 0; c < rawHeaderRow.length; c++) {
        currentHeaders.push(String(rawHeaderRow[c] || '').trim());
      }
      while (currentHeaders.length > 0 && currentHeaders[currentHeaders.length - 1] === '') {
        currentHeaders.pop();
      }

      var addedColumns = [];
      for (var t = 0; t < targetHeaders.length; t++) {
        if (currentHeaders.indexOf(targetHeaders[t]) === -1) {
          addedColumns.push(targetHeaders[t]);
        }
      }

      var needsRewrite = addedColumns.length > 0 || currentHeaders.length !== targetHeaders.length;
      if (!needsRewrite) {
        for (var k = 0; k < targetHeaders.length; k++) {
          if (currentHeaders[k] !== targetHeaders[k]) {
            needsRewrite = true;
            break;
          }
        }
      }

      if (needsRewrite) {
        var rowCount = Math.max(0, lastRow - 1);
        var prefixMatches = currentHeaders.length < targetHeaders.length;
        if (prefixMatches) {
          for (var p = 0; p < currentHeaders.length; p++) {
            if (currentHeaders[p] !== targetHeaders[p]) {
              prefixMatches = false;
              break;
            }
          }
        }

        if (prefixMatches && addedColumns.length === targetHeaders.length - currentHeaders.length) {
          // Jalur cepat: cukup tambahkan kolom baru di ujung kanan tanpa menulis ulang seluruh baris lama
          var startCol = currentHeaders.length + 1;
          var appendedHeaders = targetHeaders.slice(currentHeaders.length);
          if (rowCount > 0) {
            sheet.getRange(2, startCol, rowCount, appendedHeaders.length).setNumberFormat('@');
          }
          var appendHeaderRange = sheet.getRange(1, startCol, 1, appendedHeaders.length);
          appendHeaderRange.setNumberFormat('@');
          appendHeaderRange.setValues([appendedHeaders]);
          appendHeaderRange.setFontWeight('bold').setBackground('#dbeafe');
          sheet.setFrozenRows(1);
          summary[sheetName] = { action: 'appended_columns', addedColumns: addedColumns, rows: rowCount };
        } else {
          var migratedMatrix = [targetHeaders];

          if (rowCount > 0) {
            var existingValues = sheet.getRange(2, 1, rowCount, lastCol).getValues();
            var colIndexMap = {};
            for (var ch = 0; ch < currentHeaders.length; ch++) {
              if (currentHeaders[ch]) {
                colIndexMap[currentHeaders[ch]] = ch;
              }
            }
            for (var r = 0; r < existingValues.length; r++) {
              var oldRow = existingValues[r];
              var outRow = new Array(targetHeaders.length);
              for (var th = 0; th < targetHeaders.length; th++) {
                var oldIdx = colIndexMap[targetHeaders[th]];
                if (oldIdx !== undefined && oldIdx < oldRow.length) {
                  outRow[th] = sanitizeSheetCell(unsanitizeCell(oldRow[oldIdx]));
                } else {
                  outRow[th] = '';
                }
              }
              migratedMatrix.push(outRow);
            }
          }

          if (lastCol > targetHeaders.length) {
            sheet.deleteColumns(targetHeaders.length + 1, lastCol - targetHeaders.length);
          }
          var fullRange = sheet.getRange(1, 1, migratedMatrix.length, targetHeaders.length);
          fullRange.setNumberFormat('@');
          fullRange.setValues(migratedMatrix);
          var headerRange = sheet.getRange(1, 1, 1, targetHeaders.length);
          headerRange.setFontWeight('bold');
          headerRange.setBackground('#dbeafe');
          sheet.setFrozenRows(1);
          summary[sheetName] = { action: 'migrated', addedColumns: addedColumns, rows: rowCount };
        }
      } else {
        summary[sheetName] = { action: 'up_to_date', addedColumns: [], rows: Math.max(0, lastRow - 1) };
      }
    }

    SpreadsheetApp.flush();
    invalidateAllSheetCaches();
    removeCachedKey('edu_schema_sync_v2');

    // Migrasikan setting legacy user_device_limit_<id> di app_settings ke kolom users.max_devices hanya jika ada
    var migratedDeviceOverrides = 0;
    var settingsRows = dbReadAll('app_settings', { bypassCache: true });
    var legacyDeviceRows = [];
    var legacyKeysToRemove = [];
    for (var s = 0; s < settingsRows.length; s++) {
      var key = String(settingsRows[s].setting_key || '');
      if (key.indexOf('user_device_limit_') === 0) {
        legacyDeviceRows.push(settingsRows[s]);
        legacyKeysToRemove.push(key);
      }
    }

    if (legacyDeviceRows.length > 0) {
      var usersRows = dbReadAll('users', { bypassCache: true });
      var userById = {};
      for (var u = 0; u < usersRows.length; u++) {
        userById[String(usersRows[u].id)] = usersRows[u];
      }
      for (var d = 0; d < legacyDeviceRows.length; d++) {
        var lr = legacyDeviceRows[d];
        var uidStr = String(lr.setting_key || '').replace('user_device_limit_', '');
        var userObj = userById[uidStr];
        var val = String(lr.setting_value || '').trim();
        if (userObj && val !== '' && String(userObj.max_devices || '').trim() === '') {
          dbUpdateRowByIndex('users', userObj._rowIndex, function (row) {
            row.max_devices = String(normalizeDeviceLimit(val, 1));
            return row;
          });
          migratedDeviceOverrides++;
        }
      }
      dbDeleteWhere('app_settings', function (row) {
        return legacyKeysToRemove.indexOf(String(row.setting_key || '')) !== -1;
      });
    }

    if (!getAppSetting('max_devices_per_user', '')) {
      saveAppSetting('max_devices_per_user', String(CONFIG_DEFAULTS.MAX_DEVICES_PER_USER));
    }
    if (!getAppSetting('app_base_url', '')) {
      var propUrl = normalizeAppBaseUrl(getScriptProp('APP_BASE_URL', ''));
      var seedUrl =
        propUrl && propUrl.indexOf('.pages.dev') === -1
          ? propUrl
          : CONFIG_DEFAULTS.DEFAULT_APP_URL;
      saveAppSetting('app_base_url', seedUrl);
      if (!propUrl || propUrl.indexOf('.pages.dev') !== -1) {
        setScriptProp('APP_BASE_URL', seedUrl);
      }
    }

    invalidateAllSheetCaches();
    removeCachedKey('edu_schema_sync_v2');
    Logger.log('=== UPDATE STRUKTUR DATABASE SELESAI ===');
    Logger.log(JSON.stringify(summary));

    return {
      sheets: summary,
      migratedDeviceOverrides: migratedDeviceOverrides,
      schemaVersion: '2026.12.4'
    };
  });
}

function setupDatabase() {
  var ss = ensureSheetsExist();
  var folder = getOrCreateAssetsFolder();
  var backupFolder = getOrCreateBackupFolder();
  var secretKey = getAppSecretKey();

  if (!getAppSetting('app_name', '')) {
    saveAppSetting('app_name', CONFIG_DEFAULTS.DEFAULT_APP_NAME);
  }
  if (!getAppSetting('app_tagline', '')) {
    saveAppSetting('app_tagline', CONFIG_DEFAULTS.DEFAULT_APP_TAGLINE);
  }
  if (!getAppSetting('app_credit', '')) {
    saveAppSetting('app_credit', CONFIG_DEFAULTS.DEFAULT_APP_CREDIT);
  }
  if (!getAppSetting('max_devices_per_user', '')) {
    saveAppSetting('max_devices_per_user', String(CONFIG_DEFAULTS.MAX_DEVICES_PER_USER));
  }
  if (!getAppSetting('app_base_url', '')) {
    saveAppSetting('app_base_url', CONFIG_DEFAULTS.DEFAULT_APP_URL);
  }

  Logger.log('=== SETUP DATABASE SELESAI ===');
  Logger.log('Spreadsheet ID: ' + ss.getId());
  Logger.log('Drive Assets Folder ID: ' + folder.getId());
  Logger.log('Drive Backup Folder ID: ' + backupFolder.getId());
  Logger.log('APP_SECRET_KEY length: ' + secretKey.length);

  return {
    spreadsheetId: ss.getId(),
    assetsFolderId: folder.getId(),
    backupFolderId: backupFolder.getId()
  };
}
