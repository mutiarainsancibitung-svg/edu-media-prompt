/**
 * Entry point Web App Google Apps Script (doGet & doPost).
 * Menggunakan Content-Type text/plain dari frontend agar bebas CORS preflight.
 */

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action).trim() : 'public_config';
    if (action === 'public_config') {
      return handleGetPublicConfig();
    }
    if (action === 'health') {
      return jsonOk({ status: 'healthy', timezone: 'Asia/Jakarta', time: formatWibDateTime() });
    }
    return jsonError('UNKNOWN_ACTION', 'Action GET tidak dikenali.');
  } catch (err) {
    return jsonError('SERVER_ERROR', err.message || 'Kesalahan server Google Apps Script.');
  }
}

function doPost(e) {
  try {
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(rawBody);
    var action = String(body.action || '').trim();
    var payload = body.payload || {};
    var clientMeta = body.clientMeta || {};

    switch (action) {
      case 'public_config':
        return handleGetPublicConfig();
      case 'setup_admin':
        return handleSetupAdmin(payload);
      case 'login':
        return handleLogin(payload, clientMeta);
      case 'register':
        return handleRegister(payload, clientMeta);
      case 'session_user':
        return handleGetSessionUser(payload);
      case 'logout':
        return handleLogout(payload);
      case 'change_password':
        return handleChangePassword(payload);
      case 'request_password_reset':
        return handleRequestPasswordReset(payload);
      case 'confirm_password_reset':
        return handleConfirmPasswordReset(payload);
      case 'get_referral':
        return handleGetReferral(payload);
      case 'submit_payment_verification':
        return handleSubmitPaymentVerification(payload);

      // Admin actions
      case 'admin_dashboard':
        return handleAdminDashboard(payload);
      case 'admin_create_code':
        return handleAdminCreateCode(payload);
      case 'admin_create_bulk_codes':
        return handleAdminCreateBulkCodes(payload);
      case 'admin_view_code':
        return handleAdminViewCode(payload);
      case 'admin_update_code_expiry':
        return handleAdminUpdateCodeExpiry(payload);
      case 'admin_revoke_code':
        return handleAdminRevokeCode(payload);
      case 'admin_delete_code':
        return handleAdminDeleteCode(payload);
      case 'admin_toggle_user':
        return handleAdminToggleUser(payload);
      case 'admin_reset_password':
        return handleAdminResetPassword(payload);
      case 'admin_reset_device':
        return handleAdminResetDevice(payload);
      case 'admin_delete_user':
        return handleAdminDeleteUser(payload);
      case 'admin_export_codes':
        return handleAdminExportCodes(payload);
      case 'admin_backup_drive':
        return handleAdminBackupToDrive(payload);
      case 'admin_delete_audit_log':
        return handleAdminDeleteAuditLog(payload);
      case 'admin_clear_audit_logs':
        return handleAdminClearAuditLogs(payload);
      case 'admin_update_settings':
        return handleAdminUpdateSettings(payload);
      case 'admin_update_device_policy':
        return handleAdminUpdateDevicePolicy(payload);
      case 'admin_create_user_manual':
        return handleAdminCreateUserManual(payload);
      case 'admin_bulk_register_users':
        return handleAdminBulkRegisterUsers(payload);
      case 'admin_update_user_expiry':
        return handleAdminUpdateUserExpiry(payload);
      case 'admin_upgrade_database':
        return handleAdminUpgradeDatabase(payload);
      case 'admin_review_payment_verification':
        return handleAdminReviewPaymentVerification(payload);

      default:
        return jsonError('UNKNOWN_ACTION', 'Aksi "' + action + '" tidak dikenali oleh server.');
    }
  } catch (err) {
    Logger.log('doPost error: ' + err.stack);
    return jsonError('SERVER_ERROR', err.message || 'Kesalahan memproses permintaan di Google Apps Script.');
  }
}
