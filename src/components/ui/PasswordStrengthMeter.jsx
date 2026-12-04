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
      colorBar: 'bg-[#E5D7C6]',
      colorText: 'text-[#857A70]',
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
      colorBar: 'bg-[#D96B27]',
      colorText: 'text-[#C05A1B]',
      hint: 'Kata sandi masih mudah ditebak. Tambahkan variasi huruf, angka, dan simbol.',
    };
  }
  if (score === 3) {
    return {
      rules,
      score,
      label: 'Baik',
      colorBar: 'bg-[#F4B73F]',
      colorText: 'text-[#9A6A12]',
      hint: 'Sudah cukup baik. Tambahkan simbol atau buat lebih panjang agar lebih kuat.',
    };
  }
  if (score === 4) {
    return {
      rules,
      score,
      label: 'Kuat',
      colorBar: 'bg-[#4B8C84]',
      colorText: 'text-[#3C726B]',
      hint: 'Bagus. Kata sandi sudah kuat, dan panjang 12 karakter akan lebih baik.',
    };
  }
  return {
    rules,
    score,
    label: 'Sangat kuat',
    colorBar: 'bg-[#3C726B]',
    colorText: 'text-[#284D48]',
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
    <div className="rounded-xl border border-[#EAE0D5] bg-[#FAF6F0] p-3.5 space-y-2.5" aria-live="polite">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-[#6C6259]">Kekuatan kata sandi</span>
        <span className={colorText}>{label}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EADFD2]">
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
              className={`flex items-center gap-1.5 ${met ? 'text-[#3C726B] font-semibold' : 'text-[#A59A8F]'}`}
            >
              {met ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Circle className="w-3 h-3 shrink-0" />}
              <span>{item.label}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] text-[#786D63] leading-relaxed">{hint}</p>
    </div>
  );
}

export function PasswordMatchIndicator({ password = '', confirmPassword = '' }) {
  if (!confirmPassword) {
    return <p className="text-xs text-[#786D63]">Masukkan ulang kata sandi untuk memeriksa kecocokan.</p>;
  }
  const matched = password === confirmPassword;
  return (
    <p className={`text-xs font-bold ${matched ? 'text-[#3C726B]' : 'text-rose-600'}`} aria-live="polite">
      {matched ? '✓ Kata sandi cocok.' : '✕ Kata sandi belum cocok.'}
    </p>
  );
}
