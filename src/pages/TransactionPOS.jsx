//
// TransactionPOS.jsx
// Halaman Point-of-Sale (Kasir).
//
// Perbaikan:
// - Payload field disesuaikan dengan backend: total_payment + items[]{book_id, qty}
// - Stok 0 → card disabled (tidak bisa diklik, tampilan grayscale + badge "Habis")
// - Stok terbatas → tombol + di keranjang disabled jika qty sudah = stok
// - Setelah transaksi berhasil → stok buku di-refresh dari backend
// - transaction_id diambil dari res.data.data.transaction_id (PK backend)
//

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { FullPageSpinner } from '../components/common/Spinner';
import { formatCurrency } from '../utils/formatters';

const BASE_URL = 'http://localhost:3000';

export default function TransactionPOSPage() {
  const navigate = useNavigate();

  const [books, setBooks]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [cart, setCart]             = useState([]);
  const [payment, setPayment]       = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  // ─── FETCH BUKU ─────────────────────────────────────────────────────────────
  const fetchBooks = async () => {
    try {
      const res = await api.get('/books');
      setBooks(res.data?.data || res.data || []);
    } catch {
      setError('Gagal memuat buku.');
    } finally {
      setLoading(false);
    }
  };

  /* eslint-disable-next-line react-hooks/set-state-in-effect */
  useEffect(() => { fetchBooks(); }, []);

  // ─── FILTER BUKU ────────────────────────────────────────────────────────────
  // Tampilkan SEMUA buku (termasuk stok 0) agar kasir tahu mana yang habis.
  // Buku stok 0 ditampilkan tapi dalam kondisi disabled.
  const filteredBooks = books.filter(b =>
    b.title?.toLowerCase().includes(search.toLowerCase()) ||
    b.author?.toLowerCase().includes(search.toLowerCase())
  );

  // ─── CART OPERATIONS ────────────────────────────────────────────────────────

    //
  // Tambah buku ke keranjang.
  // Guard: tidak bisa ditambah jika stok = 0 atau qty di cart sudah = stok.
  //
  const addToCart = (book) => {
    // Blokir jika stok habis
    if ((book.stock ?? 0) <= 0) return;

    setCart(prev => {
      const existing = prev.find(i => i.book_id === book.book_id);
      if (existing) {
        // Blokir jika qty di cart sudah mencapai batas stok
        if (existing.qty >= book.stock) return prev;
        return prev.map(i =>
          i.book_id === book.book_id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...book, qty: 1 }];
    });
  };

    //
  // Update qty item di keranjang.
  // Guard: tidak bisa melebihi stok yang tersedia.
  //
  const updateQty = (bookId, newQty) => {
    if (newQty < 1) { removeFromCart(bookId); return; }

    setCart(prev => prev.map(i => {
      if (i.book_id !== bookId) return i;
      // Batasi qty maksimal = stok buku
      const maxQty = i.stock ?? 99;
      return { ...i, qty: Math.min(newQty, maxQty) };
    }));
  };

  /** Hapus satu item dari keranjang */
  const removeFromCart = (bookId) => {
    setCart(prev => prev.filter(i => i.book_id !== bookId));
  };

  /** Kosongkan seluruh keranjang */
  const clearCart = () => setCart([]);

  // ─── KALKULASI ──────────────────────────────────────────────────────────────
  const subtotal  = cart.reduce((sum, i) => sum + (Number(i.price) * i.qty), 0);
  const payAmount = Number(payment) || 0;
  const change    = payAmount - subtotal;

  // ─── SUBMIT TRANSAKSI ───────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (cart.length === 0) { setError('Keranjang masih kosong.'); return; }
    if (payAmount < subtotal) { setError('Nominal pembayaran kurang.'); return; }

    setSubmitting(true);
    setError('');

    try {
            //
      // Payload sesuai backend transaction.controller.js:
      // - total_payment  (bukan total_price / payment)
      // - items[].book_id
      // - items[].qty    (bukan quantity)
      //
      const payload = {
        total_payment: payAmount,
        items: cart.map(i => ({
          book_id: i.book_id,
          qty:     i.qty,
        })),
      };

      const res = await api.post('/transactions', payload);

      // PK transaksi backend: transaction_id
      const txData = res.data?.data;
      const txId   = txData?.transaction_id;

      // Redirect ke invoice, bawa data lengkap via router state
      // Cashier selalu gunakan prefix /cashier
      navigate(`/cashier/invoice/${txId}`, {
        state: {
          transaction: txData,
          cart,
          payAmount,
          change,
        },
      });
    } catch (err) {
      // Tampilkan pesan dari backend (misal: stok tidak mencukupi)
      setError(err.response?.data?.message || 'Gagal memproses transaksi.');
      // Refresh stok buku agar data terbaru tampil (mungkin ada perubahan dari sesi lain)
      fetchBooks();
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <FullPageSpinner />;

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-full fade-in">

      {/* ══════════════════════════════════════ */}
      {/* PANEL KIRI: DAFTAR BUKU */}
      {/* ══════════════════════════════════════ */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Kasir / POS</h2>
          <p className="text-sm text-slate-500">Pilih buku untuk ditambahkan ke keranjang</p>
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari buku..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>

        {/* ── GRID BUKU ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[60vh] lg:max-h-full pb-2">
          {filteredBooks.map(book => {
            const isOutOfStock = (book.stock ?? 0) <= 0;
            const inCart       = cart.find(i => i.book_id === book.book_id);
            // Stok sisa setelah dikurangi yang sudah ada di cart
            const cartQty      = inCart?.qty ?? 0;
            const remainStock  = (book.stock ?? 0) - cartQty;
            const isMaxReached = inCart && remainStock <= 0;

            return (
              <div
                key={book.book_id}
                onClick={() => !isOutOfStock && !isMaxReached && addToCart(book)}
                title={
                  isOutOfStock   ? 'Stok habis' :
                  isMaxReached   ? `Maksimal ${book.stock} (stok habis)` :
                  `Tambah ke keranjang`
                }
                className={`
                  relative rounded-xl border p-3 transition-all duration-150 select-none
                  ${isOutOfStock
                    /* Stok 0: disabled total — grayscale, tidak bisa diklik */
                    ? 'bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed grayscale'
                    : isMaxReached
                    /* Qty di cart = stok: tidak bisa tambah lagi */
                    ? 'bg-orange-50/50 border-orange-200 cursor-not-allowed'
                    : inCart
                    /* Ada di keranjang & masih bisa ditambah */
                    ? 'bg-blue-50/50 border-blue-500 ring-1 ring-blue-500 cursor-pointer'
                    /* Normal */
                    : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm cursor-pointer'
                  }
                `}
              >
                {/* ── BADGE STOK HABIS ── */}
                {isOutOfStock && (
                  <div className="absolute top-2 right-2 z-10">
                    <span className="text-xs font-bold bg-red-500 text-white px-2 py-0.5 rounded-full">
                      Habis
                    </span>
                  </div>
                )}

                {/* ── BADGE MAKS (stok terpakai semua) ── */}
                {!isOutOfStock && isMaxReached && (
                  <div className="absolute top-2 right-2 z-10">
                    <span className="text-xs font-bold bg-orange-400 text-white px-2 py-0.5 rounded-full">
                      Maks
                    </span>
                  </div>
                )}

                {/* Cover buku */}
                <div className="aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden mb-2">
                  {book.cover_image ? (
                    <img
                      src={`${BASE_URL}/${book.cover_image}`}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" />
                      </svg>
                    </div>
                  )}
                </div>

                <p className="text-xs font-semibold text-slate-900 line-clamp-2 leading-tight">
                  {book.title}
                </p>
                <p className="text-xs font-bold text-blue-600 mt-1">{formatCurrency(book.price)}</p>

                {/* Indikator stok — merah jika 0, kuning jika ≤ 3, normal lainnya */}
                <p className={`text-xs mt-0.5 font-medium ${
                  isOutOfStock ? 'text-red-500' :
                  book.stock <= 3 ? 'text-orange-500' :
                  'text-slate-400'
                }`}>
                  Stok: {book.stock ?? 0}
                </p>

                {/* Badge jumlah di keranjang */}
                {inCart && !isOutOfStock && (
                  <div className="mt-1.5 text-center text-xs font-medium text-blue-600 bg-blue-100 rounded-md py-0.5">
                    ✓ {inCart.qty} di keranjang
                  </div>
                )}
              </div>
            );
          })}

          {filteredBooks.length === 0 && (
            <div className="col-span-3 py-12 text-center text-slate-400">
              <p className="text-sm">Buku tidak ditemukan</p>
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════ */}
      {/* PANEL KANAN: KERANJANG & PEMBAYARAN */}
      {/* ══════════════════════════════════════ */}
      <div className="w-full lg:w-96 flex flex-col gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 flex flex-col h-fit">

          {/* Header keranjang */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Keranjang
              {cart.length > 0 && (
                <span className="w-5 h-5 text-xs bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </h3>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-red-500 hover:text-red-700">
                Kosongkan
              </button>
            )}
          </div>

          {/* Item keranjang */}
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-8">Keranjang kosong</p>
            ) : (
              cart.map(item => {
                // Cek apakah tombol + masih bisa ditekan
                const canIncrement = item.qty < (item.stock ?? 99);

                return (
                  <div key={item.book_id} className="flex items-center gap-3 px-5 py-3 pos-cart-item">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                      <p className="text-xs text-slate-400">
                        {formatCurrency(item.price)}
                        {/* Tampilkan sisa stok di samping harga */}
                        <span className="ml-1 text-slate-300">· sisa {(item.stock ?? 0) - item.qty}</span>
                      </p>
                    </div>

                    {/* Qty controls */}
                    <div className="flex items-center gap-1">
                      {/* Tombol kurang */}
                      <button
                        onClick={() => updateQty(item.book_id, item.qty - 1)}
                        className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold transition-colors"
                      >−</button>

                      <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>

                      {/* Tombol tambah — disabled jika qty = stok */}
                      <button
                        onClick={() => canIncrement && updateQty(item.book_id, item.qty + 1)}
                        disabled={!canIncrement}
                        title={!canIncrement ? `Stok maksimal ${item.stock}` : ''}
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-sm font-bold transition-colors
                          ${canIncrement
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                          }`}
                      >+</button>
                    </div>

                    {/* Subtotal item */}
                    <span className="text-sm font-semibold text-slate-900 w-20 text-right">
                      {formatCurrency(item.price * item.qty)}
                    </span>

                    {/* Hapus item */}
                    <button
                      onClick={() => removeFromCart(item.book_id)}
                      className="text-slate-300 hover:text-red-500 transition-colors flex-shrink-0"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Ringkasan harga & pembayaran */}
          <div className="px-5 py-4 border-t border-slate-100 space-y-3">
            {/* Total */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500">Total</span>
              <span className="text-lg font-bold text-slate-900">{formatCurrency(subtotal)}</span>
            </div>

            {/* Input bayar */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nominal Bayar</label>
              <input
                type="number"
                value={payment}
                onChange={e => { setPayment(e.target.value); setError(''); }}
                placeholder="0"
                min={0}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            {/* Kembalian */}
            <div className={`flex justify-between items-center p-3 rounded-xl transition-colors ${
              payment && change >= 0 ? 'bg-green-50' :
              payment && change < 0  ? 'bg-red-50' :
              'bg-slate-50'
            }`}>
              <span className="text-sm text-slate-500">Kembalian</span>
              <span className={`text-base font-bold ${
                payment && change < 0 ? 'text-red-500' : 'text-green-600'
              }`}>
                {payment
                  ? change < 0
                    ? `Kurang ${formatCurrency(Math.abs(change))}`
                    : formatCurrency(change)
                  : '-'
                }
              </span>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-100 text-red-600 text-xs px-3 py-2 rounded-lg">
                <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {/* Tombol Proses Transaksi */}
            <button
              onClick={handleSubmit}
              disabled={submitting || cart.length === 0 || !payment || payAmount < subtotal}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Proses Transaksi
                </>
              )}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
