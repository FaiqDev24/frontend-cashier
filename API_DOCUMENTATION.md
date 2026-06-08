# 📡 BUKUKAS API Documentation

## Base URL
```
http://localhost:3000
```

---

## 🔐 Authentication

### Login
**Endpoint**: `POST /login`

**Request Body**:
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Administrator",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

**Error Response** (401):
```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

**Frontend Usage**:
```javascript
const response = await api.post('/login', { email, password });
const { token, user } = response.data.data;
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
```

---

## 🏷️ Categories

### Get All Categories
**Endpoint**: `GET /categories`

**Headers**:
```
Authorization: Bearer {token}
```

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "category_id": 1,
      "category_name": "Novel",
      "description": "Buku cerita fiksi",
      "createdAt": "2026-06-05T10:30:00.000Z",
      "updatedAt": "2026-06-05T10:30:00.000Z"
    },
    {
      "category_id": 2,
      "category_name": "Pendidikan",
      "description": "Buku pelajaran dan referensi",
      "createdAt": "2026-06-05T10:31:00.000Z",
      "updatedAt": "2026-06-05T10:31:00.000Z"
    }
  ]
}
```

### Get Category by ID
**Endpoint**: `GET /categories/:id`

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "category_id": 1,
    "category_name": "Novel",
    "description": "Buku cerita fiksi",
    "createdAt": "2026-06-05T10:30:00.000Z",
    "updatedAt": "2026-06-05T10:30:00.000Z"
  }
}
```

### Create Category
**Endpoint**: `POST /categories`

**Request Body**:
```json
{
  "category_name": "Komik",
  "description": "Buku bergambar cerita bersambung"
}
```

**Success Response** (201):
```json
{
  "success": true,
  "message": "Kategori berhasil dibuat",
  "data": {
    "category_id": 3,
    "category_name": "Komik",
    "description": "Buku bergambar cerita bersambung"
  }
}
```

### Update Category
**Endpoint**: `PUT /categories/:id`

**Request Body**:
```json
{
  "category_name": "Komik & Manga",
  "description": "Buku bergambar dari Jepang dan luar negeri"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Kategori berhasil diupdate"
}
```

### Delete Category
**Endpoint**: `DELETE /categories/:id`

**Success Response** (200):
```json
{
  "success": true,
  "message": "Kategori berhasil dihapus"
}
```

**Error Response** (400):
```json
{
  "success": false,
  "message": "Kategori masih memiliki buku terkait"
}
```

---

## 📚 Books

### Get All Books
**Endpoint**: `GET /books`

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "book_id": 1,
      "category_id": 1,
      "title": "Laskar Pelangi",
      "author": "Andrea Hirata",
      "publisher": "Bentang Pustaka",
      "publish_year": 2005,
      "price": 85000,
      "stock": 25,
      "description": "Kisah inspiratif dari Belitung",
      "cover_image": "uploads/1780760765609-42449.jpg",
      "createdAt": "2026-06-05T11:00:00.000Z",
      "updatedAt": "2026-06-05T11:00:00.000Z",
      "Category": {
        "category_id": 1,
        "category_name": "Novel"
      }
    }
  ]
}
```

### Get Book by ID
**Endpoint**: `GET /books/:id`

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "book_id": 1,
    "category_id": 1,
    "title": "Laskar Pelangi",
    "author": "Andrea Hirata",
    "publisher": "Bentang Pustaka",
    "publish_year": 2005,
    "price": 85000,
    "stock": 25,
    "description": "Kisah inspiratif dari Belitung",
    "cover_image": "uploads/1780760765609-42449.jpg",
    "Category": {
      "category_id": 1,
      "category_name": "Novel"
    }
  }
}
```

### Create Book (with Upload)
**Endpoint**: `POST /books`

**Content-Type**: `multipart/form-data`

**Form Data**:
```
title: "Bumi Manusia"
author: "Pramoedya Ananta Toer"
publisher: "Hasta Mitra"
publish_year: 1980
price: 95000
stock: 30
category_id: 1
description: "Tetralogi Buru jilid pertama"
cover_image: [File]
```

**Frontend Usage**:
```javascript
const formData = new FormData();
formData.append('title', 'Bumi Manusia');
formData.append('author', 'Pramoedya Ananta Toer');
formData.append('publisher', 'Hasta Mitra');
formData.append('publish_year', 1980);
formData.append('price', 95000);
formData.append('stock', 30);
formData.append('category_id', 1);
formData.append('description', 'Tetralogi Buru jilid pertama');
formData.append('cover_image', fileInput.files[0]);

