import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/auth/AuthShell';
import { InputField, PasswordField } from '../components/ui/FormFields';
import { PasswordMatchIndicator, PasswordStrengthMeter } from '../components/ui/PasswordStrengthMeter';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRef = (searchParams.get('ref') || '').toUpperCase().trim();
  const validInitialRef = /^MIMR-[A-HJ-NP-Z2-9]{8}$/.test(initialRef) ? initialRef : '';

  const { userAuth, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    activationCode: '',
    referralCode: validInitialRef,
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!userAuth.loading && userAuth.user) {
    return <Navigate to="/" replace />;
  }

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      showToast('Akun berhasil dibuat dan diaktifkan!');
      navigate('/referral?welcome=1', { replace: true });
    } catch (err) {
      setError(err.message || 'Registrasi gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Aktivasi akun baru"
      subtitle="Pendaftaran dilakukan menggunakan kode aktivasi resmi dari administrator."
      topRight={
        <Link to="/login">
          <Button size="xs" variant="light">
            Masuk Akun
          </Button>
        </Link>
      }
    >
      <div className="space-y-4">
        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Nama lengkap"
            required
            requiredMark
            maxLength={120}
            autoComplete="name"
            placeholder="Nama lengkap Anda"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />

          <InputField
            label="Email"
            type="email"
            required
            requiredMark
            maxLength={190}
            autoComplete="email"
            placeholder="nama@email.com"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <InputField
              label="Kode aktivasi"
              required
              requiredMark
              maxLength={40}
              autoComplete="off"
              placeholder="MIM-XXXX-XXXX"
              value={form.activationCode}
              onChange={(e) => update('activationCode', e.target.value.toUpperCase())}
            />

            <InputField
              label="Kode referral (opsional)"
              maxLength={20}
              autoComplete="off"
              placeholder="MIMR-XXXXXXXX"
              value={form.referralCode}
              onChange={(e) => update('referralCode', e.target.value.toUpperCase())}
            />
          </div>

          <PasswordField
            label="Kata sandi (minimal 8 karakter)"
            required
            requiredMark
            minLength={8}
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />

          <PasswordStrengthMeter password={form.password} />

          <PasswordField
            label="Ulangi kata sandi"
            required
            requiredMark
            minLength={8}
            autoComplete="new-password"
            placeholder="Ketik ulang kata sandi"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
          />

          <PasswordMatchIndicator password={form.password} confirmPassword={form.confirmPassword} />

          <Button type="submit" fullWidth size="lg" icon={UserPlus} loading={submitting}>
            Aktifkan dan buat akun
          </Button>
        </form>

        <div className="pt-3 border-t border-[#EFE4D8] text-center text-xs text-[#6C6259]">
          Sudah memiliki akun?{' '}
          <Link to="/login" className="font-extrabold text-[#D96B27] hover:underline">
            Masuk di sini
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
