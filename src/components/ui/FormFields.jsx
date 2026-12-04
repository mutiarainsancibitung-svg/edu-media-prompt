import React, { useState } from 'react';
import { Eye, EyeOff, ChevronDown } from 'lucide-react';

const baseFieldClass =
  'w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-all focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/15 disabled:bg-[#F1F5F9] disabled:text-[#94A3B8]';

export function InputField({ label, hint, requiredMark = false, error, className = '', inputClassName = '', ...props }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-xs font-bold text-[#334155]">
          {label} {requiredMark ? <span className="text-rose-500">*</span> : null}
        </span>
      ) : null}
      <input className={`${baseFieldClass} ${error ? 'border-rose-400 focus:border-rose-500' : ''} ${inputClassName}`} {...props} />
      {hint ? <span className="block text-xs text-[#64748B] leading-relaxed">{hint}</span> : null}
      {error ? <span className="block text-xs font-semibold text-rose-600">{error}</span> : null}
    </label>
  );
}

export function TextareaField({
  label,
  hint,
  requiredMark = false,
  error,
  className = '',
  textareaClassName = '',
  ...props
}) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-xs font-bold text-[#334155]">
          {label} {requiredMark ? <span className="text-rose-500">*</span> : null}
        </span>
      ) : null}
      <textarea
        className={`${baseFieldClass} resize-y ${error ? 'border-rose-400 focus:border-rose-500' : ''} ${textareaClassName}`}
        {...props}
      />
      {hint ? <span className="block text-xs text-[#64748B] leading-relaxed">{hint}</span> : null}
      {error ? <span className="block text-xs font-semibold text-rose-600">{error}</span> : null}
    </label>
  );
}

export function SelectField({
  label,
  hint,
  requiredMark = false,
  children,
  className = '',
  selectClassName = '',
  ...props
}) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-xs font-bold text-[#334155]">
          {label} {requiredMark ? <span className="text-rose-500">*</span> : null}
        </span>
      ) : null}
      <div className="relative">
        <select
          className={`${baseFieldClass} appearance-none pr-10 cursor-pointer font-semibold ${selectClassName}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="w-4 h-4 text-[#64748B] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
      </div>
      {hint ? <span className="block text-xs text-[#64748B] leading-relaxed">{hint}</span> : null}
    </label>
  );
}

export function PasswordField({
  label,
  hint,
  requiredMark = false,
  error,
  className = '',
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label ? (
        <span className="block text-xs font-bold text-[#334155]">
          {label} {requiredMark ? <span className="text-rose-500">*</span> : null}
        </span>
      ) : null}
      <div className="relative flex items-center">
        <input
          type={visible ? 'text' : 'password'}
          className={`${baseFieldClass} pr-24 ${error ? 'border-rose-400 focus:border-rose-500' : ''}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          className="absolute right-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
        >
          {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{visible ? 'Tutup' : 'Lihat'}</span>
        </button>
      </div>
      {hint ? <span className="block text-xs text-[#64748B] leading-relaxed">{hint}</span> : null}
      {error ? <span className="block text-xs font-semibold text-rose-600">{error}</span> : null}
    </label>
  );
}
