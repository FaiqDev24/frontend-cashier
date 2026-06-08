//
// formatters.js
// Kumpulan fungsi utilitas untuk formatting data.
//

//
// Format angka ke format mata uang Rupiah.
// @param {number} amount - nominal angka
// @returns {string} contoh: "Rp 125.000"
//
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

//
// Format tanggal ISO ke format Indonesia.
// @param {string} dateString - ISO date string
// @returns {string} contoh: "05 Juni 2026"
//
export function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

//
// Format tanggal + waktu.
// @param {string} dateString
// @returns {string} contoh: "05 Juni 2026, 14:30"
//
export function formatDateTime(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

//
// Generate nomor invoice dari ID transaksi dan tanggal.
// @param {number|string} id - ID transaksi
// @param {string} dateString - tanggal transaksi
// @returns {string} contoh: "INV-20260605-001"
//
export function generateInvoiceNumber(id, dateString) {
  const date = dateString ? new Date(dateString) : new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const num = String(id).padStart(3, '0');
  return `INV-${y}${m}${d}-${num}`;
}

//
// Truncate teks panjang dengan ellipsis.
// @param {string} text
// @param {number} maxLength
// @returns {string}
//
export function truncateText(text, maxLength = 50) {
  if (!text) return '';
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
}
