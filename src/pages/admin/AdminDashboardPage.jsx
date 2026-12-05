import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Ticket,
  Smartphone,
  Share2,
  Settings,
  RefreshCw,
  LogOut,
  PlusCircle,
  Layers,
  Copy,
  Download,
  HardDriveUpload,
  KeyRound,
  Trash2,
  Eye,
  CalendarClock,
  ShieldCheck,
  Search,
  ExternalLink,
  MailCheck,
  History,
  ArrowRight,
  MonitorSmartphone,
  CheckCircle2,
  Unlink,
  Ban,
  UserPlus,
  FileSpreadsheet,
  UploadCloud,
  Database,
  Wand2,
  ReceiptText,
  XCircle,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  useBranding,
  DEFAULT_APP_BASE_URL,
  normalizeAppBaseUrl,
} from '../../context/BrandingContext';
import { useToast } from '../../context/ToastContext';
import { callBackend } from '../../services/apiClient';
import {
  downloadActivationCodesXlsx,
  downloadBulkRegisterResultXlsx,
  downloadBulkUserTemplateXlsx,
  parseBulkUserXlsxFile,
} from '../../utils/xlsxBuilder';
import { TeamCorporateSummaryPanel } from '../../components/illustrations/CorporateOrnaments';
import BrandMark from '../../components/ui/BrandMark';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import NoticeBanner from '../../components/ui/NoticeBanner';
import EditorialFooter from '../../components/ui/EditorialFooter';
import Modal from '../../components/ui/Modal';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { InputField, SelectField, TextareaField } from '../../components/ui/FormFields';

const DASH_CACHE_KEY = 'edu_prompt_admin_dash_cache_v4';

const DEVICE_LIMIT_CHOICES = [
  { value: 1, title: '1 Perangkat', desc: 'Ketat (Single Device)' },
  { value: 2, title: '2 Perangkat', desc: 'Laptop + HP / Tablet' },
  { value: 3, title: '3 Perangkat', desc: 'Fleksibel (3 Device)' },
  { value: 5, title: '5 Perangkat', desc: 'Multi-Perangkat' },
  { value: 0, title: 'Tanpa Batas', desc: 'Bebas Banyak Device' },
];

const EMPTY_DASHBOARD = {
  appBaseUrl: DEFAULT_APP_BASE_URL,
  schemaStatus: { needsUpgrade: false, outdatedCount: 0, missingBySheet: {} },
  devicePolicy: { maxDevicesPerUser: 1, options: [1, 2, 3, 5, 0] },
  emailQuota: { available: false, remaining: null, checkedAt: '', status: 'unavailable', error: '' },
  stats: { totalUsers: 0, activeUsers: 0, availableCodes: 0, activeDevices: 0, totalReferrals: 0, pendingVerifications: 0 },
  users: [],
  codes: [],
  verifications: [],
  logs: [],
};

function generatePreviewActivationCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n) =>
    Array.from({ length: n }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  return `MIM-${pick(4)}-${pick(4)}`;
}

function formatDeviceLimitLabel(limit) {
  const num = Number(limit);
  if (num === 0) return 'Tanpa Batas';
  return `${num || 1} Perangkat`;
}

