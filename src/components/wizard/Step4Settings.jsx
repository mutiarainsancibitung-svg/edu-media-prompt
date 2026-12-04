import React from 'react';
import { ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { STAGE4_TOURNAMENT_GAME_TYPES } from '../../data/stage4Configs';
import Card from '../ui/Card';
import Button from '../ui/Button';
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

  return (
    <Card animate className="p-5 sm:p-7 space-y-6">
      <div className="border-b border-[#E2E8F0] pb-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 text-xs font-extrabold text-[#1E40AF]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" />
          Langkah 4 dari 5 · Pengaturan Spesifik
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] mt-2">
          Kustomisasi Detail <span className="text-[#2563EB]">{state.jenisMedia}</span>
        </h2>
        <p className="text-sm text-[#475569] mt-0.5">
          Sesuaikan format, jumlah soal, gaya visual, dan fitur tambahan agar sesuai kondisi kelas Anda.
        </p>
      </div>

      {renderSpecificPanel()}

      <div className="pt-4 border-t border-[#E2E8F0]">
        <TextareaField
          label="Catatan Tambahan Khusus untuk AI (Opsional)"
          rows={3}
          value={state.catatan}
          onChange={(e) => updateState({ catatan: e.target.value })}
          placeholder="Contoh: Gunakan konteks budaya Nusantara, hindari font terlalu kecil, tambahkan contoh soal cerita sehari-hari..."
          hint="Catatan ini disisipkan langsung ke bagian akhir instruksi utama prompt."
        />
      </div>

      <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#E2E8F0]">
        <Button variant="light" icon={ArrowLeft} onClick={onBack}>
          Kembali ke Materi
        </Button>
        <Button variant="primary" size="lg" onClick={onNext}>
          Lanjut ke Hasil &amp; AI Engine
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
