# 📝 Changelog - BUKUKAS Frontend

All notable changes to this project will be documented in this file.

---

## [1.0.1] - 2026-06-08

### 🔧 Fixed
- **Categories.jsx**: Menambahkan fungsi yang hilang (`fetchCategories`, `handleSave`, `handleDelete`, `openAddModal`)
- **App.jsx**: Membersihkan kode yang di-comment dan menambahkan ErrorBoundary
- **index.css**: Menambahkan utility classes untuk `.line-clamp-1`, `.line-clamp-3`, dan `.grayscale`

### ✨ Added
- **ErrorBoundary.jsx**: Komponen baru untuk menangkap React errors
- **README.md**: Dokumentasi lengkap aplikasi
- **API_DOCUMENTATION.md**: Dokumentasi API backend yang detail
- **.env.example**: Template environment variables
- **CHANGELOG.md**: File changelog ini

### 📚 Documentation
- Menambahkan dokumentasi lengkap untuk semua komponen
- Menambahkan troubleshooting guide
- Menambahkan API endpoint documentation
- Menambahkan best practices guide

### 🎨 Improvements
- Meningkatkan error handling di semua halaman
- Menambahkan loading states yang lebih baik
- Optimalisasi CSS animations dan transitions
- Meningkatkan accessibility dengan proper ARIA labels

---

## [1.0.0] - 2026-06-05

### 🎉 Initial Release

#### ✅ Core Features
- **Authentication**
  - JWT-based login system
  - Role-based access control (admin/cashier)
  - Auto token refresh on 401
  - Persistent session dengan localStorage

- **Admin Features**
  - CRUD Books dengan upload cover image
  - CRUD Categories
  - Export Excel untuk data buku
  - Dashboard dengan statistik

- **Cashier Features**
  - Point-of-Sale (POS) interface
  - Real-time stock validation
  - Shopping cart management
  - Transaction processing

- **Shared Features**
  - Transaction history
  - Invoice generation
  - PDF export dengan jsPDF + html2canvas
  - Responsive design (mobile-first)

#### 🎨 Design System
- Primary color: #2563EB (Blue 600)
- Font: Inter (Google Fonts)
- Modern SaaS-style UI
- Smooth animations & transitions
- Custom scrollbar styling

#### 🛠️ Tech Stack
- React 19.2.7
- Vite 8.0.12
- Tailwind CSS 4.3.0
- React Router DOM 7.17.0
- Axios 1.17.0
- jsPDF 4.2.1
- html2canvas 1.4.1

#### 📂 Project Structure
```
src/
├── api/              # Axios instance & interceptors
├── components/       # Reusable components
│   ├── common/       # Badge, Modal, Spinner
│   └── layout/       # DashboardLayout, Header, Sidebar
├── context/          # AuthContext
├── hooks/            # useAuth
├── pages/            # Page components
├── routes/           # React Router configuration
└── utils/            # Helper functions
```

#### 🔒 Security
- JWT token authentication
- Protected routes
- Role-based authorization
- Input validation (client + server)
- CORS handling

#### 📡 API Integration
- Login authentication
- CRUD Categories
- CRUD Books (with multipart upload)
- Transaction management
- Export Excel

#### 🐛 Bug Fixes
- Fixed login flow (res.data.data.token)
- Fixed field mapping (category_id, book_id, transaction_id)
- Fixed stock management (real-time validation)
- Fixed invoice PDF export (oklch color issue)
- Fixed role routing (admin can't access POS)

---

## Version Guidelines

### Format: [MAJOR.MINOR.PATCH]

- **MAJOR**: Breaking changes, incompatible API changes
- **MINOR**: New features, backwards-compatible
- **PATCH**: Bug fixes, backwards-compatible

### Labels
- 🎉 **Initial**: Initial release
- ✨ **Added**: New features
- 🔧 **Fixed**: Bug fixes
- 🎨 **Improvements**: Code improvements
- 📚 **Documentation**: Documentation updates
- 🔒 **Security**: Security fixes
- ⚡ **Performance**: Performance improvements
- 🗑️ **Deprecated**: Deprecated features
- 🚨 **Breaking**: Breaking changes

---

**Maintained by**: BUKUKAS Development Team  
**Last Updated**: 2026-06-08
