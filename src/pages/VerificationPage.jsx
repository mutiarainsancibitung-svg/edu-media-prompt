import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Download, FileCheck2, ScanLine, UploadCloud, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { callBackend } from '../services/apiClient';
import { useToast } from '../context/ToastContext';
import BrandMark from '../components/ui/BrandMark';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import NoticeBanner from '../components/ui/NoticeBanner';
import { InputField } from '../components/ui/FormFields';

const MAX_PROOF_BYTES = 5 * 1024 * 1024;
const ACCEPTED_PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Bukti pembayaran gagal dibaca. Silakan pilih ulang file.'));
    reader.readAsDataURL(file);
  });
}

export default function VerificationPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    deviceName: '',
    institution: '',
  });
  const [proofFile, setProofFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setError('');
    if (!file) {
      setProofFile(null);
      return;
    }
    if (!ACCEPTED_PROOF_TYPES.includes(file.type)) {
      setProofFile(null);
      event.target.value = '';
      setError('Format bukti pembayaran harus JPG, PNG, WEBP, atau PDF.');
      return;
    }
    if (file.size > MAX_PROOF_BYTES) {
      setProofFile(null);
      event.target.value = '';
      setError('Ukuran bukti pembayaran maksimal 5 MB.');
      return;
    }
    setProofFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!proofFile) {
      setError('Silakan unggah bukti pembayaran terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const proofData = await fileToDataUrl(proofFile);
      const res = await callBackend('submit_payment_verification', {
        ...form,
        proofFileName: proofFile.name,
        proofMimeType: proofFile.type,
        proofData,
      });
      setSubmitted(res.data);
      showToast('Data pembayaran berhasil dikirim untuk diverifikasi.');
    } catch (err) {
      setError(err.message || 'Data verifikasi belum berhasil dikirim. Silakan coba kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F9FD] bg-corporate-mesh flex flex-col">
      <header className="border-b border-[#DCE6F3] bg-white/90 backdrop-blur px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <BrandMark size="sm" />
          <Link to="/login" className="text-sm font-bold text-[#1D4ED8] hover:underline">
            Masuk akun
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-6 items-start">
          <div className="space-y-5 lg:sticky lg:top-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#0284C7] text-white flex items-center justify-center shadow-glow">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-black uppercase tracking-[0.18em] text-[#2563EB]">Verifikasi pembayaran</div>
              <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-[#0F172A]">
                Daftarkan bukti pembayaran Anda
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#475569]">
                Isi identitas sesuai data pembelian. Pengajuan akan masuk ke portal admin dan diperiksa sebelum akses dikonfirmasi.
              </p>
            </div>
            <div className="rounded-2xl border border-[#BFDBFE] bg-white p-4 shadow-soft space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
                    <ScanLine className="w-4 h-4 text-[#2563EB]" />
                    Bayar dengan QRIS
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">Merchant: Edu Media, Service</p>
                </div>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
                  QRIS Nasional
                </span>
              </div>

              <a
                href="/payment/qris-edu-media-service.png"
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                aria-label="Buka gambar QRIS ukuran penuh"
              >
                <img
                  src="/payment/qris-edu-media-service.png"
                  alt="QRIS pembayaran Edu Media, Service"
                  className="w-full h-auto object-contain"
                />
              </a>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { number: '1', label: 'Buka aplikasi pembayaran' },
                  { number: '2', label: 'Scan dan lakukan pembayaran' },
                  { number: '3', label: 'Upload bukti di formulir' },
                ].map((step) => (
                  <div key={step.number} className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-center">
                    <span className="mx-auto w-6 h-6 rounded-full bg-[#2563EB] text-white text-xs font-black flex items-center justify-center">
                      {step.number}
                    </span>
                    <span className="mt-1.5 block text-[11px] leading-snug font-bold text-[#475569]">{step.label}</span>
                  </div>
                ))}
              </div>

              <a
                href="/payment/qris-edu-media-service.png"
                download="QRIS-Edu-Media-Service.png"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#93C5FD] bg-[#EFF6FF] hover:bg-[#DBEAFE] px-4 py-2.5 text-sm font-extrabold text-[#1D4ED8] transition-colors"
              >
                <Download className="w-4 h-4" />
                Simpan QRIS ke Perangkat
              </a>

              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs leading-relaxed text-amber-900">
                <WalletCards className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Pastikan nama penerima yang tampil adalah <strong>Edu Media, Service</strong> sebelum mengonfirmasi pembayaran.</span>
              </div>
            </div>
            <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 text-sm text-[#1E3A8A] space-y-2">
              <div className="flex items-center gap-2 font-extrabold">
                <FileCheck2 className="w-4 h-4" />
                Ketentuan berkas
              </div>
              <p className="text-xs leading-relaxed">Gunakan bukti transfer yang jelas dalam format JPG, PNG, WEBP, atau PDF dengan ukuran maksimal 5 MB.</p>
            </div>
          </div>

          <Card animate className="p-5 sm:p-7">
            {submitted ? (
              <div className="py-5 sm:py-8 text-center space-y-5">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-[#0F172A]">Pengajuan sudah diterima</h2>
                  <p className="mt-2 text-sm text-[#475569]">
                    Nomor pengajuan <strong>#{submitted.id}</strong>. Status awal Anda adalah <strong>Menunggu Verifikasi</strong>.
                  </p>
                </div>
                <NoticeBanner type="info">
                  Admin akan memeriksa data dan bukti pembayaran atas nama <strong>{submitted.fullName}</strong>. Setelah diverifikasi (diterima atau ditolak), notifikasi hasil keputusan akan langsung dikirimkan ke email <strong>{submitted.email}</strong>.
                </NoticeBanner>
                <Button variant="light" onClick={() => window.location.reload()}>
                  Kirim Pengajuan Lain
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-[#E2E8F0] pb-4">
                  <h2 className="text-xl font-black text-[#0F172A]">Data pendaftar</h2>
                  <p className="mt-1 text-xs text-[#64748B]">Semua kolom berikut wajib diisi.</p>
                </div>

                {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Nama Lengkap"
                    required
                    requiredMark
                    maxLength={120}
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Nama lengkap sesuai identitas"
                  />
                  <InputField
                    label="Email"
                    type="email"
                    required
                    requiredMark
                    maxLength={190}
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="nama@email.com"
                  />
                  <InputField
                    label="Nama Perangkat"
                    required
                    requiredMark
                    maxLength={120}
                    value={form.deviceName}
                    onChange={(e) => updateField('deviceName', e.target.value)}
                    placeholder="Contoh: Laptop ASUS / iPhone 15"
                  />
                  <InputField
                    label="Instansi"
                    required
                    requiredMark
                    maxLength={160}
                    value={form.institution}
                    onChange={(e) => updateField('institution', e.target.value)}
                    placeholder="Nama sekolah, kampus, atau lembaga"
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#334155]">Upload Bukti Pembayaran <span className="text-rose-500">*</span></div>
                  <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#93C5FD] bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] p-6 cursor-pointer text-center transition-colors">
                    <UploadCloud className="w-7 h-7 text-[#2563EB]" />
                    <span className="text-sm font-extrabold text-[#1D4ED8]">
                      {proofFile ? proofFile.name : 'Klik untuk memilih bukti pembayaran'}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {proofFile ? `${(proofFile.size / 1024 / 1024).toFixed(2)} MB` : 'JPG, PNG, WEBP, atau PDF · Maksimal 5 MB'}
                    </span>
                    <input
                      type="file"
                      required
                      accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <Button type="submit" fullWidth size="lg" icon={FileCheck2} loading={submitting} loadingText="Mengirim data...">
                  Kirim untuk Diverifikasi
                </Button>
              </form>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
