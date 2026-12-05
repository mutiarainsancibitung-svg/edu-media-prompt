import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, Send, ArrowLeft } from 'lucide-react';
import { callBackend } from '../services/apiClient';
import {
  useBranding,
  DEFAULT_APP_BASE_URL,
  normalizeAppBaseUrl,
} from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/auth/AuthShell';
import { InputField } from '../components/ui/FormFields';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function ForgotPasswordPage() {
  const { branding } = useBranding();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await callBackend('request_password_reset', {
        email,
        appOrigin: normalizeAppBaseUrl(branding.appBaseUrl) || DEFAULT_APP_BASE_URL,
      });
      setSentMessage(
        res.message ||
          'Jika email terdaftar dan berstatus aktif, tautan dan kode verifikasi reset kata sandi telah dikirim ke email Anda.'
      );
      showToast('Permintaan reset kata sandi diproses.');
    } catch (err) {
      setError(err.message || 'Gagal mengirim permintaan reset kata sandi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Lupa kata sandi"
      subtitle="Masukkan alamat email akun Anda. Kami akan mengirimkan tautan dan kode verifikasi reset kata sandi ke email tersebut."
    >
      <div className="space-y-4">
        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

        {sentMessage ? (
          <div className="space-y-4">
            <NoticeBanner type="success" title="Periksa Inbox Email Anda">
              <p>{sentMessage}</p>
            </NoticeBanner>

            <div className="flex flex-col sm:flex-row gap-2">
              <Link to={`/reset-password?email=${encodeURIComponent(email)}`} className="flex-1">
                <Button fullWidth icon={MailCheck} variant="primary">
                  Masukkan Kode Reset
                </Button>
              </Link>
              <Button variant="light" onClick={() => setSentMessage('')}>
                Kirim Ulang
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              label="Email akun terdaftar"
              type="email"
              required
              requiredMark
              maxLength={190}
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              hint="Tautan reset berlaku selama 30 menit dan hanya dapat digunakan satu kali."
            />

            <Button type="submit" fullWidth size="lg" icon={Send} loading={submitting}>
              Kirim Email Reset Password
            </Button>
          </form>
        )}

        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
          <Link to="/login" className="inline-flex items-center gap-1 font-bold text-[#64748B] hover:text-[#2563EB]">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Login</span>
          </Link>
          <Link to="/reset-password" className="font-bold text-[#2563EB] hover:underline">
            Sudah punya kode?
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
