import { getFaseByClass } from '../data/educationData';
import { STAGE4_TOURNAMENT_GAME_CONFIGS, STAGE4_TOURNAMENT_GAME_TYPES } from '../data/stage4Configs';
import { USER_SUPPLIED_PROMPT_TEMPLATES } from '../data/promptTemplates';

export function normalizeEngineName(targetAI) {
  const raw = String(targetAI || '').trim();
  if (!raw) return 'Gemini';
  if (raw === 'Quizizz' || raw.toLowerCase().includes('wayground')) return 'Wayground';
  if (raw.toLowerCase() === 'adobe firefly') return 'Adobe Firefly';
  if (raw.toLowerCase() === 'elevenlabs') return 'ElevenLabs';
  if (raw.toLowerCase() === 'notebooklm') return 'NotebookLM';
  return raw;
}

export function targetPlatformName(targetAI) {
  const name = normalizeEngineName(targetAI);
  const labels = {
    'Canva Code': 'CANVA CODE',
    'Canva Design': 'CANVA DESIGN',
    Gamma: 'GAMMA',
    Wayground: 'WAYGROUND (FORMERLY QUIZIZZ)',
    Gemini: 'GEMINI',
    ChatGPT: 'CHATGPT',
    Claude: 'CLAUDE',
    'Z.ai': 'Z.AI',
    'Google Flow': 'GOOGLE FLOW',
    Hailuo: 'HAILUO',
    Kling: 'KLING AI',
    PixVerse: 'PIXVERSE',
    Luma: 'LUMA',
    NotebookLM: 'GOOGLE NOTEBOOKLM',
    Runway: 'RUNWAY',
    'Adobe Firefly': 'ADOBE FIREFLY',
    Ideogram: 'IDEOGRAM',
    Suno: 'SUNO',
    ElevenLabs: 'ELEVENLABS',
  };
  return labels[name] || (name ? name.toUpperCase() : 'AI GENERATOR');
}

export function getEngineProfile(targetAI) {
  const name = normalizeEngineName(targetAI);
  const profiles = {
    Gemini: { family: 'general', description: 'AI umum yang dapat membantu teks, analisis, dan kode', native: 'konten terstruktur; kode bila diminta' },
    ChatGPT: { family: 'general', description: 'AI umum untuk konten, analisis, dan kode', native: 'konten terstruktur; kode bila diminta' },
    Claude: { family: 'general', description: 'AI umum untuk dokumen, analisis, dan kode', native: 'konten terstruktur; kode bila diminta' },
    'Z.ai': { family: 'general', description: 'AI umum untuk teks dan penalaran', native: 'konten terstruktur; kode bila kemampuan produk mendukung' },
    'Google Flow': { family: 'video', description: 'generator video', native: 'prompt adegan/klip video' },
    Hailuo: { family: 'video', description: 'generator video', native: 'prompt adegan/klip video' },
    Kling: { family: 'video', description: 'generator video', native: 'prompt adegan/klip video' },
    PixVerse: { family: 'video', description: 'generator video', native: 'prompt adegan/klip video' },
    Luma: { family: 'video', description: 'generator video', native: 'prompt adegan/klip video' },
    Runway: { family: 'video', description: 'generator video', native: 'prompt adegan/klip video dan arahan penyuntingan' },
    'Adobe Firefly': { family: 'visual-video', description: 'alat kreatif untuk gambar dan video', native: 'prompt aset visual/video sesuai fitur yang tersedia' },
    Ideogram: { family: 'image', description: 'generator gambar dan desain visual', native: 'prompt gambar, komposisi, dan tipografi' },
    Suno: { family: 'music', description: 'generator lagu dan musik', native: 'brief musik, struktur lagu, dan lirik orisinal' },
    ElevenLabs: { family: 'voice', description: 'alat suara dan produksi audio', native: 'naskah suara, arahan vokal, dan segmen audio' },
    Wayground: { family: 'quiz', description: 'platform kuis dan asesmen', native: 'soal, opsi jawaban, kunci, dan pembahasan' },
    Gamma: { family: 'presentation', description: 'alat presentasi dan dokumen visual', native: 'konten terstruktur untuk presentasi/dokumen' },
    'Canva Code': { family: 'code', description: 'lingkungan pembuatan antarmuka berbasis kode', native: 'HTML/CSS/JavaScript dan interaksi web' },
    'Canva Design': { family: 'design', description: 'editor desain visual', native: 'brief tata letak, teks final, dan kata kunci elemen desain' },
    NotebookLM: { family: 'research', description: 'alat belajar berbasis sumber yang diberikan', native: 'paket sumber, panduan, dan instruksi NotebookLM' },
  };
  return { name, ...(profiles[name] || profiles.Gemini) };
}

export function getMediaCapabilityClass(jenisMedia) {
  const m = String(jenisMedia || '');
  if (['Media Video', 'Storyboard'].includes(m)) return 'video';
  if (['Media Visual', 'Storybook', 'Media Cetak & Alat Peraga'].includes(m)) return 'visual';
  if (['Media Audio', 'Studio Bahasa'].includes(m)) return 'audio';
  if (m === 'Kuis') return 'quiz';
  if (m === 'Presentasi Interaktif') return 'presentation';
  if (
    [
      'Media Interaktif',
      'Media untuk IFP',
      'MPI (Multimedia Pembelajaran)',
      'Lab Virtual',
      'Chatbot / Personal AI',
      'Game Edukasi',
      'Game Bebas',
      'Game COC',
      'XOX Edukasi',
      'Game Papan Kelas',
      'Arkade Kelas',
      'Misi Seru',
      'Kamera Aksi',
      'Deal or No Deal',
      'Edu Racing',
      'Family 100',
      'Who Wants to Be a Millionaire',
      'Cerdas Cermat',
      'Kuis Terbalik',
      'Sang Pengejar',
      '1 vs 100',
      'Kuis Seru Kelas',
      'Tebak Lagu Materi',
    ].includes(m)
  ) {
    return 'interactive';
  }
  if (m === 'NotebookLM Kit') return 'research';
  return 'content';
}

export function getEngineCompatibilitySummary(targetAI, jenisMedia, state) {
  const engine = getEngineProfile(targetAI);
  if (jenisMedia === 'LKPD') {
    const mode = state?.lkpdMode || 'Cetak';
    if (['general', 'code'].includes(engine.family)) {
      return mode === 'Digital + Interaktif'
        ? 'Format sesuai untuk merancang LKPD digital; implementasi interaktif perlu tetap diuji pada hasil kode.'
        : 'Format sesuai untuk menyusun isi LKPD dan tata letak cetak.';
    }
    if (['design', 'presentation', 'research'].includes(engine.family)) {
      return 'Dapat menyusun konten atau desain LKPD, tetapi fitur interaktif fungsional bergantung pada kemampuan platform.';
    }
    return `Perlu adaptasi: ${engine.name} bukan pembuat LKPD penuh secara native. Prompt akan meminta konten atau aset pendamping dan tidak mengklaim aplikasi/dokumen final sudah dibuat.`;
  }
  const mediaClass = getMediaCapabilityClass(jenisMedia);
  const nativeFamilies = {
    video: ['video'],
    'visual-video': ['video', 'visual'],
    image: ['visual'],
    music: ['audio'],
    voice: ['audio', 'video'],
    quiz: ['quiz'],
    presentation: ['presentation'],
    design: ['visual', 'presentation'],
    code: ['interactive', 'content', 'quiz', 'presentation'],
    general: ['interactive', 'content', 'quiz', 'presentation', 'video', 'visual', 'audio'],
    research: ['research', 'content'],
  };
  const compatible =
    (nativeFamilies[engine.family] || []).includes(mediaClass) ||
    (engine.family === 'visual-video' && mediaClass === 'video') ||
    (engine.family === 'voice' && mediaClass === 'content');
  if (compatible) return `Format cukup sesuai dengan kemampuan utama engine (${engine.native}).`;
  const kindLabel =
    mediaClass === 'interactive'
      ? 'aplikasi interaktif'
      : mediaClass === 'video'
      ? 'video final'
      : mediaClass === 'visual'
      ? 'gambar final'
      : mediaClass === 'audio'
      ? 'audio final'
      : 'fitur native';
  return `Perlu adaptasi format: ${engine.name} terutama mendukung ${engine.native}. Prompt akan menghasilkan keluaran pendamping yang berguna dan tidak berpura-pura menghasilkan ${kindLabel} bila engine tidak mendukungnya secara langsung.`;
}

