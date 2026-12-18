# UI-001: Halaman Login, Forgot Password, dan Dashboard Shell

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | [REQ-001](../requirements/REQ-001-auth-dashboard-shell.md) (AC-1..AC-11) |
| Tiket | [DES-001](../tickets/desain/DES-001-ui-auth-dashboard-shell.md) |
| Update | 2026-12-02 |

## Tujuan & Pengguna
Memberikan pengalaman masuk (autentikasi) yang tenang, terpercaya, dan profesional bagi pengguna HR (Karyawan, Admin, SuperAdmin) di desktop maupun mobile, serta menyediakan fondasi Dashboard Shell yang siap menampung modul HR berikutnya.

## Arah Kreatif
- **Konsep visual**: Kanvas kerja HR bernuansa *organic botanical precision* — kartu autentikasi mengapung di atas latar sage lembut dengan aksen hijau hutan (`#155E3B`) yang tegas dan sentuhan amber hangat (`#D97706`) untuk penekanan sekunder.
- **Mood**: Tenang, tepercaya, presisi, hangat, modern.
- **Referensi**:
  - `src/assets/img/colors.png` → palet warna inti, skala hijau-sage, tipografi `Plus Jakarta Sans` + `Inter`.
  - `src/assets/img/logo.png` → emblem daun & tangan hijau-amber sebagai jangkar identitas.
  - `D:\doc_ibnu\_projects\example\themeforest\sign-in-boxed.html` & `reset-password-boxed.html` → komposisi kartu terpusat (Boxed) dengan topbar ringkas.
  - `D:\doc_ibnu\_projects\example\themeforest\modern-light-menu` → struktur Dashboard Shell (sidebar kiri + topbar + area konten utama).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A. Boxed Floating Card + Sage Canvas** | Kartu terpusat (`max-w-md`, `rounded-2xl`) di atas latar sage gradien halus dengan aksen garis gradien Primary→Tertiary→Secondary di puncak kartu dan topbar minimalis berisi switcher bahasa. | Fokus penuh ke form, cepat dipindai, terasa ringan & berkarakter tanpa distraksi, sesuai pilihan user (Boxed). | Ruang visual lebih ringkas dibanding split-screen. | **Dipilih** — sesuai keputusan user dan lolos uji anti-kaku lewat aksen & surface berlapis. |
| **B. Split-Screen Cover** | Panel kiri 45% branding gelap `#13231B`, panel kanan form. | Ruang storytelling brand luas. | Tidak dipilih user pada klarifikasi awal. | **Ditolak** — user memilih varian Boxed. |

## User Flow
```mermaid
flowchart TD
  Start([Akses Aplikasi]) --> CheckAuth{Sudah Login?}
  CheckAuth -- Ya --> Dash["/dashboard (Dashboard Shell)"]
  CheckAuth -- Tidak --> Login["/login (Boxed Card)"]

  Login -->|"Klik Lupa Password"| Forgot["/forgot-password (Boxed Card)"]
  Forgot -->|"Klik Kembali ke Login"| Login
  Forgot -->|"Submit email invalid"| ForgotErr[Tampil error validasi di field]
  Forgot -->|"Submit email valid -> 200"| ForgotOk[Tampil state sukses + tombol Kembali ke Login]

  Login -->|"Submit input invalid"| LoginVal[Tampil error validasi di field]
  Login -->|"Submit valid -> 401/5xx"| LoginApiErr[Tampil alert error terlokalisasi]
  Login -->|"Submit valid -> 200 + /users/me"| Dash

  Dash -->|"Klik Switch Bahasa (ID/EN)"| Dash
  Dash -->|"Klik Logout -> /auth/logout"| Login
```

## Layout & Wireframe

### 1. Auth Layout (`/login` & `/forgot-password`)
- **Topbar minimal** (`h-16`): Kiri kosong/opsional breadcrumb brand kecil; Kanan: Language Switcher pill (`ID | EN`).
- **Titik fokus**: Kartu terpusat (`max-w-[420px]`, `rounded-2xl`, `bg-white`, shadow berlapis) dengan aksen top-border gradien (`#155E3B` → `#10B981` → `#D97706`).
- **Isi kartu Login**:
  1. Logo (`logo.png`, `h-12 w-auto mx-auto`) + Judul (`Plus Jakarta Sans`, `text-2xl font-bold text-neutral-900`) + Subjudul (`text-sm text-neutral-600`).
  2. Alert Banner (hanya muncul saat error API / sesi berakhir).
  3. Field `Username` (`Input` dengan ikon user).
  4. Field `Password` (`Input` dengan ikon lock + tombol toggle show/hide mata).
  5. Tautan `Lupa password?` rata kanan (`text-sm font-medium text-primary hover:underline`).
  6. Tombol utama `Masuk` (`w-full`, `bg-primary`, `rounded-xl`, `h-11`).
