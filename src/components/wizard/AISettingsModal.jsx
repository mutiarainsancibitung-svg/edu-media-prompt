import React, { useEffect, useState } from 'react';
import { KeyRound, CheckCircle2, Trash2, PlugZap, ExternalLink } from 'lucide-react';
import {
  DEFAULT_GEMINI_MODEL,
  getAISettings,
  saveAISettings,
  testGeminiConnection,
} from '../../utils/geminiClient';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import NoticeBanner from '../ui/NoticeBanner';
import { InputField, PasswordField } from '../ui/FormFields';

const PRESET_MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'];

export default function AISettingsModal({ open, onClose, onSaved }) {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(DEFAULT_GEMINI_MODEL);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const saved = getAISettings();
    setApiKey(saved.apiKey || '');
    setModel(saved.model || DEFAULT_GEMINI_MODEL);
    setTestResult(null);
    setError('');
  }, [open]);

  const handleTest = async () => {
    setError('');
    setTestResult(null);
    setTesting(true);
    try {
      const res = await testGeminiConnection(apiKey, model);
      setTestResult(`Terhubung ke ${res.displayName} dalam ${res.elapsedSec} detik.`);
    } catch (err) {
      setError(err.message || 'Koneksi ke Gemini gagal.');
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const res = saveAISettings(apiKey, model);
    onSaved?.(res);
    onClose?.();
  };

  const handleClear = () => {
    setApiKey('');
    const res = saveAISettings('', DEFAULT_GEMINI_MODEL);
    setTestResult(null);
    setError('');
    onSaved?.(res);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pengaturan Gemini AI (Opsional)"
      subtitle="Jalankan prompt langsung & preview media HTML interaktif di aplikasi."
      icon={KeyRound}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <NoticeBanner type="info">
          API Key hanya disimpan di <strong>sessionStorage</strong> tab browser Anda (otomatis terhapus saat tab ditutup) dan tidak dikirim ke Google Sheets atau database.
        </NoticeBanner>

        <PasswordField
          label="Gemini API Key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Tempel AIza... dari Google AI Studio"
          autoComplete="off"
        />

        <div className="flex items-center justify-between text-xs">
          <span className="text-[#475569]">Belum punya API Key gratis?</span>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#2563EB] hover:underline"
          >
            Ambil di Google AI Studio
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="space-y-2">
          <InputField
            label="Model Gemini"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={DEFAULT_GEMINI_MODEL}
          />
          <div className="flex flex-wrap gap-1.5">
            {PRESET_MODELS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setModel(preset)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  model === preset
                    ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1E40AF]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}
        {testResult ? (
          <NoticeBanner type="success" title="Koneksi Valid">
            {testResult}
          </NoticeBanner>
        ) : null}

        <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Button type="button" variant="light" size="sm" icon={PlugZap} loading={testing} onClick={handleTest}>
              Tes Koneksi
            </Button>
            {apiKey ? (
              <Button type="button" variant="danger" size="sm" icon={Trash2} onClick={handleClear}>
                Hapus Key
              </Button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" icon={CheckCircle2}>
              Simpan
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
