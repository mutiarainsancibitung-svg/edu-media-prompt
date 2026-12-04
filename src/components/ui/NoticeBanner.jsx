import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  info: {
    box: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]',
    Icon: Info,
    iconColor: 'text-[#2563EB]',
  },
  success: {
    box: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    Icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    box: 'bg-rose-50 border-rose-200 text-rose-900',
    Icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  warning: {
    box: 'bg-amber-50 border-amber-200 text-amber-900',
    Icon: AlertTriangle,
    iconColor: 'text-amber-600',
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
