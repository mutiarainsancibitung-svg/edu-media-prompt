import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { callBackend } from '../services/apiClient';
import AuthShell from '../components/auth/AuthShell';
import { PasswordField } from '../components/ui/FormFields';
import { PasswordMatchIndicator, PasswordStrengthMeter } from '../components/ui/PasswordStrengthMeter';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function ChangePasswordPage() {
  const { userAuth, getCredentials, refreshPortal, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (userAuth.loading) return null;
  if (!userAuth.user) return <Navigate to="/login" replace />;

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
      const creds = getCredentials('user');
      await callBackend('change_password', {
        ...creds,
        currentPassword,
        newPassword,
        confirmPassword,
      });
      await refreshPortal('user');
      showToast('Kata sandi berhasil diperbarui.');
      navigate('/generator', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Buat kata sandi baru"
      subtitle={
        userAuth.user.mustChangePassword
          ? 'Administrator mereset kata sandi akun Anda. Buat kata sandi pribadi sebelum menggunakan aplikasi.'
          : 'Perbarui kata sandi akun Anda secara berkala.'
      }
    >
      <div className="space-y-4">
        {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordField
            label="Kata sandi saat ini / sementara"
            required
            requiredMark
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <PasswordField
            label="Kata sandi baru (minimal 8 karakter)"
            required
            requiredMark
            minLength={8}
            autoComplete="new-password"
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
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <PasswordMatchIndicator password={newPassword} confirmPassword={confirmPassword} />

          <Button type="submit" fullWidth size="lg" icon={KeyRound} loading={submitting}>
            Simpan kata sandi baru
          </Button>
        </form>

        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-center gap-4">
          {!userAuth.user.mustChangePassword ? (
            <Button variant="ghost" size="sm" onClick={() => navigate('/generator')}>
              Kembali ke Generator
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" icon={LogOut} onClick={() => logout('user')}>
            Keluar dari akun
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
