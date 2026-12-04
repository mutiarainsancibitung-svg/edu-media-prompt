import React from 'react';
import { Printer, MonitorSmartphone, ClipboardCheck, Layers } from 'lucide-react';
import {
  LKPD_DIGITAL_FEATURES,
  LKPD_QUESTION_TYPES,
  LKPD_SECTIONS,
} from '../../../data/stage4Configs';
import { InputField, SelectField } from '../../ui/FormFields';
import { MultiCheckGrid } from './Stage4Helpers';

const CURRICULUM_OPTIONS = [
  'Kurikulum Merdeka',
  'Deep Learning (Pembelajaran Mendalam)',
  'K13 / Tematik',
  'Kurikulum Pesantren / Madrasah',
  'Pendidikan Tinggi (OBE / RPS)',
  'Pendidikan Khusus (SLB Individual)',
];

const MODEL_OPTIONS = [
  'Otomatis sesuai tujuan dan materi',
  'Problem Based Learning (PBL)',
  'Project Based Learning (PjBL)',
  'Discovery / Inquiry Learning',
  'Kooperatif / Diskusi Kelompok',
  'Eksperimen / Praktikum Terbimbing',
];

const ACTIVITY_OPTIONS = [
  'Campuran sesuai tujuan pembelajaran',
  'Observasi & Eksplorasi Konsep',
  'Diskusi Kasus & Pemecahan Masalah',
  'Latihan Bertahap & Asesmen Mandiri',
  'Praktikum / Proyek Mini',
];

