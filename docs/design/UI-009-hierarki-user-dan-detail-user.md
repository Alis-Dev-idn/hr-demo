# UI-009: Hierarki Akses Admin vs SuperAdmin, Pengelompokan List User, & Halaman Detail User

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User (langsung) — DES-009 |
| Tiket | DES-009 |
| Update | 2026-12-03 |

## Tujuan & Pengguna
- **Pengguna**:
  - **SuperAdmin**: mengawasi keseluruhan akun lintas organisasi, melihat pengelompokan akun berdasarkan pembuat (SuperAdmin & tiap Admin), dan mengelola detail/bawahan masing-masing akun.
  - **Admin**: mengelola akun bawahan yang dibuat oleh dirinya sendiri (`createdBy === actor.id`), tanpa melihat akun Admin lain, SuperAdmin, maupun akun miliknya sendiri di daftar `/users`.
- **Tujuan**: mencegah daftar user bercampur antara bawahan tiap Admin di view SuperAdmin, memusatkan seluruh aksi pengelolaan (Edit, Atur Hak Akses, Nonaktifkan) ke halaman **Detail User** (`/users/:id`), dan menjaga batas wewenang role Admin.

## Arah Kreatif
- **Konsep visual**: Direktori organisasi bertingkat yang tenang, bersih, dan berstruktur — daftar utama bebas dari tombol aksi berdesakan, sementara detail & kendali penuh terkonsentrasi di ruang inspeksi `/users/:id`.
- **Mood**: Tegas, terstruktur, tenang, presisi, modern-emerald.
- **Referensi**: Pola Master-Detail direktori tim (Linear/Vercel Team Directory) → daftar ringkas dengan indikator jumlah anggota (`tabular-nums`), dan halaman detail dengan kartu profil + tabel bawahan di bawahnya.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A. Direktori Grup + Detail Terpusat | `/users` pada SuperAdmin menampilkan akun top-level/pembuat (SuperAdmin & tiap Admin) dengan badge jumlah bawahan; klik baris/tombol Detail membuka `/users/:id` yang memuat kartu profil, tombol aksi (Edit/Hak Akses/Nonaktifkan), & tabel daftar bawahan. `/users` pada Admin hanya menampilkan daftar bawahannya. | Daftar `/users` sangat bersih & tidak bercampur; satu pola navigasi konsisten (`/users` → `/users/:id`). | Butuh 1 klik ekstra untuk mengedit/menonaktifkan user. | **Dipilih** — sesuai arahan user agar list terkelompok & aksi dipindah ke Detail User. |
| B. Accordion Grup di `/users` + Detail | `/users` SuperAdmin menampilkan accordion per Admin yang bisa di-expand di tempat, sekaligus link ke `/users/:id`. | Bisa intip bawahan tanpa pindah halaman. | Duplikasi tampilan tabel bawahan (di accordion & di detail), pagination/filter lebih kompleks. | Ditolak — user memilih Konsep A. |

## User Flow
```mermaid
flowchart TD
  A[Buka /users] --> B{Peran Actor?}
  B -- SuperAdmin --> C[Tampil daftar Grup Pembuat: SuperAdmin & tiap Admin + jumlah bawahan]
  B -- Admin --> D[Tampil daftar User bawahan miliknya saja]
  C --> E[Klik Detail pada User/Admin]
  D --> E
  E --> F[Halaman /users/:id]
  F --> G{Aksi di Header Detail}
  G -- Edit User --> H[Modal UserFormModal — role dibatasi sesuai wewenang]
  G -- Atur Hak Akses --> I[Modal UserPermissionModal]
  G -- Nonaktifkan --> J[ConfirmDialog — nonaktifkan user]
  F --> K{Punya bawahan?}
  K -- Ya --> L[Tampil bagian Daftar User Bawahan + klik Detail ke /users/:childId]
  K -- Tidak --> M[Tampil ringkasan akun tanpa blok bawahan]
```

## Layout & Wireframe

### 1. Halaman `/users` (SuperAdmin vs Admin)
- **Titik fokus**: Tabel/kartu direktori utama dengan tombol **Detail** (`Eye` / `ArrowUpRight`) di sisi kanan setiap baris; tombol primer `+ Tambah User` tetap di `PageHeader`.
- **Perbedaan**:
  - **SuperAdmin**: Baris menampilkan akun pengelola/top-level (SuperAdmin & Admin, serta akun yatim/tanpa grup bila ada) dengan **Badge jumlah bawahan** (`{count} bawahan`, `tabular-nums`). Tidak ada tombol Edit, KeyRound, atau Ban di baris tabel maupun kartu mobile.
  - **Admin**: Baris hanya menampilkan akun bawahan (`createdBy === actor.id`) dengan informasi Username/Email, Role, Status, Terakhir Diperbarui, dan tombol **Detail**.

