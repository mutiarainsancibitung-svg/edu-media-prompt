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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 text-xs font-extrabold text-[#1E40AF]">
            {isGameBebas ? <Users className="w-3.5 h-3.5 text-[#2563EB]" /> : <GraduationCap className="w-3.5 h-3.5 text-[#2563EB]" />}
            Langkah 2 dari 5 · {isGameBebas ? 'Rentang Usia Peserta' : 'Jenjang & Target Audiens'}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] mt-2">
            {isGameBebas ? 'Siapa peserta permainan ini?' : 'Tentukan Jenjang & Kelas Sasaran'}
          </h2>
          <p className="text-sm text-[#475569] mt-0.5">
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
          <div className="text-xs font-bold text-[#0F172A]">Pilih Rentang Usia Peserta</div>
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
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20 text-[#0F172A]'
                      : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/60 text-[#1E293B]'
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
          <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
              <span className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs flex items-center justify-center">1</span>
              Pilih jenjang pendidikan
            </div>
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
                        ? 'bg-[#2563EB] text-white border-transparent shadow-glow'
                        : 'bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#1E293B] border-[#E2E8F0]'
                    }`}
                  >
                    {kat}
                  </button>
                );
              })}
            </div>
          </div>

          {state.jenjangKategori === 'Perguruan Tinggi' ? (
            <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-4 sm:p-5">
              <div>
                <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center">2</span>
                  Pilih jenjang program
                </div>
                <p className="text-xs text-amber-700 mt-1 ml-8">Pilih diploma, sarjana, magister, doktor, atau program profesi.</p>
              </div>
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
                          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1E40AF] ring-2 ring-[#2563EB]/15'
                          : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/50 text-[#1E293B]'
                      }`}
                    >
                      {prog}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-3 rounded-2xl border border-orange-200 bg-orange-50/65 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-orange-900">
              <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center">
                {state.jenjangKategori === 'Perguruan Tinggi' ? '3' : '2'}
              </span>
              {state.jenjangKategori === 'Perguruan Tinggi' ? 'Pilih semester' : 'Pilih kelas / tingkatan'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {classes.map((cls) => {
                const active = state.jenjang === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => updateState({ jenjang: cls })}
                    className={`rounded-xl border px-4 py-2.5 text-xs font-extrabold transition-all text-center ${
                      active
                        ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                        : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#2563EB]/50 hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                  <Accessibility className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#0F172A]">
                    Pendekatan Pendidikan Khusus / Inklusi (SLB)
                  </div>
                  <div className="text-xs text-[#475569]">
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
                className="w-5 h-5 rounded accent-[#2563EB] cursor-pointer"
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
                          ? 'bg-white border-[#0284C7] ring-2 ring-[#0284C7]/20 text-[#0F172A]'
                          : 'bg-white/80 border-[#E2E8F0] hover:border-[#0284C7] text-[#1E293B]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active ? 'bg-[#0284C7] text-white' : 'bg-[#F1F5F9] text-[#475569]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{item.label}</div>
                        <div className="text-[11px] text-[#475569] truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      )}

      <div className="pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#E2E8F0]">
        <Button variant="light" size="lg" icon={ArrowLeft} onClick={onBack}>
          Kembali ke Menu
        </Button>
        <Button variant="primary" size="xl" onClick={onNext}>
          Lanjut ke Materi
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </Card>
  );
}
