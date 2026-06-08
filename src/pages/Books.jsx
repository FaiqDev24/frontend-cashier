//
// Books.jsx
// Halaman CRUD Buku dengan upload cover.
//
// Fitur:
// - List buku dengan gambar cover + filter kategori
// - Tambah buku (POST /books) dengan upload cover (multipart/form-data)
// - Edit buku (PUT /books/:id)
// - Hapus buku (DELETE /books/:id)
// - Export Excel (GET /export/books)
//

import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import { FullPageSpinner } from '../components/common/Spinner';
import { formatCurrency } from '../utils/formatters';

const BASE_URL = 'http://localhost:3000';

// ─── FORM MODAL BUKU ──────────────────────────────────────────────────────────
function BookForm({ initialData, categories, onSave, onCancel, loading }) {
  const [form, setForm] = useState({
    title:        initialData?.title        || '',
    author:       initialData?.author       || '',
    publisher:    initialData?.publisher    || '',   // penerbit
    publish_year: initialData?.publish_year || '',   // tahun terbit
    price:        initialData?.price        || '',
    stock:        initialData?.stock        || '',
    category_id:  initialData?.category_id  || '',
    description:  initialData?.description  || '',
  });
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview]     = useState(
    initialData?.cover_image ? `${BASE_URL}/${initialData.cover_image}` : null
  );
  const fileInputRef = useRef();

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.category_id) return;

    // FormData karena ada file upload
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      // Jangan kirim field kosong agar backend tidak mengoverride dengan null
      if (v !== '') formData.append(k, v);
    });
    if (coverFile) formData.append('cover_image', coverFile);

    onSave(formData);
  };

  // Rentang tahun untuk dropdown publish_year
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* ── UPLOAD COVER ── */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Cover Buku</label>
        <div
          className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          {preview ? (
            <div className="relative inline-block">
              <img src={preview} alt="Preview" className="h-32 mx-auto object-contain rounded-lg" />
              <p className="text-xs text-slate-400 mt-2">Klik untuk ganti</p>
            </div>
          ) : (
            <div className="py-4 text-slate-400">
              <svg className="w-8 h-8 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm">Klik untuk pilih gambar cover</p>
              <p className="text-xs mt-1 text-slate-300">JPG, PNG, WebP — maks 2MB</p>
            </div>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      </div>

      <div className="grid grid-cols-2 gap-3">

        {/* Judul Buku — wajib */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Judul Buku <span className="text-red-500">*</span>
          </label>
          <input
            name="title" value={form.title} onChange={handleChange} required
            placeholder="contoh: Laskar Pelangi"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Penulis */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Penulis</label>
          <input
            name="author" value={form.author} onChange={handleChange}
            placeholder="contoh: Andrea Hirata"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Penerbit */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Penerbit</label>
          <input
            name="publisher" value={form.publisher} onChange={handleChange}
            placeholder="contoh: Bentang Pustaka"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Tahun Terbit */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Tahun Terbit</label>
          <select
            name="publish_year" value={form.publish_year} onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          >
            <option value="">-- Pilih Tahun --</option>
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Kategori — wajib */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Kategori <span className="text-red-500">*</span>
          </label>
          <select
            name="category_id" value={form.category_id} onChange={handleChange} required
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          >
            <option value="">-- Pilih --</option>
            {categories.map(cat => (
              <option key={cat.category_id} value={cat.category_id}>{cat.category_name}</option>
            ))}
          </select>
        </div>

        {/* Harga — wajib */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Harga (Rp) <span className="text-red-500">*</span>
          </label>
          <input
            name="price" type="number" value={form.price} onChange={handleChange} required min="0"
            placeholder="contoh: 85000"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Stok */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Stok</label>
          <input
            name="stock" type="number" value={form.stock} onChange={handleChange} min="0"
            placeholder="contoh: 25"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Deskripsi */}
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Deskripsi</label>
          <textarea
            name="description" value={form.description} onChange={handleChange}
            rows={3} placeholder="Sinopsis atau deskripsi singkat buku..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors resize-none"
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 pt-1">
        <button
          type="button" onClick={onCancel}
          className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors text-sm"
        >
          Batal
        </button>
        <button
          type="submit" disabled={loading}
          className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
        >
          {loading
            ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Menyimpan...</>
            : 'Simpan'
          }
        </button>
      </div>
    </form>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function BooksPage() {
  const [books, setBooks]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [filterCat, setFilterCat]   = useState('');

  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId]     = useState(null);

  // ─── FETCH ──────────────────────────────────────────────────────────────────
  const fetchAll = async () => {
    try {
      const [booksRes, catsRes] = await Promise.all([
        api.get('/books'),
        api.get('/categories'),
      ]);
      setBooks(booksRes.data?.data || booksRes.data || []);
      setCategories(catsRes.data?.data || catsRes.data || []);
    } catch {
      setError('Gagal memuat data buku.');
    } finally {
      setLoading(false);
    }
  };

  /* eslint-disable-next-line react-hooks/set-state-in-effect */
  useEffect(() => { fetchAll(); }, []);

  // ─── FILTER DATA ────────────────────────────────────────────────────────────
  const filteredBooks = books.filter(book => {
    const matchSearch = book.title?.toLowerCase().includes(search.toLowerCase()) ||
                        book.author?.toLowerCase().includes(search.toLowerCase());
    const matchCat    = filterCat ? String(book.category_id) === filterCat : true;
    return matchSearch && matchCat;
  });

  // ─── SAVE ────────────────────────────────────────────────────────────────────
  const handleSave = async (formData) => {
    setSaving(true);
    try {
      // Karena ada file upload, gunakan multipart/form-data
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editTarget) {
        // Gunakan book_id sebagai PK (sesuai backend)
        await api.put(`/books/${editTarget.book_id}`, formData, config);
      } else {
        await api.post('/books', formData, config);
      }
      setModalOpen(false);
      setEditTarget(null);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan buku.');
    } finally {
      setSaving(false);
    }
  };

  // ─── DELETE ──────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      await api.delete(`/books/${deleteId}`);
      setDeleteId(null);
      await fetchAll();
    } catch {
      setError('Gagal menghapus buku.');
      setDeleteId(null);
    }
  };

  // ─── EXPORT EXCEL ────────────────────────────────────────────────────────────
  const handleExport = async () => {
    try {
      const res = await api.get('/export/books', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a   = document.createElement('a');
      a.href    = url;
      a.download = 'books.xlsx';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Gagal mengekspor data buku.');
    }
  };

  if (loading) return <FullPageSpinner />;

  return (
    <div className="space-y-5 fade-in">

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Manajemen Buku</h2>
          <p className="text-sm text-slate-500">{books.length} buku terdaftar</p>
        </div>
        <div className="flex gap-2">
          {/* Export Excel */}
          <button onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 border border-slate-200 text-slate-700 text-sm font-medium rounded-xl hover:bg-slate-50 transition-colors">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Excel
          </button>
          {/* Tambah Buku */}
          <button onClick={() => { setEditTarget(null); setModalOpen(true); setError(''); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Buku
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ── FILTER BAR ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari judul atau penulis..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>
        <select
          value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        >
          <option value="">Semua Kategori</option>
          {categories.map(cat => (
            <option key={cat.category_id} value={String(cat.category_id)}>{cat.category_name}</option>
          ))}
        </select>
      </div>

      {/* ── GRID BUKU ── */}
      {filteredBooks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 text-center text-slate-400">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" />
          </svg>
          <p className="font-medium text-slate-500">Buku tidak ditemukan</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredBooks.map(book => {
            // Kategori sudah di-include oleh backend: book.Category.category_name
            const catName = book.Category?.category_name;
            return (
              <div key={book.book_id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden card-hover group">
                {/* Cover Image */}
                <div className="aspect-[3/4] bg-slate-100 overflow-hidden">
                  {book.cover_image ? (
                    <img
                      src={`${BASE_URL}/${book.cover_image}`}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-3">
                  <p className="font-semibold text-slate-900 text-sm line-clamp-2 leading-tight">{book.title}</p>
                  {/* Penulis */}
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {book.author || <span className="text-slate-300">-</span>}
                  </p>
                  {/* Penerbit & Tahun */}
                  {(book.publisher || book.publish_year) && (
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {[book.publisher, book.publish_year].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {catName && <div className="mt-1.5"><Badge color="blue">{catName}</Badge></div>}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-bold text-blue-600">{formatCurrency(book.price)}</span>
                    <span className={`text-xs font-medium ${book.stock === 0 ? 'text-red-500' : book.stock <= 5 ? 'text-orange-500' : 'text-slate-400'}`}>
                      Stok: {book.stock ?? 0}
                    </span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-1.5 mt-3">
                    <button
                      onClick={() => { setEditTarget(book); setModalOpen(true); setError(''); }}
                      className="flex-1 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteId(book.book_id)}
                      className="flex-1 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL FORM ── */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        title={editTarget ? 'Edit Buku' : 'Tambah Buku'}
        size="lg"
      >
        <BookForm
          initialData={editTarget}
          categories={categories}
          onSave={handleSave}
          onCancel={() => { setModalOpen(false); setEditTarget(null); }}
          loading={saving}
        />
      </Modal>

      {/* ── MODAL HAPUS ── */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Buku" size="sm">
        <p className="text-sm text-slate-600 mb-5">
          Apakah Anda yakin ingin menghapus buku ini? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)}
            className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors text-sm">
            Batal
          </button>
          <button onClick={handleDelete}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors text-sm">
            Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}
