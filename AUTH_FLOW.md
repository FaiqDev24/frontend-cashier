# 🔐 **Authentication & Authorization Flow**

## 📋 **Overview**

Aplikasi menggunakan **JWT (JSON Web Token)** untuk authentication dan **Role-Based Access Control (RBAC)** untuk authorization.

---

## 🔑 **Roles**

| Role | Keterangan | Access Level |
|------|------------|--------------|
| **admin** | Administrator toko | Full access (CRUD Books, Categories, View Transactions, Export Excel) |
| **cashier** | Kasir | Limited access (POS, View Transactions, Print Invoice) |

---

## 🚦 **Authentication Flow**

### **1. Login Process**

```
User Input → POST /login → Backend Validation → JWT Token
    ↓
Save to localStorage (token + user data)
    ↓
Save to AuthContext (React state)
    ↓
Redirect to role-specific dashboard
```

**Code Flow**:
```javascript
// 1. User submit form di Login.jsx
const res = await api.post('/login', { email, password });

// 2. Backend response
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "id": 1,
      "name": "Administrator",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}

// 3. Save to context & localStorage
login(user, token);
// → localStorage.setItem('token', token)
// → localStorage.setItem('user', JSON.stringify(user))
// → Context state updated

// 4. Redirect based on role
if (user.role === 'admin') {
  navigate('/admin/dashboard');
} else if (user.role === 'cashier') {
  navigate('/cashier/dashboard');
}
```

---

### **2. Token Management**

**Storage**: `localStorage`
```javascript
localStorage.setItem('token', 'eyJhbGc...');
localStorage.setItem('user', '{"id":1,"name":"Admin",...}');
```

**Auto-inject to API requests**: Axios Interceptor
```javascript
// File: src/api/axios.js
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**Auto-logout on 401**: Axios Response Interceptor
```javascript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired atau invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

### **3. Protected Routes**

**Semua route (kecuali /login) require authentication**.

**Loader Function Pattern**:
```javascript
// File: src/routes/AppRoutes.jsx

function requireAuth() {
  const user = getUser(); // Ambil dari localStorage
  if (!user) throw redirect('/login'); // Belum login → redirect
  return user;
}

function requireAdmin() {
  const user = requireAuth(); // Cek login dulu
  if (user.role !== 'admin') {
    throw redirect('/cashier/dashboard'); // Bukan admin → redirect
  }
  return user;
}

function requireCashier() {
  const user = requireAuth(); // Cek login dulu
  if (user.role !== 'cashier') {
    throw redirect('/admin/dashboard'); // Bukan cashier → redirect
  }
  return user;
}
```

---

## 🛡️ **Authorization Matrix**

### **URL Access Control**

| URL Path | Public | Admin | Cashier | Notes |
|----------|--------|-------|---------|-------|
| `/login` | ✅ | ❌ Redirect to dashboard | ❌ Redirect to dashboard | Auto-redirect if authenticated |
| `/` | ❌ Redirect to login | ✅ Redirect to `/admin/dashboard` | ✅ Redirect to `/cashier/dashboard` | Root redirect |
| `/admin/dashboard` | ❌ | ✅ | ❌ Redirect to `/cashier/dashboard` | Admin only |
| `/admin/books` | ❌ | ✅ | ❌ | Admin only |
| `/admin/categories` | ❌ | ✅ | ❌ | Admin only |
| `/admin/transactions` | ❌ | ✅ | ❌ | Admin only |
| `/admin/invoice/:id` | ❌ | ✅ | ❌ | Admin only |
| `/cashier/dashboard` | ❌ | ❌ Redirect to `/admin/dashboard` | ✅ | Cashier only |
| `/cashier/pos` | ❌ | ❌ | ✅ | Cashier only |
| `/cashier/transactions` | ❌ | ❌ | ✅ | Cashier only |
| `/cashier/invoice/:id` | ❌ | ❌ | ✅ | Cashier only |

---

## 🔄 **Complete Flow Diagram**

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER ACTIONS                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
                    ┌──────────────────┐
                    │  Access /login   │
                    └──────────────────┘
                              │
                    ┌─────────┴──────────┐
                    ↓                    ↓
          ┌──────────────────┐  ┌──────────────────┐
          │ Already logged in?│  │  Not logged in  │
          └──────────────────┘  └──────────────────┘
                    │                    │
              YES   │                    │ NO
                    ↓                    ↓
        ┌────────────────────┐   ┌─────────────────┐
        │ Redirect to        │   │  Show login form│
        │ role dashboard     │   └─────────────────┘
        └────────────────────┘           │
                                         ↓
                                ┌─────────────────┐
                                │  Submit login   │
                                └─────────────────┘
                                         │
                                         ↓
                            ┌────────────────────────┐
                            │  POST /login (backend) │
                            └────────────────────────┘
                                         │
                        ┌────────────────┴────────────────┐
                        ↓                                 ↓
              ┌──────────────────┐            ┌──────────────────┐
              │   Success (200)  │            │   Error (401)    │
              └──────────────────┘            └──────────────────┘
                        │                                 │
                        ↓                                 ↓
         ┌────────────────────────┐         ┌──────────────────┐
         │ Save token + user data │         │ Show error msg   │
         │ to localStorage        │         │ Stay on /login   │
         └────────────────────────┘         └──────────────────┘
                        │
                        ↓
         ┌────────────────────────┐
         │ Update AuthContext     │
         └────────────────────────┘
                        │
         ┌──────────────┴───────────────┐
         ↓                              ↓
