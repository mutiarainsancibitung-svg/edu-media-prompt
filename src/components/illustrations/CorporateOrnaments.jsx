import React from 'react';
import {
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  MonitorSmartphone,
  Database,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';

/**
 * Ornamen korporat murni (tanpa karakter AI/manusia) bergaya glassmorphism biru & slate cerah.
 */
export function HeroCorporateShowcase({ className = '' }) {
  return (
    <div className={`relative w-full select-none ${className}`} aria-hidden="true">
      {/* Ornamen Latar Geometris */}
      <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-[#DBEAFE]/70 via-[#E0F2FE]/60 to-[#CFFAFE]/50 blur-xl opacity-80" />
      <div className="relative rounded-2xl border border-[#DCE6F3] bg-white/90 backdrop-blur-md shadow-[0_24px_60px_-15px_rgba(37,99,235,0.14)] p-5 sm:p-6 overflow-hidden">
        {/* Pola Garis & Cincin Korporat */}
        <svg
          className="absolute right-0 top-0 w-56 h-56 text-[#2563EB]/[0.06] pointer-events-none"
          viewBox="0 0 220 220"
          fill="none"
        >
          <circle cx="170" cy="45" r="95" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="170" cy="45" r="65" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" />
          <circle cx="170" cy="45" r="35" fill="currentColor" />
        </svg>

        <div className="relative space-y-4">
          {/* Header Kartu Pratinjau */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#0F172A]">Arsitektur Prompt Terstruktur</div>
                <div className="text-[10px] font-semibold text-[#64748B]">Kurikulum Merdeka &amp; Multi-Engine AI</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Siap Eksekusi
            </span>
          </div>

          {/* Blok Modul Ringkas */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Layers className="w-3.5 h-3.5" />
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                  Populer
                </span>
              </div>
              <div className="text-lg font-black text-[#0F172A] leading-none">36 Format</div>
              <div className="text-[11px] text-[#64748B] font-medium">LKPD, Kuis, Game, Video, Lab</div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-7 h-7 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
                  <Cpu className="w-3.5 h-3.5" />
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-full px-2 py-0.5">
                  Terintegrasi
                </span>
              </div>
              <div className="text-lg font-black text-[#0F172A] leading-none">19 AI Engine</div>
              <div className="text-[11px] text-[#64748B] font-medium">Gemini, ChatGPT, Claude &amp; Canvas</div>
            </div>
          </div>

          {/* Pratinjau Pipeline Alur */}
          <div className="rounded-xl border border-[#DCE6F3] bg-gradient-to-r from-[#EFF6FF] via-white to-[#F0F9FF] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-[#1E3A8A]">
              <span>Alur Kerja Otomatis</span>
              <span className="inline-flex items-center gap-0.5 text-[#2563EB]">
                4 Tahap <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['Format', 'Audiens', 'Detail', 'Output AI'].map((stepLabel, idx) => (
                <div
                  key={stepLabel}
                  className="rounded-lg bg-white border border-[#E2E8F0] px-2 py-2 text-center shadow-xs"
                >
                  <div className="w-5 h-5 mx-auto rounded-full bg-[#2563EB] text-white text-[10px] font-black flex items-center justify-center mb-1">
                    {idx + 1}
                  </div>
                  <div className="text-[10px] font-bold text-[#334155] truncate">{stepLabel}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProcessCorporateDiagram({ className = '' }) {
  const pillars = [
    { icon: Layers, title: 'Standar Kurikulum', meta: 'PAUD hingga PT & SLB', tone: 'bg-[#EFF6FF] text-[#2563EB]' },
    { icon: SlidersHorizontal, title: 'Kontrol Parameter', meta: 'Narasi, Kesulitan & Gamifikasi', tone: 'bg-[#E0F2FE] text-[#0284C7]' },
    { icon: Cpu, title: 'Live HTML & AI', meta: 'Uji interaktif langsung di Canvas', tone: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className={`relative w-full select-none ${className}`} aria-hidden="true">
      <div className="relative rounded-2xl border border-[#BFDBFE] bg-white p-5 sm:p-6 shadow-soft overflow-hidden space-y-3">
        <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#DBEAFE]/60 pointer-events-none" />
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
            Arsitektur Generator
          </div>
          <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
            Terstandardisasi
          </span>
        </div>

        <div className="space-y-2.5 relative">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3"
              >
                <div className={`w-9 h-9 rounded-xl ${p.tone} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-[#0F172A]">{p.title}</div>
                  <div className="text-[11px] text-[#64748B]">{p.meta}</div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function TeamCorporateSummaryPanel({ className = '' }) {
  const modules = [
    { icon: Database, label: 'Sinkronisasi Google Sheets & Drive', status: 'Aktif' },
    { icon: MonitorSmartphone, label: 'Kebijakan Multi-Device Terkendali', status: 'Fleksibel' },
    { icon: ShieldCheck, label: 'Enkripsi Kode & Reset Email', status: 'Aman' },
  ];

  return (
    <div className={`relative w-full select-none ${className}`} aria-hidden="true">
      <div className="relative rounded-2xl border border-[#DCE6F3] bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF] p-5 sm:p-6 shadow-soft overflow-hidden space-y-3">
        <svg
          className="absolute -right-6 -top-6 w-40 h-40 text-[#2563EB]/10 pointer-events-none"
          viewBox="0 0 160 160"
          fill="none"
        >
          <rect x="20" y="20" width="120" height="120" rx="24" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="80" cy="80" r="36" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        <div className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
          Infrastruktur Terkelola
        </div>

        <div className="space-y-2.5 relative">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="flex items-center justify-between gap-3 rounded-xl bg-white border border-[#E2E8F0] px-3.5 py-2.5 shadow-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-[#0F172A] truncate">{m.label}</span>
                </div>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 shrink-0">
                  {m.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AuthCorporateOrnaments({ variant = 'light' }) {
  const isDark = variant === 'blue';
  return (
    <svg
      className={`absolute inset-0 w-full h-full pointer-events-none ${
        isDark ? 'text-white/10' : 'text-[#2563EB]/[0.07]'
      }`}
      viewBox="0 0 400 400"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <circle cx="350" cy="50" r="110" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="350" cy="50" r="72" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" />
      <circle cx="48" cy="348" r="95" stroke="currentColor" strokeWidth="1.5" />
      <rect x="285" y="295" width="76" height="76" rx="16" stroke="currentColor" strokeWidth="1.5" transform="rotate(14 285 295)" />
      <circle cx="70" cy="70" r="6" fill="currentColor" />
      <circle cx="320" cy="210" r="8" fill="currentColor" />
    </svg>
  );
}
