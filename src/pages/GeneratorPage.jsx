import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  History,
  KeyRound,
  LogOut,
  Share2,
  ShieldCheck,
  Key,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAISettings } from '../utils/geminiClient';
import { generateFinalPrompt } from '../utils/promptBuilder';
import BrandMark from '../components/ui/BrandMark';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EditorialFooter from '../components/ui/EditorialFooter';
import StepProgress from '../components/wizard/StepProgress';
import MediaBanner from '../components/wizard/MediaBanner';
import Step1Dashboard from '../components/wizard/Step1Dashboard';
import Step2Audience from '../components/wizard/Step2Audience';
import Step3SubjectTopic from '../components/wizard/Step3SubjectTopic';
import Step4Settings from '../components/wizard/Step4Settings';
import Step5ResultCanvas from '../components/wizard/Step5ResultCanvas';
import AISettingsModal from '../components/wizard/AISettingsModal';
import HistoryModal from '../components/wizard/HistoryModal';

const HISTORY_KEY = 'mutiarainsanmedia_prompt_history';
const FAVORITES_KEY = 'mim_dashboard_favorites_v1';
const RECENTS_KEY = 'mim_dashboard_recent_media_v1';
const WIZARD_DRAFT_KEY = 'edu_prompt_wizard_draft_v1';

