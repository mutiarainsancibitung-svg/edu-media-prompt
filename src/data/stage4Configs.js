export const DIFFICULTY_OPTIONS = ['Mudah', 'Sedang', 'Menantang', 'Campur (bertingkat)'];

export const ORIENTATION_OPTIONS = [
  'Potret (vertikal)',
  'Lanskap (16:9)',
  'Persegi (1:1)',
  'Story (9:16)',
];

export const STAGE4_TOURNAMENT_GAME_CONFIGS = {
  'Cerdas Cermat': {
    roundLabel: 'Jenis babak',
    countLabel: 'Jumlah soal (opsional)',
    countPlaceholder: 'cth: 12',
    rounds: [
      'Turnamen Lengkap (3 Babak Klasik)',
      'Babak Wajib (Paket Soal Regu)',
      'Babak Lemparan (Lempar ke Regu Lain)',
      'Babak Rebutan (Adu Cepat Bel)',
      'Babak Final Penentu Juara',
    ],
  },
  'Kuis Terbalik': {
    roundLabel: 'Jenis babak',
    countLabel: 'Jumlah kategori/soal (opsional)',
    countPlaceholder: 'cth: 12',
    rounds: [
      'Papan Lengkap (Semua Kategori & Babak)',
      'Babak Nilai Tunggal (Single Jeopardy)',
      'Babak Nilai Ganda (Double Jeopardy)',
      'Kotak Kejutan (Daily Double)',
      'Babak Final (Taruhan Akhir)',
    ],
  },
  'Sang Pengejar': {
    roundLabel: 'Jenis babak',
    countLabel: 'Jumlah soal (opsional)',
    countPlaceholder: 'cth: 12',
    rounds: [
      'Sesi Lengkap (Solo vs Seluruh Kelas)',
      'Babak Eliminasi Mob (Ronde Normal)',
      'Bantuan: Poll the Mob (Lihat Suara Terbanyak)',
      'Bantuan: Ask the Mob (Tanya 2 Perwakilan)',
      'Babak Push On (Solo Berjuang Sampai Akhir)',
    ],
  },
  '1 vs 100': {
    roundLabel: 'Jenis babak',
    countLabel: 'Jumlah soal (opsional)',
    countPlaceholder: 'cth: 12',
    rounds: [
      'Sesi Lengkap (Solo vs Seluruh Kelas)',
      'Babak Eliminasi Mob (Ronde Normal)',
      'Bantuan: Poll the Mob (Lihat Suara Terbanyak)',
      'Bantuan: Ask the Mob (Tanya 2 Perwakilan)',
      'Babak Push On (Solo Berjuang Sampai Akhir)',
    ],
  },
  'Deal or No Deal': {
    roundLabel: 'Jenis babak',
    countLabel: 'Jumlah soal/kotak (opsional)',
    countPlaceholder: 'cth: 12',
    rounds: [
      'Sesi Lengkap Buka Kotak',
      'Babak Buka Kotak (Eliminasi Bertahap)',
      'Tawaran Bankir (Deal atau No Deal)',
      'Babak Kotak Kembar (2 Kotak Terakhir)',
      'Ronde Kilat (Buka Banyak Kotak Sekaligus)',
    ],
  },
  'Edu Racing': {
    roundLabel: 'Jenis babak',
    countLabel: 'Jumlah soal/ronde (opsional)',
    countPlaceholder: 'cth: 12',
    rounds: [
      'Turnamen Lengkap (Kualifikasi → Grand Prix)',
      'Babak Kualifikasi (Time Trial Solo)',
      'Babak Race Utama (Semua Pembalap)',
      'Babak Power-Up (Boost & Nitro)',
      'Babak Final Grand Prix',
    ],
    themeOptions: [
      'Otomatis (AI Pilih yang Cocok)',
      'Mobil',
      'Motor',
      'Sepeda',
      'Perahu/Kapal',
      'Pesawat',
      'Kuda',
      'Roket (Luar Angkasa)',
      'Lari (Atletik, Tanpa Kendaraan)',
    ],
  },
  'XOX Edukasi': {
    roundLabel: 'Mode permainan',
    countLabel: 'Jumlah ronde/soal (opsional)',
    countPlaceholder: 'cth: 9',
    rounds: ['Klasik 3×3 (Menang 3 kotak segaris)', 'Best of 3 Ronde', 'Tantangan Berwaktu', 'Mode Tim Bergantian'],
  },
  'Game Papan Kelas': {
    roundLabel: 'Format papan',
    countLabel: 'Jumlah petak/soal (opsional)',
    countPlaceholder: 'cth: 30',
    rounds: [
      'Petualangan Lengkap dengan Checkpoint',
      'Jalur Cepat dan Jalur Tantangan',
      'Misi Berbasis Pos',
      'Mode Kooperatif Satu Kelas',
      'Mode Kompetitif Antartim',
      'Ludo Kilat (Papan Silang, 2 Bidak)',
    ],
  },
  'Arkade Kelas': {
    roundLabel: 'Mode arkade',
    countLabel: 'Jumlah level/tantangan (opsional)',
    countPlaceholder: 'cth: 5',
    rounds: [
      'Arkade Bertingkat',
      'Time Attack',
      'Boss Challenge Materi',
      'Koleksi Item dan Power-up',
      'Mode Bertahan (Survival)',
      'Terbang Lewati Gerbang (Ketuk untuk Terbang)',
    ],
  },
  'Kuis Seru Kelas': {
    roundLabel: 'Format kuis',
    countLabel: 'Jumlah soal (opsional)',
    countPlaceholder: 'cth: 15',
    rounds: [
      'Kuis Campuran',
      'Pilihan Ganda dengan Rebutan',
      'Benar/Salah Kilat',
      'Rapid Fire Berwaktu',
      'Tim vs Tim',
      'Siapa Berani? (Taruhan Poin)',
    ],
  },
};

