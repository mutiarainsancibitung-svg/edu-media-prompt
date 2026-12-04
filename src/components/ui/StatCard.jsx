import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ label, value, icon: Icon = null, accent = 'orange', delay = 0 }) {
  const accents = {
    orange: 'bg-[#D96B27] text-white',
    emerald: 'bg-[#4B8C84] text-white',
    sky: 'bg-[#5E8285] text-white',
    violet: 'bg-[#F4B73F] text-[#221F1D]',
    amber: 'bg-[#F4B73F] text-[#221F1D]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className="bg-white border border-[#EAE0D5] rounded-2xl p-4 sm:p-5 shadow-soft flex items-start justify-between gap-3"
    >
      <div className="min-w-0">
        <div className="text-xs font-bold text-[#6C6259]">{label}</div>
        <div className="text-2xl sm:text-3xl font-black text-[#D96B27] tracking-tight mt-1">{value}</div>
      </div>
      {Icon ? (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${accents[accent] || accents.orange}`}>
          <Icon className="w-5 h-5" />
        </div>
      ) : null}
    </motion.div>
  );
}
