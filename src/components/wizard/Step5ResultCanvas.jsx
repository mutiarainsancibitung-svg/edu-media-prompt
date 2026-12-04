import React, { useMemo, useState } from 'react';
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
  const [aiResponse, setAiResponse] = useState('');
  const [runningAi, setRunningAi] = useState(false);
  const [aiError, setAiError] = useState('');
  const [abortCtrl, setAbortCtrl] = useState(null);
  const [canvasMode, setCanvasMode] = useState('split');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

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
      setAiError('API Key Gemini belum diisi. Klik Pengaturan Gemini Key terlebih dahulu.');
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
      <Card animate className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE4D8] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FBECE2] border border-[#F0CEB9] px-3 py-1 text-xs font-extrabold text-[#9A4716]">
              <Cpu className="w-3.5 h-3.5 text-[#D96B27]" />
              Langkah 5 dari 5 · Platform AI Tujuan
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#221F1D] mt-2">
              Pilih Platform AI Tujuan (<span className="text-[#D96B27]">19 Engine</span>)
            </h2>
            <p className="text-sm text-[#6C6259] mt-0.5">
              Instruksi prompt otomatis beradaptasi agar optimal di engine AI pilihan Anda.
            </p>
          </div>
          <Badge tone="orange" className="self-start sm:self-center">
            Aktif: {state.targetAI}
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {AI_ENGINES.map((engine) => {
            const active = state.targetAI === engine.name;
            return (
              <button
                key={engine.name}
                type="button"
                onClick={() => updateState({ targetAI: engine.name })}
                className={`rounded-xl border p-3 text-left transition-all flex items-start gap-2.5 ${
                  active
                    ? 'bg-[#FBECE2] border-[#D96B27] ring-2 ring-[#D96B27]/20 shadow-xs'
                    : 'bg-white border-[#EAE0D5] hover:border-[#D96B27]/60 hover:bg-[#FAF6F0]'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 ${
                    active ? 'bg-[#D96B27] text-white' : 'bg-[#FAF6F0] border border-[#EAE0D5] text-[#35302D]'
                  }`}
                >
                  {engine.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#221F1D] truncate">{engine.name}</div>
                  <div className="text-[10px] text-[#6C6259] line-clamp-1">{engine.desc}</div>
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

      <Card animate delay={0.05} className="p-5 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-[#221F1D] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D96B27]" />
              Prompt Final Siap Pakai
            </h3>
            <p className="text-xs text-[#6C6259] mt-0.5">
              {promptText.length.toLocaleString('id-ID')} karakter · {wordCount.toLocaleString('id-ID')} kata
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="light" icon={RefreshCw} onClick={onRegenerate}>
              Regenerate
            </Button>
            <Button size="sm" variant="light" icon={Download} onClick={handleDownloadPromptTxt}>
              Unduh .txt
            </Button>
            <Button size="sm" variant="primary" icon={Copy} onClick={handleCopyPrompt}>
              Salin Prompt
            </Button>
          </div>
        </div>

        <textarea
          readOnly
          value={promptText}
          rows={11}
          className="w-full rounded-2xl border border-[#DDD0C0] bg-[#FAF6F0] p-4 text-xs sm:text-sm font-mono text-[#221F1D] leading-relaxed outline-none focus:border-[#D96B27]"
        />

        <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#EFE4D8]">
          <Button variant="light" icon={ArrowLeft} onClick={onBack}>
            Kembali ke Pengaturan
          </Button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="outline" icon={KeyRound} onClick={onOpenAISettings}>
              Pengaturan Gemini Key
            </Button>
            {runningAi ? (
              <Button variant="danger" icon={Square} onClick={handleStopGemini}>
                Hentikan Generasi
              </Button>
            ) : (
              <Button variant="dark" size="lg" icon={Bot} onClick={handleRunGemini}>
                Jalankan Langsung di Gemini AI
              </Button>
            )}
          </div>
        </div>
      </Card>

      {(aiResponse || aiError || runningAi) ? (
        <Card animate className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFE4D8] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#D96B27] text-white flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#221F1D]">
                  Hasil Eksekusi Gemini AI &amp; Web Canvas
                </h3>
                <p className="text-xs text-[#6C6259]">
                  {runningAi ? 'Sedang melakukan streaming jawaban...' : 'Output selesai dibuat.'}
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
            <div className="rounded-2xl border border-[#EAE0D5] overflow-hidden bg-[#221F1D]">
              <div className="bg-[#221F1D] border-b border-[#3A3430] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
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
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                          active ? 'bg-[#D96B27] text-white' : 'text-[#DED2C4] hover:bg-[#35302D]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button size="xs" variant="light" icon={Copy} onClick={handleCopyHtml}>
                    Salin HTML
                  </Button>
                  <Button size="xs" variant="light" icon={Download} onClick={handleDownloadHtml}>
                    Unduh .html
                  </Button>
                  <Button size="xs" variant="primary" icon={Maximize2} onClick={() => setFullscreenOpen(true)}>
                    Layar Penuh
                  </Button>
                </div>
              </div>

              <div className={`grid ${canvasMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'} bg-white`}>
                {canvasMode !== 'preview' ? (
                  <pre className="p-4 bg-[#221F1D] text-[#A9DFD8] text-xs font-mono overflow-auto max-h-[540px] border-b lg:border-b-0 lg:border-r border-[#3A3430]">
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
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#6C6259]">
                Penjelasan &amp; Teks Lengkap dari AI
              </div>
              <div
                className="ai-content max-w-none rounded-2xl border border-[#EAE0D5] bg-[#FAF6F0] p-5 overflow-x-auto"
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
          <Button size="xs" variant="primary" icon={Download} onClick={handleDownloadHtml}>
            Unduh .html
          </Button>
        }
      >
        <iframe
          title="Fullscreen Media Preview"
          srcDoc={extractedHtml}
          sandbox="allow-scripts allow-forms allow-modals allow-popups"
          className="w-full h-[72vh] rounded-xl border border-[#EAE0D5] bg-white"
        />
      </Modal>
    </div>
  );
}
