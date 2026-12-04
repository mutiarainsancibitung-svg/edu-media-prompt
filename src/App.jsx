import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { ToastProvider } from './context/ToastContext';
import { BrandingProvider, useBranding } from './context/BrandingContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ToastContainer from './components/ui/ToastContainer';

import FrontDashboardPage from './pages/FrontDashboardPage';
import UserAuthSplitPage from './pages/UserAuthSplitPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import ReferralPage from './pages/ReferralPage';
import GeneratorPage from './pages/GeneratorPage';
import VerificationPage from './pages/VerificationPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminSetupPage from './pages/admin/AdminSetupPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

function FullscreenLoader({ label = 'Memuat aplikasi...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F9FD] bg-corporate-mesh gap-3 text-[#475569]">
      <div className="w-11 h-11 rounded-2xl bg-white border border-[#DCE6F3] shadow-soft flex items-center justify-center text-[#2563EB]">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
      <div className="text-xs font-bold tracking-wide">{label}</div>
    </div>
  );
}

function RequireUser({ children, allowWhenMustChange = false }) {
  const { userAuth } = useAuth();
  if (userAuth.loading) return <FullscreenLoader label="Memeriksa sesi pengguna..." />;
  if (!userAuth.user) return <Navigate to="/login" replace />;
  if (userAuth.user.mustChangePassword && !allowWhenMustChange) {
    return <Navigate to="/change-password" replace />;
  }
  return children;
}

function GuestOnlyUser({ children }) {
  const { userAuth } = useAuth();
  if (userAuth.loading) return <FullscreenLoader label="Memuat portal..." />;
  if (userAuth.user) {
    return <Navigate to={userAuth.user.mustChangePassword ? '/change-password' : '/generator'} replace />;
  }
  return children;
}

function RequireAdmin({ children, inlineLogin = false }) {
  const { adminAuth } = useAuth();
  const { branding } = useBranding();
  if (branding.loading) return <FullscreenLoader label="Memuat konfigurasi..." />;
  if (branding.setupRequired) return <Navigate to="/admin/setup" replace />;
  if (adminAuth.loading) return <FullscreenLoader label="Memeriksa sesi admin..." />;
  if (!adminAuth.user) return inlineLogin ? <AdminLoginPage /> : <Navigate to="/admin" replace />;
  return children;
}

function GuestOnlyAdmin({ children }) {
  const { adminAuth } = useAuth();
  const { branding } = useBranding();
  if (branding.loading) return <FullscreenLoader label="Memuat konfigurasi..." />;
  if (branding.setupRequired) return <Navigate to="/admin/setup" replace />;
  if (adminAuth.loading) return <FullscreenLoader label="Memeriksa sesi admin..." />;
  if (adminAuth.user) return <Navigate to="/admin" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Dashboard Depan Sebelum Masuk Akun */}
      <Route path="/" element={<FrontDashboardPage />} />

      {/* Portal Autentikasi Sliding Split */}
      <Route
        path="/login"
        element={
          <GuestOnlyUser>
            <UserAuthSplitPage />
          </GuestOnlyUser>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnlyUser>
            <UserAuthSplitPage />
          </GuestOnlyUser>
        }
      />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verification" element={<VerificationPage />} />
      {/* Alias sesuai tautan lama/ejaan yang sudah beredar. */}
      <Route path="/verfication" element={<VerificationPage />} />
      <Route
        path="/change-password"
        element={
          <RequireUser allowWhenMustChange>
            <ChangePasswordPage />
          </RequireUser>
        }
      />
      <Route
        path="/referral"
        element={
          <RequireUser>
            <ReferralPage />
          </RequireUser>
        }
      />
      <Route
        path="/generator"
        element={
          <RequireUser>
            <GeneratorPage />
          </RequireUser>
        }
      />

      <Route path="/admin/setup" element={<AdminSetupPage />} />
      <Route
        path="/admin/login"
        element={
          <GuestOnlyAdmin>
            <AdminLoginPage />
          </GuestOnlyAdmin>
        }
      />
      <Route
        path="/admin"
        element={
          <RequireAdmin inlineLogin>
            <AdminDashboardPage />
          </RequireAdmin>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <RequireAdmin>
            <AdminSettingsPage />
          </RequireAdmin>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <BrandingProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppRoutes />
              <ToastContainer />
            </BrowserRouter>
          </AuthProvider>
        </BrandingProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
