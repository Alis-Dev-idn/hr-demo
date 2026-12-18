# UI-004: Manajemen User, Role & Hak Akses, Navigasi RBAC, dan Profil Saya

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User Request (langsung) — `DES-004` |
| Tiket | DES-004 |
| Update | 2026-12-03 |

## Tujuan & Pengguna
- **Pengguna utama**: SuperAdmin & HR Admin yang mengelola akun pegawai/admin (`201 Daftar User`), peran & matriks izin (`202 Role & Hak Akses` + Master Permission), serta seluruh pengguna login yang mengelola akun pribadinya (`/profile`).
- **Konteks pakai**: Aplikasi web desktop & tablet di lingkungan kantor, sesekali diakses dari mobile untuk pemeriksaan cepat atau nonaktivasi akun darurat.
- **Tujuan**: Menghadirkan kendali akses yang transparan, aman dari kesalahan klik (mis. proteksi role `SuperAdmin`/`Admin` dan konfirmasi nonaktivasi), serta navigasi sidebar yang adaptif sesuai `user.permissions`.

## Arah Kreatif
- **Konsep visual**: *"Panel kendali akses yang tenang namun presisi — setiap hak akses terbaca seperti sakelar izin yang jelas, dengan hierarki tegas antara daftar peran dan matriks kendali."*
- **Mood**: Tegas, Terstruktur, Bersih, Terpercaya, Presisi.
- **Referensi & yang diambil**:
  - Linear / GitHub Organization Roles: Split master-detail untuk membandingkan & menyunting role tanpa berpindah halaman, serta indikator visual untuk role sistem yang terproteksi.
  - UpaJiwa Design System (`UI-001`, `UI-002`): Permukaan `surface` (`#EDF4F0`), kartu `card` (`#FFFFFF`) ber-border halus (`#D6E3DC`), aksen hijau hutan (`#155E3B`), dan indikator status `tertiary` (`#10B981`).

## Konsep yang Dieksplorasi
| Konsep | Ide Inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A. Split Master-Detail + Modal/Drawer Form** | Daftar Role di panel kiri + Matriks Permission (accordion grup `100`–`900`) di kanan; Tab terpisah untuk Master Permission; Modal untuk Create/Edit User | Cepat beralih & membandingkan antar-role tanpa reload; fokus terjaga pada satu role aktif; sesuai pilihan user | Di mobile (< 768px) panel kiri & kanan perlu ditumpuk atau di-toggle | **Dipilih** — paling efisien untuk admin RBAC & sesuai keputusan klarifikasi |
| **B. Tabel Penuh + Halaman Detail Terpisah** | Tabel Role penuh, klik baris pindah ke `/roles/:id` | Ruang layar penuh untuk matriks | Lambat saat membandingkan atau mengatur beberapa role sekaligus | **Ditolak** — menambah jumlah klik & navigasi berulang |

## User Flow

```mermaid
flowchart TD
  A[Login berhasil] --> B{Cek user.permissions}
  B --> C[Sidebar render menu & submenu sesuai izin]
  C --> D[Klik 201 Daftar User /users]
  C --> E[Klik 202 Role & Hak Akses /roles]
  C --> F[Klik UserChip / Profil Saya /profile]

  D --> D1[Filter/Search/Paginate User]
  D1 --> D2[Klik + Tambah User -> Modal Form]
  D1 --> D3[Klik Edit -> Modal Form]
  D1 --> D4[Klik Nonaktifkan -> ConfirmDialog danger]
  D2 & D3 --> D5{Sukses API?}
  D5 -- Ya --> D6[Tutup Modal + AlertBanner Sukses + Refresh List]
  D5 -- Tidak --> D7[Tampilkan Error di Modal]

  E --> E1{Pilih Tab}
  E1 -- Role & Matriks --> E2[Pilih Role di Panel Kiri]
  E2 --> E3[Toggle Checkbox CREATE/READ/UPDATE/DELETE per Blok Menu]
  E3 --> E4[Simpan Perubahan -> PATCH /api/role/:id]
  E1 -- Master Permission --> E5[CRUD Item Permission /api/role/permission]

  F --> F1[Edit Username/Email -> PATCH /api/users/me]
  F --> F2[Ganti Password -> PATCH /api/users/me]
  F --> F3[Nonaktifkan Akun Sendiri -> ConfirmDialog -> DELETE /api/users/me -> Logout]
```