export default function Stage4LKPD({ state, updateState }) {
  const isDigital = state.lkpdMode === 'Digital + Interaktif';

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-[#0F172A]">Mode Utama LKPD</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              id: 'Cetak',
              title: 'LKPD Cetak (Print-Ready)',
              desc: 'Margin aman A4/F4, ruang tulis memadai, serta kunci jawaban & rubrik guru pada halaman terpisah.',
              Icon: Printer,
            },
            {
              id: 'Digital + Interaktif',
              title: 'LKPD Digital + Interaktif (HTML)',
              desc: 'Dapat diisi langsung di browser, koreksi otomatis soal objektif, skor/progres, dan cetak hasil.',
              Icon: MonitorSmartphone,
            },
          ].map((mode) => {
            const active = state.lkpdMode === mode.id;
            const Icon = mode.Icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => updateState({ lkpdMode: mode.id })}
                className={`rounded-2xl border p-4 text-left transition-all flex items-start gap-3 ${
                  active
                    ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20'
                    : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? 'bg-[#2563EB] text-white' : 'bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-[#0F172A]">{mode.title}</div>
                  <div className="text-xs text-[#475569] leading-relaxed mt-0.5">{mode.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Kurikulum / Acuan"
          value={state.lkpdCurriculum}
          onChange={(e) => updateState({ lkpdCurriculum: e.target.value })}
        >
          {CURRICULUM_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Model Pembelajaran"
          value={state.lkpdModel}
          onChange={(e) => updateState({ lkpdModel: e.target.value })}
        >
          {MODEL_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Bentuk Aktivitas Utama"
          value={state.lkpdActivity}
          onChange={(e) => updateState({ lkpdActivity: e.target.value })}
        >
          {ACTIVITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </SelectField>

        <InputField
          label="Jumlah Soal / Tugas Sasaran"
          type="number"
          min={1}
          max={100}
          value={state.lkpdQuestionCount}
          onChange={(e) => updateState({ lkpdQuestionCount: e.target.value })}
          placeholder="cth: 10"
        />

        <SelectField
          label="Tingkat Kesulitan"
          value={state.lkpdDifficulty}
          onChange={(e) => updateState({ lkpdDifficulty: e.target.value })}
        >
          <option value="Bertingkat sesuai kemampuan peserta didik">Bertingkat (LOTS → HOTS)</option>
          <option value="Dasar / Pemahaman Awal">Dasar / Pemahaman Awal</option>
          <option value="Menengah / Penerapan">Menengah / Penerapan</option>
          <option value="HOTS / Penalaran Kritis">HOTS / Penalaran Kritis</option>
        </SelectField>

        <SelectField
          label="Alokasi Waktu"
          value={state.lkpdDuration}
          onChange={(e) => updateState({ lkpdDuration: e.target.value })}
        >
          <option value="15–20 menit">15–20 menit (Singkat)</option>
          <option value="30–40 menit">30–40 menit (1 JP)</option>
          <option value="60–80 menit">60–80 menit (2 JP)</option>
          <option value="Tugas proyek / pekerjaan rumah">Tugas proyek / PR</option>
        </SelectField>
      </div>

      <SelectField
        label="Diferensiasi & Kebutuhan Belajar"
        value={state.lkpdDifferentiation}
        onChange={(e) => updateState({ lkpdDifferentiation: e.target.value })}
      >
        <option value="Otomatis sesuai kebutuhan dan jenjang">Otomatis sesuai kebutuhan dan jenjang</option>
        <option value="Berjenjang (Remedial, Reguler, Pengayaan)">Berjenjang (Remedial, Reguler, Pengayaan)</option>
        <option value="Visual & Konkret (ramah peserta didik dengan scaffolding)">
          Visual &amp; Konkret dengan Scaffolding Bertahap
        </option>
        <option value="Kolaboratif kelompok heterogen">Kolaboratif kelompok heterogen</option>
      </SelectField>

      <div className="rounded-2xl border border-[#E2E8F0] p-4 space-y-4 bg-[#F8FAFC]">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A]">
          <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
          Jenis Soal &amp; Struktur Komponen LKPD
        </div>

        <MultiCheckGrid
          label="Jenis Soal / Aktivitas (pilih satu atau lebih)"
          options={LKPD_QUESTION_TYPES}
          selected={state.lkpdQuestionTypes}
          onChange={(next) => updateState({ lkpdQuestionTypes: next })}
          columns="sm:grid-cols-3"
        />

        <MultiCheckGrid
          label="Bagian LKPD yang Disertakan"
          options={LKPD_SECTIONS}
          selected={state.lkpdSections}
          onChange={(next) => updateState({ lkpdSections: next })}
          columns="sm:grid-cols-2"
        />
      </div>

      {!isDigital ? (
        <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF]/80 p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#0369A1]">
            <Layers className="w-4 h-4 text-[#0284C7]" />
            Pengaturan Tata Letak Cetak &amp; Kop Identitas
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <SelectField
              label="Ukuran Kertas"
              value={state.lkpdPrintSize}
              onChange={(e) => updateState({ lkpdPrintSize: e.target.value })}
            >
              <option value="A4">A4 (Standar)</option>
              <option value="F4 / Folio">F4 / Folio</option>
              <option value="Letter">Letter</option>
            </SelectField>
            <SelectField
              label="Orientasi"
              value={state.lkpdPrintOrientation}
              onChange={(e) => updateState({ lkpdPrintOrientation: e.target.value })}
            >
              <option value="Potret">Potret (Tegak)</option>
              <option value="Lanskap">Lanskap (Mendatar)</option>
            </SelectField>
            <SelectField
              label="Mode Warna"
              value={state.lkpdPrintColor}
              onChange={(e) => updateState({ lkpdPrintColor: e.target.value })}
            >
              <option value="Hitam putih hemat tinta">Hitam putih hemat tinta</option>
              <option value="Berwarna penuh">Berwarna penuh</option>
              <option value="Aksen garis sederhana">Aksen garis sederhana</option>
            </SelectField>
            <SelectField
              label="Kepadatan Halaman"
              value={state.lkpdPrintDensity}
              onChange={(e) => updateState({ lkpdPrintDensity: e.target.value })}
            >
              <option value="Lega (banyak ruang tulis)">Lega (banyak ruang tulis)</option>
              <option value="Normal">Normal</option>
              <option value="Padat terstruktur">Padat terstruktur</option>
            </SelectField>
          </div>
          <SelectField
            label="Kebutuhan Ilustrasi Cetak"
            value={state.lkpdPrintIllustration}
            onChange={(e) => updateState({ lkpdPrintIllustration: e.target.value })}
          >
            <option value="Ilustrasi seperlunya sesuai materi">Ilustrasi seperlunya sesuai materi</option>
            <option value="Garis sketsa ramah fotokopi / mewarnai">Garis sketsa ramah fotokopi / mewarnai</option>
            <option value="Fokus teks, tabel, dan kotak jawaban tanpa gambar berat">Fokus teks, tabel, dan kotak jawaban</option>
          </SelectField>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <InputField
              label="Nama Sekolah / Lembaga (Opsional)"
              value={state.lkpdSchool}
              onChange={(e) => updateState({ lkpdSchool: e.target.value })}
              placeholder="cth: SDN 01 Nusantara"
            />
            <InputField
              label="Nama Guru / Penyusun (Opsional)"
              value={state.lkpdTeacher}
              onChange={(e) => updateState({ lkpdTeacher: e.target.value })}
              placeholder="cth: Ibu Ratna, S.Pd."
            />
            <InputField
              label="Tahun Ajaran (Opsional)"
              value={state.lkpdYear}
              onChange={(e) => updateState({ lkpdYear: e.target.value })}
              placeholder="cth: 2026/2027"
            />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/75 p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#1E40AF]">
            <MonitorSmartphone className="w-4 h-4 text-[#2563EB]" />
            Pengaturan LKPD Digital + Interaktif
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <SelectField
              label="Format Teknis"
              value={state.lkpdDigitalFormat}
              onChange={(e) => updateState({ lkpdDigitalFormat: e.target.value })}
            >
              <option value="HTML mandiri dengan CSS dan JavaScript tertanam">HTML Mandiri (Single File)</option>
              <option value="Halaman web interaktif terstruktur">Halaman Web Interaktif Terstruktur</option>
            </SelectField>
            <SelectField
              label="Gaya Antarmuka Digital"
              value={state.lkpdVisualStyle}
              onChange={(e) => updateState({ lkpdVisualStyle: e.target.value })}
            >
              <option value="Bersih, ramah siswa, dan mudah dibaca">Bersih, ramah siswa, dan mudah dibaca</option>
              <option value="Playful penuh ilustrasi untuk anak">Playful &amp; ceria untuk anak</option>
              <option value="Minimalis akademik untuk remaja/mahasiswa">Minimalis akademik (SMP–Kuliah)</option>
            </SelectField>
          </div>
          <MultiCheckGrid
            label="Fitur Interaktif yang Diaktifkan"
            options={LKPD_DIGITAL_FEATURES}
            selected={state.lkpdDigitalFeatures}
            onChange={(next) => updateState({ lkpdDigitalFeatures: next })}
            columns="sm:grid-cols-2"
          />
        </div>
      )}
    </div>
  );
}
