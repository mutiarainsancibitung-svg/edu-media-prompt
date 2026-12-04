/**
 * Integrasi Google Drive untuk penyimpanan logo aplikasi dan backup database/kode aktivasi.
 */

function getOrCreateAssetsFolder() {
  var folderId = getScriptProp('DRIVE_FOLDER_ID', '');
  if (folderId) {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (e) {
      Logger.log('DRIVE_FOLDER_ID tidak valid, membuat folder baru: ' + e.message);
    }
  }
  var iter = DriveApp.getFoldersByName(CONFIG_DEFAULTS.DRIVE_FOLDER_NAME);
  var folder = iter.hasNext() ? iter.next() : DriveApp.createFolder(CONFIG_DEFAULTS.DRIVE_FOLDER_NAME);
  setScriptProp('DRIVE_FOLDER_ID', folder.getId());
  return folder;
}

function getOrCreateBackupFolder() {
  var assetsFolder = getOrCreateAssetsFolder();
  var iter = assetsFolder.getFoldersByName(CONFIG_DEFAULTS.BACKUP_SUBFOLDER_NAME);
  return iter.hasNext() ? iter.next() : assetsFolder.createFolder(CONFIG_DEFAULTS.BACKUP_SUBFOLDER_NAME);
}

function getOrCreatePaymentProofFolder() {
  var assetsFolder = getOrCreateAssetsFolder();
  var folderName = CONFIG_DEFAULTS.PAYMENT_PROOF_SUBFOLDER_NAME;
  var iter = assetsFolder.getFoldersByName(folderName);
  return iter.hasNext() ? iter.next() : assetsFolder.createFolder(folderName);
}

function savePaymentProofToDrive(base64Data, mimeType, originalFilename) {
  var allowedMimes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf'
  };
  var cleanMime = String(mimeType || '').toLowerCase();
  var ext = allowedMimes[cleanMime];
  if (!ext) {
    throw { code: 'VALIDATION_ERROR', message: 'Format bukti pembayaran harus JPG, PNG, WEBP, atau PDF.' };
  }

  var cleanBase64 = String(base64Data || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleanBase64) {
    throw { code: 'VALIDATION_ERROR', message: 'Data bukti pembayaran kosong.' };
  }

  var decoded;
  try {
    decoded = Utilities.base64Decode(cleanBase64);
  } catch (decodeErr) {
    throw { code: 'VALIDATION_ERROR', message: 'Bukti pembayaran tidak dapat dibaca.' };
  }
  if (!decoded || decoded.length < 1 || decoded.length > CONFIG_DEFAULTS.MAX_PAYMENT_PROOF_BYTES) {
    throw { code: 'VALIDATION_ERROR', message: 'Ukuran bukti pembayaran maksimal 5 MB.' };
  }

  var safeOriginal = String(originalFilename || 'bukti-pembayaran.' + ext)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  var filename = 'payment-' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss') + '-' + randomHex(5) + '-' + safeOriginal;
  if (filename.toLowerCase().slice(-(ext.length + 1)) !== '.' + ext) {
    filename += '.' + ext;
  }

  var folder = getOrCreatePaymentProofFolder();
  var file = folder.createFile(Utilities.newBlob(decoded, cleanMime, filename));
  file.setDescription('Bukti pembayaran Edu-Prompt Media. Akses dibatasi untuk pemilik/admin Google Drive.');

  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: cleanMime,
    webViewLink: file.getUrl()
  };
}

function saveLogoToDrive(base64Data, mimeType, originalFilename) {
  var allowedMimes = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif'
  };
  var ext = allowedMimes[String(mimeType || '').toLowerCase()];
  if (!ext) {
    throw new Error('Format logo harus PNG, JPG, WEBP, atau GIF. SVG tidak diperbolehkan.');
  }

  var cleanBase64 = String(base64Data || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!cleanBase64) {
    throw new Error('Data gambar logo kosong.');
  }
  var decoded = Utilities.base64Decode(cleanBase64);
  if (!decoded || decoded.length < 1 || decoded.length > 2 * 1024 * 1024) {
    throw new Error('Ukuran logo maksimal 2 MB.');
  }

  var folder = getOrCreateAssetsFolder();
  var filename = 'app-logo-' + randomHex(8) + '.' + ext;
  var blob = Utilities.newBlob(decoded, mimeType, filename);
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  var directUrl = 'https://lh3.googleusercontent.com/d/' + fileId;

  return {
    fileId: fileId,
    filename: filename,
    url: directUrl,
    originalFilename: String(originalFilename || filename)
  };
}

function deleteDriveFileSafely(fileId) {
  var id = String(fileId || '').trim();
  if (!id) return;
  try {
    var file = DriveApp.getFileById(id);
    file.setTrashed(true);
  } catch (e) {
    Logger.log('Gagal menghapus file Drive lama: ' + e.message);
  }
}

function getLogoAsDataUrl(fileId) {
  var id = String(fileId || '').trim();
  if (!id) return '';
  try {
    var file = DriveApp.getFileById(id);
    var blob = file.getBlob();
    var mime = blob.getContentType() || 'image/png';
    var b64 = Utilities.base64Encode(blob.getBytes());
    return 'data:' + mime + ';base64,' + b64;
  } catch (e) {
    return '';
  }
}

function backupActivationCodesToDrive(exportRows, adminEmail) {
  var backupFolder = getOrCreateBackupFolder();
  var stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd_HHmmss');
  var filename = 'MIM_Kode_Aktivasi_Backup_' + stamp + '.csv';

  var csvLines = [];
  for (var i = 0; i < exportRows.length; i++) {
    var r = exportRows[i];
    var escaped = [];
    for (var j = 0; j < r.length; j++) {
      var cell = String(r[j] !== undefined && r[j] !== null ? r[j] : '');
      escaped.push('"' + cell.replace(/"/g, '""') + '"');
    }
    csvLines.push(escaped.join(','));
  }

  var blob = Utilities.newBlob('\uFEFF' + csvLines.join('\r\n'), 'text/csv', filename);
  var file = backupFolder.createFile(blob);
  file.setDescription('Backup kode aktivasi diekspor oleh ' + (adminEmail || 'admin') + ' pada ' + formatWibDateTime());

  return {
    fileId: file.getId(),
    fileName: file.getName(),
    webViewLink: file.getUrl()
  };
}
