import React from 'react';
import { motion } from 'framer-motion';

const CARD_VARIANTS = {
  white: 'bg-white border border-[#EAE0D5] shadow-soft',
  peach: 'bg-[#FBECE2] border border-[#F2D8C7] shadow-soft',
  cream: 'bg-[#FAF6F0] border border-[#EAE0D5] shadow-soft',
  orange: 'bg-gradient-to-r from-[#D96821] via-[#E1732B] to-[#C85919] text-white border border-[#D96821] shadow-warm',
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
