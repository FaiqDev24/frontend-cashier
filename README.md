# 📚 BUKUKAS - Smart Book Store & Cashier System (Frontend)

> Modern, responsive Point-of-Sale (POS) system untuk toko buku dengan React + Vite + Tailwind CSS v4

![BUKUKAS](https://img.shields.io/badge/BUKUKAS-Smart_POS-2563EB?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss)

---

## ✨ Fitur Utama

### 🔐 **Autentikasi & Otorisasi**
- Login JWT dengan role-based access control
- **Admin**: Full CRUD (Books, Categories) + Export Excel
- **Cashier**: POS Transaction + Transaction History

### 📖 **Manajemen Buku**
- CRUD lengkap dengan upload cover image
- Filter berdasarkan kategori
- Stock management real-time
- Export data ke Excel (.xlsx)

### 🏷️ **Manajemen Kategori**
- CRUD kategori buku
- Relasi otomatis dengan buku

### 💰 **Point-of-Sale (POS)**
- Interface kasir modern & intuitif
- Real-time stock validation
- Shopping cart dengan qty control
- Auto-calculation (subtotal, payment, change)
- Stok 0 → card disabled (tidak bisa diklik)
- Stok terbatas → qty limiter di cart

### 🧾 **Invoice & Reporting**
- Invoice digital dengan branding BUKUKAS
- Export PDF menggunakan jsPDF + html2canvas
- Transaction history lengkap
- Filter by date & cashier

### 🎨 **UI/UX Modern**
- Design system: SaaS-style (terinspirasi Stripe, Vercel)
- Primary color: #2563EB (Blue 600)
- Font: Inter (Google Fonts)
- Fully responsive (mobile-first)
- Smooth animations & transitions
- Error handling dengan ErrorBoundary

---

## 🚀 Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.2.7 | UI Library |
| **Vite** | 8.0.12 | Build tool & dev server |
| **Tailwind CSS** | 4.3.0 | Utility-first CSS framework |
| **React Router DOM** | 7.17.0 | Client-side routing |
| **Axios** | 1.17.0 | HTTP client dengan interceptor |
| **jsPDF** | 4.2.1 | PDF generation |
| **html2canvas** | 1.4.1 | HTML to canvas converter |

---

## 📦 Installation

### Prerequisites
- Node.js >= 18.x
- npm atau yarn
- Backend API sudah running di `http://localhost:3000`

### Steps

1. **Clone repository**
```bash
cd frontend_cashier
```

2. **Install dependencies** (PENTING: package sudah terinstall, jangan install ulang!)
```bash
# Hanya jika ada package baru yang perlu ditambahkan
npm install
```

3. **Konfigurasi API Endpoint**
Edit `src/api/axios.js` jika backend berjalan di port lain:
```javascript
const api = axios.create({
  baseURL: 'http://localhost:3000', // sesuaikan dengan backend URL
  timeout: 10000,
});
```

4. **Jalankan development server**
```bash
npm run dev
```

5. **Build untuk production**
```bash
npm run build
```

6. **Preview production build**
```bash
npm run preview
```

---

## 📂 Struktur Folder

```
frontend_cashier/
├── src/
│   ├── api/
│   │   └── axios.js                 # Axios instance + interceptor
│   ├── assets/                      # Static assets (images, icons)
│   ├── components/
│   │   ├── common/                  # Reusable components
│   │   │   ├── Badge.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── Spinner.jsx
│   │   └── layout/
│   │       ├── DashboardLayout.jsx  # Main layout wrapper
│   │       ├── Header.jsx
│   │       └── Sidebar.jsx
│   ├── context/
│   │   └── AuthContext.jsx          # Global auth state
│   ├── hooks/
│   │   └── useAuth.js               # Custom hook untuk auth
│   ├── pages/                       # Page components
│   │   ├── Books.jsx                # CRUD Buku (admin only)
│   │   ├── Categories.jsx           # CRUD Kategori (admin only)
│   │   ├── Dashboard.jsx            # Dashboard utama
│   │   ├── Invoice.jsx              # Invoice page + PDF export
│   │   ├── Login.jsx                # Login page
│   │   ├── TransactionPOS.jsx       # POS Kasir (cashier only)
│   │   └── Transactions.jsx         # Transaction history
│   ├── routes/
│   │   └── AppRoutes.jsx            # React Router config
│   ├── utils/
│   │   └── formatters.js            # Helper functions (currency, date, dll)
│   ├── App.jsx                      # Root component
│   ├── App.css                      # Custom styles & animations
│   ├── index.css                    # Global styles + Tailwind import
│   └── main.jsx                     # Entry point
├── public/                          # Public assets
├── index.html                       # HTML template
├── package.json
├── vite.config.js
└── README.md
```

---

## 🔑 Role-Based Access

### **Admin**
- ✅ Manajemen Buku (Create, Read, Update, Delete)
- ✅ Upload cover buku
- ✅ Manajemen Kategori (CRUD)
- ✅ Export Excel data buku
- ✅ Lihat riwayat transaksi
- ❌ **Tidak bisa** akses halaman POS

### **Cashier**
- ✅ Point-of-Sale (POS) / Kasir
- ✅ Lihat riwayat transaksi
- ✅ Print/Export invoice PDF
- ❌ **Tidak bisa** CRUD buku/kategori
- ❌ **Tidak bisa** export Excel

---

## 📡 API Integration

### Base URL
```javascript
http://localhost:3000
```

### Endpoints yang digunakan

#### **Authentication**
- `POST /login` — Login dengan email & password

#### **Categories**
- `GET /categories` — List semua kategori
- `POST /categories` — Tambah kategori baru
- `PUT /categories/:id` — Update kategori
- `DELETE /categories/:id` — Hapus kategori

#### **Books**
- `GET /books` — List semua buku (include Category)
- `POST /books` — Tambah buku baru (multipart/form-data untuk upload cover)
- `PUT /books/:id` — Update buku
- `DELETE /books/:id` — Hapus buku
- `GET /export/books` — Export Excel (responseType: 'blob')

#### **Transactions**
- `POST /transactions` — Buat transaksi baru
  ```json
  {
    "total_payment": 100000,
    "items": [
      { "book_id": 1, "qty": 2 },
      { "book_id": 3, "qty": 1 }
    ]
  }
  ```
- `GET /transactions` — List semua transaksi (include User, TransactionDetails)
- `GET /transactions/:id` — Detail transaksi

---

## 🎨 Design System

### Color Palette
```css
Primary:   #2563EB (Blue 600)
Secondary: #FFFFFF (White)
Accent:    #60A5FA (Blue 400)
Success:   #10B981 (Green 600)
Warning:   #F59E0B (Amber 500)
Error:     #EF4444 (Red 500)
Slate:     #64748B (Slate 500)
```

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

### Components
- **Buttons**: Rounded-xl (12px), bold font, smooth transitions
- **Cards**: Rounded-2xl (16px), subtle shadows, hover effects
- **Modals**: Centered overlay, ESC to close, click outside to close
- **Forms**: Inline validation, focus states, disabled states

---

## 🛡️ Security Features

1. **JWT Token Management**
   - Token disimpan di `localStorage`
   - Auto-inject ke setiap request via Axios interceptor
   - Auto-redirect ke login jika token expired (401)

2. **Protected Routes**
   - Cek authentication state sebelum render
   - Role-based route guard (admin/cashier)

3. **Error Boundary**
   - Catch React errors agar app tidak crash total
   - Menampilkan fallback UI yang informatif

4. **Input Validation**
   - Client-side validation sebelum submit
   - Server-side error handling dengan pesan yang jelas

---

## 🐛 Troubleshooting

### 1. **CORS Error saat hit API**
**Solusi**: Pastikan backend sudah menambahkan CORS headers:
```javascript
// Backend app.js
res.header('Access-Control-Allow-Origin', '*');
res.header('Access-Control-Allow-Headers', 'Authorization, Content-Type');
res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
```

### 2. **Login gagal - Token tidak tersimpan**
**Solusi**: Cek struktur response backend. Pastikan:
```javascript
// Backend response structure
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGc...",
    "user": { ... }
  }
}
```

### 3. **Cover image tidak tampil**
**Solusi**: 
- Pastikan backend melayani file upload di `/uploads` folder
- Cek `BASE_URL` di Books.jsx: `http://localhost:3000`
- Pastikan path field `cover_image` di database tidak null

### 4. **PDF Export gagal - "Unsupported color function oklch"**
**Solusi**: Jangan gunakan Tailwind classes di elemen yang akan di-capture. Gunakan inline styles:
```javascript
// ❌ SALAH
<div className="bg-blue-600">...</div>

// ✅ BENAR
<div style={{ backgroundColor: '#2563EB' }}>...</div>
```

### 5. **Stok buku tidak update setelah transaksi**
**Solusi**: Refresh data buku setelah transaksi berhasil:
```javascript
await fetchBooks(); // re-fetch dari backend
```

---

## 📚 Best Practices

### 1. **Component Structure**
- Pisahkan logic & presentation (Smart vs Dumb components)
- Gunakan custom hooks untuk reusable logic
- Keep components small & focused (Single Responsibility)

### 2. **State Management**
- Local state untuk UI state (modal open/close, form input)
- Context untuk global state (user auth)
- Fetch data on-demand, bukan di global state

### 3. **Performance**
- Lazy load routes (React.lazy + Suspense)
- Memoize expensive computations (useMemo, useCallback)
- Virtualize long lists (react-window)

### 4. **Error Handling**
- Always wrap async calls dengan try-catch
- Tampilkan error message yang user-friendly
- Log error ke console untuk debugging

---

## 🔄 Changelog

### v1.0.0 (2026-06-08)
- ✅ Initial release
- ✅ JWT Authentication
- ✅ CRUD Books with upload
- ✅ CRUD Categories
- ✅ POS Transaction
- ✅ Invoice PDF Export
- ✅ Transaction History
- ✅ Role-based access control
- ✅ Error Boundary protection

---

## 👨‍💻 Development

### Code Style
- ESLint configured untuk React 19
- Prefer arrow functions
- Use single-line comments (`//`) only
- Destructure props dan state

### Git Workflow
```bash
# Feature branch
git checkout -b feature/nama-fitur

# Commit dengan pesan yang jelas
git commit -m "feat: tambah fitur export PDF"

# Push dan buat PR
git push origin feature/nama-fitur
```

---

## 📄 License

Proprietary - All rights reserved

---

## 🤝 Support

Jika ada pertanyaan atau issue:
1. Cek dokumentasi di README
2. Lihat troubleshooting section
3. Contact: support@bukukas.com

---

**Built with ❤️ using React + Vite + Tailwind CSS**
