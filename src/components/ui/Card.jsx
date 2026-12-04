import React from 'react';
import { motion } from 'framer-motion';

const CARD_VARIANTS = {
  white: 'bg-white border border-[#E2E8F0] shadow-soft',
  peach: 'bg-[#EFF6FF] border border-[#BFDBFE] shadow-soft',
  cream: 'bg-[#F8FAFC] border border-[#E2E8F0] shadow-soft',
  orange: 'bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white border border-[#2563EB] shadow-warm',
};

export default function Card({ children, variant = 'white', className = '', animate = false, delay = 0, ...props }) {
  const styleClass = CARD_VARIANTS[variant] || CARD_VARIANTS.white;

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay }}
        className={`${styleClass} rounded-2xl ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${styleClass} rounded-2xl ${className}`} {...props}>
      {children}
    </div>
  );
}