export const STAGE4_TOURNAMENT_GAME_TYPES = Object.keys(STAGE4_TOURNAMENT_GAME_CONFIGS);

export const IFP_FORMATS = [
  {
    label: 'Kuis & Kompetisi',
    options: [
      'Kuis Sentuh Interaktif',
      'Kuis Berkelompok (Battle Kelas)',
      'Adu Cepat / Buzzer Reaksi',
      'Papan Skor / Leaderboard Kompetisi',
    ],
  },
  {
    label: 'Permainan Tradisional Digital',
    options: [
      'Tarik Tambang Digital (Battle 2 Tim)',
      'Balap Karung Digital (Race Beregu)',
      'Panjat Pinang Digital (Kemerdekaan)',
    ],
  },
  {
    label: 'Game & Permainan',
    options: [
      'Drag & Drop Sentuh (Menjodohkan/Kategori)',
      'Pencocokan Kartu Sentuh (Memory Game)',
      'Teka-teki Kata Sentuh (Word Search)',
    ],
  },
  {
    label: 'Alat Bantu Kelas',
    options: [
      'Roda Undian / Pemilih Acak Siswa',
      'Pembagi Kelompok Acak',
      'Timer & Pengatur Waktu Kelas',
    ],
  },
  {
    label: 'Kolaboratif & Diskusi',
    options: [
      'Papan Tulis Digital (Tulis & Gambar)',
      'Papan Anotasi Kolaboratif (Multi-Sentuh)',
      'Polling / Voting Langsung (Grafik Real-Time)',
      'Papan Word Cloud (Brainstorming Kata)',
      'Papan KWL / Diskusi Terstruktur',
    ],
  },
  {
    label: 'Eksplorasi & Visual',
    options: [
      'Peta Konsep Sentuh (Klik Buka Video/Gambar)',
      'Peta/Diagram Sentuh (Klik-Jelaskan)',
      'Galeri/Museum Virtual Sentuh',
      'Grafik/Bagan Data Interaktif',
    ],
  },
  {
    label: 'Presentasi & Media',
    options: [
      'Video Interaktif (Jeda + Kuis Tertanam)',
      'Simulasi Sentuh (Geser Variabel)',
      'Presentasi Layar Penuh Sentuh',
    ],
  },
];

