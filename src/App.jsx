import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  History,
  FileSpreadsheet,
  Settings,
  LogOut,
  Sun,
  Moon,
  Users,
  UserCheck,
  Search,
  Copy,
  Download,
  Trash2,
  Edit3,
  Plus,
  Shield,
  AlertTriangle,
  Check,
  X,
  Calendar,
  BookOpen,
  Sparkles,
  Award,
  Clock,
  Lock,
  KeyRound,
  RefreshCw,
  Upload,
  Eye,
  Info,
  ChevronRight,
  School,
  FileText,
  Save,
  RotateCcw,
  UserPlus,
  Building2,
  Database
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  writeBatch,
  query,
  where,
  getDocs,
  limit
} from 'firebase/firestore';

// ============================================================================
// KOMPONEN LOGO SEKOLAH RAKYAT (BAWAAN & DAPAT DIGANTI DI PENGATURAN)
// ============================================================================
function SchoolLogoPlaceholder({ logoUrl, size = 'md' }) {
  const [imgError, setImgError] = useState(false);
  const dim = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-20 h-20' : 'w-12 h-12';

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt="Logo Sekolah Rakyat"
        onError={() => setImgError(true)}
        className={`${dim} rounded-2xl object-contain bg-[#F6F6F6] p-1 shadow-sm border border-amber-400/50 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dim} rounded-2xl bg-[#F6F6F6] border-2 border-amber-400/80 flex items-center justify-center p-1 shadow-sm shrink-0 overflow-hidden`}
      title="Logo Sekolah Rakyat"
    >
      <svg viewBox="0 0 240 240" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        {/* Atap Rumah */}
        <path
          d="M 42 103 L 114 44 L 182 97 L 180 104 L 114 53 L 44 110 Z"
          fill="#2D2D2B"
        />
        {/* Teks Sekolah Rakyat */}
        <text
          x="110"
          y="124"
          textAnchor="middle"
          fill="#2D2D2B"
          fontFamily="'Comic Sans MS', 'Trebuchet MS', cursive, sans-serif"
          fontWeight="800"
          fontSize="33"
          letterSpacing="-0.5"
        >
          Sekolah
        </text>
        {/* Lengkungan Senyum Merah di bawah huruf 'o' */}
        <path
          d="M 103 128 Q 114 140 126 128"
          fill="none"
          stroke="#A83232"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <text
          x="112"
          y="160"
          textAnchor="middle"
          fill="#2D2D2B"
          fontFamily="'Comic Sans MS', 'Trebuchet MS', cursive, sans-serif"
          fontWeight="800"
          fontSize="33"
          letterSpacing="-0.5"
        >
          Rakyat
        </text>

        {/* Buku Terbuka (Lengkungan Merah Atas & Hitam Bawah) */}
        <path
          d="M 42 178 Q 82 155 113 185 Q 142 155 174 166 L 172 174 Q 142 164 113 192 Q 82 164 46 184 Z"
          fill="#A83232"
        />
        <path
          d="M 32 186 Q 76 172 113 191 Q 152 172 198 182 L 198 192 Q 152 182 126 196 Q 124 203 113 203 Q 101 203 99 196 Q 76 182 32 194 Z"
          fill="#2D2D2B"
        />

        {/* Pena / Pulpen di Sisi Kanan */}
        <g transform="translate(198, 56) rotate(10)">
          {/* Tutup Atas Pena */}
          <path d="M -7 8 A 7 7 0 0 1 7 8 L 7 44 L -7 44 Z" fill="#2D2D2B" />
          {/* Klip Pena */}
          <path d="M 7 12 L 13 12 L 13 38 L 9 38 L 9 16 L 7 16 Z" fill="#2D2D2B" />
          {/* Cincin Merah-Hitam Tengah */}
          <rect x="-7" y="45" width="14" height="2.5" fill="#A83232" />
          <rect x="-7" y="48.5" width="14" height="2.5" fill="#A83232" />
          <rect x="-7" y="52" width="14" height="3" fill="#2D2D2B" />
          {/* Badan Pena Merah */}
          <rect x="-7" y="56" width="14" height="36" fill="#A83232" />
          {/* Pangkal & Mata Pena (Nib) */}
          <rect x="-6.5" y="94" width="13" height="4" rx="1" fill="#A83232" />
          <path d="M -5.5 99 L 5.5 99 L 9 111 L 0 128 L -9 111 Z" fill="#A83232" />
          <circle cx="0" cy="112" r="2" fill="#F6F6F6" />
          <line x1="0" y1="114" x2="0" y2="128" stroke="#F6F6F6" strokeWidth="1.3" />
        </g>
      </svg>
    </div>
  );
}

// ============================================================================
// KONFIGURASI FIREBASE & UTILITAS PENYIMPANAN PERMANEN
// ============================================================================
const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const firebaseConfig = envConfig.apiKey
  ? envConfig
  : typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'siabsen-sma-semarang-default';

let firebaseApp = null;
let auth = null;
let db = null;
let isFirebaseEnabled = false;

if (firebaseConfig && firebaseConfig.apiKey) {
  try {
    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
    isFirebaseEnabled = true;
  } catch (err) {
    console.warn('Firebase fallback ke penyimpanan lokal:', err);
  }
}

const LOCAL_DB_KEY = 'siabsen_sma_persistent_db';
const LEGACY_DB_KEYS = ['siabsen_sma_db_v1', 'siabsen_sma_db'];

// Flag penanda bahwa state saat ini sudah dimuat secara utuh dari penyimpanan permanen
let isLocalHydrated = false;

async function sha256Hex(message) {
  try {
    const msgUint8 = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
      hash = (hash << 5) - hash + message.charCodeAt(i);
      hash |= 0;
    }
    return String(hash);
  }
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Lanjut ke fallback DOM
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function getTodayWIB() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '12';
  const d = parts.find((p) => p.type === 'day')?.value || '14';
  return `${y}-${m}-${d}`;
}

function getCurrentMonthWIB() {
  return getTodayWIB().slice(0, 7);
}

// ---------------------------------------------------------------------------
// Jendela riwayat: hanya sesi terbaru yang dimuat otomatis agar aplikasi ringan
// dan pemakaian kuota baca Firestore tetap kecil. Data lama tetap tersimpan di
// cloud dan dimuat hanya saat diminta (Riwayat "Muat lebih lama" / Rekap bulan lama).
// ---------------------------------------------------------------------------
const HISTORY_WINDOW_DAYS = 7;

function shiftISODate(iso, deltaDays) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

// Tanggal paling awal (YYYY-MM-DD, WIB) yang termasuk jendela otomatis
function getWindowStartISO() {
  return shiftISODate(getTodayWIB(), -HISTORY_WINDOW_DAYS);
}

// Salinan state untuk penyimpanan lokal: hanya memuat sesi dalam jendela
function pruneSessionsForLocal(state) {
  if (!state || !Array.isArray(state.sessions)) return state;
  const start = getWindowStartISO();
  return { ...state, sessions: state.sessions.filter((s) => (s.date || '') >= start) };
}

function formatTanggalIndonesia(dateStr) {
  if (!dateStr) return '-';
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(dt);
  } catch {
    return dateStr;
  }
}

function formatBulanTahunIndonesia(ymStr) {
  if (!ymStr) return '-';
  try {
    const [y, m] = ymStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, 15, 12, 0, 0));
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      month: 'long',
      year: 'numeric'
    }).format(dt);
  } catch {
    return ymStr;
  }
}

function formatWaktuWIB(isoStr) {
  if (!isoStr) return '-';
  try {
    return (
      new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(isoStr)) + ' WIB'
    );
  } catch {
    return isoStr;
  }
}

function getOrCreateDeviceId() {
  let id = localStorage.getItem('siabsen_device_id');
  if (!id) {
    id = 'DEV-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    localStorage.setItem('siabsen_device_id', id);
  }
  return id;
}

// ============================================================================
// DATA AWAL (SEED) & PENGGABUNGAN SKEMA AMAN ANTI-RESET
// ============================================================================
const DEFAULT_PASSWORD_HASH_CERDASBERSAMA =
  '97626348657f99e840c507639a8c90f67920445c445d4a62666e5669a319327a';

function createInitialSeedData() {
  const today = getTodayWIB();
  return {
    _schemaVersion: 2,
    appSettings: {
      schoolName: 'Sekolah Rakyat Terintegrasi Kota Semarang (Jenjang SMA)',
      academicYear: '2026/2027',
      logoUrl: '',
      editWindowHours: 24,
      restrictOwnDeviceAndCreator: true,
      maxImportSizeMB: 5,
      viewerCanDownload: true
    },
    sharedLoginSettings: {
      username: 'gurusma',
      passwordHash: DEFAULT_PASSWORD_HASH_CERDASBERSAMA,
      isActive: true,
      sessionVersion: 1,
      lastPasswordChangedAt: new Date().toISOString()
    },
    appUsers: [
      {
        id: 'u-admin',
        email: 'admin.sma@sekolahrakyat-smg.sch.id',
        name: 'Admin SIABSEN SMA',
        role: 'Admin',
        active: true
      },
      {
        id: 'u-bk',
        email: 'bk.sma@sekolahrakyat-smg.sch.id',
        name: 'Koordinator Guru BK SMA',
        role: 'Guru BK',
        active: true
      },
      {
        id: 'u-kepsek',
        email: 'kepsek.sma@sekolahrakyat-smg.sch.id',
        name: 'Kepala Sekolah SMA',
        role: 'Kepala Sekolah / Viewer',
        active: true
      }
    ],
    teachers: [
      { id: 't-1', name: 'Budi Santoso, S.Pd., M.Pd.', nip: '198004122005011003', subject: 'Matematika', active: true },
      { id: 't-2', name: 'Siti Aminah, S.Pd.', nip: '198509212010012008', subject: 'Bahasa Indonesia', active: true },
      { id: 't-3', name: 'Ahmad Fauzi, M.Si.', nip: '198203152008011005', subject: 'Fisika', active: true },
      { id: 't-4', name: 'Ratna Dewi Kusuma, S.Psi.', nip: '199001102015022001', subject: 'Bimbingan Konseling', active: true },
      { id: 't-5', name: 'Dimas Prasetyo, S.Pd.', nip: '199207182019031004', subject: 'PJOK', active: true }
    ],
    classes: [
      { id: 'c-x1', name: 'X-1', grade: 'X', waliKelas: 'Siti Aminah, S.Pd.', active: true },
      { id: 'c-xi1', name: 'XI-1', grade: 'XI', waliKelas: 'Budi Santoso, S.Pd., M.Pd.', active: true },
      { id: 'c-xii1', name: 'XII-1', grade: 'XII', waliKelas: 'Ahmad Fauzi, M.Si.', active: true }
    ],
    students: [
      { id: 's-1', classId: 'c-x1', nis: '261001', name: 'Aditya Pratama Putra', gender: 'L', active: true },
      { id: 's-2', classId: 'c-x1', nis: '261002', name: 'Aisyah Putri Ramadhani', gender: 'P', active: true },
      { id: 's-3', classId: 'c-x1', nis: '261003', name: 'Bagas Saputra Wijaya', gender: 'L', active: true },
      { id: 's-4', classId: 'c-x1', nis: '261004', name: 'Citra Ayu Lestari', gender: 'P', active: true },
      { id: 's-5', classId: 'c-x1', nis: '261005', name: 'Dimas Arya Nugroho', gender: 'L', active: true },
      { id: 's-6', classId: 'c-xi1', nis: '251001', name: 'Eka Safitri', gender: 'P', active: true },
      { id: 's-7', classId: 'c-xi1', nis: '251002', name: 'Fajar Ramadhan', gender: 'L', active: true },
      { id: 's-8', classId: 'c-xi1', nis: '251003', name: 'Gita Cahya Pertiwi', gender: 'P', active: true },
      { id: 's-9', classId: 'c-xi1', nis: '251004', name: 'Hendra Kurniawan', gender: 'L', active: true },
      { id: 's-10', classId: 'c-xii1', nis: '241001', name: 'Indah Permata Sari', gender: 'P', active: true },
      { id: 's-11', classId: 'c-xii1', nis: '241002', name: 'Joko Susilo', gender: 'L', active: true },
      { id: 's-12', classId: 'c-xii1', nis: '241003', name: 'Kartika Dewi', gender: 'P', active: true }
    ],
    activityOptions: {
      pembiasaan: ['Solat', 'Kebersihan', 'Senam', 'Literasi', 'Doa bersama'],
      kegiatanKhusus: ['Pelatihan', 'Outing class', 'Penerimaan tamu', 'Lomba', 'Upacara']
    },
    subjectSuggestions: [
      'Matematika',
      'Bahasa Indonesia',
      'Bahasa Inggris',
      'Fisika',
      'Kimia',
      'Biologi',
      'Ekonomi',
      'Sosiologi',
      'Sejarah',
      'Pendidikan Pancasila',
      'PJOK',
      'Informatika'
    ],
    sessions: [
      {
        id: 'ses-demo-1',
        date: today,
        classId: 'ALL',
        classNameSnapshot: 'Semua Kelas SMA',
        teacherId: 't-2',
        teacherNameSnapshot: 'Siti Aminah, S.Pd.',
        category: 'Absen pagi afirmasi',
        detail: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdByRole: 'Guru Pengabsen',
        createdByEmail: '',
        deviceId: 'DEV-SEED01',
        records: [
          { studentId: 's-1', studentNameSnapshot: 'Aditya Pratama Putra', classId: 'c-x1', classNameSnapshot: 'X-1', status: 'H', note: '' },
          { studentId: 's-2', studentNameSnapshot: 'Aisyah Putri Ramadhani', classId: 'c-x1', classNameSnapshot: 'X-1', status: 'H', note: '' },
          { studentId: 's-3', studentNameSnapshot: 'Bagas Saputra Wijaya', classId: 'c-x1', classNameSnapshot: 'X-1', status: 'S', note: 'Demam (surat dokter)' },
          { studentId: 's-4', studentNameSnapshot: 'Citra Ayu Lestari', classId: 'c-x1', classNameSnapshot: 'X-1', status: 'H', note: '' },
          { studentId: 's-5', studentNameSnapshot: 'Dimas Arya Nugroho', classId: 'c-x1', classNameSnapshot: 'X-1', status: 'H', note: '' },
          { studentId: 's-6', studentNameSnapshot: 'Eka Safitri', classId: 'c-xi1', classNameSnapshot: 'XI-1', status: 'H', note: '' },
          { studentId: 's-7', studentNameSnapshot: 'Fajar Ramadhan', classId: 'c-xi1', classNameSnapshot: 'XI-1', status: 'I', note: 'Acara keluarga' },
          { studentId: 's-8', studentNameSnapshot: 'Gita Cahya Pertiwi', classId: 'c-xi1', classNameSnapshot: 'XI-1', status: 'H', note: '' },
          { studentId: 's-9', studentNameSnapshot: 'Hendra Kurniawan', classId: 'c-xi1', classNameSnapshot: 'XI-1', status: 'H', note: '' },
          { studentId: 's-10', studentNameSnapshot: 'Indah Permata Sari', classId: 'c-xii1', classNameSnapshot: 'XII-1', status: 'H', note: '' },
          { studentId: 's-11', studentNameSnapshot: 'Joko Susilo', classId: 'c-xii1', classNameSnapshot: 'XII-1', status: 'H', note: '' },
          { studentId: 's-12', studentNameSnapshot: 'Kartika Dewi', classId: 'c-xii1', classNameSnapshot: 'XII-1', status: 'H', note: '' }
        ]
      }
    ],
    auditLogs: [
      {
        id: 'log-init',
        timestamp: new Date().toISOString(),
        actor: 'Sistem SIABSEN SMA',
        role: 'Sistem',
        action: 'INISIALISASI_SISTEM',
        target: 'Database Bersama',
        details: 'Inisialisasi awal aplikasi SIABSEN SMA Sekolah Rakyat Terintegrasi Kota Semarang.',
        deviceId: 'SYSTEM'
      }
    ]
  };
}

function mergeWithSchemaDefaults(raw) {
  const seed = createInitialSeedData();
  if (!raw || typeof raw !== 'object') return seed;
  return {
    _schemaVersion: 2,
    appSettings: { ...seed.appSettings, ...(raw.appSettings || {}) },
    sharedLoginSettings: { ...seed.sharedLoginSettings, ...(raw.sharedLoginSettings || {}) },
    appUsers: Array.isArray(raw.appUsers) && raw.appUsers.length > 0 ? raw.appUsers : seed.appUsers,
    teachers: Array.isArray(raw.teachers) ? raw.teachers : seed.teachers,
    classes: Array.isArray(raw.classes) ? raw.classes : seed.classes,
    students: Array.isArray(raw.students) ? raw.students : seed.students,
    activityOptions: {
      pembiasaan: Array.isArray(raw.activityOptions?.pembiasaan)
        ? raw.activityOptions.pembiasaan
        : seed.activityOptions.pembiasaan,
      kegiatanKhusus: Array.isArray(raw.activityOptions?.kegiatanKhusus)
        ? raw.activityOptions.kegiatanKhusus
        : seed.activityOptions.kegiatanKhusus
    },
    subjectSuggestions: Array.isArray(raw.subjectSuggestions)
      ? raw.subjectSuggestions
      : seed.subjectSuggestions,
    sessions: Array.isArray(raw.sessions) ? raw.sessions : seed.sessions,
    auditLogs: Array.isArray(raw.auditLogs) ? raw.auditLogs : seed.auditLogs
  };
}

