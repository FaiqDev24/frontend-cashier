# 🔄 **ROUTING MIGRATION - Role-Based URL Prefixes**

## 📋 **Overview**

Aplikasi telah di-refactor dari **flat URL structure** menjadi **nested routes dengan role-based prefix**.

---

## 🔀 **Perubahan URL Structure**

### **SEBELUM (Flat Structure)**
```
/login              → Public
/dashboard          → Admin & Cashier
/books              → Admin only
/categories         → Admin only
/transactions       → Admin & Cashier
/transactions/pos   → Cashier only
/invoice/:id        → Admin & Cashier
```

### **SESUDAH (Nested dengan Prefix Role)**
```
/login                      → Public

# Admin Routes (prefix: /admin)
/admin/dashboard            → Admin only
/admin/books                → Admin only
/admin/categories           → Admin only
/admin/transactions         → Admin only
/admin/invoice/:id          → Admin only

# Cashier Routes (prefix: /cashier)
/cashier/dashboard          → Cashier only
/cashier/pos                → Cashier only
/cashier/transactions       → Cashier only
/cashier/invoice/:id        → Cashier only

# Root redirect
/                           → Redirect to /admin/dashboard (admin)
                            → Redirect to /cashier/dashboard (cashier)
```

---

## 📁 **File yang Diubah**

### 1. **src/routes/AppRoutes.jsx**
- ✅ Refactor dari flat routes ke nested routes
- ✅ Tambah parent loader untuk role validation
- ✅ Root path auto-redirect berdasarkan role
- ✅ 404 page redirect ke role-specific dashboard

**Struktur Baru**:
```javascript
const router = createBrowserRouter([
  // Public
  { path: '/login', element: <Login /> },
  
  // Root redirect
  { path: '/', loader: redirectToRoleDashboard },
  
  // Admin routes (/admin/*)
  {
    path: '/admin',
    element: <DashboardLayout />,
    loader: requireAdmin,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'books', element: <Books /> },
      { path: 'categories', element: <Categories /> },
      { path: 'transactions', element: <Transactions /> },
      { path: 'invoice/:id', element: <Invoice /> },
    ]
  },
  
  // Cashier routes (/cashier/*)
  {
    path: '/cashier',
    element: <DashboardLayout />,
    loader: requireCashier,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'pos', element: <TransactionPOS /> },
      { path: 'transactions', element: <Transactions /> },
      { path: 'invoice/:id', element: <Invoice /> },
    ]
  }
]);
```

### 2. **src/components/layout/Sidebar.jsx**
- ✅ Update menu items dengan prefix role

**Before**:
```javascript
const adminNavItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/books', label: 'Buku' },
  // ...
];
```

**After**:
```javascript
const adminNavItems = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/books', label: 'Buku' },
  // ...
];
```

### 3. **src/pages/Dashboard.jsx**
- ✅ Update quick action button navigation

**Before**:
```javascript
onClick={() => navigate('/books')}
```

**After**:
```javascript
onClick={() => navigate('/admin/books')}
onClick={() => navigate('/cashier/pos')}
```

### 4. **src/pages/Transactions.jsx**
- ✅ Update invoice navigation dengan role prefix

**Before**:
```javascript
navigate(`/invoice/${tx.transaction_id}`)
```

**After**:
```javascript
navigate(`${user?.role === 'admin' ? '/admin' : '/cashier'}/invoice/${tx.transaction_id}`)
```

### 5. **src/pages/TransactionPOS.jsx**
- ✅ Update redirect setelah transaksi sukses

**Before**:
```javascript
navigate(`/invoice/${txId}`)
```

**After**:
```javascript
navigate(`/cashier/invoice/${txId}`)
```

---

## 🔐 **Security Improvements**

### **Parent Loader Guards**
```javascript
function requireAdmin() {
  const user = requireAuth();
  if (user.role !== 'admin') {
    throw redirect('/cashier/dashboard');
  }
  return user;
}

function requireCashier() {
  const user = requireAuth();
  if (user.role !== 'cashier') {
    throw redirect('/admin/dashboard');
  }
  return user;
}
```

**Keuntungan**:
- ✅ Single point of validation (di parent route)
- ✅ Tidak perlu duplicate guard di setiap child route
- ✅ Auto redirect jika role tidak sesuai
- ✅ Consistent URL pattern per role

---

## 🎯 **Benefits**

