# Source of Truth — Front-End Aplikasi Keuangan Harian

## 1. PRD — Product Requirements Document

### Nama Produk

**Cashflow Harian**

### Tujuan Produk

Membangun tampilan front-end aplikasi keuangan harian untuk membantu pengguna mencatat pemasukan, pengeluaran, saldo, kategori transaksi, metode pembayaran, serta melihat ringkasan cashflow secara cepat dan mudah.

### Scope Tahap Pertama

Tahap pertama hanya membangun **front-end statis/dinamis ringan** menggunakan:

* HTML responsive
* TailwindCSS Play CDN
* JavaScript native
* Menu dinamis dipanggil dari `index.html`
* Belum menggunakan backend
* Belum menggunakan database
* Data dummy/local boleh digunakan untuk simulasi UI

### Target Pengguna

* Pemilik usaha kecil
* Freelancer
* UMKM
* Pengguna pribadi yang ingin mencatat cashflow harian

### Fitur Utama

#### 1. Dashboard

Menampilkan:

* Total saldo
* Total pemasukan hari ini
* Total pengeluaran hari ini
* Laba/rugi harian
* Grafik ringkas cashflow
* Transaksi terbaru

#### 2. Transaksi

Menampilkan daftar transaksi dengan:

* Tanggal
* Kategori
* Tipe transaksi: pemasukan/pengeluaran
* Metode pembayaran
* Nominal
* Catatan
* Aksi edit/hapus secara visual

#### 3. Tambah Transaksi

Form input:

* Tipe transaksi
* Kategori
* Nominal
* Tanggal
* Metode pembayaran
* Catatan

#### 4. Kategori

Halaman pengelolaan kategori:

* Daftar kategori pemasukan
* Daftar kategori pengeluaran
* Tombol tambah kategori
* Status kategori default/custom

#### 5. Metode Pembayaran

Menampilkan metode pembayaran:

* Cash
* Transfer Bank
* QRIS
* E-Wallet
* Kartu Debit/Kredit

#### 6. Laporan

Menampilkan:

* Ringkasan pemasukan
* Ringkasan pengeluaran
* Filter tanggal
* Grafik visual sederhana
* Tabel laporan transaksi

#### 7. Pengaturan Bisnis

Form pengaturan:

* Nama bisnis
* Mata uang
* Format tanggal
* Target saldo bulanan

---

## 2. Struktur File

```txt
cashflow-harian/
│
├── index.html
├── README.md
│
├── assets/
│   ├── css/
│   │   └── custom.css
│   ├── js/
│   │   ├── app.js
│   │   ├── menu.js
│   │   └── data.js
│   └── img/
│
├── pages/
│   ├── dashboard.html
│   ├── transactions.html
│   ├── add-transaction.html
│   ├── categories.html
│   ├── payment-methods.html
│   ├── reports.html
│   └── settings.html
│
└── components/
    ├── sidebar.html
    ├── topbar.html
    └── mobile-nav.html
```

---

## 3. Implementation Plan

### Phase 1 — Setup Struktur Project

Codex harus membuat struktur folder dan file dasar:

* `index.html`
* folder `pages`
* folder `components`
* folder `assets/css`
* folder `assets/js`

Gunakan TailwindCSS Play CDN:

```html
<script src="https://cdn.tailwindcss.com"></script>
```

Tambahkan konfigurasi warna custom di dalam `index.html`.

---

### Phase 2 — Layout Utama

Bangun layout aplikasi dengan:

* Sidebar desktop
* Topbar
* Mobile bottom navigation
* Area konten utama
* Responsive layout untuk mobile, tablet, dan desktop

`index.html` harus menjadi shell utama aplikasi.

Menu tidak ditulis berulang di setiap halaman. Menu harus dipanggil secara dinamis melalui JavaScript dari `menu.js`.

---

### Phase 3 — Dynamic Page Loading

Codex harus membuat sistem sederhana untuk memanggil halaman dari folder `pages`.

Contoh behavior:

* Klik menu Dashboard → load `pages/dashboard.html`
* Klik menu Transaksi → load `pages/transactions.html`
* Klik menu Laporan → load `pages/reports.html`

Gunakan JavaScript native `fetch()`.

Konten halaman dimuat ke elemen:

```html
<main id="app-content"></main>
```

---

### Phase 4 — Dashboard UI

Buat halaman dashboard dengan komponen:

* Welcome card
* Summary cards
* Chart placeholder
* Recent transactions
* Quick action button
* Empty state bila belum ada transaksi

Gunakan data dummy dari `assets/js/data.js`.

---

### Phase 5 — Halaman Transaksi

Buat halaman transaksi dengan:

* Header halaman
* Tombol tambah transaksi
* Filter tipe transaksi
* Search input
* Tabel transaksi desktop
* Card transaksi mobile

---

### Phase 6 — Form Tambah Transaksi