export const QUIZ_TYPES = [
  {
    label: 'Pilihan & Respons',
    options: ['Kuis Cepat (pilihan ganda)', 'Benar / Salah', 'Pilihan Ganda Kompleks', 'Isian Singkat'],
  },
  { label: 'Uraian & Penalaran', options: ['Uraian (Esai)'] },
  { label: 'Susun & Kaitkan', options: ['Jodohkan', 'Urutkan'] },
  { label: 'Visual & Angka', options: ['Tebak Gambar', 'Tunjuk Titik', 'Isi Angka'] },
  {
    label: 'Kuis Seru Kelas',
    options: [
      'Siapa Berani? (Taruhan Poin)',
      'Kentang Panas (Bom Waktu Operan)',
      'Tebak Siapa Aku? (Petunjuk Bertahap)',
      'Kata Terlarang (Jelaskan Tanpa Menyebut)',
    ],
  },
];

export const EXPERIENCE_GAME_MECHANISMS = [
  {
    label: 'Cocok & Urai',
    options: [
      'Cocokkan Pasangan',
      'Kelompokkan (drag & drop)',
      'Teka-teki / Tebak Kata',
      'Susun Kata / Kalimat',
      'Lengkapi Kalimat',
      'Susun Paragraf',
      'Urutan Kartu',
    ],
  },
  {
    label: 'Cari & Jelajah',
    options: ['Cari Kata (word search)', 'Teka-teki Silang', 'Labirin Jawaban (Maze Chase)', 'Petualangan / Escape Room'],
  },
  {
    label: 'Progres & Papan',
    options: ['Ular Tangga materi', 'Balap Poin / Kumpul Koin', 'Pertahanan Menara'],
  },
  {
    label: 'Acak & Reveal',
    options: ['Roda Putar', 'Buka Kotak Misteri', 'Gambar Tersamar (Progressive Reveal)'],
  },
  {
    label: 'Cepat & Refleks',
    options: ['Benar/Salah Kilat', 'Whack-a-Mole Edukasi'],
  },
  {
    label: 'XOX Edukasi',
    options: [
      'XOX Klasik (2 Regu, 3x3)',
      'XOX Rebutan (Adu Cepat Klaim Kotak)',
      'XOX Beregu Besar (Grid 4x4/5x5)',
      'XOX Berlapis (Ultimate Tic-Tac-Toe)',
      'XOX Kilat (Waktu Terbatas)',
      'XOX Sabotase (Hapus Kotak Lawan)',
    ],
  },
  {
    label: 'Game Papan Kelas',
    options: [
      'Ludo Kilat (Papan Silang, 2 Bidak)',
      'Ular Tangga Edukasi (Jawab Soal untuk Maju)',
      'Congklak Soal (Biji & Lumbung)',
      'Papan Klaim Wilayah (Kotak Soal & Kartu Kejutan)',
    ],
  },
  {
    label: 'Arkade Kelas',
    options: [
      'Terbang Lewati Gerbang (Ketuk untuk Terbang)',
      'Lari Empat Jalur (Geser ke Jawaban)',
      'Petualang Blok Soal (Lompat & Pukul Blok)',
      'Lintasan Rintangan (Lompat ke Pos Jawaban)',
      'Parkir Pintar (Setir ke Petak Jawaban)',
      'Ular Pintar (Makan Jawaban Benar)',
      'Tebas Jawaban (Geser untuk Menebas)',
      'Armada Antariksa (Tembak Jawaban Benar)',
    ],
  },
];