## Layout & Wireframe

### 1. Sidebar Dinamis (`Sidebar`)
- Mengelompokkan navigasi menjadi:
  - **Utama**: `Dashboard` (`/dashboard`) — selalu tampil untuk user login.
  - **Grup Blok Menu (`100`–`900`)**: Ditampilkan hanya jika user memiliki izin `READ` pada menu induk atau minimal salah satu submenunya (atau role `SuperAdmin`).
  - Grup dapat di-expand/collapse (default terbuka untuk grup aktif). Untuk tahap ini, submenu aktif yang memiliki halaman: `201 Daftar User` (`/users`), `202 Role & Hak Akses` (`/roles`). Submenu lain yang belum punya halaman dapat ditandai badge kecil *"Segera"* atau tidak dirender bila belum ada route (disepakati di `ARC-004` hanya route aktif yang dirender agar tidak ada dead link).
- `UserChip` di `Topbar` menjadi tombol interaktif yang mengarah ke `/profile` (dengan hover ring halus dan tooltip *"Profil Saya"*).

### 2. Halaman Daftar User (`/users` — Kode `201`)
**Titik fokus**: Header aksi utama (`+ Tambah User`) & Tabel User yang bersih dengan status visual jelas.
```text
+-------------------------------------------------------------------------+
| [Header] Manajemen User                               [+ Tambah User]   |
|          Kelola akun pengguna, peran akses, dan status keaktifan.       |
+-------------------------------------------------------------------------+
| [Filter Bar] [Cari username / email...] [Role: Semua v] [Status: Semua] |
+-------------------------------------------------------------------------+
| USER                 | ROLE        | STATUS   | DIPERBARUI  | AKSI      |
|----------------------|-------------|----------|-------------|-----------|
| @budi.santoso        | [HR Admin]  | ● Aktif  | 03 Des 2026 | [✎] [⊘]   |
| budi@upajiwa.id      |             |          |             |           |
+-------------------------------------------------------------------------+
| Menampilkan 1–20 dari 45 user              [< Prev] [1] [2] [3] [Next >]|
+-------------------------------------------------------------------------+
```
- **Modal Tambah / Edit User**:
  - Field: `Username` (min 3 char), `Email` (opsional, format email), `Role` (`Select` dari `/api/role`, role `SuperAdmin` disembunyikan/disabled jika aktor bukan `SuperAdmin`), `Kata Sandi` (wajib saat Tambah, opsional saat Edit dengan helper text *"Kosongkan jika tidak ingin mengubah kata sandi"*), `Status Aktif` (`Switch` hanya pada mode Edit).

### 3. Halaman Role & Hak Akses (`/roles` — Kode `202`)
**Titik fokus**: Tab `[Role & Matriks Permission]` | `[Master Permission]` + Split Master-Detail.
```text
+-------------------------------------------------------------------------+
| [Header] Role & Hak Akses                               [+ Tambah Role] |
| [Tabs]   ( Role & Matriks Permission )  |  Master Permission            |
+-------------------------------------------------------------------------+
| PANEL KIRI (w-full lg:w-80)    | PANEL KANAN (flex-1)                   |
| Daftar Role                    | Role: HR Admin  [System/Custom Badge]  |
| +----------------------------+ | [Nama Role Input]    [Simpan] [Hapus]  |
| | ● SuperAdmin      [Sistem] | |----------------------------------------|
| |   18 izin aktif            | | Matriks Hak Akses                      |
| +----------------------------+ | ▼ 200 · Manajemen User & Akses  [All]  |
| | ● HR Admin                 | |   201 Daftar User    [C] [R] [U] [D]   |
| |   8 izin aktif             | |   202 Role & Akses   [C] [R] [U] [D]   |
| +----------------------------+ | ▶ 100 · Kepegawaian             [All]  |
|                                | ▶ 300 · Payroll & Kompensasi    [All]  |
+-------------------------------------------------------------------------+
```
- **Tab Master Permission (`/role/permission`)**:
  - Header aksi `+ Tambah Permission`, search filter, dan tabel terkelompok/terurut berdasarkan `code`.
  - Kolom: `Kode` (`tabular-nums`, badge monospace), `Nama Enum / Label`, `Tipe` (`menu` / `submenu`), `Parent Code`, `Aksi Tersedia` (chips `C`, `R`, `U`, `D`), `Aksi` (`Edit`, `Hapus`).
  - Modal Create/Edit Permission: `code` (integer positif, disabled saat edit karena immutable di BE), `name`, `type` (`menu`/`submenu`), `parentCode` (muncul jika `submenu`), `actions` (checkbox `CREATE`, `READ`, `UPDATE`, `DELETE`).

