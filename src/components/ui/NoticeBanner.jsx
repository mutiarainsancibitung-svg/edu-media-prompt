import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  info: {
    box: 'bg-[#FBECE2]/75 border-[#F0CEB9] text-[#5C3A24]',
    Icon: Info,
    iconColor: 'text-[#D96B27]',
  },
  success: {
    box: 'bg-[#EEF5F4] border-[#C9E0DD] text-[#284D48]',
    Icon: CheckCircle2,
    iconColor: 'text-[#4B8C84]',
  },
  error: {
    box: 'bg-rose-50 border-rose-200 text-rose-900',
    Icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  warning: {
    box: 'bg-[#FEF9EC] border-[#F6DF9D] text-[#6B4A10]',
    Icon: AlertTriangle,
    iconColor: 'text-[#DF9D23]',
  },
};

export default function NoticeBanner({ type = 'info', title, children, className = '' }) {
  const cfg = STYLES[type] || STYLES.info;
  const Icon = cfg.Icon;
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm leading-relaxed ${cfg.box} ${className}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <div className="min-w-0 flex-1">
        {title ? <div className="font-extrabold mb-0.5">{title}</div> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
