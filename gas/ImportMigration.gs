/**
 * Utilitas impor 1-klik database hasil migrasi SQL (MIGRATION_BUNDLE.json)
 * ke seluruh 8 sheet di Google Sheets serta verifikasi integritas enkripsi.
 */

function findDriveFileByName(name) {
  try {
    var folder = getOrCreateAssetsFolder();
    var inFolder = folder.getFilesByName(name);
    if (inFolder.hasNext()) {
      return inFolder.next();
    }
  } catch (e) {
    // Abaikan dan cari di seluruh My Drive
  }

  var files = DriveApp.getFilesByName(name);
  var newest = null;
  while (files.hasNext()) {
    var candidate = files.next();
    if (!newest || candidate.getLastUpdated() > newest.getLastUpdated()) {
      newest = candidate;
    }
  }
  return newest;
}

function importDatabaseFromDriveJson(customFileName) {
  var fileName = customFileName || 'MIGRATION_BUNDLE.json';
  var file = findDriveFileByName(fileName);
  if (!file) {
    throw new Error(
      'File "' +
        fileName +
        '" tidak ditemukan di Google Drive Anda. Unggah file migration/output/MIGRATION_BUNDLE.json ke Google Drive (atau folder EduPromptMedia_Assets) terlebih dahulu.'
    );
  }

  var rawJson = file.getBlob().getDataAsString('UTF-8');
  var bundle = JSON.parse(rawJson);
  if (!bundle || !bundle.sheets) {
    throw new Error('Format MIGRATION_BUNDLE.json tidak valid.');
  }

  if (bundle.appSecretKey) {
    setScriptProp('APP_SECRET_KEY', String(bundle.appSecretKey).trim());
  } else {
    getAppSecretKey();
  }

  var ss = ensureSheetsExist();
  getOrCreateAssetsFolder();
  getOrCreateBackupFolder();

  var importedSummary = {};
  var sheetNames = Object.keys(SHEET_SCHEMAS);

  for (var i = 0; i < sheetNames.length; i++) {
    var sheetName = sheetNames[i];
    var matrix = bundle.sheets[sheetName];
    var expectedHeaders = SHEET_SCHEMAS[sheetName];

    if (!matrix || !matrix.length) {
      matrix = [expectedHeaders];
    }

    var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
    sheet.clearContents();
    sheet.clearFormats();

    var numRows = matrix.length;
    var numCols = expectedHeaders.length;
    var sourceHeaders = (matrix[0] || []).map(function (h) { return String(h || '').trim(); });
    var sourceIndexByHeader = {};
    for (var sh = 0; sh < sourceHeaders.length; sh++) {
      if (sourceHeaders[sh]) sourceIndexByHeader[sourceHeaders[sh]] = sh;
    }

    var fullRange = sheet.getRange(1, 1, numRows, numCols);
    // Wajib format Plain Text (@) sebelum setValues agar tanggal & hash $2y$10$ tetap utuh
    fullRange.setNumberFormat('@');

    var normalized = [expectedHeaders.slice()];
    for (var r = 1; r < numRows; r++) {
      var row = matrix[r] || [];
      var outRow = [];
      for (var c = 0; c < numCols; c++) {
        var headerName = expectedHeaders[c];
        var srcIdx = sourceIndexByHeader[headerName] !== undefined ? sourceIndexByHeader[headerName] : c;
        outRow.push(row[srcIdx] !== undefined && row[srcIdx] !== null ? String(row[srcIdx]) : '');
      }
      normalized.push(outRow);
    }

    var chunkSize = 500;
    for (var start = 0; start < normalized.length; start += chunkSize) {
      var slice = normalized.slice(start, start + chunkSize);
      sheet.getRange(start + 1, 1, slice.length, numCols).setValues(slice);
    }

    sheet.getRange(1, 1, 1, numCols).setFontWeight('bold').setBackground('#dbeafe');
    sheet.setFrozenRows(1);
    importedSummary[sheetName] = Math.max(0, numRows - 1);
  }

  SpreadsheetApp.flush();
  invalidateAllSheetCaches();
  Logger.log('=== IMPOR DATABASE SELESAI ===');
  Logger.log(JSON.stringify(importedSummary));

  try {
    var ui = SpreadsheetApp.getUi();
    ui.alert(
      'Impor Database Selesai',
      'Seluruh data SQL lama berhasil diimpor ke 8 sheet:\n' +
        Object.keys(importedSummary)
          .map(function (k) {
            return '- ' + k + ': ' + importedSummary[k] + ' baris';
          })
          .join('\n'),
      ui.ButtonSet.OK
    );
  } catch (e) {
    // Dijalankan dari editor Apps Script (bukan UI Spreadsheet)
  }

  return importedSummary;
}

function verifyDatabaseStatus() {
  var ss = ensureSheetsExist();
  var secretKey = getAppSecretKey();
  var counts = {};
  var sheetNames = Object.keys(SHEET_SCHEMAS);

  for (var i = 0; i < sheetNames.length; i++) {
    var name = sheetNames[i];
    var sh = ss.getSheetByName(name);
    counts[name] = sh ? Math.max(0, sh.getLastRow() - 1) : 0;
  }

  var sampleCodeOk = false;
  var codes = dbReadAll('access_codes');
  for (var j = 0; j < codes.length; j++) {
    if (codes[j].code_encrypted && String(codes[j].code_encrypted).indexOf('GAS-V1:') === 0) {
      var plain = decryptAccessCode(codes[j].code_encrypted);
      if (plain && sha256Hex(plain.toUpperCase()) === String(codes[j].code_hash)) {
        sampleCodeOk = true;
        break;
      }
    }
  }

  var report = {
    spreadsheetId: ss.getId(),
    appSecretKeyConfigured: Boolean(secretKey),
    sampleEncryptedCodeValid: sampleCodeOk,
    counts: counts
  };
  Logger.log('=== STATUS DATABASE GOOGLE SHEETS ===');
  Logger.log(JSON.stringify(report, null, 2));

  try {
    var ui = SpreadsheetApp.getUi();
    ui.alert('Status Database Google Sheets', JSON.stringify(report, null, 2), ui.ButtonSet.OK);
  } catch (e) {
    // Abaikan jika bukan konteks UI Spreadsheet
  }

  return report;
}