function getEngineAdapterInstruction(targetAI, jenisMedia, state) {
  const engine = getEngineProfile(targetAI);
  const mediaClass = getMediaCapabilityClass(jenisMedia);
  const media = String(jenisMedia || 'media pembelajaran');
  const isQuizMedia = mediaClass === 'quiz';
  const isVideoMedia = mediaClass === 'video';
  const isVisualMedia = mediaClass === 'visual';
  const isAudioMedia = mediaClass === 'audio';
  const isInteractive = mediaClass === 'interactive';

  if (media === 'LKPD') {
    const mode = state.lkpdMode || 'Cetak';
    const digital = mode === 'Digital + Interaktif';
    if (engine.family === 'code') {
      return digital
        ? 'KELUARAN NATIVE KODE: hasilkan satu file HTML mandiri dengan CSS dan JavaScript untuk LKPD Digital + Interaktif. Implementasikan semua fitur yang dipilih, koreksi objektif, umpan balik, progres, reset, dan cetak hasil. Semua kontrol harus benar-benar berfungsi, tanpa API key atau backend wajib. Untuk uraian, gunakan rubrik penilaian guru. Sertakan CSS cetak dan jangan mengklaim telah menjalankan kode.'
        : 'KELUARAN NATIVE KODE: hasilkan dokumen LKPD siap cetak dan, bila sesuai, satu file HTML mandiri dengan CSS @media print. Pastikan ukuran kertas, orientasi, margin, pemisah halaman, ruang jawaban, dan pemisahan kunci guru benar. Jangan membuat interaksi digital sebagai keluaran utama.';
    }
    if (engine.family === 'general') {
      return digital
        ? 'Buat LKPD Digital + Interaktif sebagai satu file HTML lengkap yang siap disalin dan disimpan. Sertakan CSS/JavaScript mandiri, isian, koreksi otomatis hanya untuk jawaban objektif, umpan balik, progres, reset, dan print bila dipilih. Semua kontrol harus berfungsi. Jika platform tidak dapat mengeluarkan kode secara langsung, berikan kode lengkap dalam satu blok dan jangan mengklaim aplikasi sudah dijalankan.'
        : 'Buat isi LKPD final yang siap dipindahkan ke dokumen cetak. Sajikan halaman siswa, pemisah halaman, ruang jawaban, petunjuk tata letak dan cetak, lalu letakkan kunci jawaban serta rubrik guru pada bagian terpisah. Jangan mengubah keluaran menjadi slide atau sekadar outline.';
    }
    if (engine.family === 'design') {
      return digital
        ? 'Buat spesifikasi desain layar LKPD Digital + Interaktif yang dapat diterapkan di Canva Design: setiap layar, teks final, komponen input, keadaan umpan balik, progres, navigasi, warna, font, dan panduan prototipe. Jelaskan bahwa interaksi yang tidak didukung Canva Design harus diimplementasikan pada platform kode; jangan mengklaim aplikasi fungsional sudah dibuat.'
        : 'Buat panduan desain LKPD siap cetak yang rinci: ukuran halaman, margin, grid, hierarki teks, ruang jawaban, ilustrasi, teks final, halaman siswa, dan halaman guru terpisah. Berikan spesifikasi per halaman dan periksa keterbacaan. Jangan mengklaim file desain telah dibuat di akun pengguna.';
    }
    if (engine.family === 'presentation') {
      return digital
        ? 'Susun spesifikasi LKPD digital per layar/halaman dalam format dokumen terstruktur. Jelaskan isian, umpan balik, progres, dan alur interaksi sebagai spesifikasi, bukan mengklaim menghasilkan aplikasi web yang berfungsi.'
        : 'Susun LKPD dalam format dokumen terstruktur dengan judul, bagian, tabel bila relevan, pemisah halaman, ruang jawaban, dan kunci guru terpisah. Hindari memaksakan seluruh materi menjadi slide presentasi.';
    }
    if (engine.family === 'quiz') {
      return 'Wayground berorientasi pada kuis/asesmen. Buat bank soal siap dipindahkan ke platform tersebut dengan tipe, opsi, kunci, dan penjelasan; sertakan konten LKPD sebagai dokumen pendamping terpisah. Jangan mengklaim telah membuat atau menerbitkan kuis pada akun pengguna. Untuk mode digital, bedakan soal objektif yang dapat dinilai otomatis dari uraian yang membutuhkan rubrik.';
    }
    if (engine.family === 'research') {
      return 'Buat paket sumber LKPD untuk digunakan di NotebookLM: dokumen sumber terstruktur, tujuan, aktivitas, soal, rubrik, kunci guru terpisah, daftar sumber yang perlu diverifikasi, serta instruksi kustom. NotebookLM adalah alat berbasis sumber, jadi jangan mengklaim telah membuat file cetak atau aplikasi HTML interaktif secara langsung.';
    }
    if (engine.family === 'video') {
      return 'Platform ini berorientasi video, bukan pembuat dokumen atau aplikasi LKPD native. Pertahankan mode LKPD yang diminta dengan memberikan konten LKPD tekstual terstruktur sebagai pendamping, lalu tambahkan prompt video pendek untuk menjelaskan instruksi atau konsep jika relevan. Jangan mengklaim menghasilkan LKPD cetak atau aplikasi interaktif langsung.';
    }
    if (engine.family === 'visual-video' || engine.family === 'image') {
      return digital
        ? 'Platform visual tidak menjamin interaksi aplikasi. Berikan spesifikasi tampilan per layar dan prompt aset gambar pendukung, sementara teks soal, jawaban, serta instruksi interaksi disajikan terpisah dan dapat diedit. Jangan mengklaim menghasilkan aplikasi digital fungsional.'
        : 'Berikan arahan desain visual LKPD siap cetak dan prompt ilustrasi/diagram yang diperlukan. Sajikan semua teks soal, instruksi, label, dan ruang jawaban sebagai teks terpisah agar dapat diedit. Jangan mengandalkan gambar AI untuk merender paragraf atau soal panjang dan jangan mengklaim file cetak sudah dibuat.';
    }
    if (engine.family === 'music' || engine.family === 'voice') {
      return 'Platform ini berorientasi audio. Buat konten LKPD sebagai teks pendamping, lalu berikan naskah audio/prompt suara opsional untuk petunjuk atau penguatan materi. Jangan mengklaim menghasilkan dokumen LKPD atau aplikasi interaktif native.';
    }
    return 'Pertahankan mode LKPD yang dipilih dan hasilkan keluaran paling dekat dengan kemampuan platform. Pisahkan isi siswa dan kunci guru, jangan memaksakan format video/slide pada LKPD, serta jangan mengklaim file telah dibuat atau diterbitkan jika belum.';
  }

  if (media === 'NotebookLM Kit' || engine.family === 'research') {
    if (engine.family === 'research') {
      return 'Susun paket yang siap digunakan di Google NotebookLM: (1) dokumen sumber yang runtut dan dapat disalin/diunggah, (2) daftar pertanyaan panduan, (3) instruksi kustom yang spesifik, dan (4) daftar hal yang perlu diverifikasi dari sumber. Jangan mengaku telah mengunggah sumber atau menghasilkan audio/video jika tindakan itu tidak benar-benar dilakukan. Untuk media yang tidak native di NotebookLM, hasilkan spesifikasi dan aset teks pendukung yang tetap berguna.';
    }
    return `Buat paket materi yang dapat dipindahkan ke NotebookLM atau ${targetPlatformName(targetAI)}. Pisahkan dokumen sumber, ringkasan, pertanyaan panduan, dan instruksi kustom. Jangan mengklaim file telah diunggah atau dianalisis jika belum tersedia.`;
  }

  if (engine.family === 'video') {
    if (media === 'Storybook')
      return 'Adaptasikan Storybook menjadi animatik/video cerita: pertahankan teks cerita per halaman, lembar kontinuitas karakter, prompt klip/adegan, narasi, subtitle, dan urutan penyuntingan. Jangan mengklaim membuat buku digital atau ilustrasi final jika engine hanya menghasilkan video.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'Buat video demonstrasi penggunaan alat peraga atau animasi petunjuk pemakaian, lengkap dengan shot list dan prompt klip. Sertakan juga spesifikasi alat peraga yang bisa dicetak sebagai teks, bukan mengklaim menghasilkan file cetak.';
    if (isVideoMedia)
      return 'KELUARAN NATIVE VIDEO: berikan prompt siap-tempel terpisah untuk setiap klip/scene, prompt kontinuitas/master, subjek dan aksi, gerakan kamera, komposisi, pencahayaan, gerakan lingkungan, gaya, rasio, durasi klip konservatif maksimal 8 detik kecuali model yang dipilih secara eksplisit mendukung lebih lama, serta negative prompt bila tersedia. Tambahkan naskah narasi/subtitle dan urutan penyuntingan. Jangan menganggap satu generasi menghasilkan seluruh video panjang. Jangan mengklaim video final sudah dibuat hanya dari teks.';
    if (isVisualMedia)
      return 'KELUARAN NATIVE VISUAL: berikan prompt visual/keyframe yang siap ditempel dan arahan komposisi. Jika engine ini hanya menyediakan video pada mode yang digunakan, tandai gambar sebagai prompt/keyframe untuk video, bukan gambar final yang telah dihasilkan.';
    if (isAudioMedia)
      return 'KELUARAN KOMPATIBEL VIDEO: berikan naskah/konsep audio sebagai elemen pendukung video, cue musik/efek suara, dan prompt visual per scene bila relevan. Jangan mengklaim menghasilkan audio final atau aplikasi interaktif.';
    if (isQuizMedia)
      return 'KELUARAN ADAPTASI VIDEO: pertahankan tujuan pembelajaran, lalu buat video pembuka/penjelas singkat dan prompt klip per adegan. Tambahkan soal dan kunci sebagai materi pendamping terpisah. Jangan mengklaim menghasilkan kuis interaktif yang dapat dimainkan.';
    if (isInteractive)
      return 'KELUARAN ADAPTASI VIDEO: platform ini tidak menjalankan game HTML secara langsung. Pertahankan mekanisme belajar yang dipilih dan hasilkan paket produksi video/animasi yang menjelaskan alur, tantangan, dan umpan balik game, dengan prompt per adegan. Nyatakan bahwa ini aset video pendukung, bukan game interaktif yang sudah berjalan.';
    return 'Gunakan format native video: naskah/shot list, adegan, gerak kamera, visual, subtitle, dan prompt klip yang sesuai. Jangan memaksakan HTML, slide, atau klaim pembuatan media yang tidak didukung.';
  }

  if (engine.family === 'visual-video') {
    if (media === 'Storybook')
      return 'Buat paket Storybook halaman demi halaman: teks final tiap halaman, prompt ilustrasi individual, lembar kontinuitas karakter, cover, dan panduan tata letak. Jika mode Firefly yang dipilih mendukung gambar, arahkan setiap ilustrasi sebagai aset terpisah. Jangan gabungkan seluruh buku menjadi kolase.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'Buat prompt visual dan tata letak untuk lembar kerja, kartu, label, poster instruksi, atau alat peraga yang bisa dicetak. Sertakan ukuran, margin cetak, bleed bila relevan, teks final, dan versi tiap lembar secara terpisah.';
    if (isVideoMedia)
      return 'Buat paket video dengan naskah, storyboard, prompt per klip, gerakan kamera, kontinuitas karakter, rasio, subtitle, dan urutan penyuntingan. Gunakan fitur video yang benar-benar tersedia pada akun/platform. Jika mode yang dipilih hanya mendukung gambar, keluarkan storyboard/keyframe dan nyatakan batasannya.';
    if (isVisualMedia)
      return 'Buat prompt gambar/desain yang terperinci dengan rasio, komposisi, hierarki visual, palet warna, pencahayaan, dan teks yang harus tampil persis. Untuk infografis, utamakan akurasi label dan keterbacaan. Jangan mengklaim gambar sudah dibuat jika yang dihasilkan hanya prompt.';
    if (isAudioMedia)
      return 'Buat aset visual pendamping audio seperti cover podcast/lagu, thumbnail, atau visualizer statis, beserta prompt gambar dan teks final. Jangan mengklaim menghasilkan audio final.';
    if (isInteractive)
      return 'Buat aset visual pendamping untuk media interaktif: papan permainan, kartu soal, ikon, karakter, dan spesifikasi layar yang konsisten. Jangan mengklaim menghasilkan kode game yang dapat dijalankan.';
    if (isQuizMedia)
      return 'Buat visual pendukung kuis seperti layar judul, papan kategori, kartu pertanyaan, dan panduan visual, dengan bank soal dan kunci sebagai teks pendamping. Jangan mengklaim kuis sudah dibuat di akun pengguna.';
  }

  if (engine.family === 'image') {
    if (media === 'Storybook')
      return 'Buat prompt ilustrasi terpisah untuk cover dan setiap halaman Storybook. Setiap item harus mencantumkan ringkasan adegan, karakter, ekspresi, latar, palet, komposisi, rasio, dan negative prompt. Sertakan teks cerita halaman sebagai teks terpisah yang dapat diedit. Jangan membuat satu kolase untuk seluruh buku.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'Buat prompt visual untuk alat peraga/lembar cetak dengan ukuran dan rasio yang jelas. Pisahkan setiap kartu, lembar, label, dan sisi belakang sebagai aset tersendiri. Sertakan teks final, margin aman, dan negative prompt.';
    if (isVisualMedia)
      return 'KELUARAN NATIVE GAMBAR: hasilkan prompt gambar yang siap ditempel, deskripsi komposisi, palet, pencahayaan, rasio, negative prompt, serta teks yang harus ditampilkan persis. Untuk poster/infografis, pisahkan teks final sebagai lapisan teks yang dapat diedit jika rendering huruf kurang akurat.';
    if (isVideoMedia)
      return 'Platform ini berorientasi gambar, bukan pembuat video penuh. Pertahankan konsep video dengan membuat paket storyboard/keyframe per scene, prompt gambar untuk setiap frame penting, naskah narasi, subtitle, dan petunjuk penyuntingan. Jangan mengklaim video final dibuat.';
    if (isAudioMedia)
      return 'Buat materi visual pendamping untuk konten audio: cover, thumbnail, atau storyboard serta teks pendukung. Jangan mengklaim membuat file audio.';
    if (isInteractive)
      return 'Platform ini tidak menghasilkan aplikasi interaktif yang dapat dijalankan. Buat aset visual pendukung, kartu soal, papan permainan, ikon, dan spesifikasi layar berdasarkan mekanisme media. Jangan menyebut hasil sebagai game HTML yang sudah berfungsi.';
    return `Buat aset visual pendamping yang relevan dengan ${media}, lengkap dengan prompt gambar dan teks final. Jangan mengubah seluruh keluaran menjadi satu gambar jika konten memerlukan bagian yang terpisah.`;
  }

  if (engine.family === 'music') {
    if (isAudioMedia || media === 'Tebak Lagu Materi')
      return 'KELUARAN NATIVE MUSIK: berikan prompt musik siap-tempel, genre/nuansa, tempo, instrumen, jenis vokal, struktur lagu, durasi sasaran, lirik orisinal berbahasa Indonesia bila diperlukan, serta pengucapan istilah pelajaran yang jelas. Jangan meniru lagu atau lirik berhak cipta dan jangan mengklaim file audio sudah dirender jika hanya memberikan prompt.';
    if (isVideoMedia)
      return 'Buat paket musik orisinal untuk video: brief musik latar, mood, tempo, instrumen, cue per scene, dan prompt musik siap-tempel. Sertakan naskah/shot list video sebagai teks pendamping. Jangan mengklaim menghasilkan video atau audio final.';
    if (isInteractive)
      return 'Platform ini berfokus pada musik, bukan aplikasi web. Buat paket musik/jingle/efek audio orisinal sebagai aset pendamping game, serta daftar cue yang terhubung dengan aksi game. Jangan mengklaim game HTML telah dibuat.';
    return 'Buat adaptasi audio-musikal dari topik ini: konsep lagu/jingle orisinal, prompt musik, struktur, dan lirik bila sesuai. Pertahankan fakta pembelajaran dan jangan menyalin lagu yang ada.';
  }

  if (engine.family === 'voice') {
    if (isAudioMedia || isVideoMedia || media === 'Storyboard' || media === 'Studio Bahasa' || media === 'Chatbot / Personal AI')
      return 'KELUARAN NATIVE SUARA: pecah naskah menjadi segmen yang siap diproduksi, beri label pembicara, bahasa/aksen, karakter suara, emosi, tempo, jeda, penekanan, pelafalan istilah, dan durasi perkiraan. Untuk video, cocokkan voice-over dengan timecode scene. Jangan mengklaim membuat video atau aplikasi interaktif.';
    if (isInteractive)
      return 'Platform ini berfokus pada audio/suara, bukan aplikasi web. Buat paket voice-over, instruksi suara, dialog, dan cue audio yang dapat ditambahkan ke game/media. Jangan mengklaim game HTML telah dibuat.';
    return `Buat naskah narasi/voice-over yang sesuai dengan ${media}, dibagi per segmen dengan arahan suara dan pelafalan. Sajikan konten utama dalam teks dan jangan mengklaim menghasilkan desain visual atau kode yang berjalan.`;
  }

  if (engine.family === 'quiz') {
    if (isQuizMedia)
      return 'KELUARAN NATIVE WAYGROUND: buat tabel/daftar soal yang mudah dipindahkan atau diimpor, dengan pertanyaan, tipe soal yang sesuai, opsi jawaban bila relevan, jawaban benar, penjelasan singkat, tingkat kesulitan, dan tujuan pembelajaran. Periksa bahwa kunci konsisten. Jangan mengklaim telah membuat kelas/kuis langsung di akun pengguna.';
    if (isInteractive)
      return 'Pertahankan mekanisme media sebagai konsep pembelajaran, lalu sediakan paket asesmen yang dapat dipakai di Wayground: pertanyaan, pilihan, kunci, pembahasan, dan pemetaan tujuan. Jelaskan bahwa keluaran ini tidak menggantikan kode game interaktif.';
    return `Pertahankan format utama ${media}. Jika asesmen relevan, tambahkan paket soal opsional yang siap dipindahkan ke Wayground. Jangan mengubah seluruh media menjadi kuis jika tidak diminta.`;
  }

  if (engine.family === 'presentation') {
    if (media === 'Storybook')
      return 'Susun Storybook dalam bagian/halaman berurutan di Gamma: teks final per halaman, prompt ilustrasi untuk tiap halaman, lembar kontinuitas karakter, dan arahan layout. Jangan mengubahnya menjadi ringkasan satu slide atau satu kolase.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'Susun paket alat peraga siap cetak dalam bagian terpisah: satu halaman/kartu per item, teks final, ukuran, margin, instruksi potong/lipat bila diperlukan, dan versi kunci jawaban terpisah.';
    if (media === 'Studio Bahasa')
      return 'Susun modul latihan bahasa yang terstruktur: tujuan, materi singkat, contoh, latihan bertahap, transkrip pelafalan, umpan balik, dan catatan fasilitator. Jangan mengklaim ada pemutar audio interaktif jika keluaran hanya dokumen.';
    if (media === 'Presentasi Interaktif')
      return 'KELUARAN NATIVE GAMMA: gunakan struktur Markdown yang rapi, satu heading untuk tiap slide/section, poin ringkas, catatan pembicara bila relevan, serta placeholder gambar dalam bahasa Inggris. Bedakan interaksi yang benar-benar dapat dibuat dari aktivitas diskusi yang dipandu guru.';
    if (isInteractive)
      return 'Ubah media menjadi rancangan aktivitas berbasis slide yang dapat dipresentasikan di Gamma: instruksi fasilitator, layar/slide per tahap, aturan, soal, kunci, dan transisi. Jangan mengklaim sebagai aplikasi web interaktif dengan tombol yang berfungsi.';
    if (isVideoMedia)
      return 'Berikan paket produksi video dalam Markdown: naskah, scene-by-scene shot list, timecode, visual, narasi, subtitle, dan prompt klip. Jangan memecahnya menjadi slide presentasi kecuali pengguna memang meminta versi slide.';
    return 'Berikan konten final yang rapi dalam Markdown dengan heading dan pembagian bagian yang mudah dipindahkan ke Gamma. Jangan memaksakan format slide bila jenis media memerlukan format lain.';
  }

  if (engine.family === 'design') {
    if (media === 'Storybook')
      return 'KELUARAN NATIVE CANVA DESIGN: berikan desain cover dan template halaman Storybook, teks final per halaman, prompt ilustrasi individual, lembar kontinuitas karakter, margin, font, palet, dan elemen Canva dalam bahasa Inggris. Jangan gabungkan semua halaman menjadi kolase.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'KELUARAN NATIVE CANVA DESIGN: buat panduan cetak yang rinci untuk setiap lembar/kartu/alat peraga, termasuk ukuran halaman, margin aman, bleed bila diperlukan, posisi potong/lipat, teks final, font, palet, dan elemen Canva.';
    if (media === 'Studio Bahasa')
      return 'Buat paket desain pendamping untuk latihan bahasa: kartu kosakata, lembar latihan, transkrip, tabel pelafalan, dan desain visual tiap tahap. Sertakan teks materi lengkap dan jangan mengklaim pemutaran audio otomatis.';
    if (isVisualMedia)
      return 'KELUARAN NATIVE CANVA DESIGN: berikan panduan desain yang dapat langsung diterapkan, termasuk ukuran/rasio, grid, hierarki teks, teks final persis, palet, font yang setara, elemen Canva dalam kata kunci bahasa Inggris, posisi, margin, dan pemeriksaan keterbacaan. Jangan mengklaim membuat file desain Canva secara otomatis.';
    if (isVideoMedia)
      return 'Berikan paket produksi video dan panduan desain Canva: naskah, storyboard, timecode, shot list, subtitle, desain judul/thumbnail, dan elemen visual per scene. Jangan mengklaim menghasilkan file video final.';
    if (isAudioMedia)
      return 'Buat panduan desain Canva untuk cover lagu/podcast, thumbnail, kartu lirik atau transkrip, serta hierarki teks yang mudah dibaca. Sertakan naskah audio sebagai teks pendamping dan jangan mengklaim menghasilkan file suara.';
    if (isQuizMedia)
      return 'Buat paket desain kuis siap tata letak di Canva: halaman judul, aturan, kartu/slide pertanyaan, pilihan jawaban, kunci jawaban terpisah, dan panduan fasilitator. Jangan mengklaim interaksi otomatis berjalan di Canva Design.';
    if (isInteractive)
      return 'Berikan spesifikasi visual per layar/slide yang dapat diterapkan di Canva Design, beserta teks, komponen, aturan game/aktivitas, dan arahan fasilitator. Jangan mengklaim menghasilkan kode interaktif yang dapat dijalankan.';
    return `Berikan panduan desain Canva yang rinci untuk ${media}: struktur halaman/komponen, hierarki teks, teks final, palet, elemen visual, dan kata kunci elemen Canva dalam bahasa Inggris.`;
  }

  if (media === 'Family 100' && state?.sumberIdeFamily100 === 'Buat Ide Sendiri' && (engine.family === 'general' || engine.family === 'code')) {
    return 'SPESIFIKASI SERAGAM LINTAS ENGINE (WAJIB IDENTIK): Eksekusi persis seluruh Bagian 1 sampai Bagian 7 Master Prompt Family 100 di atas sebagai SATU file HTML mandiri (HTML+CSS+JS) tanpa mengubah palet warna :root, layout arena 3 kolom, panel kontrol guru, tombol Musik ON/OFF dan Efek ON/OFF, overlay ✔/✖ otomatis satu layar, pencocokan kata kunci anti-negasi, maupun konstanta BANK. Semua tombol dan kontrol wajib benar-benar berfungsi, tanpa placeholder, tanpa API key frontend, dan tanpa mengurangi komponen apa pun. Laporkan pengujian manual secara jujur tanpa mengklaim telah menjalankan atau mendengar audio di perangkat.';
  }

  if (engine.family === 'code') {
    if (media === 'Storybook')
      return 'Buat buku digital interaktif berbasis HTML/CSS/JavaScript dengan cover, halaman terpisah, navigasi maju/mundur, indikator halaman, teks cerita, area ilustrasi per halaman, lembar kontinuitas karakter, dan tampilan cetak. Jangan gabungkan semua halaman menjadi satu gambar.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'Buat studio HTML responsif untuk menyusun alat peraga siap cetak: kartu/lembar terpisah, teks editable, ukuran halaman, margin, garis potong/lipat, tombol cetak, dan reset yang berfungsi.';
    if (media === 'Studio Bahasa')
      return 'Buat studio latihan bahasa interaktif HTML/CSS/JavaScript dengan latihan bertahap, transkrip, tombol dengar menggunakan Web Speech API bila didukung, kontrol ulangi/jeda/hentikan, dan mode alternatif jika audio tidak tersedia.';
    if (isVideoMedia)
      return 'Canva Code tidak merender video final. Buat studio/storyboard produksi video berbasis HTML/CSS/JavaScript dengan kartu scene, timecode, durasi, prompt klip, naskah narasi, subtitle, arahan kamera, kontinuitas karakter, dan ekspor/copy yang berfungsi. Tandai bahwa video final tetap dibuat di generator video.';
    if (isVisualMedia)
      return 'Buat alat/lembar kerja HTML responsif untuk menyusun desain visual: pratinjau layout, teks yang dapat diedit, warna, rasio, prompt visual, dan tombol salin/cetak yang benar-benar berfungsi. Jangan berpura-pura bahwa HTML dapat menggantikan generator gambar.';
    if (isAudioMedia)
      return 'Buat studio perencanaan audio berbasis HTML dengan editor naskah/lirik, pembagian segmen, cue suara, kontrol salin/unduh teks, serta pemutaran teks melalui Web Speech API bila didukung. Jangan mengklaim menghasilkan musik/audio profesional jika hanya memakai suara browser.';
    return 'KELUARAN NATIVE CANVA CODE: buat satu komponen/aplikasi HTML, CSS, dan JavaScript yang sesuai dengan media, responsif, aksesibel, serta seluruh tombol dan interaksi inti berfungsi. Sertakan kode lengkap. Jangan menaruh API key di frontend atau mengklaim integrasi AI aktif tanpa endpoint/backend.';
  }

  if (engine.family === 'general') {
    if (media === 'Storybook')
      return 'Buat Storybook lengkap halaman demi halaman: judul, alur cerita, teks final tiap halaman, lembar referensi karakter, prompt ilustrasi individual, arahan tata letak, dan halaman penutup. Pertahankan karakter dan gaya visual. Jangan membuat satu kolase untuk seluruh buku.';
    if (media === 'Media Cetak & Alat Peraga')
      return 'Buat paket alat peraga siap pakai dan siap cetak: daftar komponen, ukuran, bahan, instruksi pembuatan/penggunaan, teks final setiap kartu/lembar, tata letak per halaman, versi kunci jawaban bila relevan, dan prompt visual untuk tiap aset.';
    if (media === 'Studio Bahasa')
      return 'Buat modul studio latihan bahasa interaktif lengkap: materi singkat, kosakata, contoh, latihan dengar/ucap/baca/tulis sesuai pilihan, naskah pelafalan, kunci dan umpan balik, serta kode HTML/CSS/JavaScript bila antarmuka interaktif diminta. Jangan mengklaim audio dihasilkan bila hanya naskah.';
    if (isVideoMedia)
      return 'Buat paket video lengkap, bukan satu prompt umum: naskah final, pembagian klip/scene maksimal 8 detik per klip kecuali batas model yang dipilih diketahui lebih tinggi, timecode tanpa celah, prompt visual per klip, arahan kamera/gerak, kontinuitas karakter, subtitle, voice-over, musik, dan urutan penyuntingan. Untuk output video yang belum dirender, beri label sebagai prompt produksi.';
    if (isVisualMedia)
      return 'Buat prompt visual final yang siap digunakan, disertai teks persis, rasio, komposisi, hierarki visual, palet warna, tipografi, dan negative prompt. Pisahkan teks editable dari prompt gambar bila perlu.';
    if (isAudioMedia)
      return 'Buat paket audio lengkap sesuai jenisnya: prompt produksi, naskah/lirik orisinal, genre, tempo, instrumen, arahan suara, struktur, dan cue. Jangan mengklaim file audio sudah dibuat jika output hanya teks.';
    if (isInteractive || ['Game Papan Kelas', 'XOX Edukasi', 'Arkade Kelas', 'Kuis Seru Kelas'].includes(media))
      return 'Buat produk interaktif lengkap sesuai media: satu file HTML mandiri dengan CSS/JavaScript, semua kontrol benar-benar berfungsi, logika keadaan yang konsisten, aksesibilitas, responsif, kondisi reset/selesai, dan pengujian manual yang harus dilaporkan secara jujur. Jangan mengklaim telah menjalankan pengujian yang tidak dilakukan.';
    if (isQuizMedia)
      return 'Sertakan soal, kunci, alasan jawaban, tingkat kesulitan, dan pemetaan tujuan pembelajaran. Bila media berbentuk aplikasi, sertakan kode lengkap dan mekanisme kuis yang benar-benar berfungsi.';
    return `Hasilkan konten final lengkap sesuai jenis media ${media}, bukan hanya outline. Pertahankan seluruh pilihan pengguna, sertakan detail implementasi yang relevan, dan jangan mengklaim aset telah dirender atau diunggah jika belum.`;
  }

  return `Hasilkan keluaran yang paling sesuai dengan kemampuan native ${engine.name}, pertahankan tujuan dan konteks media, serta jelaskan batasan hanya bila memang relevan. Jangan mengklaim tindakan yang tidak dilakukan.`;
}

function getAudienceString(state) {
  if (state.jenisMedia === 'Game Bebas') return state.rentangUsia || 'Segala Usia';
  if (state.jenjangKategori === 'Perguruan Tinggi') {
    return `Perguruan Tinggi, ${state.programPerguruanTinggi || 'program belum dipilih'}, ${state.jenjang || 'semester belum dipilih'}`;
  }
  const fase = getFaseByClass(state.jenjang, state.jenjangKategori, state.programPerguruanTinggi);
  return `${state.jenjang || 'Semua Jenjang'}${state.jenjang ? ` (${fase})` : ''}${
    state.isSLB && state.kekhususanSLB ? `, kebutuhan khusus: ${state.kekhususanSLB}` : ''
  }`;
}

export function getStoryboardTotalSeconds(state) {
  const mode = state.storyboardDuration || '300';
  if (mode !== 'custom') return Math.max(0, Number(mode) || 0);
  const mins = Math.max(0, Math.min(120, parseInt(state.storyboardMinutes || '0', 10) || 0));
  const secs = Math.max(0, Math.min(59, parseInt(state.storyboardSeconds || '0', 10) || 0));
  return mins * 60 + secs;
}

export function formatMIMDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  if (minutes && remaining) return `${minutes} menit ${remaining} detik`;
  if (minutes) return `${minutes} menit`;
  return `${remaining} detik`;
}