function readCachedDashboard() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DASH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.stats ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedDashboard(data) {
  if (typeof window === 'undefined' || !data) return;
  try {
    window.sessionStorage.setItem(DASH_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Abaikan kuota storage
  }
}

function toDatetimeLocalValue(wibStr) {
  if (!wibStr) return '';
  return String(wibStr).trim().replace(' ', 'T').slice(0, 16);
}

export default function AdminDashboardPage() {
  const { adminAuth, getCredentials, logout } = useAuth();
  const { branding, refreshBranding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const initialCached = useMemo(() => readCachedDashboard(), []);
  const [dashboard, setDashboard] = useState(() => initialCached || EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(() => !initialCached);
  const [refreshing, setRefreshing] = useState(false);

  // Kebijakan Device & Domain Web Utama
  const [selectedDeviceLimit, setSelectedDeviceLimit] = useState(() =>
    Number(initialCached?.devicePolicy?.maxDevicesPerUser ?? 1)
  );
  const [savingDevicePolicy, setSavingDevicePolicy] = useState(false);
  const [domainInput, setDomainInput] = useState(
    () =>
      normalizeAppBaseUrl(initialCached?.appBaseUrl || branding.appBaseUrl) ||
      DEFAULT_APP_BASE_URL
  );
  const [savingDomain, setSavingDomain] = useState(false);

  const activeAppBaseUrl = useMemo(
    () =>
      normalizeAppBaseUrl(dashboard.appBaseUrl || branding.appBaseUrl) ||
      DEFAULT_APP_BASE_URL,
    [dashboard.appBaseUrl, branding.appBaseUrl]
  );

  // Update Struktur Database
  const [upgradingDb, setUpgradingDb] = useState(false);
  const [dbUpgradeResult, setDbUpgradeResult] = useState(null);

  // Pendaftaran User Manual (5 Bidang)
  const [manualForm, setManualForm] = useState({
    name: '',
    email: '',
    accessCode: generatePreviewActivationCode(),
    expiryPreset: '30',
    customExpiryDate: '',
    maxDevices: 'global',
    sendEmail: true,
  });
  const [creatingManualUser, setCreatingManualUser] = useState(false);
  const [manualCreatedResult, setManualCreatedResult] = useState(null);

  // Pendaftaran Massal via Excel Ber-Trigger
  const [excelRows, setExcelRows] = useState([]);
  const [excelFileName, setExcelFileName] = useState('');
  const [excelSendEmails, setExcelSendEmails] = useState(false);
  const [parsingExcel, setParsingExcel] = useState(false);
  const [processingExcelBulk, setProcessingExcelBulk] = useState(false);
  const [bulkUserResult, setBulkUserResult] = useState(null);

  // Modal Kelola Device & Masa Berlaku User
  const [deviceModal, setDeviceModal] = useState({
    open: false,
    userId: null,
    customLimit: 'global',
    expiryValue: '',
  });
  const [savingUserDeviceLimit, setSavingUserDeviceLimit] = useState(false);
  const [savingUserExpiry, setSavingUserExpiry] = useState(false);
  const [resettingDeviceId, setResettingDeviceId] = useState(null);

  const [activeTab, setActiveTab] = useState('users');

  // Kode Aktivasi Undangan (lama tetap tersedia)
  const [singleEmail, setSingleEmail] = useState('');
  const [singleDays, setSingleDays] = useState('0');
  const [creatingSingle, setCreatingSingle] = useState(false);
  const [createdSingle, setCreatedSingle] = useState(null);

  const [bulkEmails, setBulkEmails] = useState('');
  const [bulkDays, setBulkDays] = useState('0');
  const [creatingBulk, setCreatingBulk] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);

  // Pencarian & Filter
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [codeSearch, setCodeSearch] = useState('');
  const [codeStatusFilter, setCodeStatusFilter] = useState('all');

  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: '',
    variant: 'danger',
    onConfirm: null,
  });
  const [confirmBusy, setConfirmBusy] = useState(false);

  const [viewCodeModal, setViewCodeModal] = useState({ open: false, data: null });
  const [expiryModal, setExpiryModal] = useState({ open: false, codeId: null, value: '' });
  const [resetResultModal, setResetResultModal] = useState({ open: false, data: null });
  const [driveBackupResult, setDriveBackupResult] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [backingUp, setBackingUp] = useState(false);

  const loadDashboard = useCallback(
    async ({ forceRefresh = false } = {}) => {
      setRefreshing(true);
      try {
        const res = await callBackend('admin_dashboard', {
          ...getCredentials('admin'),
          forceRefresh,
        });
        if (res.data) {
          const nextData = {
            appBaseUrl:
              normalizeAppBaseUrl(res.data.appBaseUrl) ||
              normalizeAppBaseUrl(branding.appBaseUrl) ||
              DEFAULT_APP_BASE_URL,
            schemaStatus: res.data.schemaStatus || EMPTY_DASHBOARD.schemaStatus,
            devicePolicy: res.data.devicePolicy || { maxDevicesPerUser: 1, options: [1, 2, 3, 5, 0] },
            emailQuota: res.data.emailQuota || EMPTY_DASHBOARD.emailQuota,
            stats: res.data.stats || EMPTY_DASHBOARD.stats,
            users: res.data.users || [],
            codes: res.data.codes || [],
            verifications: res.data.verifications || [],
            logs: res.data.logs || [],
          };
          setDashboard(nextData);
          setSelectedDeviceLimit(Number(nextData.devicePolicy.maxDevicesPerUser ?? 1));
          setDomainInput(nextData.appBaseUrl);
          writeCachedDashboard(nextData);
        }
      } catch (err) {
        showToast(err.message || 'Gagal memuat dashboard admin.', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getCredentials, showToast, branding.appBaseUrl]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeDeviceModalUser = useMemo(() => {
    if (!deviceModal.open || !deviceModal.userId) return null;
    return dashboard.users.find((u) => Number(u.id) === Number(deviceModal.userId)) || null;
  }, [dashboard.users, deviceModal.open, deviceModal.userId]);

  const copyText = async (text, label = 'Teks') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} berhasil disalin.`);
    } catch {
      showToast(`Gagal menyalin ${label.toLowerCase()}.`, 'error');
    }
  };

  const handleUpgradeDatabase = async () => {
    setUpgradingDb(true);
    try {
      const res = await callBackend('admin_upgrade_database', getCredentials('admin'));
      setDbUpgradeResult(res.data);
      showToast(res.message || 'Struktur database berhasil diperbarui.');
      await loadDashboard({ forceRefresh: true });
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui struktur database.', 'error');
    } finally {
      setUpgradingDb(false);
    }
  };

  const handleSaveDomainSetting = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const normalized = domainInput.trim()
      ? normalizeAppBaseUrl(domainInput.trim())
      : DEFAULT_APP_BASE_URL;
    if (!normalized) {
      showToast(
        'Format Domain tidak valid. Gunakan contoh: https://generatormedia.sditmutiarainsan.sch.id',
        'error'
      );
      return;
    }
    setSavingDomain(true);
    try {
      const res = await callBackend('admin_update_settings', {
        ...getCredentials('admin'),
        appName: branding.appName || 'Edu-Prompt Media',
        appTagline: branding.appTagline ?? 'by Sulthan Hadist',
        appCredit: branding.appCredit ?? 'by Sulthan Hadist',
        appBaseUrl: normalized,
        maxDevicesPerUser: Number(dashboard.devicePolicy?.maxDevicesPerUser ?? 1),
        removeLogo: false,
        logoUpload: null,
      });
      setDomainInput(normalized);
      showToast(res.message || `Domain aplikasi diperbarui ke ${normalized}.`);
      await Promise.all([loadDashboard({ forceRefresh: true }), refreshBranding()]);
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan pengaturan domain.', 'error');
    } finally {
      setSavingDomain(false);
    }
  };

  const handleSaveGlobalDevicePolicy = async () => {
    setSavingDevicePolicy(true);
    try {
      const res = await callBackend('admin_update_device_policy', {
        ...getCredentials('admin'),
        maxDevicesPerUser: Number(selectedDeviceLimit),
      });
      showToast(res.message || 'Pengaturan batas perangkat disimpan.');
      await Promise.all([loadDashboard(), refreshBranding()]);
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan pengaturan perangkat.', 'error');
    } finally {
      setSavingDevicePolicy(false);
    }
  };

  const handleManualUserSubmit = async (e) => {
    e.preventDefault();
    if (manualForm.expiryPreset === 'custom' && !manualForm.customExpiryDate) {
      showToast('Pilih tanggal berakhir jika memilih Masa Berlaku Kustom.', 'error');
      return;
    }
    setCreatingManualUser(true);
    try {
      const payload = {
        ...getCredentials('admin'),
        name: manualForm.name.trim(),
        email: manualForm.email.trim(),
        accessCode: manualForm.accessCode.trim() || 'AUTO',
        expiresDays: manualForm.expiryPreset === 'custom' ? undefined : Number(manualForm.expiryPreset),
        expiresAt: manualForm.expiryPreset === 'custom' ? manualForm.customExpiryDate : undefined,
        maxDevices:
          manualForm.maxDevices === 'global' ? 'global' : Number(manualForm.maxDevices),
        sendEmail: manualForm.sendEmail,
        appOrigin: activeAppBaseUrl,
      };
      const res = await callBackend('admin_create_user_manual', payload);
      setManualCreatedResult(res.data);
      setManualForm((prev) => ({
        ...prev,
        name: '',
        email: '',
        accessCode: generatePreviewActivationCode(),
      }));
      showToast(res.message || 'Pengguna berhasil didaftarkan.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal mendaftarkan pengguna.', 'error');
    } finally {
      setCreatingManualUser(false);
    }
  };

  const handleExcelFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsingExcel(true);
    try {
      const buf = await file.arrayBuffer();
      const rows = await parseBulkUserXlsxFile(buf);
      if (!rows.length) {
        showToast('Tidak ada baris data pengguna yang ditemukan dalam Excel.', 'error');
        setExcelRows([]);
        setExcelFileName('');
      } else {
        setExcelRows(rows);
        setExcelFileName(file.name);
        setBulkUserResult(null);
        showToast(`${rows.length} baris pengguna siap diproses dari ${file.name}.`);
      }
    } catch (err) {
      showToast(err.message || 'Gagal membaca file Excel .xlsx.', 'error');
    } finally {
      setParsingExcel(false);
      e.target.value = '';
    }
  };

  const handleProcessBulkExcelUsers = async () => {
    if (!excelRows.length) return;
    setProcessingExcelBulk(true);
    try {
      const res = await callBackend('admin_bulk_register_users', {
        ...getCredentials('admin'),
        entries: excelRows.map((r) => ({
          name: r.name,
          email: r.email,
          accessCode: r.accessCode,
          expiresDays: r.expiresDays,
          expiresAt: r.expiresAt,
          maxDevices: r.maxDevices,
        })),
        sendEmails: excelSendEmails,
        appOrigin: activeAppBaseUrl,
      });
      setBulkUserResult(res.data);
      setExcelRows([]);
      setExcelFileName('');
      showToast(res.message || 'Pendaftaran massal selesai.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal memproses pendaftaran massal.', 'error');
    } finally {
      setProcessingExcelBulk(false);
    }
  };

  const openDeviceModal = (user) => {
    setDeviceModal({
      open: true,
      userId: user.id,
      customLimit:
        user.customDeviceLimit !== null && user.customDeviceLimit !== undefined
          ? String(user.customDeviceLimit)
          : 'global',
      expiryValue: toDatetimeLocalValue(user.expiresAt),
    });
  };

  const handleSaveUserDeviceLimit = async () => {
    if (!activeDeviceModalUser) return;
    setSavingUserDeviceLimit(true);
    try {
      const val = deviceModal.customLimit === 'global' ? 'global' : Number(deviceModal.customLimit);
      const res = await callBackend('admin_update_device_policy', {
        ...getCredentials('admin'),
        userId: activeDeviceModalUser.id,
        userDeviceLimit: val,
      });
      showToast(res.message || 'Batas perangkat pengguna diperbarui.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui batas perangkat pengguna.', 'error');
    } finally {
      setSavingUserDeviceLimit(false);
    }
  };

  const handleSaveUserExpiry = async (customExpiryOverride) => {
    if (!activeDeviceModalUser) return;
    setSavingUserExpiry(true);
    try {
      const val = customExpiryOverride !== undefined ? customExpiryOverride : deviceModal.expiryValue;
      const res = await callBackend('admin_update_user_expiry', {
        ...getCredentials('admin'),
        userId: activeDeviceModalUser.id,
        expiresAt: val,
      });
      if (customExpiryOverride === '') {
        setDeviceModal((prev) => ({ ...prev, expiryValue: '' }));
      }
      showToast(res.message || 'Masa berlaku akun diperbarui.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui masa berlaku akun.', 'error');
    } finally {
      setSavingUserExpiry(false);
    }
  };

  const handleResetSingleDevice = async (userId, deviceId) => {
    setResettingDeviceId(deviceId);
    try {
      const res = await callBackend('admin_reset_device', {
        ...getCredentials('admin'),
        userId,
        deviceId,
      });
      showToast(res.message || 'Perangkat dilepas.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal melepas perangkat.', 'error');
    } finally {
      setResettingDeviceId(null);
    }
  };

  const handleCreateSingleCode = async (e) => {
    e.preventDefault();
    setCreatingSingle(true);
    try {
      const res = await callBackend('admin_create_code', {
        ...getCredentials('admin'),
        assignedEmail: singleEmail.trim(),
        expiresDays: Number(singleDays),
        appOrigin: activeAppBaseUrl,
      });
      setCreatedSingle(res.data);
      setSingleEmail('');
      showToast(res.message || 'Kode aktivasi berhasil dibuat.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal membuat kode aktivasi.', 'error');
    } finally {
      setCreatingSingle(false);
    }
  };

  const handleCreateBulkCodes = async (e) => {
    e.preventDefault();
    setCreatingBulk(true);
    try {
      const res = await callBackend('admin_create_bulk_codes', {
        ...getCredentials('admin'),
        bulkEmails,
        expiresDays: Number(bulkDays),
        appOrigin: activeAppBaseUrl,
      });
      setBulkResult(res.data);
      setBulkEmails('');
      showToast(res.message || 'Pembuatan kode massal selesai.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal membuat kode massal.', 'error');
    } finally {
      setCreatingBulk(false);
    }
  };

  const runConfirmedAction = (config) => {
    setConfirmState({ open: true, variant: 'danger', ...config });
  };

  const executeConfirm = async (noteValue) => {
    if (!confirmState.onConfirm) return;
    setConfirmBusy(true);
    try {
      await confirmState.onConfirm(noteValue || '');
      setConfirmState((prev) => ({ ...prev, open: false }));
    } catch (err) {
      showToast(err.message || 'Operasi gagal dijalankan.', 'error');
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleViewCode = async (codeId) => {
    try {
      const res = await callBackend('admin_view_code', { ...getCredentials('admin'), codeId });
      setViewCodeModal({ open: true, data: res.data });
    } catch (err) {
      showToast(err.message || 'Gagal membaca kode aktivasi.', 'error');
    }
  };

  const handleSaveExpiry = async (customValue) => {
    try {
      const res = await callBackend('admin_update_code_expiry', {
        ...getCredentials('admin'),
        codeId: expiryModal.codeId,
        expiresAt: customValue,
      });
      setExpiryModal({ open: false, codeId: null, value: '' });
      showToast(res.message || 'Tanggal kedaluwarsa diperbarui.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal mengubah kedaluwarsa.', 'error');
    }
  };

  const handleExportXlsx = async () => {
    setExporting(true);
    try {
      const res = await callBackend('admin_export_codes', getCredentials('admin'));
      await downloadActivationCodesXlsx(res.data?.rows || []);
      showToast('File Excel (.xlsx) kode aktivasi diunduh.');
    } catch (err) {
      showToast(err.message || 'Gagal mengekspor kode.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleBackupDrive = async () => {
    setBackingUp(true);
    try {
      const res = await callBackend('admin_backup_drive', getCredentials('admin'));
      setDriveBackupResult(res.data);
      showToast(res.message || 'Backup berhasil disimpan.');
      await loadDashboard();
    } catch (err) {
      showToast(err.message || 'Gagal membuat backup Google Drive.', 'error');
    } finally {
      setBackingUp(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return dashboard.users.filter((u) => {
      if (userStatusFilter === 'active' && (u.status !== 'active' || u.isExpired)) return false;
      if (userStatusFilter === 'suspended' && u.status !== 'suspended') return false;
      if (userStatusFilter === 'expired' && !u.isExpired) return false;
      if (!q) return true;
      return (
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.referralCode || '').toLowerCase().includes(q)
      );
    });
  }, [dashboard.users, userSearch, userStatusFilter]);

  const filteredCodes = useMemo(() => {
    const q = codeSearch.trim().toLowerCase();
    return dashboard.codes.filter((c) => {
      const eff = c.effectiveStatus || c.status;
      if (codeStatusFilter !== 'all' && eff !== codeStatusFilter) return false;
      if (!q) return true;
      return (
        String(c.assignedEmail || '').toLowerCase().includes(q) ||
        String(c.assignedName || '').toLowerCase().includes(q) ||
        String(c.usedByEmail || '').toLowerCase().includes(q) ||
        String(c.usedByName || '').toLowerCase().includes(q)
      );
    });
  }, [dashboard.codes, codeSearch, codeStatusFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FD] bg-corporate-mesh">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="focus:outline-none">
              <BrandMark size="sm" />
            </Link>
            <Badge tone="orange">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Studio
            </Badge>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-extrabold">
            <span className="text-[#2563EB]">Dashboard</span>
            <Link to="/admin/settings" className="text-[#475569] hover:text-[#2563EB] transition-colors">
              Domain, Branding &amp; Logo
            </Link>
            <Link to="/" className="text-[#475569] hover:text-[#2563EB] transition-colors">
              Beranda Depan
            </Link>
            <Link to="/generator" className="text-[#475569] hover:text-[#2563EB] transition-colors">
              Generator
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden lg:inline-block rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 text-xs font-bold text-[#1E293B]">
              {adminAuth.user?.email}
            </span>
            <Link to="/admin/settings" className="md:hidden">
              <Button size="xs" variant="soft" icon={Settings}>
                Branding
              </Button>
            </Link>
            <Link to="/" className="md:hidden">
              <Button size="xs" variant="light">
                Beranda
              </Button>
            </Link>
            <Button
              size="xs"
              variant="light"
              icon={RefreshCw}
              loading={refreshing || loading}
              onClick={() => loadDashboard({ forceRefresh: true })}
            >
              Segarkan
            </Button>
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

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* NOTICE UPDATE STRUKTUR DATABASE JIKA ADA KOLOM BARU */}
        {dashboard.schemaStatus?.needsUpgrade ? (
          <NoticeBanner type="warning" title="Pembaruan Struktur Kolom Google Sheets Tersedia">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
              <p className="text-xs">
                Terdeteksi {dashboard.schemaStatus.outdatedCount} sheet yang perlu disesuaikan kolom barunya (
                <code>users.max_devices</code>, <code>users.expires_at</code>, <code>access_codes</code>) tanpa menghapus data lama.
              </p>
              <Button
                size="xs"
                variant="primary"
                icon={Database}
                loading={upgradingDb}
                onClick={handleUpgradeDatabase}
                className="shrink-0"
              >
                Update Struktur Database Sekarang
              </Button>
            </div>
          </NoticeBanner>
        ) : null}

        {dbUpgradeResult ? (
          <NoticeBanner type="success" title="Update Struktur & Kolom Database Berhasil">
            <p className="text-xs">
              Versi Skema <strong>{dbUpgradeResult.schemaVersion}</strong> telah diterapkan ke Google Sheets. Override device yang dimigrasikan:{' '}
              <strong>{dbUpgradeResult.migratedDeviceOverrides || 0}</strong> akun.
            </p>
          </NoticeBanner>
        ) : null}

        {/* SECTION 1: CORPORATE ADMIN OVERVIEW + ORNAMENT PANEL */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 text-xs font-extrabold text-[#1D4ED8]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Manajemen Terpadu Google Sheets &amp; Drive
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#0F172A] tracking-tight leading-[1.14]">
              Kendali penuh <span className="text-[#2563EB]">akses, perangkat &amp; pengguna</span>
            </h1>
            <p className="text-sm text-[#475569] max-w-xl leading-relaxed">
              Daftarkan akun secara manual maupun massal via Excel ber-trigger dropdown, atur masa berlaku &amp; kebijakan multi-device, serta sinkronkan pembaruan kolom database secara aman.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={Database} loading={upgradingDb} onClick={handleUpgradeDatabase}>
                <span>Update Database Sheets</span>
              </Button>
              <Button variant="outline" icon={Download} loading={exporting} onClick={handleExportXlsx}>
                <span>Unduh Excel (.xlsx)</span>
              </Button>
              <Button variant="light" icon={HardDriveUpload} loading={backingUp} onClick={handleBackupDrive}>
                <span>Backup Drive</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <TeamCorporateSummaryPanel className="max-w-md mx-auto" />
          </div>
        </section>

        {/* KPI ROW */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard label="Total Pengguna" value={dashboard.stats.totalUsers} icon={Users} accent="orange" />
          <StatCard label="Pengguna Aktif" value={dashboard.stats.activeUsers} icon={UserCheck} accent="emerald" delay={0.04} />
          <StatCard label="Kode Tersedia" value={dashboard.stats.availableCodes} icon={Ticket} accent="sky" delay={0.08} />
          <StatCard label="Perangkat Aktif" value={dashboard.stats.activeDevices} icon={Smartphone} accent="amber" delay={0.12} />
          <StatCard label="Total Referral" value={dashboard.stats.totalReferrals} icon={Share2} accent="violet" delay={0.16} />
          <StatCard
            label="Kuota Email Tersisa"
            value={dashboard.emailQuota?.available ? dashboard.emailQuota.remaining : '—'}
            hint={dashboard.emailQuota?.available
              ? `penerima tersisa · cek ${dashboard.emailQuota.checkedAt || 'sekarang'}`
              : 'Kuota MailApp belum dapat dibaca'}
            icon={MailCheck}
            accent={dashboard.emailQuota?.status === 'available' ? 'emerald' : 'amber'}
            delay={0.2}
          />
        </section>

        {dashboard.emailQuota?.status === 'low' || dashboard.emailQuota?.status === 'empty' ? (
          <NoticeBanner
            type={dashboard.emailQuota.status === 'empty' ? 'error' : 'warning'}
            title={dashboard.emailQuota.status === 'empty' ? 'Kuota Email Hari Ini Habis' : 'Kuota Email Hampir Habis'}
          >
            Tersisa <strong>{dashboard.emailQuota.remaining}</strong> penerima email. Email undangan dan hasil verifikasi yang melebihi kuota tidak akan terkirim sampai kuota MailApp tersedia kembali.
          </NoticeBanner>
        ) : dashboard.emailQuota?.status === 'unavailable' ? (
          <NoticeBanner type="warning" title="Kuota Email Tidak Dapat Dibaca">
            {dashboard.emailQuota.error || 'Pastikan izin pengiriman email MailApp sudah disetujui pada deployment Apps Script.'}
          </NoticeBanner>
        ) : null}

        {/* PENGATURAN PERANGKAT & DOMAIN WEB UTAMA */}
        <section className="space-y-6">
          <Card animate delay={0.04} className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                    Pengaturan Domain Web Utama (Tautan Referral &amp; Email Sistem)
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Saat disimpan, seluruh tautan referral pengguna, link pendaftaran undangan, reset sandi, dan verifikasi pembayaran otomatis mengikuti domain ini tanpa mengubah kode.
                  </p>
                </div>
              </div>
              <Badge tone="green" className="self-start sm:self-center shrink-0 font-mono">
                {activeAppBaseUrl}
              </Badge>
            </div>

            <form onSubmit={handleSaveDomainSetting} className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <InputField
                  label="URL / Domain Web Aktif"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder={DEFAULT_APP_BASE_URL}
                  hint={`Pratinjau Link Referral: ${(normalizeAppBaseUrl(domainInput) || activeAppBaseUrl)}/register?ref=MIMR-XXXX`}
                />
              </div>
              <div className="flex items-center gap-2 shrink-0 sm:pb-5">
                <Button
                  type="button"
                  variant="light"
                  size="sm"
                  onClick={() => setDomainInput(DEFAULT_APP_BASE_URL)}
                >
                  Default
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={Globe}
                  loading={savingDomain}
                  loadingText="Menyimpan Domain..."
                >
                  Simpan Domain
                </Button>
              </div>
            </form>
          </Card>

          <Card animate delay={0.05} className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-[#0F172A]">
                    Pengaturan Batas Perangkat Global (Device Policy)
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Atur jumlah perangkat/browser maksimal yang dapat digunakan akun secara bersamaan secara default.
                  </p>
                </div>
              </div>
              <Badge tone="green" className="self-start sm:self-center shrink-0">
                Aktif Saat Ini: {formatDeviceLimitLabel(dashboard.devicePolicy?.maxDevicesPerUser ?? 1)}
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {DEVICE_LIMIT_CHOICES.map((opt) => {
                const isSelected = Number(selectedDeviceLimit) === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedDeviceLimit(opt.value)}
                    className={`text-left rounded-2xl border p-3.5 transition-all relative ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF] shadow-xs ring-2 ring-[#2563EB]/20'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#93C5FD]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-sm font-black text-[#0F172A]">{opt.title}</span>
                      {isSelected ? <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" /> : null}
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-1 leading-snug">{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-[#64748B]">
                Akun yang diberi batas device khusus (via Pendaftaran Manual, Excel, atau tombol Kelola Device) tetap mengikuti kuota masing-masing.
              </p>
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={MonitorSmartphone}
                loading={savingDevicePolicy}
                onClick={handleSaveGlobalDevicePolicy}
                className="shrink-0"
              >
                Simpan Pengaturan Device
              </Button>
            </div>
          </Card>
        </section>

        {/* SECTION 2: CORPORATE BLUE BAND — PENDAFTARAN USER MANUAL & MASSAL EXCEL BER-TRIGGER */}
        <section className="rounded-2xl bg-corporate-band border border-[#BFDBFE] p-6 sm:p-8 space-y-6 shadow-soft">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <h2 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Pendaftaran Pengguna <span className="text-[#2563EB]">Manual &amp; Massal Excel</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Daftarkan akun baru langsung dengan pengaturan kode, masa berlaku, dan batas device, atau unggah template Excel ber-trigger dropdown.
            </p>
            <div className="w-10 h-0.5 bg-[#2563EB] mx-auto rounded-full pt-0.5" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* KARTU KIRI: PENDAFTARAN USER MANUAL (5 BIDANG) */}
            <Card animate className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Pendaftaran User Manual</h3>
                  <p className="text-xs text-[#64748B]">Akun langsung aktif beserta kode &amp; sandi sementara.</p>
                </div>
              </div>

              <form onSubmit={handleManualUserSubmit} className="space-y-3.5">
                <InputField
                  label="1. Nama Lengkap"
                  required
                  requiredMark
                  maxLength={120}
                  value={manualForm.name}
                  onChange={(e) => setManualForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Ahmad Fauzi, M.Pd."
                />

                <InputField
                  label="2. Email"
                  type="email"
                  required
                  requiredMark
                  maxLength={190}
                  value={manualForm.email}
                  onChange={(e) => setManualForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="nama@sekolah.sch.id"
                />

                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-[#334155]">3. Generate Kode</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={64}
                      value={manualForm.accessCode}
                      onChange={(e) => setManualForm((p) => ({ ...p, accessCode: e.target.value.toUpperCase() }))}
                      placeholder="AUTO atau MIM-XXXX-XXXX"
                      className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-sm font-mono font-bold text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/15"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="soft"
                      icon={Wand2}
                      onClick={() =>
                        setManualForm((p) => ({ ...p, accessCode: generatePreviewActivationCode() }))
                      }
                    >
                      Generate
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <SelectField
                    label="4. Masa Berlaku"
                    value={manualForm.expiryPreset}
                    onChange={(e) => setManualForm((p) => ({ ...p, expiryPreset: e.target.value }))}
                  >
                    <option value="0">Tanpa Batas Waktu</option>
                    <option value="7">7 Hari</option>
                    <option value="14">14 Hari</option>
                    <option value="30">30 Hari</option>
                    <option value="90">90 Hari (3 Bulan)</option>
                    <option value="180">180 Hari (6 Bulan)</option>
                    <option value="365">365 Hari (1 Tahun)</option>
                    <option value="custom">Pilih Tanggal Kustom...</option>
                  </SelectField>

                  <SelectField
                    label="5. Jumlah Device"
                    value={manualForm.maxDevices}
                    onChange={(e) => setManualForm((p) => ({ ...p, maxDevices: e.target.value }))}
                  >
                    <option value="global">
                      Ikut Global ({formatDeviceLimitLabel(dashboard.devicePolicy?.maxDevicesPerUser ?? 1)})
                    </option>
                    <option value="1">1 Perangkat</option>
                    <option value="2">2 Perangkat</option>
                    <option value="3">3 Perangkat</option>
                    <option value="5">5 Perangkat</option>
                    <option value="0">Tanpa Batas</option>
                  </SelectField>
                </div>

                {manualForm.expiryPreset === 'custom' ? (
                  <InputField
                    label="Tanggal Berakhir Akun (WIB)"
                    type="date"
                    required
                    value={manualForm.customExpiryDate}
                    onChange={(e) => setManualForm((p) => ({ ...p, customExpiryDate: e.target.value }))}
                  />
                ) : null}

                <label className="flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={manualForm.sendEmail}
                    onChange={(e) => setManualForm((p) => ({ ...p, sendEmail: e.target.checked }))}
                    className="w-4 h-4 rounded accent-[#2563EB]"
                  />
                  Kirim email otomatis berisi kode &amp; kata sandi sementara ke pengguna
                </label>

                <Button type="submit" variant="primary" icon={UserPlus} loading={creatingManualUser} fullWidth>
                  Daftarkan Pengguna Manual
                </Button>
              </form>

              {manualCreatedResult ? (
                <NoticeBanner type="success" title={`Akun ${manualCreatedResult.name} Aktif`}>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-emerald-200 px-3 py-2">
                      <div>
                        <span className="text-[#64748B]">Sandi Sementara:</span>{' '}
                        <code className="font-black text-[#0F172A]">{manualCreatedResult.temporaryPassword}</code>
                      </div>
                      <Button
                        size="xs"
                        variant="light"
                        icon={Copy}
                        onClick={() => copyText(manualCreatedResult.temporaryPassword, 'Sandi sementara')}
                      >
                        Salin
                      </Button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-emerald-200 px-3 py-2">
                      <div>
                        <span className="text-[#64748B]">Kode Terdaftar:</span>{' '}
                        <code className="font-black text-[#1D4ED8]">{manualCreatedResult.code}</code>
                      </div>
                      <Button
                        size="xs"
                        variant="light"
                        icon={Copy}
                        onClick={() => copyText(manualCreatedResult.code, 'Kode')}
                      >
                        Salin
                      </Button>
                    </div>
                    <div className="text-[11px] text-[#334155]">
                      Berlaku: <strong>{manualCreatedResult.expiresLabel}</strong> · Device:{' '}
                      <strong>{manualCreatedResult.deviceLimitLabel}</strong> · Email:{' '}
                      <strong>{manualCreatedResult.emailSent ? 'Terkirim' : 'Tidak dikirim'}</strong>
                    </div>
                  </div>
                </NoticeBanner>
              ) : null}
            </Card>

            {/* KARTU KANAN: GENERATE MASSAL VIA TEMPLATE EXCEL BER-TRIGGER */}
            <Card animate delay={0.05} className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    Generate Massal via Excel Ber-Trigger
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Template dilengkapi dropdown pilihan untuk Kode, Masa Berlaku, &amp; Jumlah Device.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#BFDBFE] bg-[#F8FAFC] p-4 space-y-3">
                <div className="text-xs font-bold text-[#1E3A8A]">
                  Langkah 1: Unduh Template Excel dengan Trigger Dropdown
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Kolom <strong>Generate Kode</strong>, <strong>Masa Berlaku</strong>, dan <strong>Jumlah Device</strong> sudah tertanam daftar dropdown di Excel &amp; Google Sheets agar Admin tinggal pilih.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={Download}
                  onClick={async () => {
                    await downloadBulkUserTemplateXlsx();
                    showToast('Template Excel ber-trigger berhasil diunduh.');
                  }}
                >
                  Unduh Template Excel (.xlsx)
                </Button>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
                <div className="text-xs font-bold text-[#0F172A]">
                  Langkah 2: Unggah File Excel (.xlsx) yang Sudah Diisi
                </div>
                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#93C5FD] bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] p-5 cursor-pointer transition-colors text-center">
                  <UploadCloud className="w-6 h-6 text-[#2563EB]" />
                  <div className="text-xs font-extrabold text-[#1D4ED8]">
                    {parsingExcel
                      ? 'Membaca file Excel...'
                      : excelFileName
                      ? `File siap: ${excelFileName} (${excelRows.length} baris)`
                      : 'Klik untuk memilih file .xlsx hasil isian'}
                  </div>
                  <span className="text-[11px] text-[#64748B]">Mendukung maksimal 200 user per file</span>
                  <input
                    type="file"
                    accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={handleExcelFileUpload}
                    className="hidden"
                  />
                </label>

                {excelRows.length > 0 ? (
                  <div className="space-y-3 pt-1">
                    <div className="max-h-44 overflow-auto rounded-xl border border-[#E2E8F0] text-[11px]">
                      <table className="min-w-full divide-y divide-[#E2E8F0]">
                        <thead className="bg-[#F8FAFC] font-extrabold text-[#475569] text-left">
                          <tr>
                            <th className="px-2.5 py-2">Nama</th>
                            <th className="px-2.5 py-2">Email</th>
                            <th className="px-2.5 py-2">Kode</th>
                            <th className="px-2.5 py-2">Berlaku</th>
                            <th className="px-2.5 py-2">Device</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {excelRows.map((row) => (
                            <tr key={`${row.rowNumber}-${row.email}`}>
                              <td className="px-2.5 py-1.5 font-semibold text-[#0F172A]">{row.name}</td>
                              <td className="px-2.5 py-1.5 text-[#475569]">{row.email}</td>
                              <td className="px-2.5 py-1.5 font-mono text-[#1D4ED8]">{row.accessCode}</td>
                              <td className="px-2.5 py-1.5 text-[#475569]">{row.expiresLabel}</td>
                              <td className="px-2.5 py-1.5 text-[#475569]">{row.deviceLabel}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={excelSendEmails}
                        onChange={(e) => setExcelSendEmails(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#2563EB]"
                      />
                      Kirim email aktivasi ke pengguna (dibatasi kuota harian MailApp)
                    </label>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="primary"
                        icon={UserPlus}
                        loading={processingExcelBulk}
                        onClick={handleProcessBulkExcelUsers}
                        className="flex-1"
                      >
                        Proses &amp; Daftarkan ({excelRows.length} User)
                      </Button>
                      <Button
                        type="button"
                        variant="light"
                        onClick={() => {
                          setExcelRows([]);
                          setExcelFileName('');
                        }}
                      >
                        Batal
                      </Button>
                    </div>
                  </div>
                ) : null}

                {bulkUserResult ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-emerald-800">
                        {bulkUserResult.summary?.createdCount || 0} user didaftarkan ·{' '}
                        {bulkUserResult.summary?.skippedCount || 0} dilewati
                      </span>
                      <Button
                        size="xs"
                        variant="emerald"
                        icon={Download}
                        onClick={() => downloadBulkRegisterResultXlsx(bulkUserResult.results || [])}
                      >
                        Unduh Hasil (.xlsx)
                      </Button>
                    </div>
                    <div className="max-h-36 overflow-y-auto rounded-lg border border-emerald-200 bg-white divide-y divide-slate-100 text-[11px]">
                      {(bulkUserResult.results || []).slice(0, 50).map((r, i) => (
                        <div key={`${r.email}-${i}`} className="flex items-center justify-between px-3 py-1.5 gap-2">
                          <span className="truncate font-medium text-[#0F172A]">
                            {r.name} ({r.email})
                          </span>
                          <span className="font-mono font-bold text-[#1D4ED8] shrink-0">
                            {r.status === 'created' ? `${r.code} · ${r.temporaryPassword}` : r.note}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </Card>
          </div>

          {/* KARTU PENERBITAN KODE UNDANGAN SAJA (SELF-REGISTER) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#1E3A8A] text-white flex items-center justify-center shrink-0">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Buat 1 Kode Undangan Self-Register</h3>
                  <p className="text-xs text-[#64748B]">Untuk pengguna yang akan mengisi form aktivasi sendiri.</p>
                </div>
              </div>

              <form onSubmit={handleCreateSingleCode} className="space-y-4">
                <InputField
                  label="Email Tujuan (Opsional)"
                  type="email"
                  value={singleEmail}
                  onChange={(e) => setSingleEmail(e.target.value)}
                  placeholder="Kosongkan jika kode bebas dipakai siapa saja"
                />
                <SelectField
                  label="Masa Berlaku Kode"
                  value={singleDays}
                  onChange={(e) => setSingleDays(e.target.value)}
                >
                  <option value="0">Tanpa batas kedaluwarsa</option>
                  <option value="1">1 hari</option>
                  <option value="7">7 hari</option>
                  <option value="30">30 hari</option>
                </SelectField>
                <Button type="submit" variant="dark" icon={PlusCircle} loading={creatingSingle} fullWidth>
                  Generate Kode Undangan
                </Button>
              </form>

              {createdSingle ? (
                <NoticeBanner
                  type={createdSingle.assignedEmail && !createdSingle.emailSent ? 'warning' : 'success'}
                  title={createdSingle.emailSent ? 'Kode & Email Undangan Berhasil Dibuat' : 'Kode Aktivasi Berhasil Dibuat'}
                >
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-emerald-200 px-3 py-2">
                    <code className="text-sm font-black tracking-wider text-[#0F172A]">{createdSingle.code}</code>
                    <Button size="xs" variant="light" icon={Copy} onClick={() => copyText(createdSingle.code, 'Kode aktivasi')}>
                      Salin
                    </Button>
                  </div>
                  {createdSingle.assignedEmail ? (
                    <div className="mt-2 text-xs">
                      {createdSingle.emailSent
                        ? `Link pendaftaran dan kode sudah dikirim ke ${createdSingle.assignedEmail}.`
                        : `Email belum terkirim: ${createdSingle.emailError || 'periksa kuota MailApp.'}`}
                    </div>
                  ) : null}
                  {createdSingle.registrationUrl ? (
                    <a
                      href={createdSingle.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-bold underline"
                    >
                      Buka link pendaftaran <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : null}
                </NoticeBanner>
              ) : null}
            </Card>

            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#475569] text-white flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Buat Kode Undangan Massal (Daftar Email)</h3>
                  <p className="text-xs text-[#64748B]">Maksimal 200 email sekaligus (pisahkan koma/baris baru).</p>
                </div>
              </div>

              <form onSubmit={handleCreateBulkCodes} className="space-y-4">
                <TextareaField
                  label="Daftar Email Peserta"
                  rows={3}
                  value={bulkEmails}
                  onChange={(e) => setBulkEmails(e.target.value)}
                  placeholder={'guru1@sekolah.sch.id\nguru2@sekolah.sch.id'}
                />
                <SelectField
                  label="Masa Berlaku Massal"
                  value={bulkDays}
                  onChange={(e) => setBulkDays(e.target.value)}
                >
                  <option value="0">Tanpa batas kedaluwarsa</option>
                  <option value="1">1 hari</option>
                  <option value="7">7 hari</option>
                  <option value="30">30 hari</option>
                </SelectField>
                <Button type="submit" variant="light" icon={Layers} loading={creatingBulk} fullWidth>
                  Generate Kode Undangan Massal
                </Button>
              </form>

              {bulkResult ? (
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#0284C7]">
                      {bulkResult.summary?.generated || 0} kode dibuat · {bulkResult.summary?.emailsSent || 0} email terkirim
                    </span>
                    {bulkResult.createdCodes?.length > 0 ? (
                      <Button
                        size="xs"
                        variant="light"
                        icon={Copy}
                        onClick={() =>
                          copyText(
                            bulkResult.createdCodes.map((r) => `${r.email}\t${r.code}`).join('\n'),
                            'Daftar kode massal'
                          )
                        }
                      >
                        Salin Semua
                      </Button>
                    ) : null}
                  </div>
                  {bulkResult.summary?.registered?.length > 0 ? (
                    <p className="text-[11px] text-[#1D4ED8]">
                      Sudah terdaftar sebelumnya ({bulkResult.summary.registered.length}):{' '}
                      {bulkResult.summary.registered.join(', ')}
                    </p>
                  ) : null}
                  {bulkResult.createdCodes?.length > 0 ? (
                    <div className="max-h-36 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#F1F5F9] text-xs">
                      {bulkResult.createdCodes.map((row) => (
                        <div key={row.code} className="flex items-center justify-between px-3 py-1.5 gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-[#1E293B]">{row.email}</div>
                            <div className={`text-[10px] font-bold ${row.emailSent ? 'text-emerald-700' : 'text-amber-700'}`}>
                              {row.emailSent ? 'Email undangan terkirim' : `Email gagal: ${row.emailError || 'kuota tidak tersedia'}`}
                            </div>
                          </div>
                          <code className="font-bold text-[#0F172A] shrink-0">{row.code}</code>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </Card>
          </div>
        </section>

        {/* SECTION 3: TABEL PENGGUNA, KODE, & LOG */}
        <Card animate delay={0.1} className="overflow-hidden">
          <div className="px-5 pt-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
            <div className="flex flex-wrap gap-1.5 pb-3">
              {[
                { id: 'users', label: `Pengguna (${dashboard.users.length})`, icon: Users },
                { id: 'codes', label: `Kode Aktivasi (${dashboard.codes.length})`, icon: Ticket },
                {
                  id: 'verifications',
                  label: `Verifikasi Pembayaran (${dashboard.stats.pendingVerifications || 0})`,
                  icon: ReceiptText,
                },
                { id: 'logs', label: `Log Aktivitas (${dashboard.logs.length})`, icon: History },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === 'users' ? (
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Cari nama, email, atau kode referral..."
                    className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#1E293B] outline-none focus:border-[#2563EB]"
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="expired">Kedaluwarsa</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="min-w-full divide-y divide-[#E2E8F0] text-xs sm:text-sm">
                  <thead className="bg-[#F8FAFC] text-left text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                    <tr>
                      <th className="px-4 py-3">Pengguna</th>
                      <th className="px-4 py-3">Status &amp; Berlaku</th>
                      <th className="px-4 py-3">Perangkat</th>
                      <th className="px-4 py-3">Referral</th>
                      <th className="px-4 py-3">Login Terakhir</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] bg-white">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#64748B]">
                          Tidak ada pengguna yang cocok.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-3">
                            <div className="font-extrabold text-[#0F172A]">{u.name}</div>
                            <div className="text-xs text-[#64748B]">{u.email}</div>
                            {u.mustChangePassword ? (
                              <Badge tone="amber" className="mt-1">Wajib Ubah Sandi</Badge>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 space-y-1">
                            <div>
                              <Badge
                                tone={
                                  u.status !== 'active'
                                    ? 'red'
                                    : u.isExpired
                                    ? 'amber'
                                    : 'green'
                                }
                              >
                                {u.status !== 'active'
                                  ? 'Suspended'
                                  : u.isExpired
                                  ? 'Kedaluwarsa'
                                  : 'Aktif'}
                              </Badge>
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {u.expiresAt ? `s/d ${u.expiresAt}` : 'Tanpa batas waktu'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#475569]">
                            {(() => {
                              const count = u.deviceCount ?? (u.device ? 1 : 0);
                              const limit =
                                u.effectiveDeviceLimit !== undefined
                                  ? Number(u.effectiveDeviceLimit)
                                  : Number(dashboard.devicePolicy?.maxDevicesPerUser ?? 1);
                              const limitText = limit === 0 ? 'Tanpa Batas' : `${limit} maks`;
                              const devicesList = u.devices?.length ? u.devices : u.device ? [u.device] : [];
                              const atLimit = limit > 0 && count >= limit;
                              return (
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Badge tone={count === 0 ? 'slate' : atLimit ? 'amber' : 'green'}>
                                      {count} / {limit === 0 ? '∞' : limit} Device
                                    </Badge>
                                    {u.customDeviceLimit !== null && u.customDeviceLimit !== undefined ? (
                                      <Badge tone="orange">Kustom ({limitText})</Badge>
                                    ) : null}
                                  </div>
                                  {devicesList.length > 0 ? (
                                    <div>
                                      <div className="font-bold text-[#0F172A] truncate max-w-[200px]">
                                        {devicesList[0].label}
                                      </div>
                                      <div className="text-[11px] text-[#64748B]">
                                        {devicesList.length > 1
                                          ? `+${devicesList.length - 1} perangkat lain · Aktif: ${devicesList[0].lastSeenAt}`
                                          : `Aktif: ${devicesList[0].lastSeenAt}`}
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-[#94A3B8]">Belum ada perangkat terikat</span>
                                  )}
                                </div>
                              );
                            })()}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="font-mono font-bold text-[#0F172A]">{u.referralCode || '-'}</div>
                            <div className="text-[11px] text-[#64748B]">{u.referralCount || 0} undangan</div>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#64748B] whitespace-nowrap">
                            {u.lastLoginAt || '-'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <Button
                                size="xs"
                                variant="light"
                                onClick={() =>
                                  runConfirmedAction({
                                    title: u.status === 'active' ? 'Nonaktifkan Akun' : 'Aktifkan Akun',
                                    message: `Ubah status akun ${u.email} menjadi ${
                                      u.status === 'active' ? 'Suspended' : 'Aktif'
                                    }?`,
                                    confirmLabel: u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan',
                                    variant: u.status === 'active' ? 'danger' : 'emerald',
                                    onConfirm: async () => {
                                      const res = await callBackend('admin_toggle_user', {
                                        ...getCredentials('admin'),
                                        userId: u.id,
                                        newStatus: u.status === 'active' ? 'suspended' : 'active',
                                      });
                                      showToast(res.message || 'Status akun diubah.');
                                      await loadDashboard();
                                    },
                                  })
                                }
                              >
                                {u.status === 'active' ? 'Suspend' : 'Aktifkan'}
                              </Button>

                              <Button
                                size="xs"
                                variant="soft"
                                icon={KeyRound}
                                onClick={() =>
                                  runConfirmedAction({
                                    title: 'Reset Password Pengguna + Kirim Email',
                                    message: `Buat kata sandi sementara baru untuk ${u.email}, keluarkan sesi aktif, dan kirimkan pemberitahuan otomatis ke email pengguna?`,
                                    confirmLabel: 'Reset & Kirim Email',
                                    variant: 'primary',
                                    onConfirm: async () => {
                                      const res = await callBackend('admin_reset_password', {
                                        ...getCredentials('admin'),
                                        userId: u.id,
                                        appOrigin: activeAppBaseUrl,
                                      });
                                      setResetResultModal({ open: true, data: res.data });
                                      showToast(res.message || 'Password sementara dibuat.');
                                      await loadDashboard();
                                    },
                                  })
                                }
                              >
                                Reset Sandi
                              </Button>

                              <Button
                                size="xs"
                                variant="light"
                                icon={Smartphone}
                                onClick={() => openDeviceModal(u)}
                              >
                                Kelola ({u.deviceCount ?? (u.device ? 1 : 0)})
                              </Button>

                              <Button
                                size="xs"
                                variant="danger"
                                icon={Trash2}
                                aria-label={`Hapus ${u.email}`}
                                onClick={() =>
                                  runConfirmedAction({
                                    title: 'Hapus Akun Pengguna',
                                    message: `Yakin menghapus permanen akun ${u.email} beserta seluruh sesi dan perangkatnya?`,
                                    confirmLabel: 'Hapus Permanen',
                                    onConfirm: async () => {
                                      const res = await callBackend('admin_delete_user', {
                                        ...getCredentials('admin'),
                                        userId: u.id,
                                      });
                                      showToast(res.message || 'Akun dihapus.');
                                      await loadDashboard();
                                    },
                                  })
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {activeTab === 'codes' ? (
            <div className="p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={codeSearch}
                      onChange={(e) => setCodeSearch(e.target.value)}
                      placeholder="Cari nama, email tujuan, atau pemakai kode..."
                      className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white pl-10 pr-4 py-2 text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <select
                    value={codeStatusFilter}
                    onChange={(e) => setCodeStatusFilter(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-bold text-[#1E293B] outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="used">Terpakai</option>
                    <option value="expired">Kedaluwarsa</option>
                    <option value="revoked">Dicabut</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button size="sm" variant="emerald" icon={Download} loading={exporting} onClick={handleExportXlsx}>
                    Unduh Excel (.xlsx)
                  </Button>
                  <Button size="sm" variant="outline" icon={HardDriveUpload} loading={backingUp} onClick={handleBackupDrive}>
                    Backup Google Drive
                  </Button>
                </div>
              </div>

              {driveBackupResult ? (
                <NoticeBanner type="success" title="Backup Kode Aktivasi ke Google Drive Selesai">
                  File: <strong>{driveBackupResult.fileName}</strong>
                  {driveBackupResult.webViewLink ? (
                    <a
                      href={driveBackupResult.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex items-center gap-1 font-bold underline"
                    >
                      Buka di Drive <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : null}
                </NoticeBanner>
              ) : null}

              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="min-w-full divide-y divide-[#E2E8F0] text-xs sm:text-sm">
                  <thead className="bg-[#F8FAFC] text-left text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                    <tr>
                      <th className="px-4 py-3">ID &amp; Tujuan</th>
                      <th className="px-4 py-3">Status &amp; Kode Aktivasi</th>
                      <th className="px-4 py-3">Kedaluwarsa</th>
                      <th className="px-4 py-3">Dipakai Oleh</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] bg-white">
                    {filteredCodes.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#64748B]">
                          Tidak ada kode aktivasi yang cocok.
                        </td>
                      </tr>
                    ) : (
                      filteredCodes.map((c) => {
                        const eff = c.effectiveStatus || c.status;
                        const tone =
                          eff === 'active' ? 'green' : eff === 'used' ? 'blue' : eff === 'expired' ? 'amber' : 'red';
                        const label =
                          eff === 'active'
                            ? 'Aktif'
                            : eff === 'used'
                            ? 'Terpakai'
                            : eff === 'expired'
                            ? 'Kedaluwarsa'
                            : 'Dicabut';
                        return (
                          <tr key={c.id} className="hover:bg-[#F8FAFC]">
                            <td className="px-4 py-3">
                              <div className="font-extrabold text-[#0F172A]">
                                #{c.id} {c.assignedName ? `· ${c.assignedName}` : ''}
                              </div>
                              <div className="text-xs text-[#64748B]">{c.assignedEmail || 'Bebas (siapa saja)'}</div>
                            </td>
                            <td className="px-4 py-3">
                              <Badge tone={tone}>{label}</Badge>
                            </td>
                            <td className="px-4 py-3 text-xs text-[#64748B] whitespace-nowrap">
                              {c.expiresAt || <span className="text-[#94A3B8]">Tanpa batas</span>}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#64748B]">
                              {c.usedByEmail ? (
                                <div>
                                  <div className="font-bold text-[#0F172A]">{c.usedByName || c.usedByEmail}</div>
                                  <div className="text-[11px] text-[#64748B]">{c.usedByEmail}</div>
                                </div>
                              ) : (
                                <span className="text-[#94A3B8]">-</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center justify-end gap-1.5">
                                <Button size="xs" variant="light" icon={Eye} onClick={() => handleViewCode(c.id)}>
                                  Lihat Kode
                                </Button>
                                <Button
                                  size="xs"
                                  variant="light"
                                  icon={CalendarClock}
                                  onClick={() =>
                                    setExpiryModal({
                                      open: true,
                                      codeId: c.id,
                                      value: toDatetimeLocalValue(c.expiresAt),
                                    })
                                  }
                                >
                                  Atur Masa
                                </Button>
                                {c.status === 'active' && c.usedCount === 0 ? (
                                  <Button
                                    size="xs"
                                    variant="soft"
                                    icon={Ban}
                                    onClick={() =>
                                      runConfirmedAction({
                                        title: 'Cabut Kode Aktivasi',
                                        message: `Cabut kode #${c.id} agar tidak lagi dapat digunakan untuk mendaftar?`,
                                        confirmLabel: 'Cabut Kode',
                                        onConfirm: async () => {
                                          const res = await callBackend('admin_revoke_code', {
                                            ...getCredentials('admin'),
                                            codeId: c.id,
                                          });
                                          showToast(res.message || 'Kode dicabut.');
                                          await loadDashboard();
                                        },
                                      })
                                    }
                                  >
                                    Cabut
                                  </Button>
                                ) : null}
                                <Button
                                  size="xs"
                                  variant="danger"
                                  icon={Trash2}
                                  aria-label={`Hapus kode ${c.id}`}
                                  onClick={() =>
                                    runConfirmedAction({
                                      title: 'Hapus Kode Aktivasi',
                                      message: `Hapus permanen baris kode #${c.id}?`,
                                      confirmLabel: 'Hapus',
                                      onConfirm: async () => {
                                        const res = await callBackend('admin_delete_code', {
                                          ...getCredentials('admin'),
                                          codeId: c.id,
                                        });
                                        showToast(res.message || 'Kode dihapus.');
                                        await loadDashboard();
                                      },
                                    })
                                  }
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {activeTab === 'verifications' ? (
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Antrean Verifikasi Pembayaran</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Periksa identitas dan bukti pembayaran sebelum menyetujui atau menolak pengajuan.
                  </p>
                </div>
                <Badge tone={(dashboard.stats.pendingVerifications || 0) > 0 ? 'amber' : 'green'}>
                  {dashboard.stats.pendingVerifications || 0} menunggu
                </Badge>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
                <table className="min-w-full divide-y divide-[#E2E8F0] text-xs sm:text-sm">
                  <thead className="bg-[#F8FAFC] text-left text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                    <tr>
                      <th className="px-4 py-3">Pendaftar</th>
                      <th className="px-4 py-3">Perangkat &amp; Instansi</th>
                      <th className="px-4 py-3">Bukti Pembayaran</th>
                      <th className="px-4 py-3">Status &amp; Kode Aktivasi</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] bg-white">
                    {dashboard.verifications.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#64748B]">
                          Belum ada pengajuan verifikasi pembayaran.
                        </td>
                      </tr>
                    ) : (
                      dashboard.verifications.map((item) => {
                        const isPending = item.status === 'pending';
                        const statusLabel = isPending ? 'Menunggu' : item.status === 'approved' ? 'Disetujui' : 'Ditolak';
                        const statusTone = isPending ? 'amber' : item.status === 'approved' ? 'green' : 'red';
                        return (
                          <tr key={item.id} className="hover:bg-[#F8FAFC] align-top">
                            <td className="px-4 py-3">
                              <div className="font-extrabold text-[#0F172A]">#{item.id} · {item.fullName}</div>
                              <div className="text-xs text-[#64748B]">{item.email}</div>
                              <div className="text-[11px] text-[#94A3B8] mt-1">Dikirim {item.createdAt || '-'}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-[#0F172A]">{item.deviceName}</div>
                              <div className="text-xs text-[#64748B]">{item.institution}</div>
                            </td>
                            <td className="px-4 py-3">
                              {item.proofUrl ? (
                                <a
                                  href={item.proofUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 font-bold text-[#1D4ED8] hover:underline"
                                >
                                  <FileSpreadsheet className="w-4 h-4" />
                                  <span className="max-w-[180px] truncate">{item.proofFileName || 'Buka bukti'}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                <span className="text-[#94A3B8]">Berkas tidak tersedia</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <Badge tone={statusTone}>{statusLabel}</Badge>
                              {item.status === 'approved' ? (
                                item.issuedCode ? (
                                  <div className="mt-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/85 p-2.5 space-y-1.5 max-w-[260px]">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E40AF]">
                                        Kode Aktivasi
                                      </span>
                                      <Badge tone={item.issuedCodeUsed ? 'slate' : 'green'}>
                                        {item.issuedCodeUsed ? 'Sudah Dipakai' : 'Siap Dipakai'}
                                      </Badge>
                                    </div>
                                    <div className="font-mono text-xs sm:text-sm font-black tracking-wider text-[#1D4ED8] select-all">
                                      {item.issuedCode}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                      <button
                                        type="button"
                                        onClick={() => copyText(item.issuedCode, 'Kode aktivasi')}
                                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#BFDBFE] hover:bg-[#DBEAFE] px-2 py-1 text-[11px] font-bold text-[#1D4ED8] transition-colors"
                                      >
                                        <Copy className="w-3 h-3" />
                                        Salin Kode
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          copyText(
                                            `${activeAppBaseUrl}/register?email=${encodeURIComponent(item.email)}&code=${encodeURIComponent(item.issuedCode)}&name=${encodeURIComponent(item.fullName)}`,
                                            'Link pendaftaran'
                                          )
                                        }
                                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#BFDBFE] hover:bg-[#DBEAFE] px-2 py-1 text-[11px] font-bold text-[#1D4ED8] transition-colors"
                                      >
                                        <Share2 className="w-3 h-3" />
                                        Salin Link
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="mt-1.5 text-[11px] font-bold text-amber-700">
                                    Kode aktivasi belum diterbitkan — klik tombol di kanan.
                                  </div>
                                )
                              ) : null}
                              {item.adminNote ? <div className="text-[11px] text-[#64748B] mt-1.5 max-w-[240px]">{item.adminNote}</div> : null}
                              {item.reviewedAt ? <div className="text-[11px] text-[#94A3B8] mt-1">{item.reviewedAt}</div> : null}
                              {!isPending ? (
                                <div className={`text-[11px] font-bold mt-1 ${item.decisionEmailSent ? 'text-emerald-700' : 'text-amber-700'}`}>
                                  {item.decisionEmailSent
                                    ? `Email terkirim${item.decisionEmailSentAt ? ` · ${item.decisionEmailSentAt}` : ''}`
                                    : `Email belum terkirim${item.decisionEmailError ? ` · ${item.decisionEmailError}` : ''}`}
                                </div>
                              ) : null}
                            </td>
                            <td className="px-4 py-3">
                              {isPending ? (
                                <div className="flex flex-wrap items-center justify-end gap-1.5">
                                  <Button
                                    size="xs"
                                    variant="emerald"
                                    icon={CheckCircle2}
                                    onClick={() =>
                                      runConfirmedAction({
                                        title: 'Setujui Pembayaran & Terbitkan Kode',
                                        message: `Tandai bukti pembayaran ${item.fullName} (${item.email}) sebagai DITERIMA, terbitkan kode aktivasi otomatis, dan kirim email ke pengguna?`,
                                        confirmLabel: 'Setujui & Kirim Kode',
                                        variant: 'emerald',
                                        noteLabel: 'Catatan untuk Pendaftar (Opsional)',
                                        notePlaceholder: 'Contoh: Pembayaran terverifikasi. Silakan gunakan kode aktivasi untuk mendaftar.',
                                        onConfirm: async (note) => {
                                          const res = await callBackend('admin_review_payment_verification', {
                                            ...getCredentials('admin'),
                                            verificationId: item.id,
                                            status: 'approved',
                                            adminNote: note || '',
                                            appOrigin: activeAppBaseUrl,
                                          });
                                          if (res.data?.accessCode) {
                                            setViewCodeModal({
                                              open: true,
                                              data: {
                                                id: res.data.issuedCodeId || item.id,
                                                code: res.data.accessCode,
                                                assignedEmail: item.email,
                                                usedCount: 0,
                                                registrationUrl: res.data.registrationUrl || '',
                                              },
                                            });
                                          }
                                          showToast(
                                            res.message || 'Pembayaran disetujui.',
                                            res.data?.emailSent ? 'success' : 'error',
                                            5200
                                          );
                                          await loadDashboard({ forceRefresh: true });
                                        },
                                      })
                                    }
                                  >
                                    Setujui
                                  </Button>
                                  <Button
                                    size="xs"
                                    variant="danger"
                                    icon={XCircle}
                                    onClick={() =>
                                      runConfirmedAction({
                                        title: 'Tolak Pengajuan & Kirim Email',
                                        message: `Tolak pengajuan pembayaran ${item.fullName} (${item.email}) dan kirim notifikasi penolakan ke email pengguna?`,
                                        confirmLabel: 'Tolak & Kirim Email',
                                        variant: 'danger',
                                        noteLabel: 'Alasan Penolakan / Catatan (Dikirim ke Email User)',
                                        notePlaceholder: 'Contoh: Bukti transfer belum jelas atau nominal belum sesuai.',
                                        onConfirm: async (note) => {
                                          const res = await callBackend('admin_review_payment_verification', {
                                            ...getCredentials('admin'),
                                            verificationId: item.id,
                                            status: 'rejected',
                                            adminNote: note || '',
                                            appOrigin: activeAppBaseUrl,
                                          });
                                          showToast(
                                            res.message || 'Pengajuan ditolak.',
                                            res.data?.emailSent ? 'success' : 'error',
                                            5200
                                          );
                                          await loadDashboard({ forceRefresh: true });
                                        },
                                      })
                                    }
                                  >
                                    Tolak
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex flex-col items-end gap-1.5">
                                  {item.decisionEmailSent ? (
                                    <div className="text-right text-[11px] font-bold text-emerald-700">Email keputusan terkirim</div>
                                  ) : null}
                                  <Button
                                    size="xs"
                                    variant={item.status === 'approved' && !item.issuedCode ? 'primary' : 'soft'}
                                    icon={MailCheck}
                                    onClick={() =>
                                      runConfirmedAction({
                                        title:
                                          item.status === 'approved' && !item.issuedCode
                                            ? 'Terbitkan Kode Aktivasi & Kirim Email'
                                            : 'Kirim Ulang Email Keputusan',
                                        message:
                                          item.status === 'approved' && !item.issuedCode
                                            ? `Terbitkan kode aktivasi untuk ${item.fullName} (${item.email}) dan kirimkan melalui email?`
                                            : `Kirim ulang email status ${statusLabel.toLowerCase()} kepada ${item.email}?`,
                                        confirmLabel:
                                          item.status === 'approved' && !item.issuedCode
                                            ? 'Buat Kode & Kirim'
                                            : 'Kirim Ulang',
                                        variant: 'primary',
                                        noteLabel: 'Catatan Admin untuk Email (Opsional)',
                                        notePlaceholder: 'Tulis catatan tambahan jika perlu...',
                                        defaultNote: item.adminNote || '',
                                        onConfirm: async (note) => {
                                          const res = await callBackend('admin_review_payment_verification', {
                                            ...getCredentials('admin'),
                                            verificationId: item.id,
                                            status: item.status,
                                            adminNote: note !== undefined ? note : item.adminNote || '',
                                            appOrigin: activeAppBaseUrl,
                                          });
                                          if (res.data?.accessCode) {
                                            setViewCodeModal({
                                              open: true,
                                              data: {
                                                id: res.data.issuedCodeId || item.id,
                                                code: res.data.accessCode,
                                                assignedEmail: item.email,
                                                usedCount: item.issuedCodeUsed ? 1 : 0,
                                                usedByEmail: item.issuedCodeUsed ? item.email : '',
                                                registrationUrl: res.data.registrationUrl || '',
                                              },
                                            });
                                          }
                                          showToast(
                                            res.message || 'Email keputusan diproses.',
                                            res.data?.emailSent ? 'success' : 'error',
                                            5200
                                          );
                                          await loadDashboard({ forceRefresh: true });
                                        },
                                      })
                                    }
                                  >
                                    {item.status === 'approved' && !item.issuedCode
                                      ? 'Buat Kode & Kirim Email'
                                      : item.decisionEmailSent
                                        ? 'Kirim Ulang'
                                        : 'Kirim Ulang Email'}
                                  </Button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {activeTab === 'logs' ? (
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#64748B]">Menampilkan catatan audit terbaru sistem (WIB).</p>
                {dashboard.logs.length > 0 ? (
                  <Button
                    size="xs"
                    variant="danger"
                    icon={Trash2}
                    onClick={() =>
                      runConfirmedAction({
                        title: 'Bersihkan Semua Log Aktivitas',
                        message: 'Semua catatan audit yang tersimpan akan dihapus permanen. Lanjutkan?',
                        confirmLabel: 'Bersihkan Semua',
                        onConfirm: async () => {
                          const res = await callBackend('admin_clear_audit_logs', getCredentials('admin'));
                          showToast(res.message || 'Riwayat log dibersihkan.');
                          await loadDashboard();
                        },
                      })
                    }
                  >
                    Bersihkan Semua Log
                  </Button>
                ) : null}
              </div>

              <div className="divide-y divide-[#F1F5F9] rounded-2xl border border-[#E2E8F0] bg-white">
                {dashboard.logs.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#64748B]">Belum ada log aktivitas.</div>
                ) : (
                  dashboard.logs.map((log) => (
                    <div key={log.id} className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="slate">{log.action}</Badge>
                          <span className="text-xs font-bold text-[#0F172A]">{log.actorEmail}</span>
                          <span className="text-[11px] text-[#64748B]">{log.createdAt}</span>
                        </div>
                        {log.metadata ? (
                          <div className="text-[11px] font-mono text-[#475569] truncate">{log.metadata}</div>
                        ) : null}
                      </div>

                      <Button
                        size="xs"
                        variant="ghost"
                        icon={Trash2}
                        aria-label="Hapus log"
                        onClick={async () => {
                          try {
                            await callBackend('admin_delete_audit_log', {
                              ...getCredentials('admin'),
                              logId: log.id,
                            });
                            showToast('Log dihapus.');
                            await loadDashboard();
                          } catch (err) {
                            showToast(err.message || 'Gagal menghapus log.', 'error');
                          }
                        }}
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </Card>

        {/* SECTION 4: CORPORATE BLUE CTA BANNER */}
        <section className="rounded-2xl bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#0284C7] text-white px-6 py-7 sm:px-10 sm:py-8 shadow-warm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Sesuaikan nama instansi &amp; logo aplikasi?
            </h2>
            <p className="text-xs sm:text-sm text-white/85">
              Unggah logo langsung ke Google Drive dan ubah identitas header secara real-time.
            </p>
          </div>
          <Link to="/admin/settings" className="shrink-0">
            <Button variant="white" size="lg">
              <span>Buka Branding Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </section>
      </main>

      <EditorialFooter mode="admin" />

      {/* MODALS */}
      <Modal
        open={viewCodeModal.open}
        onClose={() => setViewCodeModal({ open: false, data: null })}
        title={`Detail Kode Aktivasi #${viewCodeModal.data?.id || ''}`}
        icon={Ticket}
        maxWidth="max-w-md"
      >
        {viewCodeModal.data ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex items-center justify-between gap-3">
              <code className="text-lg font-black tracking-wider text-[#0F172A]">{viewCodeModal.data.code}</code>
              <Button size="xs" variant="primary" icon={Copy} onClick={() => copyText(viewCodeModal.data.code, 'Kode')}>
                Salin
              </Button>
            </div>
            {viewCodeModal.data.reissued ? (
              <NoticeBanner type="info">
                Kode dibuatkan ulang secara otomatis dari catatan lama agar dapat disalin kembali.
              </NoticeBanner>
            ) : null}
            <div className="text-xs space-y-1.5 text-[#475569]">
              <div><strong>Email Tujuan:</strong> {viewCodeModal.data.assignedEmail || 'Bebas'}</div>
              <div>
                <strong>Status Pemakaian:</strong>{' '}
                {viewCodeModal.data.usedCount > 0
                  ? `Dipakai oleh ${viewCodeModal.data.usedByEmail}`
                  : 'Belum digunakan'}
              </div>
            </div>
            {viewCodeModal.data.registrationUrl ? (
              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 space-y-2">
                <div className="text-[11px] font-extrabold text-[#1E40AF]">Link Pendaftaran Otomatis</div>
                <div className="text-[11px] font-mono text-[#1D4ED8] break-all">
                  {viewCodeModal.data.registrationUrl}
                </div>
                <Button
                  size="xs"
                  variant="soft"
                  icon={Share2}
                  onClick={() => copyText(viewCodeModal.data.registrationUrl, 'Link pendaftaran')}
                >
                  Salin Link Pendaftaran
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        open={expiryModal.open}
        onClose={() => setExpiryModal({ open: false, codeId: null, value: '' })}
        title={`Atur Masa Berlaku Kode #${expiryModal.codeId || ''}`}
        icon={CalendarClock}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <InputField
            label="Tanggal & Jam Kedaluwarsa (WIB)"
            type="datetime-local"
            value={expiryModal.value}
            onChange={(e) => setExpiryModal((prev) => ({ ...prev, value: e.target.value }))}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <Button size="sm" variant="light" onClick={() => handleSaveExpiry('')}>
              Hapus Batas Waktu
            </Button>
            <Button size="sm" variant="primary" onClick={() => handleSaveExpiry(expiryModal.value)}>
              Simpan Perubahan
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={resetResultModal.open}
        onClose={() => setResetResultModal({ open: false, data: null })}
        title="Password Sementara Berhasil Dibuat"
        icon={MailCheck}
        maxWidth="max-w-md"
        headerClass="bg-emerald-50 border-b border-emerald-200 text-emerald-900"
      >
        {resetResultModal.data ? (
          <div className="space-y-4">
            <NoticeBanner type={resetResultModal.data.emailSent ? 'success' : 'warning'}>
              {resetResultModal.data.emailSent
                ? `Email pemberitahuan beserta sandi sementara telah dikirim otomatis ke ${resetResultModal.data.email}.`
                : `Sandi sementara berhasil dibuat, tetapi pengiriman email mengalami kendala: ${
                    resetResultModal.data.emailError || 'Periksa kuota MailApp.'
                  }`}
            </NoticeBanner>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#475569]">Salinan Kata Sandi Sementara (Wajib Diganti Saat Login):</div>
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-center justify-between gap-3">
                <code className="text-base font-black text-[#0F172A] select-all">
                  {resetResultModal.data.temporaryPassword}
                </code>
                <Button
                  size="xs"
                  variant="light"
                  icon={Copy}
                  onClick={() => copyText(resetResultModal.data.temporaryPassword, 'Password sementara')}
                >
                  Salin
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* MODAL KELOLA PERANGKAT & MASA BERLAKU PER AKUN */}
      <Modal
        open={deviceModal.open && !!activeDeviceModalUser}
        onClose={() => setDeviceModal({ open: false, userId: null, customLimit: 'global', expiryValue: '' })}
        title={activeDeviceModalUser ? `Kelola Akses & Perangkat — ${activeDeviceModalUser.name}` : 'Kelola Perangkat'}
        icon={MonitorSmartphone}
        maxWidth="max-w-lg"
      >
        {activeDeviceModalUser ? (
          <div className="space-y-5">
            {/* BATAS DEVICE PER AKUN */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#0F172A]">Batas Perangkat Khusus Akun</div>
                  <div className="text-[11px] text-[#64748B]">{activeDeviceModalUser.email}</div>
                </div>
                <Badge tone={activeDeviceModalUser.customDeviceLimit !== null ? 'orange' : 'slate'}>
                  {activeDeviceModalUser.customDeviceLimit !== null
                    ? `Kustom: ${formatDeviceLimitLabel(activeDeviceModalUser.customDeviceLimit)}`
                    : `Global (${formatDeviceLimitLabel(dashboard.devicePolicy?.maxDevicesPerUser ?? 1)})`}
                </Badge>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
                <div className="flex-1">
                  <SelectField
                    label="Pilihan Batas Akun"
                    value={deviceModal.customLimit}
                    onChange={(e) => setDeviceModal((prev) => ({ ...prev, customLimit: e.target.value }))}
                  >
                    <option value="global">
                      Ikut Pengaturan Global ({formatDeviceLimitLabel(dashboard.devicePolicy?.maxDevicesPerUser ?? 1)})
                    </option>
                    <option value="1">1 Perangkat (Ketat)</option>
                    <option value="2">2 Perangkat</option>
                    <option value="3">3 Perangkat</option>
                    <option value="5">5 Perangkat</option>
                    <option value="0">Tanpa Batas</option>
                  </SelectField>
                </div>
                <Button size="sm" variant="primary" loading={savingUserDeviceLimit} onClick={handleSaveUserDeviceLimit}>
                  Simpan Batas
                </Button>
              </div>
            </div>

            {/* MASA BERLAKU AKUN */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-[#0F172A]">Masa Berlaku Akun (WIB)</div>
                <Badge tone={activeDeviceModalUser.isExpired ? 'amber' : 'green'}>
                  {activeDeviceModalUser.expiresAt
                    ? `s/d ${activeDeviceModalUser.expiresAt}`
                    : 'Tanpa Batas Waktu'}
                </Badge>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
                <div className="flex-1">
                  <InputField
                    label="Tanggal & Jam Berakhir"
                    type="datetime-local"
                    value={deviceModal.expiryValue}
                    onChange={(e) => setDeviceModal((prev) => ({ ...prev, expiryValue: e.target.value }))}
                  />
                </div>
                <Button
                  size="sm"
                  variant="light"
                  loading={savingUserExpiry}
                  onClick={() => handleSaveUserExpiry('')}
                >
                  Hapus Batas
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  loading={savingUserExpiry}
                  onClick={() => handleSaveUserExpiry()}
                >
                  Simpan Masa
                </Button>
              </div>
            </div>

            {/* DAFTAR PERANGKAT TERIKAT */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                  Perangkat Aktif Terdaftar ({activeDeviceModalUser.devices?.length || 0})
                </div>
                {(activeDeviceModalUser.devices?.length || 0) > 0 ? (
                  <Button
                    size="xs"
                    variant="danger"
                    icon={Unlink}
                    onClick={() =>
                      runConfirmedAction({
                        title: 'Reset Semua Perangkat',
                        message: `Lepaskan seluruh (${activeDeviceModalUser.devices.length}) perangkat aktif milik ${activeDeviceModalUser.email}?`,
                        confirmLabel: 'Reset Semua',
                        variant: 'danger',
                        onConfirm: async () => {
                          const res = await callBackend('admin_reset_device', {
                            ...getCredentials('admin'),
                            userId: activeDeviceModalUser.id,
                          });
                          showToast(res.message || 'Semua perangkat direset.');
                          await loadDashboard();
                        },
                      })
                    }
                  >
                    Reset Semua
                  </Button>
                ) : null}
              </div>

              {(activeDeviceModalUser.devices?.length || 0) === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-4 py-6 text-center text-xs text-[#64748B]">
                  Belum ada perangkat aktif yang terikat dengan akun ini.
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-0.5">
                  {activeDeviceModalUser.devices.map((dev, idx) => (
                    <div
                      key={dev.id}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Smartphone className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                          <span className="text-xs font-extrabold text-[#0F172A] truncate">
                            #{idx + 1} · {dev.label}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#475569] mt-0.5">
                          {[dev.os, dev.browser, dev.type].filter(Boolean).join(' · ') || 'Browser'}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          Terakhir aktif: {dev.lastSeenAt || dev.createdAt || '-'}
                        </div>
                      </div>
                      <Button
                        size="xs"
                        variant="light"
                        loading={resettingDeviceId === dev.id}
                        onClick={() => handleResetSingleDevice(activeDeviceModalUser.id, dev.id)}
                        className="shrink-0"
                      >
                        Lepas
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmModal
        open={confirmState.open}
        onClose={() => !confirmBusy && setConfirmState((prev) => ({ ...prev, open: false }))}
        onConfirm={executeConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        confirmVariant={confirmState.variant}
        noteLabel={confirmState.noteLabel || ''}
        notePlaceholder={confirmState.notePlaceholder || ''}
        defaultNote={confirmState.defaultNote || ''}
        noteRequired={!!confirmState.noteRequired}
        loading={confirmBusy}
      />
    </div>
  );
}
