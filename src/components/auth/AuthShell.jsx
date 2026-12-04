import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import BrandMark from '../ui/BrandMark';

export default function AuthShell({ title, subtitle, children, wide = false, topRight = null }) {
  return (
    <div className="min-h-screen bg-[#FAF6F0] bg-warm-mesh flex flex-col">
      <header className="border-b border-[#EADFD2] bg-[#FAF6F0]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <Link to="/login" className="focus:outline-none">
            <BrandMark size="md" />
          </Link>
          {topRight ? <div className="flex items-center gap-2.5">{topRight}</div> : null}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={`w-full mx-auto ${wide ? 'max-w-5xl' : 'max-w-md'}`}
        >
          <div className="bg-white rounded-2xl border border-[#EAE0D5] shadow-warm p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-black text-[#221F1D] tracking-tight leading-tight">{title}</h1>
              {subtitle ? <p className="text-sm text-[#6C6259] mt-1.5 leading-relaxed">{subtitle}</p> : null}
            </div>
            {children}
          </div>
        </motion.div>
      </main>

      <footer className="py-4 text-center text-xs text-[#857A70] font-medium">
        Akses aman &amp; terverifikasi · Gunakan akun dan perangkat resmi Anda.
      </footer>
    </div>
  );
}