function buildExperienceMediaPrompt(state) {
  const mediaType = state.jenisMedia;
  const audienceLevel = getAudienceString(state);
  const mapel = (state.mapel === 'Lainnya' ? state.mapelManual : state.mapel) || 'Mata pelajaran sesuai topik';
  const topik = (state.topik || '').trim() || 'Tentukan topik yang relevan dengan mata pelajaran';
  const tujuan = (state.tujuan || '').trim() || `Membantu peserta didik memahami dan menerapkan ${topik}`;
  const targetAI = state.targetAI || 'Gemini';
  let prompt = '';
  let note = '';

  if (mediaType === 'Lab Virtual') {
    const labType = state.labType || 'Ubah–Amati–Simpulkan (Eksplorasi Variabel)';
    const difficulty = state.labDifficulty || 'Sedang';
    const style = state.labStyle || 'Otomatis (AI Pilih yang Cocok)';
    const count = String(state.labCount || '').trim() || 'Tentukan 3–5 skenario yang proporsional dengan topik dan jenjang';
    const extras = [];
    if (state.labNarration) extras.push('narasi suara atau instruksi audio yang dapat diputar dan dihentikan');
    if (state.labGamification) extras.push('poin, bintang, level, progres, dan ringkasan capaian peserta didik');
    note = (state.labNote || '').trim();
    prompt = `Bertindaklah sebagai pengajar sains, instructional designer, dan pengembang simulasi pendidikan. Buat LAB VIRTUAL yang benar-benar interaktif, bukan hanya gambar atau penjelasan statis.\n\nKONTEKS PEMBELAJARAN\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Jenis lab/alur: ${labType}\n- Tingkat kesulitan: ${difficulty}\n- Gaya visual: ${style}\n- Jumlah percobaan/skenario: ${count}\n- Fitur tambahan: ${extras.length ? extras.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nFITUR WAJIB LAB VIRTUAL\n1. Layar awal berisi judul, tujuan, pengantar singkat, dan tombol Mulai Percobaan.\n2. Sediakan simulasi yang dapat dioperasikan pengguna. Jika sesuai topik, tampilkan variabel yang bisa diubah, pilihan perlakuan, alat virtual, atau parameter eksperimen.\n3. Setiap skenario memuat prediksi/hipotesis, prosedur, area pengamatan, dan pertanyaan refleksi.\n4. Tampilkan data hasil pengamatan dalam tabel yang bisa dibaca, dengan satuan dan label yang jelas. Data harus dihasilkan secara konsisten oleh logika simulasi. Tandai dengan jelas jika data bersifat simulasi, bukan hasil eksperimen nyata.\n5. Buat grafik yang berubah ketika variabel atau hasil simulasi berubah. Beri judul, label sumbu, satuan, legenda bila diperlukan, dan penjelasan pola data.\n6. Sediakan laporan yang siap dicetak melalui window.print(), berisi identitas percobaan, tujuan, hipotesis, variabel, alat/bahan virtual, prosedur, tabel pengamatan, grafik, analisis, kesimpulan, dan pertanyaan evaluasi. Sembunyikan tombol dan kontrol yang tidak diperlukan saat cetak.\n7. Sertakan tombol ulangi/reset, petunjuk penggunaan, umpan balik yang sesuai, dan navigasi yang jelas. Laporan ilmiah siap cetak wajib tersedia. Fitur rapor progres, bintang, atau level hanya ditambahkan jika dipilih.\n8. Sesuaikan konsep dengan sains yang benar dan jenjang peserta didik. Jangan mendorong percobaan berbahaya, jangan mengarang hukum atau hasil ilmiah, dan jelaskan asumsi model jika ada.\n\nSTANDAR TEKNIS\n- Berikan satu file HTML mandiri lengkap dengan CSS dan JavaScript terintegrasi.\n- Semua tombol dan kontrol harus berfungsi, responsif untuk laptop, ponsel, dan layar kelas.\n- Gunakan visual yang membantu pengamatan, bukan dekorasi berlebihan. Gaya visual: ${style}.\n- Sertakan tombol Cetak Laporan yang berfungsi, serta opsi simpan/copy data bila sesuai.\n\nKELUARAN UNTUK ${targetPlatformName(targetAI)}\n${getEngineAdapterInstruction(targetAI, mediaType, state)}\n`;
  } else if (mediaType === 'Game Edukasi') {
    const mode = state.gameEdukasiMode || 'topic';
    const style = state.gameEdukasiStyle || 'Otomatis (AI Pilih yang Cocok)';
    const extras = [];
    if (state.gameEdukasiNarration) extras.push('narasi suara/petunjuk audio dengan kontrol putar dan jeda');
    if (state.gameEdukasiGamification) extras.push('poin, bintang, level, progres, dan rapor hasil permainan');
    note = (state.gameEdukasiNote || '').trim();
    let modeDetails = '';
    if (mode === 'ready') {
      const readyGame = state.gameEdukasiReady || 'Tebak Kata';
      modeDetails = `- Mode: Pakai game siap main\n- Tema/preset game: ${readyGame}\n- Instruksi mode: pertahankan identitas dan mekanisme utama tema pilihan, tetapi sesuaikan seluruh pertanyaan, objek, petunjuk, level, dan umpan balik dengan topik serta tujuan pembelajaran.\n`;
    } else {
      const mechanism = state.gameEdukasiMechanism || 'Cocokkan Pasangan';
      const difficulty = state.gameEdukasiDifficulty || 'Sedang';
      const count = String(state.gameEdukasiCount || '').trim() || 'Tentukan jumlah soal/item/putaran yang proporsional dengan materi dan jenjang';
      const mechanismGuidance = {
        'XOX Klasik (2 Regu, 3x3)': 'Gunakan papan 3x3 untuk dua regu. Menang jika tiga tanda berurutan. Jelaskan giliran dan aturan seri.',
        'XOX Rebutan (Adu Cepat Klaim Kotak)': 'Regu menjawab cepat untuk mengklaim kotak. Cegah dua klaim pada kotak yang sama dan tampilkan umpan balik setelah jawaban.',
        'XOX Beregu Besar (Grid 4x4/5x5)': 'Gunakan grid 4x4 atau 5x5. Tetapkan jumlah tanda berurutan untuk menang dan cegah permainan buntu.',
        'XOX Berlapis (Ultimate Tic-Tac-Toe)': 'Gunakan papan kecil di dalam papan besar. Tampilkan status setiap papan kecil dan aturan papan besar secara jelas.',
        'XOX Kilat (Waktu Terbatas)': 'Tambahkan timer per giliran yang terlihat. Saat waktu habis, terapkan aturan giliran yang konsisten dan adil.',
        'XOX Sabotase (Hapus Kotak Lawan)': 'Batasi kemampuan menghapus atau menetralkan kotak lawan dengan aturan transparan agar permainan tidak macet.',
        'Ludo Kilat (Papan Silang, 2 Bidak)': 'Buat papan silang Ludo Kilat dengan dua bidak, dadu, giliran, tantangan soal, dan kondisi selesai yang jelas.',
        'Ular Tangga Edukasi (Jawab Soal untuk Maju)': 'Gunakan papan 6x6. Pemain menjawab soal untuk maju, dengan dadu, ular/tangga, penanda posisi, giliran, dan aturan akhir.',
        'Congklak Soal (Biji & Lumbung)': 'Gunakan papan congklak dengan biji dan lumbung. Jelaskan cara mengambil dan membagikan biji serta syarat akhir permainan.',
        'Papan Klaim Wilayah (Kotak Soal & Kartu Kejutan)': 'Gunakan papan klaim wilayah dengan kotak soal dan kartu kejutan. Terapkan lima putaran, klaim adil, dan penentuan pemenang yang jelas.',
        'Terbang Lewati Gerbang (Ketuk untuk Terbang)': 'Buat arkade side-scrolling dengan ketukan untuk terbang melewati gerbang, fisika konsisten, deteksi tabrakan, skor, dan tombol mulai ulang.',
        'Lari Empat Jalur (Geser ke Jawaban)': 'Buat pelari empat jalur. Pemain bergeser ke jalur jawaban dan harus dapat membaca opsi sebelum bergerak.',
        'Petualang Blok Soal (Lompat & Pukul Blok)': 'Buat platformer dengan lompatan dan blok soal yang dapat dipukul. Tampilkan jawaban, efek, dan progres dengan jelas.',
        'Lintasan Rintangan (Lompat ke Pos Jawaban)': 'Buat lintasan rintangan dengan lompatan menuju pos jawaban, deteksi tabrakan, dan checkpoint bila diperlukan.',
        'Parkir Pintar (Setir ke Petak Jawaban)': 'Buat permainan parkir dengan kontrol setir untuk menuju petak jawaban. Sediakan kontrol keyboard dan layar sentuh.',
        'Ular Pintar (Makan Jawaban Benar)': 'Buat permainan ular yang mengarahkan pemain untuk memakan jawaban benar. Kecepatan dan penalti harus terkendali.',
        'Tebas Jawaban (Geser untuk Menebas)': 'Buat mekanisme geser untuk menebas pilihan jawaban. Bedakan jawaban benar dan salah tanpa mengurangi keterbacaan.',
        'Armada Antariksa (Tembak Jawaban Benar)': 'Buat permainan armada antariksa yang menembak jawaban benar, dengan kontrol sederhana dan umpan balik setiap soal.',
      };
      const specialMechanismGuidance =
        mechanismGuidance[mechanism] ||
        'Terapkan mekanisme yang dipilih secara nyata dan pastikan seluruh kontrol, skor, umpan balik, kondisi selesai, serta tombol reset berfungsi.';
      modeDetails = `- Mode: Buat game dari topikku\n- Mekanisme game: ${mechanism}\n- Tingkat kesulitan: ${difficulty}\n- Jumlah soal/item/putaran: ${count}\n- Aturan khusus mekanisme: ${specialMechanismGuidance}\n`;
    }
    prompt = `Bertindaklah sebagai perancang game edukasi dan pengembang web interaktif. Buat game pembelajaran yang bisa langsung dimainkan, bukan hanya ide, storyboard, atau mockup.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Gaya visual: ${style}\n${modeDetails}- Fitur tambahan: ${extras.length ? extras.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nPERSYARATAN GAME\n1. Buat layar pembuka dengan judul yang menarik, tujuan belajar singkat, petunjuk main, dan tombol Mulai.\n2. Isi permainan harus secara langsung mengukur atau melatih tujuan pembelajaran, bukan sekadar menempelkan istilah materi ke dalam game. Sesuaikan kosakata dan kompleksitas dengan jenjang.\n3. Implementasikan mekanisme pilihan secara nyata. Untuk drag-and-drop, sediakan alternatif klik/tap. Untuk permainan urutan, pencocokan, teka-teki, papan, atau reveal, buat interaksi sesuai mekanisme yang dipilih.\n4. Sertakan skor/progres, umpan balik setelah tindakan, jawaban atau solusi yang benar, dan penjelasan singkat bila relevan. Jangan hanya menampilkan tombol tanpa fungsi.\n5. Sediakan kondisi menang/selesai, ringkasan hasil, tombol main lagi, dan reset yang mengembalikan permainan ke keadaan awal.\n6. Hindari pertanyaan ambigu, kunci jawaban keliru, serta materi yang tidak sesuai umur. Pastikan seluruh konten game konsisten dengan topik dan tujuan.\n7. Gunakan desain responsif, teks mudah dibaca, kontras cukup, dan tombol besar untuk perangkat sentuh.\n8. Buat satu file HTML lengkap dengan CSS dan JavaScript terintegrasi. Semua interaksi inti wajib bekerja tanpa memerlukan backend.\n\nKELUARAN UNTUK ${targetPlatformName(targetAI)}\n${getEngineAdapterInstruction(targetAI, mediaType, state)}\n`;
  } else if (mediaType === 'Tebak Lagu Materi') {
    const format = state.tebakLaguFormat || 'Cerdas Cermat Musikal (3 Babak Lengkap)';
    const difficulty = state.tebakLaguDifficulty || 'Sedang';
    const audioMode = state.tebakLaguAudioMode || 'Tanpa audio eksternal, gunakan petunjuk teks';
    const count = String(state.tebakLaguCount || '').trim() || 'Tentukan jumlah soal/putaran yang proporsional dengan materi dan jenjang';
    const extras = [];
    if (state.tebakLaguNarration) extras.push('narasi atau petunjuk suara dengan kontrol putar/jeda');
    if (state.tebakLaguGamification) extras.push('poin, bintang, level, progres, dan rapor hasil');
    note = (state.catatan || '').trim();
    prompt = `Bertindaklah sebagai perancang pembelajaran musikal dan pengembang web interaktif. Buat media Tebak Lagu Materi yang benar-benar dapat digunakan di kelas.\n\nKONTEKS PEMBELAJARAN\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Format: ${format}\n- Tingkat kesulitan: ${difficulty}\n- Jumlah soal/putaran: ${count}\n- Mode audio: ${audioMode}\n- Gaya visual: ${state.gaya || 'Otomatis (AI Pilih yang Cocok)'}\n- Fitur tambahan: ${extras.length ? extras.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nPERSYARATAN WAJIB\n1. Buat halaman pembuka, petunjuk main, sistem giliran, pertanyaan/petunjuk, skor, umpan balik, kunci jawaban, ringkasan hasil, dan tombol main lagi/reset.\n2. Semua pertanyaan harus mengukur atau melatih tujuan pembelajaran, bukan hanya menyisipkan istilah materi. Sesuaikan tingkat bahasa dengan jenjang.\n3. Semua lirik yang dibuat harus orisinal. Jangan menyalin atau melanjutkan lirik lagu komersial yang berhak cipta. Untuk lagu daerah/nasional, utamakan judul, asal daerah, pencipta, konteks budaya, dan petunjuk faktual tanpa menampilkan lirik panjang.\n4. Jangan mengambil audio dari internet atau mengasumsikan file audio tersedia. Jika audio disediakan guru, sediakan pemilih file lokal atau petunjuk pemutaran manual sesuai mode audio yang dipilih. Jika tidak, gunakan petunjuk teks dan tantangan nada yang bisa dijalankan tanpa aset eksternal.\n5. Seluruh tombol harus berfungsi. Buat satu file HTML mandiri dengan CSS dan JavaScript terintegrasi, responsif untuk laptop, ponsel, dan layar kelas.\n\nKELUARAN UNTUK ${targetPlatformName(targetAI)}\n${getEngineAdapterInstruction(targetAI, mediaType, state)}\n`;
  } else if (mediaType === 'Talkshow Kelas') {
    const format = state.talkshowFormat || 'Talkshow Kelas (Host & Narasumber)';
    const difficulty = state.talkshowDifficulty || 'Sedang';
    const count = String(state.talkshowCount || '').trim() || 'Tentukan jumlah pertanyaan/penampil yang proporsional dengan materi dan durasi kelas';
    const extras = [];
    if (state.talkshowNarration) extras.push('narasi atau cue pembawa acara');
    if (state.talkshowGamification) extras.push('timer, penanda segmen, dan rubrik apresiasi');
    note = (state.catatan || '').trim();
    prompt = `Bertindaklah sebagai penulis naskah pendidikan, produser acara kelas, dan pengembang web interaktif. Buat paket Talkshow Kelas yang siap dipakai, bukan hanya ide umum.\n\nKONTEKS PEMBELAJARAN\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Format acara: ${format}\n- Tingkat kesulitan: ${difficulty}\n- Jumlah pertanyaan/penampil: ${count}\n- Gaya visual: ${state.gaya || 'Otomatis (AI Pilih yang Cocok)'}\n- Fitur tambahan: ${extras.length ? extras.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nHASIL YANG WAJIB DIBUAT\n1. Sediakan naskah acara lengkap dengan pembukaan, pengenalan peran, pertanyaan berurutan, jawaban atau poin pembahasan yang berbasis materi, transisi, penutup, dan simpulan pembelajaran.\n2. Pastikan semua siswa memiliki peran yang sesuai: host, narasumber, reporter, debater, penilai, atau peserta. Sesuaikan peran dengan format yang dipilih.\n3. Untuk debat, sediakan mosi yang sesuai usia, argumen seimbang dari kedua tim, aturan giliran, moderator, juri, dan rubrik penilaian. Untuk wawancara tokoh, pisahkan fakta yang diketahui dari dialog dramatisasi. Untuk berita kelas, jangan menyajikan informasi rekaan sebagai fakta nyata.\n4. Tambahkan panel kontrol acara yang memungkinkan guru berpindah segmen, menampilkan pertanyaan, dan mengatur urutan penampil. Jika fitur timer atau cue dipilih, pastikan kontrolnya berfungsi.\n5. Gunakan bahasa Indonesia yang jelas, hangat, dan sesuai jenjang. Hindari mempermalukan peserta. Pastikan isi akurat dan selaras dengan tujuan pembelajaran.\n6. Buat satu file HTML mandiri dengan CSS dan JavaScript terintegrasi, responsif, dengan tombol mulai, lanjut, ulangi, dan reset yang berfungsi.\n\nKELUARAN UNTUK ${targetPlatformName(targetAI)}\n${getEngineAdapterInstruction(targetAI, mediaType, state)}\n`;
  } else if (mediaType === 'Misi Seru') {
    const theme = state.misiTheme || 'Otomatis (AI Pilih Tema yang Cocok)';
    const difficulty = state.misiDifficulty || 'Sedang';
    const style = state.misiStyle || 'Otomatis (AI Pilih yang Cocok)';
    const count = String(state.misiCount || '').trim() || 'Tentukan jumlah misi yang proporsional dengan topik dan jenjang';
    const extras = [];
    if (state.misiNarration) extras.push('narasi suara/petunjuk audio');
    if (state.misiGamification) extras.push('poin, bintang, level, progres, dan rapor hasil');
    note = (state.misiNote || '').trim();
    prompt = `Bertindaklah sebagai game designer, penulis petualangan, dan perancang pembelajaran berbasis misi. Buat game Misi Seru yang benar-benar dapat dimainkan, dengan cerita yang menarik sekaligus tetap berfokus pada hasil belajar.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Tema misi: ${theme}\n- Tingkat kesulitan: ${difficulty}\n- Gaya visual: ${style}\n- Jumlah soal/misi: ${count}\n- Fitur tambahan: ${extras.length ? extras.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nRANCANGAN WAJIB\n1. Buat pengantar cerita, peran pemain, tujuan misi, dan cara bermain yang mudah dipahami. Jika tema Otomatis dipilih, tentukan petualangan yang paling cocok dengan materi dan jenjang.\n2. Pecah permainan menjadi misi atau checkpoint yang jelas. Setiap tantangan harus menggunakan konsep dari topik dan mengarah pada tujuan pembelajaran.\n3. Berikan instruksi, pilihan tindakan, rintangan, konsekuensi yang masuk akal, petunjuk saat pemain kesulitan, dan umpan balik setelah menjawab.\n4. Buat progres misi, indikator keberhasilan, kondisi menang/selesai, dan ringkasan konsep yang dipelajari. Jika fitur gamifikasi dipilih, tambahkan skor, bintang, level, dan rapor progres.\n5. Sediakan tombol mulai, lanjut, ulangi, dan reset. Semua tombol harus memiliki fungsi nyata.\n6. Gunakan visual yang konsisten, ramah usia, dan sesuai gaya ${style}. Jangan membiarkan alur cerita mengaburkan ketepatan materi.\n7. Hasilkan satu file HTML mandiri lengkap dengan CSS dan JavaScript terintegrasi, responsif untuk ponsel, laptop, dan layar kelas.\n\nKELUARAN UNTUK ${targetPlatformName(targetAI)}\n${getEngineAdapterInstruction(targetAI, mediaType, state)}\n`;
  } else if (mediaType === 'Kamera Aksi') {
    const gameType = state.cameraGame || 'Lampu Merah Lampu Hijau';
    const difficulty = state.cameraDifficulty || 'Sedang';
    const style = state.cameraStyle || 'Otomatis (AI Pilih yang Cocok)';
    const count = String(state.cameraCount || '').trim() || 'Tentukan jumlah ronde yang proporsional dengan materi dan jenjang';
    const extras = [];
    if (state.cameraNarration) extras.push('narasi suara/petunjuk audio');
    if (state.cameraGamification) extras.push('skor, bintang, level, progres, dan rapor hasil');
    note = (state.cameraNote || '').trim();
    prompt = `Bertindaklah sebagai pengembang game gerak berbasis kamera dan perancang pembelajaran interaktif. Buat game Kamera Aksi yang menghubungkan gerakan pemain dengan materi pembelajaran dan benar-benar dapat dijalankan melalui browser.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Jenis game: ${gameType}\n- Tingkat kesulitan: ${difficulty}\n- Gaya visual: ${style}\n- Jumlah soal/ronde: ${count}\n- Fitur tambahan: ${extras.length ? extras.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nPERILAKU GAME DAN KAMERA\n1. Buat layar pembuka, petunjuk gerak, tombol Mulai, dan penjelasan bahwa akses kamera hanya dipakai setelah pemain memberi izin.\n2. Implementasikan mekanisme ${gameType} secara nyata. Hubungkan gerakan atau posisi tubuh yang terdeteksi dengan tindakan game dan tantangan materi. Sediakan instruksi yang jelas agar pemain tahu gerakan yang perlu dilakukan.\n3. Gunakan kamera browser melalui getUserMedia bila tersedia. Pemrosesan harus berlangsung secara lokal di perangkat. Jangan merekam, menyimpan, mengunggah, atau mengirim video/gambar kamera ke server. Jangan meminta izin kamera sebelum pengguna menekan tombol Mulai.\n4. Sediakan tombol Hentikan Kamera dan pastikan semua media track dihentikan ketika permainan dihentikan, di-reset, atau halaman ditinggalkan.\n5. Jika izin ditolak, kamera tidak tersedia, atau browser tidak mendukung deteksi yang diperlukan, tampilkan penjelasan yang jelas dan mode alternatif dengan tombol/keyboard agar game tetap dapat dimainkan. Beri tahu pengguna bila akses kamera membutuhkan localhost atau HTTPS.\n6. Sediakan skor/progres, umpan balik belajar, kondisi selesai, tombol ulangi, dan reset. Jika gamifikasi dipilih, tambahkan bintang, level, dan rapor hasil.\n7. Buat desain responsif, aksesibel, dan aman. Hindari gerakan berisiko atau ruang bermain yang membahayakan.\n8. Hasilkan satu file HTML mandiri lengkap dengan CSS dan JavaScript. Jangan mengklaim deteksi pose canggih jika kode yang diberikan hanya menggunakan pendekatan sederhana.\n\nKELUARAN UNTUK ${targetPlatformName(targetAI)}\n${getEngineAdapterInstruction(targetAI, mediaType, state)}\n`;
  }

  if (note) prompt += `\nCATATAN TAMBAHAN\n${note}\n`;
  return prompt;
}

