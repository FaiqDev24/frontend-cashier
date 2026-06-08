//
// AppRoutes.jsx
// Routing seluruh aplikasi — tersedia dua implementasi:
//
// [AKTIF]    createBrowserRouter  → cara modern React Router v6.4+
// [NONAKTIF] <Routes> + <Route>   → cara lama (JSX-based routing)
//
// ─────────────────────────────────────────────────────────────────
// PERBEDAAN createBrowserRouter vs BrowserRouter + <Routes>
// ─────────────────────────────────────────────────────────────────
//
// 1. CARA DEFINISI ROUTE
// Lama  : ditulis sebagai JSX — <Route path="..." element={...} />
// Baru  : ditulis sebagai objek JavaScript — { path, element, children }
//
// 2. DATA LOADING (Fitur utama yang membedakan)
// Lama  : tidak ada — data difetch di dalam komponen (useEffect)
// Baru  : mendukung loader/action per route — data difetch SEBELUM
// komponen dirender, mirip Next.js getServerSideProps
//
// 3. ERROR HANDLING
// Lama  : harus buat komponen error sendiri secara manual
// Baru  : mendukung errorElement per route — error otomatis ditangkap
//
// 4. POSISI PROVIDER
// Lama  : <BrowserRouter> membungkus seluruh aplikasi di App.jsx
// Baru  : <RouterProvider router={router} /> langsung di App.jsx,
// tidak butuh <BrowserRouter> lagi
//
// 5. FUTURE COMPATIBILITY
// Lama  : tidak akan dapat fitur baru React Router (v7+)
// Baru  : basis untuk Remix dan React Router v7 framework mode
//
// 6. TESTING
// Lama  : lebih mudah dites dengan <MemoryRouter>
// Baru  : butuh createMemoryRouter untuk testing
// ─────────────────────────────────────────────────────────────────
//

// ══════════════════════════════════════════════════════════════════
// IMPLEMENTASI BARU — createBrowserRouter (AKTIF)
// ══════════════════════════════════════════════════════════════════
import {
  createBrowserRouter,  // fungsi pembuat router — menerima array of route objects
  RouterProvider,       // komponen yang "menjalankan" router — pengganti <BrowserRouter>
  Navigate,
  Outlet,
} from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import DashboardLayout    from '../components/layout/DashboardLayout';
import LoginPage          from '../pages/Login';
import DashboardPage      from '../pages/Dashboard';
import CategoriesPage     from '../pages/Categories';
import BooksPage          from '../pages/Books';
import TransactionsPage   from '../pages/Transactions';
import TransactionPOSPage from '../pages/TransactionPOS';
import InvoicePage        from '../pages/Invoice';

// ─── ROUTE GUARD COMPONENTS ────────────────────────────────────────────────────
// Sama seperti sebelumnya — komponen wrapper untuk proteksi akses.
// Dengan createBrowserRouter ini bisa juga dilakukan via loader(),
// tapi wrapper component lebih sederhana untuk project ini.

/** Hanya bisa diakses jika belum login */
function PublicRoute() {
  const { isAuthenticated } = useAuth();
  // Outlet merender child route — pengganti {children} pada createBrowserRouter
  return !isAuthenticated ? <Outlet /> : <Navigate to="/dashboard" replace />;
}

/** Wajib login — semua role */
function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

