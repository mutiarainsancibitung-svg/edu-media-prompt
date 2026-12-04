import React from 'react';

export const AI_ENGINE_CATEGORIES = [
  { id: 'all', label: 'Semua AI (19)' },
  { id: 'text', label: 'Teks, Riset & Kode' },
  { id: 'video', label: 'Video & Animasi' },
  { id: 'design', label: 'Desain, Kuis & Audio' },
];

export const AI_ENGINE_META = {
  Gemini: {
    group: 'text',
    badge: 'Teks & Web Canvas',
    bgClass: 'bg-gradient-to-br from-[#2563EB] to-[#06B6D4]',
  },
  ChatGPT: {
    group: 'text',
    badge: 'Teks & Penalaran',
    bgClass: 'bg-gradient-to-br from-[#10A37F] to-[#059669]',
  },
  Claude: {
    group: 'text',
    badge: 'Dokumen & Kode',
    bgClass: 'bg-gradient-to-br from-[#D97757] to-[#B45309]',
  },
  'Google Flow': {
    group: 'video',
    badge: 'Video AI',
    bgClass: 'bg-gradient-to-br from-[#1D4ED8] to-[#38BDF8]',
  },
  Hailuo: {
    group: 'video',
    badge: 'Video AI',
    bgClass: 'bg-gradient-to-br from-[#2563EB] to-[#6366F1]',
  },
  Kling: {
    group: 'video',
    badge: 'Sinematik',
    bgClass: 'bg-gradient-to-br from-[#059669] to-[#0D9488]',
  },
  PixVerse: {
    group: 'video',
    badge: 'Video Kreatif',
    bgClass: 'bg-gradient-to-br from-[#7C3AED] to-[#0EA5E9]',
  },
  Luma: {
    group: 'video',
    badge: 'Visual 3D & Video',
    bgClass: 'bg-gradient-to-br from-[#0284C7] to-[#4F46E5]',
  },
  'Wayground (formerly Quizizz)': {
    group: 'design',
    badge: 'Kuis Kelas',
    bgClass: 'bg-gradient-to-br from-[#7C3AED] to-[#A855F7]',
  },
  Gamma: {
    group: 'design',
    badge: 'Presentasi',
    bgClass: 'bg-gradient-to-br from-[#4F46E5] to-[#EC4899]',
  },
  'Canva Code': {
    group: 'text',
    badge: 'Web Interaktif',
    bgClass: 'bg-gradient-to-br from-[#06B6D4] to-[#2563EB]',
  },
  'Canva Design': {
    group: 'design',
    badge: 'Desain Visual',
    bgClass: 'bg-gradient-to-br from-[#00C4CC] to-[#7D2AE8]',
  },
  'Z.ai': {
    group: 'text',
    badge: 'Teks & Kode',
    bgClass: 'bg-gradient-to-br from-[#0F172A] to-[#2563EB]',
  },
  NotebookLM: {
    group: 'text',
    badge: 'Riset Sumber',
    bgClass: 'bg-gradient-to-br from-[#1E40AF] to-[#0EA5E9]',
  },
  Runway: {
    group: 'video',
    badge: 'Produksi Video',
    bgClass: 'bg-gradient-to-br from-[#0F172A] to-[#334155]',
  },
  'Adobe Firefly': {
    group: 'design',
    badge: 'Gambar & Desain',
    bgClass: 'bg-gradient-to-br from-[#E11D48] to-[#EA580C]',
  },
  Ideogram: {
    group: 'design',
    badge: 'Tipografi AI',
    bgClass: 'bg-gradient-to-br from-[#1E293B] to-[#4F46E5]',
  },
  Suno: {
    group: 'design',
    badge: 'Musik & Lagu',
    bgClass: 'bg-gradient-to-br from-[#0F172A] to-[#D97706]',
  },
  ElevenLabs: {
    group: 'design',
    badge: 'Suara & Narasi',
    bgClass: 'bg-gradient-to-br from-[#1E293B] to-[#2563EB]',
  },
};