export const READY_GAMES_GROUPS = [
  {
    label: 'Agama Islam',
    options: ['Ayo Mengaji!', 'Kisah Nabi Interaktif', 'Tangkap Kata Islami', 'Susun Kata Islami', 'Urutkan Langkah Wudhu'],
  },
  {
    label: 'Bahasa & Literasi',
    options: [
      'Tebak Kata',
      'Cari Kata Rahasia',
      'Tangkap Huruf',
      'Sambung Kata',
      'Tangkap Kata Berima',
      'Urutkan Cerita',
      'Cerita Bergambar',
      'Urutkan Alur Cerita',
    ],
  },
  {
    label: 'Numerasi & Matematika',
    options: ['Hitung Buah', 'Tebak Angka Ajaib', 'Susun Angka', 'Puzzle Angka', 'Ayo Berhitung Mundur', 'Tangkap Bilangan Ganjil'],
  },
  { label: 'Bentuk, Warna & Logika', options: ['Cari Bentuk', 'Warnai Pelangi', 'Detektif Bentuk', 'Bola Warna'] },
  {
    label: 'IPAS & Lingkungan',
    options: [
      'Daur Hidup Kupu-Kupu',
      'Detektif Rantai Makanan',
      'Penjelajah Tata Surya',
      'Misi Hemat Energi',
      'Laboratorium Cuaca',
      'Penyelamat Ekosistem',
      'Petualangan Organ Tubuh',
      'Jelajah Sumber Energi',
      'Klasifikasi Makhluk Hidup',
      'Eksplorasi Wujud Zat',
    ],
  },
  {
    label: 'Sosial, Sejarah & Budaya',
    options: [
      'Jejak Pahlawan',
      'Peta Nusantara',
      'Pasar Tradisional',
      'Petualangan Pancasila',
      'Detektif Sejarah',
      'Jelajah Rumah Adat',
      'Misi Gotong Royong',
      'Museum Budaya',
    ],
  },
  {
    label: 'Bahasa Inggris',
    options: [
      'Hello Adventure',
      'Word Hunter',
      'Daily Routine Race',
      'Animal Match',
      'Food Vocabulary Quest',
      'Grammar Detective',
      'Spell It Right',
      'English Treasure Hunt',
    ],
  },
  {
    label: 'Seni & Kreativitas',
    options: ['Studio Warna', 'Orkestra Mini', 'Pola Batik', 'Galeri Seni', 'Desain Poster', 'Panggung Tari'],
  },
  {
    label: 'Keterampilan & Kehidupan',
    options: [
      'Misi Keselamatan Jalan',
      'Dokter Kecil',
      'Kebiasaan Sehat',
      'Dapur Sehat',
      'Pengelola Uang',
      'Penjaga Lingkungan Sekolah',
    ],
  },
  {
    label: 'Teknologi & Logika',
    options: ['Robot Pemilah', 'Kode Rahasia', 'Debugging Robot', 'Rakit Mesin Sederhana', 'Algoritma Petualang', 'Sirkuit Cerdas'],
  },
  {
    label: 'Kolaborasi & Emosi',
    options: ['Tim Penolong', 'Jembatan Persahabatan', 'Tebak Emosi', 'Giliran Adil', 'Misi Kerja Sama', 'Peta Perasaan', 'Tantangan Empati'],
  },
];

export const GAME_BEBAS_TYPES = [
  { label: 'Kompetisi & Adu Cepat', options: ['Buzzer / Adu Cepat', 'Cepat Tepat (Quiz Bowl Beregu)', 'Trivia Battle Royale (Sistem Gugur)'] },
  { label: 'Random & Keberuntungan', options: ['Roda Hadiah / Tantangan', 'Kartu Tantangan', 'Truth or Dare Digital (Jujur atau Tantangan)'] },
  {
    label: 'Fisik & Gerak',
    options: [
      'Kursi Musik Digital',
      'Simon Says (Ikuti Perintah)',
      'Tantangan Gerak / Freeze Dance',
      'Tarik Tambang Digital',
      'Panjat Pinang Digital',
      'Balap Karung Digital',
    ],
  },
  {
    label: 'Tebak-Tebakan Seru',
    options: [
      'Tebak Gambar (Pictionary Style)',
      'Charades / Pantomim Digital',
      'Tebak Lagu / Lagu Beruntun',
      'Family Feud (Survei Jawaban Terbanyak)',
    ],
  },
  { label: 'Ice Breaker & Kenalan', options: ['Human Bingo', 'Would You Rather (Pilih Mana)', 'Bingo Digital'] },
  {
    label: 'Kreatif & Eksplorasi',
    options: ['Photo/Video Challenge', 'Scavenger Hunt (Cari Harta Karun)', 'Cocokkan Pasangan', 'Petualangan / Escape Room'],
  },
];