function loadInitialPersistentDatabase() {
  try {
    const primary = localStorage.getItem(LOCAL_DB_KEY);
    if (primary) {
      const parsed = JSON.parse(primary);
      isLocalHydrated = true;
      return mergeWithSchemaDefaults(parsed);
    }
    for (const legacyKey of LEGACY_DB_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        const migrated = mergeWithSchemaDefaults(JSON.parse(legacyRaw));
        localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(migrated));
        isLocalHydrated = true;
        return migrated;
      }
    }
  } catch (err) {
    console.warn('Gagal membaca database lokal, memuat skema awal:', err);
  }
  const initial = createInitialSeedData();
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(initial));
    isLocalHydrated = true;
  } catch {
    // Abaikan quota error
  }
  return initial;
}

// ============================================================================
// KOMPONEN TOAST NOTIFICATION
// ============================================================================
function ToastNotification({ toast, onClose }) {
  const styles = {
    success: 'bg-emerald-600 text-white border-emerald-400',
    error: 'bg-red-600 text-white border-red-400',
    warning: 'bg-amber-500 text-slate-950 border-amber-300',
    info: 'bg-[#0F294A] text-white border-blue-400'
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-fade-in">
      <div
        className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-2xl border ${
          styles[toast.type] || styles.info
        }`}
      >
        {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
        {toast.type === 'error' && <AlertTriangle className="w-5 h-5 shrink-0" />}
        {toast.type === 'warning' && <AlertTriangle className="w-5 h-5 shrink-0" />}
        {toast.type === 'info' && <Info className="w-5 h-5 shrink-0" />}
        <p className="text-sm font-semibold flex-1 leading-snug">{toast.message}</p>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/15">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// HALAMAN LOGIN (2 JALUR: LOGIN BERSAMA GURU & LOGIN GOOGLE PERAN KHUSUS)
// ============================================================================
function LoginScreen({
  dbState,
  deviceId,
  darkMode,
  setDarkMode,
  onLoginSuccess,
  onAuditLog,
  toast,
  showToast
}) {
  const [loginMode, setLoginMode] = useState('shared'); // 'shared' | 'google'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Rate limiting state di localStorage
  const [lockUntil, setLockUntil] = useState(() => {
    const saved = localStorage.getItem('siabsen_login_lock_until');
    return saved ? Number(saved) : 0;
  });
  const [nowTs, setNowTs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingLockSeconds = Math.max(0, Math.ceil((lockUntil - nowTs) / 1000));

  // Jalur 1: Submit Login Bersama Guru
  const handleSharedLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (remainingLockSeconds > 0) {
      setErrorMsg(`Terlalu banyak percobaan gagal. Silakan tunggu ${remainingLockSeconds} detik.`);
      return;
    }

    const settings = dbState.sharedLoginSettings;
    if (!settings.isActive) {
      setErrorMsg('Login bersama guru sedang dinonaktifkan oleh Admin.');
      return;
    }

    if (!username.trim() || !password) {
      setErrorMsg('Masukkan username dan password login bersama.');
      return;
    }

    setLoading(true);
    try {
      const inputHash = await sha256Hex(password);
      const isValidUser = username.trim().toLowerCase() === settings.username.toLowerCase();
      const isValidPass = inputHash === settings.passwordHash;

      if (isValidUser && isValidPass) {
        localStorage.removeItem('siabsen_login_attempts');
        localStorage.removeItem('siabsen_login_lock_until');
        const sessionObj = {
          loginType: 'shared',
          name: 'Guru Pengabsen (Login Bersama)',
          role: 'Guru Pengabsen',
          sessionVersion: settings.sessionVersion,
          loggedInAt: new Date().toISOString(),
          deviceId
        };
        onAuditLog({
          actor: 'Login Bersama Guru',
          role: 'Guru Pengabsen',
          action: 'LOGIN_BERSAMA_BERHASIL',
          target: settings.username,
          details: `Masuk menggunakan login bersama pada perangkat ${deviceId}.`
        });
        onLoginSuccess(sessionObj);
      } else {
        const attempts = Number(localStorage.getItem('siabsen_login_attempts') || '0') + 1;
        localStorage.setItem('siabsen_login_attempts', String(attempts));
        onAuditLog({
          actor: username.trim() || 'Tidak diketahui',
          role: 'Anonim',
          action: 'LOGIN_BERSAMA_GAGAL',
          target: 'Login Bersama Guru',
          details: `Percobaan login gagal ke-${attempts} dari perangkat ${deviceId}.`
        });

        if (attempts >= 5) {
          const until = Date.now() + 60 * 1000; // Kunci 60 detik setelah 5 kali gagal
          setLockUntil(until);
          localStorage.setItem('siabsen_login_lock_until', String(until));
          localStorage.setItem('siabsen_login_attempts', '0');
          setErrorMsg('Percobaan gagal mencapai 5 kali. Login dikunci sementara selama 60 detik.');
        } else {
          setErrorMsg(`Username atau password salah. Sisa percobaan sebelum kunci sementara: ${5 - attempts} kali.`);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Jalur 2: Login Google (OAuth Firebase / Simulasi Email Terdaftar)
  const verifyAndLoginGoogleEmail = (email, displayName = '') => {
    const cleanEmail = email.trim().toLowerCase();
    const matchedUser = dbState.appUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.active
    );

    if (!matchedUser) {
      setErrorMsg(
        `Akun Google "${email}" tidak terdaftar atau dinonaktifkan. Hubungi Admin SIABSEN SMA untuk mendapatkan akses.`
      );
      onAuditLog({
        actor: email,
        role: 'Tidak Terdaftar',
        action: 'LOGIN_GOOGLE_DITOLAK',
        target: email,
        details: 'Percobaan masuk dengan akun Google yang tidak diizinkan.'
      });
      return;
    }

    const sessionObj = {
      loginType: 'google',
      email: matchedUser.email,
      name: matchedUser.name || displayName || matchedUser.email,
      role: matchedUser.role,
      loggedInAt: new Date().toISOString(),
      deviceId
    };
    onAuditLog({
      actor: sessionObj.name,
      role: sessionObj.role,
      action: 'LOGIN_GOOGLE_BERHASIL',
      target: sessionObj.email,
      details: `Masuk sebagai ${sessionObj.role} dari perangkat ${deviceId}.`
    });
    onLoginSuccess(sessionObj);
  };

  const handleGoogleOAuth = async () => {
    setErrorMsg('');
    if (!isFirebaseEnabled || !auth) {
      setErrorMsg('Gunakan tombol simulasi akun terdaftar di bawah atau masukkan email Google yang diizinkan Admin.');
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user && result.user.email) {
        verifyAndLoginGoogleEmail(result.user.email, result.user.displayName);
      }
    } catch (err) {
      setErrorMsg('Autentikasi popup Google dibatalkan atau tidak tersedia di lingkungan pratinjau. Gunakan tombol simulasi peran di bawah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F294A] via-[#173B6C] to-slate-900 flex flex-col justify-between p-4 sm:p-6">
      {/* Header Atas Login */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between pt-2">
        <span className="text-xs font-mono text-blue-200/80 bg-white/10 px-2.5 py-1 rounded-lg">
          Perangkat: {deviceId}
        </span>
        <button
          onClick={() => setDarkMode((d) => !d)}
          className="p-2.5 rounded-xl bg-white/10 text-amber-300 hover:bg-white/20 transition"
          title="Ubah Tema Terang/Gelap"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Kartu Login Utama */}
      <div className="max-w-md w-full mx-auto my-auto py-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          {/* Banner Identitas Sekolah */}
          <div className="bg-[#0F294A] px-6 py-7 text-center border-b-4 border-amber-500">
            <div className="flex justify-center mb-3">
              <SchoolLogoPlaceholder logoUrl={dbState.appSettings.logoUrl} size="lg" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">SIABSEN SMA</h1>
            <p className="text-xs sm:text-sm font-medium text-amber-300 mt-1">
              Sistem Informasi Absensi Siswa Bersama
            </p>
            <p className="text-xs text-blue-200 mt-1">{dbState.appSettings.schoolName}</p>
          </div>

          {/* Pemilih Jalur Login */}
          <div className="p-6">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setLoginMode('shared');
                  setErrorMsg('');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
                  loginMode === 'shared'
                    ? 'bg-[#0F294A] text-white shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4 text-amber-400" />
                Login Guru
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMode('google');
                  setErrorMsg('');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
                  loginMode === 'google'
                    ? 'bg-[#0F294A] text-white shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Shield className="w-4 h-4 text-amber-400" />
                Admin / BK / Kepsek
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {loginMode === 'shared' ? (
              <form onSubmit={handleSharedLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    Username Bersama
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username bersama guru"
                    autoComplete="username"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    Password Bersama
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password bersama"
                    autoComplete="current-password"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || remainingLockSeconds > 0}
                  className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  {remainingLockSeconds > 0
                    ? `Terkunci (${remainingLockSeconds}d)`
                    : loading
                    ? 'Memverifikasi...'
                    : 'Masuk sebagai Guru Pengabsen'}
                </button>

                {/* Tombol Bantu Mode Pengujian / Pengembangan */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                        Mode Pengembangan / Uji Coba:
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setUsername(dbState.sharedLoginSettings.username);
                          setPassword('cerdasbersama');
                          showToast('Kredensial contoh diisi. Klik tombol Masuk.', 'info');
                        }}
                        className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 transition"
                      >
                        Isi Contoh Akun Guru
                      </button>
                    </div>
                    <p className="text-[10px] text-amber-800/90 dark:text-amber-400/90 mt-1.5 leading-relaxed">
                      Catatan keamanan: Kredensial awal hanya untuk pengujian dan wajib diganti Admin di Tab Pengaturan sebelum operasional sekolah.
                    </p>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Jalur khusus untuk <strong>Admin</strong>, <strong>Guru Bimbingan Konseling (BK)</strong>, dan{' '}
                  <strong>Kepala Sekolah / Viewer</strong> yang emailnya telah didaftarkan Admin.
                </p>

                <button
                  type="button"
                  onClick={handleGoogleOAuth}
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white border-2 border-slate-300 dark:border-slate-700 font-bold text-sm shadow-sm transition flex items-center justify-center gap-2.5"
                >
                  <Shield className="w-5 h-5 text-blue-600" />
                  Masuk dengan Akun Google
                </button>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                  <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase">
                    Atau Simulasi Peran Terdaftar
                  </span>
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                </div>

                {/* Input Email Google Terdaftar */}
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={googleEmailInput}
                    onChange={(e) => setGoogleEmailInput(e.target.value)}
                    placeholder="email@sekolahrakyat-smg.sch.id"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => verifyAndLoginGoogleEmail(googleEmailInput)}
                    className="px-4 py-2.5 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs font-bold transition"
                  >
                    Masuk
                  </button>
                </div>

                {/* Tombol Cepat Simulasi 3 Peran Khusus */}
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Uji Cepat Peran Khusus (Mode Pengembangan):
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {dbState.appUsers
                      .filter((u) => u.active)
                      .map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => verifyAndLoginGoogleEmail(u.email, u.name)}
                          className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-left transition"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                              {u.name}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">{u.email}</div>
                          </div>
                          <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 shrink-0">
                            {u.role}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Login */}
      <p className="text-center text-xs text-blue-200/70 pb-2">
        &copy; 2026 {dbState.appSettings.schoolName} &bull; Zona Waktu WIB
      </p>

      {toast && <ToastNotification toast={toast} onClose={() => {}} />}
    </div>
  );
}

// ============================================================================
// FUNGSI PEMBENTUK TEKS REKAP WHATSAPP (LENGKAP & RINGKAS)
// ============================================================================
function buildWhatsAppRecapText({
  schoolName,
  date,
  className,
  teacherName,
  category,
  detail,
  records,
  mode = 'compact' // 'simple' | 'compact' | 'full'
}) {
  const total = records.length;
  const countH = records.filter((r) => r.status === 'H').length;
  const countS = records.filter((r) => r.status === 'S').length;
  const countI = records.filter((r) => r.status === 'I').length;
  const countA = records.filter((r) => r.status === 'A').length;
  const countU = records.filter((r) => !r.status || r.status === 'U').length;

  const statusLabel = {
    H: 'Hadir',
    S: 'Sakit',
    I: 'Izin',
    A: 'Alpa',
    U: 'Belum ditandai'
  };

  // Mode Sederhana (Singkat & Padat untuk WA)
  if (mode === 'simple') {
    const nonPresent = records.filter((r) => r.status !== 'H');
    const simpleLines = [
      `*REKAP ABSEN ${className.toUpperCase()}*`,
      `${formatTanggalIndonesia(date)}`,
      `Kegiatan: ${category}${detail ? ` (${detail})` : ''}`,
      `Pengabsen: ${teacherName}`,
      ``,
      `Hadir: ${countH}/${total} | S: ${countS} | I: ${countI} | A: ${countA}${countU > 0 ? ` | Belum: ${countU}` : ''}`
    ];

    if (nonPresent.length === 0) {
      simpleLines.push(`Ket: Nihil (Hadir semua)`);
    } else {
      simpleLines.push(``, `*Tidak Hadir:*`);
      nonPresent.forEach((r) => {
        const clsTag = r.classNameSnapshot ? ` [${r.classNameSnapshot}]` : '';
        const ket = r.note && r.note.trim() ? ` - ${r.note.trim()}` : '';
        simpleLines.push(`- ${r.studentNameSnapshot}${clsTag} (${r.status === 'U' ? 'Belum' : r.status}${ket})`);
      });
    }
    return simpleLines.join('\n');
  }

  const lines = [
    `*LAPORAN KEHADIRAN SISWA (SIABSEN SMA)*`,
    `${schoolName}`,
    ``,
    `• *Hari/Tanggal:* ${formatTanggalIndonesia(date)}`,
    `• *Kelas:* ${className}`,
    `• *Keperluan:* ${category}${detail ? ` — ${detail}` : ''}`,
    `• *Guru Pengabsen:* ${teacherName}`,
    ``,
    `*RINGKASAN KEHADIRAN (${total} Siswa):*`,
    `✅ Hadir: ${countH}`,
    `🟡 Sakit: ${countS}`,
    `🔵 Izin: ${countI}`,
    `🔴 Alpa: ${countA}`
  ];

  if (countU > 0) {
    lines.push(`⚪ Belum ditandai: ${countU}`);
  }

  lines.push('');

  if (mode === 'compact') {
    const filtered = records.filter((r) => r.status !== 'H' || (r.note && r.note.trim() !== ''));
    lines.push(`*DAFTAR SISWA TIDAK HADIR / BERKETERANGAN:*`);
    if (filtered.length === 0) {
      lines.push(`_Seluruh siswa (${total} siswa) hadir lengkap._`);
    } else {
      filtered.forEach((r, idx) => {
        const st = statusLabel[r.status] || 'Belum ditandai';
        const clsTag = r.classNameSnapshot ? ` [${r.classNameSnapshot}]` : '';
        const ket = r.note && r.note.trim() ? ` (${r.note.trim()})` : '';
        lines.push(`${idx + 1}. ${r.studentNameSnapshot}${clsTag} — *${st}*${ket}`);
      });
    }
  } else {
    lines.push(`*DAFTAR KEHADIRAN LENGKAP:*`);
    records.forEach((r, idx) => {
      const st = statusLabel[r.status] || 'Belum ditandai';
      const clsTag = r.classNameSnapshot ? ` [${r.classNameSnapshot}]` : '';
      const ket = r.note && r.note.trim() ? ` (${r.note.trim()})` : '';
      lines.push(`${idx + 1}. ${r.studentNameSnapshot}${clsTag} — *${st}*${ket}`);
    });
  }

  return lines.join('\n');
}

// ============================================================================
// TAB 1: ABSEN (FORMULIR CEPAT SMARTPHONE, KEPERLUAN BERTINGKAT, DRAFT LOKAL)
// ============================================================================
function TabAbsen({ dbState, currentUser, deviceId, updateDatabase, showToast }) {
  const activeTeachers = useMemo(
    () => dbState.teachers.filter((t) => t.active),
    [dbState.teachers]
  );
  const activeClasses = useMemo(
    () => dbState.classes.filter((c) => c.active),
    [dbState.classes]
  );

  // Muat draft lokal otomatis jika ada
  const [date, setDate] = useState(() => getTodayWIB());
  const [classId, setClassId] = useState('');
  const [teacherId, setTeacherId] = useState(() => localStorage.getItem('siabsen_last_teacher_id') || '');
  const [category, setCategory] = useState('Absen pagi afirmasi');
  const [subOption, setSubOption] = useState('Solat');
  const [customDetail, setCustomDetail] = useState('');
  const [subjectText, setSubjectText] = useState('');
  // Urutan daftar siswa untuk kategori selain mata pelajaran: 'class' (per kelas) | 'gender' (laki-laki dulu, lalu perempuan)
  const [orderMode, setOrderMode] = useState(() =>
    localStorage.getItem('siabsen_order_mode') === 'gender' ? 'gender' : 'class'
  );
  const [studentStatuses, setStudentStatuses] = useState({}); // { studentId: { status: 'H'|'S'|'I'|'A'|'U', note: '' } }

  // State validasi & modal
  const [formErrors, setFormErrors] = useState({});
  const [showUnmarkedModal, setShowUnmarkedModal] = useState(false);
  const [pendingCopyAfterSave, setPendingCopyAfterSave] = useState(false);
  const [recapMode, setRecapMode] = useState('simple'); // 'simple' | 'compact' | 'full'
  const [draftSavedAt, setDraftSavedAt] = useState(null);
  const [showSubjectDropdown, setShowSubjectDropdown] = useState(false);

  const isSubjectCategory = category === 'Absen mata pelajaran';

  // Pulihkan draft lokal saat pertama kali dimuat
  useEffect(() => {
    const rawDraft = localStorage.getItem('siabsen_sma_draft_v1');
    if (rawDraft) {
      try {
        const parsed = JSON.parse(rawDraft);
        if (parsed.date) setDate(parsed.date);
        if (parsed.classId) setClassId(parsed.classId);
        if (parsed.teacherId) setTeacherId(parsed.teacherId);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.subOption) setSubOption(parsed.subOption);
        if (parsed.customDetail) setCustomDetail(parsed.customDetail);
        if (parsed.subjectText) setSubjectText(parsed.subjectText);
        if (parsed.orderMode === 'gender' || parsed.orderMode === 'class') setOrderMode(parsed.orderMode);
        if (parsed.studentStatuses) setStudentStatuses(parsed.studentStatuses);
        setDraftSavedAt(parsed.savedAt || null);
      } catch {
        // Abaikan jika rusak
      }
    }
  }, []);

  // Simpan pilihan urutan daftar siswa ke perangkat
  useEffect(() => {
    localStorage.setItem('siabsen_order_mode', orderMode);
  }, [orderMode]);

  // Simpan pilihan pengabsen terakhir ke perangkat
  useEffect(() => {
    if (teacherId) {
      localStorage.setItem('siabsen_last_teacher_id', teacherId);
    }
  }, [teacherId]);

  // Auto-save draft lokal setiap perubahan formulir
  useEffect(() => {
    const nowStr = new Date().toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    const draftPayload = {
      date,
      classId,
      teacherId,
      category,
      subOption,
      customDetail,
      subjectText,
      orderMode,
      studentStatuses,
      savedAt: nowStr
    };
    localStorage.setItem('siabsen_sma_draft_v1', JSON.stringify(draftPayload));
    setDraftSavedAt(nowStr);
  }, [date, classId, teacherId, category, subOption, customDetail, subjectText, orderMode, studentStatuses]);

  // Daftar siswa aktif: per kelas jika Absen mata pelajaran, atau seluruh kelas SMA jika kategori lainnya
  const classStudents = useMemo(() => {
    const classMap = new Map(activeClasses.map((c) => [c.id, c.name]));
    if (isSubjectCategory) {
      if (!classId) return [];
      return dbState.students
        .filter((s) => s.classId === classId && s.active)
        .map((s) => ({ ...s, className: classMap.get(s.classId) || '-' }));
    }
    const base = dbState.students
      .filter((s) => s.active && classMap.has(s.classId))
      .map((s) => ({ ...s, className: classMap.get(s.classId) || '-' }));

    // Urutan kelas: X-1, X-2, ..., X-10, XI-1, ..., XII-1 (angka dibaca sebagai angka)
    const classRank = new Map(
      [...new Set(base.map((s) => s.className))]
        .sort((a, b) => a.localeCompare(b, 'id', { numeric: true }))
        .map((name, i) => [name, i])
    );
    const byClass = (a, b) => classRank.get(a.className) - classRank.get(b.className);

    // Array.sort bersifat stabil: siswa dalam kelas yang sama tetap mengikuti urutan data (urutan Excel)
    if (orderMode === 'gender') {
      const genderRank = (g) => (g === 'P' ? 1 : 0); // Laki-laki dulu, lalu perempuan
      return base.sort((a, b) => genderRank(a.gender) - genderRank(b.gender) || byClass(a, b));
    }
    return base.sort(byClass);
  }, [dbState.students, activeClasses, isSubjectCategory, classId, orderMode]);

  // Gabungkan daftar siswa dengan status di form
  const currentRecords = useMemo(() => {
    return classStudents.map((stu) => {
      const entry = studentStatuses[stu.id] || { status: 'U', note: '' };
      return {
        studentId: stu.id,
        studentNameSnapshot: stu.name,
        classId: stu.classId,
        classNameSnapshot: stu.className,
        nis: stu.nis,
        gender: stu.gender,
        status: entry.status || 'U',
        note: entry.note || ''
      };
    });
  }, [classStudents, studentStatuses]);

  // Hitungan real-time
  const counts = useMemo(() => {
    const res = { total: currentRecords.length, H: 0, S: 0, I: 0, A: 0, U: 0 };
    currentRecords.forEach((r) => {
      if (r.status === 'H') res.H++;
      else if (r.status === 'S') res.S++;
      else if (r.status === 'I') res.I++;
      else if (r.status === 'A') res.A++;
      else res.U++;
    });
    return res;
  }, [currentRecords]);

  // Tentukan detail keperluan final
  const resolvedDetail = useMemo(() => {
    if (category === 'Absen pagi afirmasi') return '';
    if (category === 'Pembiasaan' || category === 'Kegiatan khusus') {
      return subOption === 'Lainnya' ? customDetail.trim() : subOption;
    }
    if (category === 'Absen mata pelajaran') {
      return subjectText.trim();
    }
    return '';
  }, [category, subOption, customDetail, subjectText]);

  // Saran otomatis mata pelajaran
  const filteredSubjects = useMemo(() => {
    const q = subjectText.trim().toLowerCase();
    const list = dbState.subjectSuggestions || [];
    if (!q) return list.slice(0, 8);
    return list.filter((s) => s.toLowerCase().includes(q)).slice(0, 8);
  }, [dbState.subjectSuggestions, subjectText]);

  // Toggle status siswa (klik ulang status yang sama membatalkan ke 'U' / Belum ditandai)
  const handleToggleStatus = (studentId, newStatus) => {
    setStudentStatuses((prev) => {
      const existing = prev[studentId] || { status: 'U', note: '' };
      const nextStatus = existing.status === newStatus ? 'U' : newStatus;
      return {
        ...prev,
        [studentId]: { ...existing, status: nextStatus }
      };
    });
  };

  const handleNoteChange = (studentId, note) => {
    setStudentStatuses((prev) => {
      const existing = prev[studentId] || { status: 'U', note: '' };
      return {
        ...prev,
        [studentId]: { ...existing, note }
      };
    });
  };

  // Pintasan: Semua Hadir
  const handleMarkAllPresent = () => {
    if (classStudents.length === 0) {
      showToast(
        isSubjectCategory
          ? 'Pilih kelas terlebih dahulu sebelum menandai kehadiran.'
          : 'Belum ada siswa aktif terdaftar.',
        'warning'
      );
      return;
    }
    setStudentStatuses((prev) => {
      const next = { ...prev };
      classStudents.forEach((s) => {
        next[s.id] = { status: 'H', note: prev[s.id]?.note || '' };
      });
      return next;
    });
    showToast(`Seluruh ${classStudents.length} siswa ditandai Hadir.`, 'success');
  };

  // Pintasan: Absen Baru (reset isian)
  const handleResetForm = (skipConfirm = false) => {
    const hasProgress = Object.values(studentStatuses).some((v) => v.status !== 'U' || v.note);
    if (!skipConfirm && hasProgress) {
      // Konfirmasi tanpa window.confirm() -> menggunakan state modal atau aksi dua langkah
      setConfirmResetOpen(true);
      return;
    }
    setClassId('');
    setCategory('Absen pagi afirmasi');
    setSubOption('Solat');
    setCustomDetail('');
    setSubjectText('');
    setStudentStatuses({});
    setFormErrors({});
    localStorage.removeItem('siabsen_sma_draft_v1');
    setConfirmResetOpen(false);
    showToast('Formulir absen baru siap diisi.', 'info');
  };

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Teks Rekap WhatsApp Real-Time
  const selectedClassObj = activeClasses.find((c) => c.id === classId);
  const selectedTeacherObj = activeTeachers.find((t) => t.id === teacherId);
  const effectiveClassName = isSubjectCategory
    ? selectedClassObj
      ? selectedClassObj.name
      : '(Belum dipilih)'
    : 'Semua Kelas SMA';

  const whatsAppPreviewText = useMemo(() => {
    return buildWhatsAppRecapText({
      schoolName: dbState.appSettings.schoolName,
      date,
      className: effectiveClassName,
      teacherName: selectedTeacherObj ? selectedTeacherObj.name : '(Belum dipilih)',
      category,
      detail: resolvedDetail,
      records: currentRecords,
      mode: recapMode
    });
  }, [
    dbState.appSettings.schoolName,
    date,
    effectiveClassName,
    selectedTeacherObj,
    category,
    resolvedDetail,
    currentRecords,
    recapMode
  ]);

  // Validasi sebelum simpan
  const validateBeforeSave = () => {
    const errs = {};
    if (!date) errs.date = 'Tanggal wajib diisi.';
    if (isSubjectCategory && !classId) errs.classId = 'Pilih kelas terlebih dahulu.';
    if (!teacherId) errs.teacherId = 'Pilih nama guru pengabsen.';
    if (category !== 'Absen pagi afirmasi' && !resolvedDetail) {
      errs.detail =
        category === 'Absen mata pelajaran'
          ? 'Nama mata pelajaran wajib diisi.'
          : 'Detail kegiatan wajib dipilih atau ditulis.';
    }
    if (classStudents.length === 0) {
      errs.classId = isSubjectCategory
        ? 'Kelas terpilih belum memiliki siswa aktif.'
        : 'Belum ada siswa aktif terdaftar di sistem.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const initiateSave = (copyAfter = false) => {
    if (!validateBeforeSave()) {
      showToast('Lengkapi kolom wajib yang ditandai merah terlebih dahulu.', 'error');
      return;
    }
    if (counts.U > 0) {
      setPendingCopyAfterSave(copyAfter);
      setShowUnmarkedModal(true);
      return;
    }
    executeSaveSession(copyAfter);
  };

  const executeSaveSession = async (copyAfter = false) => {
    setShowUnmarkedModal(false);
    const nowIso = new Date().toISOString();
    const savedClassId = isSubjectCategory ? classId : 'ALL';
    const savedClassName = isSubjectCategory ? selectedClassObj.name : 'Semua Kelas SMA';

    const newSession = {
      id: 'ses-' + crypto.randomUUID().slice(0, 10),
      date,
      classId: savedClassId,
      classNameSnapshot: savedClassName,
      teacherId,
      teacherNameSnapshot: selectedTeacherObj.name,
      category,
      detail: resolvedDetail,
      createdAt: nowIso,
      updatedAt: nowIso,
      createdByRole: currentUser.role,
      createdByEmail: currentUser.email || '',
      deviceId,
      records: currentRecords.map((r) => ({
        studentId: r.studentId,
        studentNameSnapshot: r.studentNameSnapshot,
        classId: r.classId,
        classNameSnapshot: r.classNameSnapshot,
        status: r.status,
        note: r.note.trim()
      }))
    };

    updateDatabase(
      (prev) => {
        // Tambahkan saran mapel baru secara otomatis jika kategori mapel
        let updatedSubjects = prev.subjectSuggestions || [];
        if (category === 'Absen mata pelajaran' && resolvedDetail) {
          const exists = updatedSubjects.some(
            (s) => s.toLowerCase() === resolvedDetail.toLowerCase()
          );
          if (!exists) {
            updatedSubjects = [resolvedDetail, ...updatedSubjects];
          }
        }
        return {
          ...prev,
          sessions: [newSession, ...prev.sessions],
          subjectSuggestions: updatedSubjects
        };
      },
      {
        actor: `${selectedTeacherObj.name} (${currentUser.loginType === 'shared' ? 'Login Bersama' : currentUser.name})`,
        role: currentUser.role,
        action: 'BUAT_ABSEN',
        target: `${savedClassName} - ${formatTanggalIndonesia(date)}`,
        details: `${category}${resolvedDetail ? ` (${resolvedDetail})` : ''} | H:${counts.H} S:${counts.S} I:${counts.I} A:${counts.A}`
      }
    );

    if (copyAfter) {
      const copied = await copyTextToClipboard(whatsAppPreviewText);
      if (copied) {
        showToast('Absen tersimpan & rekap WhatsApp berhasil disalin!', 'success');
      } else {
        showToast('Absen tersimpan, namun browser membatasi salin otomatis. Silakan salin manual dari pratinjau.', 'warning');
      }
    } else {
      showToast('Absen tersimpan ke sistem bersama!', 'success');
    }

    // Kosongkan status siswa & draft lokal untuk siap absen berikutnya, pertahankan tanggal & pengabsen
    setClassId('');
    setStudentStatuses({});
    localStorage.removeItem('siabsen_sma_draft_v1');
  };

  return (
    <div className="space-y-5">
      {/* Bar Status Draft Lokal & Pintasan Cepat */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>
            Draft lokal otomatis tersimpan {draftSavedAt ? `pukul ${draftSavedAt} WIB` : ''}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleResetForm(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Absen Baru
        </button>
      </div>

      {/* KARTU 1: DATA ABSEN & KEPERLUAN BERTINGKAT */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0F294A] dark:text-amber-400">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Identitas Sesi Absensi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih tanggal, kelas, guru pengabsen, dan keperluan absensi.
            </p>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${isSubjectCategory ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
          {/* Tanggal */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Tanggal Absen <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">{formatTanggalIndonesia(date)}</p>
            {formErrors.date && <p className="text-xs text-red-600 mt-1 font-medium">{formErrors.date}</p>}
          </div>

          {/* Kelas (Hanya tampil jika memilih Absen mata pelajaran) */}
          {isSubjectCategory && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                Kelas SMA <span className="text-red-500">*</span>
              </label>
              <select
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setFormErrors((prev) => ({ ...prev, classId: undefined }));
                }}
                className={`w-full px-3.5 py-3 rounded-xl border ${
                  formErrors.classId
                    ? 'border-red-500 ring-2 ring-red-500/20'
                    : 'border-slate-300 dark:border-slate-700'
                } bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none`}
              >
                <option value="">-- Pilih Kelas SMA --</option>
                {activeClasses.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    Kelas {cls.name} (Wali: {cls.waliKelas || '-'})
                  </option>
                ))}
              </select>
              {formErrors.classId && (
                <p className="text-xs text-red-600 mt-1 font-medium">{formErrors.classId}</p>
              )}
            </div>
          )}

          {/* Guru Pengabsen */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Guru Pengabsen <span className="text-red-500">*</span>
            </label>
            <select
              value={teacherId}
              onChange={(e) => {
                setTeacherId(e.target.value);
                setFormErrors((prev) => ({ ...prev, teacherId: undefined }));
              }}
              className={`w-full px-3.5 py-3 rounded-xl border ${
                formErrors.teacherId
                  ? 'border-red-500 ring-2 ring-red-500/20'
                  : 'border-slate-300 dark:border-slate-700'
              } bg-white dark:bg-slate-800 text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none`}
            >
              <option value="">-- Pilih Nama Anda --</option>
              {activeTeachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Pilihan terakhir diingat otomatis di perangkat ini.
            </p>
            {formErrors.teacherId && (
              <p className="text-xs text-red-600 mt-1 font-medium">{formErrors.teacherId}</p>
            )}
          </div>
        </div>

        {/* KEPERLUAN BERTINGKAT */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Kategori Keperluan Absen <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { id: 'Absen pagi afirmasi', label: '1. Absen Pagi Afirmasi', icon: Sparkles },
              { id: 'Pembiasaan', label: '2. Pembiasaan', icon: Award },
              { id: 'Kegiatan khusus', label: '3. Kegiatan Khusus', icon: Calendar },
              { id: 'Absen mata pelajaran', label: '4. Mata Pelajaran', icon: BookOpen }
            ].map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    setFormErrors((prev) => ({ ...prev, detail: undefined }));
                    if (cat.id === 'Pembiasaan') {
                      setSubOption(dbState.activityOptions.pembiasaan[0] || 'Solat');
                    } else if (cat.id === 'Kegiatan khusus') {
                      setSubOption(dbState.activityOptions.kegiatanKhusus[0] || 'Pelatihan');
                    }
                  }}
                  className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-left text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? 'bg-[#0F294A] text-white border-[#0F294A] shadow-md ring-2 ring-amber-400/50'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-amber-400' : 'text-blue-600'}`} />
                  <span className="leading-tight">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Urutan daftar siswa (hanya untuk kategori selain mata pelajaran) */}
          {!isSubjectCategory && (
            <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-slate-800/70 border border-blue-100 dark:border-slate-700 space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                Urutan Daftar Siswa:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    id: 'class',
                    title: 'Absen sesuai kelas',
                    desc: 'Per kelas, siswa mengikuti urutan daftar Excel'
                  },
                  {
                    id: 'gender',
                    title: 'Absen sesuai jenis kelamin',
                    desc: 'Laki-laki semua kelas dahulu, lalu perempuan semua kelas'
                  }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOrderMode(opt.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      orderMode === opt.id
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-blue-400'
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.title}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        orderMode === opt.id ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sub-opsi Dinamis sesuai Kategori */}
          {category === 'Pembiasaan' && (
            <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-slate-800/70 border border-blue-100 dark:border-slate-700 space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                Pilih Jenis Pembiasaan:
              </label>
              <div className="flex flex-wrap gap-2">
                {[...dbState.activityOptions.pembiasaan, 'Lainnya'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSubOption(opt)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      subOption === opt
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {subOption === 'Lainnya' && (
                <input
                  type="text"
                  value={customDetail}
                  onChange={(e) => setCustomDetail(e.target.value)}
                  placeholder="Tuliskan nama kegiatan pembiasaan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                />
              )}
              {formErrors.detail && <p className="text-xs text-red-600 font-medium">{formErrors.detail}</p>}
            </div>
          )}

          {category === 'Kegiatan khusus' && (
            <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-slate-800/70 border border-blue-100 dark:border-slate-700 space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                Pilih Jenis Kegiatan Khusus:
              </label>
              <div className="flex flex-wrap gap-2">
                {[...dbState.activityOptions.kegiatanKhusus, 'Lainnya'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSubOption(opt)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                      subOption === opt
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {subOption === 'Lainnya' && (
                <input
                  type="text"
                  value={customDetail}
                  onChange={(e) => setCustomDetail(e.target.value)}
                  placeholder="Tuliskan nama kegiatan khusus..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-600"
                />
              )}
              {formErrors.detail && <p className="text-xs text-red-600 font-medium">{formErrors.detail}</p>}
            </div>
          )}

          {category === 'Absen mata pelajaran' && (
            <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-slate-800/70 border border-blue-100 dark:border-slate-700 space-y-2 relative">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                Nama Mata Pelajaran <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={subjectText}
                onFocus={() => setShowSubjectDropdown(true)}
                onBlur={() => setTimeout(() => setShowSubjectDropdown(false), 180)}
                onChange={(e) => {
                  setSubjectText(e.target.value);
                  setShowSubjectDropdown(true);
                  setFormErrors((prev) => ({ ...prev, detail: undefined }));
                }}
                placeholder="Ketik atau pilih mata pelajaran (misal: Matematika, Bahasa Indonesia)..."
                className="w-full px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-600"
              />
              {showSubjectDropdown && filteredSubjects.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {filteredSubjects.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onMouseDown={() => {
                        setSubjectText(subj);
                        setShowSubjectDropdown(false);
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 hover:bg-blue-600 hover:text-white border border-slate-200 dark:border-slate-700 transition"
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              )}
              {formErrors.detail && <p className="text-xs text-red-600 font-medium">{formErrors.detail}</p>}
            </div>
          )}
        </div>
      </div>

      {/* KARTU 2: HITUNGAN REAL-TIME & DAFTAR SISWA */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Daftar Kehadiran Siswa —{' '}
              {isSubjectCategory
                ? selectedClassObj
                  ? `Kelas ${selectedClassObj.name}`
                  : 'Pilih Kelas'
                : `Semua Kelas SMA (${currentRecords.length} Siswa)`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ketuk H (Hadir), S (Sakit), I (Izin), atau A (Alpa). Ketuk ulang untuk membatalkan.
            </p>
          </div>
          <button
            type="button"
            onClick={handleMarkAllPresent}
            disabled={(isSubjectCategory && !classId) || classStudents.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-sm transition"
          >
            <UserCheck className="w-4 h-4" />
            Semua Hadir
          </button>
        </div>

        {/* Counter Real-time 5 Status */}
        <div className="grid grid-cols-5 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70">
            <div className="text-lg sm:text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {counts.H}
            </div>
            <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">Hadir</div>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70">
            <div className="text-lg sm:text-xl font-extrabold text-amber-700 dark:text-amber-400">
              {counts.S}
            </div>
            <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">Sakit</div>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/70">
            <div className="text-lg sm:text-xl font-extrabold text-blue-700 dark:text-blue-400">
              {counts.I}
            </div>
            <div className="text-[11px] font-bold text-blue-800 dark:text-blue-300">Izin</div>
          </div>
          <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70">
            <div className="text-lg sm:text-xl font-extrabold text-red-700 dark:text-red-400">
              {counts.A}
            </div>
            <div className="text-[11px] font-bold text-red-800 dark:text-red-300">Alpa</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div className="text-lg sm:text-xl font-extrabold text-slate-700 dark:text-slate-300">
              {counts.U}
            </div>
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">Belum</div>
          </div>
        </div>

        {/* Daftar Siswa */}
        {isSubjectCategory && !classId ? (
          <div className="py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <Users className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Silakan pilih Kelas SMA pada bagian atas untuk menampilkan daftar siswa mata pelajaran.
            </p>
          </div>
        ) : currentRecords.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Belum ada siswa aktif pada daftar ini. Hubungi Admin untuk menambahkan siswa.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {currentRecords.map((stu, idx) => (
              <div
                key={stu.studentId}
                className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                {/* Nama & NIS Siswa */}
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {stu.studentNameSnapshot}
                      </span>
                      {!isSubjectCategory && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                          {stu.classNameSnapshot}
                        </span>
                      )}
                      {!isSubjectCategory && stu.gender && (
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                            stu.gender === 'P'
                              ? 'bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300'
                              : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                          }`}
                        >
                          {stu.gender === 'P' ? 'P' : 'L'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      NIS: {stu.nis || '-'} &bull;{' '}
                      <span
                        className={`font-semibold ${
                          stu.status === 'H'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : stu.status === 'S'
                            ? 'text-amber-600 dark:text-amber-400'
                            : stu.status === 'I'
                            ? 'text-blue-600 dark:text-blue-400'
                            : stu.status === 'A'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {stu.status === 'H'
                          ? 'Hadir'
                          : stu.status === 'S'
                          ? 'Sakit'
                          : stu.status === 'I'
                          ? 'Izin'
                          : stu.status === 'A'
                          ? 'Alpa'
                          : 'Belum ditandai'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tombol Status H/S/I/A & Keterangan */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="grid grid-cols-4 gap-1.5 sm:w-56">
                    {[
                      {
                        code: 'H',
                        label: 'H',
                        activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
                        idleClass:
                          'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      },
                      {
                        code: 'S',
                        label: 'S',
                        activeClass: 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm',
                        idleClass:
                          'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      },
                      {
                        code: 'I',
                        label: 'I',
                        activeClass: 'bg-blue-600 text-white border-blue-600 shadow-sm',
                        idleClass:
                          'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      },
                      {
                        code: 'A',
                        label: 'A',
                        activeClass: 'bg-red-600 text-white border-red-600 shadow-sm',
                        idleClass:
                          'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-red-400'
                      }
                    ].map((btn) => {
                      const isSelected = stu.status === btn.code;
                      return (
                        <button
                          key={btn.code}
                          type="button"
                          onClick={() => handleToggleStatus(stu.studentId, btn.code)}
                          className={`py-2.5 px-2 rounded-xl border font-extrabold text-sm transition active:scale-95 ${
                            isSelected ? btn.activeClass : btn.idleClass
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    value={stu.note}
                    onChange={(e) => handleNoteChange(stu.studentId, e.target.value)}
                    placeholder="Keterangan opsional..."
                    className="sm:w-56 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* KARTU 3: REKAP SIAP SALIN WHATSAPP & TOMBOL SIMPAN */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Pratinjau Rekap Siap Salin WhatsApp
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih format sederhana, ringkas, atau lengkap untuk ditempel ke WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRecapMode('simple')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                recapMode === 'simple'
                  ? 'bg-[#0F294A] text-white border-[#0F294A]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent'
              }`}
            >
              Sederhana (WA)
            </button>
            <button
              type="button"
              onClick={() => setRecapMode('compact')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                recapMode === 'compact'
                  ? 'bg-[#0F294A] text-white border-[#0F294A]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent'
              }`}
            >
              Ringkas
            </button>
            <button
              type="button"
              onClick={() => setRecapMode('full')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                recapMode === 'full'
                  ? 'bg-[#0F294A] text-white border-[#0F294A]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent'
              }`}
            >
              Lengkap
            </button>
            <button
              type="button"
              onClick={async () => {
                const copied = await copyTextToClipboard(whatsAppPreviewText);
                if (copied) {
                  showToast('Teks rekap WhatsApp tersalin ke clipboard!', 'success');
                } else {
                  showToast('Browser membatasi akses clipboard. Blok teks di kotak pratinjau lalu tekan Ctrl+C.', 'warning');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white transition"
            >
              <Copy className="w-3.5 h-3.5" />
              Salin Saja
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono whitespace-pre-wrap text-slate-800 dark:text-slate-200 max-h-60 overflow-y-auto leading-relaxed">
          {whatsAppPreviewText}
        </pre>

        {/* Tombol Aksi Utama Simpan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => initiateSave(false)}
            className="py-3.5 px-5 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-amber-400" />
            Simpan Absen
          </button>
          <button
            type="button"
            onClick={() => initiateSave(true)}
            className="py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Simpan &amp; Salin Rekap WhatsApp
          </button>
        </div>
      </div>

      {/* MODAL PERINGATAN SISWA BELUM DITANDAI */}
      {showUnmarkedModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-7 h-7 shrink-0" />
              <h4 className="font-bold text-base text-slate-900 dark:text-white">
                Masih Ada Siswa Belum Ditandai
              </h4>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Terdapat <strong>{counts.U} siswa</strong> yang status kehadirannya masih{' '}
              <em>"Belum ditandai"</em>. Apakah Anda ingin melanjutkan penyimpanan atau kembali memeriksa?
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowUnmarkedModal(false)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Kembali Periksa
              </button>
              <button
                type="button"
                onClick={() => executeSaveSession(pendingCopyAfterSave)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm transition"
              >
                Lanjutkan Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI ABSEN BARU */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h4 className="font-bold text-base text-slate-900 dark:text-white">
              Kosongkan Formulir Absen?
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Isian kehadiran yang belum disimpan akan dihapus dari formulir saat ini.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleResetForm(true)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 text-white font-bold text-xs sm:text-sm"
              >
                Ya, Kosongkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TAB 2: RIWAYAT (300 TERBARU, PENCARIAN, UBAH SESUAI C.1, HAPUS 2 LANGKAH)
// ============================================================================
function TabRiwayat({ dbState, currentUser, deviceId, updateDatabase, showToast, loadSessionsRange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editRecords, setEditRecords] = useState([]);
  const [editDetail, setEditDetail] = useState('');
  const [modalRecapMode, setModalRecapMode] = useState('simple'); // 'simple' | 'compact' | 'full'

  // State konfirmasi hapus dua langkah
  const [deleteStep, setDeleteStep] = useState(0); // 0: tertutup, 1: dialog pertama, 2: ketik HAPUS
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Riwayat menampilkan sesi dalam jendela terbaru (14 hari + tambahan yang dimuat pengguna)
  const [extraDays, setExtraDays] = useState(0);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [visibleCount, setVisibleCount] = useState(100);
  const windowStartISO = shiftISODate(getWindowStartISO(), -extraDays);

  const latestSessions = useMemo(() => {
    const sorted = dbState.sessions
      .filter((s) => (s.date || '') >= windowStartISO)
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
    return sorted;
  }, [dbState.sessions, windowStartISO]);

  const handleLoadOlder = async () => {
    setLoadingOlder(true);
    const currentStart = windowStartISO;
    const newStart = shiftISODate(currentStart, -30);
    const result = await loadSessionsRange(newStart, shiftISODate(currentStart, -1));
    setLoadingOlder(false);
    if (result.ok) {
      setExtraDays((d) => d + 30);
      showToast(
        result.count > 0
          ? `${result.count} sesi lama berhasil dimuat.`
          : 'Tidak ada sesi lain pada 30 hari sebelumnya.',
        'success'
      );
    } else {
      showToast('Gagal memuat riwayat lama. Periksa koneksi lalu coba lagi.', 'error');
    }
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return latestSessions;
    return latestSessions.filter((s) => {
      const tglStr = formatTanggalIndonesia(s.date).toLowerCase();
      return (
        s.date.includes(q) ||
        tglStr.includes(q) ||
        (s.classNameSnapshot || '').toLowerCase().includes(q) ||
        (s.teacherNameSnapshot || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q) ||
        (s.detail || '').toLowerCase().includes(q)
      );
    });
  }, [latestSessions, searchQuery]);

  // Cek hak ubah & hapus berdasarkan kebijakan C.1
  const canModifySession = (session) => {
    if (!session) return { allowed: false, reason: '' };
    if (currentUser.role === 'Admin') return { allowed: true, reason: '' };
    if (currentUser.role !== 'Guru Pengabsen') {
      return { allowed: false, reason: 'Peran Anda hanya memiliki akses baca (read-only).' };
    }

    const { editWindowHours, restrictOwnDeviceAndCreator } = dbState.appSettings;
    if (restrictOwnDeviceAndCreator) {
      if (session.createdByRole !== 'Guru Pengabsen' || session.deviceId !== deviceId) {
        return {
          allowed: false,
          reason: 'Sesuai kebijakan sekolah, guru hanya dapat mengubah/menghapus absen yang dibuat dari perangkat yang sama.'
        };
      }
    }

    const createdMs = new Date(session.createdAt).getTime();
    const elapsedHours = (Date.now() - createdMs) / (1000 * 60 * 60);
    if (elapsedHours > editWindowHours) {
      return {
        allowed: false,
        reason: `Batas waktu perubahan (${editWindowHours} jam) telah terlewati. Hubungi Admin untuk koreksi data.`
      };
    }

    return { allowed: true, reason: '' };
  };

  const openSessionDetail = (session) => {
    setSelectedSession(session);
    setIsEditing(false);
    setEditRecords(session.records.map((r) => ({ ...r })));
    setEditDetail(session.detail || '');
    setDeleteStep(0);
    setDeleteConfirmText('');
  };

  const handleSaveEdit = () => {
    if (!selectedSession) return;
    const perm = canModifySession(selectedSession);
    if (!perm.allowed) {
      showToast(perm.reason, 'error');
      return;
    }

    const updatedSession = {
      ...selectedSession,
      detail: editDetail.trim(),
      updatedAt: new Date().toISOString(),
      records: editRecords
    };

    updateDatabase(
      (prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) => (s.id === updatedSession.id ? updatedSession : s))
      }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'UBAH_ABSEN',
        target: `Kelas ${selectedSession.classNameSnapshot} (${formatTanggalIndonesia(selectedSession.date)})`,
        details: `Memperbarui status kehadiran/keterangan siswa pada sesi ${selectedSession.id}.`
      }
    );

    setSelectedSession(updatedSession);
    setIsEditing(false);
    showToast('Perubahan absen berhasil disimpan.', 'success');
  };

  const handleConfirmDelete = () => {
    if (!selectedSession) return;
    const perm = canModifySession(selectedSession);
    if (!perm.allowed) {
      showToast(perm.reason, 'error');
      return;
    }
    if (deleteConfirmText.trim().toUpperCase() !== 'HAPUS') {
      showToast('Ketik kata HAPUS dengan benar untuk mengonfirmasi.', 'error');
      return;
    }

    updateDatabase(
      (prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== selectedSession.id)
      }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'HAPUS_ABSEN',
        target: `Kelas ${selectedSession.classNameSnapshot} (${formatTanggalIndonesia(selectedSession.date)})`,
        details: `Menghapus sesi absensi ${selectedSession.category} (${selectedSession.detail || '-'}) milik guru ${selectedSession.teacherNameSnapshot}.`
      }
    );

    setSelectedSession(null);
    setDeleteStep(0);
    showToast('Data absen telah dihapus dan dicatat di Audit Trail.', 'info');
  };

  return (
    <div className="space-y-4">
      {/* Header & Kolom Pencarian */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Riwayat Absensi Bersama
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Menampilkan sesi absensi sejak {formatTanggalIndonesia(windowStartISO)} (seluruh kelas SMA).
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
            {filteredSessions.length} Sesi Ditemukan
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tanggal, kelas (misal: X-1), keperluan, mapel, atau nama guru..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-blue-600 outline-none"
          />
        </div>
      </div>

      {/* Daftar Kartu Riwayat */}
      {filteredSessions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <History className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Tidak ada riwayat absensi yang sesuai dengan pencarian.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSessions.slice(0, visibleCount).map((ses) => {
            const cH = ses.records.filter((r) => r.status === 'H').length;
            const cS = ses.records.filter((r) => r.status === 'S').length;
            const cI = ses.records.filter((r) => r.status === 'I').length;
            const cA = ses.records.filter((r) => r.status === 'A').length;

            return (
              <div
                key={ses.id}
                onClick={() => openSessionDetail(ses)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-blue-500 dark:hover:border-amber-400/60 shadow-sm transition cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-[#0F294A] text-amber-400">
                        Kelas {ses.classNameSnapshot}
                      </span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {formatTanggalIndonesia(ses.date)}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {ses.category}
                      {ses.detail ? ` — ${ses.detail}` : ''}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>Pengabsen: {ses.teacherNameSnapshot}</span>
                      <span>&bull;</span>
                      <span>Disimpan: {formatWaktuWIB(ses.createdAt)}</span>
                    </div>
                  </div>

                  {/* Badge Ringkas H/S/I/A */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      H:{cH}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      S:{cS}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                      I:{cI}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                      A:{cA}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 ml-1" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Kontrol jumlah tampilan & riwayat lama */}
      {filteredSessions.length > visibleCount && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + 100)}
          className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          Tampilkan 100 sesi lagi ({filteredSessions.length - visibleCount} tersisa)
        </button>
      )}
      <button
        type="button"
        onClick={handleLoadOlder}
        disabled={loadingOlder}
        className="w-full py-3 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 text-xs sm:text-sm font-bold hover:bg-blue-100 dark:hover:bg-slate-700 disabled:opacity-60 transition"
      >
        {loadingOlder ? 'Memuat riwayat lama...' : 'Muat riwayat 30 hari lebih lama'}
      </button>

      {/* MODAL DETAIL, EDIT, SALIN REKAP, & HAPUS DUA LANGKAH */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Header Modal */}
            <div className="px-5 py-4 bg-[#0F294A] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-xs font-extrabold">
                    Kelas {selectedSession.classNameSnapshot}
                  </span>
                  <span className="text-xs text-blue-200">
                    {formatTanggalIndonesia(selectedSession.date)}
                  </span>
                </div>
                <h4 className="font-bold text-base truncate mt-1">
                  {selectedSession.category}
                  {selectedSession.detail ? ` — ${selectedSession.detail}` : ''}
                </h4>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Isi Modal */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-500">Guru Pengabsen:</span>{' '}
                  <strong className="text-slate-800 dark:text-slate-100">
                    {selectedSession.teacherNameSnapshot}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Waktu Simpan:</span>{' '}
                  <strong className="text-slate-800 dark:text-slate-100">
                    {formatWaktuWIB(selectedSession.createdAt)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">ID Perangkat:</span>{' '}
                  <span className="font-mono">{selectedSession.deviceId || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Jalur Input:</span>{' '}
                  <span>{selectedSession.createdByRole || '-'}</span>
                </div>
              </div>

              {/* Peringatan Kebijakan C.1 jika tidak boleh ubah/hapus */}
              {!canModifySession(selectedSession).allowed && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{canModifySession(selectedSession).reason}</span>
                </div>
              )}

              {/* Kontrol Salin Rekap WhatsApp */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 mr-1">
                    Format WA:
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalRecapMode('simple')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      modalRecapMode === 'simple'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Sederhana
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalRecapMode('compact')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      modalRecapMode === 'compact'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Ringkas
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalRecapMode('full')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      modalRecapMode === 'full'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Lengkap
                  </button>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const txt = buildWhatsAppRecapText({
                      schoolName: dbState.appSettings.schoolName,
                      date: selectedSession.date,
                      className: selectedSession.classNameSnapshot,
                      teacherName: selectedSession.teacherNameSnapshot,
                      category: selectedSession.category,
                      detail: selectedSession.detail,
                      records: isEditing ? editRecords : selectedSession.records,
                      mode: modalRecapMode
                    });
                    const copied = await copyTextToClipboard(txt);
                    if (copied) {
                      showToast('Rekap WhatsApp berhasil disalin!', 'success');
                    } else {
                      showToast('Gagal mengakses clipboard otomatis pada peramban ini.', 'warning');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Salin Rekap
                </button>
              </div>

              {/* Edit Detail Keperluan jika mode edit aktif */}
              {isEditing && selectedSession.category !== 'Absen pagi afirmasi' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Detail Keperluan / Mata Pelajaran:
                  </label>
                  <input
                    type="text"
                    value={editDetail}
                    onChange={(e) => setEditDetail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              )}

              {/* Daftar Siswa */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                {(isEditing ? editRecords : selectedSession.records).map((rec, idx) => (
                  <div
                    key={rec.studentId || idx}
                    className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-900"
                  >
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                      <span className="text-slate-400 mr-2">{idx + 1}.</span>
                      {rec.studentNameSnapshot}
                    </div>

                    {isEditing ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex gap-1">
                          {['H', 'S', 'I', 'A'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                setEditRecords((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, status: st } : item))
                                );
                              }}
                              className={`w-8 h-8 rounded-lg text-xs font-extrabold border ${
                                rec.status === st
                                  ? st === 'H'
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : st === 'S'
                                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                                    : st === 'I'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-red-600 text-white border-red-600'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={rec.note || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditRecords((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, note: val } : item))
                            );
                          }}
                          placeholder="Keterangan..."
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs w-40"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {rec.note && (
                          <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                            "{rec.note}"
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                            rec.status === 'H'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : rec.status === 'S'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : rec.status === 'I'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                              : rec.status === 'A'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {rec.status === 'H'
                            ? 'Hadir'
                            : rec.status === 'S'
                            ? 'Sakit'
                            : rec.status === 'I'
                            ? 'Izin'
                            : rec.status === 'A'
                            ? 'Alpa'
                            : 'Belum'}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Konfirmasi Hapus Dua Langkah */}
              {deleteStep === 1 && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 space-y-3">
                  <p className="text-xs font-bold text-red-800 dark:text-red-300">
                    Langkah 1 dari 2: Yakin ingin menghapus riwayat absensi ini secara permanen?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDeleteStep(0)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 text-xs font-bold border border-slate-300 dark:border-slate-700"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteStep(2)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold"
                    >
                      Lanjut ke Konfirmasi Akhir
                    </button>
                  </div>
                </div>
              )}

              {deleteStep === 2 && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/60 border-2 border-red-500 space-y-3">
                  <p className="text-xs font-bold text-red-800 dark:text-red-300">
                    Langkah 2 dari 2: Ketik kata <span className="underline">HAPUS</span> di bawah ini untuk menghapus data absensi:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="Ketik HAPUS"
                      className="px-3 py-2 rounded-xl border border-red-300 dark:border-red-700 bg-white dark:bg-slate-900 text-xs font-bold uppercase w-40"
                    />
                    <button
                      type="button"
                      onClick={handleConfirmDelete}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                    >
                      Hapus Permanen
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteStep(0)}
                      className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Aksi Modal */}
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              {canModifySession(selectedSession).allowed ? (
                <div className="flex items-center gap-2">
                  {!isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Ubah Absen
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteStep(1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 text-xs font-bold transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Simpan Perubahan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditing(false);
                          setEditRecords(selectedSession.records.map((r) => ({ ...r })));
                        }}
                        className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                      >
                        Batal Edit
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <span className="text-xs text-slate-400">Mode Hanya Baca</span>
              )}

              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold ml-auto"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TAB 3: REKAP BULANAN UNTUK GURU BK & EKSPOR EXCEL 3 LEMBAR (SHEETJS)
// ============================================================================
function TabRekap({ dbState, currentUser, xlsxReady, showToast, loadSessionsRange }) {
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthWIB()); // YYYY-MM
  const [selectedClassId, setSelectedClassId] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const canDownloadExcel =
    currentUser.role !== 'Kepala Sekolah / Viewer' || dbState.appSettings.viewerCanDownload;

  // Bulan yang berada di luar jendela otomatis dimuat dari cloud saat dipilih
  const [loadingMonth, setLoadingMonth] = useState(false);
  useEffect(() => {
    const [yr, mo] = selectedMonth.split('-').map(Number);
    const monthStart = `${selectedMonth}-01`;
    const monthEnd = `${selectedMonth}-${String(new Date(yr, mo, 0).getDate()).padStart(2, '0')}`;
    const windowStart = getWindowStartISO();
    if (monthStart >= windowStart) return; // seluruh bulan sudah dalam jendela
    const fetchEnd = monthEnd >= windowStart ? shiftISODate(windowStart, -1) : monthEnd;
    let cancelled = false;
    setLoadingMonth(true);
    loadSessionsRange(monthStart, fetchEnd).then((result) => {
      if (cancelled) return;
      setLoadingMonth(false);
      if (!result.ok) {
        showToast('Gagal memuat data bulan ini. Periksa koneksi lalu pilih bulan kembali.', 'error');
      }
    });
    return () => {
      cancelled = true;
      setLoadingMonth(false);
    };
  }, [selectedMonth]);

  // Filter sesi sesuai bulan, kelas, dan kategori keperluan
  const filteredSessions = useMemo(() => {
    return dbState.sessions.filter((s) => {
      if (!s.date.startsWith(selectedMonth)) return false;
      if (selectedClassId !== 'ALL' && s.classId !== 'ALL' && s.classId !== selectedClassId) return false;
      if (selectedCategory !== 'ALL' && s.category !== selectedCategory) return false;
      return true;
    });
  }, [dbState.sessions, selectedMonth, selectedClassId, selectedCategory]);

  // Daftar siswa yang relevan (dari master siswa aktif + siswa yang tercatat pada sesi filter)
  const studentRecapRows = useMemo(() => {
    const classMap = new Map(dbState.classes.map((c) => [c.id, c.name]));
    const studentRegistry = new Map();

    // Daftarkan siswa aktif sesuai filter kelas
    dbState.students.forEach((stu) => {
      if (!stu.active) return;
      if (selectedClassId !== 'ALL' && stu.classId !== selectedClassId) return;
      studentRegistry.set(stu.id, {
        studentId: stu.id,
        name: stu.name,
        nis: stu.nis || '-',
        classId: stu.classId,
        className: classMap.get(stu.classId) || '-',
        totalSessions: 0,
        H: 0,
        S: 0,
        I: 0,
        A: 0
      });
    });

    // Hitung kehadiran dari seluruh sesi yang cocok dengan filter
    filteredSessions.forEach((ses) => {
      ses.records.forEach((rec) => {
        const recClassId = rec.classId || ses.classId;
        if (selectedClassId !== 'ALL' && recClassId !== selectedClassId) return;

        if (!studentRegistry.has(rec.studentId)) {
          studentRegistry.set(rec.studentId, {
            studentId: rec.studentId,
            name: rec.studentNameSnapshot,
            nis: '-',
            classId: recClassId,
            className: rec.classNameSnapshot || classMap.get(recClassId) || ses.classNameSnapshot,
            totalSessions: 0,
            H: 0,
            S: 0,
            I: 0,
            A: 0
          });
        }
        const entry = studentRegistry.get(rec.studentId);
        if (['H', 'S', 'I', 'A'].includes(rec.status)) {
          entry.totalSessions += 1;
          entry[rec.status] += 1;
        }
      });
    });

    const rows = Array.from(studentRegistry.values()).map((r) => {
      const totalAbsent = r.S + r.I + r.A;
      const pct = r.totalSessions > 0 ? ((r.H / r.totalSessions) * 100).toFixed(1) : '0.0';
      return {
        ...r,
        totalAbsent,
        attendancePct: pct
      };
    });

    return rows.sort((a, b) => {
      if (a.className !== b.className) return a.className.localeCompare(b.className);
      return a.name.localeCompare(b.name);
    });
  }, [dbState.students, dbState.classes, filteredSessions, selectedClassId]);

  // Salin tabel dalam format TSV rapi untuk ditempel langsung ke Excel / Google Sheets
  const handleCopyTableTSV = async () => {
    const headers = [
      'No',
      'Nama Siswa',
      'Kelas',
      'Jumlah Sesi',
      'Hadir (H)',
      'Sakit (S)',
      'Izin (I)',
      'Alpa (A)',
      'Total Tidak Hadir',
      'Persentase Hadir (%)'
    ];
    const lines = [headers.join('\t')];
    studentRecapRows.forEach((r, idx) => {
      lines.push(
        [
          idx + 1,
          r.name,
          r.className,
          r.totalSessions,
          r.H,
          r.S,
          r.I,
          r.A,
          r.totalAbsent,
          `${r.attendancePct}%`
        ].join('\t')
      );
    });
    const copied = await copyTextToClipboard(lines.join('\n'));
    if (copied) {
      showToast('Tabel rekap tersalin! Siap ditempel (Ctrl+V) ke Excel atau Google Sheets.', 'success');
    } else {
      showToast('Browser membatasi salin otomatis. Gunakan tombol Unduh Excel (.xlsx).', 'warning');
    }
  };

  // Unduh Excel (.xlsx) 3 jenis lembar menggunakan SheetJS
  const handleExportExcel3Sheets = () => {
    if (!canDownloadExcel) {
      showToast('Akun Viewer tidak diizinkan mengunduh file Excel oleh Admin.', 'error');
      return;
    }
    if (!window.XLSX) {
      showToast('Library pembuat Excel sedang dimuat, silakan coba beberapa detik lagi.', 'warning');
      return;
    }

    const XLSX = window.XLSX;
    const wb = XLSX.utils.book_new();
    const bulanLabel = formatBulanTahunIndonesia(selectedMonth);

    // ------------------------------------------------------------------------
    // LEMBAR 1: RINGKASAN
    // ------------------------------------------------------------------------
    const sheet1Data = [
      ['REKAPITULASI KEHADIRAN BULANAN SISWA — SIABSEN SMA'],
      [dbState.appSettings.schoolName],
      [`Periode: ${bulanLabel} | Kelas: ${selectedClassId === 'ALL' ? 'Semua Kelas SMA' : dbState.classes.find((c) => c.id === selectedClassId)?.name || '-'} | Kategori: ${selectedCategory === 'ALL' ? 'Semua Keperluan' : selectedCategory}`],
      [],
      [
        'No',
        'NIS',
        'Nama Siswa',
        'Kelas',
        'Jumlah Sesi Tercatat',
        'Hadir (H)',
        'Sakit (S)',
        'Izin (I)',
        'Alpa (A)',
        'Total Tidak Hadir',
        'Persentase Hadir (%)'
      ],
      ...studentRecapRows.map((r, idx) => [
        idx + 1,
        r.nis,
        r.name,
        r.className,
        r.totalSessions,
        r.H,
        r.S,
        r.I,
        r.A,
        r.totalAbsent,
        Number(r.attendancePct)
      ])
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data);
    ws1['!cols'] = [
      { wch: 5 },
      { wch: 12 },
      { wch: 28 },
      { wch: 10 },
      { wch: 18 },
      { wch: 11 },
      { wch: 11 },
      { wch: 11 },
      { wch: 11 },
      { wch: 17 },
      { wch: 20 }
    ];
    XLSX.utils.book_append_sheet(wb, ws1, 'Ringkasan');

    // ------------------------------------------------------------------------
    // LEMBAR 2: KETERANGAN (Siswa tidak hadir S/I/A atau memiliki catatan)
    // ------------------------------------------------------------------------
    const keteranganRows = [];
    const sortedSessionsAsc = [...filteredSessions].sort((a, b) => a.date.localeCompare(b.date));
    sortedSessionsAsc.forEach((ses) => {
      ses.records.forEach((rec) => {
        const recClassId = rec.classId || ses.classId;
        if (selectedClassId !== 'ALL' && recClassId !== selectedClassId) return;

        const isAbsent = ['S', 'I', 'A'].includes(rec.status);
        const hasNote = rec.note && rec.note.trim() !== '';
        if (isAbsent || hasNote) {
          keteranganRows.push([
            keteranganRows.length + 1,
            ses.date,
            formatTanggalIndonesia(ses.date),
            rec.classNameSnapshot || ses.classNameSnapshot,
            rec.studentNameSnapshot,
            rec.status === 'H'
              ? 'Hadir'
              : rec.status === 'S'
              ? 'Sakit'
              : rec.status === 'I'
              ? 'Izin'
              : rec.status === 'A'
              ? 'Alpa'
              : 'Belum ditandai',
            `${ses.category}${ses.detail ? ` — ${ses.detail}` : ''}`,
            ses.teacherNameSnapshot,
            rec.note || '-'
          ]);
        }
      });
    });

    const sheet2Data = [
      ['DAFTAR KETIDAKHADIRAN & CATATAN KETERANGAN SISWA'],
      [`Periode: ${bulanLabel}`],
      [],
      ['No', 'Tanggal ISO', 'Hari & Tanggal', 'Kelas', 'Nama Siswa', 'Status', 'Keperluan', 'Guru Pengabsen', 'Keterangan'],
      ...(keteranganRows.length > 0
        ? keteranganRows
        : [['-', '-', 'Tidak ada catatan ketidakhadiran pada periode/filter ini.', '-', '-', '-', '-', '-', '-']])
    ];
    const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data);
    ws2['!cols'] = [
      { wch: 5 },
      { wch: 12 },
      { wch: 24 },
      { wch: 10 },
      { wch: 26 },
      { wch: 10 },
      { wch: 26 },
      { wch: 26 },
      { wch: 32 }
    ];
    XLSX.utils.book_append_sheet(wb, ws2, 'Keterangan');

    // ------------------------------------------------------------------------
    // LEMBAR 3+: HARIAN PER KELAS (Matriks Siswa × Tanggal dalam bulan terpilih)
    // ------------------------------------------------------------------------
    const [yr, mo] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(yr, mo, 0).getDate();
    const dayNumbers = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const targetClasses =
      selectedClassId === 'ALL'
        ? dbState.classes.filter((c) => c.active)
        : dbState.classes.filter((c) => c.id === selectedClassId);

    targetClasses.forEach((cls) => {
      const clsStudents = studentRecapRows.filter((r) => r.classId === cls.id);
      const clsSessions = sortedSessionsAsc.filter(
        (s) => s.classId === cls.id || s.classId === 'ALL'
      );

      const matrixHeader = [
        'No',
        'Nama Siswa',
        ...dayNumbers.map((d) => String(d).padStart(2, '0')),
        'H',
        'S',
        'I',
        'A'
      ];

      const matrixRows = clsStudents.map((stu, idx) => {
        const dayCells = dayNumbers.map((d) => {
          const dateStr = `${selectedMonth}-${String(d).padStart(2, '0')}`;
          const daySessions = clsSessions.filter((s) => s.date === dateStr);
          if (daySessions.length === 0) return '';
          const statuses = daySessions
            .map((s) => s.records.find((r) => r.studentId === stu.studentId)?.status || '')
            .filter((st) => st && st !== 'U');
          if (statuses.length === 0) return '';
          // Jika ada lebih dari 1 sesi di hari yang sama, gabungkan kode (misal H/S)
          const unique = Array.from(new Set(statuses));
          return unique.join('/');
        });

        return [idx + 1, stu.name, ...dayCells, stu.H, stu.S, stu.I, stu.A];
      });

      const sheetMatrixData = [
        [`MATRIKS KEHADIRAN HARIAN — KELAS ${cls.name}`],
        [`Periode: ${bulanLabel} | Wali Kelas: ${cls.waliKelas || '-'}`],
        [],
        matrixHeader,
        ...matrixRows
      ];

      const wsMatrix = XLSX.utils.aoa_to_sheet(sheetMatrixData);
      wsMatrix['!cols'] = [
        { wch: 5 },
        { wch: 26 },
        ...dayNumbers.map(() => ({ wch: 4 })),
        { wch: 5 },
        { wch: 5 },
        { wch: 5 },
        { wch: 5 }
      ];
      const safeSheetName = `Harian - ${cls.name}`.slice(0, 31);
      XLSX.utils.book_append_sheet(wb, wsMatrix, safeSheetName);
    });

    const fileName = `Rekap_SIABSEN_SMA_${selectedMonth}_${
      selectedClassId === 'ALL'
        ? 'Semua_Kelas'
        : dbState.classes.find((c) => c.id === selectedClassId)?.name || 'Kelas'
    }.xlsx`;

    XLSX.writeFile(wb, fileName);
    showToast(`File Excel "${fileName}" berhasil diunduh!`, 'success');
  };

  return (
    <div className="space-y-5">
      {/* Filter Rekap Bulanan */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Rekapitulasi Kehadiran Bulanan (Bimbingan Konseling)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Data faktual berdasarkan sesi kehadiran yang tercatat sesuai filter.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyTableTSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-bold transition"
            >
              <Copy className="w-4 h-4" />
              Salin Tabel
            </button>
            <button
              type="button"
              onClick={handleExportExcel3Sheets}
              disabled={!canDownloadExcel || loadingMonth}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-xs font-bold shadow-sm transition"
            >
              <Download className="w-4 h-4" />
              Unduh Excel (.xlsx)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Filter Bulan & Tahun */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Bulan &amp; Tahun
            </label>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
            />
          </div>

          {/* Filter Kelas */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Kelas SMA
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
            >
              <option value="ALL">Semua Kelas SMA</option>
              {dbState.classes
                .filter((c) => c.active)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    Kelas {c.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Filter Kategori Keperluan */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Kategori Keperluan
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
            >
              <option value="ALL">Semua Kategori Keperluan</option>
              <option value="Absen pagi afirmasi">Absen pagi afirmasi</option>
              <option value="Pembiasaan">Pembiasaan</option>
              <option value="Kegiatan khusus">Kegiatan khusus</option>
              <option value="Absen mata pelajaran">Absen mata pelajaran</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300 bg-blue-50/70 dark:bg-slate-800/80 px-4 py-2.5 rounded-xl">
          <span>
            Periode: <strong>{formatBulanTahunIndonesia(selectedMonth)}</strong>
            {loadingMonth && <em className="ml-2 text-amber-700 dark:text-amber-300">Memuat data bulan ini...</em>}
          </span>
          <span>&bull;</span>
          <span>
            Total Sesi Tercatat: <strong>{filteredSessions.length} sesi</strong>
          </span>
          <span>&bull;</span>
          <span>
            Jumlah Siswa: <strong>{studentRecapRows.length} siswa</strong>
          </span>
        </div>
      </div>

      {/* Tabel Pratinjau Rekap per Siswa */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0F294A] text-white text-xs uppercase tracking-wider">
                <th className="py-3.5 px-4 font-bold">No</th>
                <th className="py-3.5 px-4 font-bold">Nama Siswa</th>
                <th className="py-3.5 px-3 font-bold">Kelas</th>
                <th className="py-3.5 px-3 font-bold text-center">Sesi</th>
                <th className="py-3.5 px-3 font-bold text-center text-emerald-300">Hadir</th>
                <th className="py-3.5 px-3 font-bold text-center text-amber-300">Sakit</th>
                <th className="py-3.5 px-3 font-bold text-center text-blue-300">Izin</th>
                <th className="py-3.5 px-3 font-bold text-center text-red-300">Alpa</th>
                <th className="py-3.5 px-3 font-bold text-center">Tidak Hadir</th>
                <th className="py-3.5 px-4 font-bold text-right">% Hadir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
              {studentRecapRows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-500">
                    Tidak ada data siswa atau sesi absensi pada filter bulan ini.
                  </td>
                </tr>
              ) : (
                studentRecapRows.map((row, idx) => (
                  <tr
                    key={row.studentId}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                        {row.className}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold">{row.totalSessions}</td>
                    <td className="py-3 px-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                      {row.H}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-amber-600 dark:text-amber-400">
                      {row.S}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                      {row.I}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-red-600 dark:text-red-400">
                      {row.A}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-700 dark:text-slate-300">
                      {row.totalAbsent}
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-[#0F294A] dark:text-amber-400">
                      {row.attendancePct}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TAB 4: PENGATURAN (KHUSUS ADMIN)
// ============================================================================
function TabPengaturan({ dbState, currentUser, deviceId, xlsxReady, updateDatabase, showToast, loadSessionsRange }) {
  // Referensi ke state terbaru (dipakai setelah memuat riwayat lama untuk cadangan lengkap)
  const dbStateRef = useRef(dbState);
  dbStateRef.current = dbState;
  const [subTab, setSubTab] = useState('guru'); // 'guru' | 'kelas' | 'login' | 'google' | 'kebijakan' | 'audit'

  // --- SUB-TAB 1: GURU PENGABSEN ---
  const [teacherName, setTeacherName] = useState('');
  const [teacherNip, setTeacherNip] = useState('');
  const [teacherSubject, setTeacherSubject] = useState('');
  const [editingTeacherId, setEditingTeacherId] = useState(null);

  const handleSaveTeacher = (e) => {
    e.preventDefault();
    if (!teacherName.trim()) {
      showToast('Nama lengkap guru wajib diisi.', 'error');
      return;
    }
    if (editingTeacherId) {
      updateDatabase(
        (prev) => ({
          ...prev,
          teachers: prev.teachers.map((t) =>
            t.id === editingTeacherId
              ? { ...t, name: teacherName.trim(), nip: teacherNip.trim(), subject: teacherSubject.trim() }
              : t
          )
        }),
        {
          actor: currentUser.name,
          role: currentUser.role,
          action: 'UBAH_GURU',
          target: teacherName.trim(),
          details: 'Memperbarui profil guru pengabsen.'
        }
      );
      showToast('Data guru berhasil diperbarui.', 'success');
    } else {
      const newTeacher = {
        id: 't-' + crypto.randomUUID().slice(0, 6),
        name: teacherName.trim(),
        nip: teacherNip.trim(),
        subject: teacherSubject.trim(),
        active: true
      };
      updateDatabase(
        (prev) => ({ ...prev, teachers: [...prev.teachers, newTeacher] }),
        {
          actor: currentUser.name,
          role: currentUser.role,
          action: 'TAMBAH_GURU',
          target: newTeacher.name,
          details: 'Menambahkan guru pengabsen baru.'
        }
      );
      showToast('Guru baru ditambahkan ke daftar pengabsen.', 'success');
    }
    setTeacherName('');
    setTeacherNip('');
    setTeacherSubject('');
    setEditingTeacherId(null);
  };

  const handleDownloadTeacherTemplate = () => {
    if (!window.XLSX) {
      showToast('Library Excel belum siap, coba sesaat lagi.', 'warning');
      return;
    }
    const XLSX = window.XLSX;
    const sampleData = [
      ['Nama Lengkap & Gelar', 'NIP / NUPTK (Opsional)', 'Mata Pelajaran (Opsional)'],
      ['Drs. Hendra Wijaya, M.Pd.', '197508172000031002', 'Fisika'],
      ['Nurul Hidayah, S.Pd.', '198805122014022004', 'Bahasa Inggris']
    ];
    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    ws['!cols'] = [{ wch: 34 }, { wch: 24 }, { wch: 24 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template_Guru');
    XLSX.writeFile(wb, 'Template_Impor_Guru_SIABSEN_SMA.xlsx');
    showToast('Template Excel guru berhasil diunduh.', 'success');
  };

  const handleDownloadSubjectTemplate = () => {
    if (!window.XLSX) {
      showToast('Library Excel belum siap, coba sesaat lagi.', 'warning');
      return;
    }
    const XLSX = window.XLSX;
    const sampleData = [
      ['Nama Mata Pelajaran'],
      ['Matematika Wajib'],
      ['Matematika Peminatan'],
      ['Bahasa Indonesia'],
      ['Bahasa Inggris'],
      ['Fisika'],
      ['Kimia'],
      ['Biologi'],
      ['Ekonomi'],
      ['Sosiologi'],
      ['Sejarah'],
      ['Pendidikan Pancasila'],
      ['PJOK'],
      ['Informatika'],
      ['Seni Budaya'],
      ['Pendidikan Agama dan Budi Pekerti']
    ];
    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    ws['!cols'] = [{ wch: 38 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template_Mapel');
    XLSX.writeFile(wb, 'Template_Impor_Mapel_SIABSEN_SMA.xlsx');
    showToast('Template Excel mata pelajaran berhasil diunduh.', 'success');
  };

  const handleImportSubjectsExcel = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxBytes = (dbState.appSettings.maxImportSizeMB || 5) * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast(`Ukuran file melebihi batas maksimal ${dbState.appSettings.maxImportSizeMB} MB.`, 'error');
      return;
    }

    if (!window.XLSX) {
      showToast('Library pembaca Excel belum siap.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const XLSX = window.XLSX;
        const wb = XLSX.read(evt.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        const importedSubjects = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;
          const subjName = String(row[0] || '').trim();
          if (!subjName) continue;
          importedSubjects.push(subjName);
        }

        if (importedSubjects.length === 0) {
          showToast('Tidak ditemukan nama mata pelajaran valid pada kolom pertama file Excel.', 'error');
          return;
        }

        let addedCount = 0;
        updateDatabase(
          (prev) => {
            const existing = [...(prev.subjectSuggestions || [])];
            const existingLower = new Set(existing.map((s) => s.toLowerCase()));
            importedSubjects.forEach((subj) => {
              if (!existingLower.has(subj.toLowerCase())) {
                existing.push(subj);
                existingLower.add(subj.toLowerCase());
                addedCount++;
              }
            });
            return { ...prev, subjectSuggestions: existing };
          },
          {
            actor: currentUser.name,
            role: currentUser.role,
            action: 'IMPOR_MAPEL_EXCEL',
            target: 'Daftar Saran Mata Pelajaran',
            details: `Mengimpor ${importedSubjects.length} baris mapel dari ${file.name}.`
          }
        );

        showToast(`Impor selesai! ${addedCount} mata pelajaran baru ditambahkan ke daftar pilihan.`, 'success');
      } catch {
        showToast('Format file tidak dapat dibaca. Gunakan template .xlsx yang disediakan.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImportTeachersExcel = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const maxBytes = (dbState.appSettings.maxImportSizeMB || 5) * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast(`Ukuran file melebihi batas maksimal ${dbState.appSettings.maxImportSizeMB} MB.`, 'error');
      return;
    }

    if (!window.XLSX) {
      showToast('Library pembaca Excel belum siap.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const XLSX = window.XLSX;
        const wb = XLSX.read(evt.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        const imported = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;
          const name = String(row[0] || '').trim();
          const nip = String(row[1] || '').trim();
          const subject = String(row[2] || '').trim();
          if (!name) continue;
          imported.push({
            id: 't-' + crypto.randomUUID().slice(0, 6),
            name,
            nip,
            subject,
            active: true
          });
        }

        if (imported.length === 0) {
          showToast('Tidak ditemukan baris data guru valid pada file Excel. Pastikan kolom ke-1 berisi Nama Guru.', 'error');
          return;
        }

        updateDatabase(
          (prev) => ({ ...prev, teachers: [...prev.teachers, ...imported] }),
          {
            actor: currentUser.name,
            role: currentUser.role,
            action: 'IMPOR_GURU_EXCEL',
            target: 'Daftar Guru Pengabsen',
            details: `Mengimpor ${imported.length} guru dari file ${file.name}.`
          }
        );
        showToast(`Berhasil mengimpor ${imported.length} guru ke daftar pengabsen!`, 'success');
      } catch {
        showToast('Format file tidak dapat dibaca. Gunakan template .xlsx yang disediakan.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // --- SUB-TAB 2: KELAS & SISWA (+ IMPOR EXCEL) ---
  const [newClassName, setNewClassName] = useState('');
  const [newClassWali, setNewClassWali] = useState('');
  const [manageClassId, setManageClassId] = useState(() => dbState.classes.find((c) => c.active)?.id || '');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentNis, setNewStudentNis] = useState('');
  const [newStudentGender, setNewStudentGender] = useState('L');
  const [confirmArchiveAll, setConfirmArchiveAll] = useState(false);

  // Batalkan konfirmasi "Arsipkan Semua" bila kelas yang dikelola berganti
  useEffect(() => {
    setConfirmArchiveAll(false);
  }, [manageClassId]);

  const handleAddClass = (e) => {
    e.preventDefault();
    if (!newClassName.trim()) {
      showToast('Nama kelas wajib diisi (misal: X-2).', 'error');
      return;
    }
    const cls = {
      id: 'c-' + crypto.randomUUID().slice(0, 6),
      name: newClassName.trim(),
      grade: newClassName.trim().split('-')[0] || 'X',
      waliKelas: newClassWali.trim(),
      active: true
    };
    updateDatabase(
      (prev) => ({ ...prev, classes: [...prev.classes, cls] }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'TAMBAH_KELAS',
        target: `Kelas ${cls.name}`,
        details: `Menambahkan kelas baru dengan wali kelas ${cls.waliKelas || '-'}.`
      }
    );
    setManageClassId(cls.id);
    setNewClassName('');
    setNewClassWali('');
    showToast(`Kelas ${cls.name} berhasil ditambahkan.`, 'success');
  };

  // Arsipkan seluruh siswa aktif pada kelas yang sedang dikelola (soft delete, riwayat absen tetap utuh)
  const handleArchiveAllStudentsInClass = () => {
    if (!manageClassId) {
      showToast('Pilih kelas terlebih dahulu.', 'error');
      setConfirmArchiveAll(false);
      return;
    }
    const clsName = dbState.classes.find((c) => c.id === manageClassId)?.name || '-';
    const activeCount = dbState.students.filter((s) => s.classId === manageClassId && s.active).length;
    if (activeCount === 0) {
      showToast('Tidak ada siswa aktif di kelas ini.', 'error');
      setConfirmArchiveAll(false);
      return;
    }
    updateDatabase(
      (prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.classId === manageClassId && s.active ? { ...s, active: false } : s
        )
      }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'ARSIP_SISWA_MASSAL',
        target: clsName,
        details: `Mengarsipkan ${activeCount} siswa aktif kelas ${clsName}.`
      }
    );
    setConfirmArchiveAll(false);
    showToast(`${activeCount} siswa kelas ${clsName} diarsipkan.`, 'success');
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!manageClassId) {
      showToast('Pilih kelas terlebih dahulu.', 'error');
      return;
    }
    if (!newStudentName.trim()) {
      showToast('Nama siswa wajib diisi.', 'error');
      return;
    }
    const stu = {
      id: 's-' + crypto.randomUUID().slice(0, 8),
      classId: manageClassId,
      nis: newStudentNis.trim(),
      name: newStudentName.trim(),
      gender: newStudentGender,
      active: true
    };
    updateDatabase(
      (prev) => ({ ...prev, students: [...prev.students, stu] }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'TAMBAH_SISWA',
        target: stu.name,
        details: `Menambahkan siswa ke kelas ${dbState.classes.find((c) => c.id === manageClassId)?.name}.`
      }
    );
    setNewStudentName('');
    setNewStudentNis('');
    showToast(`Siswa "${stu.name}" berhasil ditambahkan.`, 'success');
  };

  const handleDownloadStudentTemplate = () => {
    if (!window.XLSX) {
      showToast('Library Excel belum siap, coba sesaat lagi.', 'warning');
      return;
    }
    const XLSX = window.XLSX;
    const sampleData = [
      ['NIS', 'Nama Lengkap Siswa', 'Jenis Kelamin (L/P)'],
      ['261099', 'Contoh Nama Siswa Pertama', 'L'],
      ['261100', 'Contoh Nama Siswa Kedua', 'P']
    ];
    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    ws['!cols'] = [{ wch: 15 }, { wch: 32 }, { wch: 22 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template_Siswa');
    XLSX.writeFile(wb, 'Template_Impor_Siswa_SIABSEN_SMA.xlsx');
    showToast('Template Excel siswa berhasil diunduh.', 'success');
  };

  const handleImportStudentsExcel = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!manageClassId) {
      showToast('Pilih kelas tujuan terlebih dahulu sebelum mengimpor siswa.', 'error');
      return;
    }

    const maxBytes = (dbState.appSettings.maxImportSizeMB || 5) * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast(`Ukuran file melebihi batas maksimal ${dbState.appSettings.maxImportSizeMB} MB.`, 'error');
      return;
    }

    if (!window.XLSX) {
      showToast('Library pembaca Excel belum siap.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const XLSX = window.XLSX;
        const wb = XLSX.read(evt.target.result, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

        const imported = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;
          const nis = String(row[0] || '').trim();
          const name = String(row[1] || '').trim();
          const genderRaw = String(row[2] || 'L').trim().toUpperCase();
          if (!name) continue;
          imported.push({
            id: 's-' + crypto.randomUUID().slice(0, 8),
            classId: manageClassId,
            nis,
            name,
            gender: genderRaw === 'P' ? 'P' : 'L',
            active: true
          });
        }

        if (imported.length === 0) {
          showToast('Tidak ditemukan baris siswa valid pada file Excel. Pastikan kolom ke-2 berisi Nama Siswa.', 'error');
          return;
        }

        const clsName = dbState.classes.find((c) => c.id === manageClassId)?.name || '-';
        updateDatabase(
          (prev) => ({ ...prev, students: [...prev.students, ...imported] }),
          {
            actor: currentUser.name,
            role: currentUser.role,
            action: 'IMPOR_SISWA_EXCEL',
            target: `Kelas ${clsName}`,
            details: `Mengimpor ${imported.length} siswa dari file ${file.name}.`
          }
        );
        showToast(`Berhasil mengimpor ${imported.length} siswa ke Kelas ${clsName}!`, 'success');
      } catch (err) {
        showToast('Format file tidak dapat dibaca. Gunakan template .xlsx yang disediakan.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // --- SUB-TAB 3: LOGIN BERSAMA GURU ---
  const [sharedUsername, setSharedUsername] = useState(dbState.sharedLoginSettings.username);
  const [newSharedPassword, setNewSharedPassword] = useState('');
  const [sharedIsActive, setSharedIsActive] = useState(dbState.sharedLoginSettings.isActive);

  const handleSaveSharedLogin = async (e) => {
    e.preventDefault();
    if (!sharedUsername.trim()) {
      showToast('Username login bersama tidak boleh kosong.', 'error');
      return;
    }
    let nextHash = dbState.sharedLoginSettings.passwordHash;
    let passwordChanged = false;
    if (newSharedPassword.trim()) {
      if (newSharedPassword.trim().length < 6) {
        showToast('Password baru minimal 6 karakter demi keamanan.', 'error');
        return;
      }
      nextHash = await sha256Hex(newSharedPassword.trim());
      passwordChanged = true;
    }

    updateDatabase(
      (prev) => ({
        ...prev,
        sharedLoginSettings: {
          ...prev.sharedLoginSettings,
          username: sharedUsername.trim(),
          passwordHash: nextHash,
          isActive: sharedIsActive,
          lastPasswordChangedAt: passwordChanged
            ? new Date().toISOString()
            : prev.sharedLoginSettings.lastPasswordChangedAt
        }
      }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'UBAH_LOGIN_BERSAMA',
        target: sharedUsername.trim(),
        details: `Status aktif: ${sharedIsActive ? 'Aktif' : 'Nonaktif'}${
          passwordChanged ? ' | Password bersama diperbarui (SHA-256).' : ''
        }`
      }
    );
    setNewSharedPassword('');
    showToast('Pengaturan login bersama guru berhasil disimpan.', 'success');
  };

  const handleTerminateAllSharedSessions = () => {
    updateDatabase(
      (prev) => ({
        ...prev,
        sharedLoginSettings: {
          ...prev.sharedLoginSettings,
          sessionVersion: (prev.sharedLoginSettings.sessionVersion || 1) + 1
        }
      }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'AKHIRI_SEMUA_SESI_GURU',
        target: 'Login Bersama Guru',
        details: 'Memaksa seluruh sesi login bersama guru untuk masuk kembali.'
      }
    );
    showToast('Seluruh sesi login bersama guru telah diakhiri.', 'warning');
  };

  // --- SUB-TAB 4: AKUN GOOGLE & PERAN ---
  const [gEmail, setGEmail] = useState('');
  const [gName, setGName] = useState('');
  const [gRole, setGRole] = useState('Guru BK');

  const handleAddGoogleUser = (e) => {
    e.preventDefault();
    if (!gEmail.trim() || !gEmail.includes('@')) {
      showToast('Masukkan alamat email Google yang valid.', 'error');
      return;
    }
    const exists = dbState.appUsers.some(
      (u) => u.email.toLowerCase() === gEmail.trim().toLowerCase()
    );
    if (exists) {
      showToast('Alamat email tersebut sudah terdaftar.', 'error');
      return;
    }
    const newUser = {
      id: 'u-' + crypto.randomUUID().slice(0, 6),
      email: gEmail.trim().toLowerCase(),
      name: gName.trim() || gEmail.trim(),
      role: gRole,
      active: true
    };
    updateDatabase(
      (prev) => ({ ...prev, appUsers: [...prev.appUsers, newUser] }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'TAMBAH_AKUN_GOOGLE',
        target: `${newUser.email} (${newUser.role})`,
        details: 'Menambahkan izin akses akun Google baru.'
      }
    );
    setGEmail('');
    setGName('');
    showToast('Akun Google berhasil ditambahkan.', 'success');
  };

  // --- SUB-TAB 5: KEBIJAKAN & KONFIGURASI ---
  const [policyForm, setPolicyForm] = useState({ ...dbState.appSettings });

  const handleSavePolicies = (e) => {
    e.preventDefault();
    updateDatabase(
      (prev) => ({
        ...prev,
        appSettings: {
          ...policyForm,
          editWindowHours: Math.max(1, Number(policyForm.editWindowHours) || 24),
          maxImportSizeMB: Math.max(1, Number(policyForm.maxImportSizeMB) || 5)
        }
      }),
      {
        actor: currentUser.name,
        role: currentUser.role,
        action: 'UBAH_KEBIJAKAN_APLIKASI',
        target: 'Konfigurasi Sistem',
        details: `Batas ubah guru: ${policyForm.editWindowHours} jam | Tahun ajaran: ${policyForm.academicYear}`
      }
    );
    showToast('Konfigurasi & kebijakan aplikasi tersimpan.', 'success');
  };

  const handleExportBackupJSON = async () => {
    // Cadangan harus memuat SELURUH riwayat, jadi sesi lama diambil dari cloud lebih dulu
    showToast('Menyiapkan cadangan lengkap (memuat seluruh riwayat)...', 'success');
    const loaded = await loadSessionsRange('2000-01-01', shiftISODate(getWindowStartISO(), -1));
    if (!loaded.ok) {
      showToast('Gagal memuat seluruh riwayat dari cloud. Cadangan dibatalkan agar file tidak lengkap.', 'error');
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 80)); // beri waktu React memperbarui state
    const blob = new Blob([JSON.stringify(dbStateRef.current, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cadangan_SIABSEN_SMA_${getTodayWIB()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File cadangan data (.json) berhasil diunduh.', 'success');
  };

  const handleImportBackupJSON = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        const restored = mergeWithSchemaDefaults(parsed);
        updateDatabase(() => restored, {
          actor: currentUser.name,
          role: currentUser.role,
          action: 'PULIHKAN_CADANGAN_JSON',
          target: file.name,
          details: `Memulihkan ${restored.sessions.length} sesi absensi dan ${restored.students.length} data siswa.`
        });
        showToast('Cadangan database (.json) berhasil dipulihkan!', 'success');
      } catch {
        showToast('File cadangan JSON tidak valid atau rusak.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {/* Navigasi Sub-Tab Pengaturan */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        {[
          { id: 'guru', label: 'Daftar Guru', icon: UserCheck },
          { id: 'kelas', label: 'Kelas & Siswa', icon: Users },
          { id: 'login', label: 'Login Bersama', icon: KeyRound },
          { id: 'google', label: 'Akun Google & Peran', icon: Shield },
          { id: 'kebijakan', label: 'Kebijakan & Cadangan', icon: Settings },
          { id: 'audit', label: 'Audit Trail', icon: FileText }
        ].map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                active
                  ? 'bg-[#0F294A] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-amber-400' : ''}`} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: DAFTAR GURU PENGABSEN */}
      {subTab === 'guru' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
                Manajemen Daftar Guru Pengabsen
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nama guru yang aktif di sini akan tampil pada dropdown pengabsen bagi seluruh guru.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadTeacherTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-bold transition"
              >
                <Download className="w-3.5 h-3.5" />
                Template Excel Guru
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                Impor Excel Guru
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleImportTeachersExcel}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Bagian Template & Impor Mata Pelajaran */}
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-[#0F294A] dark:text-amber-300 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                Daftar Mata Pelajaran ({(dbState.subjectSuggestions || []).length} Mapel Tersimpan)
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                Unduh template Excel untuk mengisi daftar mata pelajaran agar muncul otomatis saat absen mapel.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadSubjectTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 border border-slate-300 dark:border-slate-700 text-xs font-bold transition"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                Template Excel Mapel
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer transition">
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                Impor Excel Mapel
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleImportSubjectsExcel}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <form onSubmit={handleSaveTeacher} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="Nama Lengkap & Gelar *"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={teacherNip}
              onChange={(e) => setTeacherNip(e.target.value)}
              placeholder="NIP / NUPTK (Opsional)"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {editingTeacherId ? 'Simpan Guru' : 'Tambah Guru'}
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {dbState.teachers.map((t) => (
              <div
                key={t.id}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{t.name}</span>
                    {!t.active && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-500">
                        Diarsipkan
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">NIP: {t.nip || '-'}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTeacherId(t.id);
                      setTeacherName(t.name);
                      setTeacherNip(t.nip || '');
                      setTeacherSubject(t.subject || '');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateDatabase(
                        (prev) => ({
                          ...prev,
                          teachers: prev.teachers.map((item) =>
                            item.id === t.id ? { ...item, active: !item.active } : item
                          )
                        }),
                        {
                          actor: currentUser.name,
                          role: currentUser.role,
                          action: t.active ? 'ARSIP_GURU' : 'AKTIFKAN_GURU',
                          target: t.name,
                          details: 'Mengubah status aktif guru (riwayat absen tetap aman).'
                        }
                      );
                      showToast(t.active ? 'Guru diarsipkan.' : 'Guru diaktifkan kembali.', 'info');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      t.active
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {t.active ? 'Arsipkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: KELOLA KELAS & SISWA + IMPOR EXCEL */}
      {subTab === 'kelas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Kolom Kiri: Daftar Kelas */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">Daftar Kelas SMA</h3>
            <form onSubmit={handleAddClass} className="space-y-2.5">
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Nama Kelas (contoh: X-2)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={newClassWali}
                onChange={(e) => setNewClassWali(e.target.value)}
                placeholder="Nama Wali Kelas (Opsional)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                Tambah Kelas
              </button>
            </form>

            <div className="space-y-2 pt-2">
              {dbState.classes.map((cls) => {
                const count = dbState.students.filter((s) => s.classId === cls.id && s.active).length;
                const selected = manageClassId === cls.id;
                return (
                  <div
                    key={cls.id}
                    onClick={() => setManageClassId(cls.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                      selected
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm flex items-center gap-2">
                        <span>Kelas {cls.name}</span>
                        {!cls.active && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-300 text-slate-700">
                            Arsip
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">{count} siswa aktif</div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateDatabase(
                          (prev) => ({
                            ...prev,
                            classes: prev.classes.map((c) =>
                              c.id === cls.id ? { ...c, active: !c.active } : c
                            )
                          }),
                          {
                            actor: currentUser.name,
                            role: currentUser.role,
                            action: cls.active ? 'ARSIP_KELAS' : 'AKTIFKAN_KELAS',
                            target: `Kelas ${cls.name}`,
                            details: 'Soft delete/arsip kelas tanpa menghapus riwayat absen.'
                          }
                        );
                      }}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      {cls.active ? 'Arsip' : 'Aktifkan'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kolom Kanan: Daftar Siswa & Impor Excel */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
                  Siswa Kelas{' '}
                  {dbState.classes.find((c) => c.id === manageClassId)?.name || '(Pilih Kelas)'}
                </h3>
                <p className="text-xs text-slate-500">
                  Penghapusan siswa menggunakan arsip (soft delete) sehingga riwayat absen lama tetap utuh.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadStudentTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Template Excel
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Impor Excel
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleImportStudentsExcel}
                    className="hidden"
                  />
                </label>
                {confirmArchiveAll ? (
                  <>
                    <button
                      type="button"
                      onClick={handleArchiveAllStudentsInClass}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                    >
                      Ya, arsipkan{' '}
                      {dbState.students.filter((s) => s.classId === manageClassId && s.active).length} siswa
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmArchiveAll(false)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                    >
                      Batal
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!manageClassId) {
                        showToast('Pilih kelas terlebih dahulu.', 'error');
                        return;
                      }
                      setConfirmArchiveAll(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300 text-xs font-bold"
                  >
                    Arsipkan Semua
                  </button>
                )}
              </div>
            </div>

            {/* Form Tambah Siswa Manual */}
            <form onSubmit={handleAddStudent} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={newStudentNis}
                onChange={(e) => setNewStudentNis(e.target.value)}
                placeholder="NIS"
                className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Nama Lengkap Siswa *"
                className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                + Tambah Siswa
              </button>
            </form>

            {/* Daftar Siswa pada Kelas Terpilih */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl max-h-96 overflow-y-auto">
              {dbState.students
                .filter((s) => s.classId === manageClassId)
                .map((s, idx) => (
                  <div
                    key={s.id}
                    className="p-3 flex items-center justify-between gap-2 bg-white dark:bg-slate-900"
                  >
                    <div className="text-xs sm:text-sm">
                      <span className="text-slate-400 mr-2">{idx + 1}.</span>
                      <strong className={!s.active ? 'line-through text-slate-400' : ''}>
                        {s.name}
                      </strong>
                      <span className="ml-2 text-xs text-slate-500">(NIS: {s.nis || '-'})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateDatabase(
                          (prev) => ({
                            ...prev,
                            students: prev.students.map((item) =>
                              item.id === s.id ? { ...item, active: !item.active } : item
                            )
                          }),
                          {
                            actor: currentUser.name,
                            role: currentUser.role,
                            action: s.active ? 'ARSIP_SISWA' : 'AKTIFKAN_SISWA',
                            target: s.name,
                            details: 'Mengubah status keaktifan siswa.'
                          }
                        );
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        s.active
                          ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {s.active ? 'Arsipkan' : 'Aktifkan'}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PENGATURAN LOGIN BERSAMA GURU */}
      {subTab === 'login' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5 max-w-2xl">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Pengaturan Login Bersama Guru
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Password disimpan dalam bentuk hash kriptografi SHA-256 dan tidak pernah ditampilkan kembali.
            </p>
          </div>

          <form onSubmit={handleSaveSharedLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                Username Login Bersama
              </label>
              <input
                type="text"
                value={sharedUsername}
                onChange={(e) => setSharedUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                Password Baru (Kosongkan jika tidak ingin mengubah)
              </label>
              <input
                type="password"
                value={newSharedPassword}
                onChange={(e) => setNewSharedPassword(e.target.value)}
                placeholder="Masukkan password bersama baru (min. 6 karakter)..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Perubahan password terakhir:{' '}
                {formatWaktuWIB(dbState.sharedLoginSettings.lastPasswordChangedAt)}
              </p>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <input
                id="sharedActiveToggle"
                type="checkbox"
                checked={sharedIsActive}
                onChange={(e) => setSharedIsActive(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
              <label htmlFor="sharedActiveToggle" className="text-xs sm:text-sm font-semibold">
                Aktifkan jalur Login Bersama untuk Guru Pengabsen
              </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow"
              >
                Simpan Pengaturan Login Bersama
              </button>
              <button
                type="button"
                onClick={handleTerminateAllSharedSessions}
                className="px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold"
              >
                Akhiri Semua Sesi Login Bersama
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SUB-TAB 4: AKUN GOOGLE & PERAN KHUSUS */}
      {subTab === 'google' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Daftar Akun Google yang Diizinkan &amp; Perannya
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hanya email Google terdaftar di bawah ini yang dapat masuk sebagai Admin, Guru BK, atau Kepala Sekolah / Viewer.
            </p>
          </div>

          <form onSubmit={handleAddGoogleUser} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="email"
              value={gEmail}
              onChange={(e) => setGEmail(e.target.value)}
              placeholder="Alamat Email Google *"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={gName}
              onChange={(e) => setGName(e.target.value)}
              placeholder="Nama & Jabatan"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
            />
            <select
              value={gRole}
              onChange={(e) => setGRole(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold"
            >
              <option value="Admin">Admin</option>
              <option value="Guru BK">Guru BK</option>
              <option value="Kepala Sekolah / Viewer">Kepala Sekolah / Viewer</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#0F294A] hover:bg-blue-900 text-white text-xs sm:text-sm font-bold"
            >
              + Daftarkan Email
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {dbState.appUsers.map((u) => (
              <div
                key={u.id}
                className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900"
              >
                <div>
                  <div className="font-bold text-sm">{u.name}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={u.role}
                    onChange={(e) => {
                      const nextRole = e.target.value;
                      updateDatabase(
                        (prev) => ({
                          ...prev,
                          appUsers: prev.appUsers.map((item) =>
                            item.id === u.id ? { ...item, role: nextRole } : item
                          )
                        }),
                        {
                          actor: currentUser.name,
                          role: currentUser.role,
                          action: 'UBAH_PERAN_GOOGLE',
                          target: u.email,
                          details: `Mengubah peran menjadi ${nextRole}.`
                        }
                      );
                      showToast('Peran akun diperbarui.', 'success');
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Guru BK">Guru BK</option>
                    <option value="Kepala Sekolah / Viewer">Kepala Sekolah / Viewer</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (u.email === currentUser.email) {
                        showToast('Anda tidak dapat menonaktifkan akun Anda sendiri.', 'error');
                        return;
                      }
                      updateDatabase(
                        (prev) => ({
                          ...prev,
                          appUsers: prev.appUsers.map((item) =>
                            item.id === u.id ? { ...item, active: !item.active } : item
                          )
                        }),
                        {
                          actor: currentUser.name,
                          role: currentUser.role,
                          action: u.active ? 'NONAKTIF_GOOGLE' : 'AKTIF_GOOGLE',
                          target: u.email,
                          details: 'Mengubah status izin akses akun Google.'
                        }
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      u.active
                        ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: KEBIJAKAN, IDENTITAS SEKOLAH & CADANGAN */}
      {subTab === 'kebijakan' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5 max-w-2xl">
          <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
            Kebijakan Perubahan Absen &amp; Identitas Aplikasi
          </h3>

          <form onSubmit={handleSavePolicies} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Nama Instansi Sekolah
                </label>
                <input
                  type="text"
                  value={policyForm.schoolName}
                  onChange={(e) => setPolicyForm({ ...policyForm, schoolName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Tahun Ajaran Aktif
                </label>
                <input
                  type="text"
                  value={policyForm.academicYear}
                  onChange={(e) => setPolicyForm({ ...policyForm, academicYear: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                URL Logo Sekolah Custom (Opsional, kosongkan untuk placeholder)
              </label>
              <input
                type="url"
                value={policyForm.logoUrl}
                onChange={(e) => setPolicyForm({ ...policyForm, logoUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Batas Waktu Edit/Hapus Guru (Jam)
                </label>
                <input
                  type="number"
                  min="1"
                  max="720"
                  value={policyForm.editWindowHours}
                  onChange={(e) => setPolicyForm({ ...policyForm, editWindowHours: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Batas Ukuran Impor Excel (MB)
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={policyForm.maxImportSizeMB}
                  onChange={(e) => setPolicyForm({ ...policyForm, maxImportSizeMB: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <label className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={policyForm.restrictOwnDeviceAndCreator}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, restrictOwnDeviceAndCreator: e.target.checked })
                  }
                  className="w-4 h-4 accent-blue-600"
                />
                Batasi guru bersama hanya mengubah/menghapus absen dari perangkat yang sama (Kebijakan C.1)
              </label>

              <label className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={policyForm.viewerCanDownload}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, viewerCanDownload: e.target.checked })
                  }
                  className="w-4 h-4 accent-blue-600"
                />
                Izinkan Kepala Sekolah / Viewer mengunduh file Rekap Excel
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow"
              >
                Simpan Konfigurasi
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportBackupJSON}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 text-xs font-bold"
                >
                  <Database className="w-4 h-4" />
                  Unduh Cadangan (.json)
                </button>
                <label className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Pulihkan Cadangan (.json)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackupJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* SUB-TAB 6: AUDIT TRAIL */}
      {subTab === 'audit' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-base text-[#0F294A] dark:text-white">
              Catatan Audit Trail Sistem
            </h3>
            <p className="text-xs text-slate-500">
              Merekam seluruh aktivitas pembuatan, perubahan, penghapusan absen, serta perubahan pengaturan.
            </p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl max-h-[480px] overflow-y-auto">
            {(dbState.auditLogs || []).map((log) => (
              <div key={log.id} className="p-3.5 text-xs space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                    {log.action}
                  </span>
                  <span className="text-slate-500">{formatWaktuWIB(log.timestamp)}</span>
                </div>
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  {log.actor} ({log.role}) &rarr; {log.target}
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  {log.details} <span className="font-mono text-[10px]">[{log.deviceId}]</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN UTAMA APLIKASI (SIABSEN SMA)
// ============================================================================
export default function App() {
  const [deviceId] = useState(() => getOrCreateDeviceId());
  const [dbState, setDbState] = useState(() => loadInitialPersistentDatabase());
  const [fbUser, setFbUser] = useState(null);
  const [cloudSynced, setCloudSynced] = useState(false);
  const loadedRangesRef = useRef(new Set());

  // Muat sesi lama dari cloud untuk rentang tanggal tertentu (hanya saat diminta pengguna).
  // Hasilnya hanya disimpan di memori, tidak ditulis ulang ke cloud maupun penyimpanan lokal.
  const loadSessionsRange = useCallback(async (startISO, endISO) => {
    if (!isFirebaseEnabled || !db) return { ok: true, count: 0 };
    if (startISO > endISO) return { ok: true, count: 0 };
    const key = `${startISO}|${endISO}`;
    if (loadedRangesRef.current.has(key)) return { ok: true, count: 0 };
    try {
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'siabsen_sessions');
      const snap = await getDocs(
        query(colRef, where('date', '>=', startISO), where('date', '<=', endISO))
      );
      const found = [];
      snap.forEach((d) => {
        const data = d.data();
        if (data && data.id) found.push(data);
      });
      setDbState((prev) => {
        const map = new Map(prev.sessions.map((s) => [s.id, s]));
        found.forEach((s) => {
          const existing = map.get(s.id);
          if (!existing || (s.updatedAt || '') >= (existing.updatedAt || '')) map.set(s.id, s);
        });
        return { ...prev, sessions: Array.from(map.values()) };
      });
      loadedRangesRef.current.add(key);
      return { ok: true, count: found.length };
    } catch (err) {
      console.warn('Gagal memuat sesi lama:', err);
      return { ok: false, count: 0 };
    }
  }, []);

  // State Tema Gelap / Terang
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('siabsen_dark_mode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('siabsen_dark_mode', String(darkMode));
  }, [darkMode]);

  // Muat library SheetJS (XLSX) secara dinamis
  const [xlsxReady, setXlsxReady] = useState(Boolean(window.XLSX));
  useEffect(() => {
    if (window.XLSX) {
      setXlsxReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    script.async = true;
    script.onload = () => setXlsxReady(true);
    document.head.appendChild(script);
  }, []);

  // State Autentikasi Sesi Aktif
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('siabsen_current_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Tab Aktif
  const [activeTab, setActiveTab] = useState('absen');

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
  };
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Autentikasi Latar Belakang Cloud (Firebase Auth)
  useEffect(() => {
    if (!isFirebaseEnabled || !auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth cloud latar belakang gagal:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user || null);
    });
    return () => unsub();
  }, []);

  // Sinkronisasi Cloud Firestore Real-Time (Master Data + Koleksi Sesi Terpisah Anti-Timpa)
  useEffect(() => {
    if (!isFirebaseEnabled || !db || !fbUser) return;

    const masterRef = doc(db, 'artifacts', appId, 'public', 'data', 'siabsen_master', 'state');
    const sessionsColRef = collection(db, 'artifacts', appId, 'public', 'data', 'siabsen_sessions');

    const unsubMaster = onSnapshot(
      masterRef,
      async (snap) => {
        if (snap.exists()) {
          const remoteMaster = snap.data();
          setDbState((prev) => {
            // Lindungi agar data lokal yang lebih lengkap tidak tertimpa oleh dokumen cloud kosong
            const merged = mergeWithSchemaDefaults({
              ...prev,
              ...remoteMaster,
              teachers:
                Array.isArray(remoteMaster.teachers) && remoteMaster.teachers.length > 0
                  ? remoteMaster.teachers
                  : prev.teachers,
              classes:
                Array.isArray(remoteMaster.classes) && remoteMaster.classes.length > 0
                  ? remoteMaster.classes
                  : prev.classes,
              students:
                Array.isArray(remoteMaster.students) && remoteMaster.students.length > 0
                  ? remoteMaster.students
                  : prev.students,
              sessions: prev.sessions
            });
            try {
              localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(pruneSessionsForLocal(merged)));
            } catch {}
            return merged;
          });
        } else if (isLocalHydrated) {
          const localSnap = loadInitialPersistentDatabase();
          const { sessions, ...masterOnly } = localSnap;
          await setDoc(masterRef, masterOnly, { merge: true });
        }
        setCloudSynced(true);
      },
      (err) => {
        console.warn('Listener master cloud error:', err);
      }
    );

    // Hanya dengarkan sesi dalam jendela terbaru (hemat kuota baca & ringan di perangkat)
    const sessionsWindowQuery = query(sessionsColRef, where('date', '>=', getWindowStartISO()));
    const unsubSessions = onSnapshot(
      sessionsWindowQuery,
      async (querySnap) => {
        if (querySnap.empty) {
          // Jendela kosong (mis. masa libur) belum berarti koleksi kosong.
          // Migrasi data lokal ke cloud hanya dilakukan bila SELURUH koleksi masih kosong.
          if (isLocalHydrated) {
            try {
              const probe = await getDocs(query(sessionsColRef, limit(1)));
              if (probe.empty) {
                const localSnap = loadInitialPersistentDatabase();
                if (localSnap.sessions.length > 0) {
                  const batch = writeBatch(db);
                  localSnap.sessions.slice(0, 450).forEach((ses) => {
                    const sRef = doc(db, 'artifacts', appId, 'public', 'data', 'siabsen_sessions', ses.id);
                    batch.set(sRef, ses, { merge: true });
                  });
                  await batch.commit();
                }
              }
            } catch (err) {
              console.warn('Migrasi sesi lokal ke cloud dilewati:', err);
            }
          }
          return;
        }

        const remoteSessionsMap = new Map();
        querySnap.forEach((d) => {
          const data = d.data();
          if (data && data.id) {
            remoteSessionsMap.set(data.id, data);
          }
        });

        setDbState((prev) => {
          const combinedMap = new Map();
          prev.sessions.forEach((s) => combinedMap.set(s.id, s));
          remoteSessionsMap.forEach((s, id) => {
            const localExisting = combinedMap.get(id);
            // Ambil versi sesi dengan updatedAt paling baru agar editan terbaru tidak tertimpa
            if (!localExisting || (s.updatedAt || '') >= (localExisting.updatedAt || '')) {
              combinedMap.set(id, s);
            }
          });
          const mergedSessions = Array.from(combinedMap.values());
          const next = { ...prev, sessions: mergedSessions };
          try {
            localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(pruneSessionsForLocal(next)));
          } catch {}
          return next;
        });
      },
      (err) => {
        console.warn('Listener sesi cloud error:', err);
      }
    );

    return () => {
      unsubMaster();
      unsubSessions();
    };
  }, [fbUser]);

  // Validasi Otomatis Sesi Login Bersama (jika Admin mengakhiri sesi atau menonaktifkan)
  useEffect(() => {
    if (!currentUser || currentUser.loginType !== 'shared') return;
    const settings = dbState.sharedLoginSettings;
    if (!settings.isActive || currentUser.sessionVersion !== settings.sessionVersion) {
      setCurrentUser(null);
      localStorage.removeItem('siabsen_current_session');
      showToast('Sesi login bersama Anda telah diakhiri oleh Admin. Silakan masuk kembali.', 'warning');
    }
  }, [dbState.sharedLoginSettings, currentUser]);

  // Pastikan tab aktif sesuai hak akses peran
  useEffect(() => {
    if (!currentUser) return;
    const canInput = currentUser.role === 'Guru Pengabsen' || currentUser.role === 'Admin';
    const canSettings = currentUser.role === 'Admin';
    if (activeTab === 'absen' && !canInput) {
      setActiveTab('riwayat');
    }
    if (activeTab === 'pengaturan' && !canSettings) {
      setActiveTab('riwayat');
    }
  }, [currentUser, activeTab]);

  // Fungsi Pembaruan Database Terpusat (Lokal + Cloud Firestore + Audit Log)
  const updateDatabase = (updaterFn, auditEntry = null) => {
    setDbState((prev) => {
      let nextState = updaterFn(prev);
      if (auditEntry) {
        const logItem = {
          id: 'log-' + crypto.randomUUID().slice(0, 8),
          timestamp: new Date().toISOString(),
          deviceId,
          ...auditEntry
        };
        nextState = {
          ...nextState,
          auditLogs: [logItem, ...(nextState.auditLogs || [])].slice(0, 500)
        };
      }

      try {
        localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(pruneSessionsForLocal(nextState)));
      } catch {
        // Abaikan quota error
      }

      if (isFirebaseEnabled && db && fbUser) {
        const { sessions, ...masterOnly } = nextState;
        const masterRef = doc(db, 'artifacts', appId, 'public', 'data', 'siabsen_master', 'state');
        // Gunakan merge: true agar field lain di cloud tidak pernah terhapus saat pembaruan parsial
        setDoc(masterRef, masterOnly, { merge: true }).catch((e) =>
          console.warn('Gagal simpan master cloud:', e)
        );

        // Sinkronisasi perubahan pada sesi (tambah / ubah / hapus atomik)
        const prevMap = new Map(prev.sessions.map((s) => [s.id, s]));
        const nextMap = new Map(sessions.map((s) => [s.id, s]));
        const batch = writeBatch(db);
        let hasSessionChanges = false;

        nextMap.forEach((ses, id) => {
          const oldSes = prevMap.get(id);
          if (!oldSes || oldSes.updatedAt !== ses.updatedAt) {
            const sRef = doc(db, 'artifacts', appId, 'public', 'data', 'siabsen_sessions', id);
            batch.set(sRef, ses, { merge: true });
            hasSessionChanges = true;
          }
        });

        prevMap.forEach((_, id) => {
          if (!nextMap.has(id)) {
            const sRef = doc(db, 'artifacts', appId, 'public', 'data', 'siabsen_sessions', id);
            batch.delete(sRef);
            hasSessionChanges = true;
          }
        });

        if (hasSessionChanges) {
          batch.commit().catch((e) => console.warn('Gagal sinkronisasi sesi cloud:', e));
        }
      }

      return nextState;
    });
  };

  const appendAuditLog = (auditEntry) => {
    updateDatabase((prev) => prev, auditEntry);
  };

  const handleLoginSuccess = (sessionObj) => {
    setCurrentUser(sessionObj);
    localStorage.setItem('siabsen_current_session', JSON.stringify(sessionObj));
    if (sessionObj.role === 'Guru Pengabsen' || sessionObj.role === 'Admin') {
      setActiveTab('absen');
    } else {
      setActiveTab('riwayat');
    }
    showToast(`Selamat datang, ${sessionObj.name}!`, 'success');
  };

  const handleLogout = () => {
    if (currentUser) {
      appendAuditLog({
        actor: currentUser.name,
        role: currentUser.role,
        action: 'LOGOUT',
        target: currentUser.loginType === 'shared' ? 'Login Bersama' : currentUser.email,
        details: 'Keluar dari aplikasi SIABSEN SMA.'
      });
    }
    setCurrentUser(null);
    localStorage.removeItem('siabsen_current_session');
  };

  if (!currentUser) {
    return (
      <LoginScreen
        dbState={dbState}
        deviceId={deviceId}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onLoginSuccess={handleLoginSuccess}
        onAuditLog={appendAuditLog}
        toast={toast}
        showToast={showToast}
      />
    );
  }

  // Konfigurasi Tab Navigasi berdasarkan Peran (RBAC)
  const navItems = [
    ...(currentUser.role === 'Guru Pengabsen' || currentUser.role === 'Admin'
      ? [{ id: 'absen', label: 'Absen', icon: ClipboardCheck }]
      : []),
    { id: 'riwayat', label: 'Riwayat', icon: History },
    { id: 'rekap', label: 'Rekap', icon: FileSpreadsheet },
    ...(currentUser.role === 'Admin'
      ? [{ id: 'pengaturan', label: 'Pengaturan', icon: Settings }]
      : [])
  ];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 bg-[#0F294A] text-white border-r border-blue-900/60 shadow-xl z-30">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <SchoolLogoPlaceholder logoUrl={dbState.appSettings.logoUrl} size="md" />
          <div className="min-w-0">
            <h1 className="font-extrabold text-lg tracking-tight leading-none text-white">
              SIABSEN SMA
            </h1>
            <p className="text-[11px] text-amber-300 font-medium mt-1 leading-tight">
              Sistem Informasi Absensi Siswa Bersama
            </p>
          </div>
        </div>

        <div className="px-5 py-3 bg-blue-950/60 border-b border-white/10">
          <p className="text-[11px] text-blue-200 leading-snug">{dbState.appSettings.schoolName}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-slate-950' : 'text-amber-300'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Status Sinkronisasi & Tombol Tema */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs px-2">
            <span className="flex items-center gap-1.5 text-blue-200">
              <span
                className={`w-2 h-2 rounded-full ${
                  cloudSynced ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {cloudSynced ? 'Cloud Sinkron' : 'Penyimpanan Lokal'}
            </span>
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 transition"
              title="Ubah Mode Gelap / Terang"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-white/10 space-y-2">
            <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
            <div className="flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                {currentUser.role}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-xs font-bold text-red-300 hover:text-red-200"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-screen pb-20 md:pb-6">
        {/* HEADER MOBILE & DESKTOP TOP BAR */}
        <header className="sticky top-0 z-20 bg-[#0F294A] md:bg-white md:dark:bg-slate-900 text-white md:text-slate-900 md:dark:text-white border-b border-blue-900 md:border-slate-200 md:dark:border-slate-800 px-4 py-3 shadow-sm">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            {/* Identitas Mobile */}
            <div className="flex items-center gap-2.5 md:hidden min-w-0">
              <SchoolLogoPlaceholder logoUrl={dbState.appSettings.logoUrl} size="sm" />
              <div className="min-w-0">
                <div className="font-extrabold text-sm leading-none">SIABSEN SMA</div>
                <div className="text-[10px] text-amber-300 truncate mt-0.5">
                  Sistem Informasi Absensi Siswa Bersama
                </div>
              </div>
            </div>

            {/* Judul Halaman Aktif Desktop */}
            <div className="hidden md:block">
              <h2 className="font-extrabold text-lg text-[#0F294A] dark:text-white">
                {activeTab === 'absen' && 'Pencatatan Kehadiran Siswa'}
                {activeTab === 'riwayat' && 'Riwayat Absensi Bersama'}
                {activeTab === 'rekap' && 'Rekapitulasi Bulanan & Ekspor Excel'}
                {activeTab === 'pengaturan' && 'Pengaturan Sistem & Master Data'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dbState.appSettings.schoolName} &bull; Tahun Ajaran {dbState.appSettings.academicYear}
              </p>
            </div>

            {/* Info Pengguna & Aksi Kanan */}
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col items-end text-right">
                <span className="text-xs font-bold leading-tight">{currentUser.name}</span>
                <span className="text-[10px] font-semibold text-amber-300 md:text-blue-600 md:dark:text-amber-400">
                  {currentUser.role}
                </span>
              </div>
              <button
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-xl bg-white/10 md:bg-slate-100 md:dark:bg-slate-800 text-amber-300 md:text-slate-700 md:dark:text-amber-400 hover:opacity-80 transition md:hidden"
                title="Mode Gelap / Terang"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={handleLogout}
                className="p-2 px-3 rounded-xl bg-red-500/20 md:bg-red-50 md:dark:bg-red-950/60 text-red-200 md:text-red-600 md:dark:text-red-300 text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition md:hidden"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </header>

        {/* AREA KONTEN TAB */}
        <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6">
          {activeTab === 'absen' && (
            <TabAbsen
              dbState={dbState}
              currentUser={currentUser}
              deviceId={deviceId}
              updateDatabase={updateDatabase}
              showToast={showToast}
            />
          )}
          {activeTab === 'riwayat' && (
            <TabRiwayat
              dbState={dbState}
              currentUser={currentUser}
              deviceId={deviceId}
              updateDatabase={updateDatabase}
              showToast={showToast}
              loadSessionsRange={loadSessionsRange}
            />
          )}
          {activeTab === 'rekap' && (
            <TabRekap
              dbState={dbState}
              currentUser={currentUser}
              xlsxReady={xlsxReady}
              showToast={showToast}
              loadSessionsRange={loadSessionsRange}
            />
          )}
          {activeTab === 'pengaturan' && currentUser.role === 'Admin' && (
            <TabPengaturan
              dbState={dbState}
              currentUser={currentUser}
              deviceId={deviceId}
              xlsxReady={xlsxReady}
              updateDatabase={updateDatabase}
              showToast={showToast}
              loadSessionsRange={loadSessionsRange}
            />
          )}
        </main>
      </div>

      {/* BOTTOM NAVIGATION MOBILE */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-30 px-2 py-1.5 shadow-lg">
        <div className="grid grid-flow-col auto-cols-fr gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[11px] font-bold transition ${
                  active
                    ? 'bg-[#0F294A] text-amber-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TOAST NOTIFICATION */}
      {toast && <ToastNotification toast={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
