import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Database, MonitorSmartphone, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBranding } from '../../context/BrandingContext';
import { useToast } from '../../context/ToastContext';
import { isGasConfigured } from '../../services/apiClient';
import SlidingSplitAuth from '../../components/auth/SlidingSplitAuth';
import { InputField, PasswordField } from '../../components/ui/FormFields';
import Button from '../../components/ui/Button';
import NoticeBanner from '../../components/ui/NoticeBanner';

export default function AdminLoginPage() {
  const { adminAuth, login } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(false);

  if (!adminAuth.loading && adminAuth.user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ portal: 'admin', email, password });
      showToast('Login administrator berhasil.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Login administrator gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  const adminLoginSlot = (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 text-[11px] font-extrabold text-[#1D4ED8]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
          Portal Administrator
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">Masuk Admin</h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          Panel kontrol pendaftaran user, Excel massal, Google Sheets DB, multi-device, &amp; branding.
        </p>
      </div>

      {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Email administrator"
          type="email"
          required
          maxLength={190}
          autoComplete="username"
          placeholder="admin@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <PasswordField
          label="Kata sandi"
          required
          autoComplete="current-password"
          placeholder="Masukkan kata sandi admin"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" fullWidth size="lg" icon={ShieldCheck} loading={submitting}>
          Masuk Sebagai Admin
        </Button>
      </form>

      {branding.setupRequired ? (
        <div className="pt-3 border-t border-[#E2E8F0] text-center text-xs text-[#64748B]">
          <Link to="/admin/setup" className="font-bold text-[#2563EB] hover:underline">
            Instalasi awal administrator
          </Link>
        </div>
      ) : null}
    </div>
  );

  const adminInfoSlot = (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
          Status Sistem &amp; Koneksi
        </h2>
        <p className="text-xs text-[#64748B]">
          Ringkasan kesiapan layanan Google Apps Script &amp; fitur administrasi terbaru.
        </p>
      </div>

      <NoticeBanner type={isGasConfigured ? 'success' : 'warning'}>
        {isGasConfigured
          ? 'Backend Google Apps Script (VITE_GAS_API_URL) sudah terhubung.'
          : 'VITE_GAS_API_URL belum terhubung. Atur di .env lokal atau Environment Variables Cloudflare Pages.'}
      </NoticeBanner>

      <div className="space-y-2.5">
        {[
          { icon: FileSpreadsheet, title: 'Impor Excel Ber-Trigger', desc: 'Daftarkan hingga 200 user sekaligus lewat template dropdown.' },
          { icon: MonitorSmartphone, title: 'Kebijakan Multi-Device', desc: 'Atur batas perangkat global maupun per akun pengguna.' },
          { icon: Database, title: 'Update Struktur DB 1-Klik', desc: 'Sinkronkan kolom baru Google Sheets tanpa menghapus data lama.' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
            >
              <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold text-[#0F172A]">{item.title}</div>
                <div className="text-[11px] text-[#64748B] leading-snug">{item.desc}</div>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            </div>
          );
        })}
      </div>

      {branding.setupRequired ? (
        <Link to="/admin/setup" className="block">
          <Button variant="outline" fullWidth size="sm">
            Buka Instalasi Awal Administrator
          </Button>
        </Link>
      ) : null}
    </div>
  );

  return (
    <SlidingSplitAuth
      isRightActive={showInfoPanel}
      onToggleMode={setShowInfoPanel}
      primaryLabel="Login Admin"
      secondaryLabel="Info Sistem"
      leftSlot={adminLoginSlot}
      rightSlot={adminInfoSlot}
      minHeightClass="md:min-h-[540px]"
      topRight={
        <Link to="/">
          <Button size="xs" variant="light" icon={ArrowLeft}>
            Beranda Depan
          </Button>
        </Link>
      }
      overlayWhenLeftVisible={{
        badge: 'Admin Console',
        title: 'Kendali Penuh Sistem',
        description:
          'Kelola akun pengguna manual & Excel massal, kebijakan device, masa berlaku, hingga sinkronisasi database Google Sheets.',
        ctaLabel: 'Lihat Status Sistem',
      }}
      overlayWhenRightVisible={{
        badge: 'Autentikasi Admin',
        title: 'Siap Masuk Console?',
        description:
          'Kembali ke form login administrator untuk membuka dashboard pengelolaan platform.',
        ctaLabel: 'Kembali ke Login',
      }}
    />
  );
}