export const AUDIO_TYPES = [
  'Lagu / Jingle Materi',
  'Podcast Edukasi',
  'Drama Suara / Audio Drama',
  'Puisi / Musikalisasi Puisi',
  'Dongeng / Cerita Bersuara',
  'Sound Effect / Backsound Suara',
  'Pelafalan / Diksi / Bahasa',
];

export const AUDIO_GENRES = [
  'Pop ceria',
  'Lagu anak-anak',
  'Akustik lembut',
  'Rap / hip-hop edukatif',
  'Dangdut',
  'Mars / semangat',
  'Lagu daerah / etnik',
  'Ceria & ramah',
  'Tenang & naratif',
  'Akustik hangat',
  'Hip Hop / Enerjik',
  'Klasik & Relaksasi',
  'Cinematic / Epik',
  'Lo-Fi / Santai',
];

export const VIDEO_TYPES = [
  {
    label: 'Penjelasan Materi',
    options: [
      'Video Penjelasan Materi (Eksplainer)',
      'Papan Tulis Animasi (Gambar Tangan Menjelaskan)',
      'Video Eksperimen / Simulasi Sains',
    ],
  },
  {
    label: 'Cerita & Tokoh',
    options: ['Video Animasi Cerita / Dongeng', 'Video Profil Tokoh (Sejarah/Pahlawan)', 'Guru Virtual (Avatar Bicara di Kelas)'],
  },
  {
    label: 'Motivasi & Pembuka Kelas',
    options: [
      'Video Motivasi / Penyemangat Kelas',
      'Trailer Pembuka Pelajaran (Bikin Penasaran)',
      'Video Kampanye / Ajakan (mis. Hemat Air, Anti-Bullying)',
    ],
  },
  {
    label: 'Tutorial & Dokumenter',
    options: ['Video Tutorial Langkah-demi-Langkah', 'Video Dokumenter Mini', 'Klip Video Bebas (AI Bebas Berkreasi)'],
  },
];

export const INTERACTIVE_FORMATS = [
  { label: 'Eksplorasi dan Simulasi', options: ['Simulasi Konsep', 'Laboratorium Virtual Mini', 'Peta Interaktif dengan Hotspot'] },
  { label: 'Susun dan Latih Ingatan', options: ['Papan Klasifikasi Drag and Drop', 'Flashcard Digital', 'Aktivitas Mencocokkan Pasangan'] },
  { label: 'Jelajah Materi', options: ['Timeline Interaktif', 'Peta Pikiran Interaktif', 'Infografis Klik dan Ungkap'] },
  { label: 'Cerita dan Audio', options: ['Cerita dengan Pilihan Bercabang', 'Teks dan Audio Tersinkron'] },
];

export const CHATBOT_PERSONAS = [
  { label: 'Pendamping belajar', options: ['Teman Belajar (Tutor Ramah)', 'Tutor Socratic', 'Pelatih Pemecahan Masalah'] },
  { label: 'Diskusi dan eksplorasi', options: ['Pemandu Diskusi Kritis', 'Narasumber Ahli / Profesi', 'Tokoh Sejarah / Interaktif'] },
  { label: 'Cerita dan simulasi', options: ['Karakter Cerita', 'Simulasi Peran (Roleplay)'] },
];

export const STORYBOARD_EXTRAS = [
  { value: 'Narasi suara', desc: 'Naskah yang dibacakan narator.' },
  { value: 'Dialog karakter', desc: 'Percakapan antar tokoh.' },
  { value: 'Narasi kegiatan', desc: 'Aksi yang terjadi dan aktivitas karakter.' },
  { value: 'Teks pada layar', desc: 'Judul, label, atau informasi penting.' },
  { value: 'Sudut dan gerakan kamera', desc: 'Jenis shot, gerakan, dan komposisi.' },
  { value: 'Efek suara dan musik', desc: 'Suasana audio dan efek yang diperlukan.' },
  { value: 'Transisi antarscene', desc: 'Cut, fade, dissolve, atau transisi lain.' },
  { value: 'Konsistensi karakter', desc: 'Menjaga wajah, pakaian, dan atribut.' },
  { value: 'Prompt gambar per scene', desc: 'Prompt visual terpisah untuk setiap adegan.' },
  { value: 'Petunjuk animasi', desc: 'Gerak karakter, benda, dan lingkungan.' },
  { value: 'Subtitle', desc: 'Teks narasi atau dialog.' },
];

