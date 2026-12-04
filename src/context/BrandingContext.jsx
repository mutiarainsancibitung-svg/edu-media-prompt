import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { callBackend } from '../services/apiClient';

const BrandingContext = createContext(null);

const DEFAULT_BRANDING = {
  appName: 'Edu-Prompt Media',
  appTagline: 'by Sulthan Hadist',
  appCredit: 'by Sulthan Hadist',
  appLogoUrl: '/default-logo.png',
  appLogoFileName: 'default-logo.png',
  installed: true,
  setupRequired: false,
  loading: true,
};

export function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(DEFAULT_BRANDING);

  const refreshBranding = useCallback(async () => {
    try {
      const res = await callBackend('public_config');
      const d = res.data || {};
      const resolvedLogo =
        d.appLogoUrl ||
        (d.appLogoFileName === 'app-logo-1cd38fbfa652d247.png' || d.appLogoFileName === 'default-logo.png'
          ? '/default-logo.png'
          : '');
      setBranding({
        appName: d.appName || 'Edu-Prompt Media',
        appTagline: d.appTagline ?? 'by Sulthan Hadist',
        appCredit: d.appCredit ?? 'by Sulthan Hadist',
        appLogoUrl: resolvedLogo,
        appLogoFileName: d.appLogoFileName || '',
        installed: !!d.installed,
        setupRequired: !!d.setupRequired,
        loading: false,
      });
    } catch {
      setBranding((prev) => ({ ...prev, loading: false }));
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
