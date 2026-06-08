//
// Dashboard.jsx
// Halaman utama setelah login.
//
// Quick action buttons ditampilkan sesuai role:
// - admin   → Tambah Buku, Kelola Kategori, Lihat Riwayat
// - cashier → Buka Kasir, Lihat Riwayat
//
// Field backend yang digunakan:
// - transaction_id (PK), total_price, createdAt
//

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { FullPageSpinner } from '../components/common/Spinner';
import { formatCurrency, formatDateTime, generateInvoiceNumber } from '../utils/formatters';

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ title, value, subtitle, icon, color }) {
  const iconBg = {
    blue: 'bg-blue-600', green: 'bg-green-600',
    yellow: 'bg-yellow-500', purple: 'bg-purple-600',
  };
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-11 h-11 ${iconBg[color] || 'bg-blue-600'} rounded-xl flex items-center justify-center flex-shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState({ books: 0, categories: 0, transactions: 0, todayRevenue: 0 });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [booksRes, catsRes, txRes] = await Promise.all([
          api.get('/books'),
          api.get('/categories'),
          api.get('/transactions'),
        ]);

        const books        = booksRes.data?.data || [];
        const categories   = catsRes.data?.data  || [];
        const transactions = txRes.data?.data     || [];

        // Hitung pendapatan hari ini dari total_price (field backend)
        const today = new Date().toDateString();
        const todayRevenue = transactions
          .filter(t => new Date(t.createdAt).toDateString() === today)
          .reduce((sum, t) => sum + Number(t.total_price || 0), 0);

        setStats({
          books: books.length,
          categories: categories.length,
          transactions: transactions.length,
          todayRevenue,
        });

        setRecentTransactions(transactions.slice(0, 5));
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <FullPageSpinner />;

  const isAdmin   = user?.role === 'admin';
  const isCashier = user?.role === 'cashier';

  return (
    <div className="space-y-6 fade-in">

      {/* ── GREETING ── */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Selamat datang, {user?.name} 👋
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          {isAdmin
            ? 'Kelola toko Anda dari sini.'
            : 'Siap melayani pelanggan hari ini.'}
        </p>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Buku" value={stats.books} subtitle="Judul tersedia" color="blue"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
        />
        <StatCard title="Kategori" value={stats.categories} subtitle="Kategori aktif" color="purple"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>}
        />
        <StatCard title="Total Transaksi" value={stats.transactions} subtitle="Semua waktu" color="green"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" /></svg>}
        />
        <StatCard title="Pendapatan Hari Ini" value={formatCurrency(stats.todayRevenue)} subtitle="Akumulasi hari ini" color="yellow"
          icon={<svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
      </div>

      {/* ── QUICK ACTIONS — berbeda per role ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

        {/* Cashier only: Buka Kasir */}
        {isCashier && (
          <button onClick={() => navigate('/cashier/pos')}
            className="flex items-center gap-3 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors text-sm font-medium">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Buka Kasir
          </button>
        )}

        {/* Admin only: Tambah Buku */}
        {isAdmin && (
          <button onClick={() => navigate('/admin/books')}
            className="flex items-center gap-3 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors text-sm font-medium">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Buku
          </button>
        )}

        {/* Admin only: Kelola Kategori */}
        {isAdmin && (
          <button onClick={() => navigate('/admin/categories')}
            className="flex items-center gap-3 p-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl transition-colors text-sm font-medium">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Kelola Kategori
          </button>
        )}

        {/* Semua role: Lihat Riwayat */}
        <button onClick={() => navigate(isAdmin ? '/admin/transactions' : '/cashier/transactions')}
          className="flex items-center gap-3 p-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl transition-colors text-sm font-medium">
          <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Lihat Riwayat
        </button>
      </div>

      {/* ── TRANSAKSI TERBARU ── */}
      <div className="bg-white rounded-2xl border border-slate-100">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Transaksi Terbaru</h3>
          <button onClick={() => navigate('/transactions')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Lihat Semua →
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <svg className="w-10 h-10 mx-auto mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
            </svg>
            <p className="text-sm">Belum ada transaksi</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Invoice</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Kasir</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Tanggal</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentTransactions.map((tx) => (
                  <tr
                    key={tx.transaction_id}
                    className="table-row-hover cursor-pointer"
                    onClick={() => navigate(`${user?.role === 'admin' ? '/admin' : '/cashier'}/invoice/${tx.transaction_id}`)}
                  >
                    <td className="px-5 py-3.5 font-mono font-medium text-slate-900 text-xs">
                      {generateInvoiceNumber(tx.transaction_id, tx.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 hidden sm:table-cell">
                      {tx.User?.name || '-'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 hidden md:table-cell">
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-900">
                      {formatCurrency(tx.total_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
