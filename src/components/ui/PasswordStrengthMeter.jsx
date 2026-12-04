import React from 'react';
import { motion } from 'framer-motion';
import { Check, Circle } from 'lucide-react';

export function evaluatePasswordStrength(password = '') {
  const val = String(password || '');
  const rules = {
    min: val.length >= 8,
    long: val.length >= 12,
    case: /[a-z]/.test(val) && /[A-Z]/.test(val),
    number: /\d/.test(val),
    symbol: /[^A-Za-z0-9]/.test(val),
  };
  const score = Object.values(rules).filter(Boolean).length;

  if (!val) {
    return {
      rules,
      score: 0,
      label: 'Belum diisi',
      colorBar: 'bg-[#CBD5E1]',
      colorText: 'text-[#64748B]',
      hint: 'Gunakan kombinasi huruf, angka, dan simbol agar kata sandi lebih kuat.',
    };
  }
  if (val.length < 8 || score <= 1) {
    return {
      rules,
      score,
      label: 'Lemah',
      colorBar: 'bg-rose-500',
      colorText: 'text-rose-600',
      hint: val.length < 8
        ? 'Belum memenuhi batas minimal 8 karakter.'
        : 'Kata sandi masih mudah ditebak. Tambahkan variasi huruf, angka, dan simbol.',
    };
  }
  if (score === 2) {
    return {
      rules,
      score,
      label: 'Cukup',
      colorBar: 'bg-amber-500',
      colorText: 'text-amber-700',
      hint: 'Kata sandi masih mudah ditebak. Tambahkan variasi huruf, angka, dan simbol.',
    };
  }
  if (score === 3) {
    return {
      rules,
      score,
      label: 'Baik',
      colorBar: 'bg-[#0EA5E9]',
      colorText: 'text-[#0284C7]',
      hint: 'Sudah cukup baik. Tambahkan simbol atau buat lebih panjang agar lebih kuat.',
    };
  }
  if (score === 4) {
    return {
      rules,
      score,
      label: 'Kuat',
      colorBar: 'bg-[#2563EB]',
      colorText: 'text-[#1D4ED8]',
      hint: 'Bagus. Kata sandi sudah kuat, dan panjang 12 karakter akan lebih baik.',
    };
  }
  return {
    rules,
    score,
    label: 'Sangat kuat',
    colorBar: 'bg-emerald-600',
    colorText: 'text-emerald-700',
    hint: 'Sangat baik. Kombinasi kata sandi sudah memenuhi semua indikator.',
  };
}

export function PasswordStrengthMeter({ password }) {
  const { rules, score, label, colorBar, colorText, hint } = evaluatePasswordStrength(password);
  const ruleItems = [
    { key: 'min', label: 'Minimal 8 karakter' },
    { key: 'long', label: '12 karakter atau lebih' },
    { key: 'case', label: 'Huruf besar dan kecil' },
    { key: 'number', label: 'Mengandung angka' },
    { key: 'symbol', label: 'Mengandung simbol' },
  ];

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5" aria-live="polite">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-[#475569]">Kekuatan kata sandi</span>
        <span className={colorText}>{label}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
        <motion.div
          className={`h-full rounded-full ${colorBar}`}
          initial={false}
          animate={{ width: `${password ? score * 20 : 0}%` }}
          transition={{ duration: 0.2 }}
        />
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-medium">
        {ruleItems.map((item) => {
          const met = rules[item.key];
          return (
            <li
              key={item.key}
              className={`flex items-center gap-1.5 ${met ? 'text-emerald-700 font-semibold' : 'text-[#94A3B8]'}`}
            >
              {met ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Circle className="w-3 h-3 shrink-0" />}
              <span>{item.label}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] text-[#64748B] leading-relaxed">{hint}</p>
    </div>
  );
}

export function PasswordMatchIndicator({ password = '', confirmPassword = '' }) {
  if (!confirmPassword) {
    return <p className="text-xs text-[#64748B]">Masukkan ulang kata sandi untuk memeriksa kecocokan.</p>;
  }
  const matched = password === confirmPassword;
  return (
    <p className={`text-xs font-bold ${matched ? 'text-emerald-700' : 'text-rose-600'}`} aria-live="polite">
      {matched ? '✓ Kata sandi cocok.' : '✕ Kata sandi belum cocok.'}
    </p>
  );
}
