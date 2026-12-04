import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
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
    <Card animate className="p-5 sm:p-7 space-y-6">
      <div className="border-b border-[#EFE4D8] pb-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBECE2] border border-[#F0CEB9] px-3 py-1 text-xs font-extrabold text-[#9A4716]">
          {isGameBebas ? <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" /> : <BookOpenCheck className="w-3.5 h-3.5 text-[#D96B27]" />}
          Langkah 3 dari 5 · {isGameBebas ? 'Tema Permainan Kelas' : 'Mata Pelajaran & Tujuan'}
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-[#221F1D] mt-2">
          {isGameBebas ? 'Apa tema atau momen kegiatannya?' : 'Lengkapi Topik & Tujuan Pembelajaran'}
        </h2>
        <p className="text-sm text-[#6C6259] mt-0.5">
          {isGameBebas
            ? 'Masukkan tema acara atau pilih saran cepat agar nuansa permainan sesuai suasana kelas.'
            : 'Semakin spesifik topik dan tujuan pembelajaran, semakin presisi prompt yang dihasilkan.'}
        </p>
      </div>

      {isGameBebas ? (
        <div className="space-y-5">
          <InputField
            label="Tema / Judul Acara"
            requiredMark
            value={state.temaAcara}
            onChange={(e) => updateState({ temaAcara: e.target.value })}
            placeholder="Contoh: Ice Breaker Awal Pelajaran, Class Meeting, Lomba 17 Agustusan..."
          />

          <div className="rounded-2xl border border-[#F0CEB9] bg-[#FBECE2]/55 p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#9A4716]">
              <Lightbulb className="w-4 h-4 text-[#DF9D23]" />
              Ide Tema Siap Pakai
            </div>
            <div className="flex flex-wrap gap-2">
              {GAME_BEBAS_SUGGESTIONS.map((item) => {
                const active = state.temaAcara === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => updateState({ temaAcara: item })}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#D96B27] text-white border-[#D96B27]'
                        : 'bg-white text-[#35302D] border-[#EAE0D5] hover:border-[#D96B27]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#4A423B]">
              {isUniversity ? 'Bidang Ilmu / Rumpun Mata Kuliah' : 'Pilih Mata Pelajaran'}
            </div>
            <div className="flex flex-wrap gap-2">
              {mapelList.map((mp) => {
                const active = state.mapel === mp;
                return (
                  <button
                    key={mp}
                    type="button"
                    onClick={() => updateState({ mapel: mp })}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-all ${
                      active
                        ? 'bg-[#D96B27] text-white border-transparent shadow-glow'
                        : 'bg-[#FAF6F0] text-[#35302D] border-[#EAE0D5] hover:border-[#D96B27]/60 hover:bg-[#FBECE2]'
                    }`}
                  >
                    {mp}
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

          <div className="space-y-3">
            <InputField
              label="Topik / Materi Pembelajaran"
              requiredMark
              value={state.topik}
              onChange={(e) => updateState({ topik: e.target.value })}
              placeholder="Contoh: Siklus Air, Pecahan Senilai, Ekosistem Sawah, Teks Eksplanasi..."
              hint="Isi dengan pokok bahasan utama yang ingin diajarkan."
            />

            {refTopics.length > 0 ? (
              <div className="rounded-2xl border border-[#F0D3BF] bg-[#FBECE2]/65 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRefs((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9A4716]"
                  >
                    <Lightbulb className="w-4 h-4 text-[#D96B27]" />
                    Referensi Materi Siap Pilih ({state.mapel})
                    {showRefs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
                    <a
                      href="https://kurikulum.kemdikbud.go.id/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#9A4716] hover:underline"
                    >
                      Kurikulum Merdeka
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={scholarSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#9A4716] hover:underline"
                    >
                      Google Scholar
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {showRefs ? (
                  <div className="flex flex-wrap gap-2">
                    {refTopics.map((topic) => {
                      const active = state.topik === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => updateState({ topik: topic })}
                          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold text-left transition-all ${
                            active
                              ? 'bg-[#D96B27] text-white border-[#D96B27]'
                              : 'bg-white text-[#35302D] border-[#EBD1BE] hover:border-[#D96B27]'
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <TextareaField
            label="Tujuan Pembelajaran"
            rows={3}
            value={state.tujuan}
            onChange={(e) => updateState({ tujuan: e.target.value })}
            placeholder="Contoh: Setelah mengikuti aktivitas ini, peserta didik mampu menjelaskan tahapan siklus air serta mengidentifikasi upaya menjaga ketersediaan air bersih."
            hint="Opsional tetapi sangat disarankan agar soal, aktivitas, dan asesmen tepat sasaran."
          />
        </div>
      )}

      <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#EFE4D8]">
        <Button variant="light" icon={ArrowLeft} onClick={onBack}>
          Kembali ke Jenjang
        </Button>
        <Button variant="primary" size="lg" onClick={onNext}>
          Lanjut ke Pengaturan
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
