import React from 'react';

const TONES = {
  slate: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  orange: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  blue: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
};

export default function Badge({ children, tone = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${
        TONES[tone] || TONES.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}
