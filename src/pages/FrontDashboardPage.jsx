import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  ArrowRight,
  Layers,
  Gamepad2,
  Cpu,
  BookOpen,
  MonitorPlay,
  LayoutGrid,
  CheckCircle2,
  ShieldCheck,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MEDIA_LIST, DASHBOARD_CATEGORIES } from '../data/mediaCatalog';
import { HeroCorporateShowcase, ProcessCorporateDiagram } from '../components/illustrations/CorporateOrnaments';
import BrandMark from '../components/ui/BrandMark';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EditorialFooter from '../components/ui/EditorialFooter';

const FRONT_CATEGORY_TILES = [
  { id: 'all', label: 'Semua Media', sub: `${MEDIA_LIST.length} format`, Icon: LayoutGrid, tag: 'Lengkap', tagTone: 'amber' },
  { id: 'ready', label: 'Siap Ajar', sub: 'LKPD & Slide', Icon: BookOpen, tag: 'Populer', tagTone: 'amber' },
  { id: 'interactive', label: 'Interaktif', sub: 'Simulasi & Web', Icon: Cpu, tag: 'Baru', tagTone: 'blue' },
  { id: 'games', label: 'Game & Kuis', sub: 'Kuis Panggung', Icon: Gamepad2, tag: 'Seru', tagTone: 'green' },
  { id: 'content', label: 'Audio & Video', sub: 'Storyboard AI', Icon: MonitorPlay, tag: 'Kreatif', tagTone: 'orange' },
  { id: 'favorites', label: 'Pilihan Utama', sub: 'Paling Sering', Icon: Layers, tag: 'Rekomendasi', tagTone: 'amber' },
];

const FEATURED_SHOWCASE_IDS = [
  'Presentasi Interaktif',
  'Game Edukasi',
  'LKPD & Lembar Kerja',
  'Kuis',
  'Media Visual',
  'Simulasi & Virtual Lab',
  'Storybook Bergambar',
  'Video Pembelajaran',
  'Game Millionaire',
];

const CARD_HEADER_GRADIENTS = [
  'from-[#1D4ED8] to-[#0EA5E9]',
  'from-[#0284C7] to-[#06B6D4]',
  'from-[#2563EB] to-[#4F46E5]',
  'from-[#0369A1] to-[#2563EB]',
  'from-[#1E40AF] to-[#0284C7]',
  'from-[#0F766E] to-[#0284C7]',
];

