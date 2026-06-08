//
// Invoice.jsx
// Halaman Invoice / Struk Digital.
//
// Fix yang dilakukan:
// 1. jsPDF v4 — gunakan named import { jsPDF } bukan default export
// 2. invoiceNumber dihitung di atas handleExportPDF agar tidak ReferenceError
// 3. Field backend dikoreksi: transaction_id, User.name, total_payment, change_money
//

import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import { FullPageSpinner } from '../components/common/Spinner';
import { formatCurrency, formatDateTime, generateInvoiceNumber } from '../utils/formatters';

// ─── HELPER: Bangun HTML invoice dengan inline styles (bebas oklch) ──────────
//
// Menghasilkan HTML string invoice yang HANYA menggunakan inline styles.
// Tujuan: html2canvas tidak menyentuh Tailwind CSS / oklch sama sekali.
//
// @param {object} params
//
function buildInvoiceHTML({ invoiceNumber, cashierName, createdAt, items, totalPrice, payAmount, change }) {
  // Format tanggal secara manual
  const tgl = createdAt
    ? new Date(createdAt).toLocaleString('id-ID', {
        day: '2-digit', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : '-';

  // Format rupiah tanpa fungsi formatter agar tidak ada dependency
  const rp = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0);

  // Baris item pembelian
  const itemRows = items.map((item, idx) => {
    const title = item.Book?.title || item.title || `Buku #${idx + 1}`;
    const qty   = item.qty || item.quantity || 1;
    const price = Number(item.price) || Number(item.Book?.price) || 0;
    const sub   = Number(item.subtotal) || price * qty;
    return `
      <tr>
        <td style="padding:6px 4px;font-size:12px;color:#1e293b;vertical-align:top">${title}</td>
        <td style="padding:6px 4px;font-size:12px;color:#64748b;text-align:center;white-space:nowrap">${qty}x</td>
        <td style="padding:6px 4px;font-size:12px;color:#64748b;text-align:right;white-space:nowrap">${rp(price)}</td>
        <td style="padding:6px 4px;font-size:12px;font-weight:600;color:#1e293b;text-align:right;white-space:nowrap">${rp(sub)}</td>
      </tr>`;
  }).join('');

  return `
    <div style="background:#fff;font-family:Arial,Helvetica,sans-serif;width:480px">

      <!-- Header biru -->
      <div style="background:#2563eb;color:#fff;text-align:center;padding:32px 24px">
        <div style="display:inline-block;width:56px;height:56px;background:rgba(255,255,255,0.2);border-radius:16px;line-height:56px;font-size:28px;margin-bottom:12px">📚</div>
        <div style="font-size:24px;font-weight:700;letter-spacing:-0.5px">BUKUKAS</div>
        <div style="font-size:13px;color:rgba(255,255,255,0.75);margin-top:4px">Smart Book Store &amp; Cashier System</div>
      </div>

      <!-- Meta info -->
      <div style="padding:20px 28px;background:#f8fafc;border-bottom:1px solid #e2e8f0">
        <table style="width:100%;border-collapse:collapse">
          <tr>
            <td style="padding-bottom:10px;vertical-align:top">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;margin-bottom:3px">No. Invoice</div>
              <div style="font-size:12px;font-weight:700;font-family:monospace;color:#1e293b">${invoiceNumber}</div>
            </td>
            <td style="padding-bottom:10px;vertical-align:top;text-align:right">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;margin-bottom:3px">Kasir</div>
              <div style="font-size:13px;font-weight:600;color:#1e293b">${cashierName}</div>
            </td>
          </tr>
          <tr>
            <td colspan="2">
              <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;margin-bottom:3px">Tanggal</div>
              <div style="font-size:13px;color:#475569">${tgl}</div>
            </td>
          </tr>
        </table>
      </div>

      <!-- Daftar pembelian -->
      <div style="padding:20px 28px">
        <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.05em;font-weight:700;margin-bottom:10px">Daftar Pembelian</div>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="border-bottom:1px solid #e2e8f0">
              <th style="padding:4px 4px 8px;font-size:10px;color:#94a3b8;text-align:left;font-weight:600;text-transform:uppercase">Judul</th>
              <th style="padding:4px 4px 8px;font-size:10px;color:#94a3b8;text-align:center;font-weight:600;text-transform:uppercase">Qty</th>
              <th style="padding:4px 4px 8px;font-size:10px;color:#94a3b8;text-align:right;font-weight:600;text-transform:uppercase">Harga</th>
              <th style="padding:4px 4px 8px;font-size:10px;color:#94a3b8;text-align:right;font-weight:600;text-transform:uppercase">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows || '<tr><td colspan="4" style="padding:16px;text-align:center;color:#94a3b8;font-size:13px">Tidak ada item</td></tr>'}
          </tbody>
        </table>
      </div>

      <!-- Ringkasan pembayaran -->
      <div style="padding:16px 28px 20px;background:#f8fafc;border-top:1px solid #e2e8f0">
        <table style="width:100%;border-collapse:collapse">
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#64748b">Total Harga</td>
            <td style="padding:4px 0;font-size:13px;font-weight:600;color:#1e293b;text-align:right">${rp(totalPrice)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#64748b">Total Bayar</td>
            <td style="padding:4px 0;font-size:13px;font-weight:600;color:#1e293b;text-align:right">${rp(payAmount)}</td>
          </tr>
          <tr style="border-top:1px solid #e2e8f0">
            <td style="padding:10px 0 4px;font-size:14px;font-weight:700;color:#1e293b">Kembalian</td>
            <td style="padding:10px 0 4px;font-size:18px;font-weight:700;color:#16a34a;text-align:right">${rp(Math.max(0, change))}</td>
          </tr>
        </table>
      </div>

      <!-- Footer -->
      <div style="padding:24px;text-align:center;border-top:2px dashed #e2e8f0">
        <div style="font-size:13px;color:#64748b">✦ Terima Kasih Telah Berbelanja ✦</div>
        <div style="font-size:18px;font-weight:700;color:#2563eb;margin-top:6px">BUKUKAS</div>
        <div style="font-size:11px;color:#94a3b8;margin-top:2px">Smart Book Store &amp; Cashier System</div>
      </div>

    </div>`;
}

export default function InvoicePage() {
  const { id }     = useParams();
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const invoiceRef = useRef();

  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [exporting, setExporting]     = useState(false);
  const [payAmount, setPayAmount]     = useState(0);
  const [change, setChange]           = useState(0);

  // ─── FETCH TRANSAKSI ─────────────────────────────────────────────────────
  useEffect(() => {
    const fetchTransaction = async () => {
      try {
        if (state?.transaction) {
          // Data langsung dari POS via router state
          setTransaction(state.transaction);
          setPayAmount(state.payAmount || 0);
          setChange(state.change || 0);
        } else {
          // Fetch dari backend berdasarkan ID
          const res = await api.get(`/transactions/${id}`);
          const tx  = res.data?.data || res.data;
          setTransaction(tx);
          // Field backend: total_payment = nominal bayar, change_money = kembalian
          setPayAmount(tx.total_payment || 0);
          setChange(tx.change_money    || 0);
        }
      } catch (err) {
        console.error('Invoice fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransaction();
  }, [id, state]);

  if (loading) return <FullPageSpinner />;

  if (!transaction) return (
    <div className="text-center py-20 text-slate-400">
      <p>Transaksi tidak ditemukan.</p>
      <button
        onClick={() => navigate('/transactions')}
        className="mt-3 text-blue-600 text-sm hover:underline"
      >
        Kembali ke Riwayat
      </button>
    </div>
  );

  // ─── NORMALISASI DATA ─────────────────────────────────────────────────────
  // transaction_id adalah PK backend (bukan id)
  const txId         = transaction.transaction_id;
  const items        = transaction.TransactionDetails || state?.cart || [];
  const totalPrice   = transaction.total_price || 0;
    //
  // Nama kasir: prioritas dari relasi User di transaksi (siapa yang login saat kasir).
  // Fallback ke user yang sedang login sekarang hanya jika data relasi tidak ada.
  // Jangan hardcode 'Administrator' — itu menyebabkan nama selalu salah.
  //
  const cashierName  = transaction.User?.name || user?.name || '-';
  // invoice_code dari backend lebih akurat daripada generate di frontend
  const invoiceNumber = transaction.invoice_code ||
    generateInvoiceNumber(txId, transaction.createdAt);

  // ─── EXPORT PDF ───────────────────────────────────────────────────────────
    //
  // Masalah: html2canvas tidak bisa parse warna oklch() yang dipakai Tailwind CSS v4.
  //
  // Solusi: buat elemen invoice baru dengan INLINE STYLES murni (tanpa Tailwind class),
  // render ke hidden div di luar viewport, capture dengan html2canvas, lalu hapus.
  // Dengan cara ini tidak ada oklch, tidak ada error.
  //
  const handleExportPDF = async () => {
    setExporting(true);

    try {
      const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas'),
      ]);

      // ── Bangun HTML invoice dengan inline style (bebas oklch) ──────────────
      const invoiceHTML = buildInvoiceHTML({
        invoiceNumber,
        cashierName,
        createdAt:  transaction.createdAt,
        items,
        totalPrice,
        payAmount,
        change,
      });

      // ── Mount ke hidden container di luar layar ─────────────────────────────
      const container = document.createElement('div');
      container.style.cssText = [
        'position:fixed',
        'top:-9999px',
        'left:-9999px',
        'width:480px',       // lebar tetap agar layout konsisten
        'background:#fff',
        'font-family:Arial,Helvetica,sans-serif',
        'z-index:-1',
      ].join(';');
      container.innerHTML = invoiceHTML;
      document.body.appendChild(container);

      // ── Capture ─────────────────────────────────────────────────────────────
      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        // Matikan parsing CSS eksternal — hanya pakai inline style
        removeContainer: false,
      });

      // ── Cleanup ─────────────────────────────────────────────────────────────
      document.body.removeChild(container);

      const imgData = canvas.toDataURL('image/png');
      const pdf     = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
      const pdfW    = pdf.internal.pageSize.getWidth();
      const pdfH    = (canvas.height * pdfW) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
      pdf.save(`${invoiceNumber}.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
      alert('Gagal mengekspor PDF: ' + (err?.message || 'Unknown error'));
    } finally {
      setExporting(false);
    }
  };

  // ─── PRINT ────────────────────────────────────────────────────────────────
  const handlePrint = () => window.print();

  return (
    <div className="max-w-lg mx-auto space-y-4 fade-in">

      {/* ── ACTION BUTTONS ── */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kembali
        </button>

        <div className="flex gap-2">
          {/* Print */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 border border-slate-200 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print
          </button>

          {/* Export PDF */}
          <button
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-xl transition-colors"
          >
            {exporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Mengekspor...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════ */}
      {/* INVOICE CARD — area yang di-capture ke PDF */}
      {/* ══════════════════════════════════════════ */}
      <div
        id="invoice-print"
        ref={invoiceRef}
        className="bg-white rounded-2xl border border-slate-200 overflow-hidden invoice-container"
      >
        {/* ── HEADER ── */}
        <div className="bg-blue-600 text-white px-8 py-7 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/20 rounded-2xl mb-3">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">BUKUKAS</h2>
          <p className="text-blue-200 text-sm mt-0.5">Smart Book Store & Cashier System</p>
        </div>

        {/* ── META INFO ── */}
        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50">
          <div className="grid grid-cols-2 gap-y-3 text-sm">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-0.5">No. Invoice</p>
              <p className="font-bold text-slate-900 font-mono text-xs">{invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-0.5">Kasir</p>
              <p className="font-semibold text-slate-900">{cashierName}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-0.5">Tanggal</p>
              <p className="font-medium text-slate-700">
                {formatDateTime(transaction.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* ── DAFTAR PEMBELIAN ── */}
        <div className="px-8 py-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Daftar Pembelian
          </p>

          {/* Header kolom */}
          <div className="grid grid-cols-12 text-xs text-slate-400 uppercase tracking-wide font-semibold pb-2 border-b border-slate-100 mb-2">
            <span className="col-span-5">Judul</span>
            <span className="col-span-2 text-center">Qty</span>
            <span className="col-span-2 text-right">Harga</span>
            <span className="col-span-3 text-right">Subtotal</span>
          </div>

          {/* Baris item */}
          <div className="space-y-2.5">
            {items.length > 0 ? (
              items.map((item, idx) => {
                                //
                // Normalisasi field:
                // - Dari backend (TransactionDetail): item.Book.title, item.qty, item.price, item.subtotal
                // - Dari POS cart state: item.title, item.qty, item.price
                //
                const bookTitle = item.Book?.title || item.title || `Buku #${idx + 1}`;
                const qty       = item.qty || item.quantity || 1;
                const price     = Number(item.price) || Number(item.Book?.price) || 0;
                const sub       = Number(item.subtotal) || price * qty;

                return (
                  <div key={idx} className="grid grid-cols-12 text-sm items-start">
                    <span className="col-span-5 text-slate-800 font-medium leading-tight pr-2 line-clamp-2">
                      {bookTitle}
                    </span>
                    <span className="col-span-2 text-center text-slate-500">{qty}x</span>
                    <span className="col-span-2 text-right text-slate-500">{formatCurrency(price)}</span>
                    <span className="col-span-3 text-right font-semibold text-slate-900">{formatCurrency(sub)}</span>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-slate-400 text-center py-4">Data item tidak tersedia</p>
            )}
          </div>
        </div>

        {/* ── RINGKASAN PEMBAYARAN ── */}
        <div className="px-8 py-5 bg-slate-50/50 border-t border-slate-100 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Total Harga</span>
            <span className="font-semibold text-slate-900">{formatCurrency(totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Total Bayar</span>
            <span className="font-semibold text-slate-900">{formatCurrency(payAmount)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200">
            <span className="font-semibold text-slate-900">Kembalian</span>
            <span className="font-bold text-lg text-green-600">
              {formatCurrency(Math.max(0, change))}
            </span>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <div className="px-8 py-6 text-center border-t border-dashed border-slate-200">
          <p className="text-sm text-slate-500">✦ Terima Kasih Telah Berbelanja ✦</p>
          <p className="font-bold text-blue-600 mt-1 text-lg">BUKUKAS</p>
          <p className="text-xs text-slate-400">Smart Book Store & Cashier System</p>
        </div>
      </div>
    </div>
  );
}
