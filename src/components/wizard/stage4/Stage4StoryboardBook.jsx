import React from 'react';
import { Clapperboard, BookMarked } from 'lucide-react';
import { STORYBOARD_EXTRAS, STORYBOOK_EXTRAS } from '../../../data/stage4Configs';
import { formatMIMDuration, getStoryboardTotalSeconds } from '../../../utils/promptBuilder';
import { InputField, SelectField, TextareaField } from '../../ui/FormFields';
import NoticeBanner from '../../ui/NoticeBanner';
import { MultiCheckGrid } from './Stage4Helpers';

export function Stage4Storyboard({ state, updateState }) {
  const totalSec = getStoryboardTotalSeconds(state) || 300;
  const minScenes = Math.max(1, Math.ceil(totalSec / 8));

  return (
    <div className="space-y-5">
      <NoticeBanner type="info" title="Aturan Durasi & Kontinuitas Scene">
        Total durasi <strong>{formatMIMDuration(totalSec)}</strong> ({totalSec} detik) otomatis dibagi minimal{' '}
        <strong>{minScenes} scene</strong> (maksimal 8 detik/scene) agar siap masuk ke AI video/gambar tanpa terpotong.
      </NoticeBanner>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SelectField
          label="Format Keluaran Storyboard"
          value={state.storyboardOutput}
          onChange={(e) => updateState({ storyboardOutput: e.target.value })}
        >
          <option value="Storyboard langsung dengan gambar">Storyboard langsung dengan gambar per scene</option>
          <option value="Prompt saja">Paket prompt saja (master + prompt tiap scene)</option>
        </SelectField>

        <SelectField
          label="Jenis Storyboard"
          value={state.storyboardType}
          onChange={(e) => updateState({ storyboardType: e.target.value })}
        >
          <option value="Storyboard video pembelajaran">Storyboard video pembelajaran</option>
          <option value="Storyboard animasi edukatif / dongeng">Storyboard animasi edukatif / dongeng</option>
          <option value="Storyboard video eksperimen / praktik">Storyboard video eksperimen / praktik</option>
          <option value="Storyboard motion graphic / explainer">Storyboard motion graphic / explainer</option>
        </SelectField>

        <SelectField
          label="Durasi Total Media"
          value={state.storyboardDuration}
          onChange={(e) => updateState({ storyboardDuration: e.target.value })}
        >
          <option value="60">1 menit (min. 8 scene)</option>
          <option value="180">3 menit (min. 23 scene)</option>
          <option value="300">5 menit (min. 38 scene)</option>
          <option value="420">7 menit (min. 53 scene)</option>
          <option value="custom">Atur durasi sendiri (menit &amp; detik)</option>
        </SelectField>

        <SelectField
          label="Pembagian Durasi Scene"
          value={state.storyboardTiming}
          onChange={(e) => updateState({ storyboardTiming: e.target.value })}
        >
          <option value="Sesuai aktivitas dan narasi">Sesuai aktivitas dan narasi</option>
          <option value="Konsisten 8 detik per scene">Konsisten maksimal 8 detik/scene</option>
          <option value="Ritme cepat (4–6 detik/scene)">Ritme cepat (4–6 detik/scene)</option>
        </SelectField>
      </div>

      {state.storyboardDuration === 'custom' ? (
        <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <InputField
            label="Menit (0–120)"
            type="number"
            min={0}
            max={120}
            value={state.storyboardMinutes}
            onChange={(e) => updateState({ storyboardMinutes: e.target.value })}
          />
          <InputField
            label="Detik (0–59)"
            type="number"
            min={0}
            max={59}
            value={state.storyboardSeconds}
            onChange={(e) => updateState({ storyboardSeconds: e.target.value })}
          />
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SelectField
          label="Gaya Visual"
          value={state.storyboardStyle}
          onChange={(e) => updateState({ storyboardStyle: e.target.value })}
        >
          <option value="Otomatis sesuai materi">Otomatis sesuai materi</option>
          <option value="Animasi 3D ramah anak ala Pixar">Animasi 3D ala Pixar</option>
          <option value="Ilustrasi 2D bersih modern">Ilustrasi 2D bersih modern</option>
          <option value="Gaya sketsa papan tulis (whiteboard)">Sketsa papan tulis (whiteboard)</option>
          <option value="Fotorealistik sinematik">Fotorealistik sinematik</option>
        </SelectField>

        <SelectField
          label="Rasio Aspek Gambar"
          value={state.storyboardAspect}
          onChange={(e) => updateState({ storyboardAspect: e.target.value })}
        >
          <option value="Lanskap 16:9">Lanskap 16:9 (YouTube/Proyektor)</option>
          <option value="Potret 9:16">Potret 9:16 (Reels/Shorts/TikTok)</option>
          <option value="Persegi 1:1">Persegi 1:1</option>
        </SelectField>

        <SelectField
          label="Arahan Kamera"
          value={state.storyboardCamera}
          onChange={(e) => updateState({ storyboardCamera: e.target.value })}
        >
          <option value="Otomatis sesuai adegan">Otomatis sesuai adegan</option>
          <option value="Beragam (Wide, Medium, Close-up dinamis)">Beragam (Wide–Close Up)</option>
          <option value="Fokus statis sejajar mata agar jelas">Statis sejajar mata (jelas)</option>
        </SelectField>
      </div>

      <div className="rounded-2xl border border-[#E2E8F0] p-4 space-y-4 bg-[#F8FAFC]">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A]">
          <Clapperboard className="w-4 h-4 text-[#2563EB]" />
          Kontinuitas Karakter &amp; Lokasi
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Pengaturan Karakter"
            value={state.storyboardCharacterMode}
            onChange={(e) => updateState({ storyboardCharacterMode: e.target.value })}
          >
            <option value="Otomatis sesuai cerita">Otomatis sesuai cerita</option>
            <option value="Karakter khusus dari guru">Karakter khusus dari guru</option>
          </SelectField>
          <InputField
            label="Lokasi / Latar Utama (Opsional)"
            value={state.storyboardLocation}
            onChange={(e) => updateState({ storyboardLocation: e.target.value })}
            placeholder="cth: Ruang kelas cerah & taman sains sekolah"
          />
        </div>
        <TextareaField
          label="Deskripsi Detail Karakter (Opsional)"
          rows={2}
          value={state.storyboardCharacterDetails}
          onChange={(e) => updateState({ storyboardCharacterDetails: e.target.value })}
          placeholder="cth: Dira (siswi SD berhijab biru, ceria, membawa kaca pembesar) dan Pak Budi (guru ramah berkacamata)."
        />
      </div>

      <MultiCheckGrid
        label="Elemen Produksi Tambahan per Scene"
        options={STORYBOARD_EXTRAS.map((x) => ({ value: x.value, label: x.value, desc: x.desc }))}
        selected={state.storyboardExtras}
        onChange={(next) => updateState({ storyboardExtras: next })}
        columns="sm:grid-cols-2"
      />
    </div>
  );
}

export function Stage4Storybook({ state, updateState }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SelectField
          label="Format Keluaran Buku"
          value={state.storybookOutput}
          onChange={(e) => updateState({ storybookOutput: e.target.value })}
        >
          <option value="Buku lengkap dengan ilustrasi">Buku lengkap dengan teks &amp; ilustrasi per halaman</option>
          <option value="Naskah dan prompt ilustrasi">Naskah cerita lengkap + prompt ilustrasi per halaman</option>
        </SelectField>

        <SelectField
          label="Jenis Buku Cerita"
          value={state.storybookType}
          onChange={(e) => updateState({ storybookType: e.target.value })}
        >
          <option value="Picture Book atau buku cerita bergambar">Picture Book (Cerita Bergambar)</option>
          <option value="Fabel / Dongeng Pendidikan">Fabel / Dongeng Pendidikan</option>
          <option value="Buku Cerita Sains / Nonfiksi Faktual">Buku Cerita Sains / Nonfiksi</option>
          <option value="Komik Strip / Novel Grafis Pendek">Komik / Novel Grafis Edukatif</option>
          <option value="Wordless Picture Book (Cerita Tanpa Teks)">Wordless Picture Book</option>
        </SelectField>

        <SelectField
          label="Jumlah Halaman Isi"
          value={state.storybookPages}
          onChange={(e) => updateState({ storybookPages: e.target.value })}
        >
          <option value="6">6 halaman (Ringkas)</option>
          <option value="8">8 halaman (Standar)</option>
          <option value="12">12 halaman (Lengkap)</option>
          <option value="16">16 halaman (Mendalam)</option>
          <option value="custom">Atur jumlah halaman sendiri</option>
        </SelectField>

        {state.storybookPages === 'custom' ? (
          <InputField
            label="Jumlah Halaman Kustom (1–100)"
            type="number"
            min={1}
            max={100}
            value={state.storybookCustomPages}
            onChange={(e) => updateState({ storybookCustomPages: e.target.value })}
          />
        ) : (
          <SelectField
            label="Ukuran & Orientasi Buku"
            value={state.storybookFormat}
            onChange={(e) => updateState({ storybookFormat: e.target.value })}
          >
            <option value="Potret A4">Potret A4 (Buku Bacaan Cetak)</option>
            <option value="Lanskap A4 (Big Book)">Lanskap A4 (Big Book Kelas)</option>
            <option value="Persegi 1:1">Persegi 1:1 (Buku Anak / Digital)</option>
          </SelectField>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SelectField
          label="Gaya Ilustrasi"
          value={state.storybookStyle}
          onChange={(e) => updateState({ storybookStyle: e.target.value })}
        >
          <option value="Otomatis sesuai materi">Otomatis sesuai materi</option>
          <option value="Ilustrasi buku cerita cat air lembut">Cat air lembut (watercolor)</option>
          <option value="Kartun 2D penuh warna ramah anak">Kartun 2D penuh warna</option>
          <option value="Animasi 3D ala Pixar">Animasi 3D ala Pixar</option>
          <option value="Nuansa Nusantara & kearifan lokal">Nuansa Nusantara</option>
        </SelectField>

        <SelectField
          label="Komposisi Halaman"
          value={state.storybookLayout}
          onChange={(e) => updateState({ storybookLayout: e.target.value })}
        >
          <option value="Ilustrasi besar dengan teks di bawah">Ilustrasi besar, teks di bawah</option>
          <option value="Ilustrasi dan teks berdampingan (spread)">Ilustrasi &amp; teks berdampingan</option>
          <option value="Fokus ilustrasi penuh dengan dialog singkat">Ilustrasi penuh + teks ringkas</option>
        </SelectField>

        <SelectField
          label="Kepadatan Teks per Halaman"
          value={state.storybookTextDensity}
          onChange={(e) => updateState({ storybookTextDensity: e.target.value })}
        >
          <option value="Ringkas (1–2 kalimat per halaman)">Ringkas (1–2 kalimat)</option>
          <option value="Sedang">Sedang (1 paragraf pendek)</option>
          <option value="Naratif kaya detail">Naratif kaya detail</option>
        </SelectField>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SelectField
          label="Gaya Penulisan"
          value={state.storybookWritingStyle}
          onChange={(e) => updateState({ storybookWritingStyle: e.target.value })}
        >
          <option value="Narasi dan dialog seimbang">Narasi &amp; dialog seimbang</option>
          <option value="Berirama / rima menyenangkan (PAUD-SD awal)">Berirama / rima ceria</option>
          <option value="Dialog tokoh interaktif">Dialog tokoh interaktif</option>
          <option value="Eksplanatif informatif">Eksplanatif informatif</option>
        </SelectField>

        <SelectField
          label="Pengaturan Karakter Utama"
          value={state.storybookCharacterMode}
          onChange={(e) => updateState({ storybookCharacterMode: e.target.value })}
        >
          <option value="Buat otomatis">Buat karakter otomatis sesuai cerita</option>
          <option value="Karakter khusus">Tentukan karakter sendiri</option>
        </SelectField>
      </div>

      {state.storybookCharacterMode === 'Karakter khusus' ? (
        <div className="rounded-2xl border border-[#CBDADF] bg-[#EDF3F4]/60 p-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
          <InputField
            label="Jumlah Karakter Utama"
            type="number"
            min={1}
            max={6}
            value={state.storybookCharacterCount}
            onChange={(e) => updateState({ storybookCharacterCount: e.target.value })}
          />
          <TextareaField
            label="Detail Karakter (Nama, Ciri Fisik, Sifat)"
            className="sm:col-span-3"
            rows={2}
            value={state.storybookCharacterDetails}
            onChange={(e) => updateState({ storybookCharacterDetails: e.target.value })}
            placeholder="cth: Bimo (anak laki-laki berkaos hijau suka bertanya) dan Kiko (kura-kura kecil berkacamata)."
          />
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <BookMarked className="w-4 h-4 text-[#0284C7] shrink-0" />
          <span>Lembar referensi karakter akan otomatis dibuat terlebih dahulu agar penampilan tokoh konsisten di tiap halaman.</span>
        </div>
      )}

      <MultiCheckGrid
        label="Komponen Buku Tambahan"
        options={STORYBOOK_EXTRAS.map((x) => ({ value: x.value, label: x.value, desc: x.desc }))}
        selected={state.storybookExtras}
        onChange={(next) => updateState({ storybookExtras: next })}
        columns="sm:grid-cols-2"
      />
    </div>
  );
}
