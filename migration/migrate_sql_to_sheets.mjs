/**
 * Skrip Migrasi Database SQL -> Google Sheets (CSV & 1-File JSON Bundle)
 *
 * Cara jalankan dari folder edu-media-prompt-app:
 *   npm run migrate:sql
 *
 * Output tersimpan di migration/output/ (di-ignore oleh .gitignore):
 * - MIGRATION_BUNDLE.json  -> Unggah ke Google Drive lalu jalankan importDatabaseFromDriveJson() di Apps Script
 * - 8 file *.csv           -> Alternatif impor manual per tab ke Google Sheets
 * - GAS_SCRIPT_PROPERTIES.txt -> Referensi Script Properties
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const parentRoot = path.resolve(projectRoot, '..');

const DEFAULT_SQL_PATH = path.join(parentRoot, 'u496471747_generatormedia.sql');
const DEFAULT_PHP_KEY_PATH = path.join(parentRoot, 'public_html', 'storage', 'app_secret.key');
const OUTPUT_DIR = path.join(__dirname, 'output');

const SCHEMAS = {
  users: [
    'id', 'name', 'email', 'referral_code', 'referred_by_user_id',
    'password_hash', 'must_change_password', 'role', 'status', 'created_at', 'last_login_at'
  ],
  access_codes: [
    'id', 'code_hash', 'code_encrypted', 'assigned_email', 'created_by',
    'expires_at', 'max_uses', 'used_count', 'used_by_user_id', 'used_at', 'status', 'created_at'
  ],
  device_bindings: [
    'id', 'user_id', 'token_hash', 'device_label', 'browser',
    'operating_system', 'device_type', 'first_seen_at', 'last_seen_at', 'is_active'
  ],
  sessions: [
    'id', 'user_id', 'device_id', 'session_hash', 'expires_at',
    'revoked_at', 'created_at', 'last_seen_at'
  ],
  audit_logs: [
    'id', 'actor_user_id', 'action', 'target_user_id', 'metadata', 'created_at'
  ],
  login_attempts: [
    'id', 'email_hash', 'ip_hash', 'attempted_at'
  ],
  app_settings: [
    'setting_key', 'setting_value', 'updated_at'
  ],
  password_resets: [
    'id', 'user_id', 'email_hash', 'token_hash', 'code_hash',
    'expires_at', 'used_at', 'requested_by', 'created_at'
  ]
};

function parseSqlInserts(sqlText) {
  const tables = {};
  const insertRegex = /INSERT INTO `(\w+)`\s*\(([^)]+)\)\s*VALUES\s*/g;
  let match;

  while ((match = insertRegex.exec(sqlText)) !== null) {
    const tableName = match[1];
    const columns = match[2].split(',').map((c) => c.trim().replace(/^`|`$/g, ''));
    let idx = insertRegex.lastIndex;
    if (!tables[tableName]) tables[tableName] = { columns, rows: [] };

    while (idx < sqlText.length) {
      while (idx < sqlText.length && /[\s,]/.test(sqlText[idx])) idx++;
      if (sqlText[idx] === ';') {
        idx++;
        break;
      }
      if (sqlText[idx] !== '(') break;
      idx++;

      const tuple = [];
      while (idx < sqlText.length) {
        while (idx < sqlText.length && /\s/.test(sqlText[idx])) idx++;
        if (sqlText[idx] === ')') {
          idx++;
          break;
        }
        if (sqlText[idx] === "'") {
          idx++;
          let val = '';
          while (idx < sqlText.length) {
            const ch = sqlText[idx];
            if (ch === '\\') {
              idx++;
              if (idx >= sqlText.length) break;
              const esc = sqlText[idx];
              if (esc === 'n') val += '\n';
              else if (esc === 'r') val += '\r';
              else if (esc === 't') val += '\t';
              else if (esc === '0') val += '\0';
              else val += esc;
              idx++;
            } else if (ch === "'" && sqlText[idx + 1] === "'") {
              val += "'";
              idx += 2;
            } else if (ch === "'") {
              idx++;
              break;
            } else {
              val += ch;
              idx++;
            }
          }
          tuple.push(val);
        } else {
          let token = '';
          while (idx < sqlText.length && sqlText[idx] !== ',' && sqlText[idx] !== ')') {
            token += sqlText[idx];
            idx++;
          }
          const trimmed = token.trim();
          tuple.push(trimmed.toUpperCase() === 'NULL' ? '' : trimmed);
        }

        while (idx < sqlText.length && /\s/.test(sqlText[idx])) idx++;
        if (sqlText[idx] === ',') {
          idx++;
        } else if (sqlText[idx] === ')') {
          idx++;
          break;
        }
      }

      const rowObj = {};
      columns.forEach((col, i) => {
        rowObj[col] = tuple[i] !== undefined ? tuple[i] : '';
      });
      tables[tableName].rows.push(rowObj);
    }
  }

  return tables;
}

