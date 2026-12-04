import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { callBackend } from '../services/apiClient';

const AuthContext = createContext(null);

const KEYS = {
  user: {
    session: 'mim_user_session_token',
    device: 'mim_user_device_token',
  },
  admin: {
    session: 'mim_admin_session_token',
    device: 'mim_admin_device_token',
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

function saveStoredTokens(portal, sessionToken, deviceToken) {
  const map = KEYS[portal] || KEYS.user;
  try {
    if (sessionToken) localStorage.setItem(map.session, sessionToken);
    if (deviceToken) localStorage.setItem(map.device, deviceToken);
  } catch {
    // Abaikan bila browser memblokir storage
  }
}

function clearSessionToken(portal) {
  const map = KEYS[portal] || KEYS.user;
  try {
    localStorage.removeItem(map.session);
    // Pertahankan deviceToken agar aturan device binding tetap konsisten seperti cookie MIM_DEVICE
  } catch {
    // Abaikan
  }
}

export function AuthProvider({ children }) {
  const [userAuth, setUserAuth] = useState({ user: null, loading: true });
  const [adminAuth, setAdminAuth] = useState({ user: null, loading: true });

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
      setter({ user: res.data.user, loading: false });
      return res.data.user;
    } catch {
      clearSessionToken(portal);
      setter({ user: null, loading: false });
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
    saveStoredTokens(portal, res.data.sessionToken, res.data.deviceToken);
    const setter = portal === 'admin' ? setAdminAuth : setUserAuth;
    setter({ user: res.data.user, loading: false });
    return res.data;
  }, []);

  const register = useCallback(async (form) => {
    const res = await callBackend('register', form);
    saveStoredTokens('user', res.data.sessionToken, res.data.deviceToken);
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
