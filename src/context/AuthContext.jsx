import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { callBackend } from '../services/apiClient';

const AuthContext = createContext(null);

const KEYS = {
  user: {
    session: 'mim_user_session_token',
    device: 'mim_user_device_token',
    profile: 'mim_user_cached_profile_v1',
  },
  admin: {
    session: 'mim_admin_session_token',
    device: 'mim_admin_device_token',
    profile: 'mim_admin_cached_profile_v1',
  },
};

function getStoredTokens(portal) {
  const map = KEYS[portal] || KEYS.user;
  try {
    return {
      sessionToken: localStorage.getItem(map.session) || '',
      deviceToken: localStorage.getItem(map.device) || '',
    };
  } catch {
    return { sessionToken: '', deviceToken: '' };
  }
}

function saveStoredTokens(portal, sessionToken, deviceToken, userProfile) {
  const map = KEYS[portal] || KEYS.user;
  try {
    if (sessionToken) localStorage.setItem(map.session, sessionToken);
    if (deviceToken) localStorage.setItem(map.device, deviceToken);
    if (userProfile) localStorage.setItem(map.profile, JSON.stringify(userProfile));
  } catch {
    // Abaikan bila browser memblokir storage
  }
}

function getCachedProfile(portal) {
  const map = KEYS[portal] || KEYS.user;
  try {
    const raw = localStorage.getItem(map.profile);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

function getInitialPortalState(portal) {
  if (typeof window === 'undefined') return { user: null, loading: true };
  const tokens = getStoredTokens(portal);
  if (!tokens.sessionToken || !tokens.deviceToken) {
    return { user: null, loading: false };
  }
  const cached = getCachedProfile(portal);
  if (cached) {
    return { user: cached, loading: false };
  }
  return { user: null, loading: true };
}

function clearSessionToken(portal) {
  const map = KEYS[portal] || KEYS.user;
  try {
    localStorage.removeItem(map.session);
    localStorage.removeItem(map.profile);
    if (portal === 'admin') {
      sessionStorage.removeItem('edu_prompt_admin_dash_cache_v1');
      sessionStorage.removeItem('edu_prompt_admin_dash_cache_v2');
      sessionStorage.removeItem('edu_prompt_admin_dash_cache_v3');
      sessionStorage.removeItem('edu_prompt_admin_dash_cache_v4');
    }
    // Pertahankan deviceToken agar aturan device binding tetap konsisten seperti cookie MIM_DEVICE
  } catch {
    // Abaikan
  }
}

export function AuthProvider({ children }) {
  const [userAuth, setUserAuth] = useState(() => getInitialPortalState('user'));
  const [adminAuth, setAdminAuth] = useState(() => getInitialPortalState('admin'));

  const refreshPortal = useCallback(async (portal) => {
    const tokens = getStoredTokens(portal);
    const setter = portal === 'admin' ? setAdminAuth : setUserAuth;
    if (!tokens.sessionToken || !tokens.deviceToken) {
      setter({ user: null, loading: false });
      return null;
    }
    try {
      const res = await callBackend('session_user', {
        portal,
        sessionToken: tokens.sessionToken,
        deviceToken: tokens.deviceToken,
      });
      saveStoredTokens(portal, '', '', res.data.user);
      setter({ user: res.data.user, loading: false });
      return res.data.user;
    } catch (err) {
      const authErrorCodes = [
        'UNAUTHORIZED',
        'SESSION_INVALID',
        'SESSION_EXPIRED',
        'ACCOUNT_INACTIVE',
        'DEVICE_REVOKED',
        'FORBIDDEN',
      ];
      if (!err?.code || authErrorCodes.includes(err.code)) {
        clearSessionToken(portal);
        setter({ user: null, loading: false });
      } else {
        setter((prev) => ({ user: prev.user, loading: false }));
      }
      return null;
    }
  }, []);

  useEffect(() => {
    refreshPortal('user');
    refreshPortal('admin');
  }, [refreshPortal]);

  const login = useCallback(async ({ portal = 'user', email, password }) => {
    const tokens = getStoredTokens(portal);
    const res = await callBackend('login', {
      portal,
      email,
      password,
      deviceToken: tokens.deviceToken,
    });
    saveStoredTokens(portal, res.data.sessionToken, res.data.deviceToken, res.data.user);
    const setter = portal === 'admin' ? setAdminAuth : setUserAuth;
    setter({ user: res.data.user, loading: false });
    return res.data;
  }, []);

  const register = useCallback(async (form) => {
    const res = await callBackend('register', form);
    saveStoredTokens('user', res.data.sessionToken, res.data.deviceToken, res.data.user);
    setUserAuth({ user: res.data.user, loading: false });
    return res.data;
  }, []);

  const logout = useCallback(async (portal = 'user') => {
    const tokens = getStoredTokens(portal);
    try {
      await callBackend('logout', { portal, sessionToken: tokens.sessionToken });
    } catch {
      // Tetap lanjut bersihkan sesi lokal
    }
    clearSessionToken(portal);
    const setter = portal === 'admin' ? setAdminAuth : setUserAuth;
    setter({ user: null, loading: false });
  }, []);

  const getCredentials = useCallback((portal = 'user') => getStoredTokens(portal), []);

  return (
    <AuthContext.Provider
      value={{
        userAuth,
        adminAuth,
        login,
        register,
        logout,
        refreshPortal,
        getCredentials,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
