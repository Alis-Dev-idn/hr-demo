# UI-005: Master Menu Accordion, Role & User Permission Override, dan Tema Hijau Shell

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-005 (Klarifikasi User 2026-12-03) |
| Tiket | [DES-005](../tickets/desain/DES-005-revisi-rbac-master-menu-dan-tema-hijau.md) |
| Update | 2026-12-03 |

## Tujuan & Pengguna
- **Pengguna**: SuperAdmin dan Admin HR yang mengelola struktur menu/submenu, hak akses Role, serta pengecualian hak akses per User.
- **Tujuan**:
  1. Memisahkan katalog **Master Menu & Submenu** dari ikatan hak akses (`actions`), dengan tampilan **Accordion** (Menu di baris utama, Submenu di detail expand).
  2. Menyediakan **aksi eksplisit di menu Role** untuk menambah, mengubah, dan menghapus permission beserta 4 hak akses bebas (`CREATE`, `READ`, `UPDATE`, `DELETE`).
  3. Menyediakan pengaturan **User-Level Permission Override** pada manajemen User.
  4. Mengubah **Sidebar dan Navbar (Topbar)** menjadi hijau pekat brand (`#155e3b` / `bg-primary`) dengan kontras teks putih dan aksen emerald (`#10b981` / `bg-tertiary`).

## Arah Kreatif
- **Konsep visual**: *Canopy Command Shell* — bingkai navigasi hijau hutan yang tegas membingkai area kerja terang yang bersih, dengan hierarki akses bertingkat yang jelas antara struktur menu, matriks role, dan override per pengguna.
- **Mood**: Tegas, terstruktur, terpercaya, responsif, bersih.
- **Referensi**: Melanjutkan sistem token `colors.png` (`#155e3b`, `#10b981`, `#d97706`, `#13231b`, `#edf4f0`) dari `UI-001`–`UI-004`.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A (Accordion Master + Matriks Role Aktif) | Master tabel hanya Menu dengan expandable row untuk Submenu; Role punya toolbar tambah permission + matriks 4 aksi bebas + hapus per baris | Konteks induk-anak terlihat langsung tanpa pindah halaman; cepat mengedit banyak aksi sekaligus | Perlu pengaturan padding & indentasi rapi di layar mobile | **Dipilih** — sesuai pilihan user |
| B (Drawer Detail Master + Modal Assign Role) | Klik Detail membuka drawer kanan; Role memakai modal terpisah untuk assign | Tabel utama sangat ringkas | Membutuhkan lebih banyak klik bolak-balik saat mengatur beberapa submenu | Ditolak — user memilih Accordion & Matriks |

*Catatan adaptasi*: Untuk perubahan warna Sidebar & Navbar, hanya 1 konsep (`bg-primary` `#155e3b` + aksen `bg-tertiary` `#10b981`) karena merupakan instruksi eksplisit user.

## User Flow
```mermaid
flowchart TD
  A[Buka /roles] --> B{Pilih Tab}
  B -- Master Permission --> C[Lihat Daftar Menu Utama]
  C --> D[Klik Expand Baris Menu]
  D --> E[Lihat & Kelola Submenu di Detail Accordion]
  E --> F[Tambah / Edit / Hapus Submenu tanpa ikatan actions]
  B -- Role & Hak Akses --> G[Pilih Role]
  G --> H[Klik Tambah Permission atau Centang Aksi CRUD Bebas]
  H --> I[Simpan Perubahan Role]
  J[Buka /users] --> K[Klik Aksi Hak Akses Khusus pada Baris User]
  K --> L[Atur User Permission Override + Aksi CRUD]
  L --> M[Simpan Override User]
```

## Layout & Wireframe
1. **Shell Hijau (`Sidebar` & `Topbar`)**:
   - **Sidebar**: Lebar `w-64` (desktop), latar `bg-primary` (`#155e3b`), border kanan `border-white/15`. Header `BrandLogo` dengan teks `text-white`. Item navigasi aktif memakai `bg-tertiary text-neutral font-bold shadow-sm` (`#10b981` dengan teks gelap `#13231b` — kontras ~7.3:1). Item non-aktif memakai `text-white/80 hover:bg-white/10 hover:text-white`.
   - **Topbar**: Tinggi `h-16`, latar `bg-primary/95 backdrop-blur border-b border-white/15 text-white`. Judul halaman `text-white`, `LanguageSwitcher` dan `UserChip` memakai varian `on-primary` (`bg-white/10 border-white/20 text-white`), tombol Logout `text-white/90 hover:bg-danger hover:text-white`.
2. **Master Permission (Accordion)**:
   - Tabel utama menampilkan kolom: `[Expand Chevron] | Kode | Nama Menu | Jumlah Submenu | Aksi (Edit, Hapus, + Submenu)`.
   - Baris yang di-expand menampilkan blok indentasi `bg-surface/60 border-t border-border` berisi sub-tabel Submenu (`Kode | Nama Submenu | Aksi Edit & Hapus`).
   - Form `PermissionFormModal` tidak lagi mewajibkan/mengunci pilihan `actions` sebagai batas hak akses role.
3. **Role Matrix Panel**:
   - Header Role + tombol `+ Tambah Permission` (membuka pemilih Menu/Submenu yang belum ada di role, atau langsung menambah baris ke draft) + tombol `Simpan Perubahan` + `Hapus Role`.
   - Tabel matriks menampilkan semua permission yang dimiliki role (dikelompokkan atau berurutan dengan badge `Menu`/`Submenu`), 4 kolom checkbox bebas (`CREATE`, `READ`, `UPDATE`, `DELETE`), serta tombol ikon `Trash2` per baris untuk mencabut permission dari role.
