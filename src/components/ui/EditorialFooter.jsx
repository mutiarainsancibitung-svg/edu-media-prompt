import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BookOpen, ShieldCheck } from 'lucide-react';
import { useBranding } from '../../context/BrandingContext';
import BrandMark from './BrandMark';

export default function EditorialFooter({ mode = 'user' }) {
  const { branding } = useBranding();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-[#E2E8F0] pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-4">
            <BrandMark size="sm" />
            <p className="text-xs sm:text-sm text-[#64748B] max-w-sm leading-relaxed">
              Platform penyusun prompt &amp; media pembelajaran interaktif berbasis Kurikulum Merdeka dan AI untuk institusi pendidikan modern.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <span className="w-8 h-8 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shadow-xs">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="w-8 h-8 rounded-full bg-[#E0F2FE] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <div className="font-extrabold text-[#0F172A] text-sm">Platform</div>
              <ul className="space-y-2 text-[#64748B] font-medium">
                <li>
                  <Link to="/" className="hover:text-[#2563EB] transition-colors">
                    Beranda Platform
                  </Link>
                </li>
                <li>
                  <Link to="/generator" className="hover:text-[#2563EB] transition-colors">
                    Workspace Generator
                  </Link>
                </li>
                <li>
                  <Link to="/referral" className="hover:text-[#2563EB] transition-colors">
                    Program Referral
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-extrabold text-[#0F172A] text-sm">Layanan Media</div>
              <ul className="space-y-2 text-[#64748B] font-medium">
                <li>LKPD Cetak &amp; Digital</li>
                <li>Game Kelas &amp; Kuis TV</li>
                <li>Storyboard &amp; Storybook</li>
                <li>Lab Virtual &amp; IFP</li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-extrabold text-[#0F172A] text-sm">
                {mode === 'admin' ? 'Admin' : 'Akun & Bantuan'}
              </div>
              <ul className="space-y-2 text-[#64748B] font-medium">
                {mode === 'admin' ? (
                  <>
                    <li>
                      <Link to="/admin" className="hover:text-[#2563EB] transition-colors">
                        Dashboard Admin
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin/settings" className="hover:text-[#2563EB] transition-colors">
                        Branding &amp; Logo
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/login" className="hover:text-[#2563EB] transition-colors">
                        Masuk Akun
                      </Link>
                    </li>
                    <li>
                      <Link to="/register" className="hover:text-[#2563EB] transition-colors">
                        Aktivasi Akun Baru
                      </Link>
                    </li>
                    <li>
                      <Link to="/forgot-password" className="hover:text-[#2563EB] transition-colors">
                        Lupa Kata Sandi
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B] font-medium">
          <div>
            &copy; {year} {branding.appName} {branding.appCredit ? `— ${branding.appCredit}` : ''}
          </div>
          <div className="flex items-center gap-4">
            <span>Google Sheets &amp; Drive Sync</span>
            <span>Corporate Cloud UI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