Buat form responsif dengan field:

* Tipe transaksi
* Nominal
* Kategori
* Metode pembayaran
* Tanggal
* Catatan

Form tidak wajib tersimpan ke backend. Untuk tahap ini cukup validasi UI dan simulasi submit.

---

### Phase 7 — Kategori dan Metode Pembayaran

Buat tampilan manajemen data master:

* Card kategori
* Badge income/expense
* Action button edit/delete
* Empty state
* Modal tambah/edit secara visual

---

### Phase 8 — Laporan

Buat halaman laporan dengan:

* Filter tanggal
* Summary cards
* Chart placeholder
* Tabel laporan
* Export button visual

---

### Phase 9 — Settings

Buat halaman pengaturan bisnis dengan form:

* Nama bisnis
* Mata uang
* Format tanggal
* Target saldo
* Tombol simpan

---

### Phase 10 — Final Polish

Pastikan:

* Semua halaman responsive
* Tidak ada broken menu
* Tidak ada error console
* UI konsisten
* Semua komponen menggunakan TailwindCSS
* Tidak memakai framework tambahan
* Tidak memakai backend

---

## 4. UI Guidelines

### Design Style

Gunakan gaya **Modern Finance SaaS 2026**:

* Clean
* Rounded
* Soft shadow
* Banyak whitespace
* Mobile-first
* Premium dashboard look
* Tidak terlalu ramai
* Fokus pada keterbacaan data keuangan

### Warna Utama

```txt
Primary      : Emerald / Green finance
Secondary    : Slate / Neutral
Accent       : Sky Blue
Income       : Emerald
Expense      : Rose
Warning      : Amber
Background   : Slate-50
Card         : White
Text Primary : Slate-900
Text Muted   : Slate-500
```

### Tailwind Style Recommendation

Gunakan class seperti:

```html
bg-slate-50
bg-white
text-slate-900
text-slate-500
rounded-2xl
shadow-sm
border border-slate-200
p-4 md:p-6
```

### Komponen Card

Setiap card utama harus menggunakan:

```html
<div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
```

### Button Primary

```html
<button class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
```

### Button Secondary

```html
<button class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
```

### Badge Income

```html
<span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
```

### Badge Expense

```html
<span class="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
```

### Responsive Rules

* Mobile: gunakan card layout
* Desktop: gunakan table layout
* Sidebar hanya muncul di desktop
* Bottom navigation muncul di mobile
* Gunakan `grid`, `flex`, dan breakpoint Tailwind seperti `md:` dan `lg:`

### Typography

* Font default: Inter atau system font
* Heading besar: `text-2xl md:text-3xl font-bold`
* Heading section: `text-lg font-semibold`
* Body: `text-sm text-slate-600`

---

## 5. Aturan Eksekusi untuk Codex

Codex harus mengikuti aturan berikut:

1. Bangun front-end terlebih dahulu.
2. Jangan membuat backend.
3. Jangan membuat database.
4. Jangan menggunakan React, Vue, Next.js, Laravel, Bootstrap, atau framework lain.
5. Gunakan HTML, TailwindCSS Play CDN, dan JavaScript native.
6. `index.html` menjadi shell utama aplikasi.
7. Menu harus dinamis dari JavaScript.
8. Halaman dipanggil dari folder `pages` menggunakan `fetch()`.
9. Gunakan data dummy dari `assets/js/data.js`.
10. Pastikan tampilan responsive dan modern.
11. Semua halaman harus konsisten secara visual.
12. Jangan menghapus struktur file yang sudah ditentukan.
13. Jangan menambahkan dependency yang tidak diminta.
14. Semua kode harus mudah dikembangkan ke backend di tahap berikutnya.

---

## 6. Prompt Eksekusi untuk Codex

Gunakan prompt berikut di Codex:

```txt
Baca dan ikuti seluruh dokumen source of truth berikut sebagai acuan utama:

- docs/PRD.md
- docs/implementation-plan.md
- docs/ui-guidelines.md

Tugas kamu adalah membangun front-end aplikasi Cashflow Harian terlebih dahulu menggunakan HTML responsive, TailwindCSS Play CDN, dan JavaScript native.

Ikuti struktur file yang sudah ditentukan. index.html harus menjadi shell utama aplikasi. Sidebar, topbar, mobile navigation, dan menu harus dinamis. Halaman harus dipanggil dari folder pages menggunakan fetch() ke dalam elemen #app-content.

Jangan membuat backend, database, React, Vue, Next.js, Laravel, Bootstrap, atau dependency lain.

Bangun semua halaman utama:
- Dashboard
- Transaksi
- Tambah Transaksi
- Kategori
- Metode Pembayaran
- Laporan
- Pengaturan

Gunakan data dummy dari assets/js/data.js. Pastikan UI responsive, modern, clean, dan mengikuti style Modern Finance SaaS 2026.
```
