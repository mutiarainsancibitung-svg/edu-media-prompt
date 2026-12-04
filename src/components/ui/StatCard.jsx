import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ label, value, hint = '', icon: Icon = null, accent = 'orange', delay = 0 }) {
  const accents = {
    orange: 'bg-[#2563EB] text-white',
    emerald: 'bg-emerald-600 text-white',
    sky: 'bg-[#0284C7] text-white',
    violet: 'bg-[#1E40AF] text-white',
    amber: 'bg-amber-500 text-white',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 shadow-soft flex items-start justify-between gap-3"
    >
      <div className="min-w-0">
        <div className="text-xs font-bold text-[#64748B]">{label}</div>
        <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mt-1">{value}</div>
        {hint ? <div className="text-[11px] text-[#64748B] mt-1 leading-snug">{hint}</div> : null}
      </div>
      {Icon ? (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${accents[accent] || accents.orange}`}>
          <Icon className="w-5 h-5" />
        </div>
      ) : null}
    </motion.div>
  );
}
