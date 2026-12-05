const GAS_URL = (import.meta.env.VITE_GAS_API_URL || '').trim();
const BACKEND_MODE = (import.meta.env.VITE_BACKEND_MODE || 'gas').trim().toLowerCase();

export const isGasConfigured = Boolean(GAS_URL) && BACKEND_MODE === 'gas';

function getClientMeta() {
  if (typeof navigator === 'undefined') return {};
  return {
    userAgent: navigator.userAgent || '',
    language: navigator.language || 'id-ID',
    platform: navigator.platform || '',
  };
}

export async function callBackend(action, payload = {}) {
  const clientMeta = getClientMeta();

  if (!isGasConfigured) {
    if (action === 'public_config') {
      return {
        ok: true,
        data: {
          appName: 'Edu-Prompt Media',
          appTagline: 'by Sulthan Hadist',
          appCredit: 'by Sulthan Hadist',
          appBaseUrl: 'https://generatormedia.sditmutiarainsan.sch.id',
          appLogoUrl: '/default-logo.png',
          appLogoFileName: 'default-logo.png',
          installed: true,
          setupRequired: false,
        },
      };
    }
    if (action === 'session_user') {
      return { ok: true, data: { user: null } };
    }
    const err = new Error(
      'Backend Google Apps Script belum terhubung. Atur VITE_GAS_API_URL di file .env atau Environment Variables Cloudflare Pages.'
    );
    err.code = 'GAS_NOT_CONFIGURED';
    throw err;
  }

  // Kirim dengan Content-Type text/plain;charset=utf-8 agar bebas CORS preflight di Google Apps Script
  const response = await fetch(GAS_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action,
      payload,
      clientMeta,
    }),
  });

  if (!response.ok) {
    throw new Error(`Koneksi ke Google Apps Script gagal (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!data || !data.ok) {
    const error = new Error(data?.error?.message || 'Terjadi kesalahan pada server Google Apps Script.');
    error.code = data?.error?.code || 'SERVER_ERROR';
    throw error;
  }
  return data;
}