### 4. Halaman Profil Saya (`/profile`)
**Titik fokus**: Kartu Identitas Akun + 2 kartu formulir terpisah (Informasi Profil & Keamanan Kata Sandi) + Zona Berbahaya (Nonaktifkan Akun).
- Kartu Atas: Avatar inisial, `@username`, daftar badge Role aktif, status sesi aktif.
- Kartu Kiri: Form Ubah `Username` & `Email` (`PATCH /api/users/me`).
- Kartu Kanan: Form Ubah Kata Sandi (`currentPassword`, `newPassword`, `confirmPassword` — `PATCH /api/users/me`).
- Kartu Bawah (Danger Zone): Tombol *Nonaktifkan Akun Saya* → membuka `ConfirmDialog` (`variant="danger"`) → `DELETE /api/users/me` → otomatis logout & redirect ke `/login`.

## Komponen (Atomic Design)
| Komponen | Level | Baru/Pakai Ulang | Varian / Prop Kunci | Ukuran / Spacing | Tipografi | Warna (Token) |
|---|---|---|---|---|---|---|
| `Button` | atom | Pakai ulang | `primary`, `secondary`, `danger`, `ghost`, `danger-ghost` | `h-11 px-4 rounded-xl` | `text-sm font-semibold` | `primary`, `danger`, `neutral` |
| `Input` | atom | Pakai ulang | `hasError` | `h-11 px-3.5 rounded-xl` | `text-sm` | `border`, `primary` focus |
| `Select` | atom | **Baru** | `hasError`, `options` | `h-11 px-3.5 rounded-xl` | `text-sm` | `bg-white border-border` |
| `Checkbox` | atom | **Baru** | `checked`, `indeterminate`, `disabled` | `h-5 w-5 rounded-md` (touch wrapper `min-h-11 min-w-11` atau label flex) | `text-sm` | `primary` checked, `border` |
| `Switch` | atom | **Baru** | `checked`, `disabled`, `label` | `h-6 w-11 rounded-full` | `text-sm font-medium` | `primary` on, `border` off |
| `Badge` | atom | Pakai ulang | `primary`, `secondary`, `tertiary`, `neutral` | `px-2.5 py-0.5 rounded-full` | `text-xs font-medium` | token masing-masing |
| `Card` | atom | Pakai ulang | `padding: none\|sm\|md\|lg` | `rounded-2xl border` | — | `bg-card border-border` |
| `Skeleton` | atom | **Baru** | `className` (bar/circle/card) | `rounded-xl` | — | `bg-border/50 animate-pulse` |
| `Modal` | organism | **Baru** | `isOpen`, `title`, `size: sm\|md\|lg`, `onClose` | `rounded-2xl p-6 max-w-lg/2xl` | `font-display text-lg font-bold` | `bg-card border-border` |
| `Pagination` | molecule | **Baru** | `page`, `totalPages`, `total`, `limit`, `onPageChange` | `h-10 min-w-10 rounded-xl` | `text-sm tabular-nums` | `primary` active, `surface` hover |
| `SearchInput` | molecule | **Baru** | `value`, `onChange`, `placeholder`, `onClear` | `h-11 rounded-xl` | `text-sm` | `bg-white border-border` |
| `Tabs` | molecule | **Baru** | `items`, `activeId`, `onChange` | `p-1 rounded-xl` | `text-sm font-semibold` | `bg-surface` container, `bg-card` active |
| `EmptyState` | molecule | **Baru** | `icon`, `title`, `description`, `action` | `p-8 rounded-2xl` | `font-display text-base font-bold` | `bg-surface/50 border-dashed border-border` |
| `ConfirmDialog` | organism | Pakai ulang | `danger`, `warning` | `rounded-2xl` | — | `bg-card` |
| `Sidebar` | organism | Perbarui | Dinamis dari `user.permissions` + collapsible group | `w-64` | `text-sm font-medium` | `bg-card border-border` |
| `Topbar` | organism | Perbarui | Judul halaman dinamis + `UserChip` klik ke `/profile` | `h-16` | `font-display text-lg` | `bg-card/90` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| **Tabel User** | Baris rapi, avatar inisial, badge role & status | `bg-surface/60` pada baris | `ring-2 ring-primary/35` pada tombol aksi | — | Aksi tidak punya izin RBAC disembunyikan | 5 baris `Skeleton` tabel | `EmptyState` ikon Users + pesan spesifik + tombol reset filter / tambah | `AlertBanner` error + tombol *"Coba lagi"* | `AlertBanner` sukses di atas daftar |
| **Role Card (Panel Kiri)** | Kartu putih `border-border`, nama role & jumlah izin | `border-primary/40 bg-surface/50` | `ring-2 ring-primary/35` | `border-primary bg-primary/5` + indikator dot `primary` | — | 4 `Skeleton` kartu role | `EmptyState` ajakan buat role pertama | `AlertBanner` + retry | Highlight role baru |
| **Matriks Permission** | Accordion blok `100`–`900`, checkbox aksi | `bg-surface/40` pada baris submenu | `ring-2 ring-primary/35` | `scale-[0.98]` pada checkbox | Role `SuperAdmin` terkunci (read-only badge *"Akses Penuh Sistem"*) | `Skeleton` blok matriks | Pesan *"Belum ada master permission"* | `AlertBanner` di atas matriks | `AlertBanner` *"Hak akses role berhasil diperbarui"* |
| **Form Modal & Profile** | Field bersih, helper text jelas | Border `neutral/40` | `ring-2 ring-primary/20 border-primary` | — | Input/tombol `opacity-55 cursor-not-allowed` saat submit | Tombol `isLoading` + `Spinner` | — | Pesan error field merah (`text-danger`) + `AlertBanner` server error | Modal tertutup / `AlertBanner` sukses |

