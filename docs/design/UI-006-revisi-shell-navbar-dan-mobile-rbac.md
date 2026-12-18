# UI-006: Revisi Shell Hijau, Navbar Avatar Dropdown, Mobile RBAC, & Sidebar Logout

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-006 (Revisi User 2026-12-03) |
| Tiket | [DES-006](../tickets/desain/DES-006-revisi-shell-navbar-dan-mobile-rbac.md) |
| Update | 2026-12-03 |

## Tujuan & Pengguna
Merapikan pengalaman mobile, visibilitas logo, kepadatan navbar, aksi footer sidebar, dan efisiensi pemuatan data pada daftar user.

## Arah Kreatif
- **Konsep visual**: *Clean Canopy Shell* — navbar ringkas dengan satu titik kontrol profil melingkar, logo berbingkai cerah di atas kanopi hijau, serta grid hak akses yang presisi di layar kecil.
- *Adaptasi*: Penyesuaian langsung pada layar yang sudah ada (`UI-005`), 1 konsep terpilih.

## Spesifikasi Revisi per Komponen
1. **Visibilitas Logo (`BrandLogo` pada `tone="on-primary"`)**:
   - Bungkus `<img>` logo dengan wadah `rounded-xl bg-white/95 p-1.5 shadow-xs` agar logo gelap terlihat tajam di atas latar `bg-primary` (`#155e3b`).
2. **Navbar Ringkas & Mobile-Safe (`Topbar` + `LanguageSwitcher`)**:
   - Sisi kiri: tombol hamburger (`lg:hidden`, `h-10 w-10`) + judul halaman (`min-w-0 truncate text-base sm:text-lg`).
   - Sisi kanan: `LanguageSwitcher` (`tone="on-primary"`, ikon `Globe` disembunyikan di `< sm` agar hemat ruang) + **Avatar Profil Lingkaran** (`h-10 w-10 rounded-full border border-white/25 bg-white/15 text-white font-display text-xs font-bold uppercase`, ring fokus `focus-visible:ring-2 focus-visible:ring-tertiary/60`).
   - **Dropdown Avatar Profil** (muncul saat diklik, `role="menu"`, tutup otomatis saat klik di luar / `Escape`):
     - Header info: `@username` + Badge **Tipe Akun / Role** (`primaryRole`).
     - Item: **Profil Saya** (`/profile`), **Pengaturan** (`/roles` jika punya akses, atau `/profile`), dan **Keluar** (varian bahaya, memicu `ConfirmDialog` logout).
3. **Footer Sidebar (`Sidebar`)**:
   - Hapus blok status "Sesi aktif".
   - Ganti dengan tombol **Logout** lebar penuh (`w-full justify-start gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/90 hover:bg-danger hover:text-white`).
4. **Checklist Hak Akses Mobile (`RoleMatrixPanel` & `UserPermissionModal`)**:
   - Ubah kontainer 4 checkbox (`CREATE`, `READ`, `UPDATE`, `DELETE`) dari `flex-wrap` menjadi `grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-4` agar pada layar 375px–639px tersusun rapi 2×2 dan tombol hapus tetap sejajar.
5. **Efisiensi Daftar User (`UsersPage`)**:
   - Saat load awal / search / pagination daftar user, hanya memanggil `GET /api/users` (`listUsersApi`). `listRolesApi` dan `listPermissionsApi` dipanggil secara lazy saat modal terkait (`UserFormModal` / `UserPermissionModal`) dibuka.

## Checklist Kualitas
- [x] Semua sudut membulat, kontras WCAG AA terjaga, target sentuh mobile ≥ 40px.
- [x] State dropdown (open, close on outside click/Escape, hover, focus-visible) terdefinisi.
