import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldPlus } from 'lucide-react';
import { useBranding } from '../../context/BrandingContext';
import { useToast } from '../../context/ToastContext';
import { callBackend } from '../../services/apiClient';
import AuthShell from '../../components/auth/AuthShell';
import { InputField, PasswordField } from '../../components/ui/FormFields';
import Button from '../../components/ui/Button';
import NoticeBanner from '../../components/ui/NoticeBanner';

export default function AdminSetupPage() {
  const { branding, refreshBranding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 12) {
      setError('Kata sandi admin minimal 12 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    setSubmitting(true);
    try {
      await callBackend('setup_admin', { name, email, password, confirmPassword });
      await refreshBranding();
      showToast('Administrator berhasil dibuat. Silakan login.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal menyelesaikan instalasi awal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Instalasi awal administrator"
      subtitle="Buat akun administrator pertama untuk Google Sheets database Anda."
    >
      <div className="space-y-4">
        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

        {!branding.setupRequired && branding.installed ? (
          <div className="space-y-4">
            <NoticeBanner type="success">
              Aplikasi sudah diinstal dan akun administrator sudah terdaftar.
            </NoticeBanner>
            <Link to="/admin">
              <Button fullWidth>Ke halaman login administrator</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField
              label="Nama administrator"
              required
              requiredMark
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <InputField
              label="Email administrator"
              type="email"
              required
              requiredMark
              maxLength={190}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordField
              label="Kata sandi admin (minimal 12 karakter)"
              required
              requiredMark
              minLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordField
              label="Ulangi kata sandi"
              required
              requiredMark
              minLength={12}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" fullWidth size="lg" icon={ShieldPlus} loading={submitting}>
              Buat administrator
            </Button>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
