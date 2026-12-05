import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, UserPlus, KeyRound, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SlidingSplitAuth from '../components/auth/SlidingSplitAuth';
import { InputField, PasswordField } from '../components/ui/FormFields';
import { PasswordMatchIndicator, PasswordStrengthMeter } from '../components/ui/PasswordStrengthMeter';
import Button from '../components/ui/Button';
import NoticeBanner from '../components/ui/NoticeBanner';

export default function UserAuthSplitPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRegisterRoute = location.pathname === '/register';

  const initialRef = (searchParams.get('ref') || '').toUpperCase().trim();
  const validInitialRef = /^MIMR-[A-HJ-NP-Z2-9]{8}$/.test(initialRef) ? initialRef : '';
  const initialInvitationName = (searchParams.get('name') || '').trim();
  const initialInvitationEmail = (searchParams.get('email') || '').trim().toLowerCase();
  const initialInvitationCode = (searchParams.get('code') || '').trim().toUpperCase();

  const { userAuth, login, register } = useAuth();
  const { showToast } = useToast();

  // State Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // State Registrasi
  const [regForm, setRegForm] = useState({
    name: initialInvitationName,
    email: initialInvitationEmail,
    activationCode: initialInvitationCode,
    referralCode: validInitialRef,
    password: '',
    confirmPassword: '',
  });
  const [regError, setRegError] = useState('');
  const [regBusy, setRegBusy] = useState(false);

  if (!userAuth.loading && userAuth.user) {
    if (userAuth.user.mustChangePassword) return <Navigate to="/change-password" replace />;
    return <Navigate to="/generator" replace />;
  }

  const updateReg = (key, val) => setRegForm((prev) => ({ ...prev, [key]: val }));

  const handleModeToggle = (toRegister) => {
    setLoginError('');
    setRegError('');
    if (toRegister) {
      navigate('/register');
    } else {
      navigate('/login');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const data = await login({ portal: 'user', email, password });
      showToast('Selamat datang kembali!');
      if (data.user?.mustChangePassword) {
        navigate('/change-password', { replace: true });
      } else {
        navigate('/generator', { replace: true });
      }
    } catch (err) {
      setLoginError(err.message || 'Email atau kata sandi tidak sesuai.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    if (regForm.password.length < 8) {
      setRegError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setRegError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    setRegBusy(true);
    try {
      await register(regForm);
      showToast('Akun berhasil dibuat dan diaktifkan!');
      navigate('/referral?welcome=1', { replace: true });
    } catch (err) {
      setRegError(err.message || 'Registrasi gagal.');
    } finally {
      setRegBusy(false);
    }
  };

  const loginSlot = (
    <div className="space-y-5">
      <div className="text-center md:text-left space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">Masuk Akun</h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          Gunakan email dan kata sandi resmi Anda untuk mengakses workspace generator.
        </p>
      </div>

      {/* Ringkasan Keamanan Mini Bergaya Korporat */}
      <div className="flex items-center justify-center md:justify-start gap-2 pt-0.5">
        {[
          { Icon: Lock, label: 'Terenkripsi' },
          { Icon: Mail, label: 'Reset Email' },
          { Icon: Sparkles, label: '36 Format Media' },
        ].map(({ Icon, label }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 text-[10px] font-bold text-[#475569]"
          >
            <Icon className="w-3 h-3 text-[#2563EB]" />
            {label}
          </span>
        ))}
      </div>

      {loginError ? <NoticeBanner type="error">{loginError}</NoticeBanner> : null}

      <form onSubmit={handleLoginSubmit} className="space-y-4">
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
            className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Lupa kata sandi?</span>
          </Link>
        </div>

        <Button type="submit" fullWidth size="lg" icon={LogIn} loading={loginBusy}>
          Masuk ke Workspace
        </Button>
      </form>
    </div>
  );

  const registerSlot = (
    <div className="space-y-4">
      <div className="text-center md:text-left space-y-1">
        <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Aktivasi Akun Baru</h1>
        <p className="text-xs text-[#64748B]">
          Masukkan kode aktivasi yang diberikan administrator untuk mendaftar.
        </p>
      </div>

      {regError ? <NoticeBanner type="error">{regError}</NoticeBanner> : null}

      <form onSubmit={handleRegisterSubmit} className="space-y-3">
        <InputField
          label="Nama lengkap"
          required
          requiredMark
          maxLength={120}
          autoComplete="name"
          placeholder="Nama lengkap Anda"
          value={regForm.name}
          onChange={(e) => updateReg('name', e.target.value)}
        />

        <InputField
          label="Email"
          type="email"
          required
          requiredMark
          maxLength={190}
          autoComplete="email"
          placeholder="nama@email.com"
          value={regForm.email}
          onChange={(e) => updateReg('email', e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            label="Kode aktivasi"
            required
            requiredMark
            maxLength={40}
            autoComplete="off"
            placeholder="MIM-XXXX-XXXX"
            value={regForm.activationCode}
            onChange={(e) => updateReg('activationCode', e.target.value.toUpperCase())}
          />
          <InputField
            label="Kode referral (opsional)"
            maxLength={20}
            autoComplete="off"
            placeholder="MIMR-XXXXXXXX"
            value={regForm.referralCode}
            onChange={(e) => updateReg('referralCode', e.target.value.toUpperCase())}
          />
        </div>

        <PasswordField
          label="Kata sandi (minimal 8 karakter)"
          required
          requiredMark
          minLength={8}
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          value={regForm.password}
          onChange={(e) => updateReg('password', e.target.value)}
        />

        <PasswordStrengthMeter password={regForm.password} />

        <PasswordField
          label="Ulangi kata sandi"
          required
          requiredMark
          minLength={8}
          autoComplete="new-password"
          placeholder="Ketik ulang kata sandi"
          value={regForm.confirmPassword}
          onChange={(e) => updateReg('confirmPassword', e.target.value)}
        />

        <PasswordMatchIndicator password={regForm.password} confirmPassword={regForm.confirmPassword} />

        <Button type="submit" fullWidth size="md" icon={UserPlus} loading={regBusy}>
          Aktifkan &amp; Buat Akun
        </Button>
      </form>
    </div>
  );

  return (
    <SlidingSplitAuth
      isRightActive={isRegisterRoute}
      onToggleMode={handleModeToggle}
      primaryLabel="Masuk Akun"
      secondaryLabel="Aktivasi Kode"
      leftSlot={loginSlot}
      rightSlot={registerSlot}
      minHeightClass="md:min-h-[650px]"
      overlayWhenLeftVisible={{
        badge: 'Portal Pendidik & Pengguna',
        title: 'Halo, Selamat Datang!',
        description:
          'Belum memiliki akun aktif? Aktifkan akun baru Anda menggunakan kode aktivasi resmi dari administrator.',
        ctaLabel: 'Daftar dengan Kode',
      }}
      overlayWhenRightVisible={{
        badge: 'Sudah Terdaftar?',
        title: 'Selamat Datang Kembali!',
        description:
          'Masuk langsung menggunakan email dan kata sandi Anda untuk melanjutkan penyusunan media ajar.',
        ctaLabel: 'Masuk Akun',
      }}
    />
  );
}