### 2. Halaman `/users/:id` (Detail User)
```text
+-------------------------------------------------------------------+
| <- Kembali ke Daftar User                                         |
| PageHeader: @username [Role Badge] [Status Badge]                 |
|             Actions: [Edit] [Atur Hak Akses] [Nonaktifkan]        |
+-------------------------------------------------------------------+
| Card Profil & Metadata (Grid 2 kolom di desktop, 1 kolom mobile)  |
| - Username & Email     | - Role & Custom Permission count         |
| - Dibuat oleh          | - Tanggal Dibuat & Diperbarui            |
+-------------------------------------------------------------------+
| (Jika user memiliki bawahan / ber-role Admin atau SuperAdmin)     |
| Card: Daftar User Bawahan (@username) [Badge jumlah]              |
| - Search & Filter Status                                          |
| - Tabel Bawahan (Username, Role, Status, Update, [Detail ->])     |
| - Pagination                                                      |
+-------------------------------------------------------------------+
```

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `PageHeader` | molecule | Pakai ulang | default | `mb-6 gap-4` | `font-display text-2xl font-bold` | `text-neutral` |
| `Card` | atom | Pakai ulang | default (`rounded-2xl`) | `p-5 sm:p-6` | — | `bg-card border-border` |
| `Badge` | atom | Pakai ulang | `primary`, `secondary`, `tertiary`, `neutral` | `px-2.5 py-0.5 rounded-full` | `text-xs font-semibold tabular-nums` | token semantik |
| `Button` | atom | Pakai ulang | `primary`, `secondary`, `ghost`, `danger` | `min-h-11` / `min-h-9` | `text-sm font-semibold` | `bg-primary`, `text-danger` |
| `UserFormModal` | organism (feature) | Pakai ulang (modifikasi filter opsi role) | modal portal | `max-w-lg` | — | `bg-card` |
| `UserPermissionModal` | organism (feature) | Pakai ulang | modal portal | `max-w-3xl` | — | `bg-card` |
| `ConfirmDialog` | organism | Pakai ulang | danger | `max-w-md` | — | `bg-card` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|
| Baris list `/users` | `bg-white` | `bg-surface/40` | `focus-visible:ring-2 ring-primary/40` | — | 5x `Skeleton h-14` | `EmptyState` + tombol Reset/Tambah | `AlertBanner error` | — |
| Halaman `/users/:id` | Card profil + aksi + (opsional) tabel bawahan | Tombol Detail bawahan `hover:bg-primary/10` | `focus-visible:ring-2` | Aksi Edit/Hak Akses/Nonaktifkan nonaktif jika target SuperAdmin & actor bukan SuperAdmin, atau target = diri sendiri (untuk Nonaktifkan/ubah role) | Skeleton header + 2 card | `EmptyState` pada tabel bawahan ("Belum ada user bawahan") | `AlertBanner error` + tombol Kembali | `AlertBanner success` setelah Edit/Permission/Nonaktifkan |

## Motion & Micro-interaction
- Menggunakan `animate-card-enter` (250ms `ease-out`) pada card profil & card daftar bawahan; `motion-reduce:animate-none` sudah aktif di `src/index.css`.
- Tombol aksi memakai `transition-colors duration-150` dan `active:scale-95`.

## Signature Detail
- **Indikator Hierarki & Jumlah Bawahan**: Setiap akun pengelola di view SuperAdmin menampilkan pill badge jumlah bawahan (`tabular-nums`) dengan ikon `Users`, sehingga struktur organisasi langsung terbaca tanpa membuka satu per satu.

## Microcopy
| Kunci | Teks (ID) | Teks (EN) |
|---|---|---|
| `users.detailAction` | Detail | Detail |
| `users.backToList` | Kembali ke Daftar User | Back to User List |
| `users.detailTitle` | Detail Pengguna | User Detail |
| `users.subordinatesTitle` | Daftar User Bawahan | Subordinate Users |
| `users.subordinatesCount` | {count} bawahan | {count} subordinates |
| `users.subordinatesEmpty` | Belum ada user yang dibuat oleh akun ini. | No users created by this account yet. |
| `users.createdByLabel` | Dibuat Oleh | Created By |
| `users.selfRoleLocked` | Anda tidak dapat mengubah role akun Anda sendiri. | You cannot change your own role. |

## Responsif
- **Mobile (375px)**: Header `/users/:id` menumpuk vertikal; tombol aksi (`Edit`, `Atur Hak Akses`, `Nonaktifkan`) tersusun fleksibel (`flex-wrap`) dengan tinggi sentuh ≥ 44px; tabel bawahan berubah menjadi daftar kartu ringkas.
- **Tablet (768px)** & **Desktop (1280px+)**: Metadata profil 2 kolom; tabel desktop penuh dengan kolom rata kanan untuk tombol Detail.

## Aksesibilitas
- Kontras teks `text-neutral` di atas `bg-card`/`bg-surface` memenuhi WCAG AA (≥ 4.5:1).
- Semua tombol & link navigasi memiliki `focus-visible:ring-2` dan target sentuh memadai (`min-h-[44px]` pada mobile).
- Status tidak hanya mengandalkan warna (disertai teks `Aktif`/`Nonaktif` dan ikon).

## Catatan untuk Software Engineer & Architect
- Pada `UserFormModal`, jika `actor` adalah Admin (bukan SuperAdmin), opsi dropdown Role harus memfilter keluar role `SuperAdmin` dan `Admin`. Jika target edit adalah akun sendiri (mis. lewat `/users/:id` langsung), dropdown Role dinonaktifkan/terkunci dengan pesan `selfRoleLocked`.
- Di halaman `/users`, seluruh tombol Edit, Atur Hak Akses, dan Nonaktifkan dihapus dari baris tabel & kartu mobile, digantikan tombol `Detail` yang mengarah ke `/users/:id`.
