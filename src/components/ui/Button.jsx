import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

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
  lg: 'px-6 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5',
  xl: 'px-7 py-4 text-base font-extrabold rounded-2xl gap-2.5 min-h-[54px]',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText = '',
  disabled = false,
  fullWidth = false,
  type = 'button',
  icon: Icon = null,
  onClick,
  className = '',
  ...props
}) {
  const [autoLoading, setAutoLoading] = useState(false);
  const [longWait, setLongWait] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isRunning = Boolean(loading || autoLoading);
  const isDisabled = Boolean(disabled || isRunning);

  // Tampilkan penanda proses berjalan tambahan bila operasi melebihi 1 detik
  useEffect(() => {
    if (!isRunning) {
      setLongWait(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      if (mountedRef.current) setLongWait(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, [isRunning]);

  const handleClick = (e) => {
    if (isDisabled || !onClick) return;
    const ret = onClick(e);
    if (ret && typeof ret.then === 'function') {
      setAutoLoading(true);
      Promise.resolve(ret).finally(() => {
        if (mountedRef.current) {
          setAutoLoading(false);
        }
      });
    }
  };

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={onClick ? handleClick : undefined}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      className={`relative overflow-hidden inline-flex items-center justify-center font-bold border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 disabled:opacity-80 disabled:cursor-wait whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {/* Visual Progress Berjalan (Shimmer Sweep) saat aktif / > 1 detik */}
      {isRunning ? (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-100%' }}
          animate={{ x: '220%' }}
          transition={{ duration: 1.05, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      ) : null}

      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {isRunning ? (
          <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
        ) : Icon ? (
          <Icon className="w-4 h-4 shrink-0" />
        ) : null}
        {isRunning && loadingText ? loadingText : children}
        {isRunning && longWait && !loadingText ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wide">
            Memproses...
          </span>
        ) : null}
      </span>
    </motion.button>
  );
}