function buildStage4TournamentGamePrompt(state) {
  const media = state.jenisMedia;
  const mapel = state.mapel === 'Lainnya' ? state.mapelManual || 'Mata Pelajaran' : state.mapel || 'Mata Pelajaran';
  const topik = state.topik || 'Materi sesuai pilihan pengguna';
  const tujuan = state.tujuan || `Membantu peserta didik memahami ${topik}`;
  const jenjang = getAudienceString(state);
  const visual = state.gaya || 'Otomatis (AI Pilih yang Cocok)';
  const notes = (state.catatan || '').trim();
  const target = targetPlatformName(state.targetAI);

  let round = '';
  let difficulty = 'Sedang';
  let count = '';
  let theme = '';
  let narration = false;
  let gamification = false;

  if (media === 'Game COC') {
    round = state.jenisBabakCoc || 'Turnamen Lengkap 4 Babak';
    difficulty = state.tingkatKesulitanCoc || 'Sedang';
    count = String(state.jumlahSoalKuis || '').trim();
    narration = !!state.gameCocNarration;
    gamification = !!state.gameCocGamification;
  } else if (media === 'Who Wants to Be a Millionaire') {
    round = state.jenisBabakMillionaire || 'Sesi Lengkap Hot Seat (15 Soal Berjenjang + Lifeline)';
    difficulty = state.tingkatKesulitanMillionaire || 'Sedang';
    count = String(state.millionaireCount || '').trim() || '15';
    narration = !!state.millionaireNarration;
    gamification = !!state.millionaireGamification;
  } else {
    const saved = state.stage4GameOptions?.[media] || {};
    const config = STAGE4_TOURNAMENT_GAME_CONFIGS[media] || {};
    round = saved.round || config.rounds?.[0] || 'Paket lengkap';
    difficulty = saved.difficulty || 'Sedang';
    count = String(saved.count || '').trim();
    theme = saved.theme || '';
    narration = !!saved.narration;
    gamification = !!saved.gamification;
  }

  const countText = count ? `${count} item/soal/ronde sesuai bentuk game` : 'jumlah disesuaikan dengan durasi dan kebutuhan pembelajaran';
  const extras = [];
  if (narration) extras.push('narasi suara berbahasa Indonesia, kontrol putar/jeda/hentikan, dan pembacaan soal atau umpan balik menggunakan Web Speech API bila didukung browser');
  if (gamification) extras.push('poin, bintang, level, indikator progres, serta rapor/rekap hasil belajar yang dapat dilihat setelah permainan');
  const featureText = extras.length ? extras.map((item) => `- ${item}`).join('\n') : '- Tidak ada fitur tambahan yang dipilih. Jangan mewajibkan narasi suara atau gamifikasi.';

  const gameRules = {
    'Game COC': `- Buat turnamen kuis antartim dengan mekanisme buzzer/rebutan, tebak kata estafet, stamina akademik, sistem gugur, kolaborasi beregu, dan final sesuai babak yang dipilih.\n- Sediakan papan skor tiap tim, indikator giliran, tombol benar/salah, pergantian tim, lanjut soal, reset, dan pengumuman pemenang.\n- Jika babak yang dipilih individual, bangun hanya babak tersebut dengan alur lengkap.`,
    'Who Wants to Be a Millionaire': `- Buat kuis individu bergaya hot seat dengan soal pilihan ganda A-D yang meningkat tingkat kesulitannya, tangga hadiah, pengunci jawaban, penanda safety net, dan layar hasil akhir.\n- Untuk sesi lengkap, gunakan ${count || '15'} soal berjenjang. Sediakan lifeline 50:50, Tanya Teman, dan Tanya Penonton sesuai format yang dipilih.\n- Setiap jawaban benar/salah harus memberi umpan balik yang jelas. Lifeline harus mengubah tampilan atau pilihan secara nyata, bukan sekadar tombol dekoratif.`,
    'Cerdas Cermat': `- Buat kuis kompetisi antartim dengan babak wajib, lemparan, rebutan cepat menggunakan bel/buzzer, dan final sesuai format yang dipilih.\n- Tampilkan skor per tim, giliran menjawab, timer opsional, kontrol operator/guru, status jawaban benar/salah, dan pemenang.\n- Aturan poin, hak lempar, dan penalti harus terlihat sebelum permainan dimulai.`,
    'Kuis Terbalik': `- Buat papan kategori dengan nilai soal. Tampilkan jawaban atau petunjuk terlebih dahulu, lalu pemain menyusun pertanyaan yang sesuai.\n- Terapkan Single Jeopardy, Double Jeopardy, Daily Double, atau Final sesuai babak yang dipilih. Sediakan pencatatan skor dan kontrol membuka soal/jawaban.\n- Pastikan Daily Double dan taruhan akhir berfungsi bila dipilih, serta sertakan penjelasan jawaban untuk memperkuat pembelajaran.`,
    'Sang Pengejar': `- Gunakan format solo melawan seluruh kelas/Mob. Pemain utama menjawab soal dan bersaing dengan kelompok kelas, dengan mekanisme eliminasi atau Push On sesuai babak yang dipilih.\n- Bila babak Poll the Mob dipilih, tampilkan polling kelas. Bila Ask the Mob dipilih, sediakan dua jawaban perwakilan yang dapat ditampilkan.\n- Tampilkan posisi/progres pemain dan kelompok, skor, status eliminasi, serta akhir permainan yang jelas.`,
    '1 vs 100': `- Buat game satu peserta melawan kelompok besar kelas. Kelompok lawan diwakili oleh jumlah peserta yang tersisa dan berkurang saat salah menjawab.\n- Tampilkan jumlah lawan tersisa, progres pemain utama, soal pilihan ganda, skor, dan kondisi menang/kalah.\n- Jangan mensyaratkan 100 perangkat atau 100 pengguna nyata. Sediakan simulasi kelompok lawan yang dapat berjalan pada satu layar kelas.`,
    'Deal or No Deal': `- Buat permainan membuka kotak dengan nilai hadiah tersembunyi, daftar kotak yang sudah dibuka, kotak pribadi peserta, serta tawaran bankir pada titik-titik yang ditentukan.\n- Tombol Deal dan No Deal harus mengubah alur permainan secara nyata. Untuk menghubungkan game dengan materi, gunakan pertanyaan/tantangan singkat sebagai pemicu membuka kotak atau memperoleh kesempatan tambahan.\n- Tampilkan nilai hadiah yang masih tersedia, riwayat tawaran, hasil akhir, dan tombol main ulang.`,
    'Edu Racing': `- Buat balapan edukatif dengan kualifikasi, race utama, power-up/nitro, dan Grand Prix sesuai babak yang dipilih.\n- Tema kendaraan/gerakan: ${theme || 'Otomatis, pilih yang sesuai dengan materi dan jenjang'}. Jawaban benar memberi percepatan atau power-up, sedangkan jawaban salah mengurangi momentum secara proporsional tanpa membuat permainan buntu.\n- Tampilkan lintasan, posisi pembalap, progres putaran, skor, pertanyaan pembelajaran, garis finis, dan hasil balapan. Sediakan kontrol mulai, jeda, lanjut, reset, dan main ulang.`,
    'XOX Edukasi': `- Buat papan XOX 3×3 dengan giliran bergantian yang jelas. Pemain hanya boleh menandai kotak kosong setelah menjawab tantangan materi dengan benar.\n- Deteksi tiga simbol segaris secara horizontal, vertikal, atau diagonal, serta kondisi seri. Cegah kotak yang sama dipilih dua kali.\n- Sediakan mode dua pemain/tim, skor ronde, penanda giliran, pertanyaan, umpan balik, tombol ronde berikutnya, dan reset.`,
    'Game Papan Kelas': `- Rancang papan jalur dengan titik awal, petak bernomor, checkpoint, kartu tantangan, petak bonus, dan penalti yang seimbang. Pemain bergerak dengan dadu virtual atau kontrol guru sesuai format.\n- Jawaban benar memberi hak bergerak/bonus; jawaban salah memicu petunjuk atau konsekuensi ringan. Aturan, giliran, dan syarat menang harus terlihat.\n- Sediakan bidak berbeda warna, log giliran, skor/progres, kartu soal, kondisi selesai, dan main ulang.`,
    'Arkade Kelas': `- Buat game arkade edukatif dengan loop permainan yang stabil, kontrol keyboard dan tombol sentuh, target/objek yang bergerak, tabrakan yang terukur, level, dan jeda.\n- Hubungkan aksi pemain dengan soal atau konsep materi, bukan hanya poin refleks. Berikan alternatif yang nyaman bagi pengguna dengan keterbatasan motorik.\n- Sediakan layar mulai, instruksi, skor, nyawa/energi, progres level, hasil akhir, reset, dan main ulang. Hindari efek berkedip cepat.`,
    'Kuis Seru Kelas': `- Buat kuis panggung kelas dengan ronde singkat, pertanyaan bervariasi, timer opsional, skor tim/pemain, dan sistem giliran yang mudah dioperasikan guru.\n- Sertakan kunci jawaban, alasan singkat, dan umpan balik yang ramah. Jika mode rebutan dipilih, cegah lebih dari satu tim memperoleh poin untuk soal yang sama.\n- Sediakan kontrol mulai/jeda/lanjut, ganti soal, koreksi skor, reset, ringkasan hasil, dan pengumuman pemenang.`,
  };

  return `Bertindaklah sebagai pengembang game web edukasi, game designer, dan instructional designer profesional. Buat game ${media} yang benar-benar dapat dimainkan, bukan sekadar mockup atau deskripsi konsep.\n\nKONTEKS PEMBELAJARAN\n- Jenjang/audiens: ${jenjang}\n- Mata pelajaran: ${mapel}\n- Topik/materi: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Jenis babak/sesi: ${round}\n- Tingkat kesulitan: ${difficulty}\n- Jumlah soal/tantangan: ${countText}\n${media === 'Edu Racing' ? `- Tema balapan/kendaraan: ${theme || 'Otomatis sesuai materi'}\n` : ''}- Gaya visual: ${visual}\n- Fitur tambahan yang dipilih:\n${featureText}\n${notes ? `- Catatan tambahan: ${notes}\n` : ''}\nMEKANISME WAJIB\n${gameRules[media] || '- Terapkan mekanisme game yang sesuai dengan format pilihan.'}\n\nSTANDAR IMPLEMENTASI\n1. Hasilkan satu file HTML mandiri yang memuat HTML, CSS, dan JavaScript lengkap. Seluruh interaksi inti harus berjalan tanpa backend dan tanpa API key yang ditanam di dalam file.\n2. Buat layar pembuka, petunjuk aturan, tombol Mulai, area permainan, indikator skor/progres, umpan balik jawaban, kondisi menang/kalah/selesai, ringkasan hasil, serta tombol Main Lagi dan Reset.\n3. Semua tombol dan kontrol wajib memiliki fungsi nyata. Jangan membuat tombol dekoratif atau interaksi palsu.\n4. Susun soal sesuai mata pelajaran, topik, tujuan, jenjang, dan tingkat kesulitan. Pastikan kunci jawaban benar, bahasa jelas, serta hindari soal ambigu atau fakta rekaan. Sertakan penjelasan singkat setelah jawaban jika relevan.\n5. Gunakan desain responsif, aksesibel, kontras yang cukup, tombol yang nyaman disentuh, dan tampilan panggung kelas yang terbaca dari jauh. Gunakan palet oranye sebagai aksen antarmuka agar konsisten dengan aplikasi.\n6. Jika narasi suara dipilih, sediakan kontrol audio yang nyata dan jangan memulai suara otomatis sebelum interaksi pengguna. Jika browser tidak mendukung Web Speech API, tampilkan pesan yang wajar dan pastikan game tetap dapat dimainkan.\n7. Jika bintang, level, dan rapor dipilih, hitung progres berdasarkan jawaban/aksi yang benar-benar dilakukan dan tampilkan rekap yang konsisten. Jika tidak dipilih, fitur tersebut tidak wajib dibuat.\n8. Sesuaikan tampilan dan alur dengan babak yang dipilih. Jangan menampilkan semua babak sebagai satu alur wajib bila pengguna memilih babak individual.\n\nKELUARAN UNTUK ${target}:\n${getEngineAdapterInstruction(state.targetAI, media, state)}\n\nKeluaran harus berupa kode lengkap yang siap disalin dan dijalankan. Jangan menyatakan game sudah diuji jika tidak benar-benar menjalankan pengujian.`;
}

function buildLKPDPrompt(state) {
  const mode = state.lkpdMode || 'Cetak';
  const isDigital = mode === 'Digital + Interaktif';
  const isUniversity = state.jenjangKategori === 'Perguruan Tinggi';
  const audience = getAudienceString(state);
  const audienceWord = isUniversity ? 'mahasiswa' : 'peserta didik';
  const subject = state.mapel === 'Lainnya' ? state.mapelManual || 'Mata pelajaran sesuai topik' : state.mapel || 'Mata pelajaran sesuai topik';
  const topic = (state.topik || '').trim() || 'Tentukan topik dari konteks pembelajaran';
  const objective = (state.tujuan || '').trim() || `Bantu ${audienceWord} memahami ${topic}`;
  const curriculum = state.lkpdCurriculum || 'Kurikulum Merdeka';
  const model = state.lkpdModel || 'Otomatis sesuai tujuan dan materi';
  const activity = state.lkpdActivity || 'Campuran sesuai tujuan pembelajaran';
  const count = Math.max(1, Math.min(100, parseInt(state.lkpdQuestionCount || '10', 10) || 10));
  const difficulty = state.lkpdDifficulty || 'Bertingkat sesuai kemampuan peserta didik';
  const duration = state.lkpdDuration || '30–40 menit';
  const differentiation = state.lkpdDifferentiation || 'Otomatis sesuai kebutuhan dan jenjang';
  const questionTypes = state.lkpdQuestionTypes || [];
  const sections = state.lkpdSections || [];
  const notes = (state.catatan || '').trim();
  const visualStyle = isDigital
    ? state.lkpdVisualStyle || 'Bersih, ramah siswa, dan mudah dibaca'
    : state.lkpdPrintIllustration || 'Ilustrasi seperlunya sesuai materi';
  const questionTypeText = questionTypes.length ? questionTypes.join(', ') : 'Pilih jenis soal yang paling sesuai dengan tujuan';
  const sectionsText = sections.length ? sections.map((item, i) => `${i + 1}. ${item}`).join('\n') : 'Pilih bagian LKPD yang benar-benar diperlukan';

  const digitalFormat = state.lkpdDigitalFormat || 'HTML mandiri dengan CSS dan JavaScript tertanam';
  const digitalFeatures = state.lkpdDigitalFeatures || [];
  const digitalFeaturesText = digitalFeatures.length
    ? digitalFeatures.map((item, i) => `${i + 1}. ${item}`).join('\n')
    : 'Tidak ada fitur tambahan yang dipilih';

  const printSpec = `- Ukuran kertas: ${state.lkpdPrintSize || 'A4'}\n- Orientasi: ${state.lkpdPrintOrientation || 'Potret'}\n- Warna: ${state.lkpdPrintColor || 'Hitam putih hemat tinta'}\n- Kepadatan: ${state.lkpdPrintDensity || 'Normal'}\n- Ilustrasi: ${state.lkpdPrintIllustration || 'Ilustrasi seperlunya sesuai materi'}\n- Sekolah/lembaga: ${(state.lkpdSchool || '').trim() || 'Kosongkan bila tidak diisi'}\n- Guru/penyusun: ${(state.lkpdTeacher || '').trim() || 'Kosongkan bila tidak diisi'}\n- Tahun ajaran: ${(state.lkpdYear || '').trim() || 'Kosongkan bila tidak diisi'}`;

  const outputInstruction = getEngineAdapterInstruction(state.targetAI, 'LKPD', state);
  let prompt = `Bertindaklah sebagai ahli desain pembelajaran, guru mata pelajaran, penyusun asesmen, editor materi, dan perancang LKPD profesional. Buat LKPD yang lengkap, dapat langsung dikembangkan menjadi bahan ajar nyata, serta selaras antara tujuan, aktivitas, pertanyaan, dan penilaian. Jangan hanya memberi outline atau saran umum.\n\nKONTEKS PEMBELAJARAN\n- Mode LKPD: ${mode}\n- Jenjang/audiens: ${audience}\n- Mata pelajaran/bidang: ${subject}\n- Topik/materi: ${topic}\n- Tujuan pembelajaran: ${objective}\n- Kurikulum/acuan: ${curriculum}\n- Model pembelajaran: ${model}\n- Bentuk aktivitas utama: ${activity}\n- Jumlah soal/tugas sasaran: ${count}\n- Tingkat kesulitan: ${difficulty}\n- Alokasi waktu: ${duration}\n- Diferensiasi: ${differentiation}\n- Jenis soal/aktivitas yang dipilih: ${questionTypeText}\n- Gaya visual: ${visualStyle}\n- Format keluaran yang diinginkan: ${isDigital ? digitalFormat : 'Dokumen LKPD siap ditata/dicetak, dengan pemisahan halaman dan versi guru bila dipilih'}\n\nBAGIAN LKPD YANG DIPILIH\n${sectionsText}\n\nSTANDAR ISI DAN PEDAGOGIS WAJIB\n1. Selaraskan setiap aktivitas dan soal dengan tujuan pembelajaran, topik, tingkat perkembangan audiens, dan durasi yang tersedia. Jangan menambahkan aktivitas yang tidak relevan hanya untuk memperpanjang dokumen.\n2. Gunakan bahasa yang jelas dan sesuai jenjang. Untuk mahasiswa gunakan kedalaman dan gaya akademik yang sesuai, bukan gaya anak-anak. Untuk peserta didik dengan kebutuhan khusus yang disebutkan di atas, berikan instruksi yang aksesibel dan suportif tanpa membuat asumsi yang tidak berdasar.\n3. Buat instruksi langkah demi langkah, ruang jawaban yang memadai, serta data, tabel, diagram, atau konteks nyata hanya jika relevan dengan materi. Jangan mengarang hasil eksperimen, data, kutipan, atau referensi.\n4. Variasikan soal sesuai jenis yang dipilih (${questionTypeText}) dan jumlah sasaran ${count}. Pastikan kunci jawaban, satuan, perhitungan, dan fakta diperiksa konsistensinya. Untuk pertanyaan terbuka, sediakan contoh jawaban atau rubrik, bukan kunci tunggal yang menyesatkan.\n5. Sertakan rubrik dengan kriteria yang teramati dan skala/bobot yang jelas bila rubrik dipilih. Jumlah bobot harus konsisten. Pisahkan kunci jawaban/pedoman guru dari lembar yang akan dibagikan kepada siswa.\n6. Jika memilih alat dan bahan atau eksperimen, utamakan prosedur aman sesuai usia dan fasilitas. Jangan merekomendasikan aktivitas berbahaya; tandai kebutuhan pengawasan guru bila relevan.\n7. Jika memilih referensi, gunakan sumber yang benar-benar dapat diverifikasi. Jangan membuat judul jurnal, DOI, URL, atau kutipan fiktif. Jika tidak ada sumber yang disediakan, sebutkan bagian yang perlu diverifikasi.\n8. Hindari kesalahan tata bahasa, teks bertumpuk, istilah tidak konsisten, soal ambigu, pilihan jawaban dengan lebih dari satu jawaban benar tanpa penjelasan, serta aktivitas yang tidak dapat diselesaikan dalam durasi yang ditetapkan.\n\nPENGATURAN MODE CETAK\n${isDigital ? 'Mode cetak tidak dipilih. Jangan mengubah keluaran utama menjadi lembar statis, tetapi sediakan gaya cetak sebagai pendukung hanya bila diminta.' : `${printSpec}\n- Susun hierarki judul, nomor halaman bila diperlukan, margin aman, kontras tinggi, dan ukuran huruf yang terbaca.\n- Sediakan ruang tulis yang sebanding dengan kompleksitas jawaban. Hindari pemadatan ekstrem dan pemisahan instruksi dari soal yang dirujuk.\n- Berikan halaman siswa terlebih dahulu. Letakkan kunci jawaban dan rubrik guru pada bagian terpisah yang diberi label jelas.\n- Jika engine mampu membuat HTML/kode, sertakan HTML siap cetak dengan CSS @media print sebagai keluaran tambahan bila sesuai. Jika tidak, berikan konten final dengan penanda pemisah halaman yang jelas.`}\n\nPENGATURAN MODE DIGITAL + INTERAKTIF\n${isDigital ? `- Fitur yang dipilih:\n${digitalFeaturesText}\n- Gaya antarmuka: ${visualStyle}\n- Jika engine mendukung kode, buat satu file HTML mandiri dengan CSS dan JavaScript lengkap. Jangan menggunakan backend, API key, atau layanan eksternal yang wajib agar fungsi inti berjalan.\n- Semua input, tombol, navigasi, koreksi, skor, progres, reset, dan cetak/unduh yang dipilih harus benar-benar berfungsi. Jangan membuat kontrol dekoratif.\n- Lakukan koreksi otomatis hanya untuk jawaban objektif yang mempunyai kunci pasti. Untuk uraian, gunakan rubrik atau tandai sebagai penilaian guru, bukan mengklaim penilaian otomatis yang tidak tersedia.\n- Tampilkan umpan balik yang membantu belajar, bukan sekadar benar/salah. Jangan membocorkan kunci sebelum siswa mengirim jawaban kecuali mode latihan mengizinkannya.\n- Pastikan responsif pada ponsel, tablet, dan desktop, aksesibel melalui keyboard, label input jelas, fokus terlihat, kontras cukup, dan pesan kesalahan dapat dipahami.\n- Jika ada tombol simpan, jelaskan apakah data hanya berada di sesi/perangkat saat ini. Jangan mengklaim sinkronisasi cloud atau pengiriman hasil ke guru tanpa backend nyata.\n- Sertakan tombol mulai/mulai ulang bila diperlukan, indikator penyelesaian, ringkasan hasil, serta tampilan cetak yang tidak memotong konten.` : 'Mode digital tidak dipilih. Jangan menambahkan fitur web interaktif sebagai keluaran utama.'}\n\nFORMAT PENYAJIAN\n1. Tampilkan lembar LKPD siswa yang final dan utuh.\n2. Jika dipilih, tampilkan rubrik, kunci jawaban, dan panduan guru pada bagian terpisah dengan label JANGAN DIBAGIKAN KEPADA SISWA.\n3. Tampilkan catatan adaptasi/diferensiasi dan referensi terverifikasi bila dipilih.\n4. Jangan mengklaim dokumen sudah dicetak, HTML sudah dijalankan, atau fitur sudah diuji jika tindakan itu belum dilakukan.\n\nKELUARAN UNTUK ${targetPlatformName(state.targetAI)}\n${outputInstruction}\n`;
  if (notes) prompt += `\nCATATAN TAMBAHAN PENGGUNA\n${notes}\n`;
  return prompt;
}

function buildMediaVideoPrompt(state) {
  const audience = getAudienceString(state);
  const mapel = (state.mapel === 'Lainnya' ? state.mapelManual : state.mapel) || 'Mata pelajaran sesuai topik';
  const topik = state.topik || 'Tentukan topik sesuai materi';
  const tujuan = state.tujuan || `Membantu peserta didik memahami ${topik}`;
  const type = state.jenisVideo || 'Video Penjelasan Materi (Eksplainer)';
  const duration = state.durasiVideo || '1 menit';
  const orientation = state.orientasiVideo || 'Potret (vertikal)';
  const approach = state.pendekatanVideo || 'Storyline (Karakter Konsisten)';
  const style = state.gayaVideo || 'Otomatis (AI Pilih yang Cocok)';
  const match = duration.match(/(\d+(?:[.,]\d+)?)/);
  const amount = match ? Number(match[1].replace(',', '.')) : 1;
  const totalSeconds = /menit/i.test(duration) ? Math.round(amount * 60) : Math.round(amount);
  const safeSeconds = Math.max(1, totalSeconds || 60);
  const maxClip = 8;
  const scenes = Math.ceil(safeSeconds / maxClip);
  const finalClip = safeSeconds - (scenes - 1) * maxClip;
  const narrationWords = Math.max(10, Math.round((safeSeconds / 60) * 125));
  return `Bertindaklah sebagai sutradara, penulis naskah, instructional designer, dan editor video pembelajaran. Buat paket produksi video yang siap dikerjakan, dengan semua pilihan pengguna dipertahankan.\n\nKONTEKS PRODUKSI\n- Jenjang/audiens: ${audience}\n- Mata pelajaran: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Jenis video: ${type}\n- Durasi total yang diminta: ${duration} (${safeSeconds} detik)\n- Orientasi/rasio: ${orientation}\n- Pendekatan: ${approach}\n- Gaya visual: ${style}\n- Engine tujuan: ${targetPlatformName(state.targetAI)}\n- Perkiraan narasi: sekitar ${narrationWords} kata, disesuaikan dengan tempo bicara dan kebutuhan visual.\n\nRANCANGAN SCENE WAJIB\n1. Rencanakan minimal ${scenes} scene/klip dengan durasi maksimal ${maxClip} detik per klip. Jika platform/model yang dipilih memiliki batas lebih pendek, pecah scene lebih lanjut.\n2. Untuk durasi total ${safeSeconds} detik, gunakan ${scenes - 1} klip berdurasi hingga ${maxClip} detik dan klip terakhir ${finalClip} detik, lalu sesuaikan durasi secara tepat agar total tidak meleset. Timecode harus berurutan tanpa celah atau tumpang tindih.\n3. Setiap scene berisi timecode, durasi, tujuan adegan, deskripsi visual, subjek, aksi/gerakan, komposisi, lensa/sudut kamera, gerakan kamera, pencahayaan, latar, prompt siap-tempel, negative prompt bila didukung, narasi/dialog, subtitle, efek suara, dan transisi.\n4. Untuk Storyline, buat lembar kontinuitas karakter/lokasi/pakaian/palet terlebih dahulu dan pertahankan di setiap scene. Untuk Scene-by-Scene, buat satu prompt independen untuk tiap klip. Untuk Full Script & Shot List, berikan naskah lengkap dan daftar shot. Untuk Avatar/Talking Head, tuliskan dialog, jeda, ekspresi, dan framing tanpa mengasumsikan avatar tersedia di semua engine.\n5. Mulai dengan hook, jelaskan inti materi secara bertahap, beri contoh konkret, lalu tutup dengan rangkuman atau ajakan refleksi. Pastikan semua fakta benar dan sesuai jenjang.\n6. Gunakan bahasa Indonesia untuk narasi dan subtitle. Prompt visual boleh berbahasa Inggris bila meningkatkan kompatibilitas generator, tetapi semua teks yang terlihat di layar harus dituliskan persis dalam Bahasa Indonesia.\n7. Jangan menaruh paragraf panjang sebagai teks layar. Hindari logo/watermark palsu, teks acak, perubahan wajah/karakter, transisi yang tidak mungkin, dan musik/lirik berhak cipta.\n\nPAKET OUTPUT\nA. Ringkasan konsep dan gaya visual.\nB. Naskah voice-over/dialog lengkap.\nC. Prompt kontinuitas/master.\nD. Tabel timeline semua scene dengan total durasi tepat.\nE. Prompt klip terpisah yang siap ditempel ke engine video.\nF. Subtitle/SRT sederhana dan arahan musik/efek suara.\nG. Petunjuk penyuntingan, transisi, rasio ekspor, dan checklist QC.\nJika platform tidak menghasilkan video final dari prompt teks pada mode yang dipilih, tandai keluaran sebagai paket produksi, bukan video yang telah dirender.`;
}

