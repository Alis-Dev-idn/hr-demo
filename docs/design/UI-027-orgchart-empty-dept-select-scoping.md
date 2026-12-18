# UI-027: Struktur Organisasi (Empty State Tim, Select Departemen + Paging, & Scoping Role)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-029 |
| Tiket | DES-029 |
| Update | 2026-12-09 |

## Tujuan & Pengguna
Pegawai dan Admin HR yang membuka halaman Struktur Organisasi (`OrgChartPage`) agar:
1. Tidak dibanjiri daftar pegawai mandiri saat tim belum dibentuk pada tab **Hierarki Tim**.
2. Mudah menelusuri anggota departemen melalui pemilih `<Select>` satu departemen dengan daftar ringkas (`max-height` + paging 12 data/halaman) pada tab **Per Departemen**.
3. Menjaga privasi lintas departemen: user hanya melihat departemennya sendiri kecuali memiliki izin Role (`106 — MENU_STRUKTUR_SEMUA_DEPARTEMEN`) atau merupakan Admin/SuperAdmin.

## Arah Kreatif
- **Konsep visual**: Kanvas struktur organisasi yang fokus dan terkurasi — tampilkan hanya struktur yang relevan dengan hak akses pengguna, dengan navigasi departemen berbasis pemilih tunggal agar halaman tetap ringkas.
- **Mood**: Fokus, ringkas, aman, terstruktur.

## Spesifikasi Per Tab & Komponen

### 1. Tab `Hierarki Tim` (`OrgHierarchyTree` + `OrgChartPage`)
- Jika `rootLeaders.length === 0` (belum ada tim/atasan-bawahan yang dibentuk):
  - **Jangan tampilkan** `AlertBanner` info maupun daftar `"Pegawai Tanpa Atasan / Bawahan Langsung"`.
  - Tampilkan `<EmptyState>` ringkas: judul `"Belum ada struktur tim"`, deskripsi `"Belum ada atasan dan bawahan yang terhubung. Gunakan tombol 'Atur Tim / Bawahan' untuk membentuk struktur tim."` (jika `canUpdate`, atau deskripsi pasif bila read-only).
- Jika `rootLeaders.length > 0`:
  - Tampilkan `AlertBanner` info + flowchart tree (`rootLeaders`) seperti biasa.

### 2. Tab `Per Departemen` (`OrgChartPage`)
- **Kontrol Bar**:
  - Kiri: `<Select>` (`isSearchable`, `ariaLabel="Pilih departemen"`) untuk memilih **1 departemen** dari daftar departemen yang tersedia pada data `items`. Otomatis memilih departemen pertama saat data dimuat (atau jika pilihan sebelumnya tidak lagi ada).
  - Kanan: `<SearchInput>` untuk mencari nama/NIP/jabatan di dalam departemen terpilih (opsional, reset ke halaman 1 saat berubah).
- **Kartu Departemen Tunggal**:
  - Header kartu: Ikon `Building2`, nama departemen terpilih, dan `<Badge variant="primary">{filteredMembers.length} org</Badge>`.
  - Container daftar pegawai: `max-h-[420px] overflow-y-auto pr-1` dengan grid `grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3`.
  - **Paging**: `DEPT_PAGE_SIZE = 12`, menggunakan komponen `<Pagination>` di bawah container kartu (`total`, `page`, `totalPages`, `limit={12}`).
  - Jika hasil filter pencarian kosong di departemen tersebut, tampilkan `<EmptyState>` ringkas.

### 3. Scoping Role & Permission (`106`)
- Tambah `PermissionSubMenuCode.MENU_STRUKTUR_SEMUA_DEPARTEMEN = 106` (`name: 'MENU_STRUKTUR_SEMUA_DEPARTEMEN'`, `parentCode: 100`, `actions: ['READ']`) di `permissions.data.ts` (BE & FE).
- Di `GET /api/employees/org-chart`:
  - Jika actor adalah `SuperAdmin`, `Admin`, atau memiliki permission `106` (`READ`): kembalikan seluruh pegawai aktif di tenant/sistem.
  - Jika tidak: cari record `EmployeeModel` milik `actor.id` (`idUser`); bila memiliki `departmentId`, kembalikan hanya pegawai aktif dengan `departmentId` yang sama. Bila tidak punya record pegawai / `departmentId`, kembalikan `[]`.

## State & Interaksi
| State | Hierarki Tim | Per Departemen |
|---|---|---|
| Kosong / Belum ada tim | `<EmptyState>` tanpa daftar pegawai mandiri | `<EmptyState>` `"Tidak ada data departemen"` |
| Normal (> 12 pegawai) | Flowchart tree | `<Select>` 1 departemen + scroll `max-h-[420px]` + `<Pagination>` 12/halaman |
| Tanpa izin lintas departemen | Hanya tim di departemennya | `<Select>` hanya menampilkan departemennya sendiri |