function renderBrandSvg(name) {
  switch (name) {
    case 'Gemini':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <path d="M12 2C12.7 7.1 16.9 11.3 22 12C16.9 12.7 12.7 16.9 12 22C11.3 16.9 7.1 12.7 2 12C7.1 11.3 11.3 7.1 12 2Z" />
        </svg>
      );
    case 'ChatGPT':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-6 h-6">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3a4.5 4.5 0 0 1 3.9 6.7M19.8 7.5a4.5 4.5 0 0 1-3.9 6.7M19.8 16.5a4.5 4.5 0 0 1-7.8 0M12 21a4.5 4.5 0 0 1-3.9-6.7M4.2 16.5a4.5 4.5 0 0 1 3.9-6.7M4.2 7.5a4.5 4.5 0 0 1 7.8 0" strokeLinecap="round" />
        </svg>
      );
    case 'Claude':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" className="w-6 h-6">
          <line x1="12" y1="3" x2="12" y2="21" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
          <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
        </svg>
      );
    case 'Google Flow':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-6 h-6">
          <path d="M3 8c3-3 6 3 9 0s6 3 9 0" />
          <path d="M3 14c3-3 6 3 9 0s6 3 9 0" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'Hailuo':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-6 h-6">
          <circle cx="12" cy="12" r="8" />
          <path d="M7 13c1.5-2 3.5-2 5 0s3.5 2 5 0" />
        </svg>
      );
    case 'Kling':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="w-6 h-6">
          <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
          <polygon points="10,8.5 16,12 10,15.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'PixVerse':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
          <line x1="12" y1="3.5" x2="15" y2="9.5" strokeLinecap="round" />
          <line x1="19.5" y1="15" x2="13" y2="15" strokeLinecap="round" />
          <line x1="6" y1="17" x2="9.5" y2="10.5" strokeLinecap="round" />
        </svg>
      );
    case 'Luma':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" className="w-6 h-6">
          <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" />
          <path d="M12 12L20 7.5M12 12V21M12 12L4 7.5" />
        </svg>
      );
    case 'Wayground (formerly Quizizz)':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="w-6 h-6">
          <circle cx="11.5" cy="11.5" r="6.5" />
          <path d="M15.5 15.5L20 20" />
          <path d="M12 8.5L10 12h3.5L11.5 15" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'Gamma':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-6 h-6">
          <rect x="4" y="5" width="16" height="4" rx="1.5" />
          <rect x="4" y="11" width="12" height="4" rx="1.5" />
          <rect x="4" y="17" width="8" height="3" rx="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'Canva Code':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <polyline points="8 7 3 12 8 17" />
          <polyline points="16 7 21 12 16 17" />
          <line x1="13.5" y1="6" x2="10.5" y2="18" />
        </svg>
      );
    case 'Canva Design':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" className="w-6 h-6">
          <circle cx="12" cy="12" r="9" />
          <path d="M15.2 9.2A4.3 4.3 0 1 0 15.2 14.8" />
        </svg>
      );
    case 'Z.ai':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <path d="M5 6h14L5 18h14" />
        </svg>
      );
    case 'NotebookLM':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="w-6 h-6">
          <rect x="5" y="4" width="14" height="16" rx="2.5" />
          <path d="M8.5 14c1.2-3 5.8-3 7 0" />
          <path d="M10.5 15c.6-1.4 2.4-1.4 3 0" />
          <line x1="9" y1="8" x2="15" y2="8" />
        </svg>
      );
    case 'Runway':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <rect x="4" y="5" width="16" height="14" rx="2.5" />
          <line x1="4" y1="10" x2="20" y2="10" />
          <line x1="9" y1="5" x2="7" y2="10" />
          <line x1="15" y1="5" x2="13" y2="10" />
          <polygon points="10.5,12.5 15,14.5 10.5,16.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'Adobe Firefly':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <path d="M12 3l2.2 5.5L20 10l-5 3.5L16.5 20 12 16.2 7.5 20 9 13.5 4 10l5.8-1.5L12 3Z" />
        </svg>
      );
    case 'Ideogram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" className="w-6 h-6">
          <rect x="4" y="4" width="16" height="16" rx="3.5" />
          <line x1="9" y1="10" x2="9" y2="16" />
          <circle cx="9" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="15" cy="13" r="2.7" />
        </svg>
      );
    case 'Suno':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <path d="M9 17V6l10-2v11" />
          <circle cx="6.5" cy="17.5" r="2.5" />
          <circle cx="16.5" cy="15.5" r="2.5" />
        </svg>
      );
    case 'ElevenLabs':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
          <rect x="7.5" y="5" width="3.2" height="14" rx="1.6" />
          <rect x="13.3" y="5" width="3.2" height="14" rx="1.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export function AiEngineLogo({ name, size = 'md', className = '' }) {
  const meta = AI_ENGINE_META[name] || {
    bgClass: 'bg-gradient-to-br from-[#2563EB] to-[#0EA5E9]',
  };
  const boxClass =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
      ? 'w-12 h-12 rounded-2xl'
      : 'w-11 h-11 rounded-xl';

  return (
    <div
      className={`${boxClass} ${meta.bgClass} text-white flex items-center justify-center shrink-0 shadow-xs ring-1 ring-black/5 ${className}`}
      aria-hidden="true"
    >
      {renderBrandSvg(name)}
    </div>
  );
}
