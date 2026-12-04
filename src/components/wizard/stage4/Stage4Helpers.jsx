import React, { useState } from 'react';
import { Volume2, Square, Sparkles } from 'lucide-react';
import { VISUAL_STYLE_GROUPS } from '../../../data/mediaCatalog';
import { SelectField } from '../../ui/FormFields';
import Button from '../../ui/Button';

export function VisualStyleSelect({ label = 'Gaya Visual', value, onChange, hint }) {
  return (
    <SelectField label={label} value={value || 'Otomatis (AI Pilih yang Cocok)'} onChange={(e) => onChange(e.target.value)} hint={hint}>
      {VISUAL_STYLE_GROUPS.map((grp) => (
        <optgroup key={grp.label} label={grp.label}>
          {grp.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </optgroup>
      ))}
    </SelectField>
  );
}

export function GroupedSelectField({ label, value, onChange, groups = [], hint }) {
  return (
    <SelectField label={label} value={value} onChange={(e) => onChange(e.target.value)} hint={hint}>
      {groups.map((grp) => (
        <optgroup key={grp.label} label={grp.label}>
          {grp.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </optgroup>
      ))}
    </SelectField>
  );
}

export function ChipSelectGroup({ label, value, options = [], onChange, requiredMark = false }) {
  return (
    <div className="space-y-2">
      {label ? (
        <div className="text-xs font-bold text-[#4A423B]">
          {label} {requiredMark ? <span className="text-rose-500">*</span> : null}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const itemValue = typeof opt === 'string' ? opt : opt.value;
          const itemLabel = typeof opt === 'string' ? opt : opt.label;
          const active = value === itemValue;
          return (
            <button
              key={itemValue}
              type="button"
              onClick={() => onChange(itemValue)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-all text-left ${
                active
                  ? 'bg-[#D96B27] text-white border-transparent shadow-glow'
                  : 'bg-[#FAF6F0] text-[#35302D] border-[#EAE0D5] hover:border-[#D96B27]/60 hover:bg-[#FBECE2]'
              }`}
            >
              {itemLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FeatureToggleRow({ title, description, checked, onChange, icon: Icon = Sparkles }) {
  return (
    <label className="flex items-start justify-between gap-3 rounded-xl border border-[#EAE0D5] bg-[#FAF6F0] hover:bg-[#FDF3EC] p-3.5 cursor-pointer transition-colors">
      <div className="flex items-start gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
            checked ? 'bg-[#D96B27] text-white' : 'bg-white border border-[#EAE0D5] text-[#6C6259]'
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-extrabold text-[#221F1D]">{title}</div>
          {description ? <div className="text-[11px] text-[#6C6259] leading-relaxed mt-0.5">{description}</div> : null}
        </div>
      </div>
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-1 rounded accent-[#D96B27] shrink-0 cursor-pointer"
      />
    </label>
  );
}

export function MultiCheckGrid({ label, options = [], selected = [], onChange, columns = 'sm:grid-cols-2' }) {
  const toggleItem = (val) => {
    const exists = selected.includes(val);
    onChange(exists ? selected.filter((item) => item !== val) : [...selected, val]);
  };

  return (
    <div className="space-y-2">
      {label ? <div className="text-xs font-bold text-[#4A423B]">{label}</div> : null}
      <div className={`grid grid-cols-1 ${columns} gap-2`}>
        {options.map((opt) => {
          const val = opt.value;
          const active = selected.includes(val);
          return (
            <label
              key={val}
              className={`flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer transition-all ${
                active
                  ? 'bg-[#FBECE2]/70 border-[#D96B27] text-[#221F1D]'
                  : 'bg-white border-[#EAE0D5] hover:border-[#D96B27]/50 text-[#35302D]'
              }`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => toggleItem(val)}
                className="w-4 h-4 mt-0.5 rounded accent-[#D96B27] shrink-0 cursor-pointer"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold leading-snug">{opt.label || opt.value}</div>
                {opt.desc ? <div className="text-[11px] text-[#6C6259] leading-snug mt-0.5">{opt.desc}</div> : null}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

const SPEECH_LANG_MAP = {
  'Bahasa Inggris': 'en-US',
  'Bahasa Indonesia': 'id-ID',
  'Bahasa Arab': 'ar-SA',
  'Bahasa Mandarin': 'zh-CN',
  'Bahasa Jepang': 'ja-JP',
  'Bahasa Korea': 'ko-KR',
};

export function StudioBahasaAudioPlayer({ bahasaTarget }) {
  const [sampleText, setSampleText] = useState(
    'Good morning class! Let us practice our listening and speaking exercise today.'
  );
  const [rate, setRate] = useState('1');
  const [speaking, setSpeaking] = useState(false);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handlePlay = () => {
    if (!canSpeak || !sampleText.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(sampleText);
    utter.lang = SPEECH_LANG_MAP[bahasaTarget] || 'en-US';
    utter.rate = Number(rate) || 1;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <div className="rounded-2xl border border-[#C9E0DD] bg-[#EEF5F4]/80 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#284D48]">
          <Volume2 className="w-4 h-4 text-[#4B8C84]" />
          Pemutar Suara Browser (Web Speech API)
        </div>
        <span className="text-[11px] font-bold text-[#3C726B]">
          {SPEECH_LANG_MAP[bahasaTarget] || 'id-ID'}
        </span>
      </div>
      <p className="text-xs text-[#3C726B] leading-relaxed">
        Tempel teks atau naskah hasil AI di bawah ini untuk menguji pelafalan langsung di kelas tanpa file audio tambahan.
      </p>
      <textarea
        rows={2}
        value={sampleText}
        onChange={(e) => setSampleText(e.target.value)}
        placeholder="Tempel contoh kalimat listening di sini..."
        className="w-full rounded-xl border border-[#C9E0DD] bg-white px-3 py-2 text-xs font-medium text-[#221F1D] outline-none focus:border-[#4B8C84]"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-xs font-bold text-[#284D48]">
          <span>Kecepatan:</span>
          <select
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="rounded-lg border border-[#C9E0DD] bg-white px-2 py-1 text-xs font-semibold"
          >
            <option value="0.75">0.75x (Pelan)</option>
            <option value="1">1.0x (Normal)</option>
            <option value="1.2">1.2x (Cepat)</option>
          </select>
        </label>
        <div className="flex items-center gap-2">
          {speaking ? (
            <Button size="xs" variant="danger" icon={Square} onClick={handleStop}>
              Hentikan
            </Button>
          ) : null}
          <Button size="xs" variant="emerald" icon={Volume2} disabled={!canSpeak} onClick={handlePlay}>
            {canSpeak ? 'Putar Uji Suara' : 'Tidak Didukung Browser'}
          </Button>
        </div>
      </div>
    </div>
  );
}
