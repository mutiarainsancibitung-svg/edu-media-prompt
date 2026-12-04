import React from 'react';
import { Volume2, Award, CheckCircle2, Camera, ShieldCheck, Music, Mic, MonitorPlay, Presentation } from 'lucide-react';
import {
  AUDIO_GENRES,
  AUDIO_TYPES,
  CHATBOT_PERSONAS,
  DIFFICULTY_OPTIONS,
  IFP_FORMATS,
  INTERACTIVE_FORMATS,
  KAMERA_GAMES,
  LAB_TYPES,
  MISI_THEMES,
  ORIENTATION_OPTIONS,
  VIDEO_TYPES,
} from '../../../data/stage4Configs';
import { InputField, SelectField, TextareaField } from '../../ui/FormFields';
import NoticeBanner from '../../ui/NoticeBanner';
import { FeatureToggleRow, GroupedSelectField, StudioBahasaAudioPlayer, VisualStyleSelect } from './Stage4Helpers';

export default function Stage4MediaStudios({ state, updateState }) {
  switch (state.jenisMedia) {
    case 'Presentasi Interaktif':
      return (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-[#334155]">
              Format Output Presentasi <span className="text-rose-500">*</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {[
                {
                  value: 'Presentasi Interaktif HTML (Siap Layar Kelas)',
                  label: 'Web Interaktif',
                  description: 'Kode HTML/JS siap pakai di browser kelas.',
                  Icon: MonitorPlay,
                },
                {
                  value: 'Naskah & Kerangka Slide (Gamma / PowerPoint / Canva)',
                  label: 'Slide Statis (PPT / Canva / Gamma)',
                  description: 'Naskah slide terstruktur dan mudah dipindahkan.',
                  Icon: Presentation,
                },
                {
                  value: 'Paket Lengkap (Naskah Slide + Aktivitas Ice Breaking)',
                  label: 'Paket Lengkap + Aktivitas Kelas',
                  description: 'Slide, panduan presenter, dan aktivitas ice breaking.',
                  Icon: Award,
                },
              ].map(({ value, label, description, Icon }) => {
                const active = state.formatPresentasi === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateState({ formatPresentasi: value })}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/15'
                        : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/60 hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-[#2563EB] text-white' : 'bg-[#F1F5F9] text-[#64748B]'}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-[#0F172A]">{label}</span>
                      <span className="block text-xs text-[#64748B] mt-0.5">{description}</span>
                    </span>
                    {active ? <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E2E8F0]">
            <InputField
              label="Perkiraan Jumlah Slide"
              type="number"
              min={3}
              max={40}
              value={state.jumlahSlide}
              onChange={(e) => updateState({ jumlahSlide: e.target.value })}
              placeholder="12"
            />
            <VisualStyleSelect label="Gaya Visual Slide" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
          </div>
        </div>
      );

    case 'Bahan Bacaan & Literasi':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Jenis Bahan Bacaan"
            value={state.jenisBacaan}
            onChange={(e) => updateState({ jenisBacaan: e.target.value })}
          >
            <option value="Cerita Pendek (Fiksi)">Cerita Pendek (Fiksi)</option>
            <option value="Fabel / Dongeng Bermakna">Fabel / Dongeng Bermakna</option>
            <option value="Teks + Soal Pemahaman (AKM)">Teks + Soal Pemahaman (AKM)</option>
            <option value="Bacaan Berjenjang (3 Level Kompleksitas)">Bacaan Berjenjang (3 Level)</option>
            <option value="Teks Prosedur / Eksplanasi Ilmiah">Teks Prosedur / Eksplanasi</option>
            <option value="Dialog / Percakapan Edukatif">Dialog / Percakapan</option>
            <option value="Puisi / Pantun Pendidikan">Puisi / Pantun</option>
            <option value="Social Story (Cerita Sosial Supportif)">Social Story (Cerita Sosial)</option>
          </SelectField>
          <SelectField
            label="Panjang Teks Target"
            value={state.panjangTeks}
            onChange={(e) => updateState({ panjangTeks: e.target.value })}
          >
            <option value="Singkat (~150 kata)">Singkat (~150 kata)</option>
            <option value="Sedang (~300 kata)">Sedang (~300 kata)</option>
            <option value="Panjang (~600 kata)">Panjang (~600 kata)</option>
            <option value="Mendalam (~900+ kata)">Mendalam (~900+ kata)</option>
          </SelectField>
        </div>
      );

    case 'Media Cetak & Alat Peraga':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Jenis Media Cetak / Alat Peraga"
            value={state.jenisCetak}
            onChange={(e) => updateState({ jenisCetak: e.target.value })}
          >
            <option value="Kartu Flashcard Cetak">Kartu Flashcard Cetak (Depan–Belakang)</option>
            <option value="Papan Permainan Edukasi (Board Game Cetak)">Papan Permainan Edukasi (Board Game)</option>
            <option value="Kartu Domino / Kuartet Materi">Kartu Domino / Kuartet Materi</option>
            <option value="Bingo Pembelajaran Siap Cetak">Bingo Pembelajaran</option>
            <option value="Roda Putar / Dadu Eksplorasi Cetak">Roda Putar / Jaring-Jaring Dadu</option>
            <option value="Choice Board (Papan Pilihan Tugas)">Choice Board / Tic-Tac-Toe Tugas</option>
            <option value="Alat Peraga Manipulatif Lipat / Gunting">Alat Peraga Gunting &amp; Tempel</option>
          </SelectField>
          <SelectField
            label="Orientasi & Ukuran Cetak"
            value={state.orientasiCetak}
            onChange={(e) => updateState({ orientasiCetak: e.target.value })}
          >
            {ORIENTATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
          <VisualStyleSelect label="Gaya Visual Cetak" value={state.gayaCetak} onChange={(v) => updateState({ gayaCetak: v })} />
          <InputField
            label="Jumlah Kartu / Item (Opsional)"
            type="number"
            min={2}
            max={60}
            value={state.jumlahKartu}
            onChange={(e) => updateState({ jumlahKartu: e.target.value })}
            placeholder="cth: 8 atau 16"
          />
        </div>
      );

    case 'Media Visual':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            label="Jenis Media Visual"
            value={state.jenisVisual}
            onChange={(e) => updateState({ jenisVisual: e.target.value })}
          >
            <option value="Poster Edukatif">Poster Edukatif</option>
            <option value="Infografis Alur & Data">Infografis Alur &amp; Data</option>
            <option value="Komik Strip Pembelajaran">Komik Strip Pembelajaran</option>
            <option value="Peta Pikiran (Mind Map)">Peta Pikiran (Mind Map)</option>
            <option value="Diagram Proses & Label">Diagram Proses &amp; Label</option>
            <option value="Lembar Maskot / Karakter Kelas">Maskot / Karakter Edukasi</option>
            <option value="Big Book Ilustrasi Kelas">Big Book Ilustrasi Kelas</option>
          </SelectField>
          <SelectField
            label="Orientasi / Rasio"
            value={state.orientasiVisual}
            onChange={(e) => updateState({ orientasiVisual: e.target.value })}
          >
            {ORIENTATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
          <VisualStyleSelect label="Gaya Visual" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
        </div>
      );

    case 'Studio Bahasa':
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <SelectField
              label="Bahasa Target"
              value={state.bahasaTarget}
              onChange={(e) => updateState({ bahasaTarget: e.target.value })}
            >
              <option value="Bahasa Inggris">Bahasa Inggris</option>
              <option value="Bahasa Indonesia">Bahasa Indonesia</option>
              <option value="Bahasa Arab">Bahasa Arab</option>
              <option value="Bahasa Mandarin">Bahasa Mandarin</option>
              <option value="Bahasa Jepang">Bahasa Jepang</option>
              <option value="Bahasa Korea">Bahasa Korea</option>
            </SelectField>
            <SelectField
              label="Jenis Latihan"
              value={state.jenisLatihanBahasa}
              onChange={(e) => updateState({ jenisLatihanBahasa: e.target.value })}
            >
              <option value="Dialog Listening + Soal Pemahaman">Dialog Listening + Soal Pemahaman</option>
              <option value="Dictation (Dikte Kalimat & Koreksi)">Dictation (Dikte Kalimat)</option>
              <option value="Listening Quiz (Audio + Pilihan)">Listening Quiz</option>
              <option value="Speaking Role-Play (Kartu Peran)">Speaking Role-Play</option>
              <option value="Shadowing (Meniru Pengucapan)">Shadowing &amp; Intonasi</option>
              <option value="Pronunciation Drill (Latihan Pelafalan)">Pronunciation Drill</option>
              <option value="Podcast Percakapan Dua Pembicara">Podcast Bahasa Dua Pembicara</option>
            </SelectField>
            <SelectField
              label="Tingkat Kesulitan"
              value={state.tingkatKesulitanBahasa}
              onChange={(e) => updateState({ tingkatKesulitanBahasa: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
            <InputField
              label="Jumlah Soal / Skenario (Opsional)"
              value={state.bahasaJumlah}
              onChange={(e) => updateState({ bahasaJumlah: e.target.value })}
              placeholder="cth: 6 atau 10"
            />
            <VisualStyleSelect label="Gaya Visual Antarmuka" value={state.gayaBahasa} onChange={(v) => updateState({ gayaBahasa: v })} />
          </div>

          <StudioBahasaAudioPlayer bahasaTarget={state.bahasaTarget} />
        </div>
      );

    case 'MPI (Multimedia Pembelajaran)':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Pendekatan MPI"
              value={state.pendekatanMpi}
              onChange={(e) => updateState({ pendekatanMpi: e.target.value })}
            >
              <option value="Tutorial (Materi Bertahap)">Tutorial (Materi Bertahap)</option>
              <option value="Drill & Practice (Latihan Berulang)">Drill &amp; Practice</option>
              <option value="Simulasi Interaktif">Simulasi Interaktif</option>
              <option value="Educational Game (Gim Edukasi)">Educational Game</option>
              <option value="Paket Lengkap (Semua Tahap MPI)">Paket Lengkap MPI</option>
            </SelectField>
            <SelectField
              label="Tingkat Kesulitan"
              value={state.tingkatKesulitanMpi}
              onChange={(e) => updateState({ tingkatKesulitanMpi: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FeatureToggleRow
              icon={Volume2}
              title="Narasi Suara / Panduan Audio"
              description="Tambahkan kontrol audio narasi untuk tiap bagian materi."
              checked={state.mpiNarasi}
              onChange={(v) => updateState({ mpiNarasi: v })}
            />
            <FeatureToggleRow
              icon={Award}
              title="Gamifikasi & Rapor Evaluasi"
              description="Sediakan bintang, level kemajuan, dan rekap nilai evaluasi."
              checked={state.mpiGamifikasi}
              onChange={(v) => updateState({ mpiGamifikasi: v })}
            />
          </div>
        </div>
      );

    case 'NotebookLM Kit':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Output NotebookLM yang Dituju"
            value={state.outputNotebooklm}
            onChange={(e) => updateState({ outputNotebooklm: e.target.value })}
          >
            <option value="Paket Semua Fitur (Sumber + Semua Instruksi)">
              Paket Semua Fitur (Sumber + Semua Instruksi)
            </option>
            <option value="Audio Overview (Podcast AI 2 Host)">Audio Overview (Podcast Diskusi)</option>
            <option value="Video Overview & Ringkasan Visual">Video Overview</option>
            <option value="Study Guide & Kuis Uji Pemahaman">Study Guide, FAQ &amp; Kuis</option>
            <option value="Mind Map & Slide Decks">Mind Map &amp; Slide Decks</option>
          </SelectField>
          <SelectField
            label="Kedalaman Analisis Sumber"
            value={state.tingkatKesulitanNotebooklm}
            onChange={(e) => updateState({ tingkatKesulitanNotebooklm: e.target.value })}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
        </div>
      );

    case 'Tebak Lagu Materi':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Format Permainan Musik"
              value={state.tebakLaguFormat}
              onChange={(e) => updateState({ tebakLaguFormat: e.target.value })}
            >
              <option value="Cerdas Cermat Musikal (3 Babak Lengkap)">Cerdas Cermat Musikal (3 Babak Lengkap)</option>
              <option value="Tebak Judul & Konsep Lagu">Tebak Judul &amp; Konsep Lagu</option>
              <option value="Sambung Lirik Materi Pelajaran">Sambung Lirik Materi</option>
              <option value="Tebak Nada / Irama Misteri">Tebak Nada / Irama Misteri</option>
            </SelectField>
            <SelectField
              label="Mode Audio"
              value={state.tebakLaguAudioMode}
              onChange={(e) => updateState({ tebakLaguAudioMode: e.target.value })}
            >
              <option value="Web Audio API (Nada sintetis bawaan tanpa file eksternal)">
                Nada Sintetis Web Audio API (Offline/Mandiri)
              </option>
              <option value="Tanpa audio eksternal, gunakan petunjuk teks & pembacaan suara">
                Teks Lirik + Pembacaan Suara Browser
              </option>
            </SelectField>
            <SelectField
              label="Tingkat Kesulitan"
              value={state.tebakLaguDifficulty}
              onChange={(e) => updateState({ tebakLaguDifficulty: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
            <InputField
              label="Jumlah Putaran / Lagu (Opsional)"
              value={state.tebakLaguCount}
              onChange={(e) => updateState({ tebakLaguCount: e.target.value })}
              placeholder="cth: 8"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FeatureToggleRow
              icon={Music}
              title="Petunjuk Audio & Melodi"
              description="Sertakan tombol putar melodi atau pembacaan lirik."
              checked={state.tebakLaguNarration}
              onChange={(v) => updateState({ tebakLaguNarration: v })}
            />
            <FeatureToggleRow
              icon={Award}
              title="Papan Skor & Bintang Regu"
              description="Hitung poin tiap babak beserta rekap hasil regu."
              checked={state.tebakLaguGamification}
              onChange={(v) => updateState({ tebakLaguGamification: v })}
            />
          </div>
        </div>
      );

    case 'Talkshow Kelas':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField
              label="Format Acara Kelas"
              value={state.talkshowFormat}
              onChange={(e) => updateState({ talkshowFormat: e.target.value })}
            >
              <option value="Talkshow Kelas (Host & Narasumber)">Talkshow Kelas (Host &amp; Narasumber)</option>
              <option value="Debat Terbimbing (Pro vs Kontra)">Debat Terbimbing</option>
              <option value="Liputan Reporter Lapangan">Liputan Reporter Lapangan</option>
              <option value="Podcast Meja Bundar Siswa">Podcast Meja Bundar</option>
            </SelectField>
            <SelectField
              label="Tingkat Kedalaman Diskusi"
              value={state.talkshowDifficulty}
              onChange={(e) => updateState({ talkshowDifficulty: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
            <InputField
              label="Jumlah Kartu Peran / Pertanyaan"
              value={state.talkshowCount}
              onChange={(e) => updateState({ talkshowCount: e.target.value })}
              placeholder="cth: 6"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FeatureToggleRow
              icon={Mic}
              title="Cue Host & Pengarah Dialog"
              description="Tambahkan teks cue pembawa acara dan panduan suara."
              checked={state.talkshowNarration}
              onChange={(v) => updateState({ talkshowNarration: v })}
            />
            <FeatureToggleRow
              icon={Award}
              title="Timer Rundown & Rubrik Apresiasi"
              description="Dilengkapi penghitung waktu tampil & poin apresiasi kelompok."
              checked={state.talkshowGamification}
              onChange={(v) => updateState({ talkshowGamification: v })}
            />
          </div>
        </div>
      );

    case 'Lab Virtual':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GroupedSelectField
              label="Jenis & Alur Laboratorium Virtual"
              value={state.labType}
              groups={LAB_TYPES}
              onChange={(val) => updateState({ labType: val })}
            />
            <SelectField
              label="Tingkat Kesulitan"
              value={state.labDifficulty}
              onChange={(e) => updateState({ labDifficulty: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
            <VisualStyleSelect label="Gaya Visual Simulasi" value={state.labStyle} onChange={(v) => updateState({ labStyle: v })} />
            <InputField
              label="Jumlah Skenario Percobaan (Opsional)"
              value={state.labCount}
              onChange={(e) => updateState({ labCount: e.target.value })}
              placeholder="cth: 3"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FeatureToggleRow
              icon={Volume2}
              title="Narasi Instruksi Lab"
              description="Sertakan pembacaan langkah eksperimen melalui audio browser."
              checked={state.labNarration}
              onChange={(v) => updateState({ labNarration: v })}
            />
            <FeatureToggleRow
              icon={Award}
              title="Progres, Bintang & Rapor Ilmiah"
              description="Catat kemajuan praktikum selain laporan cetak siap print."
              checked={state.labGamification}
              onChange={(v) => updateState({ labGamification: v })}
            />
          </div>
          <TextareaField
            label="Variabel / Fokus Eksperimen Tambahan (Opsional)"
            rows={2}
            value={state.labNote}
            onChange={(e) => updateState({ labNote: e.target.value })}
            placeholder="cth: Pastikan grafik menampilkan suhu vs waktu secara langsung..."
          />
        </div>
      );

    case 'Misi Seru':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GroupedSelectField
              label="Tema Misi Petualangan"
              value={state.misiTheme}
              groups={MISI_THEMES}
              onChange={(val) => updateState({ misiTheme: val })}
            />
            <SelectField
              label="Tingkat Kesulitan"
              value={state.misiDifficulty}
              onChange={(e) => updateState({ misiDifficulty: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
            <VisualStyleSelect label="Gaya Visual Misi" value={state.misiStyle} onChange={(v) => updateState({ misiStyle: v })} />
            <InputField
              label="Jumlah Tantangan / Pos Misi"
              value={state.misiCount}
              onChange={(e) => updateState({ misiCount: e.target.value })}
              placeholder="cth: 8"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FeatureToggleRow
              icon={Volume2}
              title="Narasi Cerita & Instruksi Misi"
              description="Suara pemandu alur cerita tiap misi diselesaikan."
              checked={state.misiNarration}
              onChange={(v) => updateState({ misiNarration: v })}
            />
            <FeatureToggleRow
              icon={Award}
              title="Gamifikasi (Nyawa, Bintang & Lencana)"
              description="Progress bar misi dan sertifikat penyelesaian tugas."
              checked={state.misiGamification}
              onChange={(v) => updateState({ misiGamification: v })}
            />
          </div>
          <TextareaField
            label="Catatan Alur Misi (Opsional)"
            rows={2}
            value={state.misiNote}
            onChange={(e) => updateState({ misiNote: e.target.value })}
            placeholder="cth: Tiap jawaban benar membuka bagian jembatan yang rusak..."
          />
        </div>
      );

    case 'Kamera Aksi':
      return (
        <div className="space-y-4">
          <NoticeBanner type="info" title="Privasi Kamera Terjaga">
            Game Kamera Aksi memproses gerak secara lokal di browser (`getUserMedia`) tanpa merekam atau mengirim video ke server, dan selalu menyediakan mode alternatif keyboard/tombol sentuh.
          </NoticeBanner>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GroupedSelectField
              label="Jenis Permainan Kamera"
              value={state.cameraGame}
              groups={KAMERA_GAMES}
              onChange={(val) => updateState({ cameraGame: val })}
            />
            <SelectField
              label="Tingkat Kesulitan"
              value={state.cameraDifficulty}
              onChange={(e) => updateState({ cameraDifficulty: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
            <VisualStyleSelect label="Gaya Visual Layar" value={state.cameraStyle} onChange={(v) => updateState({ cameraStyle: v })} />
            <InputField
              label="Jumlah Ronde / Tantangan"
              value={state.cameraCount}
              onChange={(e) => updateState({ cameraCount: e.target.value })}
              placeholder="cth: 8"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FeatureToggleRow
              icon={Camera}
              title="Panduan Suara / Aba-Aba Gerak"
              description="Aba-aba suara otomatis seperti Lampu Hijau / Lampu Merah."
              checked={state.cameraNarration}
              onChange={(v) => updateState({ cameraNarration: v })}
            />
            <FeatureToggleRow
              icon={ShieldCheck}
              title="Skor, Bintang & Rapor Aktivitas"
              description="Rekam pencapaian gerak dan jawaban benar selama sesi."
              checked={state.cameraGamification}
              onChange={(v) => updateState({ cameraGamification: v })}
            />
          </div>
          <TextareaField
            label="Catatan Keamanan / Ruang Kelas (Opsional)"
            rows={2}
            value={state.cameraNote}
            onChange={(e) => updateState({ cameraNote: e.target.value })}
            placeholder="cth: Gerakan cukup menggunakan lambaian tangan kiri/kanan agar aman di kelas..."
          />
        </div>
      );

    case 'Media Interaktif':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GroupedSelectField
              label="Bentuk Interaksi Utama"
              value={state.jenisInteraktif}
              groups={INTERACTIVE_FORMATS}
              onChange={(val) => updateState({ jenisInteraktif: val })}
            />
            <VisualStyleSelect label="Gaya Visual Antarmuka" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <FeatureToggleRow
              icon={Volume2}
              title="Narasi Suara"
              description="Dukungan audio penjelasan / instruksi."
              checked={state.narasiSuaraInteraktif}
              onChange={(v) => updateState({ narasiSuaraInteraktif: v })}
            />
            <FeatureToggleRow
              icon={Award}
              title="Gamifikasi"
              description="Skor, poin bintang & level progres."
              checked={state.gamifikasiInteraktif}
              onChange={(v) => updateState({ gamifikasiInteraktif: v })}
            />
            <FeatureToggleRow
              icon={CheckCircle2}
              title="Umpan Balik Langsung"
              description="Penjelasan instan setelah siswa mencoba."
              checked={state.feedbackInteraktif}
              onChange={(v) => updateState({ feedbackInteraktif: v })}
            />
          </div>
        </div>
      );

    case 'Media untuk IFP':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GroupedSelectField
            label="Format Layar Sentuh Kelas (IFP)"
            value={state.formatIfp}
            groups={IFP_FORMATS}
            onChange={(val) => updateState({ formatIfp: val })}
            hint="Otomatis menggunakan tombol besar anti-hover & rasio 16:9 layar penuh."
          />
          <VisualStyleSelect label="Gaya Visual IFP" value={state.gayaIfp} onChange={(v) => updateState({ gayaIfp: v })} />
        </div>
      );

    case 'Media Video':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <GroupedSelectField
            label="Jenis Video Pembelajaran"
            value={state.jenisVideo}
            groups={VIDEO_TYPES}
            onChange={(val) => updateState({ jenisVideo: val })}
          />
          <SelectField
            label="Durasi Total Target"
            value={state.durasiVideo}
            onChange={(e) => updateState({ durasiVideo: e.target.value })}
          >
            <option value="30 detik">30 detik (Klip Singkat)</option>
            <option value="1 menit">1 menit</option>
            <option value="2 menit">2 menit</option>
            <option value="3 menit">3 menit</option>
            <option value="5 menit">5 menit (Lengkap)</option>
          </SelectField>
          <SelectField
            label="Orientasi / Rasio"
            value={state.orientasiVideo}
            onChange={(e) => updateState({ orientasiVideo: e.target.value })}
          >
            {ORIENTATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Pendekatan Produksi"
            value={state.pendekatanVideo}
            onChange={(e) => updateState({ pendekatanVideo: e.target.value })}
          >
            <option value="Storyline (Karakter Konsisten)">Storyline (Karakter Konsisten)</option>
            <option value="Scene-by-Scene Prompt Independen">Scene-by-Scene Prompt</option>
            <option value="Full Script & Shot List Produksi">Full Script &amp; Shot List</option>
            <option value="Avatar / Guru Virtual (Talking Head)">Avatar / Guru Virtual</option>
          </SelectField>
          <VisualStyleSelect label="Gaya Visual Video" value={state.gayaVideo} onChange={(v) => updateState({ gayaVideo: v })} />
        </div>
      );

    case 'Media Audio':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Jenis Media Audio"
            value={state.jenisAudio}
            onChange={(e) => updateState({ jenisAudio: e.target.value })}
          >
            {AUDIO_TYPES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Nuansa / Genre Musik & Suara"
            value={state.nuansaAudio}
            onChange={(e) => updateState({ nuansaAudio: e.target.value })}
          >
            {AUDIO_GENRES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
        </div>
      );

    case 'Chatbot / Personal AI':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GroupedSelectField
            label="Persona / Peran Chatbot"
            value={state.personaChatbot}
            groups={CHATBOT_PERSONAS}
            onChange={(val) => updateState({ personaChatbot: val })}
          />
          <InputField
            label="Nama Karakter / Tokoh AI (Opsional)"
            value={state.namaPersonaChatbot}
            onChange={(e) => updateState({ namaPersonaChatbot: e.target.value })}
            placeholder="cth: Kak Sains, Prof. Tari, atau Ki Hajar Dewantara"
          />
          <SelectField
            label="Gaya Percakapan"
            value={state.gayaPercakapanChatbot}
            onChange={(e) => updateState({ gayaPercakapanChatbot: e.target.value })}
          >
            <option value="Bertahap dengan contoh">Bertahap dengan contoh konkret</option>
            <option value="Metode Socratic (memancing siswa berpikir)">Socratic (memancing pertanyaan balik)</option>
            <option value="Ramah, santai, dan memotivasi">Ramah, santai &amp; memotivasi</option>
            <option value="Akademik & kritis (untuk SMA/Mahasiswa)">Akademik &amp; kritis</option>
          </SelectField>
          <VisualStyleSelect label="Gaya Antarmuka Chat" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
        </div>
      );

    default:
      return null;
  }
}