export default function FrontDashboardPage() {
  const { userAuth } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  const isLoggedIn = Boolean(userAuth?.user);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pool = MEDIA_LIST.filter((item) => {
      if (selectedCategory === 'favorites') {
        return FEATURED_SHOWCASE_IDS.includes(item.id);
      }
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
    if (showAllCatalog || q || selectedCategory !== 'all') {
      return pool;
    }
    return pool.slice(0, 9);
  }, [searchQuery, selectedCategory, showAllCatalog]);

  const scrollToCatalog = () => {
    const el = document.getElementById('katalog-depan');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenMediaAction = (mediaId) => {
    if (isLoggedIn) {
      navigate('/generator', { state: { preselectMedia: mediaId } });
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FD] text-[#0F172A] relative overflow-x-hidden">
      {/* Ornamen Corner Transparan Bergaya Korporat */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#DBEAFE]/60 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -right-24 w-96 h-96 rounded-full bg-[#E0F2FE]/80 blur-3xl" />

      {/* 1. NAVBAR KORPORAT CERAH */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none">
            <BrandMark size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-extrabold text-[#475569]">
            <a href="#beranda" className="text-[#2563EB]">
              Beranda
            </a>
            <a href="#kategori" className="hover:text-[#2563EB] transition-colors">
              Kategori Media
            </a>
            <a href="#katalog-depan" className="hover:text-[#2563EB] transition-colors">
              Katalog 36 Format
            </a>
            <a href="#alur-platform" className="hover:text-[#2563EB] transition-colors">
              Alur Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isLoggedIn ? (
              <Link to="/generator">
                <Button size="sm" variant="primary" icon={Zap}>
                  Buka Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button size="sm" variant="outline">
                    Masuk Akun
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="primary" icon={ArrowRight}>
                    Aktivasi Kode
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* 2. HERO SECTION BERGAYA CORPORATE CLEAN + SEARCH PILL */}
        <section id="beranda" className="bg-hero-mesh border-b border-[#E2E8F0] py-10 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#BFDBFE] px-3.5 py-1.5 text-xs font-extrabold text-[#1D4ED8] shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                Platform Generator Prompt Media Pembelajaran
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-[#0F172A] tracking-tight leading-[1.12]">
                Susun media ajar interaktif <span className="text-[#2563EB]">cepat &amp; presisi</span>
              </h1>

              <p className="text-sm sm:text-base text-[#475569] max-w-2xl leading-relaxed">
                Temukan <strong>{MEDIA_LIST.length} format media pendidikan</strong> mulai dari presentasi interaktif,
                LKPD, kuis panggung kelas, game edukasi, hingga simulasi lab yang siap dijalankan pada{' '}
                <strong>19 AI Engine</strong>.
              </p>

              {/* Tombol Utama */}
              <div className="flex flex-wrap items-center gap-3">
                {isLoggedIn ? (
                  <Link to="/generator">
                    <Button variant="primary" size="lg" icon={ArrowRight}>
                      Masuk ke Workspace Generator
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login">
                      <Button variant="primary" size="lg" icon={ArrowRight}>
                        Masuk Portal Pengguna
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button variant="white" size="lg" className="border border-[#CBD5E1]">
                        Aktivasi Akun Baru
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              {/* Search Bar Pill (Referensi Gambar 2) */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToCatalog();
                }}
                className="bg-white rounded-2xl border border-[#DCE6F3] shadow-soft p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-[#64748B] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari format media (mis. LKPD, Kuis, Game, Video)..."
                    className="w-full px-3 py-2 text-xs sm:text-sm font-medium text-[#0F172A] placeholder:text-[#94A3B8] outline-none bg-transparent"
                  />
                </div>
                <div className="h-6 w-px bg-[#E2E8F0] hidden sm:block" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 text-xs font-bold text-[#334155] bg-[#F8FAFC] sm:bg-transparent rounded-xl outline-none cursor-pointer"
                >
                  {DASHBOARD_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <Button type="submit" size="sm" variant="primary" className="shrink-0">
                  Cari Media
                </Button>
              </form>
            </div>

            {/* Ornamen Showcase Korporat Kanan (Tanpa Karakter AI) */}
            <div className="lg:col-span-5">
              <HeroCorporateShowcase className="max-w-lg mx-auto" />
            </div>
          </div>
        </section>

        {/* 3. STRIP KATEGORI IKON (REFERENSI GAMBAR 2) */}
        <section id="kategori" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {FRONT_CATEGORY_TILES.map((tile) => {
              const Icon = tile.Icon;
              const active = selectedCategory === tile.id;
              return (
                <motion.button
                  key={tile.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  onClick={() => {
                    setSelectedCategory(tile.id);
                    scrollToCatalog();
                  }}
                  className={`relative rounded-2xl bg-white border p-4 text-left shadow-soft transition-all ${
                    active
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                      : 'border-[#E2E8F0] hover:border-[#93C5FD]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        active ? 'bg-[#2563EB] text-white' : 'bg-[#EFF6FF] text-[#2563EB]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <Badge tone={tile.tagTone}>{tile.tag}</Badge>
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">{tile.label}</div>
                  <div className="text-[11px] font-medium text-[#64748B] truncate mt-0.5">{tile.sub}</div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* 4. KATALOG GRID KORPORAT */}
        <section id="katalog-depan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB]">
                Pratinjau Katalog
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mt-0.5">
                Format Media Pembelajaran
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="light"
                onClick={() => setShowAllCatalog((v) => !v)}
              >
                {showAllCatalog ? 'Ringkas (9 Format)' : `Lihat Semua (${MEDIA_LIST.length} Format)`}
              </Button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-10 text-center space-y-3 shadow-soft">
              <p className="text-sm font-bold text-[#475569]">Tidak ada format yang cocok dengan pencarian Anda.</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
              >
                Reset Filter
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item, idx) => {
                const Icon = item.Icon;
                const grad = CARD_HEADER_GRADIENTS[idx % CARD_HEADER_GRADIENTS.length];
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.2) }}
                    whileHover={{ y: -3 }}
                    className="group rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#2563EB]/60 shadow-soft hover:shadow-warm overflow-hidden flex flex-col justify-between transition-all"
                  >
                    <div>
                      {/* Banner Ornament Abstrak (Zero AI Character) */}
                      <div className={`relative h-32 bg-gradient-to-br ${grad} p-4 flex items-center justify-center overflow-hidden`}>
                        <div className="absolute inset-0 bg-corporate-grid opacity-30" />
                        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/10 border border-white/20" />
                        <div className="relative w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg">
                          <Icon className="w-7 h-7" />
                        </div>
                        <span className="absolute top-3 left-3 rounded-full bg-white/95 text-[#0F172A] px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs">
                          {item.categoryLabel}
                        </span>
                        <span
                          className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            item.level === 'Mudah'
                              ? 'bg-emerald-400 text-[#0F172A]'
                              : 'bg-amber-300 text-[#0F172A]'
                          }`}
                        >
                          {item.level}
                        </span>
                      </div>

                      <div className="p-5 space-y-2">
                        <h3 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">{item.description}</p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#F1F5F9] bg-[#F8FAFC] flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B]">Siap untuk 19 Engine AI</span>
                      <button
                        type="button"
                        onClick={() => handleOpenMediaAction(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2563EB] hover:text-[#1D4ED8]"
                      >
                        <span>{isLoggedIn ? 'Buka Format' : 'Masuk & Pakai'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. ALUR KERJA & KEAMANAN PLATFORM (ORNAMEN KORPORAT) */}
        <section id="alur-platform" className="bg-corporate-band border-y border-[#DCE6F3] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <ProcessCorporateDiagram className="max-w-md mx-auto" />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#BFDBFE] px-3 py-1 text-xs font-extrabold text-[#1D4ED8]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                Terstruktur &amp; Siap Pakai Institusi
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Dari rancangan topik hingga <span className="text-[#2563EB]">media siap mengajar</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  'Dukungan fase Kurikulum Merdeka (PAUD - PT & SLB)',
                  'Opsi Web Canvas untuk pratinjau HTML langsung',
                  'Riwayat prompt otomatis & menu favorit pribadi',
                  'Akses multi-perangkat sesuai kebijakan administrator',
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2.5 rounded-xl bg-white border border-[#E2E8F0] p-3.5 text-xs font-semibold text-[#334155]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. CTA KORPORAT BIRU */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-2xl bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#0284C7] text-white p-7 sm:p-10 shadow-warm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Siap mengakses studio prompt pembelajaran Anda?
              </h2>
              <p className="text-xs sm:text-sm text-white/85">
                Masuk dengan akun yang telah didaftarkan admin atau aktifkan akun baru menggunakan kode aktivasi Anda.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isLoggedIn ? (
                <Link to="/generator">
                  <Button variant="white" size="lg" icon={ArrowRight}>
                    Buka Generator
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="white" size="lg" icon={ArrowRight}>
                      Masuk Akun
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button
                      variant="ghost"
                      size="lg"
                      className="border border-white/40 text-white hover:bg-white/10"
                    >
                      Aktivasi Kode
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <EditorialFooter mode="user" />
    </div>
  );
}
