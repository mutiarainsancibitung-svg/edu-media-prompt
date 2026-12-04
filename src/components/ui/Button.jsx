import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#D96B27] hover:bg-[#C05A1B] text-white shadow-glow border-transparent',
  emerald:
    'bg-[#4B8C84] hover:bg-[#3C726B] text-white shadow-sm border-transparent',
  dark:
    'bg-[#221F1D] hover:bg-[#35302D] text-white border-transparent shadow-sm',
  light:
    'bg-white hover:bg-[#FDF3EC] text-[#221F1D] border-[#E4D7C8] shadow-xs',
  outline:
    'bg-white hover:bg-[#FBECE2] text-[#9A4716] border-[#D8A583] shadow-xs',
  soft:
    'bg-[#FBECE2] hover:bg-[#F6DCCB] text-[#9A4716] border-[#F0CEB9]',
  white:
    'bg-white hover:bg-[#FAF6F0] text-[#9A4716] border-transparent shadow-sm',
  danger:
    'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200',
  ghost:
    'bg-transparent hover:bg-[#F4ECE1] text-[#6C6259] border-transparent',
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
      className={`inline-flex items-center justify-center font-bold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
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
