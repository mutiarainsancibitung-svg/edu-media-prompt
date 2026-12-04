import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: { Icon: CheckCircle2, color: 'text-[#67C2B7]' },
  error: { Icon: AlertCircle, color: 'text-rose-400' },
  info: { Icon: Info, color: 'text-[#F4B73F]' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => {
          const cfg = ICONS[toast.type] || ICONS.success;
          const Icon = cfg.Icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto bg-[#221F1D] text-[#FAF6F0] px-4 py-3 rounded-2xl shadow-xl border border-[#3C3531] flex items-center gap-3 text-sm font-semibold"
            >
              <Icon className={`w-5 h-5 shrink-0 ${cfg.color}`} />
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-[#A59A8F] hover:text-white p-1 rounded-lg"
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