export const STORYBOOK_EXTRAS = [
  { value: 'Sampul depan', desc: 'Judul dan ilustrasi sampul.' },
  { value: 'Sampul belakang', desc: 'Sinopsis atau informasi buku.' },
  { value: 'Halaman judul', desc: 'Judul dan informasi penulis.' },
  { value: 'Profil karakter', desc: 'Referensi visual dan deskripsi tokoh.' },
  { value: 'Glosarium', desc: 'Kosakata penting dan artinya.' },
  { value: 'Pertanyaan pemahaman', desc: 'Pertanyaan berdasarkan isi cerita.' },
  { value: 'Aktivitas setelah membaca', desc: 'Tugas atau aktivitas lanjutan.' },
  { value: 'Pesan atau refleksi', desc: 'Gagasan utama atau nilai cerita.' },
  { value: 'Konsistensi karakter', desc: 'Ciri tokoh tetap pada semua halaman.' },
  { value: 'Nomor halaman', desc: 'Penomoran halaman isi.' },
  { value: 'Prompt ilustrasi per halaman', desc: 'Prompt terpisah untuk setiap halaman.' },
  { value: 'Daftar referensi', desc: 'Untuk buku nonfiksi atau berbasis materi faktual.' },
];

export const LKPD_QUESTION_TYPES = [
  { value: 'Pilihan ganda', label: 'Pilihan ganda' },
  { value: 'Isian singkat', label: 'Isian singkat' },
  { value: 'Uraian', label: 'Uraian' },
  { value: 'Benar/salah', label: 'Benar/salah' },
  { value: 'Menjodohkan', label: 'Menjodohkan' },
  { value: 'Analisis gambar/data', label: 'Analisis gambar/data' },
  { value: 'Praktik atau eksperimen', label: 'Praktik/eksperimen' },
  { value: 'Refleksi diri', label: 'Refleksi diri' },
  { value: 'Proyek atau produk', label: 'Proyek/produk' },
];

export const LKPD_SECTIONS = [
  { value: 'Identitas LKPD dan peserta didik', label: 'Identitas LKPD dan peserta didik' },
  { value: 'Tujuan pembelajaran dan indikator', label: 'Tujuan pembelajaran dan indikator' },
  { value: 'Petunjuk pengerjaan', label: 'Petunjuk pengerjaan' },
  { value: 'Materi singkat atau pengingat konsep', label: 'Materi singkat/pengingat konsep' },
  { value: 'Alat dan bahan', label: 'Alat dan bahan (jika relevan)' },
  { value: 'Langkah kegiatan sistematis', label: 'Langkah kegiatan sistematis' },
  { value: 'Lembar aktivitas dan ruang jawaban', label: 'Aktivitas dan ruang jawaban' },
  { value: 'Kesimpulan dan refleksi', label: 'Kesimpulan dan refleksi' },
  { value: 'Rubrik dan pedoman penilaian', label: 'Rubrik dan pedoman penilaian' },
  { value: 'Kunci jawaban terpisah untuk guru', label: 'Kunci jawaban terpisah untuk guru' },
  { value: 'Referensi materi yang dapat diverifikasi', label: 'Referensi materi yang dapat diverifikasi' },
];

export const LKPD_DIGITAL_FEATURES = [
  { value: 'Kolom jawaban yang dapat diisi', label: 'Kolom jawaban yang dapat diisi' },
  { value: 'Koreksi otomatis untuk jawaban objektif', label: 'Koreksi otomatis untuk jawaban objektif' },
  { value: 'Umpan balik dan petunjuk setelah menjawab', label: 'Umpan balik dan petunjuk' },
  { value: 'Skor dan progres pengerjaan', label: 'Skor dan progres pengerjaan' },
  { value: 'Tombol reset dan ulangi aktivitas', label: 'Tombol reset dan ulangi' },
  { value: 'Cetak atau simpan ringkasan hasil', label: 'Cetak/simpan ringkasan hasil' },
  { value: 'Navigasi per bagian dan indikator penyelesaian', label: 'Navigasi per bagian dan indikator selesai' },
  { value: 'Mode aksesibel dan penggunaan keyboard', label: 'Aksesibilitas keyboard dan fokus' },
];

