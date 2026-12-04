import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UploadCloud, Save, LogOut, ShieldCheck, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBranding } from '../../context/BrandingContext';
import { useToast } from '../../context/ToastContext';
import { callBackend } from '../../services/apiClient';
import BrandMark from '../../components/ui/BrandMark';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import NoticeBanner from '../../components/ui/NoticeBanner';
import EditorialFooter from '../../components/ui/EditorialFooter';
import { InputField, SelectField } from '../../components/ui/FormFields';

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export default function AdminSettingsPage() {
  const { getCredentials, logout } = useAuth();
  const { branding, refreshBranding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [appName, setAppName] = useState(branding.appName || '');
  const [appTagline, setAppTagline] = useState(branding.appTagline || '');
  const [appCredit, setAppCredit] = useState(branding.appCredit || '');
  const [maxDevicesPerUser, setMaxDevicesPerUser] = useState(
    String(branding.maxDevicesPerUser !== undefined ? branding.maxDevicesPerUser : 1)
  );
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoUpload, setLogoUpload] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(branding.appLogoUrl || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAppName(branding.appName || '');
    setAppTagline(branding.appTagline || '');
    setAppCredit(branding.appCredit || '');
    if (branding.maxDevicesPerUser !== undefined) {
      setMaxDevicesPerUser(String(branding.maxDevicesPerUser));
    }
    setPreviewUrl(branding.appLogoUrl || '');
  }, [branding]);

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Format logo harus PNG, JPG, WEBP, atau GIF.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError('Ukuran file logo maksimal 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPreviewUrl(result);
      setLogoUpload({
        base64: result.replace(/^data:[^;]+;base64,/, ''),
        mimeType: file.type,
        filename: file.name,
      });
      setRemoveLogo(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!appName.trim()) {
      setError('Nama aplikasi wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const res = await callBackend('admin_update_settings', {
        ...getCredentials('admin'),
        appName: appName.trim(),
        appTagline: appTagline.trim(),
        appCredit: appCredit.trim(),
        maxDevicesPerUser: Number(maxDevicesPerUser),
        removeLogo,
        logoUpload: removeLogo ? null : logoUpload,
      });
      await refreshBranding();
      setLogoUpload(null);
      showToast(res.message || 'Pengaturan branding disimpan.');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan pengaturan branding.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FD] bg-corporate-mesh">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="focus:outline-none">
              <BrandMark size="sm" />
            </Link>
            <Badge tone="orange">
              <ShieldCheck className="w-3.5 h-3.5" />
              Branding Studio
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin">
              <Button size="xs" variant="light" icon={ArrowLeft}>
                Dashboard Admin
              </Button>
            </Link>
            <Button
              size="xs"
              variant="danger"
              icon={LogOut}
              onClick={async () => {
                await logout('admin');
                navigate('/admin', { replace: true });
              }}
            >
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
            Identitas &amp; <span className="text-[#2563EB]">Logo Aplikasi</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Logo yang diunggah disimpan ke Google Drive dan langsung diterapkan di seluruh portal pengguna maupun admin.
          </p>
          <div className="w-10 h-0.5 bg-[#2563EB] mx-auto rounded-full pt-0.5" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card variant="peach" animate className="lg:col-span-4 p-6 space-y-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#1E40AF]">
              Pratinjau Identitas
            </div>

            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 flex items-center gap-3 shadow-xs">
              <div className="w-14 h-14 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center overflow-hidden shrink-0">
                {previewUrl && !removeLogo ? (
                  <img src={previewUrl} alt="Preview logo" className="w-full h-full object-contain p-1" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#94A3B8]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-[#0F172A] truncate">{appName || 'Edu-Prompt Media'}</div>
                <div className="text-xs text-[#64748B] truncate">{appTagline || 'Tagline aplikasi'}</div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-[#334155]">
              {[
                { num: '1', text: 'Format PNG, JPG, WEBP, atau GIF hingga 2 MB.' },
                { num: '2', text: 'Tersimpan aman pada folder Drive aplikasi Anda.' },
                { num: '3', text: 'Judul tab browser dan favicon ikut diperbarui.' },
              ].map((tip) => (
                <div key={tip.num} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {tip.num}
                  </span>
                  <span className="leading-snug text-[#475569]">{tip.text}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card animate delay={0.05} className="lg:col-span-8 p-6 sm:p-8 space-y-5">
            {error ? <NoticeBanner type="error">{error}</NoticeBanner> : null}

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Nama Aplikasi"
                  requiredMark
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="Edu-Prompt Media"
                />
                <InputField
                  label="Tagline Header"
                  value={appTagline}
                  onChange={(e) => setAppTagline(e.target.value)}
                  placeholder="by Sulthan Hadist"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Kredit Footer"
                  value={appCredit}
                  onChange={(e) => setAppCredit(e.target.value)}
                  placeholder="by Sulthan Hadist"
                />
                <SelectField
                  label="Batas Maksimal Perangkat per User"
                  value={maxDevicesPerUser}
                  onChange={(e) => setMaxDevicesPerUser(e.target.value)}
                  hint="Dapat diatur juga langsung dari Dashboard Admin atau per akun."
                >
                  <option value="1">1 Perangkat (Ketat)</option>
                  <option value="2">2 Perangkat (Laptop + HP)</option>
                  <option value="3">3 Perangkat</option>
                  <option value="5">5 Perangkat</option>
                  <option value="0">Tanpa Batas (Multi-Device Bebas)</option>
                </SelectField>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5 space-y-3">
                <div className="text-xs font-bold text-[#334155]">Unggah File Logo Baru</div>
                <label className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#0F172A] cursor-pointer shadow-xs transition-colors">
                  <UploadCloud className="w-4 h-4 text-[#2563EB]" />
                  <span>Pilih File Logo (PNG/JPG/WEBP/GIF)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {logoUpload ? (
                  <div className="text-xs font-semibold text-emerald-700">
                    Siap diunggah: {logoUpload.filename}
                  </div>
                ) : null}

                <label className="flex items-center gap-2 text-xs font-bold text-[#1E293B] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={removeLogo}
                    onChange={(e) => {
                      setRemoveLogo(e.target.checked);
                      if (e.target.checked) {
                        setLogoUpload(null);
                        setPreviewUrl('');
                      } else {
                        setPreviewUrl(branding.appLogoUrl || '');
                      }
                    }}
                    className="w-4 h-4 rounded accent-[#2563EB]"
                  />
                  Hapus logo kustom dan gunakan inisial huruf bawaan
                </label>
              </div>

              <div className="pt-2 flex justify-end border-t border-[#E2E8F0]">
                <Button type="submit" variant="primary" size="lg" icon={Save} loading={saving}>
                  Simpan Pengaturan Aplikasi
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </main>

      <EditorialFooter mode="admin" />
    </div>
  );
}