function buildMediaVisualPrompt(state) {
  const audience = getAudienceString(state);
  const mapel = (state.mapel === 'Lainnya' ? state.mapelManual : state.mapel) || 'Mata pelajaran';
  const topik = state.topik || 'Topik sesuai materi';
  const tujuan = state.tujuan || `Membantu audiens memahami ${topik}`;
  const type = state.jenisVisual || 'Poster Edukatif';
  const orientation = state.orientasiVisual || 'Potret (vertikal)';
  const style = state.gaya || 'Otomatis (AI Pilih yang Cocok)';
  const notes = (state.catatan || '').trim();
  return `Bertindaklah sebagai art director, desainer informasi, dan instructional designer. Buat konsep visual yang lengkap, jelas, menarik, akurat, dan sesuai jenjang.\n\nBRIEF VISUAL\n- Jenjang/audiens: ${audience}\n- Mata pelajaran: ${mapel}\n- Topik: ${topik}\n- Tujuan komunikasi/belajar: ${tujuan}\n- Jenis visual: ${type}\n- Orientasi/rasio: ${orientation}\n- Gaya visual: ${style}\n- Engine tujuan: ${targetPlatformName(state.targetAI)}\n- Catatan tambahan: ${notes || 'Tidak ada'}\n\nATURAN DESAIN\n1. Tentukan hierarki visual dengan satu fokus utama, urutan baca jelas, ruang kosong cukup, kontras memadai, dan elemen tidak bertumpuk.\n2. Untuk poster, susun judul, subjudul, 3–5 pesan utama, ilustrasi pendukung, dan ajakan/takeaway. Untuk infografis, gunakan alur/angka/label yang akurat dan tidak berlebihan. Untuk mind map, pastikan hubungan konsep terbaca. Untuk komik, susun panel berurutan dan dialog ringkas. Untuk diagram, beri label dan arah panah yang tidak ambigu. Untuk maskot, buat lembar karakter dengan tampak depan/samping, palet, ekspresi, dan atribut konsisten. Untuk big book, jelaskan halaman demi halaman.\n3. Tuliskan semua teks yang harus tampil persis dalam Bahasa Indonesia, dengan ejaan benar. Jika generator kurang akurat dalam rendering teks, minta gambar dasar tanpa teks dan berikan teks sebagai lapisan editable terpisah.\n4. Sertakan prompt gambar siap-tempel, komposisi, posisi elemen, palet warna, pencahayaan/tekstur, negative prompt, versi alt text aksesibel, dan checklist akurasi.\n5. Jangan mengarang angka, kutipan, sumber, logo, atau fakta. Jika memerlukan data yang tidak diberikan, tandai sebagai placeholder yang harus diverifikasi, bukan sebagai fakta.\n6. Pertahankan gaya dan identitas karakter antarvarian. Jangan menggabungkan banyak halaman/panel menjadi satu kolase jika pengguna membutuhkan aset terpisah.\n\nPAKET OUTPUT\nA. Konsep dan alasan desain.\nB. Teks final siap ditaruh di desain.\nC. Prompt visual utama dan negative prompt.\nD. Panduan layout per bagian.\nE. Kata kunci aset/elemen yang relevan.\nF. Alt text dan checklist pemeriksaan sebelum digunakan.`;
}

function buildMediaAudioPrompt(state) {
  const audience = getAudienceString(state);
  const mapel = (state.mapel === 'Lainnya' ? state.mapelManual : state.mapel) || 'Mata pelajaran';
  const topik = state.topik || 'Topik sesuai materi';
  const tujuan = state.tujuan || `Membantu audiens memahami ${topik}`;
  const type = state.jenisAudio || 'Lagu / Jingle Materi';
  const mood = state.nuansaAudio || 'Pop ceria';
  const notes = (state.catatan || '').trim();
  let structure;
  if (/lagu|jingle|musikalisasi/i.test(type)) {
    structure = 'Berikan konsep musik, tempo/BPM, instrumen, karakter vokal, struktur intro-verse-chorus-bridge-outro sesuai durasi, lirik orisinal, dan prompt musik siap-tempel.';
  } else if (/podcast/i.test(type)) {
    structure = 'Berikan judul, hook, rundown, naskah host/narasumber, transisi, cue audio, rangkuman, dan perkiraan durasi tiap segmen.';
  } else if (/drama|dongeng/i.test(type)) {
    structure = 'Berikan naskah lengkap, daftar karakter/pembicara, arahan ekspresi, dialog, narator, efek suara per timecode, dan petunjuk mixing.';
  } else if (/sound effect|backsound/i.test(type)) {
    structure = 'Berikan daftar cue suara per momen, durasi, intensitas, tekstur, transisi, prompt tiap efek, dan arahan loop/fade.';
  } else {
    structure = 'Berikan naskah latihan/pelafalan, target bunyi, contoh benar, kesalahan umum, jeda latihan, panduan fonetik bila relevan, dan versi naskah untuk pengajar.';
  }
  return `Bertindaklah sebagai produser audio pendidikan, penulis naskah, dan perancang pengalaman belajar berbasis suara. Buat paket audio yang siap diproduksi dan akurat secara materi.\n\nKONTEKS AUDIO\n- Jenjang/audiens: ${audience}\n- Mata pelajaran: ${mapel}\n- Topik: ${topik}\n- Tujuan pembelajaran: ${tujuan}\n- Jenis audio: ${type}\n- Nuansa/genre: ${mood}\n- Engine tujuan: ${targetPlatformName(state.targetAI)}\n- Catatan: ${notes || 'Tidak ada'}\n\nKETENTUAN PRODUKSI\n1. ${structure}\n2. Gunakan Bahasa Indonesia natural, artikulasi jelas, tempo sesuai usia, jeda yang disengaja, dan istilah pelajaran yang diucapkan dengan benar.\n3. Untuk lagu/jingle, buat lirik orisinal yang mendukung tujuan pembelajaran dan mudah diingat. Jangan menyalin lirik lagu komersial atau meniru artis tertentu. Sertakan versi lirik polos untuk ditempel ke generator musik.\n4. Untuk podcast/drama, bedakan suara tiap pembicara, jaga alur dialog, dan tandai semua efek suara. Jangan menyajikan dramatisasi sebagai fakta sejarah.\n5. Untuk audio bahasa, sertakan target bahasa, transkripsi, pelafalan, jeda pengulangan, dan arti bila diperlukan.\n6. Jangan mengklaim telah menghasilkan file audio final jika platform hanya mengeluarkan teks/prompt.\n\nPAKET OUTPUT\nA. Prompt audio siap-tempel.\nB. Naskah/lirik/dialog final.\nC. Struktur waktu dan cue.\nD. Arahan suara, genre, tempo, instrumen, dan mixing.\nE. Versi transkrip yang dapat diakses tanpa audio.`;
}

function getSuppliedPromptTemplateKey(state) {
  const mediaType = state.jenisMedia;
  const roundFor = (media) => {
    const saved = state.stage4GameOptions?.[media] || {};
    const config = STAGE4_TOURNAMENT_GAME_CONFIGS[media] || {};
    return saved.round || config.rounds?.[0] || '';
  };

  switch (mediaType) {
    case 'Presentasi Interaktif':
      return '01_Presentasi_Interaktif.txt';
    case 'Bahan Bacaan & Literasi':
      return state.jenisBacaan === 'Cerita Pendek (Fiksi)' ? '02_Bahan_Bacaan_Literasi.txt' : '';
    case 'Media Cetak & Alat Peraga':
      return state.jenisCetak === 'Kartu Flashcard Cetak' ? '03_Media_Cetak_Alat_Peraga.txt' : '';
    case 'Media Visual':
      return state.jenisVisual === 'Poster Edukatif' ? '04_Media_Visual.txt' : '';
    case 'Kuis': {
      const quizType =
        state.sumberIdeKuis === 'Pilih Ide Rekomendasi AI'
          ? state.ideKuis || ''
          : state.sumberIdeKuis === 'Pilih ide lainnya (isi manual)'
          ? state.ideKuisManual || ''
          : state.jenisKuis || '';
      const selectedQuizFormat = state.jenisKuis || quizType;
      if (selectedQuizFormat === 'Siapa Berani? (Taruhan Poin)') return '24_Kuis_Seru_Kelas.txt';
      return /^Kuis Cepat\s*\(pilihan ganda\)$/i.test(quizType) ? '05_Kuis.txt' : '';
    }
    case 'Game Edukasi':
      return state.gameEdukasiMode !== 'ready' && state.gameEdukasiMechanism === 'Cocokkan Pasangan' ? '06_Game_Edukasi.txt' : '';
    case 'Studio Bahasa':
      return state.bahasaTarget === 'Bahasa Inggris' && state.jenisLatihanBahasa === 'Dialog Listening + Soal Pemahaman'
        ? '07_Studio_Bahasa.txt'
        : '';
    case 'MPI (Multimedia Pembelajaran)':
      return state.pendekatanMpi === 'Tutorial (Materi Bertahap)' ? '08_MPI_Multimedia_Pembelajaran.txt' : '';
    case 'NotebookLM Kit':
      return state.outputNotebooklm === 'Paket Semua Fitur (Sumber + Semua Instruksi)' ? '09_NotebookLM_Kit.txt' : '';
    case 'Game COC':
      return state.jenisBabakCoc === 'Turnamen Lengkap 4 Babak' ? '10_Game_COC.txt' : '';
    case 'Family 100':
      return state.sumberIdeFamily100 === 'Pilih dari Ide Siap Pakai' &&
        state.jenisBabakFamily100 === 'Turnamen Lengkap (Face-Off → Head-to-Head)'
        ? '11_Famili_100.txt'
        : '';
    case 'Who Wants to Be a Millionaire':
      return state.jenisBabakMillionaire === 'Sesi Lengkap Hot Seat (15 Soal Berjenjang + Lifeline)'
        ? '12_Who_Wants_to_Be_a_Millionaire.txt'
        : '';
    case 'Cerdas Cermat':
      return roundFor(mediaType) === 'Turnamen Lengkap (3 Babak Klasik)' ? '13_Cerdas_Cermat.txt' : '';
    case 'Kuis Terbalik':
      return roundFor(mediaType) === 'Papan Lengkap (Semua Kategori & Babak)' ? '14_Kuis_Terbalik.txt' : '';
    case 'Sang Pengejar':
      return roundFor(mediaType) === 'Sesi Lengkap (Solo vs Seluruh Kelas)' ? '15_Sang_Pengejar.txt' : '';
    case '1 vs 100':
      return roundFor(mediaType) === 'Sesi Lengkap (Solo vs Seluruh Kelas)' ? '16_1_vs_100.txt' : '';
    case 'Deal or No Deal':
      return roundFor(mediaType) === 'Sesi Lengkap Buka Kotak' ? '17_Deal_or_No_Deal.txt' : '';
    case 'Edu Racing':
      return roundFor(mediaType) === 'Turnamen Lengkap (Kualifikasi → Grand Prix)' ? '18_Edu_Racing.txt' : '';
    case 'Misi Seru':
      return '19_Misi_Seru.txt';
    case 'Kamera Aksi':
      return state.cameraGame === 'Lampu Merah Lampu Hijau' ? '20_Kamera_Aksi.txt' : '';
    case 'XOX Edukasi':
      return roundFor(mediaType) === 'Klasik 3×3 (Menang 3 kotak segaris)' ? '21_XOX_Edukasi.txt' : '';
    case 'Game Papan Kelas':
      return roundFor(mediaType) === 'Ludo Kilat (Papan Silang, 2 Bidak)' ? '22_Game_Papan_Kelas.txt' : '';
    case 'Arkade Kelas':
      return roundFor(mediaType) === 'Terbang Lewati Gerbang (Ketuk untuk Terbang)' ? '23_Arkade_Kelas.txt' : '';
    case 'Kuis Seru Kelas':
      return roundFor(mediaType) === 'Siapa Berani? (Taruhan Poin)' ? '24_Kuis_Seru_Kelas.txt' : '';
    case 'Game Bebas':
      return state.jenisGameBebas === 'Buzzer / Adu Cepat' && state.temaAcara === 'Ice Breaker Awal Pelajaran'
        ? '25_Game_Bebas.txt'
        : '';
    case 'Tebak Lagu Materi':
      return state.tebakLaguFormat === 'Cerdas Cermat Musikal (3 Babak Lengkap)' ? '26_Tebak_Lagu_Materi.txt' : '';
    case 'Talkshow Kelas':
      return state.talkshowFormat === 'Talkshow Kelas (Host & Narasumber)' ? '27_Talkshow_Kelas.txt' : '';
    case 'Lab Virtual':
      return state.labType === 'Ubah–Amati–Simpulkan (Eksplorasi Variabel)' ? '28_Lab_Virtual.txt' : '';
    case 'Media Interaktif':
      return state.jenisInteraktif === 'Simulasi Konsep' ? '29_Media_Interaktif.txt' : '';
    case 'Media untuk IFP':
      return state.formatIfp === 'Kuis Sentuh Interaktif' ? '30_Media_untuk_IFP.txt' : '';
    case 'Media Video':
      return state.jenisVideo === 'Video Penjelasan Materi (Eksplainer)' ? '31_Media_Video.txt' : '';
    case 'Media Audio':
      return state.jenisAudio === 'Lagu / Jingle Materi' ? '32_Media_Audio.txt' : '';
    case 'Chatbot / Personal AI':
      return state.personaChatbot === 'Tokoh Sejarah / Interaktif' ? '33_Chatbot_Persona_AI.txt' : '';
    default:
      return '';
  }
}

function formatSuppliedPromptTemplate(text) {
  return String(text || '')
    .trim()
    .replace(/\s+(?=-\s)/g, '\n')
    .replace(/\s+(?=\d{1,2}\.\s)/g, '\n')
    .replace(/\s+(?=BABAK\s+\d+\s*[—–-])/g, '\n\n')
    .replace(/\s+(?=\[NASKAH\]|\[KOSAKATA\]|\[SOAL\])/g, '\n')
    .replace(
      /\s+(?=(?:===\s*BAGIAN|BAGIAN\s+[12]:|Ketentuan umum:|KETENTUAN UMUM|KELUARAN UNTUK|FORMAT KELUARAN WAJIB|TEKNIK DETEKSI GERAKAN|KETENTUAN KEAMANAN & PRIVASI|ATURAN ANTI-RUSAK|STANDAR TEKNIS))/g,
      '\n\n'
    );
}