const response = await api.post('/books', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

**Success Response** (201):
```json
{
  "success": true,
  "message": "Buku berhasil ditambahkan",
  "data": {
    "book_id": 2,
    "title": "Bumi Manusia"
  }
}
```

### Update Book
**Endpoint**: `PUT /books/:id`

**Content-Type**: `multipart/form-data`

**Form Data**: (sama seperti create, semua field optional)

**Success Response** (200):
```json
{
  "success": true,
  "message": "Buku berhasil diupdate"
}
```

### Delete Book
**Endpoint**: `DELETE /books/:id`

**Success Response** (200):
```json
{
  "success": true,
  "message": "Buku berhasil dihapus"
}
```

### Export Books to Excel
**Endpoint**: `GET /export/books`

**Response Type**: `blob` (application/vnd.openxmlformats-officedocument.spreadsheetml.sheet)

**Frontend Usage**:
```javascript
const response = await api.get('/export/books', { 
  responseType: 'blob' 
});

const url = window.URL.createObjectURL(new Blob([response.data]));
const link = document.createElement('a');
link.href = url;
link.download = 'books.xlsx';
link.click();
window.URL.revokeObjectURL(url);
```

---

## 💰 Transactions

### Get All Transactions
**Endpoint**: `GET /transactions`

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "transaction_id": 1,
      "user_id": 2,
      "invoice_code": "INV-20260605-001",
      "total_price": 170000,
      "total_payment": 200000,
      "change_money": 30000,
      "transaction_date": "2026-06-05T14:30:00.000Z",
      "createdAt": "2026-06-05T14:30:00.000Z",
      "User": {
        "user_id": 2,
        "name": "Kasir 1",
        "role": "cashier"
      },
      "TransactionDetails": [
        {
          "transaction_detail_id": 1,
          "book_id": 1,
          "qty": 2,
          "price": 85000,
          "Book": {
            "book_id": 1,
            "title": "Laskar Pelangi",
            "cover_image": "uploads/xxx.jpg"
          }
        }
      ]
    }
  ]
}
```

### Get Transaction by ID
**Endpoint**: `GET /transactions/:id`

**Success Response** (200): (sama seperti GET all, tapi single object)

### Create Transaction
**Endpoint**: `POST /transactions`

**Request Body**:
```json
{
  "total_payment": 200000,
  "items": [
    {
      "book_id": 1,
      "qty": 2
    },
    {
      "book_id": 3,
      "qty": 1
    }
  ]
}
```

**Success Response** (201):
```json
{
  "success": true,
  "message": "Transaksi berhasil",
  "data": {
    "transaction_id": 5,
    "invoice_code": "INV-20260608-005",
    "total_price": 170000,
    "total_payment": 200000,
    "change_money": 30000,
    "User": {
      "name": "Kasir 1"
    },
    "TransactionDetails": [
      {
        "book_id": 1,
        "qty": 2,
        "price": 85000,
        "Book": {
          "title": "Laskar Pelangi"
        }
      }
    ]
  }
}
```

**Error Response** (400):
```json
{
  "success": false,
  "message": "Stok buku 'Laskar Pelangi' tidak mencukupi. Tersisa: 5"
}
```

**Frontend Usage**:
```javascript
const payload = {
  total_payment: 200000,
  items: cart.map(item => ({
    book_id: item.book_id,
    qty: item.qty
  }))
};

