/**
 * Layanan pengiriman email melalui Google Apps Script MailApp
 * untuk reset password mandiri (user) maupun reset password oleh admin.
 */

function escapeHtmlEmail(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmailShell(appName, heading, bodyHtml) {
  var safeName = escapeHtmlEmail(appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME);
  var safeHeading = escapeHtmlEmail(heading);
  return (
    '<!doctype html><html><body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">' +
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">' +
    '<div style="background:linear-gradient(135deg,#1d4ed8,#0284c7);padding:24px 28px;color:#ffffff;">' +
    '<div style="font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;opacity:.9;">' + safeName + '</div>' +
    '<h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;">' + safeHeading + '</h1>' +
    '</div>' +
    '<div style="padding:28px;font-size:14px;line-height:1.65;color:#334155;">' +
    bodyHtml +
    '</div>' +
    '<div style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">' +
    'Email otomatis dari sistem ' + safeName + ' (GMT+7 / WIB). Mohon tidak membagikan kata sandi atau tautan ini kepada siapa pun.' +
    '</div>' +
    '</div></body></html>'
  );
}

function sendUserPasswordResetEmail(opts) {
  var appName = opts.appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME;
  var safeUser = escapeHtmlEmail(opts.name || 'Pengguna');
  var safeCode = escapeHtmlEmail(opts.resetCode || '');
  var safeUrl = escapeHtmlEmail(opts.resetUrl || '');
  var expiryMins = opts.expiresMinutes || 30;

  var ctaBlock = safeUrl
    ? '<div style="margin:24px 0;text-align:center;">' +
      '<a href="' + safeUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Atur Ulang Kata Sandi</a>' +
      '</div>' +
      '<p style="font-size:12px;color:#64748b;word-break:break-all;">Atau buka tautan berikut di browser Anda:<br>' + safeUrl + '</p>'
    : '';

  var bodyHtml =
    '<p>Halo <strong>' + safeUser + '</strong>,</p>' +
    '<p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda di <strong>' + escapeHtmlEmail(appName) + '</strong>.</p>' +
    ctaBlock +
    '<div style="margin:18px 0;padding:16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;text-align:center;">' +
    '<div style="font-size:11px;font-weight:700;color:#1e40af;letter-spacing:1px;text-transform:uppercase;">Kode Verifikasi Reset</div>' +
    '<div style="font-size:26px;font-weight:800;letter-spacing:4px;color:#1d4ed8;font-family:monospace;margin-top:6px;">' + safeCode + '</div>' +
    '</div>' +
    '<p>Tautan dan kode ini berlaku selama <strong>' + expiryMins + ' menit</strong> dan hanya dapat digunakan satu kali.</p>' +
    '<p style="color:#64748b;font-size:13px;">Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini. Akun Anda tetap aman.</p>';

  var plainText =
    'Halo ' + (opts.name || 'Pengguna') + ',\n\n' +
    'Kami menerima permintaan reset kata sandi akun Anda di ' + appName + '.\n' +
    (opts.resetUrl ? 'Tautan reset: ' + opts.resetUrl + '\n' : '') +
    'Kode verifikasi reset: ' + (opts.resetCode || '') + '\n' +
    'Berlaku selama ' + expiryMins + ' menit.\n\n' +
    'Jika Anda tidak meminta reset ini, abaikan email ini.';

  MailApp.sendEmail({
    to: opts.to,
    subject: '[' + appName + '] Permintaan Reset Kata Sandi',
    body: plainText,
    htmlBody: buildEmailShell(appName, 'Reset Kata Sandi Akun', bodyHtml)
  });
}

function sendAdminResetPasswordEmail(opts) {
  var appName = opts.appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME;
  var safeUser = escapeHtmlEmail(opts.name || 'Pengguna');
  var safeTemp = escapeHtmlEmail(opts.temporaryPassword || '');
  var safeLoginUrl = escapeHtmlEmail(opts.loginUrl || '');

  var loginButton = safeLoginUrl
    ? '<div style="margin:22px 0;text-align:center;">' +
      '<a href="' + safeLoginUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Masuk ke Aplikasi</a>' +
      '</div>'
    : '';

  var bodyHtml =
    '<p>Halo <strong>' + safeUser + '</strong>,</p>' +
    '<p>Administrator telah mereset kata sandi akun Anda di <strong>' + escapeHtmlEmail(appName) + '</strong>. Semua sesi login aktif sebelumnya telah dihentikan.</p>' +
    '<div style="margin:18px 0;padding:16px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;text-align:center;">' +
    '<div style="font-size:11px;font-weight:700;color:#1e40af;letter-spacing:1px;text-transform:uppercase;">Kata Sandi Sementara</div>' +
    '<div style="font-size:22px;font-weight:800;letter-spacing:1.5px;color:#1d4ed8;font-family:monospace;margin-top:6px;">' + safeTemp + '</div>' +
    '</div>' +
    loginButton +
    '<p><strong>Penting:</strong> Anda diwajibkan membuat kata sandi pribadi yang baru segera setelah berhasil masuk menggunakan kata sandi sementara di atas.</p>';

  var plainText =
    'Halo ' + (opts.name || 'Pengguna') + ',\n\n' +
    'Administrator telah mereset kata sandi akun Anda di ' + appName + '.\n' +
    'Kata sandi sementara Anda: ' + (opts.temporaryPassword || '') + '\n' +
    (opts.loginUrl ? 'Halaman login: ' + opts.loginUrl + '\n' : '') +
    '\nAnda wajib membuat kata sandi baru setelah login.';

  MailApp.sendEmail({
    to: opts.to,
    subject: '[' + appName + '] Kata Sandi Sementara Akun Anda',
    body: plainText,
    htmlBody: buildEmailShell(appName, 'Reset Kata Sandi oleh Admin', bodyHtml)
  });
}

function sendPasswordChangedNoticeEmail(opts) {
  var appName = opts.appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME;
  var safeUser = escapeHtmlEmail(opts.name || 'Pengguna');
  var safeTime = escapeHtmlEmail(opts.changedAtWib || formatWibDateTime());

  var bodyHtml =
    '<p>Halo <strong>' + safeUser + '</strong>,</p>' +
    '<p>Kata sandi akun Anda di <strong>' + escapeHtmlEmail(appName) + '</strong> baru saja diperbarui pada <strong>' + safeTime + ' WIB</strong>.</p>' +
    '<p>Jika ini memang Anda, tidak ada tindakan lain yang diperlukan. Jika Anda merasa tidak melakukan perubahan ini, segera hubungi administrator.</p>';

  MailApp.sendEmail({
    to: opts.to,
    subject: '[' + appName + '] Kata Sandi Berhasil Diubah',
    body: 'Halo ' + (opts.name || 'Pengguna') + ', kata sandi akun Anda di ' + appName + ' telah berhasil diperbarui pada ' + (opts.changedAtWib || formatWibDateTime()) + ' WIB.',
    htmlBody: buildEmailShell(appName, 'Konfirmasi Perubahan Kata Sandi', bodyHtml)
  });
}

function sendWelcomeAccountEmail(opts) {
  var appName = opts.appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME;
  var safeUser = escapeHtmlEmail(opts.name || 'Pengguna');
  var safeEmail = escapeHtmlEmail(opts.to || '');
  var safeCode = escapeHtmlEmail(opts.accessCode || '');
  var safeTemp = escapeHtmlEmail(opts.temporaryPassword || '');
  var safeExpiry = escapeHtmlEmail(opts.expiresLabel || 'Tanpa batas waktu');
  var safeDevice = escapeHtmlEmail(opts.deviceLimitLabel || 'Sesuai kebijakan admin');
  var safeLoginUrl = escapeHtmlEmail(opts.loginUrl || '');

  var loginBtn = safeLoginUrl
    ? '<div style="margin:22px 0;text-align:center;">' +
      '<a href="' + safeLoginUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Masuk ke Portal Akun</a>' +
      '</div>'
    : '';

  var bodyHtml =
    '<p>Halo <strong>' + safeUser + '</strong>,</p>' +
    '<p>Akun Anda pada <strong>' + escapeHtmlEmail(appName) + '</strong> telah didaftarkan oleh administrator dengan detail akses berikut:</p>' +
    '<div style="margin:18px 0;padding:16px 20px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;">' +
    '<div style="font-size:12px;color:#334155;margin-bottom:6px;"><strong>Email Login:</strong> ' + safeEmail + '</div>' +
    '<div style="font-size:12px;color:#334155;margin-bottom:6px;"><strong>Kata Sandi Sementara:</strong> <code style="font-family:monospace;font-size:15px;font-weight:800;color:#1d4ed8;">' + safeTemp + '</code></div>' +
    '<div style="font-size:12px;color:#334155;margin-bottom:6px;"><strong>Kode Aktivasi Terdaftar:</strong> <code style="font-family:monospace;font-weight:700;">' + safeCode + '</code></div>' +
    '<div style="font-size:12px;color:#334155;margin-bottom:6px;"><strong>Masa Berlaku Akun:</strong> ' + safeExpiry + '</div>' +
    '<div style="font-size:12px;color:#334155;"><strong>Batas Perangkat:</strong> ' + safeDevice + '</div>' +
    '</div>' +
    loginBtn +
    '<p style="color:#475569;font-size:13px;">Untuk keamanan, Anda akan diminta membuat kata sandi baru saat pertama kali masuk.</p>';

  var plainText =
    'Halo ' + (opts.name || 'Pengguna') + ',\n\n' +
    'Akun Anda di ' + appName + ' telah aktif.\n' +
    'Email: ' + opts.to + '\n' +
    'Kata Sandi Sementara: ' + opts.temporaryPassword + '\n' +
    'Kode Aktivasi: ' + opts.accessCode + '\n' +
    'Masa Berlaku: ' + (opts.expiresLabel || 'Tanpa batas waktu') + '\n' +
    'Batas Perangkat: ' + (opts.deviceLimitLabel || 'Sesuai kebijakan admin') + '\n' +
    (opts.loginUrl ? 'Link Login: ' + opts.loginUrl + '\n' : '');

  MailApp.sendEmail({
    to: opts.to,
    subject: '[' + appName + '] Akses Akun Anda Sudah Aktif',
    body: plainText,
    htmlBody: buildEmailShell(appName, 'Selamat Datang di ' + appName, bodyHtml)
  });
}

function sendAccessInvitationEmail(opts) {
  var appName = opts.appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME;
  var safeEmail = escapeHtmlEmail(opts.to || '');
  var safeCode = escapeHtmlEmail(opts.accessCode || '');
  var safeExpiry = escapeHtmlEmail(opts.expiresLabel || 'Tanpa batas waktu');
  var safeRegistrationUrl = escapeHtmlEmail(opts.registrationUrl || '');
  var safeVerificationUrl = escapeHtmlEmail(opts.verificationUrl || '');

  var registerButton = safeRegistrationUrl
    ? '<div style="margin:22px 0;text-align:center;">' +
      '<a href="' + safeRegistrationUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Buka Link Pendaftaran</a>' +
      '</div>'
    : '';
  var verificationLink = safeVerificationUrl
    ? '<p style="font-size:13px;color:#475569;">Jika Anda perlu mengirim bukti pembayaran, gunakan halaman <a href="' + safeVerificationUrl + '" style="color:#1d4ed8;font-weight:700;">verifikasi pembayaran</a>.</p>'
    : '';

  var bodyHtml =
    '<p>Halo,</p>' +
    '<p>Administrator <strong>' + escapeHtmlEmail(appName) + '</strong> telah membuat undangan pendaftaran untuk email <strong>' + safeEmail + '</strong>.</p>' +
    '<div style="margin:18px 0;padding:18px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;text-align:center;">' +
    '<div style="font-size:11px;font-weight:700;color:#1e40af;letter-spacing:1px;text-transform:uppercase;">Kode Aktivasi</div>' +
    '<div style="font-size:24px;font-weight:800;letter-spacing:1.5px;color:#1d4ed8;font-family:monospace;margin-top:7px;">' + safeCode + '</div>' +
    '<div style="font-size:12px;color:#475569;margin-top:7px;">Berlaku: ' + safeExpiry + '</div>' +
    '</div>' +
    registerButton +
    '<p style="font-size:13px;color:#475569;">Link pendaftaran sudah mengisi email dan kode undangan secara otomatis. Jangan teruskan email ini kepada pihak lain.</p>' +
    verificationLink;

  var plainText =
    'Undangan pendaftaran ' + appName + '\n\n' +
    'Email: ' + (opts.to || '') + '\n' +
    'Kode aktivasi: ' + (opts.accessCode || '') + '\n' +
    'Masa berlaku: ' + (opts.expiresLabel || 'Tanpa batas waktu') + '\n' +
    (opts.registrationUrl ? 'Link pendaftaran: ' + opts.registrationUrl + '\n' : '') +
    (opts.verificationUrl ? 'Verifikasi pembayaran: ' + opts.verificationUrl + '\n' : '');

  MailApp.sendEmail({
    to: opts.to,
    subject: '[' + appName + '] Link Pendaftaran dan Kode Undangan Anda',
    body: plainText,
    htmlBody: buildEmailShell(appName, 'Undangan Pendaftaran', bodyHtml)
  });
}

function sendPaymentVerificationDecisionEmail(opts) {
  var appName = opts.appName || CONFIG_DEFAULTS.DEFAULT_APP_NAME;
  var approved = String(opts.status || '').toLowerCase() === 'approved';
  var safeName = escapeHtmlEmail(opts.fullName || 'Pengguna');
  var safeNote = escapeHtmlEmail(opts.adminNote || '');
  var safeReviewedAt = escapeHtmlEmail(opts.reviewedAt || formatWibDateTime());
  var safeAccessCode = escapeHtmlEmail(opts.accessCode || '');
  var safeRegUrl = escapeHtmlEmail(opts.registrationUrl || '');
  var safeLoginUrl = escapeHtmlEmail(opts.loginUrl || '');
  var safeVerificationUrl = escapeHtmlEmail(opts.verificationUrl || '');
  var statusLabel = approved ? 'DITERIMA' : 'DITOLAK';
  var statusColor = approved ? '#047857' : '#be123c';
  var statusBg = approved ? '#ecfdf5' : '#fff1f2';
  var statusBorder = approved ? '#a7f3d0' : '#fecdd3';

  var codeHtml = '';
  if (approved && safeAccessCode) {
    codeHtml =
      '<div style="margin:18px 0;padding:18px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;text-align:center;">' +
      '<div style="font-size:11px;font-weight:700;color:#1e40af;letter-spacing:1px;text-transform:uppercase;">Kode Aktivasi Akun Anda</div>' +
      '<div style="font-size:26px;font-weight:900;letter-spacing:2px;color:#1d4ed8;font-family:monospace;margin-top:7px;">' + safeAccessCode + '</div>' +
      '<div style="font-size:12px;color:#475569;margin-top:7px;">Gunakan kode ini untuk mendaftarkan akun Anda di portal aplikasi.</div>' +
      '</div>';
  }

  var actionHtml = '';
  if (approved && safeRegUrl) {
    actionHtml =
      '<div style="margin:22px 0;text-align:center;">' +
      '<a href="' + safeRegUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Daftar &amp; Aktifkan Akun Sekarang</a>' +
      '</div>' +
      '<p style="font-size:12px;color:#64748b;word-break:break-all;text-align:center;">Link pendaftaran otomatis: ' + safeRegUrl + '</p>' +
      (safeLoginUrl
        ? '<p style="font-size:12px;color:#64748b;text-align:center;">Sudah pernah mendaftar? Masuk di <a href="' + safeLoginUrl + '" style="color:#1d4ed8;font-weight:700;">' + safeLoginUrl + '</a></p>'
        : '');
  } else if (approved && safeLoginUrl) {
    actionHtml =
      '<div style="margin:22px 0;text-align:center;">' +
      '<a href="' + safeLoginUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Buka Portal Aplikasi</a>' +
      '</div>' +
      '<p style="font-size:12px;color:#64748b;word-break:break-all;text-align:center;">Alamat portal: ' + safeLoginUrl + '</p>';
  } else if (!approved && safeVerificationUrl) {
    actionHtml =
      '<div style="margin:22px 0;text-align:center;">' +
      '<a href="' + safeVerificationUrl + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Kirim Ulang Bukti Pembayaran</a>' +
      '</div>' +
      '<p style="font-size:12px;color:#64748b;word-break:break-all;text-align:center;">Tautan verifikasi ulang: ' + safeVerificationUrl + '</p>';
  }

  var bodyHtml =
    '<p>Halo <strong>' + safeName + '</strong>,</p>' +
    '<p>Administrator telah selesai memeriksa pengajuan dan bukti pembayaran Anda di <strong>' + escapeHtmlEmail(appName) + '</strong>.</p>' +
    '<div style="margin:18px 0;padding:18px;background:' + statusBg + ';border:1px solid ' + statusBorder + ';border-radius:12px;text-align:center;">' +
    '<div style="font-size:11px;font-weight:700;color:#475569;letter-spacing:1px;text-transform:uppercase;">Status Verifikasi Pembayaran</div>' +
    '<div style="font-size:24px;font-weight:900;color:' + statusColor + ';margin-top:7px;">' + statusLabel + '</div>' +
    '<div style="font-size:12px;color:#64748b;margin-top:7px;">Ditinjau pada ' + safeReviewedAt + ' WIB</div>' +
    '</div>' +
    (approved
      ? '<p>Pembayaran Anda telah dinyatakan <strong>valid dan diterima</strong>. Simpan kode aktivasi di bawah ini lalu klik tombol pendaftaran untuk mulai menggunakan aplikasi.</p>'
      : '<p>Pengajuan Anda belum dapat diterima pada pemeriksaan saat ini. Silakan periksa catatan admin di bawah, lalu kirim ulang pengajuan dan bukti pembayaran Anda.</p>') +
    codeHtml +
    (safeNote ? '<div style="margin:16px 0;padding:14px;background:#f8fafc;border-left:4px solid ' + (approved ? '#10b981' : '#f43f5e') + ';border-radius:8px;"><strong>Catatan Admin:</strong><br>' + safeNote + '</div>' : '') +
    actionHtml;

  var plainText =
    'Halo ' + (opts.fullName || 'Pengguna') + ',\n\n' +
    'Status verifikasi pembayaran Anda di ' + appName + ': ' + statusLabel + '\n' +
    'Ditinjau pada: ' + (opts.reviewedAt || formatWibDateTime()) + ' WIB\n' +
    (approved && opts.accessCode ? 'Kode Aktivasi Anda: ' + opts.accessCode + '\n' : '') +
    (approved && opts.registrationUrl ? 'Link Pendaftaran (terisi otomatis): ' + opts.registrationUrl + '\n' : '') +
    (opts.adminNote ? 'Catatan Admin: ' + opts.adminNote + '\n' : '') +
    (approved && opts.loginUrl ? 'Portal login: ' + opts.loginUrl + '\n' : '') +
    (!approved && opts.verificationUrl ? 'Kirim ulang bukti: ' + opts.verificationUrl + '\n' : '');

  MailApp.sendEmail({
    to: opts.to,
    subject: '[' + appName + '] Verifikasi Pembayaran ' + (approved ? 'Diterima' : 'Ditolak'),
    body: plainText,
    htmlBody: buildEmailShell(appName, 'Hasil Verifikasi Pembayaran: ' + statusLabel, bodyHtml)
  });
}
