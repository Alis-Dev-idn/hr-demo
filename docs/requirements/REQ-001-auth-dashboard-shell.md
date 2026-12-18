# REQ-001: Halaman Login, Forgot Password, dan Dashboard Shell

| Field | Nilai |
|---|---|
| Status | disetujui |
| Tiket induk | PM-001 |
| Prioritas | P1 |
| Jalur | Fitur penuh (PM → Designer → Architect → SE; QC & Security di-handoff pasca-SE) |
| Dibuat / Update | 2026-12-02 / 2026-12-02 |

## Latar Belakang & Tujuan
Aplikasi `hr-frontend` belum memiliki antarmuka pengguna maupun fondasi aplikasi web. Dibutuhkan fondasi aplikasi yang memungkinkan pengguna terautentikasi masuk ke sistem HR melalui halaman Login, mengajukan permintaan reset kata sandi melalui halaman Forgot Password, dan diarahkan ke halaman Dashboard kosongan (shell) sebagai titik awal seluruh modul HR berikutnya.

## Pengguna & Konteks
- **Pengguna**: Karyawan/Admin/SuperAdmin HR yang memiliki akun di `hr-backend`.
- **Perangkat**: Desktop (prioritas utama, ≥1024px) dan mobile/tablet responsif (≥360px).
- **Bahasa**: Mendukung Bahasa Indonesia (default) dan Bahasa Inggris dengan pengalih bahasa (language switcher) yang menggunakan konfigurasi terpusat.

## User Story
- US-1: Sebagai pengguna HR, saya ingin masuk menggunakan `username` dan `password` pada halaman Login agar dapat mengakses area terproteksi aplikasi.
- US-2: Sebagai pengguna yang lupa kata sandi, saya ingin mengakses halaman Forgot Password dan mengirimkan `email` terdaftar agar permintaan reset kata sandi diproses oleh backend.
- US-3: Sebagai pengguna yang sudah login, saya ingin diarahkan ke halaman Dashboard shell yang menampilkan identitas akun saya dari `/users/me` serta menyediakan tombol Logout.
- US-4: Sebagai pengguna, saya ingin dapat mengganti bahasa tampilan antara Indonesia dan Inggris kapan saja melalui tombol pemilih bahasa.

## Acceptance Criteria
| ID | Given | When | Then (terukur) | Prioritas |
|---|---|---|---|---|
| AC-1 | Pengguna membuka `/login` | Pengguna melihat halaman Login | Tampil kartu terpusat (Boxed) dengan logo `logo.png`, palet warna `colors.png`, input `username`, input `password` (dengan toggle tampilkan/sembunyikan), tautan ke `/forgot-password`, tombol submit, dan pemilih bahasa (ID/EN). | Must |
| AC-2 | Pengguna di `/login` | Pengguna submit dengan `username` < 3 karakter atau `password` < 6 karakter (atau kosong) | Submit ke API tidak dikirim; pesan validasi terlokalisasi tampil di bawah field terkait. | Must |
| AC-3 | Pengguna di `/login` | Pengguna submit kredensial valid dan `POST /api/auth/login` mengembalikan `200` | Token/sesi disimpan, `GET /api/users/me` berhasil mengambil profil user, dan pengguna diarahkan ke `/dashboard` (atau `/` terproteksi). | Must |
| AC-4 | Pengguna di `/login` | API mengembalikan `401 UNAUTHORIZED` atau error jaringan/5xx | Pesan error yang jelas & terlokalisasi tampil pada form tanpa reload halaman; tombol submit kembali aktif. | Must |
| AC-5 | Pengguna membuka `/forgot-password` | Pengguna melihat halaman dan submit `email` tidak valid | Submit ke API tidak dikirim; pesan validasi format email tampil di bawah field. | Must |
| AC-6 | Pengguna di `/forgot-password` | Pengguna submit `email` valid dan `POST /api/auth/forgot-password` mengembalikan `200` | Status sukses tampil (menggunakan pesan konfirmasi bahwa instruksi telah diproses) beserta tautan kembali ke `/login`. | Must |
| AC-7 | Pengguna belum terautentikasi | Pengguna mengakses `/dashboard` secara langsung | Pengguna otomatis diarahkan (redirect) ke `/login`. | Must |
| AC-8 | Pengguna sudah terautentikasi | Pengguna membuka `/login` atau `/forgot-password` | Pengguna otomatis diarahkan ke `/dashboard`. | Should |
| AC-9 | Pengguna di `/dashboard` | Halaman selesai dimuat | Tampil shell dashboard (sidebar navigasi minimal, topbar dengan pemilih bahasa, info `username` & `roles` dari `/users/me`, serta area konten kosong/placeholder selamat datang). | Must |
| AC-10 | Pengguna di `/dashboard` | Pengguna menekan tombol Logout | `POST /api/auth/logout` dipanggil, state autentikasi dibersihkan, dan pengguna diarahkan ke `/login`. | Must |
| AC-11 | Pengguna berada di halaman mana pun | Pengguna mengganti bahasa (ID ↔ EN) | Seluruh label, placeholder, pesan validasi, dan teks UI berubah seketika sesuai kamus bahasa terpusat dan preferensi tersimpan di `localStorage`. | Must |

## Scope
- **Termasuk**:
  - Setup project `hr-frontend` (preferensi teknis user: Vite + React + TypeScript, Axios, Zod, Tailwind CSS).
  - Halaman Login (`/login`), Forgot Password (`/forgot-password`), dan Dashboard Shell (`/dashboard`).
  - Route guard (protected route & guest-only route) + refresh token interceptor (`POST /api/auth/refresh`).
  - Konfigurasi terpusat i18n (ID/EN, default ID).
  - Tema warna sesuai `src/assets/img/colors.png` dan logo `src/assets/img/logo.png`.
- **Tidak termasuk**:
  - Halaman Register / Sign Up, Reset Password dengan token email (backend belum menyediakan endpoint konfirmasi token reset), maupun Verifikasi OTP.
  - Modul CRUD Users, Roles, Permissions, atau widget/chart analitik bisnis pada Dashboard.
  - Pengujian E2E browser otomatis (akan ditangani pada sesi QC terpisah bila diminta).

## Kebutuhan Non-Fungsional
- **Keamanan**: Mengutamakan `httpOnly` cookie (`withCredentials: true`) sesuai kontrak `hr-backend`, tanpa menyimpan password atau data sensitif di `localStorage`.
- **Responsivitas**: Dapat digunakan dengan baik pada lebar layar 360px (mobile) hingga 1440px+ (desktop).
- **Kualitas Kode**: Type-safe dengan TypeScript strict & validasi skema Zod untuk form serta respons API.

## Asumsi, Risiko & Dependensi
- **Dependensi**: `hr-backend` berjalan (default `http://localhost:3000` dengan prefix `/api`).
- **Risiko CORS/Cookie**: Karena frontend dan backend berbeda port saat development, diperlukan Vite proxy `/api` agar `httpOnly` cookie bekerja mulus di localhost.

## Pertanyaan Terbuka
- Tidak ada — seluruh klarifikasi awal telah dijawab user di `PM-001`.

## Acceptance (diisi saat penutupan)
| AC | Hasil | Bukti |
|---|---|---|
| AC-1..AC-11 | Menunggu implementasi & verifikasi | - |