//
// RoleRoute — wajib login + role harus sesuai.
// allowedRoles diambil dari props yang diteruskan via wrapper element.
//
function RoleRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  if (!roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

// ─── ROUTER DEFINITION ────────────────────────────────────────────────────────
//
// createBrowserRouter menerima ARRAY OF ROUTE OBJECTS (bukan JSX).
//
// Setiap objek route bisa punya:
// - path     : URL pattern
// - element  : komponen yang dirender
// - children : nested routes (array of route objects lagi)
// - loader   : fungsi async untuk fetch data sebelum render (opsional)
// - action   : fungsi untuk handle form submission (opsional)
// - errorElement : komponen yang tampil jika error (opsional)
// - index    : true = route default jika tidak ada path yang cocok
//
const router = createBrowserRouter([

  // ── PUBLIC: /login ──────────────────────────────────────────────
  {
    element: <PublicRoute />,           // wrapper guard
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },

  // ── ROOT REDIRECT ───────────────────────────────────────────────
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },

  // ── PROTECTED: semua halaman dalam DashboardLayout ──────────────
  {
    element: <ProtectedRoute />,        // wrapper guard: cek login
    children: [
      {
        element: <DashboardLayout />,   // layout: sidebar + header
        children: [

          // Semua role boleh akses
          { path: '/dashboard',    element: <DashboardPage /> },
          { path: '/transactions', element: <TransactionsPage /> },
          { path: '/invoice/:id',  element: <InvoicePage /> },

          // Admin only
          {
            element: <RoleRoute allowedRoles="admin" />,
            children: [
              { path: '/categories', element: <CategoriesPage /> },
              { path: '/books',      element: <BooksPage /> },
            ],
          },

          // Cashier only
          {
            element: <RoleRoute allowedRoles="cashier" />,
            children: [
              { path: '/transactions/pos', element: <TransactionPOSPage /> },
            ],
          },
        ],
      },
    ],
  },

  // ── FALLBACK: 404 redirect ke dashboard ─────────────────────────
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);

//
// RouterProvider adalah pengganti <BrowserRouter>.
// Ia menerima objek router yang sudah dibuat di atas
// dan mengelola seluruh navigasi aplikasi.
//
// Di App.jsx tidak perlu <BrowserRouter> lagi —
// cukup render <RouterProvider router={router} />
//
export default function AppRoutes() {
  return <RouterProvider router={router} />;
}


// ══════════════════════════════════════════════════════════════════
// IMPLEMENTASI LAMA — BrowserRouter + <Routes> (NONAKTIF / REFERENSI)
// ══════════════════════════════════════════════════════════════════
//
// import { Routes, Route, Navigate } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import DashboardLayout from '../components/layout/DashboardLayout';
//
// import LoginPage          from '../pages/Login';
// import DashboardPage      from '../pages/Dashboard';
// import CategoriesPage     from '../pages/Categories';
// import BooksPage          from '../pages/Books';
// import TransactionsPage   from '../pages/Transactions';
// import TransactionPOSPage from '../pages/TransactionPOS';
// import InvoicePage        from '../pages/Invoice';
//
// function PublicRoute({ children }) {
// const { isAuthenticated } = useAuth();
// return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
// }
//
// function ProtectedRoute({ children }) {
// const { isAuthenticated } = useAuth();
// return isAuthenticated ? children : <Navigate to="/login" replace />;
// }
//
// function RoleRoute({ children, allowedRoles }) {
// const { isAuthenticated, user } = useAuth();
// if (!isAuthenticated) return <Navigate to="/login" replace />;
// const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
// if (!roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
// return children;
// }
//
// export default function AppRoutes() {
// return (
// <Routes>
// <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
// <Route path="/" element={<Navigate to="/dashboard" replace />} />
//
// <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
// <Route path="dashboard"    element={<DashboardPage />} />
// <Route path="transactions" element={<TransactionsPage />} />
// <Route path="invoice/:id"  element={<InvoicePage />} />
//
// <Route path="categories" element={<RoleRoute allowedRoles="admin"><CategoriesPage /></RoleRoute>} />
// <Route path="books"      element={<RoleRoute allowedRoles="admin"><BooksPage /></RoleRoute>} />
// <Route path="transactions/pos" element={<RoleRoute allowedRoles="cashier"><TransactionPOSPage /></RoleRoute>} />
// </Route>
//
// <Route path="*" element={<Navigate to="/dashboard" replace />} />
// </Routes>
// );
// }
//
