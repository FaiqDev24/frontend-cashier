//
// AppRoutes.jsx
// Konfigurasi routing aplikasi dengan ROLE-BASED URL PREFIXES.
//
// Struktur URL:
// - Public: /login
// - Admin: /admin/* (dashboard, books, categories, transactions)
// - Cashier: /cashier/* (dashboard, pos, transactions)
// - Shared: /invoice/:id
//
// Fitur:
// - Nested routes dengan prefix role
// - Parent loader untuk role validation
// - Auto redirect based on role setelah login
//

import { createBrowserRouter, RouterProvider, redirect } from 'react-router-dom';

// Layout
import DashboardLayout from '../components/layout/DashboardLayout';

// Pages
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Books from '../pages/Books';
import Categories from '../pages/Categories';
import Transactions from '../pages/Transactions';
import TransactionPOS from '../pages/TransactionPOS';
import Invoice from '../pages/Invoice';

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────

function getUser() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  if (!token || !userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

// ─── LOADER FUNCTIONS ─────────────────────────────────────────────────────────

// Cek apakah user sudah login
function requireAuth() {
  const user = getUser();
  if (!user) {
    // Jika belum login, redirect ke login
    throw redirect('/login');
  }
  return user;
}

// Cek role admin - hanya admin yang bisa akses
function requireAdmin() {
  const user = requireAuth(); // Pastikan sudah login dulu
  if (user.role !== 'admin') {
    // Jika bukan admin, redirect ke cashier dashboard
    throw redirect('/cashier/dashboard');
  }
  return user;
}

// Cek role cashier - hanya cashier yang bisa akses
function requireCashier() {
  const user = requireAuth(); // Pastikan sudah login dulu
  if (user.role !== 'cashier') {
    // Jika bukan cashier, redirect ke admin dashboard
    throw redirect('/admin/dashboard');
  }
  return user;
}

// Guard untuk login page - jika sudah login redirect ke dashboard
function redirectIfAuthenticated() {
  const user = getUser();
  if (user) {
    // Sudah login, redirect sesuai role
    if (user.role === 'admin') {
      throw redirect('/admin/dashboard');
    } else if (user.role === 'cashier') {
      throw redirect('/cashier/dashboard');
    }
  }
  return null;
}

// ─── ROUTER CONFIGURATION ─────────────────────────────────────────────────────

const router = createBrowserRouter([
  // ══════════════════════════════════════════════════════════════════════════
  // PUBLIC ROUTES
  // ══════════════════════════════════════════════════════════════════════════
  {
    path: '/login',
    element: <Login />,
    loader: redirectIfAuthenticated, // Guard: jika sudah login, redirect ke dashboard
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ROOT - Redirect ke role-specific dashboard
  // ══════════════════════════════════════════════════════════════════════════
  {
    path: '/',
    loader: () => {
      const user = getUser();
      if (!user) throw redirect('/login');
      
      // Redirect based on role
      if (user.role === 'admin') throw redirect('/admin/dashboard');
      if (user.role === 'cashier') throw redirect('/cashier/dashboard');
      
      throw redirect('/login');
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ADMIN ROUTES - /admin/*
  // ══════════════════════════════════════════════════════════════════════════
  {
    path: '/admin',
    element: <DashboardLayout />,
    loader: requireAdmin, // Guard: hanya admin yang bisa akses semua route di bawah /admin
    children: [
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'books',
        element: <Books />,
      },
      {
        path: 'categories',
        element: <Categories />,
      },
      {
        path: 'transactions',
        element: <Transactions />,
      },
      {
        path: 'invoice/:id',
        element: <Invoice />,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // CASHIER ROUTES - /cashier/*
  // ══════════════════════════════════════════════════════════════════════════
  {
    path: '/cashier',
    element: <DashboardLayout />,
    loader: requireCashier, // Guard: hanya cashier yang bisa akses semua route di bawah /cashier
    children: [
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'pos',
        element: <TransactionPOS />,
      },
      {
        path: 'transactions',
        element: <Transactions />,
      },
      {
        path: 'invoice/:id',
        element: <Invoice />,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 404 NOT FOUND
  // ══════════════════════════════════════════════════════════════════════════
  {
    path: '*',
    element: (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-slate-300">404</h1>
          <p className="text-slate-500 mt-2">Halaman tidak ditemukan</p>
          <button
            onClick={() => {
              const user = getUser();
              window.location.href = user?.role === 'admin' ? '/admin/dashboard' : '/cashier/dashboard';
            }}
            className="text-blue-600 hover:underline mt-4 inline-block"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    ),
  },
]);

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
