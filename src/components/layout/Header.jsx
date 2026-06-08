//
// Header.jsx
// Header bar bagian atas halaman (dalam layout dashboard).
//
// Fitur:
// - Hamburger button untuk toggle sidebar di mobile
// - Judul halaman dinamis berdasarkan route aktif
// - Badge nama user
//

import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

// Map path ke judul halaman
const pageTitles = {
  '/dashboard':         'Dashboard',
  '/categories':        'Manajemen Kategori',
  '/books':             'Manajemen Buku',
  '/transactions':      'Riwayat Transaksi',
  '/transactions/pos':  'Kasir / POS',
};

export default function Header({ onMenuToggle }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  // Ambil judul halaman dari map, fallback ke 'BUKUKAS'
  const pageTitle = pageTitles[pathname] || 'BUKUKAS';

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 lg:px-6 h-16 flex items-center gap-4">
      {/* ── HAMBURGER BUTTON (hanya muncul di mobile) ── */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
        aria-label="Toggle menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* ── PAGE TITLE ── */}
      <h1 className="text-lg font-semibold text-slate-900 flex-1">{pageTitle}</h1>

      {/* ── USER BADGE ── */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
          <span className="text-white font-semibold text-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </span>
        </div>
        <span className="hidden sm:block text-sm font-medium text-slate-700">
          {user?.name || 'Admin'}
        </span>
      </div>
    </header>
  );
}
