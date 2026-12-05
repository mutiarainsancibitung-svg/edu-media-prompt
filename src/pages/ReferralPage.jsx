import React, { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Copy, Check, ArrowLeft, LogOut, Users, Share2, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  useBranding,
  DEFAULT_APP_BASE_URL,
  normalizeAppBaseUrl,
} from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import { callBackend } from '../services/apiClient';
import AuthShell from '../components/auth/AuthShell';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function ReferralPage() {
  const [searchParams] = useSearchParams();
  const isWelcome = searchParams.get('welcome') === '1';

  const { userAuth, getCredentials, logout } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();

  const [referralData, setReferralData] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    if (!userAuth.user) return;
    let active = true;
    const load = async () => {
      try {
        const creds = getCredentials('user');
        const res = await callBackend('get_referral', creds);
        if (active) setReferralData(res.data);
      } catch {
        // fallback ke data user sesi
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [userAuth.user, getCredentials]);

  if (userAuth.loading) return null;
  if (!userAuth.user) return <Navigate to="/login" replace />;
  if (userAuth.user.mustChangePassword) return <Navigate to="/change-password" replace />;

  const code = referralData?.referralCode || userAuth.user.referralCode || '-';
  const count = referralData?.referralCount ?? userAuth.user.referralCount ?? 0;
  const shareBaseUrl = normalizeAppBaseUrl(branding.appBaseUrl) || DEFAULT_APP_BASE_URL;
  const shareUrl = `${shareBaseUrl}/register?ref=${encodeURIComponent(code)}`;

  const handleCopy = async (text, key, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} berhasil disalin.`);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      showToast('Gagal menyalin teks.', 'error');
    }
  };

  return (
    <AuthShell
      wide
      title="Kode referral saya"
      subtitle="Bagikan kode ini kepada rekan pendidik. Setiap pendaftaran baru yang berhasil menggunakan kode Anda akan tercatat otomatis."
      topRight={
        <Link to="/generator">
          <Button size="xs" variant="primary" icon={ArrowLeft}>
            Kembali ke Generator
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {isWelcome ? (
          <NoticeBanner type="success" title="Registrasi berhasil">
            Akun Anda sudah memiliki kode referral sendiri. Simpan atau bagikan kode ini agar pendaftaran rekan dapat tercatat.
          </NoticeBanner>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 rounded-2xl border border-[#BFDBFE] bg-corporate-band p-6 space-y-3">
            <span className="text-[11px] font-black uppercase tracking-widest text-[#1D4ED8]">
              Kode Referral Pribadi
            </span>
            <div className="font-mono text-2xl sm:text-4xl font-black tracking-wider text-[#0F172A] break-all">
              {code}
            </div>
            <p className="text-xs text-[#475569]">
              Kode ini unik untuk akun <strong>{userAuth.user.name}</strong>. Jangan mengubah kode saat membagikan.
            </p>
            <div className="pt-1">
              <Button
                icon={copiedKey === 'code' ? Check : Copy}
                onClick={() => handleCopy(code, 'code', 'Kode referral')}
              >
                {copiedKey === 'code' ? 'Tersalin' : 'Salin kode referral'}
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#475569]">
                <span className="w-8 h-8 rounded-xl bg-[#0284C7] text-white flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
                <span>Pendaftaran via kode Anda</span>
              </div>
              <div className="text-4xl font-black text-[#2563EB] mt-3">{count}</div>
            </div>
            <p className="text-xs text-[#64748B] mt-3 leading-relaxed">
              Jumlah akun pengguna yang berhasil terdaftar menggunakan kode referral ini.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A]">Bagikan tautan pendaftaran</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Tautan ini menggunakan domain resmi (<span className="font-mono text-[#1D4ED8]">{shareBaseUrl}</span>) dan otomatis mengisi kode referral di formulir pendaftaran.
              </p>
            </div>
          </div>

          <input
            type="text"
            readOnly
            value={shareUrl}
            onClick={(e) => e.target.select()}
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-xs text-[#1E293B] outline-none"
          />

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              icon={copiedKey === 'link' ? Check : Copy}
              onClick={() => handleCopy(shareUrl, 'link', 'Tautan referral')}
            >
              {copiedKey === 'link' ? 'Tersalin' : 'Salin tautan'}
            </Button>
            <Link to={`/register?ref=${encodeURIComponent(code)}`}>
              <Button variant="soft" icon={ExternalLink}>
                Buka formulir pendaftaran
              </Button>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-warm">
          <div>
            <div className="text-base sm:text-lg font-extrabold">Siap merancang media ajar baru?</div>
            <p className="text-xs text-white/85 mt-0.5">Kembali ke wizard 5 langkah dan eksplorasi 36 jenis media.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link to="/generator">
              <Button variant="white" icon={ArrowLeft}>
                Kembali ke Generator
              </Button>
            </Link>
            <Button variant="dark" icon={LogOut} onClick={() => logout('user')}>
              Keluar
            </Button>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
