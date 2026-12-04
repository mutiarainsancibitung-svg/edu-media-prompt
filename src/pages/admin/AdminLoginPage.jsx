import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBranding } from '../../context/BrandingContext';
import { useToast } from '../../context/ToastContext';
import AuthShell from '../../components/auth/AuthShell';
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

  return (
    <AuthShell
      title="Login administrator"
      subtitle="Masuk ke panel kontrol Google Sheets, kode aktivasi, reset password, dan branding."
      topRight={
        <Link to="/login">
          <Button size="xs" variant="light" icon={ArrowLeft}>
            Login Pengguna
          </Button>
        </Link>
      }
    >
      <div className="space-y-4">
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
            Masuk sebagai admin
          </Button>
        </form>

        {branding.setupRequired ? (
          <div className="pt-3 border-t border-[#EFE4D8] text-center text-xs text-[#6C6259]">
            <Link to="/admin/setup" className="font-bold text-[#D96B27] hover:underline">
              Instalasi awal administrator
            </Link>
          </div>
        ) : null}
      </div>
    </AuthShell>
  );
}
