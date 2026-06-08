//
// DashboardLayout.jsx
// Layout wrapper untuk semua halaman yang membutuhkan sidebar + header.
//
// Struktur:
// ┌─────────────────────────────────────┐
// │  Sidebar  │  Header                 │
// │           ├─────────────────────────┤
// │           │  <Outlet /> (konten)    │
// └─────────────────────────────────────┘
//
// - Sidebar: fixed di kiri (collapsible di mobile)
// - Header: sticky di atas konten
// - Outlet: tempat render halaman aktif dari React Router
//

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
  // State untuk toggle sidebar di mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* ── SIDEBAR ── */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header dengan tombol hamburger */}
        <Header onMenuToggle={() => setSidebarOpen(prev => !prev)} />

        {/* Konten halaman — scrollable */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {/* Outlet merender komponen halaman yang aktif */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