- **Isi kartu Forgot Password**:
  1. Logo + Judul + Subjudul instruksi singkat.
  2. State Form: Field `Email` + tombol utama `Kirim Instruksi Reset` + tautan `Kembali ke halaman masuk`.
  3. State Sukses: Ikon centang emerald (`#10B981`) dalam lingkaran soft-emerald, pesan konfirmasi, dan tombol `Kembali ke Login`.

### 2. Dashboard Shell (`/dashboard`)
- **Sidebar kiri** (`w-64` desktop, drawer overlay di mobile):
  - Header sidebar: `logo.png` + nama aplikasi `HR Portal`.
  - Menu utama (minimal untuk fase kosongan): `Dashboard` (aktif, pill `bg-primary text-white` atau soft-primary).
  - Footer sidebar: versi aplikasi & status koneksi ringkas.
- **Topbar** (`h-16`, `bg-white/90 backdrop-blur border-b`):
  - Kiri: tombol hamburger (mobile) + judul halaman aktif (`Dashboard`).
  - Kanan: Language Switcher (`ID | EN`) + User Pill (`username` + badge `role` utama dalam aksen amber `#D97706` / emerald `#10B981`) + tombol `Keluar` (Logout).
- **Area Konten Utama** (Titik fokus: Welcome Card):
  - Kartu sambutan (`rounded-2xl bg-white border`) menampilkan sapaan personal ke `username`, badge peran (`roles`), dan area placeholder kosong yang bersih ("Ruang kerja modul HR akan hadir di sini").

## Design Token (dari `colors.png`)
| Kategori | Token | Nilai | Penggunaan |
|---|---|---|---|
| Brand Primary | `--color-primary` | `#155E3B` | Tombol utama, active nav, link aksen |
| Brand Primary Hover | `--color-primary-hover` | `#10492E` | Hover tombol utama |
| Brand Secondary | `--color-secondary` | `#D97706` | Badge peran, aksen hangat, indikator perhatian |
| Brand Tertiary | `--color-tertiary` | `#10B981` | Status sukses, fokus ringan, indikator online |
| Neutral Ink | `--color-neutral` | `#13231B` | Heading utama, teks primer |
| Surface Canvas | `--color-surface` | `#EDF4F0` | Latar belakang utama (terinspirasi kartu sage di `colors.png`) |
| Surface Card | `--color-card` | `#FFFFFF` | Kartu form, sidebar, topbar |
| Border Subtle | `--color-border` | `#D6E3DC` | Garis tepi input & kartu |
| Semantic Danger | `--color-danger` | `#DC2626` | Error validasi & alert gagal |
| Font Display | `--font-display` | `'Plus Jakarta Sans', sans-serif` | Heading (`h1`–`h3`), judul kartu |
| Font Body | `--font-sans` | `'Inter', sans-serif` | Body, label form, tombol, tabel |

## Komponen (Atomic Design)
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Button` | atom | Baru | `primary`, `secondary`, `ghost`, `danger-ghost` | `h-11 px-4 rounded-xl` | `Inter text-sm font-semibold` | `bg-primary text-white`, `hover:bg-primary-hover` |
| `Input` | atom | Baru | `default`, `error` | `h-11 px-3.5 rounded-xl border` | `Inter text-sm` | `border-border focus:ring-primary/20 focus:border-primary` |
| `Badge` | atom | Baru | `primary`, `secondary`, `tertiary` | `px-2.5 py-0.5 rounded-full text-xs` | `Inter font-medium` | `bg-secondary/10 text-secondary` |
| `Spinner` | atom | Baru | `sm`, `md` | `w-4 h-4` / `w-5 h-5` | - | `currentColor` |
| `FormField` | molecule | Baru | `default` | `space-y-1.5` | Label `text-sm font-medium text-neutral` | Error `text-xs text-danger` |
| `LanguageSwitcher` | molecule | Baru | `pill` | `p-1 rounded-full bg-white/80 border` | `text-xs font-semibold` | Aktif `bg-primary text-white` |
| `AlertBanner` | molecule | Baru | `error`, `success`, `info` | `p-3.5 rounded-xl flex gap-2.5` | `text-sm` | Semantik danger/tertiary |
| `AuthCard` | organism | Baru | `boxed` | `w-full max-w-[420px] p-6 sm:p-8 rounded-2xl` | Display title `text-2xl` | `bg-card border shadow-lg` |
| `Sidebar` | organism | Baru | `light-modern` | `w-64` desktop / drawer mobile | `text-sm font-medium` | `bg-card border-r` |
| `Topbar` | organism | Baru | `sticky` | `h-16 px-4 sm:px-6` | `text-lg font-semibold` | `bg-card/90 border-b` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Error | Sukses |
|---|---|---|---|---|---|---|---|---|
| `Button` primary | `bg-primary text-white` | `bg-primary-hover` | `ring-2 ring-primary/30` | `scale-[0.98]` | `opacity-50 cursor-not-allowed` | Spinner + label disabled | - | - |
| `Input` | `border-border bg-white` | `border-primary/40` | `border-primary ring-2 ring-primary/15` | - | `bg-surface/60` | - | `border-danger ring-danger/15` + pesan di bawah | - |
| Login Form | Siap input | - | Tab order logis | - | Submit disabled saat loading | Tombol tampil spinner + teks loading | AlertBanner di atas form + fokus error | Redirect ke `/dashboard` |
| Forgot Password | Form email siap | - | Tab order logis | - | Submit disabled saat loading | Tombol tampil spinner | AlertBanner / field error | Tampil kartu konfirmasi sukses + tombol kembali |
| Dashboard Shell | Tampil profil `/users/me` | Menu highlight halus | `focus-visible` ring | - | - | Skeleton card saat memuat `/users/me` | Fallback banner + retry / redirect login jika 401 | Tampil sapaan & identitas user |

## Motion & Micro-interaction
| Elemen | Pemicu | Properti | Durasi | Easing | Reduced motion |
|---|---|---|---|---|---|
| `AuthCard` | Mount halaman | `opacity`, `translateY(8px -> 0)` | `250ms` | `ease-out` | Tanpa translasi, langsung tampil |
| `Button` | Click / Press | `transform: scale(0.98)` | `120ms` | `ease-out` | Nonaktifkan scale |
| `Sidebar` (mobile) | Toggle menu | `transform: translateX` | `250ms` | `ease-out` | Instant show/hide |
| `AlertBanner` | Muncul error/sukses | `opacity` | `150ms` | `ease-out` | Instant |

## Signature Detail
1. **Botanical Accent Strip**: Garis gradien tipis (`h-1.5`) di bagian paling atas `AuthCard` yang memadukan `#155E3B` (Primary) → `#10B981` (Tertiary) → `#D97706` (Secondary), mencerminkan gradasi warna pada `logo.png` dan `colors.png`.
2. **Organic Sage Surface**: Latar belakang `#EDF4F0` dengan radial glow sangat lembut (`#10B981` 8% opacity di sudut) sehingga kartu putih terasa menyatu namun tetap kontras tinggi.

