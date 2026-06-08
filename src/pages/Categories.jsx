//
// Categories.jsx
// Halaman CRUD Kategori Buku.
//
// Fitur:
// - List semua kategori (GET /categories)
// - Tambah kategori baru (POST /categories)
// - Edit kategori (PUT /categories/:id)
// - Hapus kategori (DELETE /categories/:id)
// - Modal form untuk tambah/edit
// - Konfirmasi sebelum hapus
//

import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/common/Modal';
import { FullPageSpinner } from '../components/common/Spinner';
import { formatDate } from '../utils/formatters';

// ─── FORM MODAL UNTUK TAMBAH/EDIT KATEGORI ───────────────────────────────────
function CategoryForm({ initialData, onSave, onCancel, loading }) {
  const [form, setForm] = useState({
    // Backend field: category_name (bukan name)
    category_name: initialData?.category_name || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.category_name.trim()) return;
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Nama Kategori <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.category_name}
          onChange={e => setForm(p => ({ ...p, category_name: e.target.value }))}
          placeholder="contoh: Novel, Fiksi, Pendidikan..."
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-colors"
          required
        />
      </div>
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 px-4 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors text-sm"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
        >
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Menyimpan...</>
          ) : 'Simpan'}
        </button>
      </div>
    </form>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');

  // State modal
  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = mode tambah, object = mode edit

  // State konfirmasi hapus
  const [deleteId, setDeleteId]     = useState(null);

  // ─── FETCH CATEGORIES ───────────────────────────────────────────────────────
  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data?.data || res.data || []);
    } catch {
      setError('Gagal memuat kategori.');
    } finally {
      setLoading(false);
    }
  };

  /* eslint-disable-next-line react-hooks/set-state-in-effect */
  useEffect(() => { fetchCategories(); }, []);

  // ─── SAVE (CREATE / UPDATE) ─────────────────────────────────────────────────
  const handleSave = async (formData) => {
    setSaving(true);
    try {
      if (editTarget) {
        await api.put(`/categories/${editTarget.category_id}`, formData);
      } else {
        await api.post('/categories', formData);
      }
      setModalOpen(false);
      setEditTarget(null);
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan kategori.');
    } finally {
      setSaving(false);
    }
  };

  // ─── DELETE ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      await api.delete(`/categories/${deleteId}`);
      setDeleteId(null);
      await fetchCategories();
    } catch {
      setError('Gagal menghapus kategori.');
      setDeleteId(null);
    }
  };

  // ─── OPEN MODALS ────────────────────────────────────────────────────────────
  const openAddModal = () => {
    setEditTarget(null);
    setModalOpen(true);
    setError('');
  };

  const openEditModal = (cat) => {
    setEditTarget(cat);
    setModalOpen(true);
    setError('');
  };

  if (loading) return <FullPageSpinner />;

  return (
    <div className="space-y-5 fade-in">

      {/* ── HEADER ROW ── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Kategori Buku</h2>
          <p className="text-sm text-slate-500">{categories.length} kategori terdaftar</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Kategori
        </button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* ── TABLE ── */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {categories.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <p className="font-medium text-slate-500">Belum ada kategori</p>
            <p className="text-sm mt-1">Tambahkan kategori pertama Anda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">No</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Nama Kategori</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Deskripsi</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Dibuat</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {categories.map((cat, idx) => (
                  <tr key={cat.category_id} className="table-row-hover">
                    <td className="px-5 py-3.5 text-slate-400 font-medium">{idx + 1}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-slate-900">{cat.category_name}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 hidden md:table-cell max-w-xs">
                      <span className="line-clamp-2">{cat.description || '-'}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 hidden lg:table-cell">
                      {formatDate(cat.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {/* Tombol Edit */}
                        <button
                          onClick={() => openEditModal(cat)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        {/* Tombol Hapus */}
                        <button
                          onClick={() => setDeleteId(cat.category_id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Hapus"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── MODAL TAMBAH / EDIT ── */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        title={editTarget ? 'Edit Kategori' : 'Tambah Kategori'}
      >
        <CategoryForm
          initialData={editTarget}
          onSave={handleSave}
          onCancel={() => { setModalOpen(false); setEditTarget(null); }}
          loading={saving}
        />
      </Modal>

      {/* ── MODAL KONFIRMASI HAPUS ── */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Hapus Kategori"
        size="sm"
      >
        <p className="text-sm text-slate-600 mb-5">
          Apakah Anda yakin ingin menghapus kategori ini? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeleteId(null)}
            className="flex-1 py-2.5 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors text-sm"
          >
            Batal
          </button>
          <button
            onClick={handleDelete}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors text-sm"
          >
            Hapus
          </button>
        </div>
      </Modal>
    </div>
  );
}