## Motion & Micro-interaction
- **Modal & Panel masuk**: `.animate-dialog-enter` (200ms `ease-out`, `scale(0.96) -> 1`, `opacity 0 -> 1`).
- **Kartu & Tab konten**: `.animate-card-enter` (250ms `ease-out`, `translateY(8px) -> 0`).
- **Sidebar Accordion**: Transisi halus rotasi ikon chevron `duration-200 ease-out`.
- **Tombol & Checkbox**: `transition-all duration-150 ease-out active:scale-[0.98]`.
- **Reduced Motion**: Semua animasi dan transisi dibungkus `motion-reduce:transition-none motion-reduce:animate-none` atau `@media (prefers-reduced-motion: reduce)` di `index.css`.

## Signature Detail
1. **Live Permission Counter & Dirty Indicator di Role Matrix**: Panel kanan menampilkan penghitung izin aktif secara real-time (mis. `12 dari 35 modul aktif` dengan `tabular-nums`) dan indikator titik amber (`bg-secondary`) *"Ada perubahan belum disimpan"* ketika matriks dimodifikasi sebelum menekan *Simpan Perubahan*.
2. **Protected System Shield**: Role bawaan (`SuperAdmin`, `Admin`) menampilkan badge perisai kecil; nama role & tombol hapus otomatis terkunci dengan penjelasan manusiawi (bukan sekadar error saat diklik).

