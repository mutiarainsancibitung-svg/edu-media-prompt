import { Volume2, Accessibility, EyeOff, MessageCircle, Zap, Lightbulb, Heart, Puzzle, Sparkles } from 'lucide-react';
export { REFERENSI_MATERI_BY_JENJANG } from './referensiMateri';

export const JENJANG_LIST = {
  'PAUD/TK': { items: ['TK A', 'TK B'] },
  'SD/MI': { items: ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'] },
  'SMP/MTs': { items: ['Kelas 7', 'Kelas 8', 'Kelas 9'] },
  'SMA/MA': { items: ['Kelas 10', 'Kelas 11', 'Kelas 12'] },
  'SMK/MAK': { items: ['Kelas 10', 'Kelas 11', 'Kelas 12'] },
  'Perguruan Tinggi': {
    items: Array.from({ length: 14 }, (_, idx) => `Semester ${idx + 1}`),
  },
  SLB: { items: ['SDLB', 'SMPLB', 'SMALB'] },
};

export const PT_PROGRAMS = [
  'D1 / Diploma I',
  'D2 / Diploma II',
  'D3 / Diploma III',
  'D4 / Sarjana Terapan',
  'S1 / Sarjana',
  'S2 / Magister',
  'S3 / Doktor',
  'Profesi / Spesialis',
];

export const MAPEL_BY_JENJANG = {
  'PAUD/TK': ['Nilai Agama & Budi Pekerti', 'Jati Diri', 'Dasar Literasi, Matematika & STEAM', 'Lainnya'],
  'SD/MI': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'IPAS',
    'Seni Budaya',
    'PJOK',
    'Bahasa Inggris',
    'Muatan Lokal',
    'Lainnya',
  ],
  'SMP/MTs': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'IPA',
    'IPS',
    'Bahasa Inggris',
    'Informatika',
    'Seni Budaya',
    'PJOK',
    'Prakarya',
    'Lainnya',
  ],
  'SMA/MA': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'Fisika',
    'Kimia',
    'Biologi',
    'Ekonomi',
    'Geografi',
    'Sosiologi',
    'Sejarah',
    'Bahasa Inggris',
    'Informatika',
    'Seni Budaya',
    'PJOK',
    'Lainnya',
  ],
  'SMK/MAK': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'Bahasa Inggris',
    'Informatika',
    'Projek IPAS',
    'Seni Budaya',
    'PJOK',
    'Projek Kreatif & Kewirausahaan',
    'Mata Pelajaran Konsentrasi Keahlian',
    'Lainnya',
  ],
  'Perguruan Tinggi': [
    'Mata Kuliah Umum (MKU)',
    'Pendidikan',
    'Ekonomi & Bisnis',
    'Manajemen',
    'Hukum',
    'Kesehatan',
    'Teknik & Rekayasa',
    'Komputer & Informatika',
    'Sains & Matematika',
    'Pertanian & Peternakan',
    'Sosial & Humaniora',
    'Agama & Studi Keislaman',
    'Komunikasi',
    'Seni & Desain',
    'Lainnya',
  ],
  SLB: [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'IPAS',
    'Seni Budaya',
    'PJOK',
    'Program Kebutuhan Khusus',
    'Keterampilan Pilihan',
    'Lainnya',
  ],
};

export const RENTANG_USIA_LIST = [
  { id: 'Anak-anak (TK-SD)', label: 'Anak-anak (TK-SD)' },
  { id: 'Remaja (SMP-SMA)', label: 'Remaja (SMP-SMA)' },
  { id: 'Dewasa', label: 'Dewasa' },
  { id: 'Segala Usia', label: 'Segala Usia' },
];

export const SLB_DATA = [
  { id: 'Tunarungu', label: 'Tunarungu', desc: 'Hambatan Pendengaran', Icon: Volume2 },
  { id: 'Tunadaksa', label: 'Tunadaksa', desc: 'Fisik & Motorik', Icon: Accessibility },
  { id: 'Tunanetra', label: 'Tunanetra', desc: 'Penglihatan', Icon: EyeOff },
  { id: 'Tunawicara', label: 'Tunawicara', desc: 'Komunikasi', Icon: MessageCircle },
  { id: 'ADHD', label: 'ADHD', desc: 'Atensi & Hiperaktif', Icon: Zap },
  { id: 'Tunagrahita', label: 'Tunagrahita', desc: 'Intelektual', Icon: Lightbulb },
  { id: 'Tunalaras', label: 'Tunalaras', desc: 'Emosi & Perilaku', Icon: Heart },
  { id: 'ASD', label: 'ASD (Autisme)', desc: 'Spektrum Autisme', Icon: Puzzle },
  { id: 'Gifted & Talented', label: 'Gifted', desc: 'Cerdas Istimewa', Icon: Sparkles },
];

export const GAME_BEBAS_SUGGESTIONS = [
  'Lomba 17 Agustusan',
  'Ice Breaker Awal Pelajaran',
  'Class Meeting',
  'Perpisahan Sekolah',
  'MOS / Orientasi Siswa',
  'Jeda Istirahat',
];

export function getFaseByClass(kelasStr, jenjangKategori, programPerguruanTinggi) {
  if (jenjangKategori === 'Perguruan Tinggi') {
    return `Pendidikan Tinggi${programPerguruanTinggi ? `, ${programPerguruanTinggi}` : ''}`;
  }
  if (kelasStr === 'Kelas 1' || kelasStr === 'Kelas 2') return 'Fase A';
  if (kelasStr === 'Kelas 3' || kelasStr === 'Kelas 4') return 'Fase B';
  if (kelasStr === 'Kelas 5' || kelasStr === 'Kelas 6') return 'Fase C';
  if (kelasStr === 'Kelas 7' || kelasStr === 'Kelas 8' || kelasStr === 'Kelas 9') return 'Fase D';
  if (kelasStr === 'Kelas 10') return 'Fase E';
  if (kelasStr === 'Kelas 11' || kelasStr === 'Kelas 12') return 'Fase F';
  return 'Fase Kurikulum Merdeka';
}
