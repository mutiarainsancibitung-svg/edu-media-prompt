import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-glow border-transparent',
  emerald:
    'bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-sm border-transparent',
  dark:
    'bg-[#0F172A] hover:bg-[#1E293B] text-white border-transparent shadow-sm',
  light:
    'bg-white hover:bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1] shadow-xs',
  outline:
    'bg-white hover:bg-[#EFF6FF] text-[#1D4ED8] border-[#93C5FD] shadow-xs',
  soft:
    'bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]',
  white:
    'bg-white hover:bg-[#F8FAFC] text-[#1D4ED8] border-transparent shadow-sm',
  danger:
    'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200',
  ghost:
    'bg-transparent hover:bg-[#F1F5F9] text-[#475569] border-transparent',
};

const SIZES = {
  xs: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-sm rounded-2xl gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  icon: Icon = null,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      className={`inline-flex items-center justify-center font-bold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </motion.button>
  );
}
