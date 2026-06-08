//
// Transactions.jsx
// Halaman riwayat semua transaksi.
//
// Field backend yang digunakan (sesuai transaction.controller.js):
// - transaction_id  → PK (bukan id)
// - total_price     → jumlah transaksi
// - User.name       → nama kasir (relasi dengan capital U)
// - invoice_code    → kode invoice dari backend (jika ada), fallback ke generateInvoiceNumber
// - createdAt       → waktu transaksi
//

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { FullPageSpinner } from '../components/common/Spinner';
import { formatCurrency, formatDateTime, generateInvoiceNumber } from '../utils/formatters';

export default function TransactionsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [search, setSearch]             = useState('');

  useEffect(() => {
    const fetchTx = async () => {
      try {
        const res = await api.get('/transactions');
        // Backend: { success, data: [...] }
        setTransactions(res.data?.data || []);
      } catch {
        setError('Gagal memuat data transaksi.');
      } finally {
        setLoading(false);
      }
    };
    fetchTx();
  }, []);

    //
  // Gunakan invoice_code dari backend jika ada,
  // fallback ke generate dari transaction_id + createdAt.
  //
  const getInvoiceNumber = (tx) =>
    tx.invoice_code || generateInvoiceNumber(tx.transaction_id, tx.createdAt);

  // Filter berdasarkan kode invoice
  const filtered = transactions.filter(tx =>
    getInvoiceNumber(tx).toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <FullPageSpinner />;

  const isCashier = user?.role === 'cashier';

  return (
    <div className="space-y-5 fade-in">

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Riwayat Transaksi</h2>
          <p className="text-sm text-slate-500">{transactions.length} transaksi tercatat</p>
        </div>
        {/* Tombol Kasir hanya untuk cashier */}
        {isCashier && (
          <button
            onClick={() => navigate('/transactions/pos')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Buka Kasir
          </button>
        )}
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ── SEARCH ── */}
      <div className="relative max-w-sm">
        <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Cari nomor invoice..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        />
      </div>

      {/* ── TABLE ── */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
            </svg>
            <p className="font-medium text-slate-500">Belum ada transaksi</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">No Invoice</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Kasir</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Tanggal</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(tx => (
                  <tr key={tx.transaction_id} className="table-row-hover">

                    <td className="px-5 py-4">
                      <span className="font-mono font-medium text-slate-900 text-xs">
                        {getInvoiceNumber(tx)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-600 hidden sm:table-cell">
                      {tx.User?.name || '-'}
                    </td>

                    {/* Tanggal */}
                    <td className="px-5 py-4 text-slate-500 hidden md:table-cell">
                      {formatDateTime(tx.createdAt)}
                    </td>

                    {/* Total harga — field: total_price */}
                    <td className="px-5 py-4 text-right font-semibold text-slate-900">
                      {formatCurrency(tx.total_price)}
                    </td>

                    {/* Tombol lihat invoice — navigate ke /invoice/:transaction_id */}
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => navigate(`${user?.role === 'admin' ? '/admin' : '/cashier'}/invoice/${tx.transaction_id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Invoice
                      </button>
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