function decryptPhpAccessCode(encodedValue, phpSecretKey) {
  if (!encodedValue || !phpSecretKey) return '';
  let raw;
  try {
    raw = Buffer.from(String(encodedValue).trim(), 'base64');
  } catch {
    return '';
  }
  if (raw.length < 29) return '';
  try {
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const cipher = raw.subarray(28);
    const key = crypto.createHash('sha256').update(phpSecretKey, 'utf8').digest();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    decipher.setAAD(Buffer.from('MIM-ACCESS-CODE-V1', 'utf8'));
    return Buffer.concat([decipher.update(cipher), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}

function encryptGasAccessCode(plainCode, masterKey) {
  const encKey = crypto.createHash('sha256').update(`ENC:${masterKey}`, 'utf8').digest();
  const macKey = crypto.createHash('sha256').update(`MAC:${masterKey}`, 'utf8').digest();
  const nonce = crypto.randomBytes(16);
  const plainBuf = Buffer.from(String(plainCode || ''), 'utf8');

  const cipherChunks = [];
  for (let offset = 0; offset < plainBuf.length; offset += 32) {
    const blockIndex = Math.floor(offset / 32);
    const counterInput = Buffer.concat([
      nonce,
      Buffer.from([
        (blockIndex >> 24) & 0xff,
        (blockIndex >> 16) & 0xff,
        (blockIndex >> 8) & 0xff,
        blockIndex & 0xff,
      ]),
    ]);
    const keystream = crypto.createHmac('sha256', encKey).update(counterInput).digest();
    const slice = Buffer.alloc(Math.min(32, plainBuf.length - offset));
    for (let j = 0; j < slice.length; j++) {
      slice[j] = plainBuf[offset + j] ^ keystream[j];
    }
    cipherChunks.push(slice);
  }
  const cipherBuf = Buffer.concat(cipherChunks);
  const macInput = Buffer.concat([Buffer.from('MIM-ACCESS-CODE-GAS-V1|', 'utf8'), nonce, cipherBuf]);
  const macBuf = crypto.createHmac('sha256', macKey).update(macInput).digest();
  return `GAS-V1:${Buffer.concat([nonce, macBuf, cipherBuf]).toString('base64')}`;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function writeCsv(filePath, headers, rows) {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    const line = headers.map((h) => escapeCsvCell(row[h] !== undefined ? row[h] : '')).join(',');
    lines.push(line);
  }
  fs.writeFileSync(filePath, lines.join('\r\n'), 'utf8');
}

function sanitizeSheetCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/^[=+\-@]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function main() {
  const sqlPath = process.env.SQL_PATH || DEFAULT_SQL_PATH;
  const phpKeyPath = process.env.PHP_KEY_PATH || DEFAULT_PHP_KEY_PATH;

  if (!fs.existsSync(sqlPath)) {
    console.error(`File SQL tidak ditemukan di: ${sqlPath}`);
    process.exit(1);
  }

  const sqlText = fs.readFileSync(sqlPath, 'utf8');
  const parsed = parseSqlInserts(sqlText);
  const phpSecret = fs.existsSync(phpKeyPath) ? fs.readFileSync(phpKeyPath, 'utf8').trim() : '';

  const gasMasterKey =
    (process.env.GAS_APP_SECRET_KEY || '').trim() ||
    (phpSecret ? crypto.createHmac('sha256', phpSecret).update('edu-prompt-gas-migration-key').digest('hex') : crypto.randomBytes(32).toString('hex'));

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let reencryptedCodes = 0;
  let failedCodes = 0;

  if (parsed.access_codes) {
    for (const row of parsed.access_codes.rows) {
      if (row.code_encrypted && phpSecret) {
        const plain = decryptPhpAccessCode(row.code_encrypted, phpSecret);
        const expectedHash = plain ? crypto.createHash('sha256').update(plain.trim().toUpperCase(), 'utf8').digest('hex') : '';
        if (plain && expectedHash === row.code_hash) {
          row.code_encrypted = encryptGasAccessCode(plain, gasMasterKey);
          reencryptedCodes++;
        } else {
          row.code_encrypted = '';
          failedCodes++;
        }
      }
    }
  }

  if (parsed.app_settings) {
    const existingKeys = new Set(parsed.app_settings.rows.map((r) => r.setting_key));
    if (!existingKeys.has('app_logo_drive_id')) {
      parsed.app_settings.rows.push({
        setting_key: 'app_logo_drive_id',
        setting_value: '',
        updated_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
      });
    }
    if (!existingKeys.has('app_logo_url')) {
      parsed.app_settings.rows.push({
        setting_key: 'app_logo_url',
        setting_value: '',
        updated_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
      });
    }
  }

  const summary = [];
  const bundleSheets = {};

  for (const [sheetName, headers] of Object.entries(SCHEMAS)) {
    const rows = parsed[sheetName]?.rows || [];
    const csvPath = path.join(OUTPUT_DIR, `${sheetName}.csv`);
    writeCsv(csvPath, headers, rows);

    const matrix = [headers];
    for (const row of rows) {
      matrix.push(headers.map((h) => sanitizeSheetCell(row[h] !== undefined ? row[h] : '')));
    }
    bundleSheets[sheetName] = matrix;
    summary.push({ sheetName, rowCount: rows.length, csvPath });
  }

  const bundlePath = path.join(OUTPUT_DIR, 'MIGRATION_BUNDLE.json');
  fs.writeFileSync(
    bundlePath,
    JSON.stringify({
      version: 1,
      generatedAt: new Date().toISOString(),
      source: path.basename(sqlPath),
      appSecretKey: gasMasterKey,
      sheets: bundleSheets,
    }),
    'utf8'
  );

  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'GAS_SCRIPT_PROPERTIES.txt'),
    [
      '# Salin nilai di bawah ini ke Google Apps Script -> Project Settings -> Script Properties',
      `APP_SECRET_KEY=${gasMasterKey}`,
      'SESSION_HOURS=12',
      'RESET_EXPIRY_MINUTES=30',
      'SPREADSHEET_ID=<ISI_ID_GOOGLE_SPREADSHEET_ANDA>',
      'APP_BASE_URL=<ISI_URL_DOMAIN_CLOUDFLARE_PAGES_ANDA_TANPA_SLASH_AKHIR>'
    ].join('\n'),
    'utf8'
  );

  console.log('=== MIGRASI SQL -> GOOGLE SHEETS SIAP IMPOR ===');
  for (const item of summary) {
    console.log(`- ${item.sheetName}: ${item.rowCount} baris`);
  }
  console.log(`- Kode aktivasi didekripsi (AES-256-GCM) & dienkripsi ulang (GAS-V1): ${reencryptedCodes} berhasil, ${failedCodes} dilewati`);
  console.log(`- Paket 1-file Apps Script: ${bundlePath}`);
  console.log('CATATAN: Folder migration/output/ di-ignore oleh .gitignore agar data sensitif tidak ikut ter-push ke GitHub.');
}

main();
