# Panduan Migrasi & Impor Database Lama ke Google Sheets + Apps Script

## Ringkasan Arsitektur Baru

| Komponen Lama (Hostinger / PHP) | Komponen Baru (Serverless) |
|---|---|
| Frontend HTML/CSS + PHP templates | **React.js (`.jsx`) + Tailwind v3 + Framer Motion + Lucide** di **Cloudflare Pages** |
| Database MySQL (`u496471747_generatormedia.sql`) | **Google Sheets** (8 tab: `users`, `access_codes`, `device_bindings`, `sessions`, `audit_logs`, `login_attempts`, `app_settings`, `password_resets`) |
| Penyimpanan upload logo (`assets/uploads/`) | **Google Drive** (folder `EduPromptMedia_Assets` & subfolder `Backups`) |
| Server PHP (`bootstrap.php`, `admin/*`) | **Google Apps Script Web App** (folder `gas/`) |
| Reset password hanya oleh admin | **Reset Password via Email (`MailApp`)** — tersedia baik dari **Lupa Kata Sandi (User)** maupun **Reset oleh Admin** |

---

## Langkah 1: Konversi Database SQL ke Paket Impor Google Sheets

Jalankan perintah berikut dari dalam folder `edu-media-prompt-app`:

```bash
npm run migrate:sql
```

Skrip akan membaca `../u496471747_generatormedia.sql` dan `../public_html/storage/app_secret.key`, lalu menghasilkan di folder `migration/output/`:
- **`MIGRATION_BUNDLE.json`** (paket 1-file berisi seluruh 8 tabel + `APP_SECRET_KEY` siap impor otomatis ke Google Sheets)
- **8 file `.csv`** (`users.csv`, `access_codes.csv`, `device_bindings.csv`, `sessions.csv`, `audit_logs.csv`, `login_attempts.csv`, `app_settings.csv`, `password_resets.csv`) sebagai opsi cadangan
- **`GAS_SCRIPT_PROPERTIES.txt`** referensi Script Properties

> **Keamanan:** Folder `migration/output/` otomatis di-ignore oleh `.gitignore` sehingga email, password hash, dan kode aktivasi asli **tidak pernah** masuk ke GitHub.

---

## Langkah 2: Impor Otomatis 1-Klik ke Google Sheets & Apps Script

1. Buka [Google Sheets](https://sheets.google.com) dan buat Spreadsheet baru (misal: `EduPromptMedia_DB`).
2. Buka menu **Extensions -> Apps Script**.
3. Di Project Settings: centang **Show "appsscript.json" manifest file in editor**, lalu tempel isi `gas/appsscript.json`.
4. Buat seluruh file script `.gs` sesuai nama di folder `gas/`:
   `Config`, `Bcrypt`, `Security`, `SheetDb`, `DriveStorage`, `EmailService`, `AuthHandler`, `AdminHandler`, `SetupSheet`, `ImportMigration`, `Code`.
5. Jalankan fungsi **`setupDatabase()`** satu kali di editor Apps Script (izinkan akses Sheets, Drive, dan Email). Ini membuat 8 tab database + folder Google Drive **`EduPromptMedia_Assets`**.
6. Unggah SATU file **`migration/output/MIGRATION_BUNDLE.json`** ke Google Drive Anda (ke dalam folder `EduPromptMedia_Assets` atau ke My Drive).
7. Kembali ke editor Apps Script, pilih lalu jalankan fungsi **`importDatabaseFromDriveJson()`** satu kali!
   - Semua **95 user**, **119 access_codes (terenkripsi `GAS-V1`)**, **103 device_bindings**, **242 sessions**, **817 audit_logs**, **225 login_attempts**, dan **10 app_settings** otomatis tertulis utuh dengan format *Plain Text* beserta `APP_SECRET_KEY`.
8. Opsional: jalankan **`verifyDatabaseStatus()`** untuk melihat laporan jumlah baris dan memastikan dekripsi kode aktivasi valid.
9. Buka **Project Settings -> Script Properties** di Apps Script dan tambahkan **`APP_BASE_URL`** berisi URL produksi Cloudflare Pages / domain kustom Anda (misal `https://prompt.domainanda.com`) tanpa garis miring di akhir.

*(Catatan alternatif manual: jika ingin mengimpor satu per satu memakai file `.csv`, buka tiap tab sheet lalu pilih **File -> Import -> Replace current sheet**, pastikan opsi **Convert text to numbers, dates, and formulas** dimatikan / **NO**, dan salin `APP_SECRET_KEY` dari `GAS_SCRIPT_PROPERTIES.txt` ke Script Properties).*

---

## Langkah 3: Deploy Web App Google Apps Script

1. Di editor Apps Script, klik **Deploy -> New deployment** -> pilih tipe **Web app**.
2. Pengaturan wajib:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
3. Klik **Deploy** dan salin **Web App URL** yang berakhiran `/exec`.

---

## Langkah 4: Hubungkan GitHub ke Cloudflare Pages & Domain Kustom

1. Push repositori Git folder `edu-media-prompt-app` ke GitHub Anda:
   ```bash
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```
2. Masuk ke **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git**, pilih repositori GitHub Anda:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Tambahkan **Environment Variables** pada Cloudflare Pages:
   - `VITE_BACKEND_MODE` = `gas`
   - `VITE_GAS_API_URL` = `<URL Web App GAS /exec Anda>`
4. Klik **Save and Deploy**.
5. Setelah aktif, masuk ke tab **Custom domains -> Set up a custom domain**, hubungkan domain Anda, lalu pastikan nilai `APP_BASE_URL` di Script Properties Google Apps Script sesuai domain tersebut agar email reset password mengarah ke domain Anda. Untuk masuk sebagai admin, buka langsung alamat `https://domainanda.com/admin`.
