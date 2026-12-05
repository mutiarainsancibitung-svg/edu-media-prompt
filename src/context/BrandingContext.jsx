import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { callBackend } from '../services/apiClient';

const BrandingContext = createContext(null);

const BRANDING_CACHE_KEY = 'edu_prompt_branding_cache_v3';

export const DEFAULT_APP_BASE_URL = 'https://generatormedia.sditmutiarainsan.sch.id';

export function normalizeAppBaseUrl(rawUrl) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return '';
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const match = withScheme.match(/^(https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?)(?:\/.*)?$/);
  return match ? match[1].toLowerCase() : '';
}

const DEFAULT_BRANDING = {
  appName: 'Edu-Prompt Media',
  appTagline: 'by Sulthan Hadist',
  appCredit: 'by Sulthan Hadist',
  appBaseUrl: DEFAULT_APP_BASE_URL,
  appLogoUrl: '/default-logo.png',
  appLogoFileName: 'default-logo.png',
  maxDevicesPerUser: 1,
  installed: true,
  setupRequired: false,
  loading: false,
};

function readCachedBranding() {
  if (typeof window === 'undefined') return DEFAULT_BRANDING;
  try {
    const raw = window.localStorage.getItem(BRANDING_CACHE_KEY);
    if (!raw) return DEFAULT_BRANDING;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_BRANDING;
    return {
      ...DEFAULT_BRANDING,
      ...parsed,
      loading: false,
    };
  } catch {
    return DEFAULT_BRANDING;
  }
}

function writeCachedBranding(data) {
  if (typeof window === 'undefined' || !data) return;
  try {
    window.localStorage.setItem(BRANDING_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Abaikan kuota storage
  }
}

export function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(readCachedBranding);

  const refreshBranding = useCallback(async () => {
    try {
      const res = await callBackend('public_config');
      const d = res.data || {};
      const resolvedLogo =
        d.appLogoUrl ||
        (d.appLogoFileName === 'app-logo-1cd38fbfa652d247.png' || d.appLogoFileName === 'default-logo.png'
          ? '/default-logo.png'
          : '');
      const next = {
        appName: d.appName || 'Edu-Prompt Media',
        appTagline: d.appTagline ?? 'by Sulthan Hadist',
        appCredit: d.appCredit ?? 'by Sulthan Hadist',
        appBaseUrl: normalizeAppBaseUrl(d.appBaseUrl) || DEFAULT_APP_BASE_URL,
        appLogoUrl: resolvedLogo,
        appLogoFileName: d.appLogoFileName || '',
        maxDevicesPerUser:
          d.maxDevicesPerUser !== undefined ? Number(d.maxDevicesPerUser) : 1,
        installed: !!d.installed,
        setupRequired: !!d.setupRequired,
        loading: false,
      };
      setBranding(next);
      writeCachedBranding(next);
      return next;
    } catch {
      setBranding((prev) => ({ ...prev, loading: false }));
      return null;
    }
  }, []);

  useEffect(() => {
    refreshBranding();
  }, [refreshBranding]);

  useEffect(() => {
    const suffix = branding.appTagline ? ` | ${branding.appTagline}` : '';
    document.title = `${branding.appName}${suffix}`;

    const iconHref = branding.appLogoUrl || '/default-logo.png';
    if (iconHref) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = iconHref;
    }
  }, [branding.appName, branding.appTagline, branding.appLogoUrl]);

  return (
    <BrandingContext.Provider value={{ branding, setBranding, refreshBranding }}>
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  const ctx = useContext(BrandingContext);
  if (!ctx) throw new Error('useBranding must be used within BrandingProvider');
  return ctx;
}
