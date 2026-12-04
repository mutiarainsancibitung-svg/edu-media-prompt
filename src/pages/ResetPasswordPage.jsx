import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { callBackend } from '../services/apiClient';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/auth/AuthShell';
import { InputField, PasswordField } from '../components/ui/FormFields';
import { PasswordMatchIndicator, PasswordStrengthMeter } from '../components/ui/PasswordStrengthMeter';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const urlToken = (searchParams.get('token') || '').trim();
  const urlEmail = (searchParams.get('email') || '').trim();

  const navigate = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState(urlEmail);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi baru tidak sama.');
      return;
    }
    setSubmitting(true);
    try {
      await callBackend('confirm_password_reset', {
        token: urlToken,
        email,
        code,
        newPassword,
        confirmPassword,
      });
      showToast('Kata sandi berhasil diperbarui! Silakan login.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal mengatur ulang kata sandi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Atur ulang kata sandi"
      subtitle={
        urlToken
          ? 'Tautan reset terverifikasi. Buat kata sandi pribadi baru untuk akun Anda.'
          : 'Masukkan email dan kode verifikasi dari email Anda, lalu buat kata sandi baru.'
      }
    >
      <div className="space-y-4">
        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

        {urlToken ? (
          <NoticeBanner type="info">
            Tautan reset dari email aktif. Silakan langsung masukkan kata sandi baru Anda di bawah.
          </NoticeBanner>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!urlToken ? (
            <>
              <InputField
                label="Email akun"
                type="email"
                required
                requiredMark
                maxLength={190}
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <InputField
                label="Kode verifikasi dari email"
                required
                requiredMark
                maxLength={12}
                placeholder="Contoh: A7K9M2"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </>
          ) : null}

          <PasswordField
            label="Kata sandi baru (minimal 8 karakter)"
            required
            requiredMark
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <PasswordStrengthMeter password={newPassword} />

          <PasswordField
            label="Ulangi kata sandi baru"
            required
            requiredMark
            minLength={8}
            autoComplete="new-password"
            placeholder="Ketik ulang kata sandi baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <PasswordMatchIndicator password={newPassword} confirmPassword={confirmPassword} />

          <Button type="submit" fullWidth size="lg" icon={CheckCircle2} loading={submitting}>
            Simpan kata sandi baru
          </Button>
        </form>

        <div className="pt-3 border-t border-[#E2E8F0] text-center text-xs">
          <Link to="/login" className="inline-flex items-center gap-1 font-bold text-[#64748B] hover:text-[#2563EB]">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Login</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
