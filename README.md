# Edu-Prompt Media (React + Google Sheets + Drive + Apps Script)

Aplikasi web **Edu-Prompt Media** hasil migrasi dari PHP + MySQL menjadi arsitektur modern serverless:
- **Frontend**: React 18 (`.jsx`), Vite, Tailwind CSS v3, Framer Motion, Lucide React (maksimal radius `rounded-2xl`).
- **Backend Serverless**: Google Apps Script (`gas/`) + Google Sheets (database 9 tab) + Google Drive (logo, backup kode aktivasi, dan bukti pembayaran).
- **Reset Password via Email**: Pengguna dapat mengajukan reset mandiri di `/forgot-password` → `/reset-password`, atau admin memicu reset sementara dari `/admin` dengan notifikasi otomatis ke email user (`MailApp.sendEmail`).

## Struktur Folder

- `src/` — Aplikasi React (`.jsx`), wizard 5 langkah (36 jenis media), Live Web Canvas, portal pengguna & `/admin`, serta generator Excel `.xlsx` murni di browser.
- `gas/` — Kode backend Google Apps Script (`.gs` + `appsscript.json`), termasuk `ImportMigration.gs` untuk auto-impor database SQL lama.
- `migration/` — Skrip `migrate_sql_to_sheets.mjs` + panduan lengkap [PANDUAN_MIGRASI.md](migration/PANDUAN_MIGRASI.md).
- `public/_redirects` — Konfigurasi SPA routing untuk Cloudflare Pages.

## Konfigurasi & Menjalankan Lokal

1. Salin `.env.example` menjadi `.env` dan isi URL Web App Google Apps Script Anda:
   ```env
   VITE_BACKEND_MODE=gas
   VITE_GAS_API_URL=https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxxx/exec
   ```
2. Install dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
3. Untuk masuk sebagai administrator, buka langsung path `/admin`.

## Verifikasi Pembayaran & Undangan

- Halaman publik tersedia di `/verification` dan alias `/verfication` untuk mengirim Nama Lengkap, Email, Nama Perangkat, Instansi, dan Bukti Pembayaran.
- Bukti pembayaran disimpan secara privat di subfolder Drive `Bukti_Pembayaran`; statusnya muncul di tab **Verifikasi Pembayaran** pada portal `/admin`.
- Saat admin menyetujui atau menolak pembayaran, sistem otomatis mengirim email keputusan kepada pendaftar dan menyediakan tombol kirim ulang bila pengiriman gagal.
- Dashboard admin menampilkan sisa kuota penerima email harian dari `MailApp.getRemainingDailyQuota()` serta peringatan ketika kuota menipis atau habis.
- Kode undangan tunggal maupun massal otomatis mengirim email berisi link `/register` yang sudah mengisi email dan kode aktivasi.
- Pada instalasi lama, jalankan **Update Struktur Database** dari portal admin setelah memperbarui Apps Script.

## Migrasi Database Lama (`u496471747_generatormedia.sql` -> Google Sheets)

1. Jalankan skrip konversi (sudah tersedia ouput-nya di `migration/output/`):
   ```bash
   npm run migrate:sql
   ```
2. Ikuti langkah 1-klik di [migration/PANDUAN_MIGRASI.md](migration/PANDUAN_MIGRASI.md): unggah `migration/output/MIGRATION_BUNDLE.json` ke Google Drive lalu jalankan `importDatabaseFromDriveJson()` di Google Apps Script. *(Folder `migration/output/` di-ignore oleh `.gitignore` agar data sensitif tidak masuk ke GitHub).*
