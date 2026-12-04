import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LogIn, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthShell from '../components/auth/AuthShell';
import { InputField, PasswordField } from '../components/ui/FormFields';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function LoginPage() {
  const { userAuth, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!userAuth.loading && userAuth.user) {
    if (userAuth.user.mustChangePassword) return <Navigate to="/change-password" replace />;
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login({ portal: 'user', email, password });
      showToast('Selamat datang kembali!');
      if (data.user?.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Email atau kata sandi tidak sesuai.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Masuk ke aplikasi"
      subtitle="Gunakan akun pengguna yang telah diaktifkan oleh administrator."
    >
      <div className="space-y-4">
        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField
            label="Email"
            type="email"
            required
            maxLength={190}
            autoComplete="username"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <PasswordField
            label="Kata sandi"
            required
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="flex items-center justify-end">
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#D96B27] hover:text-[#C05A1B] hover:underline"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Lupa kata sandi?</span>
            </Link>
          </div>

          <Button type="submit" fullWidth size="lg" icon={LogIn} loading={submitting}>
            Masuk
          </Button>
        </form>

        <div className="pt-3 border-t border-[#EFE4D8] space-y-2 text-center text-xs text-[#6C6259]">
          <p>
            Belum memiliki akun?{' '}
            <Link to="/register" className="font-extrabold text-[#D96B27] hover:underline">
              Daftar dengan kode aktivasi
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
