import React from 'react';
import { useBranding } from '../../context/BrandingContext';

export default function BrandMark({ size = 'md', showTagline = true, className = '' }) {
  const { branding } = useBranding();
  const initial = (branding.appName || 'E').trim().charAt(0).toUpperCase() || 'E';

  const boxSizes = {
    sm: 'w-9 h-9 rounded-xl text-base',
    md: 'w-11 h-11 rounded-xl text-lg',
    lg: 'w-12 h-12 rounded-2xl text-xl',
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {branding.appLogoUrl ? (
        <div
          className={`${boxSizes[size] || boxSizes.md} bg-white border border-[#DCE6F3] p-1 shadow-xs flex items-center justify-center overflow-hidden shrink-0`}
        >
          <img
            src={branding.appLogoUrl}
            alt={`Logo ${branding.appName}`}
            className="w-full h-full object-contain rounded-lg"
          />
        </div>
      ) : (
        <div
          className={`${boxSizes[size] || boxSizes.md} bg-gradient-to-br from-[#2563EB] to-[#0284C7] text-white font-black shadow-glow flex items-center justify-center shrink-0`}
        >
          {initial}
        </div>
      )}
      <div className="min-w-0">
        <div className="font-extrabold text-[#0F172A] tracking-tight text-base sm:text-lg leading-tight truncate">
          {branding.appName}
        </div>
        {showTagline && branding.appTagline ? (
          <div className="text-[11px] font-semibold text-[#64748B] truncate">{branding.appTagline}</div>
        ) : null}
      </div>
    </div>
  );
}