4. **User Permission Override (`UsersPage` + `UserPermissionModal`)**:
   - Di kolom Aksi tabel User (`UsersPage`), ditambahkan tombol ikon `KeyRound` ("Hak Akses Khusus") di samping Edit & Hapus.
   - Membuka `UserPermissionModal` yang menampilkan Role bawaan user (read-only info) dan daftar override permission khusus user (tambah menu/submenu + centang 4 aksi `CREATE/READ/UPDATE/DELETE` + hapus baris override).

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Sidebar` | organism | Pakai ulang (update tema) | `primary-shell` | `w-64`, `p-4`, `gap-2` | `text-sm font-semibold` | `bg-primary`, `text-white`, aktif `bg-tertiary text-neutral` |
| `Topbar` | organism | Pakai ulang (update tema) | `primary-shell` | `h-16`, `px-4 sm:px-6` | `font-display text-lg font-bold` | `bg-primary/95`, `text-white`, `border-white/15` |
| `BrandLogo`, `UserChip`, `LanguageSwitcher` | atom/molecule | Pakai ulang (+ prop `tone="on-primary"`) | `default` \| `on-primary` | `rounded-full` | `text-xs font-semibold` | `bg-white/10`, `border-white/20`, `text-white` |
| `PermissionMasterTab` | feature | Pakai ulang (ubah ke Accordion) | — | `px-4 py-3`, sub-row `pl-10 pr-4 py-2.5` | `text-sm`, kode `font-mono tabular-nums` | `bg-white`, expand `bg-surface/60` |
| `RoleMatrixPanel` | feature | Pakai ulang (tambah aksi & bebas master) | — | `gap-4`, `rounded-xl` | `text-sm font-semibold` | `bg-white`, `border-border`, `text-primary` |
| `UserPermissionModal` | feature | **Baru** | `Modal size="lg"` | `space-y-4` | `text-sm` | `bg-white`, `border-border` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| `NavItem` (Sidebar hijau) | `text-white/80` | `bg-white/10 text-white` | `ring-2 ring-tertiary/60` | `bg-tertiary text-neutral font-bold` | — | — | — | — | — |
| Baris Accordion Master | `bg-white` | `bg-surface/50` | `ring-2 ring-primary/35` | `bg-surface` | — | `Skeleton` | `EmptyState` + tombol tambah | `AlertBanner` | `AlertBanner` |
| Checkbox Aksi (Role & User) | `border-border` | `border-primary` | `ring-2 ring-primary/35` | `bg-primary text-white` | `opacity-50 cursor-not-allowed` | Spinner tombol simpan | `EmptyState` "Belum ada permission" | `AlertBanner` | `AlertBanner` |

## Motion & Micro-interaction
- **Expand/Collapse Accordion**: Chevron berotasi `transition-transform duration-200` (`rotate-0` ↔ `rotate-90`), `motion-reduce:transition-none`.
- **Transisi NavItem & Topbar control**: `transition-colors duration-150`.
- **Modal & Card**: tetap memakai `.animate-dialog-enter` (200ms) dan `.animate-card-enter` (250ms).

## Signature Detail
- **Emerald Active Pill pada Canopy Sidebar**: Item navigasi aktif pada sidebar hijau tua (`#155e3b`) menyala dengan pil emerald (`#10b981`) dan teks gelap (`#13231b`) sehingga fokus navigasi langsung terbaca saat *squint test*.
- **Badge Jumlah Submenu pada Master Menu**: Setiap baris Menu menampilkan pill jumlah submenu (`N Submenu`) dan tombol cepat `+ Submenu` langsung di baris induk.

## Microcopy (ID & EN)
- **Master Menu**: `"Daftar Menu Utama"` / `"Main Menu List"`, `"Submenu di bawah menu ini"` / `"Submenus under this menu"`, `"Tambah Submenu"` / `"Add Submenu"`.
- **Role Action**: `"Tambah Permission"` / `"Add Permission"`, `"Hapus dari Role"` / `"Remove from Role"`, `"Hak akses diatur bebas per role (tidak terikat master)"` / `"Access actions are configured freely per role"`.
- **User Override**: `"Hak Akses Khusus"` / `"Custom Permissions"`, `"Override hak akses di luar role bawaan user"` / `"Override access permissions beyond the user's assigned role"`.

## Responsif
- **Mobile (375px)**: Sidebar tampil sebagai drawer geser hijau pekat; tabel Master & Role Matrix dibungkus `overflow-x-auto` dengan minimum touch target `h-10 w-10` / `h-11`.
- **Tablet (768px)**: Toolbar filter & tombol aksi tersusun horizontal; modal `UserPermissionModal` memakai `max-w-2xl`.
- **Desktop (1280px+)**: Sidebar tetap `w-64` di kiri, panel Role 2 kolom (`lg:grid-cols-12` — 4 kolom daftar role, 8 kolom matriks + aksi).

## Aksesibilitas
- Kontras warna pada shell hijau: `#ffffff` di atas `#155e3b` (~7.7:1, lolos AAA) dan `#13231b` di atas `#10b981` (~7.3:1, lolos AAA).
- Tombol expand accordion memakai `aria-expanded={isExpanded}` dan `aria-label` deskriptif.
- Semua tombol ikon memakai `aria-label` dan `focus-visible:ring-2`.

## Catatan untuk Architect & Software Engineer
- Pastikan `UserPermissionModal` dan `RoleMatrixPanel` tidak lagi memfilter checkbox `actions` berdasarkan `permission.actions` dari Master; seluruh 4 aksi (`CREATE`, `READ`, `UPDATE`, `DELETE`) harus dapat dipilih bebas.
- Siapkan kontrak API untuk `customPermissions` pada User serta opsionalitas `actions` pada Master Permission.
