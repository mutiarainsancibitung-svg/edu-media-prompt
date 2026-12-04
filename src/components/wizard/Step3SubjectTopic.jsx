import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import {
  GAME_BEBAS_SUGGESTIONS,
  MAPEL_BY_JENJANG,
  REFERENSI_MATERI_BY_JENJANG,
} from '../../data/educationData';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { InputField, TextareaField } from '../ui/FormFields';

export default function Step3SubjectTopic({ state, updateState, onBack, onNext }) {
  const [showRefs, setShowRefs] = useState(true);
  const isGameBebas = state.jenisMedia === 'Game Bebas';
  const isUniversity = state.jenjangKategori === 'Perguruan Tinggi';

  const mapelList = useMemo(
    () => MAPEL_BY_JENJANG[state.jenjangKategori] || MAPEL_BY_JENJANG['SD/MI'],
    [state.jenjangKategori]
  );

  const selectedMapelClean =
    state.mapel === 'Lainnya' ? (state.mapelManual || '').trim() : (state.mapel || '').trim();

  const refTopics = useMemo(() => {
    const byJenjang = REFERENSI_MATERI_BY_JENJANG[state.jenjangKategori] || {};
    if (state.mapel && Array.isArray(byJenjang[state.mapel])) {
      return byJenjang[state.mapel];
    }
    return [];
  }, [state.jenjangKategori, state.mapel]);

  const scholarSearchUrl = useMemo(() => {
    const q = [selectedMapelClean, state.topik, state.jenjangKategori].filter(Boolean).join(' ');
    return `https://scholar.google.com/scholar?q=${encodeURIComponent(q || 'media pembelajaran')}`;
  }, [selectedMapelClean, state.topik, state.jenjangKategori]);

  return (
    <Card animate className="p-5 sm:p-8 space-y-7">
      {/* HEADER LANGKAH 3 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-1 text-xs font-extrabold text-[#1E40AF]">
            {isGameBebas ? <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" /> : <BookOpenCheck className="w-3.5 h-3.5 text-[#2563EB]" />}
            Langkah 3 dari 5 · {isGameBebas ? 'Tema Permainan Kelas' : 'Mata Pelajaran & Tujuan'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mt-2.5">
            {isGameBebas ? 'Apa tema atau momen kegiatannya?' : 'Lengkapi Topik & Tujuan Pembelajaran'}
          </h2>
          <p className="text-sm text-[#475569] mt-1 max-w-2xl">
            {isGameBebas
              ? 'Masukkan tema acara atau pilih saran cepat agar nuansa permainan sesuai suasana kelas.'
              : 'Pilih mata pelajaran dan topik utama agar seluruh soal, aktivitas, serta konteks media lebih presisi.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
          <Badge tone="blue">{state.jenjangKategori}</Badge>
          {state.jenjang ? <Badge tone="slate">{state.jenjang}</Badge> : null}
        </div>
      </div>

      {isGameBebas ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 space-y-4">
            <InputField
              label="Tema / Judul Acara Permainan"
              requiredMark
              value={state.temaAcara}
              onChange={(e) => updateState({ temaAcara: e.target.value })}
              placeholder="Contoh: Ice Breaker Awal Pelajaran, Class Meeting, Lomba 17 Agustusan..."
              hint="Tema menentukan gaya pembawaan aturan permainan dan pertanyaan kelas."
            />
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/75 p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E40AF]">
              <Lightbulb className="w-4 h-4 text-[#D97706]" />
              Ide Tema Siap Pakai
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GAME_BEBAS_SUGGESTIONS.map((item) => {
                const active = state.temaAcara === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => updateState({ temaAcara: item })}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold text-left transition-all flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                        : 'bg-white text-[#1E293B] border-[#DCE6F3] hover:border-[#2563EB]'
                    }`}
                  >
                    <span className="truncate">{item}</span>
                    {active ? <Check className="w-3.5 h-3.5 shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* KOLOM KIRI: MATA PELAJARAN + INPUT TOPIK & TUJUAN */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
                  {isUniversity ? 'Bidang Ilmu / Rumpun Mata Kuliah' : 'Pilih Mata Pelajaran'}
                </div>
                {selectedMapelClean ? <Badge tone="orange">{selectedMapelClean}</Badge> : null}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {mapelList.map((mp) => {
                  const active = state.mapel === mp;
                  return (
                    <button
                      key={mp}
                      type="button"
                      onClick={() => updateState({ mapel: mp })}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-extrabold text-center transition-all ${
                        active
                          ? 'bg-[#2563EB] text-white border-transparent shadow-glow'
                          : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]/60 hover:bg-[#EFF6FF]'
                      }`}
                    >
                      {active ? <Check className="w-3.5 h-3.5 shrink-0" /> : null}
                      <span>{mp}</span>
                    </button>
                  );
                })}
              </div>

              {state.mapel === 'Lainnya' ? (
                <div className="pt-2">
                  <InputField
                    label={isUniversity ? 'Tulis Nama Mata Kuliah' : 'Tulis Nama Mata Pelajaran'}
                    requiredMark
                    value={state.mapelManual}
                    onChange={(e) => updateState({ mapelManual: e.target.value })}
                    placeholder={
                      isUniversity ? 'Contoh: Psikologi Perkembangan Anak' : 'Contoh: Bahasa Daerah / Koding & AI'
                    }
                  />
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
              <InputField
                label="Topik / Materi Pembelajaran"
                requiredMark
                value={state.topik}
                onChange={(e) => updateState({ topik: e.target.value })}
                placeholder="Contoh: Siklus Air, Pecahan Senilai, Ekosistem Sawah, Teks Eksplanasi..."
                hint="Isi dengan pokok bahasan utama yang ingin diajarkan atau pilih referensi di sebelah kanan."
              />

              <TextareaField
                label="Tujuan Pembelajaran"
                rows={4}
                value={state.tujuan}
                onChange={(e) => updateState({ tujuan: e.target.value })}
                placeholder="Contoh: Setelah mengikuti aktivitas ini, peserta didik mampu menjelaskan tahapan siklus air serta mengidentifikasi upaya menjaga ketersediaan air bersih."
                hint="Opsional tetapi sangat disarankan agar soal, aktivitas, dan asesmen tepat sasaran."
              />
            </div>
          </div>

          {/* KOLOM KANAN: PANEL REFERENSI KURIKULUM & SCHOLAR */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/75 p-5 space-y-4 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E40AF]">
                    <Lightbulb className="w-4 h-4 text-[#2563EB]" />
                    Referensi Materi ({state.mapel || 'Umum'})
                  </div>
                  <p className="text-[11px] text-[#475569] mt-0.5">
                    Klik salah satu topik di bawah untuk mengisi kolom Topik secara otomatis.
                  </p>
                </div>
                {refTopics.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setShowRefs((prev) => !prev)}
                    className="rounded-lg bg-white border border-[#BFDBFE] p-1.5 text-[#1D4ED8] hover:bg-[#DBEAFE]"
                    aria-label="Toggle daftar referensi"
                  >
                    {showRefs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                ) : null}
              </div>

              {refTopics.length > 0 && showRefs ? (
                <div className="max-h-64 overflow-y-auto flex flex-wrap gap-2 pr-1">
                  {refTopics.map((topic) => {
                    const active = state.topik === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => updateState({ topik: topic })}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold text-left transition-all ${
                          active
                            ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                            : 'bg-white text-[#1E293B] border-[#DCE6F3] hover:border-[#2563EB]'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              ) : refTopics.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#BFDBFE] bg-white/80 p-4 text-xs text-[#64748B]">
                  Ketik langsung topik khusus Anda pada kolom di sebelah kiri, atau jelajahi sumber referensi eksternal di bawah.
                </div>
              ) : null}

              <div className="pt-3 border-t border-[#BFDBFE] flex flex-wrap gap-2">
                <a
                  href="https://kurikulum.kemdikbud.go.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#BFDBFE] hover:border-[#2563EB] px-3 py-2 text-xs font-bold text-[#1D4ED8] transition-colors"
                >
                  <span>Kurikulum Merdeka</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={scholarSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#BFDBFE] hover:border-[#2563EB] px-3 py-2 text-xs font-bold text-[#1D4ED8] transition-colors"
                >
                  <span>Cari di Google Scholar</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOMBOL NAVIGASI BESAR */}
      <div className="pt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#E2E8F0]">
        <Button variant="light" size="lg" icon={ArrowLeft} onClick={onBack} className="min-h-[50px]">
          Kembali ke Jenjang
        </Button>
        <Button variant="primary" size="xl" onClick={onNext} className="sm:min-w-[260px]">
          Lanjut ke Pengaturan
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </Card>
  );
}