const response = await api.post('/transactions', payload);
const transactionId = response.data.data.transaction_id;

// Redirect ke invoice
navigate(`/invoice/${transactionId}`);
```

---

## 📊 Field Mapping (Frontend ↔ Backend)

### User
| Frontend | Backend | Type | Description |
|----------|---------|------|-------------|
| id | user_id | int | Primary Key |
| name | name | string | Nama lengkap |
| email | email | string | Email (unique) |
| role | role | enum | 'admin' atau 'cashier' |

### Category
| Frontend | Backend | Type | Description |
|----------|---------|------|-------------|
| category_id | category_id | int | Primary Key |
| category_name | category_name | string | Nama kategori |
| description | description | text | Deskripsi (nullable) |

### Book
| Frontend | Backend | Type | Description |
|----------|---------|------|-------------|
| book_id | book_id | int | Primary Key |
| category_id | category_id | int | Foreign Key |
| title | title | string | Judul buku |
| author | author | string | Penulis (nullable) |
| publisher | publisher | string | Penerbit (nullable) |
| publish_year | publish_year | int | Tahun terbit (nullable) |
| price | price | bigint | Harga dalam Rupiah |
| stock | stock | int | Jumlah stok |
| description | description | text | Deskripsi (nullable) |
| cover_image | cover_image | string | Path file upload (nullable) |

### Transaction
| Frontend | Backend | Type | Description |
|----------|---------|------|-------------|
| transaction_id | transaction_id | int | Primary Key |
| user_id | user_id | int | Foreign Key (kasir) |
| invoice_code | invoice_code | string | Nomor invoice (unique) |
| total_price | total_price | bigint | Total harga (sum qty × price) |
| total_payment | total_payment | bigint | Nominal yang dibayar |
| change_money | change_money | bigint | Kembalian |
| transaction_date | transaction_date | datetime | Tanggal transaksi |

### TransactionDetail
| Frontend | Backend | Type | Description |
|----------|---------|------|-------------|
| transaction_detail_id | transaction_detail_id | int | Primary Key |
| transaction_id | transaction_id | int | Foreign Key |
| book_id | book_id | int | Foreign Key |
| qty | qty | int | Jumlah beli |
| price | price | bigint | Harga satuan (snapshot) |

---

## 🔒 Authorization Rules

| Endpoint | Admin | Cashier | Public |
|----------|-------|---------|--------|
| POST /login | ✅ | ✅ | ✅ |
| GET /categories | ✅ | ✅ | ❌ |
| POST /categories | ✅ | ❌ | ❌ |
| PUT /categories/:id | ✅ | ❌ | ❌ |
| DELETE /categories/:id | ✅ | ❌ | ❌ |
| GET /books | ✅ | ✅ | ❌ |
| POST /books | ✅ | ❌ | ❌ |
| PUT /books/:id | ✅ | ❌ | ❌ |
| DELETE /books/:id | ✅ | ❌ | ❌ |
| GET /export/books | ✅ | ❌ | ❌ |
| GET /transactions | ✅ | ✅ | ❌ |
| POST /transactions | ✅ | ✅ | ❌ |

---

## 🧪 Testing dengan cURL

### Login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### Get Books (with auth)
```bash
curl -X GET http://localhost:3000/books \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

### Create Transaction
```bash
curl -X POST http://localhost:3000/transactions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "total_payment": 200000,
    "items": [
      {"book_id": 1, "qty": 2}
    ]
  }'
```

---

## ❌ Common Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error: Email wajib diisi"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Token tidak valid atau sudah expired"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Akses ditolak. Hanya admin yang bisa mengakses endpoint ini."
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Buku tidak ditemukan"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Terjadi kesalahan pada server"
}
```

---

**Last Updated**: 2026-06-08
