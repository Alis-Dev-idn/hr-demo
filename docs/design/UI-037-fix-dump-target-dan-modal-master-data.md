# UI-037: Perbaikan Target Backup/Dump Data Admin Tenant & Layout Modal Master Data

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung (2026-12-18) |
| Tiket | DES-040 |
| Update | 2026-12-18 |

## Tujuan & Pengguna
- **Backup / Dump Data (`DataDumpPage`)**: Memastikan **Admin Tenant** (mode SaaS) dapat memilih target backup baik **Semua Data Tenant** (`all`) maupun **per akun** (akun Admin Tenant sendiri dan seluruh sub-user di bawah tenant tersebut) pada backup manual maupun jadwal backup otomatis.
- **Master Data (`MasterDataPage`)**: Memperbaiki kepadatan dan struktur grid pada modal **Tambah/Edit Golongan** dan **Tambah/Edit Lokasi Kerja** agar setiap field (termasuk `MultiSelect` Departemen Terkait & Jabatan Terkait serta Peta Lokasi) memiliki ruang yang lega, sejajar, dan bebas duplikasi.

## Arah Kreatif
- **Konsep visual**: Form modal yang lapang, terstruktur dua kolom proporsional, dan selaras dengan sistem desain hijau-netral yang sudah ada — tanpa elemen saling berhimpitan.
- **Mood**: Rapi, lega, presisi, konsisten.
- **Adaptasi**: Penyesuaian pada layar yang sudah ada (`DESIGNER_SKILL.md` Bagian 12), menggunakan 1 konsep langsung yang memperbaiki cacat layout tanpa mengubah design system.

## 1. Spesifikasi Backup / Dump Data (`DataDumpPage`)

### Layout & Target Selector
- `AsyncSelect` Target Backup (manual & jadwal otomatis) menggunakan `staticPrefixOptions` yang ditentukan dari kemampuan akun (`allowAllDump`):
  - **Standalone / Admin Tenant (SaaS)**: menampilkan opsi prefix statis `all` dengan label:
    - Standalone: `t.dataDump.allSystemOption` ("Semua Data Sistem")
    - SaaS Admin Tenant: `"Semua Data Tenant (Seluruh Akun & Data)"` (atau `t.dataDump.allTenantOption`)
  - **SuperAdmin (SaaS)**: tetap memilih per-tenant admin (`staticPrefixOptions = []`), namun daftar target mencakup semua user dengan role `isAdmin: true` (tidak hanya nama role `"Admin"`).
- Daftar opsi asinkron (`loadTargetOptions`) untuk **Admin Tenant** menampilkan:
  - Akun Admin Tenant sendiri (`idUser === actor.id`) dengan label `username (email)`
  - Seluruh sub-user di bawah tenant tersebut (`createdBy === actor.id`) dengan label `username (email)`
- **Default pada Jadwal Backup Otomatis**:
  - Jika `schedTarget` kosong atau `'all'` pada mode yang mendukung `allowAllDump`, tampilkan opsi terpilih secara jelas (tidak kosong).

### State & Interaksi
- **Loading**: `AsyncSelect` menampilkan indikator loading saat memuat daftar target; area preview menampilkan 8 kartu `Skeleton`.
- **Empty**: Jika Admin Tenant belum memiliki sub-user, tetap tersedia minimal 2 pilihan: `"Semua Data Tenant"` dan akun Admin Tenant sendiri. Jika belum ada target terpilih, tampilkan `EmptyState` dengan ajakan memilih target.
- **Error**: Pesan error API ditampilkan melalui `AlertBanner` varian `error` atau `notify.error`.

## 2. Spesifikasi Modal Master Data (`MasterDataPage`)

### A. Ukuran Modal (`Modal size`)
| Tab | Sebelumnya | Spesifikasi Baru | Alasan |
|---|---|---|---|
| `departments` | `sm` (`max-w-md`) | `md` (`max-w-lg`) | Konsisten dan nyaman untuk Kode (saat edit), Nama, Deskripsi, & Status |
| `positions` | `sm` (`max-w-md`) | `md` (`max-w-lg`) | Memberi ruang lega untuk 2 `Select` (`Golongan`, `Role Default`) |
| `grades` (Golongan) | `sm` (`max-w-md`) | `lg` (`max-w-2xl`) | Menampung grid 2 kolom `MultiSelect` (`Departemen Terkait` & `Jabatan Terkait`) tanpa sempit/terpotong |
| `locations` (Lokasi Kerja) | `lg` (`max-w-2xl`) | `xl` (`max-w-5xl`) | Menampung field informasi lokasi, 2 `MultiSelect` relasi, dan `MapLocationPicker` secara lega |

