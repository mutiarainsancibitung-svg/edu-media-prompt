import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon = null,
  headerClass = 'bg-[#FAF6F0] border-b border-[#EAE0D5] text-[#221F1D]',
  maxWidth = 'max-w-xl',
  headerRight = null,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#221F1D]/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidth} max-h-[88vh] flex flex-col bg-white rounded-2xl border border-[#EAE0D5] shadow-2xl overflow-hidden`}
          >
            <div className={`px-6 py-4 flex items-center justify-between gap-4 ${headerClass}`}>
              <div className="flex items-center gap-3 min-w-0">
                {Icon ? (
                  <div className="w-10 h-10 rounded-xl bg-[#D96B27]/10 border border-[#D96B27]/20 text-[#D96B27] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                ) : null}
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base md:text-lg leading-tight truncate">{title}</h3>
                  {subtitle ? <p className="text-xs opacity-75 mt-0.5 truncate">{subtitle}</p> : null}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {headerRight}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup dialog"
                  className="w-8 h-8 rounded-xl bg-black/5 hover:bg-black/10 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto flex-1 bg-white">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