### **1. URL Clarity**
- ✅ URL langsung menunjukkan role pengguna
- ✅ Easier untuk debugging (lihat URL = tahu role)
- ✅ Better for analytics & logging

### **2. Security**
- ✅ Parent loader guard semua child routes
- ✅ Tidak bisa akses route lain dengan manual edit URL
- ✅ Auto redirect ke dashboard yang sesuai

### **3. Code Organization**
- ✅ Jelas pemisahan admin vs cashier routes
- ✅ Easier untuk maintain & extend
- ✅ Consistent pattern across application

### **4. User Experience**
- ✅ Clear indication of current role context
- ✅ No confusion about accessible features
- ✅ Predictable navigation flow

---

## 🧪 **Testing Checklist**

### **Admin Flow**
- [ ] Login sebagai admin → redirect ke `/admin/dashboard`
- [ ] Akses `/admin/books` → berhasil
- [ ] Akses `/admin/categories` → berhasil
- [ ] Akses `/admin/transactions` → berhasil
- [ ] Klik invoice di transaction → redirect ke `/admin/invoice/:id`
- [ ] Try akses `/cashier/pos` → redirect ke `/admin/dashboard`
- [ ] Logout → redirect ke `/login`

### **Cashier Flow**
- [ ] Login sebagai cashier → redirect ke `/cashier/dashboard`
- [ ] Akses `/cashier/pos` → berhasil
- [ ] Akses `/cashier/transactions` → berhasil
- [ ] Proses transaksi → redirect ke `/cashier/invoice/:id`
- [ ] Try akses `/admin/books` → redirect ke `/cashier/dashboard`
- [ ] Logout → redirect ke `/login`

### **Edge Cases**
- [ ] Direct URL access `/admin/books` tanpa login → redirect ke `/login`
- [ ] Direct URL access `/` tanpa login → redirect ke `/login`
- [ ] Direct URL access `/random-path` → 404 → redirect ke role dashboard
- [ ] Refresh halaman di `/admin/books` → tetap di halaman yang sama
- [ ] Browser back/forward → navigation bekerja normal

---

## 🔄 **Backward Compatibility**

**BREAKING CHANGE**: Old bookmarks/links tidak akan bekerja!

Jika ada external links atau bookmarks yang menggunakan URL lama:

### **Migration Map**:
```
OLD → NEW (Admin)
/dashboard    → /admin/dashboard
/books        → /admin/books
/categories   → /admin/categories
/transactions → /admin/transactions

OLD → NEW (Cashier)
/dashboard        → /cashier/dashboard
/transactions/pos → /cashier/pos
/transactions     → /cashier/transactions
```

### **Redirect Strategy** (Optional):
Jika perlu support old URLs, tambahkan redirect routes:

```javascript
// Legacy redirects
{
  path: '/books',
  loader: () => {
    const user = getUser();
    if (user?.role === 'admin') throw redirect('/admin/books');
    throw redirect('/login');
  }
},
// ... repeat untuk route lainnya
```

---

## 📊 **Impact Analysis**

| Aspect | Before | After | Status |
|--------|--------|-------|--------|
| **Security** | Route-level guards | Parent-level guards | ✅ Improved |
| **URL Clarity** | Generic paths | Role-prefixed paths | ✅ Improved |
| **Code Complexity** | Flat structure | Nested structure | ⚠️ Slightly more complex |
| **Maintenance** | Spread guard logic | Centralized guards | ✅ Easier |
| **User Experience** | Same | Clear role context | ✅ Improved |
| **SEO Impact** | N/A | N/A (SPA) | ➖ Neutral |
| **Old Links** | Working | Broken | ❌ Breaking Change |

---

## 🚀 **Deployment Notes**

1. **Clear localStorage** untuk testing:
   ```javascript
   localStorage.clear();
   ```

2. **Inform users** tentang perubahan URL structure

3. **Update documentation** dan API docs

4. **Monitor analytics** untuk 404 errors dari old URLs

5. **Consider adding redirects** jika banyak external links

---

## 📚 **Additional Resources**

- React Router v7 Nested Routes: https://reactrouter.com/en/main/route/route#nested-routes
- Loader Functions: https://reactrouter.com/en/main/route/loader
- Protected Routes Pattern: https://reactrouter.com/en/main/examples/auth

---

**Migration Date**: 2026-06-08  
**Status**: ✅ **COMPLETED**  
**Next Review**: After user testing
