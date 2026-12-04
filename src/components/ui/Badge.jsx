import React from 'react';

const TONES = {
  slate: 'bg-[#F4ECE1] text-[#6C6259] border-[#E5D7C6]',
  green: 'bg-[#EEF5F4] text-[#3C726B] border-[#C9E0DD]',
  red: 'bg-rose-50 text-rose-800 border-rose-200',
  orange: 'bg-[#FBECE2] text-[#9A4716] border-[#F0CEB9]',
  amber: 'bg-[#FEF9EC] text-[#9A6A12] border-[#F6DF9D]',
  blue: 'bg-[#EDF3F4] text-[#3E5E61] border-[#CBDADF]',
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
