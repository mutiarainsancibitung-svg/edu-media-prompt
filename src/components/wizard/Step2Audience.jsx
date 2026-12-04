import React from 'react';
import { ArrowLeft, ArrowRight, GraduationCap, Accessibility, Users } from 'lucide-react';
import {
  JENJANG_LIST,
  PT_PROGRAMS,
  RENTANG_USIA_LIST,
  SLB_DATA,
  getFaseByClass,
} from '../../data/educationData';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const JENJANG_KEYS = Object.keys(JENJANG_LIST);

export default function Step2Audience({ state, updateState, onBack, onNext }) {
  const isGameBebas = state.jenisMedia === 'Game Bebas';
  const classes = JENJANG_LIST[state.jenjangKategori]?.items || [];
  const computedFase = getFaseByClass(state.jenjang, state.jenjangKategori, state.programPerguruanTinggi);

  const handleSelectKategori = (kat) => {
    const defaultClass = JENJANG_LIST[kat]?.items?.[0] || '';
    updateState({
      jenjangKategori: kat,
      jenjang: defaultClass,
      isSLB: kat === 'SLB',
      kekhususanSLB: kat === 'SLB' ? state.kekhususanSLB || SLB_DATA[0].id : '',
      mapel: '',
      mapelManual: '',
    });
  };

  return (
    <Card animate className="p-5 sm:p-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE4D8] pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBECE2] border border-[#F0CEB9] px-3 py-1 text-xs font-extrabold text-[#9A4716]">
            {isGameBebas ? <Users className="w-3.5 h-3.5 text-[#D96B27]" /> : <GraduationCap className="w-3.5 h-3.5 text-[#D96B27]" />}
            Langkah 2 dari 5 · {isGameBebas ? 'Rentang Usia Peserta' : 'Jenjang & Target Audiens'}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#221F1D] mt-2">
            {isGameBebas ? 'Siapa peserta permainan ini?' : 'Tentukan Jenjang & Kelas Sasaran'}
          </h2>
          <p className="text-sm text-[#6C6259] mt-0.5">
            {isGameBebas
              ? 'Pemilihan rentang usia menentukan bahasa, gaya tantangan, dan tingkat kerumitan aturan main.'
              : 'Menyesuaikan tingkat kognitif, kosakata, serta capaian fase Kurikulum Merdeka atau Pendidikan Tinggi.'}
          </p>
        </div>

        {!isGameBebas ? (
          <Badge tone="orange" className="self-start sm:self-center text-xs px-3 py-1.5">
            {computedFase}
          </Badge>
        ) : null}
      </div>

      {isGameBebas ? (
        <div className="space-y-3">
          <div className="text-xs font-bold text-[#4A423B]">Pilih Rentang Usia Peserta</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {RENTANG_USIA_LIST.map((item) => {
              const active = state.rentangUsia === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateState({ rentangUsia: item.id })}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'bg-[#FBECE2] border-[#D96B27] ring-2 ring-[#D96B27]/20 text-[#221F1D]'
                      : 'bg-white border-[#EAE0D5] hover:border-[#D96B27]/60 text-[#35302D]'
                  }`}
                >
                  <div className="text-sm font-extrabold">{item.label}</div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#4A423B]">Kategori Jenjang Pendidikan</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {JENJANG_KEYS.map((kat) => {
                const active = state.jenjangKategori === kat;
                return (
                  <button
                    key={kat}
                    type="button"
                    onClick={() => handleSelectKategori(kat)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-extrabold text-center transition-all ${
                      active
                        ? 'bg-[#D96B27] text-white border-transparent shadow-glow'
                        : 'bg-[#FAF6F0] hover:bg-[#FBECE2] text-[#35302D] border-[#EAE0D5]'
                    }`}
                  >
                    {kat}
                  </button>
                );
              })}
            </div>
          </div>

          {state.jenjangKategori === 'Perguruan Tinggi' ? (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#4A423B]">Program Studi / Jenjang Akademik</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PT_PROGRAMS.map((prog) => {
                  const active = state.programPerguruanTinggi === prog;
                  return (
                    <button
                      key={prog}
                      type="button"
                      onClick={() => updateState({ programPerguruanTinggi: prog })}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold text-left transition-all ${
                        active
                          ? 'bg-[#FBECE2] border-[#D96B27] text-[#9A4716] ring-2 ring-[#D96B27]/15'
                          : 'bg-white border-[#EAE0D5] hover:border-[#D96B27]/50 text-[#35302D]'
                      }`}
                    >
                      {prog}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#4A423B]">
              {state.jenjangKategori === 'Perguruan Tinggi' ? 'Pilih Semester' : 'Pilih Kelas / Tingkatan'}
            </div>
            <div className="flex flex-wrap gap-2">
              {classes.map((cls) => {
                const active = state.jenjang === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => updateState({ jenjang: cls })}
                    className={`rounded-xl border px-4 py-2 text-xs font-extrabold transition-all ${
                      active
                        ? 'bg-[#221F1D] text-white border-[#221F1D] shadow-xs'
                        : 'bg-white text-[#35302D] border-[#EAE0D5] hover:border-[#D96B27]/50 hover:bg-[#FAF6F0]'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE0D5] bg-[#FAF6F0] p-4 space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#4B8C84] text-white flex items-center justify-center shrink-0">
                  <Accessibility className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#221F1D]">
                    Pendekatan Pendidikan Khusus / Inklusi (SLB)
                  </div>
                  <div className="text-xs text-[#6C6259]">
                    Aktifkan bila materi ditujukan untuk peserta didik berkebutuhan khusus.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={!!state.isSLB}
                onChange={(e) =>
                  updateState({
                    isSLB: e.target.checked,
                    kekhususanSLB: e.target.checked ? state.kekhususanSLB || SLB_DATA[0].id : '',
                  })
                }
                className="w-5 h-5 rounded accent-[#D96B27] cursor-pointer"
              />
            </label>

            {state.isSLB ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                {SLB_DATA.map((item) => {
                  const Icon = item.Icon;
                  const active = state.kekhususanSLB === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateState({ kekhususanSLB: item.id })}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                        active
                          ? 'bg-white border-[#4B8C84] ring-2 ring-[#4B8C84]/20 text-[#221F1D]'
                          : 'bg-white/80 border-[#EAE0D5] hover:border-[#4B8C84] text-[#35302D]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#4B8C84] text-white' : 'bg-[#F4ECE1] text-[#6C6259]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{item.label}</div>
                        <div className="text-[11px] text-[#6C6259] truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      )}

      <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#EFE4D8]">
        <Button variant="light" icon={ArrowLeft} onClick={onBack}>
          Kembali ke Menu
        </Button>
        <Button variant="primary" size="lg" onClick={onNext}>
          Lanjut ke Materi
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
