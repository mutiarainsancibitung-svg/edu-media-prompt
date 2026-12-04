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
    '<div style="background:linear-gradient(135deg,#ea580c,#d97706);padding:24px 28px;color:#ffffff;">' +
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
      '<a href="' + safeUrl + '" style="display:inline-block;background:#ea580c;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Atur Ulang Kata Sandi</a>' +
      '</div>' +
      '<p style="font-size:12px;color:#64748b;word-break:break-all;">Atau buka tautan berikut di browser Anda:<br>' + safeUrl + '</p>'
    : '';

  var bodyHtml =
    '<p>Halo <strong>' + safeUser + '</strong>,</p>' +
    '<p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda di <strong>' + escapeHtmlEmail(appName) + '</strong>.</p>' +
    ctaBlock +
    '<div style="margin:18px 0;padding:16px;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;text-align:center;">' +
    '<div style="font-size:11px;font-weight:700;color:#9a3412;letter-spacing:1px;text-transform:uppercase;">Kode Verifikasi Reset</div>' +
    '<div style="font-size:26px;font-weight:800;letter-spacing:4px;color:#c2410c;font-family:monospace;margin-top:6px;">' + safeCode + '</div>' +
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
      '<a href="' + safeLoginUrl + '" style="display:inline-block;background:#ea580c;color:#ffffff;text-decoration:none;font-weight:700;padding:13px 24px;border-radius:12px;font-size:14px;">Masuk ke Aplikasi</a>' +
      '</div>'
    : '';

  var bodyHtml =
    '<p>Halo <strong>' + safeUser + '</strong>,</p>' +
    '<p>Administrator telah mereset kata sandi akun Anda di <strong>' + escapeHtmlEmail(appName) + '</strong>. Semua sesi login aktif sebelumnya telah dihentikan.</p>' +
    '<div style="margin:18px 0;padding:16px;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;text-align:center;">' +
    '<div style="font-size:11px;font-weight:700;color:#9a3412;letter-spacing:1px;text-transform:uppercase;">Kata Sandi Sementara</div>' +
    '<div style="font-size:22px;font-weight:800;letter-spacing:1.5px;color:#c2410c;font-family:monospace;margin-top:6px;">' + safeTemp + '</div>' +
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
