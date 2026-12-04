import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import BrandMark from '../ui/BrandMark';
import { AuthCorporateOrnaments } from '../illustrations/CorporateOrnaments';

/**
 * Panel autentikasi split-card dengan overlay biru korporat yang bergeser halus (sliding panel),
 * menggabungkan konsep animasi split-card dengan estetika cerah korporat & ornamen geometris murni.
 */
export default function SlidingSplitAuth({
  isRightActive = false,
  onToggleMode,
  primaryLabel = 'Masuk Akun',
  secondaryLabel = 'Daftar Baru',
  leftSlot,
  rightSlot,
  overlayWhenLeftVisible = {
    badge: 'Portal Resmi',
    title: 'Belum memiliki akun?',
    description: 'Aktifkan akses menggunakan kode registrasi dari administrator untuk mulai menyusun media ajar.',
    ctaLabel: 'Aktivasi Sekarang',
  },
  overlayWhenRightVisible = {
    badge: 'Selamat Datang Kembali',
    title: 'Sudah punya akun aktif?',
    description: 'Masuk dengan email dan kata sandi Anda untuk membuka workspace prompt pembelajaran.',
    ctaLabel: 'Masuk di Sini',
  },
  topRight = null,
  minHeightClass = 'md:min-h-[580px]',
}) {
  const overlayContent = isRightActive ? overlayWhenRightVisible : overlayWhenLeftVisible;

  return (
    <div className="min-h-screen bg-[#F6F9FD] bg-corporate-mesh flex flex-col relative overflow-x-hidden">
      {/* Ornamen Geometris Halus Latar */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AuthCorporateOrnaments variant="light" />
      </div>

      {/* Header Ringkas */}
      <header className="relative z-10 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="focus:outline-none">
            <BrandMark size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            {topRight || (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#334155] transition-colors shadow-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Beranda Depan</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Card Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className={`w-full max-w-4xl bg-white rounded-2xl border border-[#DCE6F3] shadow-[0_24px_60px_-15px_rgba(37,99,235,0.16)] overflow-hidden relative ${minHeightClass}`}
        >
          {/* MOBILE VIEW (< md): Switch Tab + Animated Cross-Fade */}
          <div className="md:hidden">
            <div className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] p-5 text-white relative overflow-hidden">
              <AuthCorporateOrnaments variant="blue" />
              <div className="relative flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{overlayContent.badge}</span>
                </div>
              </div>
              <div className="relative mt-3 flex rounded-xl bg-white/15 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => onToggleMode?.(false)}
                  className={`flex-1 rounded-lg py-2 text-xs font-extrabold transition-all ${
                    !isRightActive ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  {primaryLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleMode?.(true)}
                  className={`flex-1 rounded-lg py-2 text-xs font-extrabold transition-all ${
                    isRightActive ? 'bg-white text-[#1D4ED8] shadow-xs' : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  {secondaryLabel}
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-7">
              <AnimatePresence mode="wait">
                {!isRightActive ? (
                  <motion.div
                    key="mobile-left"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {leftSlot}
                  </motion.div>
                ) : (
                  <motion.div
                    key="mobile-right"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {rightSlot}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* DESKTOP VIEW (md+): Sliding Dual Split Overlay */}
          <div className={`hidden md:grid md:grid-cols-2 relative w-full h-full ${minHeightClass}`}>
            {/* Left Slot (Sign In Form) */}
            <motion.div
              animate={{
                opacity: isRightActive ? 0 : 1,
                x: isRightActive ? -20 : 0,
              }}
              transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }}
              className={`p-8 lg:p-10 flex flex-col justify-center ${
                isRightActive ? 'pointer-events-none select-none' : ''
              }`}
              aria-hidden={isRightActive}
            >
              {leftSlot}
            </motion.div>

            {/* Right Slot (Sign Up / Admin Panel Form) */}
            <motion.div
              animate={{
                opacity: isRightActive ? 1 : 0,
                x: isRightActive ? 0 : 20,
              }}
              transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }}
              className={`p-8 lg:p-10 flex flex-col justify-center ${
                !isRightActive ? 'pointer-events-none select-none' : ''
              }`}
              aria-hidden={!isRightActive}
            >
              {rightSlot}
            </motion.div>

            {/* Sliding Corporate Gradient Overlay */}
            <motion.div
              initial={false}
              animate={{ x: isRightActive ? '-100%' : '0%' }}
              transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
              className="absolute inset-y-0 left-1/2 w-1/2 z-20 bg-gradient-to-br from-[#1E3A8A] via-[#2563EB] to-[#0284C7] text-white flex flex-col items-center justify-center text-center p-8 lg:p-10 overflow-hidden shadow-2xl"
            >
              <AuthCorporateOrnaments variant="blue" />

              {/* Geometric Border Ring Ornament */}
              <div className="pointer-events-none absolute -right-12 -bottom-12 w-48 h-48 rounded-full border-2 border-white/15" />
              <div className="pointer-events-none absolute -left-10 -top-10 w-36 h-36 rounded-full border border-white/15" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={isRightActive ? 'overlay-left' : 'overlay-right'}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="relative z-10 max-w-xs space-y-5"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[11px] font-extrabold tracking-wide">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{overlayContent.badge}</span>
                  </div>

                  <h2 className="text-2xl lg:text-3xl font-black tracking-tight leading-tight">
                    {overlayContent.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {overlayContent.description}
                  </p>

                  <div className="pt-2">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onToggleMode?.(!isRightActive)}
                      className="rounded-xl border-2 border-white/85 bg-white/10 hover:bg-white hover:text-[#1D4ED8] text-white px-7 py-2.5 text-xs font-black uppercase tracking-wider transition-all shadow-sm"
                    >
                      {overlayContent.ctaLabel}
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 py-4 text-center text-xs text-[#64748B] font-medium">
        Akses aman &amp; terverifikasi · Gunakan akun dan perangkat resmi Anda.
      </footer>
    </div>
  );
}