## Microcopy (Ringkas — Lengkap di `i18n/id.ts` & `en.ts`)
| Kunci | Teks (ID) | Teks (EN) |
|---|---|---|
| `nav.usersGroup` | Manajemen User & Akses | User & Access Management |
| `nav.userList` | Daftar User | User List |
| `nav.rolePermission` | Role & Hak Akses | Roles & Permissions |
| `nav.profile` | Profil Saya | My Profile |
| `users.title` | Manajemen User | User Management |
| `users.subtitle` | Kelola akun pengguna, peran akses, dan status keaktifan. | Manage user accounts, access roles, and active status. |
| `users.add` | Tambah User | Add User |
| `users.emptyTitle` | Belum ada user yang sesuai | No matching users found |
| `users.emptyDesc` | Coba ubah kata kunci pencarian atau tambahkan user baru. | Try adjusting your search filters or add a new user. |
| `users.deactivateConfirmTitle` | Nonaktifkan User? | Deactivate User? |
| `roles.title` | Role & Hak Akses | Roles & Permissions |
| `roles.unsavedChanges` | Perubahan belum disimpan | Unsaved changes |
| `roles.superAdminLocked` | Role SuperAdmin memiliki akses penuh sistem dan tidak dapat dimodifikasi. | SuperAdmin role has full system access and cannot be modified. |
| `profile.title` | Profil Saya | My Profile |
| `profile.dangerZone` | Nonaktifkan Akun | Deactivate Account |

## Responsif
- **Mobile (`375px`)**:
  - Tabel User berubah menjadi **daftar kartu vertikal** (`block md:hidden`) atau scroll horizontal aman dengan informasi utama (username, role badge, status, aksi) tetap terlihat tanpa terpotong.
  - Split Master-Detail Role: Role list tampil di atas sebagai daftar ringkas / selector, dan panel Matriks Permission berada di bawahnya secara penuh (`flex-col lg:flex-row`).
  - Semua target sentuh minimal `h-11` (44px).
- **Tablet (`768px`)**:
  - Tabel User tampil penuh dengan padding nyaman; filter bar 2 baris atau wrap rapi (`flex-wrap`).
  - Modal max-width `max-w-lg` dengan margin `p-4`.
- **Desktop (`1280px+`)**:
  - Sidebar tetap `w-64`; Role Split Master-Detail berdampingan (`w-80` kiri + `flex-1` kanan); Profile 2 kolom grid (`lg:grid-cols-2`).

## Aksesibilitas
- **Kontras**: Seluruh teks utama menggunakan `#13231B` di atas `#FFFFFF` / `#EDF4F0` (> 10:1, lolos WCAG AA/AAA); badge & tombol memenuhi rasio ≥ 4.5:1.
- **Keyboard & Fokus**: `focus-visible:ring-2` di seluruh elemen interaktif; `Modal` mendukung tutup via tombol `Escape` dan fokus awal masuk ke dialog.
- **Semantik**: Gunakan `<button>`, `<table>`/`<thead>`/`<tbody>`, `role="tablist"`/`role="tab"`/`aria-selected`, `aria-expanded` pada accordion sidebar & matriks, dan warna status selalu disertai teks/ikon (tidak warna saja).

## Uji Anti-Kaku
- [x] **Uji logo**: Tanpa logo, kombinasi warna hijau hutan `#155E3B`, surface `#EDF4F0`, badge semantik, dan live permission counter tetap terasa khas UpaJiwa.
- [x] **Uji sipit**: Header halaman, tombol aksi utama, kartu role aktif, dan badge status memiliki kontras ukuran & bobot yang jelas.
- [x] **Empty/loading/error**: Semua halaman & panel memiliki skeleton, empty state dengan ikon & ajakan bertindak, serta `AlertBanner` error dengan tombol retry.
- [x] **Token & sudut membulat**: Tidak ada magic number atau sudut lancip (`rounded-md`, `rounded-xl`, `rounded-2xl`, `rounded-full`).

## Catatan untuk Architect & Software Engineer
- Architect (`ARC-004`): Definisikan kontrak Zod & service API untuk `/api/users`, `/api/users/me`, `/api/role`, `/api/role/permission`, helper RBAC (`hasPermission`, `isSuperAdmin`, `getVisibleSidebarGroups`), serta penambahan route `/users`, `/roles`, `/profile` di `route-map.md` dan `api-spec.md`.
- Software Engineer: Gunakan komponen atomic yang sudah ada (`Button`, `Input`, `Badge`, `Card`, `ConfirmDialog`, `AlertBanner`, `FormField`) dan tambahkan atom/molecule baru (`Select`, `Checkbox`, `Switch`, `Skeleton`, `Modal`, `Pagination`, `SearchInput`, `Tabs`, `EmptyState`) ke `src/components/{atoms,molecules,organisms}/index.ts`.
