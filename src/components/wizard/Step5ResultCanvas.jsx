import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Copy,
  Download,
  Bot,
  Code2,
  Eye,
  Columns2,
  Maximize2,
  RefreshCw,
  KeyRound,
  Square,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { AI_ENGINES } from '../../data/mediaCatalog';
import {
  extractHtmlFromMarkdown,
  getAISettings,
  requestGeminiText,
  sanitizeGeneratedMarkdownHtml,
} from '../../utils/geminiClient';
import { getEngineCompatibilitySummary } from '../../utils/promptBuilder';
import { AI_ENGINE_CATEGORIES, AI_ENGINE_META, AiEngineLogo } from './AiEngineLogo';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import NoticeBanner from '../ui/NoticeBanner';

export default function Step5ResultCanvas({
  state,
  updateState,
  promptText,
  onRegenerate,
  onBack,
  onOpenAISettings,
  showToast,
}) {
  const [engineFilter, setEngineFilter] = useState('all');
  const [aiResponse, setAiResponse] = useState('');
  const [runningAi, setRunningAi] = useState(false);
  const [elapsedSec, setElapsedSec] = useState('0.0');
  const [aiError, setAiError] = useState('');
  const [abortCtrl, setAbortCtrl] = useState(null);
  const [canvasMode, setCanvasMode] = useState('split');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  useEffect(() => {
    if (!runningAi) return undefined;
    const start = Date.now();
    setElapsedSec('0.0');
    const iv = setInterval(() => {
      setElapsedSec(((Date.now() - start) / 1000).toFixed(1));
    }, 100);
    return () => clearInterval(iv);
  }, [runningAi]);

  const activeEngineObj = useMemo(
    () => AI_ENGINES.find((e) => e.name === state.targetAI) || AI_ENGINES[0],
    [state.targetAI]
  );

  const activeEngineMeta = AI_ENGINE_META[state.targetAI] || { badge: 'AI Engine' };

  const visibleEngines = useMemo(() => {
    if (engineFilter === 'all') return AI_ENGINES;
    return AI_ENGINES.filter((eng) => (AI_ENGINE_META[eng.name]?.group || 'text') === engineFilter);
  }, [engineFilter]);

  const compatibilityNote = useMemo(
    () => getEngineCompatibilitySummary(state.targetAI, state.jenisMedia, state),
    [state]
  );

  const extractedHtml = useMemo(() => extractHtmlFromMarkdown(aiResponse), [aiResponse]);
  const sanitizedMarkdownHtml = useMemo(() => sanitizeGeneratedMarkdownHtml(aiResponse), [aiResponse]);

  const wordCount = useMemo(() => {
    const clean = String(promptText || '').trim();
    return clean ? clean.split(/\s+/).length : 0;
  }, [promptText]);

  const handleCopyPrompt = async () => {
    if (!promptText) return;
    try {
      await navigator.clipboard.writeText(promptText);
      showToast('Prompt final berhasil disalin ke clipboard.');
    } catch {
      showToast('Gagal menyalin prompt.', 'error');
    }
  };

  const handleDownloadPromptTxt = () => {
    if (!promptText) return;
    const blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${String(state.jenisMedia || 'edu-media').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRunGemini = async () => {
    const { apiKey } = getAISettings();
    if (!apiKey) {
      setAiError('API Key Gemini belum diisi. Klik Atur Gemini API Key terlebih dahulu.');
      onOpenAISettings?.();
      return;
    }

    if (!promptText.trim()) {
      showToast('Prompt masih kosong. Klik Regenerate terlebih dahulu.', 'error');
      return;
    }

    const controller = new AbortController();
    setAbortCtrl(controller);
    setRunningAi(true);
    setAiError('');
    setAiResponse('');

    try {
      await requestGeminiText(
        {
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
        },
        {
          maxOutputTokens: 8192,
          temperature: 0.7,
          signal: controller.signal,
          onUpdate: (partial) => setAiResponse(partial),
        }
      );
      showToast('Generasi dari Gemini AI selesai.');
    } catch (err) {
      if (err?.name === 'AbortError') {
        showToast('Generasi Gemini dihentikan.', 'info');
      } else {
        setAiError(err.message || 'Terjadi kesalahan saat memanggil Gemini AI.');
      }
    } finally {
      setRunningAi(false);
      setAbortCtrl(null);
    }
  };

  const handleStopGemini = () => {
    abortCtrl?.abort();
  };

  const handleCopyHtml = async () => {
    if (!extractedHtml) return;
    try {
      await navigator.clipboard.writeText(extractedHtml);
      showToast('Kode HTML berhasil disalin.');
    } catch {
      showToast('Gagal menyalin HTML.', 'error');
    }
  };

  const handleDownloadHtml = () => {
    if (!extractedHtml) return;
    const blob = new Blob([extractedHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${String(state.jenisMedia || 'media-interaktif').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* BLOK 1: PEMILIH 19 AI ENGINE BERLOGO BRAND */}
      <Card animate className="p-5 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-1 text-xs font-extrabold text-[#1E40AF]">
              <Cpu className="w-3.5 h-3.5 text-[#2563EB]" />
              Langkah 5 dari 5 · Platform AI Tujuan
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mt-2.5">
              Pilih Platform AI Tujuan (<span className="text-[#2563EB]">19 Engine Berlogo</span>)
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Setiap engine memiliki instruksi optimasi tersendiri agar format output sesuai kemampuan terbaiknya.
            </p>
          </div>

          {/* KARTU HIGHLIGHT AI ENGINE AKTIF */}
          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 flex items-center gap-3 self-start lg:self-center shrink-0">
            <AiEngineLogo name={activeEngineObj.name} size="lg" />
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E40AF]">
                Engine Dipilih · {activeEngineMeta.badge}
              </div>
              <div className="text-base font-black text-[#0F172A] leading-tight">{activeEngineObj.name}</div>
              <div className="text-[11px] text-[#475569]">{activeEngineObj.desc}</div>
            </div>
          </div>
        </div>

        {/* FILTER KATEGORI AI ENGINE */}
        <div className="flex flex-wrap gap-2">
          {AI_ENGINE_CATEGORIES.map((cat) => {
            const active = engineFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setEngineFilter(cat.id)}
                className={`rounded-xl border px-4 py-2 text-xs font-extrabold transition-all ${
                  active
                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]/60 hover:text-[#0F172A]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* GRID KARTU 19 AI ENGINE DENGAN LOGO */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {visibleEngines.map((engine) => {
            const active = state.targetAI === engine.name;
            const meta = AI_ENGINE_META[engine.name] || { badge: 'AI Engine' };
            return (
              <button
                key={engine.name}
                type="button"
                onClick={() => updateState({ targetAI: engine.name })}
                className={`group relative rounded-2xl border p-3.5 text-left transition-all flex items-center gap-3 ${
                  active
                    ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-soft'
                    : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/60 hover:bg-[#F8FAFC] hover:shadow-xs'
                }`}
              >
                <AiEngineLogo name={engine.name} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">{engine.name}</span>
                    {active ? <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" /> : null}
                  </div>
                  <div className="text-[10px] font-bold text-[#2563EB] mt-0.5">{meta.badge}</div>
                  <div className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">{engine.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <NoticeBanner
          type={compatibilityNote.startsWith('Perlu adaptasi') ? 'warning' : 'success'}
          title="Kesesuaian Engine & Media"
        >
          {compatibilityNote}
        </NoticeBanner>
      </Card>

      {/* BLOK 2: PROMPT FINAL & EKSEKUSI GEMINI STUDIO (TOMBOL BESAR) */}
      <Card animate delay={0.05} className="p-5 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-[#0F172A] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#2563EB]" />
              Prompt Final Siap Pakai
            </h3>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <Badge tone="slate">{promptText.length.toLocaleString('id-ID')} karakter</Badge>
              <Badge tone="blue">{wordCount.toLocaleString('id-ID')} kata</Badge>
              <Badge tone="orange">Engine: {state.targetAI}</Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="lg" variant="light" icon={RefreshCw} onClick={onRegenerate}>
              Regenerate
            </Button>
            <Button size="lg" variant="outline" icon={Download} onClick={handleDownloadPromptTxt}>
              Unduh .txt
            </Button>
            <Button size="lg" variant="primary" icon={Copy} onClick={handleCopyPrompt}>
              Salin Prompt
            </Button>
          </div>
        </div>

        <textarea
          readOnly
          value={promptText}
          rows={12}
          className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 sm:p-5 text-xs sm:text-sm font-mono text-[#0F172A] leading-relaxed outline-none focus:border-[#2563EB]"
        />

        {/* ACTION BAR BESAR LANGKAH 5 */}
        <div className="pt-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-t border-[#E2E8F0]">
          <Button variant="light" size="lg" icon={ArrowLeft} onClick={onBack} className="min-h-[52px]">
            Kembali ke Pengaturan
          </Button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <Button variant="outline" size="lg" icon={KeyRound} onClick={onOpenAISettings} className="min-h-[52px]">
              Atur Gemini API Key
            </Button>
            {runningAi ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs font-extrabold text-[#1D4ED8]">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Berjalan ({elapsedSec} dtk)</span>
                </span>
                <Button variant="danger" size="xl" icon={Square} onClick={handleStopGemini}>
                  Hentikan Generasi
                </Button>
              </div>
            ) : (
              <Button variant="dark" size="xl" icon={Bot} onClick={handleRunGemini} className="sm:min-w-[290px]">
                Jalankan Langsung di Gemini AI
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* BLOK 3: LIVE WEB CANVAS PREVIEW & HASIL AI */}
      {(aiResponse || aiError || runningAi) ? (
        <Card animate className="p-5 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                {runningAi ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Bot className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                  Hasil Eksekusi Gemini AI &amp; Web Canvas
                </h3>
                <p className="text-xs text-[#475569]">
                  {runningAi ? `Sedang menyusun output secara real-time (${elapsedSec} detik)...` : 'Output selesai dibuat.'}
                </p>
              </div>
            </div>
            {extractedHtml ? (
              <Badge tone="green">
                <CheckCircle2 className="w-3.5 h-3.5" />
                HTML Interaktif Terdeteksi
              </Badge>
            ) : null}
          </div>

          {aiError ? <NoticeBanner type="error">{aiError}</NoticeBanner> : null}

          {extractedHtml ? (
            <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-[#0F172A]">
              <div className="bg-[#0F172A] border-b border-[#1E293B] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'split', label: 'Split View', icon: Columns2 },
                    { id: 'preview', label: 'Preview', icon: Eye },
                    { id: 'code', label: 'Kode HTML', icon: Code2 },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = canvasMode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCanvasMode(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                          active ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:bg-[#1E293B]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="light" icon={Copy} onClick={handleCopyHtml}>
                    Salin HTML
                  </Button>
                  <Button size="sm" variant="light" icon={Download} onClick={handleDownloadHtml}>
                    Unduh .html
                  </Button>
                  <Button size="sm" variant="primary" icon={Maximize2} onClick={() => setFullscreenOpen(true)}>
                    Layar Penuh
                  </Button>
                </div>
              </div>

              <div className={`grid ${canvasMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'} bg-white`}>
                {canvasMode !== 'preview' ? (
                  <pre className="p-4 bg-[#0F172A] text-sky-200 text-xs font-mono overflow-auto max-h-[540px] border-b lg:border-b-0 lg:border-r border-[#1E293B]">
                    <code>{extractedHtml}</code>
                  </pre>
                ) : null}

                {canvasMode !== 'code' ? (
                  <iframe
                    title="Live Web Canvas Preview"
                    srcDoc={extractedHtml}
                    sandbox="allow-scripts allow-forms allow-modals allow-popups"
                    className="w-full h-[540px] bg-white border-0"
                  />
                ) : null}
              </div>
            </div>
          ) : null}

          {aiResponse ? (
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                Penjelasan &amp; Teks Lengkap dari AI
              </div>
              <div
                className="ai-content max-w-none rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: sanitizedMarkdownHtml }}
              />
            </div>
          ) : null}
        </Card>
      ) : null}

      <Modal
        open={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        title={`Preview Layar Penuh — ${state.jenisMedia}`}
        subtitle="Jalankan dan uji langsung media pembelajaran sebelum dibagikan ke kelas."
        icon={Eye}
        maxWidth="max-w-6xl"
        headerRight={
          <Button size="sm" variant="primary" icon={Download} onClick={handleDownloadHtml}>
            Unduh .html
          </Button>
        }
      >
        <iframe
          title="Fullscreen Media Preview"
          srcDoc={extractedHtml}
          sandbox="allow-scripts allow-forms allow-modals allow-popups"
          className="w-full h-[72vh] rounded-xl border border-[#E2E8F0] bg-white"
        />
      </Modal>
    </div>
  );
}
