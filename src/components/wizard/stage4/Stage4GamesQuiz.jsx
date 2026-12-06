import React, { useState } from 'react';
import { Sparkles, Volume2, Award, Trophy, KeyRound, Gamepad2 } from 'lucide-react';
import {
  DIFFICULTY_OPTIONS,
  EXPERIENCE_GAME_MECHANISMS,
  GAME_BEBAS_TYPES,
  QUIZ_TYPES,
  READY_GAMES_GROUPS,
  STAGE4_TOURNAMENT_GAME_CONFIGS,
  STAGE4_TOURNAMENT_GAME_TYPES,
} from '../../../data/stage4Configs';
import { extractCompleteJsonStrings, getAISettings, requestGeminiText } from '../../../utils/geminiClient';
import { InputField, SelectField, TextareaField } from '../../ui/FormFields';
import Button from '../../ui/Button';
import NoticeBanner from '../../ui/NoticeBanner';
import { ChipSelectGroup, FeatureToggleRow, GroupedSelectField, VisualStyleSelect } from './Stage4Helpers';

export default function Stage4GamesQuiz({ state, updateState, onOpenAISettings }) {
  const [aiIdeas, setAiIdeas] = useState([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [ideaError, setIdeaError] = useState('');

  const handleGenerateQuizIdeas = async () => {
    const { apiKey } = getAISettings();
    if (!apiKey) {
      setIdeaError('Masukkan Gemini API Key terlebih dahulu melalui menu Pengaturan AI.');
      onOpenAISettings?.();
      return;
    }

    setLoadingIdeas(true);
    setIdeaError('');
    try {
      const mapel = state.mapel === 'Lainnya' ? state.mapelManual : state.mapel;
      const prompt = `Berikan 6 ide format kuis interaktif kelas yang kreatif dan relevan dengan topik "${
        state.topik || 'Materi Pelajaran'
      }", mata pelajaran "${mapel || 'Umum'}", jenjang "${state.jenjang || state.jenjangKategori}", dan tujuan pembelajaran "${
        state.tujuan || 'meningkatkan pemahaman siswa'
      }". Balas HANYA dalam array JSON berisi 6 string singkat nama ide kuis (masing-masing maksimal 8 kata). Contoh: ["Tebak Kata Berantai", "Detektif Fakta Salah"]`;

      const text = await requestGeminiText(
        {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        },
        { maxOutputTokens: 600, temperature: 0.7 }
      );
      const parsed = extractCompleteJsonStrings(text).slice(0, 6);
      if (parsed.length === 0) {
        throw new Error('AI tidak mengembalikan daftar ide yang terbaca.');
      }
      setAiIdeas(parsed);
      if (!state.ideKuis) {
        updateState({ ideKuis: parsed[0] });
      }
    } catch (err) {
      setIdeaError(err.message || 'Gagal meminta rekomendasi ide kuis ke Gemini.');
    } finally {
      setLoadingIdeas(false);
    }
  };

  if (state.jenisMedia === 'Kuis') {
    return (
      <div className="space-y-5">
        <ChipSelectGroup
          label="Sumber Format / Ide Kuis"
          value={state.sumberIdeKuis}
          options={['Pilih Format Standar', 'Pilih Ide Rekomendasi AI', 'Pilih ide lainnya (isi manual)']}
          onChange={(val) => updateState({ sumberIdeKuis: val })}
        />

        {state.sumberIdeKuis === 'Pilih Ide Rekomendasi AI' ? (
          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/65 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold text-[#1E40AF]">Ide Kuis Kreatif via Gemini AI</div>
                <div className="text-[11px] text-[#475569]">
                  Menghasilkan konsep kuis yang disesuaikan dengan topik &amp; tujuan pembelajaran Anda.
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button size="sm" variant="light" icon={KeyRound} onClick={onOpenAISettings}>
                  API Key
                </Button>
                <Button
                  size="md"
                  variant="primary"
                  icon={Sparkles}
                  loading={loadingIdeas}
                  loadingText="Menghasilkan Ide..."
                  onClick={handleGenerateQuizIdeas}
                >
                  Generate / Refresh Ide AI
                </Button>
              </div>
            </div>

            {ideaError ? <NoticeBanner type="error">{ideaError}</NoticeBanner> : null}

            {aiIdeas.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {aiIdeas.map((idea) => {
                  const active = state.ideKuis === idea;
                  return (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => updateState({ ideKuis: idea })}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                        active
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white text-[#1E293B] border-[#BFDBFE] hover:border-[#2563EB]'
                      }`}
                    >
                      {idea}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <InputField
              label="Ide Kuis AI Terpilih / Kustom"
              value={state.ideKuis}
              onChange={(e) => updateState({ ideKuis: e.target.value })}
              placeholder="Klik tombol Generate di atas atau tulis langsung konsep kuisnya..."
            />
          </div>
        ) : state.sumberIdeKuis === 'Pilih ide lainnya (isi manual)' ? (
          <InputField
            label="Tulis Format Kuis Pilihan Anda"
            requiredMark
            value={state.ideKuisManual}
            onChange={(e) => updateState({ ideKuisManual: e.target.value })}
            placeholder="Contoh: Kuis Survival Berantai antar Kelompok"
          />
        ) : (
          <GroupedSelectField
            label="Format Kuis Standar"
            value={state.jenisKuis}
            groups={QUIZ_TYPES}
            onChange={(val) => updateState({ jenisKuis: val })}
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="Jumlah Soal / Pasangan"
            type="number"
            min={1}
            max={100}
            value={state.jumlahSoalKuis}
            onChange={(e) => updateState({ jumlahSoalKuis: e.target.value })}
            placeholder="cth: 10 (kosongkan untuk default)"
          />
          <SelectField
            label="Tingkat Kesulitan"
            value={state.tingkatKesulitan}
            onChange={(e) => updateState({ tingkatKesulitan: e.target.value })}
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
            title="Narasi Suara / Pembacaan Soal"
            description="Sertakan kontrol putar/jeda pembacaan soal dengan Web Speech API."
            checked={state.kuisNarration}
            onChange={(v) => updateState({ kuisNarration: v })}
          />
          <FeatureToggleRow
            icon={Award}
            title="Gamifikasi (Skor, Bintang & Rapor)"
            description="Lengkapi kuis dengan progres level, lencana, dan rekap hasil akhir."
            checked={state.kuisGamification}
            onChange={(v) => updateState({ kuisGamification: v })}
          />
        </div>
      </div>
    );
  }

  if (state.jenisMedia === 'Game Edukasi') {
    const isReadyMode = state.gameEdukasiMode === 'ready';
    return (
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#0F172A]">Pendekatan Perancangan Game</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                id: 'topic',
                title: 'Pilih Mekanisme Permainan',
                desc: 'Pilih mekanik interaksi (drag & drop, labirin, ular tangga, XOX, arkade) lalu sesuaikan dengan materi.',
              },
              {
                id: 'ready',
                title: 'Pakai Tema Game Siap Main',
                desc: 'Gunakan preset game populer (Hitung Buah, Daur Hidup, Petualangan Pancasila, dll) sesuai topik Anda.',
              },
            ].map((mode) => {
              const active = state.gameEdukasiMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateState({ gameEdukasiMode: mode.id })}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    active ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20' : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/60'
                  }`}
                >
                  <div className="text-sm font-extrabold text-[#0F172A]">{mode.title}</div>
                  <div className="text-xs text-[#475569] mt-0.5 leading-relaxed">{mode.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {isReadyMode ? (
          <GroupedSelectField
            label="Pilih Preset Game Siap Main"
            value={state.gameEdukasiReady}
            groups={READY_GAMES_GROUPS}
            onChange={(val) => updateState({ gameEdukasiReady: val })}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <GroupedSelectField
              label="Mekanisme Game"
              value={state.gameEdukasiMechanism}
              groups={EXPERIENCE_GAME_MECHANISMS}
              onChange={(val) => updateState({ gameEdukasiMechanism: val })}
            />
            <SelectField
              label="Tingkat Kesulitan"
              value={state.gameEdukasiDifficulty}
              onChange={(e) => updateState({ gameEdukasiDifficulty: e.target.value })}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </SelectField>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <VisualStyleSelect
            label="Gaya Visual Game"
            value={state.gameEdukasiStyle}
            onChange={(val) => updateState({ gameEdukasiStyle: val })}
          />
          {!isReadyMode ? (
            <InputField
              label="Jumlah Soal / Level (Opsional)"
              value={state.gameEdukasiCount}
              onChange={(e) => updateState({ gameEdukasiCount: e.target.value })}
              placeholder="cth: 8 soal / 3 level"
            />
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FeatureToggleRow
            icon={Volume2}
            title="Narasi Suara / Petunjuk Audio"
            description="Sertakan kontrol suara petunjuk permainan yang bisa diputar atau dijeda."
            checked={state.gameEdukasiNarration}
            onChange={(v) => updateState({ gameEdukasiNarration: v })}
          />
          <FeatureToggleRow
            icon={Award}
            title="Gamifikasi (Skor, Bintang, Level)"
            description="Tambahkan sistem poin, bintang capaian, dan rapor hasil permainan."
            checked={state.gameEdukasiGamification}
            onChange={(v) => updateState({ gameEdukasiGamification: v })}
          />
        </div>

        <TextareaField
          label="Catatan Khusus Mekanik / Aturan Game (Opsional)"
          rows={2}
          value={state.gameEdukasiNote}
          onChange={(e) => updateState({ gameEdukasiNote: e.target.value })}
          placeholder="cth: Gunakan mode berpasangan untuk proyektor kelas atau timer 20 detik per soal..."
        />
      </div>
    );
  }

  if (state.jenisMedia === 'Game COC') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            label="Jenis Babak Turnamen COC"
            value={state.jenisBabakCoc}
            onChange={(e) => updateState({ jenisBabakCoc: e.target.value })}
          >
            <option value="Turnamen Lengkap 4 Babak">Turnamen Lengkap 4 Babak</option>
            <option value="Babak Penyisihan (Buzzer Rebutan)">Babak Penyisihan (Buzzer Rebutan)</option>
            <option value="Babak Estafet Tebak Kata">Babak Estafet Tebak Kata</option>
            <option value="Babak Stamina Akademik (Sistem Gugur)">Babak Stamina Akademik (Sistem Gugur)</option>
            <option value="Grand Final Penentu Juara">Grand Final Penentu Juara</option>
          </SelectField>
          <SelectField
            label="Tingkat Kesulitan"
            value={state.tingkatKesulitanCoc}
            onChange={(e) => updateState({ tingkatKesulitanCoc: e.target.value })}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
          <InputField
            label="Jumlah Soal per Babak (Opsional)"
            type="number"
            min={1}
            max={50}
            value={state.jumlahSoalKuis}
            onChange={(e) => updateState({ jumlahSoalKuis: e.target.value })}
            placeholder="cth: 5"
          />
        </div>

        <VisualStyleSelect label="Gaya Visual Panggung" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FeatureToggleRow
            icon={Volume2}
            title="Narasi / Efek Suara Moderator"
            description="Aktifkan suara pembacaan soal dan efek buzzer sintetis."
            checked={state.gameCocNarration}
            onChange={(v) => updateState({ gameCocNarration: v })}
          />
          <FeatureToggleRow
            icon={Trophy}
            title="Skor Tim, Progres & Rapor Pemenang"
            description="Sediakan rekap poin regu dan sertifikat pemenang di layar."
            checked={state.gameCocGamification}
            onChange={(v) => updateState({ gameCocGamification: v })}
          />
        </div>
      </div>
    );
  }

  if (state.jenisMedia === 'Family 100') {
    const isCustom = state.sumberIdeFamily100 === 'Buat Ide Sendiri';
    return (
      <div className="space-y-5">
        <ChipSelectGroup
          label="Mode Penyusunan Kuis Famili 100"
          value={state.sumberIdeFamily100}
          options={['Pilih dari Ide Siap Pakai', 'Buat Ide Sendiri']}
          onChange={(val) => updateState({ sumberIdeFamily100: val })}
        />

        {isCustom ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/75 px-3.5 py-2.5 text-xs text-[#1E40AF] leading-relaxed">
              <strong>Master Prompt Terstandar Lintas Engine AI:</strong> Menggunakan desain biru-emas presisi (`:root`), overlay ✔/✖ satu layar otomatis, musik &amp; efek suara Web Audio API ON/OFF, validasi kata kunci anti-negasi, dan konstanta <code className="font-mono font-bold">BANK</code> sehingga keluaran seragam di Claude, ChatGPT, Gemini, Canva Code, maupun Z.ai.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Jumlah Soal Survei"
                type="number"
                min={1}
                max={30}
                value={state.jumlahSoalFamily100}
                onChange={(e) => updateState({ jumlahSoalFamily100: e.target.value })}
                placeholder="cth: 10"
              />
              <InputField
                label="Nilai 5 Jawaban per Soal (Opsional)"
                value={state.family100PoinList ?? '100, 80, 60, 40, 20'}
                onChange={(e) => updateState({ family100PoinList: e.target.value })}
                placeholder="100, 80, 60, 40, 20"
              />
              <InputField
                label="Nama Tim 1 (Opsional)"
                value={state.family100Tim1 ?? 'TIM 1'}
                onChange={(e) => updateState({ family100Tim1: e.target.value })}
                placeholder="TIM 1"
              />
              <InputField
                label="Nama Tim 2 (Opsional)"
                value={state.family100Tim2 ?? 'TIM 2'}
                onChange={(e) => updateState({ family100Tim2: e.target.value })}
                placeholder="TIM 2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="URL Logo Family 100 (Opsional)"
                value={state.family100LogoUrl ?? 'https://static.wikia.nocookie.net/logopedia/images/2/24/New_Family_100.png/revision/latest?cb=20260105140911'}
                onChange={(e) => updateState({ family100LogoUrl: e.target.value })}
                placeholder="https://..."
                hint='Jika gagal dimuat, teks cadangan "FAMILY 100" tampil otomatis.'
              />
              <InputField
                label="Durasi Tanda ✔/✖ Satu Layar (Opsional)"
                value={state.family100OverlayDuration ?? '± 1,4 detik untuk benar, ± 1,1 detik untuk salah, ± 2 detik untuk salah ketiga'}
                onChange={(e) => updateState({ family100OverlayDuration: e.target.value })}
                placeholder="± 1,4 detik untuk benar, ± 1,1 detik untuk salah, ± 2 detik untuk salah ketiga"
              />
            </div>

            <TextareaField
              label="Sub-Materi Soal & Cakupan Bahasan"
              rows={4}
              value={state.detailCakupanFamily100}
              onChange={(e) => updateState({ detailCakupanFamily100: e.target.value })}
              placeholder="Tuliskan rincian sub-topik yang ingin masuk ke papan survei (satu topik per baris)..."
              hint="Isi secara manual sesuai materi inti yang ingin diujikan di kelas (opsional; jika kosong akan disesuaikan kurikulum)."
            />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="Format Babak Famili 100"
                value={state.jenisBabakFamily100}
                onChange={(e) => updateState({ jenisBabakFamily100: e.target.value })}
              >
                <option value="Turnamen Lengkap (Face-Off → Head-to-Head)">Turnamen Lengkap (Face-Off → Head-to-Head)</option>
                <option value="Babak Pemanasan (Single Point)">Babak Pemanasan (Single Point)</option>
                <option value="Babak Poin Ganda (Double Point)">Babak Poin Ganda (Double Point)</option>
                <option value="Babak Jackpot / Bonus Uang Poin">Babak Jackpot / Bonus Poin</option>
              </SelectField>
              <SelectField
                label="Tingkat Kesulitan"
                value={state.tingkatKesulitanFamily100}
                onChange={(e) => updateState({ tingkatKesulitanFamily100: e.target.value })}
              >
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </SelectField>
            </div>

            <VisualStyleSelect label="Tema Visual Panggung" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
          </>
        )}
      </div>
    );
  }

  if (state.jenisMedia === 'Who Wants to Be a Millionaire') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            label="Format Sesi Hot Seat"
            value={state.jenisBabakMillionaire}
            onChange={(e) => updateState({ jenisBabakMillionaire: e.target.value })}
          >
            <option value="Sesi Lengkap Hot Seat (15 Soal Berjenjang + Lifeline)">
              Sesi Lengkap Hot Seat (15 Soal + Lifeline)
            </option>
            <option value="Sesi Cepat Kelas (10 Soal Berjenjang + Safety Net)">
              Sesi Cepat Kelas (10 Soal + Safety Net)
            </option>
            <option value="Babak Fastest Finger First (Seleksi Peserta)">Babak Fastest Finger First</option>
          </SelectField>
          <SelectField
            label="Tingkat Kesulitan"
            value={state.tingkatKesulitanMillionaire}
            onChange={(e) => updateState({ tingkatKesulitanMillionaire: e.target.value })}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
          <InputField
            label="Jumlah Soal Berjenjang"
            type="number"
            min={5}
            max={20}
            value={state.millionaireCount}
            onChange={(e) => updateState({ millionaireCount: e.target.value })}
            placeholder="15"
          />
        </div>

        <VisualStyleSelect label="Gaya Visual Studio" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FeatureToggleRow
            icon={Volume2}
            title="Narasi Host & Audio Ketegangan"
            description="Pembacaan soal dengan Web Speech API serta efek kunci jawaban."
            checked={state.millionaireNarration}
            onChange={(v) => updateState({ millionaireNarration: v })}
          />
          <FeatureToggleRow
            icon={Trophy}
            title="Pohon Hadiah, Safety Net & Rapor"
            description="Tampilkan tangga poin pengaman serta rekap akhir peserta."
            checked={state.millionaireGamification}
            onChange={(v) => updateState({ millionaireGamification: v })}
          />
        </div>
      </div>
    );
  }

  if (state.jenisMedia === 'Game Bebas') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GroupedSelectField
            label="Jenis Aktivitas / Game Bebas"
            value={state.jenisGameBebas}
            groups={GAME_BEBAS_TYPES}
            onChange={(val) => updateState({ jenisGameBebas: val })}
          />
          <SelectField
            label="Tingkat Kesulitan / Tantangan"
            value={state.tingkatKesulitanGameBebas}
            onChange={(e) => updateState({ tingkatKesulitanGameBebas: e.target.value })}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>
        </div>
        <VisualStyleSelect label="Gaya Visual Antarmuka" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
      </div>
    );
  }

  if (STAGE4_TOURNAMENT_GAME_TYPES.includes(state.jenisMedia)) {
    const config = STAGE4_TOURNAMENT_GAME_CONFIGS[state.jenisMedia] || {};
    const saved = state.stage4GameOptions?.[state.jenisMedia] || {};
    const updateTournament = (patch) => {
      updateState({
        stage4GameOptions: {
          ...(state.stage4GameOptions || {}),
          [state.jenisMedia]: {
            round: saved.round || config.rounds?.[0] || '',
            difficulty: saved.difficulty || 'Sedang',
            count: saved.count ?? '',
            theme: saved.theme || config.themeOptions?.[0] || '',
            narration: !!saved.narration,
            gamification: !!saved.gamification,
            ...patch,
          },
        },
      });
    };

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectField
            label={config.roundLabel || 'Jenis Babak'}
            value={saved.round || config.rounds?.[0] || ''}
            onChange={(e) => updateTournament({ round: e.target.value })}
          >
            {(config.rounds || []).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Tingkat Kesulitan"
            value={saved.difficulty || 'Sedang'}
            onChange={(e) => updateTournament({ difficulty: e.target.value })}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </SelectField>

          <InputField
            label={config.countLabel || 'Jumlah Soal (Opsional)'}
            value={saved.count || ''}
            onChange={(e) => updateTournament({ count: e.target.value })}
            placeholder={config.countPlaceholder || 'cth: 12'}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {config.themeOptions ? (
            <SelectField
              label="Tema Kendaraan / Karakter Balap"
              value={saved.theme || config.themeOptions[0]}
              onChange={(e) => updateTournament({ theme: e.target.value })}
            >
              {config.themeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
          ) : null}

          <VisualStyleSelect label="Gaya Visual Panggung" value={state.gaya} onChange={(v) => updateState({ gaya: v })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FeatureToggleRow
            icon={Volume2}
            title="Narasi Suara / Audio Pembaca Soal"
            description="Tombol putar/jeda suara berbahasa Indonesia via Web Speech API."
            checked={!!saved.narration}
            onChange={(v) => updateTournament({ narration: v })}
          />
          <FeatureToggleRow
            icon={Gamepad2}
            title="Poin, Bintang, Level & Rapor"
            description="Sertakan progres capaian serta ringkasan hasil akhir peserta/tim."
            checked={!!saved.gamification}
            onChange={(v) => updateTournament({ gamification: v })}
          />
        </div>
      </div>
    );
  }

  return null;
}