export const LAB_TYPES = [
  {
    label: 'Alur Percobaan',
    options: [
      'Ubah–Amati–Simpulkan (Eksplorasi Variabel)',
      'Uji Hipotesis (Prediksi Dulu, Buktikan Kemudian)',
      'Bandingkan 2 Kondisi (Kontrol vs Perlakuan)',
      'Debugging Eksperimen (Cari Kesalahan Prosedur)',
    ],
  },
  {
    label: 'Per Bidang Sains',
    options: [
      'Lab Fisika & Alam (Gaya, Listrik, Cahaya, Cuaca)',
      'Lab Kimia & Zat (Larutan, Asam-Basa, Wujud Zat)',
      'Lab Biologi & Lingkungan (Tumbuhan, Ekosistem, Tubuh)',
      'Lab Statistika & Peluang (Dadu, Koin, Data)',
    ],
  },
];

export const MISI_THEMES = [
  { label: 'Rekomendasi', options: ['Otomatis (AI Pilih Tema yang Cocok)'] },
  {
    label: '⭐ Cocok untuk mapelmu',
    options: [
      'Menara Penyelamat',
      'Selamatkan Hewan di Hutan',
      'Bersihkan Laut dari Sampah',
      'Bangun Jembatan',
      'Membangun Kota Mini',
      'Pemadam Kebakaran',
      'Berkemah di Hutan',
      'Menyeberangi Sungai Penuh Buaya',
      'Kebun Ajaib',
      'Panjat Pinang',
    ],
  },
  {
    label: 'Profesi & Misi Kerja',
    options: [
      'Kurir Paket Misterius',
      'Robot Sortir Sampah',
      'Dapur Pesanan Kilat',
      'Mengantar Makanan ke Pelanggan',
      'Menjadi Penjaga Kebun Binatang',
    ],
  },
  {
    label: 'Detektif & Misteri',
    options: ['Detektif Museum', 'Tangkap Pencuri', 'Membuka Brankas Rahasia', 'Menjelajah Rumah Hantu Lucu', 'Mencari Artefak di Candi'],
  },
  {
    label: 'Balapan & Rintangan',
    options: ['Balap Perahu', 'Penjelajah Labirin', 'Lompat dari Awan ke Awan', 'Menghindari Hujan Meteor', 'Mengendalikan Pesawat Kertas', 'Menjinakkan Bom'],
  },
  {
    label: 'Petualangan & Penjelajahan',
    options: ['Ekspedisi Pulau Harta', 'Menjelajah Gua Kristal', 'Menyelam Mencari Mutiara', 'Berburu Dinosaurus', 'Mancing Ikan'],
  },
  { label: 'Fantasi & Ajaib', options: ['Membuat Ramuan Ajaib', 'Menyelamatkan Telur Naga', 'Menyelamatkan Kastel dari Monster'] },
  { label: 'Luar Angkasa & Sains', options: ['Misi Antariksa', 'Space War', 'Membangun Roket'] },
];

export const KAMERA_GAMES = [
  { label: 'Diam vs Gerak', options: ['Lampu Merah Lampu Hijau', 'Freeze Countdown'] },
  { label: 'Pilih & Jawab lewat Gerak', options: ['Tebak Zona Jawaban', 'Sapu Kiri-Kanan (Pilih Mana)', 'Deteksi Warna: Tunjukkan Kartu'] },
  { label: 'Kejar & Tangkap', options: ['Kejar Target Cepat', 'Kejar Bayangan'] },
  { label: 'Gerak & Hitung', options: ['Tepuk Tangan Terdeteksi', 'Hitung Gerak Berulang', 'Estafet Zona'] },
];