function buildSuppliedPromptActualContext(state) {
  const mediaType = state.jenisMedia;
  const audience = getAudienceString(state);
  const subject =
    mediaType === 'Game Bebas'
      ? 'Permainan kelas / ice breaker'
      : (state.mapel === 'Lainnya' ? state.mapelManual : state.mapel) || 'Mata pelajaran sesuai pilihan pengguna';
  const topic =
    mediaType === 'Game Bebas'
      ? state.temaAcara || 'Ice Breaker Awal Pelajaran'
      : state.topik || 'Topik sesuai pilihan pengguna';
  const objective = state.tujuan || 'Gunakan tujuan pembelajaran yang telah ditetapkan di bagian prompt utama.';
  const target = targetPlatformName(state.targetAI);
  const settings = [];
  const add = (label, val) => {
    if (val !== undefined && val !== null && String(val).trim()) {
      settings.push(`- ${label}: ${String(val).trim()}`);
    }
  };
  const saved = state.stage4GameOptions?.[mediaType] || {};
  const config = STAGE4_TOURNAMENT_GAME_CONFIGS[mediaType] || {};
  const stageRound = saved.round || config.rounds?.[0] || '';
  const stageDifficulty = saved.difficulty || '';
  const stageCount = saved.count || '';

  switch (mediaType) {
    case 'Presentasi Interaktif':
      add('Perkiraan jumlah slide yang dipilih', state.jumlahSlide || 'menyesuaikan dengan materi dan struktur, seperti template sumber');
      add('Format presentasi yang dipilih', state.formatPresentasi || 'ikuti format yang sudah dipilih di aplikasi');
      break;
    case 'Bahan Bacaan & Literasi':
      add('Jenis bacaan yang dipilih', state.jenisBacaan || 'Cerita Pendek (Fiksi)');
      add('Panjang bacaan yang dipilih', state.panjangTeks || 'Sedang (~300 kata)');
      break;
    case 'Media Cetak & Alat Peraga':
      add('Jenis cetak', state.jenisCetak || 'Kartu Flashcard Cetak');
      add('Orientasi', state.orientasiCetak || 'Potret (vertikal)');
      add('Gaya visual', state.gayaCetak || 'Otomatis (AI Pilih yang Cocok)');
      add('Jumlah kartu/item bila diisi', state.jumlahKartu || '8 sebagai default template jika kolom jumlah kosong');
      break;
    case 'Media Visual':
      add('Jenis visual', state.jenisVisual || 'Poster Edukatif');
      add('Orientasi/rasio', state.orientasiVisual || 'Potret (vertikal)');
      add('Gaya visual', state.gaya || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'Kuis':
      add('Jenis kuis', state.jenisKuis || 'Kuis Cepat (pilihan ganda)');
      add('Jumlah soal bila diisi', state.jumlahSoalKuis || '8 sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.tingkatKesulitan || 'Sedang');
      break;
    case 'Game Edukasi':
      add('Mode game', state.gameEdukasiMode || 'topic');
      add('Mekanisme game', state.gameEdukasiMechanism || 'Cocokkan Pasangan');
      add('Jumlah pasangan/item bila diisi', state.gameEdukasiCount || '8 pasangan sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.gameEdukasiDifficulty || 'Sedang');
      add('Gaya visual', state.gameEdukasiStyle || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'Studio Bahasa':
      add('Bahasa target', state.bahasaTarget || 'Bahasa Inggris');
      add('Jenis latihan', state.jenisLatihanBahasa || 'Dialog Listening + Soal Pemahaman');
      add('Jumlah soal/skenario bila diisi', state.bahasaJumlah || '6 sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.tingkatKesulitanBahasa || 'Sedang');
      add('Gaya visual', state.gayaBahasa || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'MPI (Multimedia Pembelajaran)':
      add('Pendekatan MPI', state.pendekatanMpi || 'Tutorial (Materi Bertahap)');
      add('Tingkat kesulitan', state.tingkatKesulitanMpi || 'Sedang');
      add('Narasi suara', state.mpiNarasi ? 'aktif' : 'tidak dipilih');
      add('Gamifikasi', state.mpiGamifikasi ? 'aktif' : 'tidak dipilih');
      break;
    case 'NotebookLM Kit':
      add('Output NotebookLM', state.outputNotebooklm || 'Paket Semua Fitur (Sumber + Semua Instruksi)');
      add('Tingkat kesulitan', state.tingkatKesulitanNotebooklm || 'Sedang');
      break;
    case 'Game COC':
      add('Jenis babak', state.jenisBabakCoc || 'Turnamen Lengkap 4 Babak');
      add('Jumlah soal per babak bila diisi', state.jumlahSoalKuis || '5 per babak sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.tingkatKesulitanCoc || 'Sedang');
      break;
    case 'Family 100':
      add('Sumber ide', state.sumberIdeFamily100);
      add('Jenis babak', state.jenisBabakFamily100 || 'Turnamen Lengkap (Face-Off → Head-to-Head)');
      add('Jumlah pertanyaan per babak', '5 sesuai template sumber');
      add('Jumlah soal target total bila diisi', state.jumlahSoalFamily100 || 'gunakan jumlah yang sesuai format dan template');
      add('Tingkat kesulitan', state.tingkatKesulitanFamily100 || 'Sedang');
      break;
    case 'Who Wants to Be a Millionaire':
      add('Jenis sesi', state.jenisBabakMillionaire || 'Sesi Lengkap Hot Seat (15 Soal Berjenjang + Lifeline)');
      add('Jumlah soal bila diisi', state.millionaireCount || '15 sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.tingkatKesulitanMillionaire || 'Sedang');
      break;
    case 'Cerdas Cermat':
    case 'Kuis Terbalik':
    case 'Sang Pengejar':
    case '1 vs 100':
    case 'Deal or No Deal':
    case 'Edu Racing':
      add('Jenis babak/sesi', stageRound || 'gunakan format lengkap sesuai template sumber');
      add('Jumlah soal bila diisi', stageCount || 'gunakan jumlah default pada template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', stageDifficulty || 'Sedang');
      if (mediaType === 'Edu Racing') add('Tema kendaraan', saved.theme || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'Misi Seru':
      add('Tema misi yang dipilih', state.misiTheme || 'Otomatis (AI Pilih Tema yang Cocok)');
      add('Jumlah soal/misi bila diisi', state.misiCount || '8 sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.misiDifficulty || 'Sedang');
      add('Gaya visual', state.misiStyle || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'Kamera Aksi':
      add('Jenis game kamera', state.cameraGame || 'Lampu Merah Lampu Hijau');
      add('Jumlah ronde bila diisi', state.cameraCount || '8 sesuai template sumber jika kolom jumlah kosong');
      add('Tingkat kesulitan', state.cameraDifficulty || 'Sedang');
      add('Gaya visual', state.cameraStyle || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'XOX Edukasi':
    case 'Game Papan Kelas':
    case 'Arkade Kelas':
    case 'Kuis Seru Kelas': {
      const defaultCount =
        mediaType === 'XOX Edukasi'
          ? '9 soal sesuai template sumber jika jumlah kosong'
          : mediaType === 'Game Papan Kelas' || mediaType === 'Arkade Kelas'
          ? '20 soal bank sesuai template sumber jika jumlah kosong'
          : '10 soal sesuai template sumber jika jumlah kosong';
      add('Mode/format yang dipilih', stageRound || 'ikuti format pada template sumber');
      add('Jumlah soal/petak/level', stageCount || defaultCount);
      add('Tingkat kesulitan', stageDifficulty || 'Sedang');
      add('Gaya visual', state.gaya || 'Otomatis (AI Pilih yang Cocok)');
      add('Narasi suara', saved.narration ? 'aktif' : 'tidak dipilih');
      add('Gamifikasi tambahan', saved.gamification ? 'aktif' : 'tidak dipilih');
      break;
    }
    case 'Game Bebas':
      add('Rentang usia aktual', state.rentangUsia || 'Anak-anak (TK-SD)');
      add('Tema/judul acara aktual', state.temaAcara || 'Ice Breaker Awal Pelajaran');
      add('Jenis game aktual', state.jenisGameBebas || 'Buzzer / Adu Cepat');
      add('Tingkat kesulitan', state.tingkatKesulitanGameBebas || 'Sedang');
      break;
    case 'Tebak Lagu Materi':
      add('Jenis kuis musik', state.tebakLaguFormat || 'Cerdas Cermat Musikal (3 Babak Lengkap)');
      add('Tingkat kesulitan', state.tebakLaguDifficulty || 'Sedang');
      add('Mode audio', state.tebakLaguAudioMode || 'Tanpa audio eksternal, gunakan petunjuk teks');
      add('Jumlah soal/putaran', state.tebakLaguCount || '8 sesuai template sumber jika kolom jumlah kosong');
      add('Narasi/petunjuk suara', state.tebakLaguNarration ? 'aktif' : 'tidak dipilih');
      add('Gamifikasi', state.tebakLaguGamification ? 'aktif' : 'tidak dipilih');
      break;
    case 'Talkshow Kelas':
      add('Jenis acara', state.talkshowFormat || 'Talkshow Kelas (Host & Narasumber)');
      add('Tingkat kesulitan', state.talkshowDifficulty || 'Sedang');
      add('Jumlah pertanyaan/penampil/reporter', state.talkshowCount || '6 sesuai template sumber jika kolom jumlah kosong');
      add('Narasi/cue host', state.talkshowNarration ? 'aktif' : 'tidak dipilih');
      add('Timer/rundown/rubrik apresiasi', state.talkshowGamification ? 'aktif' : 'tidak dipilih');
      break;
    case 'Lab Virtual':
      add('Jenis/alur lab', state.labType || 'Ubah–Amati–Simpulkan (Eksplorasi Variabel)');
      add('Tingkat kesulitan', state.labDifficulty || 'Sedang');
      add('Gaya visual', state.labStyle || 'Otomatis (AI Pilih yang Cocok)');
      add('Jumlah percobaan/skenario', state.labCount || '3 skenario sesuai template sumber jika kolom jumlah kosong');
      add('Narasi suara', state.labNarration ? 'aktif' : 'tidak dipilih');
      add('Gamifikasi', state.labGamification ? 'aktif' : 'tidak dipilih');
      break;
    case 'Media Interaktif':
      add('Bentuk interaksi utama', state.jenisInteraktif || 'Simulasi Konsep');
      add('Gaya visual', state.gaya || 'Otomatis (AI Pilih yang Cocok)');
      add('Narasi suara', state.narasiSuaraInteraktif ? 'aktif' : 'tidak dipilih');
      add('Gamifikasi', state.gamifikasiInteraktif ? 'aktif' : 'tidak dipilih');
      add('Umpan balik langsung', state.feedbackInteraktif ? 'aktif' : 'tidak dipilih');
      break;
    case 'Media untuk IFP':
      add('Jenis media IFP', state.formatIfp || 'Kuis Sentuh Interaktif');
      add('Gaya visual', state.gayaIfp || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'Media Video':
      add('Jenis video', state.jenisVideo || 'Video Penjelasan Materi (Eksplainer)');
      add('Durasi', state.durasiVideo || '1 menit');
      add('Orientasi/rasio', state.orientasiVideo || 'Potret (vertikal)');
      add('Pendekatan produksi', state.pendekatanVideo || 'Storyline (Karakter Konsisten)');
      add('Gaya visual', state.gayaVideo || 'Otomatis (AI Pilih yang Cocok)');
      break;
    case 'Media Audio':
      add('Jenis audio', state.jenisAudio || 'Lagu / Jingle Materi');
      add('Nuansa/genre', state.nuansaAudio || 'Pop ceria');
      break;
    case 'Chatbot / Personal AI':
      add('Peran chatbot', state.personaChatbot || 'Teman Belajar (Tutor Ramah)');
      add('Nama karakter/peran', state.namaPersonaChatbot || 'ditentukan sesuai topik bila kosong');
      add('Pola komunikasi', state.gayaPercakapanChatbot || 'Bertahap dengan contoh');
      break;
  }

  const sourceDefaultRule =
    'Jika kolom jumlah pada aplikasi benar-benar dibiarkan kosong, gunakan jumlah/default yang ditentukan di template sumber. Jika pengguna mengisi jumlah secara eksplisit, gunakan jumlah yang dipilih pengguna. Pertahankan semua aturan struktur, mekanik, teknis, keamanan, format keluaran, dan isi pada template sumber.';
  return `=== DATA AKTUAL APLIKASI — TAMBAHAN, BUKAN PENGGANTI TEKS TEMPLATE ===\n- Jenjang/audiens aktual: ${audience}\n- Mata pelajaran/bidang aktual: ${subject}\n- Topik/materi aktual: ${topic}\n- Tujuan pembelajaran aktual: ${objective}\n- Platform tujuan yang dipilih di aplikasi: ${target}\n${settings.join('\n')}\n\nATURAN INTEGRASI: Teks template sumber di atas dipertahankan. Gunakan konteks aktual aplikasi untuk menggantikan nilai contoh jenjang, mata pelajaran, topik, dan tujuan pembelajaran tanpa menulis ulang aturan atau mekanik dalam template. ${sourceDefaultRule} Bila label platform di template berbeda dari pilihan platform aktual, pertahankan teks label sumber tetapi susun hasil agar kompatibel dengan platform aktual yang dipilih. Jangan menghapus prompt utama yang sudah disusun aplikasi.\n`;
}

function applyEngineCompatibilityLayer(prompt, targetAI, jenisMedia, state) {
  const engine = getEngineProfile(targetAI);
  let output = String(prompt || '').trim();
  output += '\n\n=== ENGINE ADAPTER FINAL — PRIORITAS FORMAT ===\n';
  output += `Platform tujuan: ${targetPlatformName(targetAI)}\n`;
  output += `Jenis media yang dipilih: ${jenisMedia || 'Media pembelajaran'}\n`;
  output += `Profil kemampuan engine: ${engine.description}.\n`;
  output += `Instruksi keluaran final: ${getEngineAdapterInstruction(targetAI, jenisMedia, state)}\n`;
  output += 'Aturan validasi akhir:\n';
  output += '1. Bagian ini menjadi prioritas jika format keluaran bertentangan dengan instruksi sebelumnya. Jangan menghilangkan tujuan, jenjang, topik, atau opsi pengguna.\n';
  output += '2. Berikan hasil konkret dan lengkap dalam format yang dapat digunakan pada platform tujuan, bukan hanya penjelasan umum.\n';
  output += '3. Jangan mengklaim telah membuat file, gambar, audio, video, mengunggah lampiran, menghubungkan API, atau menguji kode kecuali tindakan itu benar-benar dilakukan oleh platform.\n';
  output += '4. Jika kemampuan platform tidak mendukung produk secara langsung, berikan keluaran pendamping paling dekat yang kompatibel dan nyatakan batasannya secara singkat.\n';
  output += '5. Untuk kode, jangan gunakan tombol palsu, placeholder sebagai fitur final, API key di frontend, atau dependensi eksternal tanpa penjelasan. Pastikan semua kontrol inti memiliki fungsi nyata.\n';
  return output;
}

export function generateFinalPrompt(state) {
  if (!state.jenisMedia || !state.targetAI) {
    throw new Error('Jenis media dan engine tujuan wajib dipilih.');
  }

  const mapelFinal = state.mapel === 'Lainnya' ? state.mapelManual : state.mapel;
  const gaya =
    state.jenisMedia === 'Media untuk IFP'
      ? state.gayaIfp
      : state.jenisMedia === 'Media Video'
      ? state.gayaVideo
      : state.gaya;
  const catatan = (state.catatan || '').trim();
  const isUniversity = state.jenjangKategori === 'Perguruan Tinggi';
  const audienceLevel = getAudienceString(state);
  const audienceWord = isUniversity ? 'mahasiswa' : 'peserta didik';
  const faseStr =
    state.jenisMedia === 'Game Bebas'
      ? state.rentangUsia
      : `${state.jenjang || 'Semua Jenjang'} (${getFaseByClass(state.jenjang, state.jenjangKategori, state.programPerguruanTinggi)})`;

  let prompt = '';

  if (state.jenisMedia === 'LKPD') {
    prompt = buildLKPDPrompt(state);
  } else if (state.jenisMedia === 'Storyboard') {
    const storyboardOutput = state.storyboardOutput || 'Storyboard langsung dengan gambar';
    const storyboardType = state.storyboardType || 'Storyboard video pembelajaran';
    const totalSeconds = getStoryboardTotalSeconds(state) || 300;
    const minScenes = Math.ceil(totalSeconds / 8);
    const timing = state.storyboardTiming || 'Sesuai aktivitas dan narasi';
    const visualStyle = state.storyboardStyle || 'Otomatis sesuai materi';
    const aspect = state.storyboardAspect || 'Lanskap 16:9';
    const camera = state.storyboardCamera || 'Otomatis sesuai adegan';
    const characterMode = state.storyboardCharacterMode || 'Otomatis sesuai cerita';
    const characterDetails = (state.storyboardCharacterDetails || '').trim() || 'Buat karakter sesuai alur dan jenjang';
    const locationDetails = (state.storyboardLocation || '').trim() || 'Tentukan lokasi yang relevan dengan materi dan alur';
    const storyboardExtras = state.storyboardExtras || [];
    const mapelStoryboard = mapelFinal || (isUniversity ? 'Mata kuliah sesuai topik' : 'Mata pelajaran sesuai topik');
    const topikStoryboard = state.topik || 'Tentukan topik berdasarkan konteks materi';
    const tujuanStoryboard = state.tujuan || `Jelaskan ${topikStoryboard} secara jelas dan sesuai kebutuhan ${audienceWord}`;

    prompt = `Bertindaklah sebagai sutradara, penulis naskah, storyboard artist, dan perancang media pendidikan. Buat rancangan ${storyboardType.toLowerCase()} yang runtut, mudah diproduksi, dan sesuai dengan konteks pembelajaran atau cerita berikut.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelStoryboard}\n- Topik: ${topikStoryboard}\n- Tujuan: ${tujuanStoryboard}\n- Jenis storyboard: ${storyboardType}\n- Format hasil yang dipilih: ${storyboardOutput}\n- Durasi total media: ${formatMIMDuration(totalSeconds)} (${totalSeconds} detik)\n- Jumlah scene minimum: ${minScenes}\n- Batas durasi scene: maksimal 8 detik per scene\n- Pembagian durasi: ${timing}\n- Gaya visual: ${visualStyle}\n- Rasio gambar: ${aspect}\n- Arahan kamera: ${camera}\n- Pengaturan karakter: ${characterMode}\n- Deskripsi karakter: ${characterDetails}\n- Lokasi/latar: ${locationDetails}\n- Elemen tambahan: ${storyboardExtras.length ? storyboardExtras.join(', ') : 'Elemen utama scene saja'}\n\nATURAN DURASI DAN TIMELINE WAJIB\n1. Setiap scene berdurasi maksimal 8 detik, tidak boleh ada satu pun scene yang melebihi batas ini.\n2. Jumlah scene minimal adalah ${minScenes}. Boleh lebih banyak bila alur membutuhkan adegan yang lebih pendek.\n3. Durasi seluruh scene harus berjumlah tepat ${totalSeconds} detik. Gunakan durasi scene dalam detik bulat, atur variasinya agar total tepat, dan jangan membulatkan total media secara sembarangan.\n4. Susun timecode berurutan tanpa jeda atau tumpang tindih, misalnya 00:00–00:08 lalu 00:08–00:16.\n5. Bagi adegan berdasarkan aksi, perubahan visual, atau ide yang masuk akal. Jangan memadatkan terlalu banyak aksi dalam satu scene hanya untuk mengurangi jumlah scene.\n\nKONTINUITAS VISUAL\n- Buat lembar referensi karakter terlebih dahulu, termasuk nama, ciri wajah, rambut, pakaian, warna, proporsi, sifat, dan atribut yang mudah dikenali.\n- Pertahankan desain karakter, pakaian, lokasi, palet warna, dan gaya ilustrasi pada seluruh scene.\n- Setiap gambar scene harus berdiri sendiri. Jangan gabungkan semua scene menjadi satu kolase gambar jika yang diminta adalah storyboard langsung dengan gambar per scene.\n- Sesuaikan komposisi, pencahayaan, dan detail visual dengan rasio ${aspect}.\n\nFORMAT INFORMASI WAJIB PADA SETIAP SCENE\n1. Nomor dan judul scene.\n2. Timecode mulai–selesai dan durasi scene dalam detik.\n3. Gambar/frame visual tersendiri atau prompt gambar khusus scene.\n4. Karakter yang muncul dan posisi/aksi masing-masing.\n5. Narasi kegiatan, yaitu apa yang benar-benar terlihat terjadi dalam adegan.\n6. Narasi suara atau dialog jika dipilih dan relevan, dengan teks yang pas untuk durasi scene.\n7. Sudut/gerakan kamera dan komposisi.\n8. Teks layar/subtitle bila dipilih.\n9. Efek suara, musik, dan transisi bila dipilih.\n10. Prompt gambar per scene dengan deskripsi karakter, latar, aksi, komposisi, pencahayaan, gaya, rasio, dan larangan perubahan karakter.\n11. Petunjuk gerak/animasi bila dipilih.\n\nALUR CERITA\nBuat pembukaan yang menarik, perkembangan adegan yang logis, bagian inti yang menjelaskan atau mengembangkan topik, dan penutup yang jelas. Untuk materi faktual, jangan mengarang fakta. Gunakan bahasa yang sesuai jenjang, hindari narasi yang lebih panjang daripada waktu bicara yang tersedia, dan jaga kesinambungan antar-scene.\n`;

    if (storyboardOutput === 'Prompt saja') {
      prompt += `\nMODE KELUARAN: PAKET PROMPT SAJA\nJangan membuat storyboard final dan jangan menghasilkan gambar final. Keluarkan paket prompt siap salin yang terdiri atas: (1) prompt induk untuk menjaga gaya dan kontinuitas, (2) referensi karakter dan lokasi, (3) prompt per scene lengkap dengan timecode, durasi, karakter, narasi kegiatan, arahan kamera, dan prompt gambar, serta (4) catatan kesinambungan. Paket prompt harus cukup lengkap agar dapat digunakan untuk membuat storyboard pada tahap berikutnya. Target penggunaan: ${targetPlatformName(state.targetAI)} atau generator gambar/video yang kompatibel.\n`;
    } else {
      prompt += `\nMODE KELUARAN: STORYBOARD FINAL DENGAN GAMBAR\nBuat storyboard final berurutan. Tampilkan satu panel gambar terpisah untuk setiap scene, lalu tempatkan informasi produksinya di bawah atau di samping panel tersebut. Jika platform mendukung pembuatan gambar, hasilkan ilustrasi untuk setiap scene, bukan satu gambar kolase yang mewakili seluruh scene. Jika platform tidak dapat menghasilkan gambar langsung, jangan berpura-pura bahwa gambar telah dibuat. Sebagai gantinya, berikan prompt gambar spesifik untuk setiap scene dan tandai dengan jelas sebagai prompt visual. Jangan mengurangi jumlah scene yang diperlukan untuk memenuhi durasi total.\n\nKELUARAN UNTUK ${targetPlatformName(state.targetAI)}\n${getEngineAdapterInstruction(state.targetAI, state.jenisMedia, state)}\n`;
    }
    if (catatan) prompt += `\nCATATAN TAMBAHAN\n${catatan}\n`;
  } else if (state.jenisMedia === 'Storybook') {
    const bookOutput = state.storybookOutput || 'Buku lengkap dengan ilustrasi';
    const bookType = state.storybookType || 'Picture Book atau buku cerita bergambar';
    const pageMode = state.storybookPages || '8';
    const pageCount = pageMode === 'custom' ? Math.max(1, Math.min(100, parseInt(state.storybookCustomPages || '12', 10) || 12)) : Number(pageMode);
    const bookStyle = state.storybookStyle || 'Otomatis sesuai materi';
    const bookFormat = state.storybookFormat || 'Potret A4';
    const bookLayout = state.storybookLayout || 'Ilustrasi besar dengan teks di bawah';
    const characterMode = state.storybookCharacterMode || 'Buat otomatis';
    const characterCount = state.storybookCharacterCount || '2';
    const characterDetails = (state.storybookCharacterDetails || '').trim() || 'Buat karakter sesuai cerita';
    const writingStyle = state.storybookWritingStyle || 'Narasi dan dialog seimbang';
    const textDensity = state.storybookTextDensity || 'Sedang';
    const bookExtras = state.storybookExtras || [];
    const mapelBook = mapelFinal || (isUniversity ? 'Mata kuliah sesuai topik' : 'Mata pelajaran sesuai topik');
    const topikBook = state.topik || 'Tentukan topik berdasarkan konteks materi';
    const tujuanBook = state.tujuan || `Susun cerita yang memperkenalkan dan mengembangkan ${topikBook} secara sesuai jenjang`;

    prompt = `Bertindaklah sebagai penulis buku cerita, editor, ilustrator buku, dan perancang literasi. Buat ${bookType.toLowerCase()} yang utuh, bukan sekadar outline atau daftar ide. Buku harus memiliki alur yang masuk akal, karakter yang konsisten, teks yang sesuai pembaca, dan ilustrasi yang benar-benar mendukung adegan pada setiap halaman.\n\nKONTEKS BUKU\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelBook}\n- Topik: ${topikBook}\n- Tujuan: ${tujuanBook}\n- Jenis buku: ${bookType}\n- Format hasil: ${bookOutput}\n- Jumlah halaman isi: ${pageCount}\n- Gaya ilustrasi: ${bookStyle}\n- Ukuran/orientasi: ${bookFormat}\n- Komposisi halaman: ${bookLayout}\n- Pengaturan karakter: ${characterMode}\n- Jumlah karakter utama: ${characterMode === 'Karakter khusus' ? characterCount : 'Ditentukan sesuai cerita'}\n- Deskripsi karakter: ${characterMode === 'Karakter khusus' ? characterDetails : 'Buat referensi karakter yang cocok dengan alur'}\n- Gaya penulisan: ${writingStyle}\n- Kepadatan teks per halaman: ${textDensity}\n- Elemen tambahan: ${bookExtras.length ? bookExtras.join(', ') : 'Isi buku dan ilustrasi utama'}\n\nSTRUKTUR BUKU WAJIB\n1. Buat referensi karakter terlebih dahulu. Catat nama, ciri wajah, rambut, pakaian, proporsi, warna, sifat, serta atribut unik. Gunakan desain yang sama pada semua halaman.\n2. Jika dipilih, buat sampul depan dengan judul yang mudah dibaca, ilustrasi utama, dan komposisi sesuai ukuran buku.\n3. Buat tepat ${pageCount} halaman isi. Setiap halaman memiliki nomor, teks cerita yang lengkap, dan ilustrasi yang menggambarkan peristiwa pada halaman tersebut.\n4. Pastikan alur mempunyai pembukaan, perkembangan konflik atau pertanyaan, penyelesaian, dan penutup. Jangan mengulang halaman hanya untuk memenuhi jumlah halaman.\n5. Jika dipilih, tambahkan halaman judul, profil karakter, glosarium, pertanyaan pemahaman, aktivitas setelah membaca, refleksi, dan/atau daftar referensi.\n6. Jika dipilih, buat sampul belakang dengan sinopsis singkat yang tidak membocorkan seluruh akhir cerita.\n\nATURAN TEKS DAN ILUSTRASI\n- Sesuaikan kosakata, panjang kalimat, kompleksitas ide, dan kedalaman materi dengan jenjang/audiens. Untuk mahasiswa, gunakan gaya yang matang dan tidak kekanak-kanakan.\n- Setiap halaman harus mempunyai deskripsi ilustrasi yang spesifik dan relevan, bukan menggunakan gambar yang sama berulang kali.\n- Pertahankan gaya ilustrasi, palet warna, karakter, pakaian, dan lokasi agar konsisten di seluruh buku.\n- Pisahkan teks cerita dari gambar agar teks tetap dapat diedit. Hindari tulisan acak atau teks panjang yang dirender langsung di dalam ilustrasi. Judul sampul boleh dimasukkan jika hasil teks pada gambar dapat dibaca.\n- Untuk cerita nonfiksi atau berbasis sains/sejarah, jaga ketepatan fakta. Jangan mengarang kutipan, sumber, atau referensi.\n- Jika jenisnya Wordless Picture Book, cerita disampaikan melalui urutan gambar tanpa teks narasi, kecuali judul atau label yang memang diperlukan.\n`;

    if (bookOutput === 'Naskah dan prompt ilustrasi') {
      prompt += `\nMODE KELUARAN: NASKAH + PROMPT ILUSTRASI\nJangan membuat ilustrasi final. Berikan naskah lengkap halaman demi halaman, lalu prompt gambar terpisah untuk sampul dan setiap halaman. Setiap prompt harus menjelaskan karakter, latar, aksi, ekspresi, komposisi, palet warna, gaya ${bookStyle}, dan rasio ${bookFormat}. Sertakan negative prompt atau larangan visual bila membantu konsistensi. Pastikan jumlah halaman isi tepat ${pageCount}.\n`;
    } else {
      prompt += `\nMODE KELUARAN: BUKU LENGKAP DENGAN ILUSTRASI\nHasilkan buku akhir dengan teks yang terpisah dan ilustrasi individual untuk sampul serta setiap halaman isi. Jangan hanya membuat satu kolase untuk seluruh buku. Setiap ilustrasi harus cocok dengan teks halaman yang bersangkutan dan mengikuti lembar referensi karakter. Jika platform tidak dapat membuat gambar langsung, nyatakan batasannya dan berikan prompt ilustrasi lengkap untuk setiap halaman, tanpa mengklaim gambar sudah dihasilkan.\n\nKELUARAN UNTUK ${targetPlatformName(state.targetAI)}\n${getEngineAdapterInstruction(state.targetAI, state.jenisMedia, state)}\n`;
    }
    if (catatan) prompt += `\nCATATAN TAMBAHAN\n${catatan}\n`;
  } else if (['Lab Virtual', 'Game Edukasi', 'Tebak Lagu Materi', 'Talkshow Kelas', 'Misi Seru', 'Kamera Aksi'].includes(state.jenisMedia)) {
    prompt = buildExperienceMediaPrompt(state);
  } else if (
    state.jenisMedia === 'Game COC' ||
    state.jenisMedia === 'Who Wants to Be a Millionaire' ||
    STAGE4_TOURNAMENT_GAME_TYPES.includes(state.jenisMedia)
  ) {
    prompt = buildStage4TournamentGamePrompt(state);
  } else if (state.jenisMedia === 'Family 100') {
    const mapelStr = mapelFinal || 'Pendidikan Pancasila';
    const kelasStr = state.jenjang || 'Kelas 6';
    const topikStr = state.topik || 'Aturan, hak, dan kewajiban di rumah serta sekolah';
    const defaultLogoUrl = 'https://static.wikia.nocookie.net/logopedia/images/2/24/New_Family_100.png/revision/latest?cb=20260105140911';

    if (state.sumberIdeFamily100 === 'Buat Ide Sendiri') {
      const jmlSoal = (state.jumlahSoalFamily100 || '').trim() || '10';
      const poinStr = (state.family100PoinList || '').trim() || '100, 80, 60, 40, 20';
      const tim1 = (state.family100Tim1 || '').trim() || 'TIM 1';
      const tim2 = (state.family100Tim2 || '').trim() || 'TIM 2';
      const logoUrl = (state.family100LogoUrl || '').trim() || defaultLogoUrl;
      const overlayDurasi =
        (state.family100OverlayDuration || '').trim() ||
        '± 1,4 detik untuk benar, ± 1,1 detik untuk salah, ± 2 detik untuk salah ketiga';
      const mapelDanKelas =
        state.jenjangKategori === 'Perguruan Tinggi'
          ? `${mapelStr} (${state.programPerguruanTinggi || 'Perguruan Tinggi'} ${kelasStr})`
          : `${mapelStr} ${kelasStr}`;
      const tujuanLine = (state.tujuan || '').trim()
        ? `- Tujuan pembelajaran: [${state.tujuan.trim()}]\n`
        : '';
      const cakupanStr = (state.detailCakupanFamily100 || '').trim()
        ? `Cakupan sub-materi soal wajib meliputi:\n${state.detailCakupanFamily100
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .map((l) => `- ${l}`)
            .join('\n')}\n`
        : '';
      const platformDisplay = String(state.targetAI || 'Claude').trim() || 'Claude';

      prompt = `Peran: Bertindaklah sebagai Full-Stack Web Developer dan desainer UI/UX media pembelajaran interaktif profesional.
Tugas: Buatlah aplikasi game kuis web interaktif Family 100 berbasis single file HTML (HTML, CSS, dan JS terintegrasi). Game dimainkan di kelas lewat proyektor atau IFP: 2 tim bertanding dan guru bertindak sebagai operator.

1. Isian
- Mata pelajaran dan kelas: [${mapelDanKelas}]
- Topik: [${topikStr}]
${tujuanLine}- Jumlah soal: [${jmlSoal}], masing-masing 5 jawaban bernilai [${poinStr}] poin
- Nama tim: [${tim1}] dan [${tim2}]
- URL logo: [${logoUrl}]
- Durasi tanda ✔/✖ satu layar: [${overlayDurasi}]

2. Desain visual (harus presisi)
- Tema dan CSS (:root). Latar radial dan linear biru elektrik malam gelap (#06104d ke #1038b6) dengan gridlines tipis transparan dan aksen lingkaran emas. Palet: Navy #07175d, Blue #123fd3, Gold #ffc928, Cream #fffced, Red #ff3d4f. Font: "Fira Sans", sans-serif dan "Space Mono", monospace untuk angka dan skor.
- Header (.topbar), tiga bagian sejajar:
  * Kiri: logo Family 100 dalam kotak transparan rounded, tag <img> dengan URL logo di atas dan onerror="this.style.display='none'". Sediakan teks cadangan "FAMILY 100" yang muncul saat logo gagal dimuat.
  * Tengah: judul huruf besar tebal putih [FAMILY 100 – ${mapelDanKelas.toUpperCase()}], di bawahnya pill badge rounded berlatar biru tua/hitam dengan teks emas [TEMA: ${topikStr.toUpperCase()}].
  * Kanan: box "SOAL" berisi nomor soal (#questionNumber) bergaya "1 / ${jmlSoal}", Space Mono emas, border tipis rounded.
- Arena utama, tiga kolom:
  * Kiri (Panel ${tim1}): saat aktif, pill kuning terang "SEDANG BERMAIN" berteks hitam tebal di paling atas; border emas tebal #ffc928 dengan glow emas bertingkat. Isi panel: nama tim (${tim1}), label "SKOR", skor 3D besar emas, label "KESALAHAN", dan 3 bulatan ❌.
  * Tengah (papan kuis): container rounded besar berborder emas tebal dengan inner glow biru. Bagian atas: teks pertanyaan tebal putih di tengah. Bagian bawah: 5 kartu jawaban bertumpuk mendatar, masing-masing berisi lingkaran nomor di kiri, teks jawaban di tengah (tersembunyi sebelum dibuka), dan poin (${poinStr}) di kanan. Kartu memakai animasi 3D flip (rotateX) saat jawaban tertebak.
  * Kanan (Panel ${tim2}): struktur sama dengan ${tim1}. Saat tidak aktif, border tidak menyala dan pill "SEDANG BERMAIN" disembunyikan.
- Panel Kontrol Guru (bawah layar). Label "KONTROL GURU" tebal putih di kiri. Kolom teks putih #answerInput dengan placeholder "Ketik jawaban peserta di sini...", dropdown manual "Jawaban 1" sampai "Jawaban 5", lalu tombol: Cari (Cek), Cek / Benar Manual, Salah / ❌, Ganti Tim, Reset X, Buka Semua, Soal Berikutnya, Reset Game. Tambahkan dua tombol kecil di pojok kanan bawah panel: Musik ON/OFF dan Efek ON/OFF.

3. Logika permainan
- Cek jawaban otomatis dengan tanda satu layar:
  * Jawaban cocok dengan kata kunci: kartu terbuka dengan flip, poin masuk ke tim aktif, lalu muncul overlay hijau satu layar dengan ✔ raksasa dan tulisan "BENAR! Tim X +poin", disertai efek suara benar.
  * Jawaban tidak cocok, atau jawaban yang sudah terbuka diucapkan lagi: otomatis dihitung salah. Tambahkan satu tanda kesalahan, tampilkan overlay merah satu layar dengan ✖ raksasa, disertai efek suara salah. Jangan hanya menampilkan teks status.
  * Tombol Cek / Benar Manual lewat dropdown juga menampilkan overlay ✔. Tombol Salah / ❌ menampilkan overlay ✖ yang sama.
  * Selama overlay tampil, semua kontrol terkunci agar tidak terjadi klik ganda. Setelah overlay hilang, fokus kembali ke kolom jawaban (#answerInput).
  * Jika satu jawaban cocok dengan lebih dari satu kartu, jangan menebak: tampilkan pesan agar guru memilih lewat dropdown.
- Giliran dan kesalahan:
  * Otomatis ganti tim saat 3 kali salah (3 strikes). Tombol manual Ganti Tim tetap ada. Tim yang mendapat giliran dan masih memiliki 3 tanda kesalahan dimulai dari 0.
  * Reset X menghapus tanda kesalahan kedua tim. Tim pembuka bergantian di setiap soal.
  * Buka Semua membuka seluruh kartu tanpa menambah skor.
  * Soal Berikutnya dan Reset Game memerlukan klik dua kali (tombol berubah jadi "Klik lagi" selama 3 detik) agar tidak tertekan tanpa sengaja. Soal Berikutnya tidak meminta konfirmasi jika semua kartu sudah terbuka. Di soal terakhir, tombol berubah menjadi "Lihat Pemenang".
  * Modal kemenangan menampilkan pemenang atau "HASIL SERI", skor kedua tim, confetti, dan tombol Main Lagi serta Tutup. Kontrol di belakang modal dinonaktifkan.
- Pencocokan kata kunci:
  * Normalisasi teks (huruf kecil, buang tanda baca). Setiap jawaban memiliki daftar kata kunci. Kata negasi (tidak, jangan, bukan, dan sejenisnya) tidak boleh membuat "tidak belajar" cocok dengan "belajar". Prioritaskan kata kunci terpanjang yang cocok.

4. Audio (Web Audio API sintetis, tanpa CDN dan tanpa file suara)
- Musik pengiring berupa loop ceria buatan sendiri (bas, arpeggio, melodi, hi-hat tipis) dengan volume pelan. Tombol "Musik: ON/OFF" menyalakan dan mematikannya. Karena browser memblokir suara sebelum ada klik, default-nya OFF.
- Musik berhenti saat modal pemenang tampil dan menyala lagi setelah modal ditutup atau game diulang, jika masih ON.
- Efek suara benar: bunyi "ting-ting-tiing" naik yang ceria. Efek suara salah: bunyi buzzer "bzzzt-bzzzt" yang turun. Efek lain: ganti tim, buka semua, dan kemenangan.
- Tombol "Efek: ON/OFF" mematikan semua efek. Jika audio tidak tersedia di perangkat, game tetap berjalan tanpa error.

5. Bank soal
- Sediakan [${jmlSoal}] soal materi [${mapelDanKelas}] dengan topik [${topikStr}]. Tiap soal memiliki 5 jawaban survei bernilai [${poinStr}] poin beserta kata kunci.
${cakupanStr}- Cakupan materi disesuaikan dengan kurikulum${(state.tujuan || '').trim() ? ` serta tujuan pembelajaran (${state.tujuan.trim()})` : ''}. Simpan bank soal sebagai satu konstanta (misalnya BANK) di bagian atas skrip agar guru mudah mengedit soal, jawaban, dan kata kunci. Pastikan setiap teks jawaban resmi cocok dengan kata kuncinya sendiri.

6. Responsif dan aksesibilitas
- Dirancang untuk layar penuh 16:9 (proyektor atau IFP) tanpa scroll, dengan ukuran huruf dan kartu yang menyesuaikan lewat clamp(). Pada layar sempit atau ponsel, layout boleh bertumpuk dan di-scroll.
- Teks jawaban tidak boleh terpotong di ukuran 1920×1080, 1280×720, 1024×768, dan ponsel.
- Gunakan aria-live untuk pesan status, aria-label pada kontrol, focus ring yang jelas, dan hormati prefers-reduced-motion.

7. Format keluaran dan validasi akhir
- Platform tujuan: ${platformDisplay}. Jenis media: Family 100. Keluarkan KODE LENGKAP UTUH TANPA TERPOTONG dalam 1 file HTML mandiri yang siap dibuka langsung di browser.
- Semua kontrol harus benar-benar berfungsi. Jangan memakai tombol palsu, placeholder sebagai fitur final, atau API key di frontend.
- Dependensi eksternal hanya logo dan Google Fonts, masing-masing dengan fallback, dan sebutkan hal itu dalam penjelasan.
- Sertakan kondisi reset dan selesai yang konsisten, serta logika keadaan (state) yang rapi.
- Laporkan pengujian manual secara jujur. Jangan mengklaim telah menjalankan pengujian, mendengar suara, atau memeriksa perangkat yang sebenarnya tidak dilakukan.
- Jika ada batasan platform, nyatakan secara singkat dan berikan keluaran pendamping terdekat.`;
    } else {
      const jenisBabak = state.jenisBabakFamily100 || 'Turnamen Lengkap (Face-Off → Head-to-Head)';
      const kesulitan = state.tingkatKesulitanFamily100 || 'Sedang';
      prompt = `Peran: Bertindaklah sebagai Full-Stack Web Developer dan desainer game edukasi interaktif profesional.\n\nTugas: Buatlah aplikasi game kuis web interaktif Family 100 berbasis Single File HTML (HTML, CSS, dan JS terintegrasi) berdasarkan ide format "${jenisBabak}" dengan tingkat kesulitan "${kesulitan}" untuk mata pelajaran [${mapelStr} ${kelasStr} - ${topikStr}]. Game dirancang untuk dimainkan oleh 2 tim di kelas dengan guru sebagai operator.\n\n1. Identitas Visual & Header Game\n* Logo Game (WAJIB): tag <img> URL "${defaultLogoUrl}" (fallback onerror="this.style.display='none'").\n* Header Utama: Logo Family 100, Judul [FAMILY 100: ${mapelStr.toUpperCase()} ${kelasStr.toUpperCase()}], Babak (${jenisBabak}), dan Informasi Skor Tim.\n* Tema Visual: ${gaya}\n\n2. Konsep Babak & Aturan Game (${jenisBabak})\n* Format Babak: ${jenisBabak} (Tingkat Kesulitan: ${kesulitan}).\n* Setiap soal survei memiliki 5 jawaban bernilai poin bertingkat (100, 80, 60, 40, 20 poin).\n* Tampilan Papan Survei: 5 kotak dengan efek flip 3D.\n* Panel Tim 1 & Tim 2 dengan akumulasi skor dan 3 strikes ❌ otomatis ganti tim + tombol manual [Ganti Tim].\n\n3. Sistem Kontrol Operator Guru & Bank Soal\n* Panel Kontrol Guru lengkap dengan Fuzzy Matching, Web Audio API, overlay ❌, dan modal pemenang.\n* Sediakan bank soal berkualitas sesuai materi ${mapelStr} ${kelasStr} - ${topikStr} tingkat ${kesulitan}.\n\n4. Output\nBerikan kode lengkap dalam 1 file .html mandiri tanpa dependensi luar.`;
    }
    if (catatan) prompt += `\n\nCatatan Tambahan Khusus: ${catatan}`;
  } else if (state.jenisMedia === 'Media untuk IFP') {
    const formatIfpStr = state.formatIfp || 'KUIS SENTUH INTERAKTIF';
    const mapelStr = mapelFinal || 'Mata Pelajaran';
    const topikStr = state.topik || 'Materi Utama';
    const tujuanStr = state.tujuan || 'mengetahui ' + topikStr;
    const gayaIfp = state.gayaIfp || 'Otomatis (AI Pilih yang Cocok)';
    const targetEngineStr = targetPlatformName(state.targetAI);
    const gayaVisualPenjelasan = gayaIfp.toLowerCase().includes('otomatis')
      ? '(kamu tentukan sendiri) — pilih yang paling sesuai untuk audiens & konteksnya; boleh kartun ceria untuk PAUD/SD, formal/elegan untuk SMA/SMK/dewasa, atau gaya lain yang lebih pas — jangan asal pukul rata.'
      : `${gayaIfp} — pilih yang paling sesuai untuk audiens & konteksnya.`;

    prompt = `Kamu adalah pengembang media pembelajaran ahli yang membuat konten KHUSUS untuk papan interaktif digital/IFP (Interactive Flat Panel) — layar sentuh besar di depan kelas — untuk siswa Indonesia, selaras Kurikulum Merdeka.\n\nBuatkan ${formatIfpStr.toUpperCase()} dengan detail:\n- Jenjang/Kelas : ${faseStr}\n- Mata pelajaran : ${mapelStr}\n- Topik/Materi : ${topikStr}\n- Tujuan Pembelajaran : ${tujuanStr}\n- Gaya visual : ${gayaIfp}\n\nBuat ${formatIfpStr.toUpperCase()} tentang "${topikStr}": soal pilihan ganda satu per satu, tiap pilihan jadi TOMBOL BESAR yang disentuh langsung di layar (bukan diketik). Beri animasi/warna umpan balik benar-salah, skor berjalan, dan tombol "Soal Berikutnya" besar.\n\nKetentuan umum:\n• Terapkan gaya visual: ${gayaVisualPenjelasan}\n• Interaksi jelas & mudah dipahami siswa ${getFaseByClass(state.jenjang, state.jenjangKategori, state.programPerguruanTinggi)}; beri petunjuk penggunaan singkat di layar.\n• Bahasa Indonesia hangat, akurat secara materi, dan menyenangkan.\n• Selipkan nilai Profil Lulusan (8 dimensi) yang relevan.\n\nKELUARAN UNTUK ${targetEngineStr} — KHUSUS IFP/PAPAN INTERAKTIF: wujudkan sebagai SATU file HTML lengkap dan mandiri.\n\nWAJIB DIIKUTI SEMUA:\n1. Tampilan LAYAR PENUH tanpa scroll.\n2. SEMUA target sentuh berukuran BESAR minimal seukuran ibu jari anak.\n3. JANGAN mengandalkan hover — gunakan event klik/sentuh langsung.\n4. Dukung SENTUHAN GANDA bila melibatkan lebih dari satu siswa.\n5. Teks & elemen berkontras tinggi dan berukuran besar.\n6. WAJIB rasio 16:9 dan RESPONSIF PENUH menggunakan UNIT RELATIF (vw, vh, %, clamp()).\n7. SATU file HTML mandiri offline tanpa CDN eksternal.\n8. Efek suara terprogram via Web Audio API.\n\nGaya visual: ${gayaVisualPenjelasan}`;
    if (catatan) prompt += `\n\nCatatan Tambahan Khusus: ${catatan}`;
  } else if (state.jenisMedia === 'Kuis') {
    const mapelStr = mapelFinal || 'Mata Pelajaran';
    const topikStr = state.topik || 'Materi Utama';
    const tujuanStr = state.tujuan;
    let jenisKuisText = '';
    if (state.sumberIdeKuis === 'Pilih Ide Rekomendasi AI') jenisKuisText = state.ideKuis || 'Kuis Interaktif Rekomendasi AI';
    else if (state.sumberIdeKuis === 'Pilih ide lainnya (isi manual)') jenisKuisText = state.ideKuisManual || 'Kuis Interaktif Manual';
    else jenisKuisText = state.jenisKuis || 'Kuis Interaktif';

    const jmlSoalStr = state.jumlahSoalKuis || '8';
    const kesulitanStr = state.tingkatKesulitan || 'Sedang';
    const targetEngineStr = targetPlatformName(state.targetAI);
    const quizExtras = [];
    if (state.kuisNarration) quizExtras.push('narasi/pembacaan soal dengan kontrol putar dan jeda');
    if (state.kuisGamification) quizExtras.push('poin, bintang, level, progres, dan rapor hasil');
    const isJodohkan = jenisKuisText.toLowerCase().includes('jodohkan');
    const unitLabel = isJodohkan ? 'pasangan' : 'soal';

    let mekanismeText = '';
    if (state.sumberIdeKuis === 'Pilih Ide Rekomendasi AI') {
      mekanismeText = `Buatkan KUIS INTERAKTIF dengan Konsep Rekomendasi AI "${jenisKuisText.toUpperCase()}":\n- Materi: ${topikStr}\n- Tujuan Pembelajaran Khusus (WAJIB TERSELESAIKAN): ${tujuanStr}\n- Sajikan soal-soal interaktif bergaya menarik yang terfokus secara khusus untuk menguji dan memastikan pencapaian Tujuan Pembelajaran tersebut. Tampilkan umpan balik instan (penjelasan singkat mengapa benar/salah), skor berjalan, serta modul evaluasi di akhir kuis.`;
    } else if (state.sumberIdeKuis === 'Pilih ide lainnya (isi manual)') {
      mekanismeText = `Buatkan KUIS INTERAKTIF berdasarkan Konsep Manual Pilihan Guru: "${jenisKuisText}":\n- Materi: ${topikStr}\n- Tujuan Pembelajaran Khusus (WAJIB TERSELESAIKAN): ${tujuanStr}\n- Sajikan soal-soal interaktif bergaya menarik yang terfokus secara khusus untuk menguji dan memastikan pencapaian Tujuan Pembelajaran tersebut. Tampilkan umpan balik instan (penjelasan singkat mengapa benar/salah), skor berjalan, serta modul evaluasi di akhir kuis.`;
    } else if (isJodohkan) {
      mekanismeText = `Buat KUIS JODOHKAN (matching) tentang "${topikStr}": dua kolom sejajar — kolom kiri berisi istilah/pertanyaan, kolom kanan berisi definisi/jawaban dalam urutan DIACAK. Siswa memasangkan tiap item kolom kiri dengan pasangannya di kolom kanan. Sertakan ${jmlSoalStr} pasangan, serta kunci jawaban & penjelasan berbasis tujuan pembelajaran: "${tujuanStr}".`;
    } else {
      mekanismeText = `Buat KUIS INTERAKTIF (${jenisKuisText.toUpperCase()}) tentang "${topikStr}": sajikan ${jmlSoalStr} ${unitLabel} (Tingkat Kesulitan: ${kesulitanStr}) secara interaktif dengan alur yang seru, umpan balik langsung, dan penilaian otomatis yang selaras dengan Tujuan Pembelajaran: "${tujuanStr}".`;
    }

    const quizFormatGuidance = {
      'Siapa Berani? (Taruhan Poin)': 'Gunakan mekanisme taruhan poin dengan risiko dan imbalan transparan. Jangan gunakan hukuman yang mempermalukan atau pengurangan poin yang tidak dijelaskan.',
      'Kentang Panas (Bom Waktu Operan)': 'Gunakan timer dan indikator giliran untuk mekanisme oper kentang panas. Sediakan aturan berhenti yang jelas dan hindari eliminasi yang mempermalukan siswa.',
      'Tebak Siapa Aku? (Petunjuk Bertahap)': 'Sajikan petunjuk bertahap dari umum ke khusus. Peserta boleh menebak di setiap tahap dengan poin yang menyesuaikan tingkat petunjuk.',
      'Kata Terlarang (Jelaskan Tanpa Menyebut)': 'Peserta menjelaskan istilah tanpa mengucapkan kata terlarang. Tampilkan kata yang dilarang, timer opsional, dan aturan penilaian yang adil.',
    };
    if (quizFormatGuidance[jenisKuisText]) mekanismeText += `\n\nATURAN FORMAT KHUSUS\n${quizFormatGuidance[jenisKuisText]}`;
    if (quizExtras.length) mekanismeText += `\n\nFITUR TAMBAHAN\n${quizExtras.join('; ')}. Fitur harus dapat diaktifkan/dinonaktifkan dan seluruh kontrolnya berfungsi.`;

    const faseLabel = getFaseByClass(state.jenjang, state.jenjangKategori, state.programPerguruanTinggi);
    prompt = `Kamu adalah pembuat kuis edukasi & desainer media pembelajaran ahli yang berfokus pada ketercapaian Tujuan Pembelajaran untuk siswa Indonesia.\n\nBuatkan ${jenisKuisText.toUpperCase()} untuk pembelajaran, dengan detail:\n- Jenjang/Kelas : ${faseStr}\n- Mata pelajaran : ${mapelStr}\n- Topik/Materi : ${topikStr}\n- Tujuan Pembelajaran (WAJIB) : ${tujuanStr}\n- Sumber Ide : ${state.sumberIdeKuis} (${jenisKuisText})\n- Jumlah ${unitLabel} : ${jmlSoalStr}\n- Tingkat kesulitan : ${kesulitanStr}\n\n${mekanismeText}\n\nKetentuan umum:\n1. Soal HARUS secara presisi mengukur ketercapaian Tujuan Pembelajaran: "${tujuanStr}" pada level ${faseLabel}.\n2. Gunakan bahasa yang hangat, komunikatif, dan memotivasi ("Hebat!", "Coba lagi, kamu pasti bisa!").\n3. Selipkan penguatan karakter Profil Lulusan (8 dimensi) yang relevan.\n\nKELUARAN UNTUK ${targetEngineStr}: wujudkan sebagai SATU file HTML interaktif lengkap (HTML+CSS+JS) — tampilan menarik ramah anak, tombol besar, skor & umpan balik otomatis, serta alur dari halaman pembuka hingga hasil evaluasi akhir.`;
    if (catatan) prompt += `\n\nCatatan Tambahan Khusus: ${catatan}`;
  } else if (state.jenisMedia === 'Media Video') {
    prompt = buildMediaVideoPrompt(state);
    if (catatan) prompt += `\n\nCatatan tambahan: ${catatan}`;
  } else if (state.jenisMedia === 'Media Visual') {
    prompt = buildMediaVisualPrompt(state);
    if (catatan) prompt += `\n\nCatatan tambahan: ${catatan}`;
  } else if (state.jenisMedia === 'Media Audio') {
    prompt = buildMediaAudioPrompt(state);
    if (catatan) prompt += `\n\nCatatan tambahan: ${catatan}`;
  } else if (
    ['Bahan Bacaan & Literasi', 'Media Cetak & Alat Peraga', 'Studio Bahasa', 'MPI (Multimedia Pembelajaran)', 'NotebookLM Kit'].includes(
      state.jenisMedia
    )
  ) {
    const mapelStr = mapelFinal || (isUniversity ? 'Mata kuliah sesuai topik' : 'Mata pelajaran sesuai topik');
    const topikStr = state.topik || 'Tentukan topik yang relevan dari konteks yang tersedia';
    const tujuanStr = state.tujuan || 'Selaraskan tujuan dengan topik, jenjang, dan bentuk media';

    if (state.jenisMedia === 'Bahan Bacaan & Literasi') {
      const readType = state.jenisBacaan || 'Cerita Pendek (Fiksi)';
      const readLength = state.panjangTeks || 'Sedang (~300 kata)';
      prompt = `Bertindaklah sebagai penulis bahan bacaan dan perancang literasi pendidikan yang cermat. Buat bahan bacaan yang lengkap, menarik, sesuai usia, dan siap digunakan, bukan sekadar kerangka atau saran.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelStr}\n- Topik: ${topikStr}\n- Tujuan: ${tujuanStr}\n- Jenis bacaan: ${readType}\n- Panjang target: ${readLength}\n\nKETENTUAN KHUSUS\n- Gunakan kosakata, struktur kalimat, kedalaman gagasan, dan contoh yang sesuai dengan jenjang audiens. Untuk mahasiswa, gunakan pembahasan akademik yang layak dan tidak menggunakan gaya bahasa anak-anak.\n- Jika jenisnya Bacaan Berjenjang, buat versi dengan tingkat kompleksitas berbeda tetapi tetap membahas topik yang sama.\n- Jika jenisnya Teks + Soal Pemahaman (AKM), sertakan teks, soal pemahaman yang bervariasi, pilihan jawaban bila sesuai, kunci jawaban, dan alasan jawaban.\n- Jika jenisnya Dialog/Percakapan, gunakan penutur yang jelas dan percakapan alami. Jika Puisi/Pantun, patuhi ciri bentuk yang dipilih. Jika Fabel/Dongeng, sertakan alur yang utuh dan pesan yang tidak menggurui. Jika Prosedur/Eksplanasi, susun langkah atau hubungan sebab-akibat secara jelas. Jika Social Story, gunakan situasi konkret, kalimat jelas, dan pendekatan yang suportif.\n- Jangan menambahkan soal atau bagian yang tidak relevan dengan jenis bacaan, kecuali diperlukan oleh tujuan pembelajaran.\n- Pastikan panjang teks mendekati target yang dipilih.`;
    } else if (state.jenisMedia === 'Media Cetak & Alat Peraga') {
      const printType = state.jenisCetak || 'Kartu Flashcard Cetak';
      const printOrientation = state.orientasiCetak || 'Potret (vertikal)';
      const printStyle = state.gayaCetak || 'Otomatis (AI Pilih yang Cocok)';
      const printCount = (state.jumlahKartu || '').trim() || '8 (gunakan sebagai jumlah default)';
      prompt = `Bertindaklah sebagai perancang media cetak pendidikan dan desainer materi siap cetak. Rancang produk yang dapat langsung dipindahkan ke tata letak cetak, dengan isi yang lengkap dan aturan penggunaan yang jelas.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelStr}\n- Topik: ${topikStr}\n- Tujuan: ${tujuanStr}\n- Jenis cetak: ${printType}\n- Orientasi/ukuran: ${printOrientation}\n- Gaya visual: ${printStyle}\n- Jumlah kartu/item: ${printCount}\n\nKETENTUAN KHUSUS\n- Untuk flashcard, pisahkan sisi depan dan belakang serta pastikan pasangan istilah-jawaban konsisten. Untuk board game, sertakan rancangan papan, aturan main, cara menang, dan komponen. Untuk kartu/domino/bingo, berikan semua item dan aturan mencocokkan. Untuk roda putar/dadu, jelaskan sisi/segmen dan cara menggunakannya. Untuk choice board, susun pilihan aktivitas yang jelas dan seimbang.\n- Tata letak harus memperhatikan keterbacaan, margin cetak, kontras, ukuran teks, pemotongan kartu, dan ruang yang cukup. Jangan membuat teks terlalu kecil atau menumpuk.\n- Pastikan jumlah item sesuai permintaan. Jika jumlah tidak diisi, gunakan jumlah yang wajar dan sebutkan jumlah yang dipilih.\n- Sediakan petunjuk cetak dan perakitan bila diperlukan. Jangan mengarang fakta materi.`;
    } else if (state.jenisMedia === 'Studio Bahasa') {
      const targetLanguage = state.bahasaTarget || 'Bahasa Inggris';
      const languageExercise = state.jenisLatihanBahasa || 'Dialog Listening + Soal Pemahaman';
      const languageDifficulty = state.tingkatKesulitanBahasa || 'Sedang';
      const languageStyle = state.gayaBahasa || 'Otomatis (AI Pilih yang Cocok)';
      const languageCount = (state.bahasaJumlah || '').trim() || 'Tentukan jumlah yang proporsional bila diperlukan';
      prompt = `Bertindaklah sebagai pengajar bahasa dan perancang latihan listening-speaking. Buat materi latihan yang lengkap dan siap digunakan, bukan hanya daftar ide.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelStr}\n- Topik/konteks: ${topikStr}\n- Tujuan: ${tujuanStr}\n- Bahasa target: ${targetLanguage}\n- Jenis latihan: ${languageExercise}\n- Tingkat kesulitan: ${languageDifficulty}\n- Gaya visual: ${languageStyle}\n- Jumlah soal/kalimat/skenario: ${languageCount}\n\nKETENTUAN KHUSUS\n- Untuk latihan listening, sertakan naskah audio, pembagian penutur jika dialog, soal pemahaman, kunci jawaban, dan penjelasan singkat. Untuk dikte, sediakan teks yang dibacakan dan versi jawaban untuk pengajar. Untuk listening quiz, susun pertanyaan dan opsi jawaban.\n- Untuk role-play, buat kartu peran, tujuan percakapan, contoh dialog, dan ungkapan penting. Untuk shadowing, pecah naskah menjadi bagian pendek dan sertakan arahan jeda serta pengulangan. Untuk drill pelafalan, jelaskan bunyi, tekanan, dan intonasi yang dilatih serta berikan contoh. Untuk podcast, buat naskah dua pembicara dengan pergantian giliran yang alami.\n- Gunakan bahasa target secara benar dan natural. Sertakan terjemahan atau catatan bahasa Indonesia jika membantu pembelajaran. Tingkat kesulitan harus konsisten dengan audiens.\n- Naskah listening harus mudah disalin ke pemutar suara browser. Jangan mengklaim telah membuat file audio jika output yang tersedia hanya teks.`;
    } else if (state.jenisMedia === 'MPI (Multimedia Pembelajaran)') {
      const mpiApproach = state.pendekatanMpi || 'Tutorial (Materi Bertahap)';
      const mpiDifficulty = state.tingkatKesulitanMpi || 'Sedang';
      const mpiFeatures = [
        state.mpiNarasi ? 'narasi suara/panduan audio' : '',
        state.mpiGamifikasi ? 'bintang, level, progres, dan rapor hasil' : '',
      ].filter(Boolean);
      prompt = `Bertindaklah sebagai instructional designer dan pengembang multimedia pembelajaran. Rancang multimedia pembelajaran yang utuh, konsisten, dan dapat digunakan sesuai jenjang.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelStr}\n- Topik: ${topikStr}\n- Tujuan pembelajaran: ${tujuanStr}\n- Pendekatan materi: ${mpiApproach}\n- Tingkat kesulitan: ${mpiDifficulty}\n- Fitur tambahan: ${mpiFeatures.length ? mpiFeatures.join(', ') : 'tidak ada fitur tambahan wajib'}\n\nSTRUKTUR WAJIB\n1. Judul dan pengantar.\n2. Kompetensi atau capaian yang dituju.\n3. Apersepsi/pemantik yang menghubungkan materi dengan pengalaman audiens.\n4. Materi utama yang disampaikan melalui pendekatan ${mpiApproach}.\n5. Ringkasan inti.\n6. Latihan yang sesuai dengan materi dan pendekatan.\n7. Evaluasi beserta kunci atau umpan balik yang diperlukan.\n8. Profil/penutup yang relevan dengan jenjang audiens.\n\nKETENTUAN INTERAKSI\n- Jika memilih Tutorial, susun materi bertahap dengan progres yang jelas. Jika Drill, sediakan latihan berulang dengan umpan balik. Jika Simulasi, sediakan variabel/kontrol dan jelaskan hubungan sebab-akibat. Jika Educational Game, susun aturan, tantangan, progres, dan kondisi selesai.\n- Buat semua kontrol benar-benar berfungsi bila keluaran berupa media interaktif. Jika narasi suara dipilih, sertakan naskah narasi dan kontrol pemutaran yang jelas. Jika gamifikasi dipilih, tampilkan poin/progres dan ringkasan hasil.\n- Sesuaikan bahasa dengan jenjang. Jangan memaksakan gaya anak-anak atau profil sekolah dasar pada mahasiswa.`;
    } else {
      const notebookOutput = state.outputNotebooklm || 'Paket Semua Fitur (Sumber + Semua Instruksi)';
      const notebookDifficulty = state.tingkatKesulitanNotebooklm || 'Sedang';
      prompt = `Bertindaklah sebagai perancang paket sumber belajar untuk NotebookLM. Hasil harus terdiri atas dua bagian yang jelas dan siap disalin.\n\nKONTEKS\n- Jenjang/audiens: ${audienceLevel}\n- Mata pelajaran/bidang: ${mapelStr}\n- Topik: ${topikStr}\n- Tujuan: ${tujuanStr}\n- Output yang diminta: ${notebookOutput}\n- Tingkat kedalaman/kesulitan: ${notebookDifficulty}\n\nBAGIAN 1: DOKUMEN SUMBER\nSusun dokumen sumber mandiri yang terstruktur dengan judul, subjudul, penjelasan konsep, contoh yang relevan, istilah kunci, dan ringkasan. Pastikan informasi akurat, konsisten, dan sesuai jenjang. Jangan mengarang referensi, kutipan, atau data. Jika informasi membutuhkan sumber eksternal yang belum diberikan, tandai bagian yang perlu diverifikasi.\n\nBAGIAN 2: INSTRUKSI KUSTOM UNTUK NOTEBOOKLM\nTuliskan instruksi yang siap ditempel ke NotebookLM agar dokumen sumber dikembangkan sesuai pilihan output. Jika memilih Paket Semua Fitur, sertakan instruksi terpisah untuk Audio Overview, Video Overview, Slide Decks, Mind Map, Study Guide, FAQ, dan Kuis/Flashcard. Jika memilih output spesifik, fokus pada output tersebut saja.\n\nJangan mengganti dokumen sumber dengan instruksi semata. Keduanya wajib tersedia. Sesuaikan istilah, kedalaman, dan kompleksitas dengan tingkat yang dipilih.`;
    }

    if (catatan) prompt += `\n\nCATATAN TAMBAHAN\n${catatan}`;
    prompt += `\n\nKELUARAN UNTUK ${targetPlatformName(state.targetAI)}\n${getEngineAdapterInstruction(state.targetAI, state.jenisMedia, state)}`;
  } else {
    // Presentasi Interaktif, Media Interaktif, Chatbot / Personal AI, Game Bebas, atau fallback standar
    const mapelStr = state.jenisMedia === 'Game Bebas' ? 'Game Bebas' : mapelFinal;
    const topikStr = state.jenisMedia === 'Game Bebas' ? state.temaAcara : state.topik;
    const gayaStr = gaya || 'Otomatis (AI Pilih yang Cocok)';

    prompt = `Kamu adalah desainer media pembelajaran ahli yang menguasai Kurikulum Merdeka dan pendekatan Pembelajaran Mendalam (berkesadaran, bermakna, menggembirakan).\n\n`;
    prompt += `Buatkan aku MEDIA ${state.jenisMedia.toUpperCase()} PEMBELAJARAN yang interaktif dan menarik untuk siswa, dengan detail:\n`;
    if (state.jenisMedia === 'Game Bebas') {
      prompt += `- Rentang Usia Peserta : ${state.rentangUsia}\n`;
      prompt += `- Tema / Judul Acara : ${state.temaAcara}\n`;
    } else {
      prompt += `- Jenjang/Kelas : ${faseStr}\n`;
      prompt += `- Mata pelajaran : ${mapelStr}\n`;
      prompt += `- Topik/Materi : ${topikStr}\n`;
      if (state.tujuan) prompt += `- Tujuan Pembelajaran : ${state.tujuan}\n`;
    }
    if (state.isSLB && state.kekhususanSLB) prompt += `- Spesifikasi Kekhususan SLB : ${state.kekhususanSLB}\n`;
    prompt += `- Gaya visual : ${gayaStr}\n`;

    if (state.jenisMedia === 'Presentasi Interaktif') {
      prompt += `- Perkiraan jumlah slide : ${state.jumlahSlide ? state.jumlahSlide : '12'}\n`;
      if (state.formatPresentasi) prompt += `- Format Output : ${state.formatPresentasi}\n`;
    } else if (state.jenisMedia === 'Game Bebas') {
      prompt += `- Jenis Game : ${state.jenisGameBebas}\n`;
      prompt += `- Tingkat Kesulitan : ${state.tingkatKesulitanGameBebas}\n`;
    } else if (state.jenisMedia === 'Media Interaktif') {
      const jenisInteraktif = state.jenisInteraktif || 'Simulasi Konsep';
      const panduanInteraksi = {
        'Simulasi Konsep': 'sediakan kontrol yang dapat diubah siswa, tampilkan perubahan hasil secara visual, jelaskan hubungan sebab-akibat, dan sediakan tombol mulai ulang.',
        'Laboratorium Virtual Mini': 'susun kegiatan dengan tujuan, prediksi, variabel yang dapat diubah, pengamatan hasil, kesimpulan sederhana, dan tombol reset. Jangan menyatakan simulasi sebagai eksperimen nyata.',
        'Peta Interaktif dengan Hotspot': 'buat peta atau gambar utama dengan titik hotspot yang bisa diklik atau disentuh untuk membuka label, penjelasan, dan pertanyaan singkat.',
        'Papan Klasifikasi Drag and Drop': 'sediakan kartu yang bisa dipindahkan ke kategori yang sesuai. Tambahkan alternatif klik untuk perangkat yang tidak mendukung drag-and-drop.',
        'Flashcard Digital': 'buat kartu yang dapat dibalik untuk menampilkan jawaban atau penjelasan, dilengkapi navigasi kartu sebelumnya/berikutnya dan pengacakan bila sesuai.',
        'Aktivitas Mencocokkan Pasangan': 'buat dua kelompok item yang harus dipasangkan, acak urutan awal, tampilkan status pasangan benar atau perlu diperbaiki, serta tombol ulangi.',
        'Timeline Interaktif': 'sajikan urutan peristiwa atau tahapan dalam garis waktu yang dapat dipilih untuk membuka detail, gambar pendukung, dan hubungan antarperistiwa.',
        'Peta Pikiran Interaktif': 'buat simpul utama dan cabang yang bisa dipilih untuk menampilkan penjelasan ringkas, contoh, atau pertanyaan penguatan.',
        'Infografis Klik dan Ungkap': 'buat bagian-bagian infografis yang dapat disentuh untuk mengungkap fakta, definisi, contoh, atau penjelasan tambahan tanpa memenuhi layar dengan teks.',
        'Cerita dengan Pilihan Bercabang': 'buat narasi pembelajaran dengan pilihan tindakan atau jawaban yang mengarahkan ke cabang cerita berbeda, lengkap dengan konsekuensi dan cara kembali.',
        'Teks dan Audio Tersinkron': 'sediakan teks yang disorot sesuai segmen audio, kontrol putar/jeda, pengulangan segmen, dan transkrip yang tetap dapat dibaca tanpa audio.',
      };
      const fiturInteraktif = [];
      if (state.narasiSuaraInteraktif) fiturInteraktif.push('narasi suara atau petunjuk audio');
      if (state.gamifikasiInteraktif) fiturInteraktif.push('bintang, poin, level, progres, dan ringkasan hasil bila sesuai');
      if (state.feedbackInteraktif) fiturInteraktif.push('umpan balik langsung dan penjelasan singkat setelah interaksi');
      prompt += `- Bentuk interaksi utama : ${jenisInteraktif}\n`;
      prompt += `- Perilaku interaksi yang diharapkan : ${panduanInteraksi[jenisInteraktif] || panduanInteraksi['Simulasi Konsep']}\n`;
      prompt += `- Fitur pendukung : ${fiturInteraktif.length ? fiturInteraktif.join(', ') : 'fitur tambahan tidak diwajibkan, utamakan interaksi inti yang jelas'}\n`;
      prompt += `- Format teknis yang diutamakan : satu file HTML mandiri dengan CSS dan JavaScript terintegrasi, responsif di ponsel, laptop, dan layar kelas.\n`;
    } else if (state.jenisMedia === 'Chatbot / Personal AI') {
      prompt += `- Peran chatbot : ${state.personaChatbot || 'Teman Belajar (Tutor Ramah)'}\n`;
      if (state.namaPersonaChatbot) prompt += `- Nama karakter/peran : ${state.namaPersonaChatbot}\n`;
      prompt += `- Pola komunikasi : ${state.gayaPercakapanChatbot || 'Bertahap dengan contoh'}\n`;
      prompt += `- Tujuan chatbot : membantu siswa memahami topik secara dialogis, sesuai jenjang, mata pelajaran, dan tujuan pembelajaran yang telah ditentukan.\n`;
      prompt += `- Format teknis yang diutamakan : antarmuka chatbot berbasis HTML/CSS/JavaScript yang responsif, mudah diedit, dengan struktur fungsi percakapan yang dipisahkan agar dapat dikembangkan atau dihubungkan ke layanan AI di kemudian hari.\n`;
    }

    if (catatan) prompt += `- Catatan Tambahan Khusus : ${catatan}\n`;

    if (state.jenisMedia === 'Media Interaktif') {
      prompt += '\nRANCANGAN PENGALAMAN INTERAKTIF\n';
      prompt += '1. Layar awal: tampilkan judul, tujuan belajar singkat, dan tombol Mulai.\n';
      prompt += '2. Petunjuk: jelaskan dengan ringkas cara klik, sentuh, geser, memilih, atau menjalankan simulasi sesuai bentuk interaksi.\n';
      prompt += '3. Area utama: wujudkan bentuk interaksi yang dipilih sebagai fitur yang benar-benar berfungsi, bukan hanya gambar atau mockup.\n';
      prompt += `4. Materi: gunakan bahasa yang sesuai ${faseStr}, contoh konkret, serta visual yang mendukung pemahaman.\n`;
      prompt += `5. Umpan balik: ${state.feedbackInteraktif ? 'beri respons langsung yang ramah, disertai alasan atau petunjuk perbaikan.' : 'jangan memaksakan sistem umpan balik otomatis; tetap sediakan petunjuk penggunaan yang jelas.'}\n`;
      prompt += '6. Penutup: rangkum hal yang dipelajari dan sediakan tombol ulangi atau kembali ke menu awal.\n\nSTANDAR IMPLEMENTASI\n';
      prompt += '- Semua tombol dan kontrol wajib berfungsi.\n- Tata letak responsif, teks mudah dibaca, kontras memadai.\n- Utamakan satu file HTML mandiri.\n\n';
    } else if (state.jenisMedia === 'Chatbot / Personal AI') {
      prompt += '\nRANCANGAN CHATBOT PEMBELAJARAN\n';
      prompt += '1. Tampilan awal: tampilkan nama chatbot, perkenalan singkat, topik yang bisa dibahas, dan contoh pertanyaan pembuka.\n';
      prompt += '2. Area percakapan: gunakan gelembung pesan yang berbeda untuk siswa dan chatbot.\n';
      prompt += '3. Input pesan: kolom pesan, tombol kirim, Enter, dan indikator loading.\n';
      prompt += `4. Perilaku persona: perankan “${state.personaChatbot}”${state.namaPersonaChatbot ? ` bernama ${state.namaPersonaChatbot}` : ''} secara konsisten.\n`;
      prompt += `5. Pola respons: gunakan gaya “${state.gayaPercakapanChatbot}”, sesuai ${faseStr}.\n`;
      prompt += '6. Kontrol tambahan: contoh pertanyaan & tombol bersihkan percakapan.\n\nSTANDAR IMPLEMENTASI CHATBOT\n- Buat satu file HTML mandiri responsif tanpa menanam API key di frontend.\n\n';
    } else {
      prompt += '\nSusun dengan struktur:\n';
      prompt += '1. Slide Pembuka — judul menarik + pertanyaan pemantik yang bikin siswa penasaran.\n';
      prompt += '2. Tujuan Pembelajaran — sederhana, dalam bahasa siswa.\n';
      prompt += '3. Apersepsi — kaitkan materi dengan kehidupan sehari-hari siswa.\n';
      prompt += `4. Isi Materi — pecah bertahap, satu ide besar per slide, bahasa sesuai ${faseStr}, sertakan analogi & contoh konkret.\n`;
      prompt += '5. Slide Aktivitas Interaktif — minimal 2 (pertanyaan diskusi, tebak-tebakan, atau ajakan berpikir/bergerak).\n';
      prompt += '6. Asesmen Formatif singkat — 3–5 pertanyaan cek pemahaman.\n';
      prompt += '7. Slide Refleksi & Penutup — apa yang dipelajari, perasaan siswa, dan pesan penguatan.\n\n';
    }

    prompt += 'Selipkan nilai Profil Lulusan (8 dimensi) yang relevan secara natural. Gunakan bahasa Indonesia yang hangat dan sesuai usia siswa. Buat siswa merasa belajar itu menyenangkan.\n\n';
    prompt += `KELUARAN UNTUK ${targetPlatformName(state.targetAI)}: `;
    prompt += getEngineAdapterInstruction(state.targetAI, state.jenisMedia, state);
  }

  // Lampirkan template TXT sumber yang sesuai jika kondisi terpenuhi
  const tplKey = getSuppliedPromptTemplateKey(state);
  if (tplKey && USER_SUPPLIED_PROMPT_TEMPLATES[tplKey]) {
    const source = formatSuppliedPromptTemplate(USER_SUPPLIED_PROMPT_TEMPLATES[tplKey]);
    prompt += `\n\n=== TEMPLATE PROMPT ASLI DARI FILE TXT PENGGUNA: ${tplKey} ===\n${source}\n\n${buildSuppliedPromptActualContext(state)}`;
  }

  prompt = applyEngineCompatibilityLayer(prompt, state.targetAI, state.jenisMedia, state);
  if (!String(prompt || '').trim()) throw new Error('Prompt kosong.');
  if (!prompt.includes('ENGINE ADAPTER FINAL')) throw new Error('Instruksi kompatibilitas engine belum ditambahkan.');
  return prompt;
}
