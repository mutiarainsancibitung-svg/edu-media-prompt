import React from 'react';
import { ArrowLeft, ArrowRight, Plus, SlidersHorizontal, Sparkles } from 'lucide-react';
import { STAGE4_TOURNAMENT_GAME_TYPES } from '../../data/stage4Configs';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { TextareaField } from '../ui/FormFields';
import Stage4LKPD from './stage4/Stage4LKPD';
import { Stage4Storyboard, Stage4Storybook } from './stage4/Stage4StoryboardBook';
import Stage4GamesQuiz from './stage4/Stage4GamesQuiz';
import Stage4MediaStudios from './stage4/Stage4MediaStudios';

const GAMES_QUIZ_MEDIA = new Set([
  'Kuis',
  'Game Edukasi',
  'Game COC',
  'Family 100',
  'Who Wants to Be a Millionaire',
  'Game Bebas',
  ...STAGE4_TOURNAMENT_GAME_TYPES,
]);

const QUICK_INSTRUCTION_CHIPS = [
  'Gunakan konteks budaya Nusantara dan kehidupan sehari-hari siswa.',
  'Sertakan pertanyaan pemantik dan soal penalaran tingkat tinggi (HOTS).',
  'Pastikan tata letak bersih, responsif, dan mudah dibaca di layar proyektor kelas.',
  'Tambahkan rubrik penilaian singkat beserta kunci jawaban di bagian terpisah.',
];

export default function Step4Settings({ state, updateState, onBack, onNext, onOpenAISettings }) {
  const renderSpecificPanel = () => {
    if (state.jenisMedia === 'LKPD') {
      return <Stage4LKPD state={state} updateState={updateState} />;
    }
    if (state.jenisMedia === 'Storyboard') {
      return <Stage4Storyboard state={state} updateState={updateState} />;
    }
    if (state.jenisMedia === 'Storybook') {
      return <Stage4Storybook state={state} updateState={updateState} />;
    }
    if (GAMES_QUIZ_MEDIA.has(state.jenisMedia)) {
      return <Stage4GamesQuiz state={state} updateState={updateState} onOpenAISettings={onOpenAISettings} />;
    }
    return <Stage4MediaStudios state={state} updateState={updateState} />;
  };

  const activeSubject =
    state.jenisMedia === 'Game Bebas'
      ? state.temaAcara
      : `${state.mapel === 'Lainnya' ? state.mapelManual || 'Mapel' : state.mapel}${state.topik ? ` — ${state.topik}` : ''}`;

  const appendQuickInstruction = (snippet) => {
    const current = String(state.catatan || '').trim();
    if (current.includes(snippet)) return;
    updateState({ catatan: current ? `${current}\n- ${snippet}` : `- ${snippet}` });
  };

  return (
    <Card animate className="p-5 sm:p-8 space-y-6">
      {/* HEADER LANGKAH 4 + RINGKASAN KONTEKS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-1 text-xs font-extrabold text-[#1E40AF]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" />
            Langkah 4 dari 5 · Pengaturan Spesifik
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mt-2.5">
            Kustomisasi Detail <span className="text-[#2563EB]">{state.jenisMedia}</span>
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Sesuaikan format, tingkat kesulitan, gaya visual, dan fitur interaktif agar tepat sasaran.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          <Badge tone="blue">{state.jenjangKategori}</Badge>
          {state.jenjang ? <Badge tone="slate">{state.jenjang}</Badge> : null}
          {activeSubject ? <Badge tone="orange">{activeSubject}</Badge> : null}
        </div>
      </div>

      {/* PANEL OPSI MEDIA TERSTRUKTUR */}
      <div className="rounded-2xl border border-[#DCE6F3] bg-[#F8FAFC] p-5 sm:p-6">
        {renderSpecificPanel()}
      </div>

      {/* PANEL CATATAN KHUSUS + PINTASAN INSTRUKSI */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-4 shadow-xs">
        <TextareaField
          label="Catatan Tambahan Khusus untuk AI (Opsional)"
          rows={3}
          value={state.catatan}
          onChange={(e) => updateState({ catatan: e.target.value })}
          placeholder="Contoh: Gunakan konteks budaya Nusantara, hindari font terlalu kecil, tambahkan contoh soal cerita sehari-hari..."
          hint="Catatan ini disisipkan langsung ke bagian akhir instruksi utama prompt."
        />

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E40AF]">
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            Sisipan Instruksi Cepat (Klik untuk Menambahkan)
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_INSTRUCTION_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => appendQuickInstruction(chip)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DCE6F3] bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] hover:border-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] text-left transition-all"
              >
                <Plus className="w-3 h-3 shrink-0 text-[#2563EB]" />
                <span>{chip}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TOMBOL NAVIGASI BESAR */}
      <div className="pt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#E2E8F0]">
        <Button variant="light" size="lg" icon={ArrowLeft} onClick={onBack} className="min-h-[50px]">
          Kembali ke Materi
        </Button>
        <Button variant="primary" size="xl" onClick={onNext} className="sm:min-w-[290px]">
          Lanjut ke Hasil &amp; 19 AI Engine
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </Card>
  );
}