## Microcopy (Kunci i18n Terpusat)
| Kunci | Indonesia (default) | English |
|---|---|---|
| `auth.login.title` | Masuk ke Akun Anda | Sign In to Your Account |
| `auth.login.subtitle` | Masukkan username dan kata sandi untuk melanjutkan | Enter your username and password to continue |
| `auth.login.usernameLabel` | Username | Username |
| `auth.login.passwordLabel` | Kata Sandi | Password |
| `auth.login.forgotLink` | Lupa kata sandi? | Forgot password? |
| `auth.login.submit` | Masuk | Sign In |
| `auth.login.submitting` | Memproses... | Signing in... |
| `auth.forgot.title` | Lupa Kata Sandi | Forgot Password |
| `auth.forgot.subtitle` | Masukkan email terdaftar untuk menerima instruksi reset | Enter your registered email to receive reset instructions |
| `auth.forgot.submit` | Kirim Instruksi Reset | Send Reset Instructions |
| `auth.forgot.backToLogin` | Kembali ke halaman masuk | Back to Sign In |
| `dashboard.title` | Dashboard | Dashboard |
| `dashboard.welcome` | Selamat datang kembali, | Welcome back, |
| `dashboard.emptyNote` | Area kerja dashboard siap digunakan. Modul HR akan ditambahkan pada tahap berikutnya. | Dashboard workspace is ready. HR modules will be added in the next phase. |
| `common.logout` | Keluar | Sign Out |

## Responsif
- **Mobile (375px)**: `AuthCard` penuh lebar dengan padding layar `px-4`; `Sidebar` tersembunyi menjadi slide-over drawer; `Topbar` menampilkan tombol hamburger & language switcher ringkas.
- **Tablet (768px)**: `AuthCard` terpusat `max-w-[420px]`; `Sidebar` toggleable atau rail.
- **Desktop (1280px+)**: `AuthCard` terpusat dengan ruang napas luas; `Sidebar` tetap (`w-64`) di kiri dan area konten utama fleksibel (`flex-1`).

## Aksesibilitas
- **Kontras**: Teks utama `#13231B` di atas `#FFFFFF` (> 14:1) dan teks putih `#FFFFFF` di atas `#155E3B` (> 7.5:1), memenuhi WCAG AA/AAA.
- **Target sentuh**: Semua tombol, input, dan item menu memiliki tinggi minimal `44px` (`h-11`).
- **Keyboard & ARIA**: Setiap `Input` terhubung dengan `<label htmlFor>`, pesan error memakai `role="alert"` / `aria-describedby`, tombol toggle password memiliki `aria-label` yang jelas, dan seluruh elemen interaktif memiliki `focus-visible:outline-none focus-visible:ring-2`.

## Catatan untuk Software Engineer
- Pasang Google Fonts `Plus Jakarta Sans` (600, 700) dan `Inter` (400, 500, 600) di `index.html`.
- Definisikan seluruh palet & font sebagai theme tokens di `src/index.css` (`@theme` untuk Tailwind v4 atau `tailwind.config`).
- Gunakan `src/assets/img/logo.png` langsung melalui import module Vite agar ter-bundle rapi.
