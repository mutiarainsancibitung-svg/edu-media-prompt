import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import BrandMark from '../ui/BrandMark';
import { AuthCorporateOrnaments } from '../illustrations/CorporateOrnaments';

export default function AuthShell({ title, subtitle, children, wide = false, topRight = null }) {
  return (
    <div className="min-h-screen bg-[#F6F9FD] bg-corporate-mesh flex flex-col relative overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AuthCorporateOrnaments variant="light" />
      </div>

      <header className="relative z-10 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none">
            <BrandMark size="md" />
          </Link>
          {topRight ? <div className="flex items-center gap-2.5">{topRight}</div> : null}
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={`w-full mx-auto ${wide ? 'max-w-5xl' : 'max-w-md'}`}
        >
          <div className="bg-white rounded-2xl border border-[#DCE6F3] shadow-warm p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-black text-[#0F172A] tracking-tight leading-tight">{title}</h1>
              {subtitle ? <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">{subtitle}</p> : null}
            </div>
            {children}
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 py-4 text-center text-xs text-[#64748B] font-medium">
        Akses aman &amp; terverifikasi · Gunakan akun dan perangkat resmi Anda.
      </footer>
    </div>
  );
}