┌──────────────────┐         ┌──────────────────┐
│ Admin?           │         │ Cashier?         │
│ → /admin/dash    │         │ → /cashier/dash  │
└──────────────────┘         └──────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    PROTECTED ROUTE ACCESS                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
                  ┌───────────────────────┐
                  │ User navigates to URL │
                  └───────────────────────┘
                              │
                              ↓
                  ┌───────────────────────┐
                  │ Router loader runs    │
                  └───────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ↓                           ↓
      ┌──────────────────┐        ┌──────────────────┐
      │  Token exists?   │        │  No token        │
      └──────────────────┘        └──────────────────┘
                │                           │
           YES  │                           │ NO
                ↓                           ↓
      ┌──────────────────┐        ┌──────────────────┐
      │  Role matches?   │        │ Redirect /login  │
      └──────────────────┘        └──────────────────┘
                │
      ┌─────────┴─────────┐
      ↓                   ↓
┌──────────┐        ┌──────────┐
│   YES    │        │    NO    │
│ Render   │        │ Redirect │
│ page     │        │ to role  │
│          │        │ dashboard│
└──────────┘        └──────────┘
```

---

## 🧪 **Testing Scenarios**

### **Scenario 1: Unauthenticated User**

```javascript
// Given: Belum login (no token in localStorage)

// When: Access any protected route
window.location.href = '/admin/books';

// Then: Redirect to /login
expect(window.location.pathname).toBe('/login');
```

### **Scenario 2: Admin Login**

```javascript
// Given: Login sebagai admin

// When: Submit login form
await submitLogin('admin@example.com', 'admin123');

// Then: Redirect to /admin/dashboard
expect(window.location.pathname).toBe('/admin/dashboard');

// And: Token saved
expect(localStorage.getItem('token')).toBeTruthy();
expect(JSON.parse(localStorage.getItem('user')).role).toBe('admin');
```

### **Scenario 3: Cashier Access Admin Route**

```javascript
// Given: Login sebagai cashier

// When: Try access /admin/books
window.location.href = '/admin/books';

// Then: Redirect to /cashier/dashboard
expect(window.location.pathname).toBe('/cashier/dashboard');
```

### **Scenario 4: Token Expired**

```javascript
// Given: Sudah login, tapi token expired

// When: Make API request
await api.get('/books');

// Then: Interceptor detect 401 → auto logout → redirect login
expect(localStorage.getItem('token')).toBeNull();
expect(window.location.pathname).toBe('/login');
```

### **Scenario 5: Already Logged In Access Login**

```javascript
// Given: Sudah login sebagai admin

// When: Access /login
window.location.href = '/login';

// Then: Redirect to role dashboard
expect(window.location.pathname).toBe('/admin/dashboard');
```

---

## 🔒 **Security Best Practices**

### **1. Token Storage**
✅ **Current**: `localStorage`  
⚠️ **Consideration**: Vulnerable to XSS attacks  
🔒 **Better**: `httpOnly cookie` (requires backend changes)

### **2. Token Expiration**
✅ JWT expires after 24 hours (set di backend)  
✅ Auto-logout on 401 response  
⚠️ **TODO**: Implement refresh token mechanism

### **3. HTTPS Required**
⚠️ Development: HTTP (localhost)  
🔒 **Production**: MUST use HTTPS to prevent token sniffing

### **4. Password Security**
✅ Never log password  
✅ Backend hashes password (bcrypt)  
✅ Frontend doesn't store password

### **5. Role Verification**
✅ Frontend: Route guards (UX)  
✅ Backend: Middleware checks (Security)  
⚠️ **CRITICAL**: Frontend guards bisa di-bypass → Backend MUST always validate

---

## 📝 **Implementation Checklist**

### **Frontend**
- [x] Login page with form validation
- [x] AuthContext for global state
- [x] localStorage for token persistence
- [x] Axios interceptor for auto token injection
- [x] Axios interceptor for auto logout on 401
- [x] Protected route loaders (requireAuth, requireAdmin, requireCashier)
- [x] Redirect to role-specific dashboard after login
- [x] Guard /login if already authenticated
- [x] Logout functionality

### **Backend**
- [x] POST /login endpoint
- [x] JWT token generation (24h expiry)
- [x] Password hashing with bcrypt
- [x] Auth middleware (verify token)
- [x] Role-based authorization middleware
- [x] Protected routes with middleware

---

## 🚨 **Common Issues & Solutions**

### **Issue 1: Redirect loop**
**Symptom**: Infinite redirect between login and dashboard  
**Cause**: requireAuth() checks broken localStorage  
**Solution**: Clear localStorage dan login ulang
```javascript
localStorage.clear();
window.location.href = '/login';
```

### **Issue 2: 401 on every request**
**Symptom**: API always return 401  
**Cause**: Token not sent or expired  
**Solution**: Check Axios interceptor, verify token in localStorage

### **Issue 3: Role mismatch**
**Symptom**: Admin can't access admin routes  
**Cause**: User role not set correctly in localStorage  
**Solution**: Check backend response, verify user.role field

### **Issue 4: Login success but no redirect**
**Symptom**: Login berhasil tapi tetap di halaman login  
**Cause**: navigate() tidak dipanggil atau role check salah  
**Solution**: Debug handleSubmit(), pastikan navigate() dipanggil

---

## 📚 **Related Files**

| File | Purpose |
|------|---------|
| `src/context/AuthContext.jsx` | Global auth state management |
| `src/hooks/useAuth.js` | Custom hook untuk akses AuthContext |
| `src/api/axios.js` | Axios instance + interceptors |
| `src/routes/AppRoutes.jsx` | Route configuration + loader guards |
| `src/pages/Login.jsx` | Login page component |
| `backend/middlewares/auth.middleware.js` | Backend auth verification |
| `backend/controllers/auth.controller.js` | Login logic |

---

**Last Updated**: 2026-06-08  
**Security Review**: ⚠️ Pending  
**Next Steps**: Implement refresh token mechanism
