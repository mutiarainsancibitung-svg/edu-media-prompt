import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Shuffle, Star, Clock, Sparkles, ArrowRight, X, KeyRound } from 'lucide-react';
import { DASHBOARD_CATEGORIES, MEDIA_LIST, QUICK_START_IDS } from '../../data/mediaCatalog';
import { HeroTeachersArtwork, TeamCollabArtwork } from '../illustrations/WarmEditorialArtwork';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const CATEGORY_ICON_TONES = {
  ready: 'bg-[#D96B27] text-white',
  games: 'bg-[#F4B73F] text-[#221F1D]',
  interactive: 'bg-[#4B8C84] text-white',
  content: 'bg-[#5E8285] text-white',
};

const QUICK_SQUARE_COLORS = [
  'bg-[#DE6B27] text-white',
  'bg-[#4B8C84] text-white',
  'bg-[#F4B73F] text-[#221F1D]',
  'bg-[#5E8285] text-white',
];

export default function Step1Dashboard({
  selectedMedia,
  favorites = [],
  recentIds = [],
  onToggleFavorite,
  onSelectMedia,
  onOpenAISettings,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const activeCategoryMeta = useMemo(
    () => DASHBOARD_CATEGORIES.find((cat) => cat.id === activeCategory) || DASHBOARD_CATEGORIES[0],
    [activeCategory]
  );

  const quickStartItems = useMemo(
    () => QUICK_START_IDS.map((id) => MEDIA_LIST.find((m) => m.id === id)).filter(Boolean),
    []
  );

  const recentItems = useMemo(
    () => recentIds.map((id) => MEDIA_LIST.find((m) => m.id === id)).filter(Boolean).slice(0, 6),
    [recentIds]
  );

  const filteredMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MEDIA_LIST.filter((item) => {
      const catOk =
        activeCategory === 'all'
          ? true
          : activeCategory === 'favorites'
          ? favorites.includes(item.id)
          : item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, favorites, searchQuery]);

  const handleSurpriseMe = () => {
    const pool = filteredMedia.length > 0 ? filteredMedia : MEDIA_LIST;
    const randomItem = pool[Math.floor(Math.random() * pool.length)];
    if (randomItem) onSelectMedia(randomItem.id);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('katalog-media-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 1. HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FBECE2] border border-[#F0CEB9] px-3.5 py-1 text-xs font-extrabold text-[#9A4716]">
            <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" />
            Studio Prompt &amp; Media Pembelajaran AI
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#221F1D] leading-[1.12]">
            Ide yang membuat <span className="text-[#D96B27]">kelas lebih hidup</span>
          </h1>

          <p className="text-sm sm:text-base text-[#6C6259] max-w-xl leading-relaxed">
            Susun LKPD cetak/digital, kuis panggung interaktif, storyboard, hingga chatbot tutor dari{' '}
            <strong>{MEDIA_LIST.length} format media</strong> dalam satu alur terarah.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button variant="primary" size="lg" onClick={scrollToCatalog}>
              <span>Jelajahi Media</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg" icon={Shuffle} onClick={handleSurpriseMe}>
              Kejutkan Aku
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <HeroTeachersArtwork className="max-w-lg mx-auto" />
        </div>
      </section>

      {/* 2. QUICK START PILLARS (4 Signature Cards matching Reference) */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-[#221F1D] tracking-tight">Mulai Lebih Cepat</h2>
          <p className="text-xs sm:text-sm text-[#6C6259]">
            Format media paling diminati guru &amp; dosen untuk persiapan mengajar dalam hitungan menit.
          </p>
          <div className="w-10 h-0.5 bg-[#D96B27] mx-auto rounded-full pt-0.5" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickStartItems.map((item, idx) => {
            const Icon = item.Icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -3 }}
                onClick={() => onSelectMedia(item.id)}
                className="group bg-white border border-[#EAE0D5] hover:border-[#D96B27]/60 rounded-2xl p-5 text-left shadow-soft hover:shadow-warm transition-all flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-xl ${
                      QUICK_SQUARE_COLORS[idx % QUICK_SQUARE_COLORS.length]
                    } flex items-center justify-center shadow-xs mb-4`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#221F1D] group-hover:text-[#D96B27] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6C6259] leading-relaxed mt-1.5 line-clamp-2">{item.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#F4ECE1] flex items-center justify-between text-xs font-extrabold text-[#D96B27]">
                  <span>Pilih format</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 3. SOFT PEACH BAND: ALUR KERJA 4 LANGKAH + TERAKHIR DIPAKAI */}
      <section className="rounded-2xl bg-peach-band border border-[#F0D6C5] p-6 sm:p-8 lg:p-10 shadow-soft">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <img
              src="/illustrations/wizard-path.jpg"
              alt="Ilustrasi alur kerja merancang media pembelajaran"
              className="w-full max-w-md mx-auto rounded-2xl object-cover shadow-soft border border-white/60"
            />
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#221F1D] tracking-tight">
                Alur lebih jelas untuk <span className="text-[#D96B27]">hasil optimal</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#6C6259] mt-1">
                Empat tahapan kolaboratif yang mengubah tujuan pembelajaran menjadi media siap pakai.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { num: '1', title: 'Pilih Media', desc: 'Tentukan LKPD, game panggung, video eksplainer, atau lab virtual.' },
                { num: '2', title: 'Atur Audiens', desc: 'Sesuaikan jenjang, kelas, fase Kurikulum Merdeka, atau kebutuhan khusus SLB.' },
                { num: '3', title: 'Rancang Detail', desc: 'Lengkapi topik, tingkat kesulitan, narasi suara, dan gamifikasi kelas.' },
                { num: '4', title: 'Jalankan AI', desc: 'Salin ke 19 engine atau uji langsung HTML interaktif di Web Canvas.' },
              ].map((step) => (
                <div key={step.num} className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#D96B27] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    {step.num}
                  </span>
                  <div className="text-xs sm:text-sm leading-relaxed text-[#35302D]">
                    <strong className="font-extrabold text-[#221F1D]">{step.title}</strong> —{' '}
                    <span className="text-[#6C6259]">{step.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            {recentItems.length > 0 ? (
              <div className="pt-2 border-t border-[#EBCAB4]/70 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#783611]">
                  <Clock className="w-3.5 h-3.5 text-[#D96B27]" />
                  Terakhir Dipakai (Pintasan Cepat)
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectMedia(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#EBD1BE] px-3 py-1.5 text-xs font-bold text-[#221F1D] shadow-xs transition-all"
                    >
                      <item.Icon className="w-3.5 h-3.5 text-[#D96B27]" />
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 4. KATALOG 36 MEDIA PEMBELAJARAN */}
      <section id="katalog-media-section" className="space-y-6 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-[#221F1D] tracking-tight">
            Katalog Lengkap <span className="text-[#D96B27]">36 Media</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#6C6259]">{activeCategoryMeta.subtitle}</p>
          <div className="w-10 h-0.5 bg-[#D96B27] mx-auto rounded-full pt-0.5" />
        </div>

        <div className="bg-white border border-[#EAE0D5] rounded-2xl p-4 sm:p-5 shadow-soft space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#857A70] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari media pembelajaran (mis. LKPD, Famili 100, Game Edukasi, Chatbot, Storyboard)..."
              className="w-full rounded-xl border border-[#DDD0C0] bg-[#FAF6F0] focus:bg-white pl-11 pr-10 py-3 text-sm font-medium text-[#221F1D] placeholder:text-[#A59A8F] outline-none focus:border-[#D96B27] focus:ring-4 focus:ring-[#D96B27]/15 transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#857A70] hover:text-[#221F1D] hover:bg-[#F4ECE1]"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {DASHBOARD_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-extrabold border transition-all ${
                    active
                      ? 'bg-[#221F1D] text-white border-[#221F1D] shadow-xs'
                      : 'bg-[#FAF6F0] text-[#6C6259] border-[#EAE0D5] hover:border-[#D96B27]/40 hover:text-[#221F1D]'
                  }`}
                >
                  {cat.label}
                  {cat.id === 'favorites' && favorites.length > 0 ? ` (${favorites.length})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {filteredMedia.length === 0 ? (
          <div className="bg-white border border-[#EAE0D5] rounded-2xl p-10 text-center space-y-3 shadow-soft">
            <Sparkles className="w-10 h-10 text-[#C8B9A8] mx-auto" />
            <h3 className="text-base font-extrabold text-[#221F1D]">
              {activeCategory === 'favorites' ? 'Belum ada media favorit' : 'Media tidak ditemukan'}
            </h3>
            <p className="text-xs text-[#6C6259] max-w-md mx-auto">
              {activeCategory === 'favorites'
                ? 'Klik ikon bintang pada salah satu kartu media untuk menyimpannya ke daftar Favorit Anda.'
                : `Tidak ada menu yang cocok dengan kata kunci "${searchQuery}".`}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
            >
              Tampilkan Semua Menu
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedia.map((item, idx) => {
              const Icon = item.Icon;
              const isFav = favorites.includes(item.id);
              const isSelected = selectedMedia === item.id;
              const badgeTone = CATEGORY_ICON_TONES[item.category] || CATEGORY_ICON_TONES.ready;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.22) }}
                  whileHover={{ y: -3 }}
                  className={`group relative flex flex-col justify-between bg-white rounded-2xl border p-5 shadow-soft transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#D96B27] ring-2 ring-[#D96B27]/20'
                      : 'border-[#EAE0D5] hover:border-[#D96B27]/60 hover:shadow-warm'
                  }`}
                  onClick={() => onSelectMedia(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMedia(item.id);
                    }
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className={`w-11 h-11 rounded-xl ${badgeTone} flex items-center justify-center shadow-xs shrink-0`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Badge tone={item.level === 'Mudah' ? 'green' : 'amber'}>{item.level}</Badge>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite?.(item.id);
                          }}
                          aria-label={isFav ? `Hapus ${item.title} dari favorit` : `Simpan ${item.title} ke favorit`}
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
                            isFav
                              ? 'bg-[#FEF9EC] border-[#F4B73F] text-[#DF9D23]'
                              : 'bg-[#FAF6F0] border-[#EAE0D5] text-[#B9AC9E] hover:text-[#DF9D23] hover:border-[#F4B73F]'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-[#F4B73F]' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A4716]">
                        {item.categoryLabel}
                      </div>
                      <h3 className="text-base font-extrabold text-[#221F1D] mt-0.5 group-hover:text-[#D96B27] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#6C6259] leading-relaxed mt-1.5 line-clamp-3">{item.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F4ECE1] flex items-center justify-between text-xs font-extrabold text-[#D96B27]">
                    <span>{isSelected ? 'Sedang dipilih' : 'Pilih media ini'}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. BUILT FOR EDUCATORS KPI + TEAM ILLUSTRATION */}
      <section className="bg-white border border-[#EAE0D5] rounded-2xl p-6 sm:p-8 lg:p-10 shadow-soft">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-black text-[#221F1D] tracking-tight leading-snug">
              Dibangun untuk <span className="text-[#D96B27]">pembelajaran bermakna</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#6C6259] leading-relaxed">
              Setiap template prompt dirancang untuk mendukung diferensiasi jenjang PAUD hingga Perguruan Tinggi serta aksesibilitas pendidikan khusus SLB.
            </p>

            <div className="grid grid-cols-3 gap-4 pt-1">
              <div>
                <div className="text-2xl sm:text-3xl font-black text-[#D96B27]">36+</div>
                <div className="text-[11px] font-bold text-[#6C6259] mt-0.5">Jenis Media</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-[#D96B27]">19</div>
                <div className="text-[11px] font-bold text-[#6C6259] mt-0.5">Engine AI Tujuan</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black text-[#D96B27]">{favorites.length}</div>
                <div className="text-[11px] font-bold text-[#6C6259] mt-0.5">Menu Favorit Anda</div>
              </div>
            </div>

            {onOpenAISettings ? (
              <div className="pt-1">
                <Button variant="outline" size="md" icon={KeyRound} onClick={onOpenAISettings}>
                  Hubungkan Gemini API
                </Button>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-6">
            <TeamCollabArtwork className="max-w-md mx-auto" />
          </div>
        </div>
      </section>

      {/* 6. BURNT ORANGE GRADIENT CALLOUT BANNER */}
      <section className="rounded-2xl bg-gradient-to-r from-[#D96821] via-[#E1732B] to-[#C85919] text-white px-6 py-7 sm:px-10 sm:py-8 shadow-warm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Siap merancang media ajar hari ini?
          </h2>
          <p className="text-xs sm:text-sm text-white/85">
            Biarkan sistem memilihkan format terbaik atau mulai langsung dari katalog di atas.
          </p>
        </div>
        <Button variant="white" size="lg" onClick={handleSurpriseMe} className="shrink-0">
          <span>Pilih Media Acak</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </section>
    </div>
  );
}