### B. Struktur Grid Modal
1. **Modal Golongan (`tab === 'grades'`)** — `size="lg"`:
   - Baris 1: `grid grid-cols-1 gap-4 sm:grid-cols-2` (jika `editId` ada: `Kode` + `Nama`; jika tambah baru: `Nama` full width).
   - Baris 2: `Deskripsi` (full width).
   - Baris 3: `grid grid-cols-1 gap-4 sm:grid-cols-2` → `Departemen Terkait (Opsional)` (`MultiSelect`) & `Jabatan Terkait (Opsional)` (`MultiSelect`) — **hanya 1 blok, tidak diduplikasi**.
   - Baris 4: `Switch` Aktif + Tombol Batal & Simpan rata kanan.

2. **Modal Lokasi Kerja (`tab === 'locations'`)** — `size="xl"`:
   - Baris 1: `grid grid-cols-1 gap-4 sm:grid-cols-2` (jika `editId` ada: `Kode` + `Nama`; jika tambah baru: `Nama` full width).
   - Baris 2: `grid grid-cols-1 gap-4 sm:grid-cols-3` → `Alamat` (`sm:col-span-2`) + `Radius Absen (meter)` (`sm:col-span-1`). **Dilarang menempatkan blok `Departemen Terkait` / `Jabatan Terkait` di dalam grid 3 kolom ini.**
   - Baris 3: `grid grid-cols-1 gap-4 sm:grid-cols-2` → `Departemen Terkait (Opsional)` (`MultiSelect`) & `Jabatan Terkait (Opsional)` (`MultiSelect`) — **hanya 1 blok penuh di luar grid 3 kolom**.
   - Baris 4: `MapLocationPicker` (full width, `showRadius`).
   - Baris 5: `Switch` Aktif + Tombol Batal & Simpan rata kanan.

### Responsif & Aksesibilitas
- **Mobile (`375px`)**: Semua grid kolaps menjadi `grid-cols-1` dengan `gap-4` sehingga tidak ada elemen horizontal overflow.
- **Tablet (`768px`) & Desktop (`1280px+`)**: Grid `sm:grid-cols-2` dan `sm:grid-cols-3` aktif dengan lebar modal `lg` / `xl` sehingga dropdown `MultiSelect` terbaca utuh.
- **Aksesibilitas**: Semua `FormField` memiliki `id` unik (tidak ada duplikat `id="m-link-depts"` atau `id="m-link-pos"` akibat blok terduplikasi).

## Catatan untuk Software Engineer
1. **Frontend (`hr-frontend`)**:
   - `MasterDataPage.tsx`: Hapus blok duplikat `Departemen Terkait` & `Jabatan Terkait` yang terjebak di dalam `sm:grid-cols-3` (sekitar baris 507–561), ubah `size` Modal menjadi `tab === 'locations' ? 'xl' : tab === 'grades' ? 'lg' : 'md'`.
   - `DataDumpPage.tsx`: Gunakan `allowAllDump` dari hak akses (`isAdminOrSuperAdmin(user)` untuk tenant admin / standalone, atau dari respons `listDataDumpTargetsApi().allowAllDump`) dan tampilkan opsi prefix statis `all` untuk Admin Tenant.
2. **Backend (`hr-backend`) & Worker (`hr-worker`)**:
   - `data-dump.service.ts`: Izinkan `isActorAdmin()` selain `isActorSuperAdmin()`, isolasi target, preview, export, history, dan schedule per `ownerId` untuk Admin Tenant.
   - `listTargets` mode SaaS SuperAdmin: cari role dengan `{ $or: [{ isAdmin: true }, { name: { $regex: /^admin$/i } }] }` agar role admin custom ikut terjaring.