const DEFAULT_WIZARD_STATE = {
  jenisMedia: '',
  jenjangKategori: 'SD/MI',
  jenjang: 'Kelas 4',
  programPerguruanTinggi: 'S1 / Sarjana',
  isSLB: false,
  kekhususanSLB: '',
  rentangUsia: 'Anak-anak (TK-SD)',
  mapel: 'IPAS',
  mapelManual: '',
  topik: '',
  tujuan: '',
  temaAcara: 'Ice Breaker Awal Pelajaran',
  targetAI: 'Gemini',
  catatan: '',
  gaya: 'Otomatis (AI Pilih yang Cocok)',
  gayaIfp: 'Otomatis (AI Pilih yang Cocok)',
  gayaVideo: 'Otomatis (AI Pilih yang Cocok)',
  formatPresentasi: 'Presentasi Interaktif HTML (Siap Layar Kelas)',
  jumlahSlide: '12',
  formatIfp: 'Kuis Sentuh Interaktif',
  sumberIdeKuis: 'Pilih Format Standar',
  ideKuis: '',
  ideKuisManual: '',
  jenisKuis: 'Kuis Cepat (pilihan ganda)',
  tingkatKesulitan: 'Sedang',
  jumlahSoalKuis: '8',
  kuisNarration: false,
  kuisGamification: true,
  gameEdukasiMode: 'topic',
  gameEdukasiMechanism: 'Cocokkan Pasangan',
  gameEdukasiDifficulty: 'Sedang',
  gameEdukasiReady: 'Tebak Kata',
  gameEdukasiNote: '',
  gameEdukasiStyle: 'Otomatis (AI Pilih yang Cocok)',
  gameEdukasiCount: '8',
  gameEdukasiNarration: false,
  gameEdukasiGamification: true,
  jenisGameBebas: 'Buzzer / Adu Cepat',
  tingkatKesulitanGameBebas: 'Sedang',
  jenisBabakCoc: 'Turnamen Lengkap 4 Babak',
  tingkatKesulitanCoc: 'Sedang',
  gameCocNarration: false,
  gameCocGamification: true,
  sumberIdeFamily100: 'Pilih dari Ide Siap Pakai',
  jumlahSoalFamily100: '10',
  detailCakupanFamily100: '',
  family100Tim1: 'TIM 1',
  family100Tim2: 'TIM 2',
  family100PoinList: '100, 80, 60, 40, 20',
  family100LogoUrl: 'https://static.wikia.nocookie.net/logopedia/images/2/24/New_Family_100.png/revision/latest?cb=20260105140911',
  family100OverlayDuration: '± 1,4 detik untuk benar, ± 1,1 detik untuk salah, ± 2 detik untuk salah ketiga',
  jenisBabakFamily100: 'Turnamen Lengkap (Face-Off → Head-to-Head)',
  tingkatKesulitanFamily100: 'Sedang',
  jenisBabakMillionaire: 'Sesi Lengkap Hot Seat (15 Soal Berjenjang + Lifeline)',
  tingkatKesulitanMillionaire: 'Sedang',
  millionaireCount: '15',
  millionaireNarration: false,
  millionaireGamification: true,
  stage4GameOptions: {},
  tebakLaguFormat: 'Cerdas Cermat Musikal (3 Babak Lengkap)',
  tebakLaguDifficulty: 'Sedang',
  tebakLaguAudioMode: 'Web Audio API (Nada sintetis bawaan tanpa file eksternal)',
  tebakLaguCount: '8',
  tebakLaguNarration: true,
  tebakLaguGamification: true,
  talkshowFormat: 'Talkshow Kelas (Host & Narasumber)',
  talkshowDifficulty: 'Sedang',
  talkshowCount: '6',
  talkshowNarration: true,
  talkshowGamification: true,
  jenisVisual: 'Poster Edukatif',
  orientasiVisual: 'Potret (vertikal)',
  jenisAudio: 'Lagu / Jingle Materi',
  nuansaAudio: 'Pop ceria',
  jenisVideo: 'Video Penjelasan Materi (Eksplainer)',
  durasiVideo: '1 menit',
  orientasiVideo: 'Lanskap (16:9)',
  pendekatanVideo: 'Storyline (Karakter Konsisten)',
  jenisInteraktif: 'Simulasi Konsep',
  narasiSuaraInteraktif: false,
  gamifikasiInteraktif: true,
  feedbackInteraktif: true,
  personaChatbot: 'Teman Belajar (Tutor Ramah)',
  namaPersonaChatbot: '',
  gayaPercakapanChatbot: 'Bertahap dengan contoh',
  jenisBacaan: 'Cerita Pendek (Fiksi)',
  panjangTeks: 'Sedang (~300 kata)',
  jenisCetak: 'Kartu Flashcard Cetak',
  orientasiCetak: 'Potret (vertikal)',
  gayaCetak: 'Otomatis (AI Pilih yang Cocok)',
  jumlahKartu: '8',
  bahasaTarget: 'Bahasa Inggris',
  jenisLatihanBahasa: 'Dialog Listening + Soal Pemahaman',
  tingkatKesulitanBahasa: 'Sedang',
  gayaBahasa: 'Otomatis (AI Pilih yang Cocok)',
  bahasaJumlah: '6',
  pendekatanMpi: 'Tutorial (Materi Bertahap)',
  tingkatKesulitanMpi: 'Sedang',
  mpiNarasi: false,
  mpiGamifikasi: true,
  outputNotebooklm: 'Paket Semua Fitur (Sumber + Semua Instruksi)',
  tingkatKesulitanNotebooklm: 'Sedang',
  storyboardOutput: 'Storyboard langsung dengan gambar',
  storyboardType: 'Storyboard video pembelajaran',
  storyboardDuration: '300',
  storyboardMinutes: '5',
  storyboardSeconds: '0',
  storyboardTiming: 'Sesuai aktivitas dan narasi',
  storyboardStyle: 'Otomatis sesuai materi',
  storyboardAspect: 'Lanskap 16:9',
  storyboardCamera: 'Otomatis sesuai adegan',
  storyboardCharacterMode: 'Otomatis sesuai cerita',
  storyboardCharacterDetails: '',
  storyboardLocation: '',
  storyboardExtras: ['Narasi suara', 'Narasi kegiatan', 'Sudut dan gerakan kamera', 'Konsistensi karakter'],
  storybookOutput: 'Buku lengkap dengan ilustrasi',
  storybookType: 'Picture Book atau buku cerita bergambar',
  storybookPages: '8',
  storybookCustomPages: '12',
  storybookStyle: 'Otomatis sesuai materi',
  storybookFormat: 'Potret A4',
  storybookLayout: 'Ilustrasi besar dengan teks di bawah',
  storybookCharacterMode: 'Buat otomatis',
  storybookCharacterCount: '2',
  storybookCharacterDetails: '',
  storybookWritingStyle: 'Narasi dan dialog seimbang',
  storybookTextDensity: 'Sedang',
  storybookExtras: ['Sampul depan', 'Profil karakter', 'Konsistensi karakter', 'Nomor halaman'],
  lkpdMode: 'Cetak',
  lkpdCurriculum: 'Kurikulum Merdeka',
  lkpdModel: 'Otomatis sesuai tujuan dan materi',
  lkpdActivity: 'Campuran sesuai tujuan pembelajaran',
  lkpdQuestionCount: '10',
  lkpdDifficulty: 'Bertingkat sesuai kemampuan peserta didik',
  lkpdDuration: '30–40 menit',
  lkpdDifferentiation: 'Otomatis sesuai kebutuhan dan jenjang',
  lkpdQuestionTypes: ['Pilihan ganda', 'Isian singkat', 'Uraian'],
  lkpdSections: [
    'Identitas LKPD dan peserta didik',
    'Tujuan pembelajaran dan indikator',
    'Petunjuk pengerjaan',
    'Langkah kegiatan sistematis',
    'Lembar aktivitas dan ruang jawaban',
    'Kesimpulan dan refleksi',
    'Rubrik dan pedoman penilaian',
    'Kunci jawaban terpisah untuk guru',
  ],
  lkpdPrintSize: 'A4',
  lkpdPrintOrientation: 'Potret',
  lkpdPrintColor: 'Hitam putih hemat tinta',
  lkpdPrintDensity: 'Normal',
  lkpdPrintIllustration: 'Ilustrasi seperlunya sesuai materi',
  lkpdSchool: '',
  lkpdTeacher: '',
  lkpdYear: '',
  lkpdDigitalFormat: 'HTML mandiri dengan CSS dan JavaScript tertanam',
  lkpdDigitalFeatures: [
    'Kolom jawaban yang dapat diisi',
    'Koreksi otomatis untuk jawaban objektif',
    'Umpan balik dan petunjuk setelah menjawab',
    'Skor dan progres pengerjaan',
    'Tombol reset dan ulangi aktivitas',
    'Cetak atau simpan ringkasan hasil',
  ],
  lkpdVisualStyle: 'Bersih, ramah siswa, dan mudah dibaca',
  labType: 'Ubah–Amati–Simpulkan (Eksplorasi Variabel)',
  labDifficulty: 'Sedang',
  labNote: '',
  labStyle: 'Otomatis (AI Pilih yang Cocok)',
  labCount: '3',
  labNarration: false,
  labGamification: true,
  misiTheme: 'Otomatis (AI Pilih Tema yang Cocok)',
  misiDifficulty: 'Sedang',
  misiNote: '',
  misiStyle: 'Otomatis (AI Pilih yang Cocok)',
  misiCount: '8',
  misiNarration: false,
  misiGamification: true,
  cameraGame: 'Lampu Merah Lampu Hijau',
  cameraDifficulty: 'Sedang',
  cameraNote: '',
  cameraStyle: 'Otomatis (AI Pilih yang Cocok)',
  cameraCount: '8',
  cameraNarration: true,
  cameraGamification: true,
};

function readStorageJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function GeneratorPage() {
  const { userAuth, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [wizardState, setWizardState] = useState(() => {
    try {
      const preselect = location.state?.preselectMedia;
      const saved = sessionStorage.getItem(WIZARD_DRAFT_KEY);
      const base = saved ? { ...DEFAULT_WIZARD_STATE, ...JSON.parse(saved) } : DEFAULT_WIZARD_STATE;
      return preselect ? { ...base, jenisMedia: preselect } : base;
    } catch {
      return DEFAULT_WIZARD_STATE;
    }
  });
  const [currentStep, setCurrentStep] = useState(() => (wizardState.jenisMedia ? 2 : 1));
  const [maxVisitedStep, setMaxVisitedStep] = useState(() => (wizardState.jenisMedia ? 2 : 1));
  const [favorites, setFavorites] = useState(() => readStorageJson(FAVORITES_KEY, []));
  const [recents, setRecents] = useState(() => readStorageJson(RECENTS_KEY, []));
  const [history, setHistory] = useState(() => readStorageJson(HISTORY_KEY, []));
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [hasAiKey, setHasAiKey] = useState(() => !!getAISettings().apiKey);

  useEffect(() => {
    if (!userAuth.loading && userAuth.user?.mustChangePassword) {
      navigate('/change-password', { replace: true });
    }
  }, [userAuth.loading, userAuth.user, navigate]);

  useEffect(() => {
    try {
      sessionStorage.setItem(WIZARD_DRAFT_KEY, JSON.stringify(wizardState));
    } catch {
      // ignore quota error
    }
  }, [wizardState]);

  const updateState = (patch) => {
    setWizardState((prev) => ({ ...prev, ...patch }));
  };

  const goToStep = (step) => {
    setCurrentStep(step);
    setMaxVisitedStep((prev) => Math.max(prev, step));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMedia = (mediaId) => {
    updateState({ jenisMedia: mediaId });
    setRecents((prev) => {
      const next = [mediaId, ...prev.filter((id) => id !== mediaId)].slice(0, 6);
      try {
        localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    goToStep(2);
  };

  const handleToggleFavorite = (mediaId) => {
    setFavorites((prev) => {
      const next = prev.includes(mediaId) ? prev.filter((id) => id !== mediaId) : [...prev, mediaId];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const buildAndRecordPrompt = (customState = wizardState, saveToHistory = true) => {
    try {
      const text = generateFinalPrompt(customState);
      setGeneratedPrompt(text);
      if (saveToHistory) {
        const entry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
          mediaType: customState.jenisMedia,
          mapel: customState.mapel === 'Lainnya' ? customState.mapelManual : customState.mapel,
          topik: customState.jenisMedia === 'Game Bebas' ? customState.temaAcara : customState.topik,
          targetAI: customState.targetAI,
          prompt: text,
        };
        setHistory((prev) => {
          const next = [entry, ...prev.filter((x) => x.prompt !== text)].slice(0, 20);
          try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyusun prompt.', 'error');
    }
  };

  const step5TriggerKey = useMemo(
    () => (currentStep === 5 ? JSON.stringify(wizardState) : ''),
    [currentStep, wizardState]
  );

  useEffect(() => {
    if (currentStep === 5 && wizardState.jenisMedia) {
      buildAndRecordPrompt(wizardState, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step5TriggerKey]);

  const handleLoadHistoryItem = (item) => {
    const nextState = {
      ...wizardState,
      jenisMedia: item.mediaType || wizardState.jenisMedia,
      targetAI: item.targetAI || wizardState.targetAI,
      topik: item.topik || wizardState.topik,
    };
    setWizardState(nextState);
    setGeneratedPrompt(item.prompt || '');
    setCurrentStep(5);
    setMaxVisitedStep(5);
    showToast('Prompt dari riwayat berhasil dimuat.');
  };

  const user = userAuth.user;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FD] bg-corporate-mesh">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToStep(1)}
            className="text-left focus:outline-none"
          >
            <BrandMark size="sm" />
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-extrabold">
            <Link to="/" className="text-[#475569] hover:text-[#2563EB] transition-colors">
              Beranda
            </Link>
            <button
              type="button"
              onClick={() => goToStep(1)}
              className={`transition-colors ${currentStep === 1 ? 'text-[#2563EB]' : 'text-[#475569] hover:text-[#2563EB]'}`}
            >
              Katalog Media
            </button>
            <button
              type="button"
              onClick={() => setHistoryModalOpen(true)}
              className="text-[#475569] hover:text-[#2563EB] transition-colors inline-flex items-center gap-1.5"
            >
              <span>Riwayat</span>
              {history.length > 0 ? <Badge tone="orange">{history.length}</Badge> : null}
            </button>
            <Link to="/referral" className="text-[#475569] hover:text-[#2563EB] transition-colors">
              Referral
            </Link>
            <Link to="/change-password" className="text-[#475569] hover:text-[#2563EB] transition-colors">
              Kata Sandi
            </Link>
            {user?.role === 'admin' ? (
              <Link to="/admin" className="text-[#0284C7] hover:text-[#0369A1] transition-colors">
                Panel Admin
              </Link>
            ) : null}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="xs"
              variant="light"
              icon={KeyRound}
              onClick={() => setAiModalOpen(true)}
            >
              <span>Gemini AI</span>
              <span
                className={`w-2 h-2 rounded-full ${hasAiKey ? 'bg-emerald-500' : 'bg-[#94A3B8]'}`}
                title={hasAiKey ? 'Gemini API Key aktif' : 'API Key belum diatur'}
              />
            </Button>

            <Button size="xs" variant="light" icon={History} onClick={() => setHistoryModalOpen(true)} className="lg:hidden">
              {history.length > 0 ? history.length : 'Riwayat'}
            </Button>

            <Link to="/referral" className="lg:hidden">
              <Button size="xs" variant="light" icon={Share2} aria-label="Referral" />
            </Link>

            <Link to="/change-password" className="lg:hidden">
              <Button size="xs" variant="light" icon={Key} aria-label="Kata Sandi" />
            </Link>

            {user?.role === 'admin' ? (
              <Link to="/admin" className="lg:hidden">
                <Button size="xs" variant="soft" icon={ShieldCheck} aria-label="Panel Admin" />
              </Link>
            ) : null}

            <div className="hidden md:flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 text-xs font-bold text-[#1E293B]">
              <span className="max-w-[130px] truncate">{user?.name || user?.email}</span>
            </div>

            {currentStep > 1 ? (
              <Button size="xs" variant="primary" icon={Plus} onClick={() => goToStep(1)}>
                Buat Baru
              </Button>
            ) : null}

            <Button
              size="xs"
              variant="danger"
              icon={LogOut}
              onClick={async () => {
                await logout('user');
                navigate('/', { replace: true });
              }}
            >
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
        <StepProgress
          currentStep={currentStep}
          maxVisitedStep={maxVisitedStep}
          onSelectStep={(step) => {
            if (step > 1 && !wizardState.jenisMedia) return;
            goToStep(step);
          }}
        />

        {currentStep > 1 ? (
          <MediaBanner
            selectedMedia={wizardState.jenisMedia}
            onChangeMedia={() => goToStep(1)}
          />
        ) : null}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {currentStep === 1 ? (
              <Step1Dashboard
                selectedMedia={wizardState.jenisMedia}
                favorites={favorites}
                recentIds={recents}
                onToggleFavorite={handleToggleFavorite}
                onSelectMedia={handleSelectMedia}
                onOpenAISettings={() => setAiModalOpen(true)}
              />
            ) : null}

            {currentStep === 2 ? (
              <Step2Audience
                state={wizardState}
                updateState={updateState}
                onBack={() => goToStep(1)}
                onNext={() => goToStep(3)}
              />
            ) : null}

            {currentStep === 3 ? (
              <Step3SubjectTopic
                state={wizardState}
                updateState={updateState}
                onBack={() => goToStep(2)}
                onNext={() => goToStep(4)}
              />
            ) : null}

            {currentStep === 4 ? (
              <Step4Settings
                state={wizardState}
                updateState={updateState}
                onBack={() => goToStep(3)}
                onNext={() => goToStep(5)}
                onOpenAISettings={() => setAiModalOpen(true)}
              />
            ) : null}

            {currentStep === 5 ? (
              <Step5ResultCanvas
                state={wizardState}
                updateState={updateState}
                promptText={generatedPrompt}
                onRegenerate={() => {
                  buildAndRecordPrompt(wizardState, true);
                  showToast('Prompt final diperbarui.');
                }}
                onBack={() => goToStep(4)}
                onOpenAISettings={() => setAiModalOpen(true)}
                showToast={showToast}
              />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </main>

      <EditorialFooter mode="user" />

      <AISettingsModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onSaved={(res) => {
          setHasAiKey(!!res.apiKey);
          showToast(res.apiKey ? 'Pengaturan Gemini AI disimpan.' : 'API Key Gemini dihapus.', 'info');
        }}
      />

      <HistoryModal
        open={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        history={history}
        onLoadItem={handleLoadHistoryItem}
        onCopyPrompt={async (text) => {
          try {
            await navigator.clipboard.writeText(text);
            showToast('Prompt dari riwayat disalin.');
          } catch {
            showToast('Gagal menyalin prompt.', 'error');
          }
        }}
        onDeleteItem={(id) => {
          setHistory((prev) => {
            const next = prev.filter((item) => item.id !== id);
            try {
              localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
        }}
        onClearAll={() => {
          setHistory([]);
          try {
            localStorage.removeItem(HISTORY_KEY);
          } catch {
            // ignore
          }
          showToast('Semua riwayat prompt dibersihkan.');
        }}
      />
    </div>
  );
}
