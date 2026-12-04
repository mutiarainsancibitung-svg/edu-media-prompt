/**
 * Jalankan fungsi `setupDatabase()` SATU KALI dari editor Google Apps Script
 * untuk menyiapkan semua sheet database, folder Google Drive, dan kunci enkripsi.
 */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Edu-Prompt DB')
      .addItem('1. Siapkan 8 Sheet & Folder Drive', 'setupDatabase')
      .addItem('2. Import MIGRATION_BUNDLE.json dari Drive', 'importDatabaseFromDriveJson')
      .addItem('3. Cek Status & Integritas Data', 'verifyDatabaseStatus')
      .addToUi();
  } catch (e) {
    // Abaikan jika dijalankan di luar Spreadsheet UI
  }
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
