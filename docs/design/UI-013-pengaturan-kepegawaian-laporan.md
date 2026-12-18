# UI-013: Modul Pengaturan (`500`), Kepegawaian (`100`), & Laporan Absensi (`802`)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung ([DES-013](../tickets/desain/DES-013-ui-kepegawaian-pengaturan-laporan.md)) |
| Tiket | [DES-013](../tickets/desain/DES-013-ui-kepegawaian-pengaturan-laporan.md) |
| Update | 2026-12-06 |

## Tujuan & Pengguna
- **Pengguna**: `Admin` / `SuperAdmin` untuk mengelola profil & master data perusahaan (`500`), seluruh siklus kepegawaian (`100`), serta mengunduh/memantau laporan absensi (`802`); dan `Staff` untuk melihat struktur/direktori sesuai izin RBAC.
- **Perangkat**: Desktop (1280px+) & mobile/tablet (375px–768px).

## Arah Kreatif & Konsep
- **Konsep visual**: *Pusat data organisasi yang bersih dan terhubung — setiap modul memakai tata bahasa kartu, tab tersegmen, dan tabel responsif yang konsisten dengan palet hijau zamrud.*
- **Mood**: terstruktur, profesional, cepat dipindai, konsisten.

## Struktur Navigasi Sidebar
Menambahkan 3 grup baru (visibilitas otomatis per `hasPermission`):
1. **Kepegawaian (`100`)**:
   - `List Pegawai` (`/employees/list`, `101`)
   - `Struktur Organisasi` (`/employees/org-chart`, `102`)
   - `Kontrak & Mutasi` (`/employees/contracts`, `103`)
   - `Dokumen Pegawai` (`/employees/documents`, `104`)
   - `Onboarding & Offboarding` (`/employees/onboarding`, `105`)
2. **Pengaturan (`500`)**:
   - `Profil Perusahaan` (`/settings/company`, `501`)
   - `Aturan Sistem` (`/settings/rules`, `502`)
   - `Master Data` (`/settings/master-data`, `503`)
3. **Laporan & Analitik (`800`)**:
   - `Laporan Absensi` (`/reports/attendance`, `802`)

## Ringkasan Layar per Submenu
- **`501` Profil Perusahaan**: Form kartu tunggal (Nama Perusahaan, Kode, Industri, Email, Telepon, Alamat, NPWP, Website).
- **`502` Aturan Sistem**: Form pengaturan operasional HR (Toleransi telat default, Jam kerja standar/hari, Jatah cuti tahunan default, Auto-alpha, Wajib lokasi clock-in).
- **`503` Master Data**: `Tabs` (`segmented`) untuk 3 entitas: **Departemen**, **Jabatan**, dan **Lokasi Kerja** (masing-masing dengan tabel + Modal Tambah/Ubah + Konfirmasi Hapus).
- **`101` List Pegawai**: `PageHeader` + Search & Filter (Departemen, Status Kerja: Tetap/Kontrak/Magang/Nonaktif) + Tabel Pegawai (NIP, Nama, Departemen, Jabatan, Status, Akun User) + Modal CRUD.
- **`102` Struktur Organisasi**: Tampilan kartu hierarki per departemen / pohon atasan→bawahan (`managerId`) dengan badge jumlah anggota.
- **`103` Kontrak & Mutasi**: Tabel riwayat kontrak & mutasi pegawai (Jenis: Kontrak Baru/Perpanjangan/Promosi/Mutasi, Tanggal Mulai–Selesai, Jabatan/Departemen Baru) + Modal Tambah/Hapus.
- **`104` Dokumen Pegawai**: Tabel metadata & tautan dokumen pegawai (Jenis: KTP/NPWP/Kontrak/Ijazah/Lainnya, Judul, Tautan URL, Tanggal Kadaluarsa) + Modal CRUD.
- **`105` Onboarding & Offboarding**: `Tabs` (`Onboarding` | `Offboarding`) berisi daftar proses pegawai dengan progress checklist (`done / total`) dan tombol toggle item checklist interaktif.
- **`802` Laporan Absensi**: Filter rentang tanggal & pencarian pegawai + 6 kartu KPI agregat (`Total Log`, `Hadir`, `Terlambat`, `Izin/Sakit/Cuti`, `Alpha`, `Total Jam Kerja`) + Tabel Rekap per Pegawai + tombol **Export CSV**.

## Komponen, State, & Aksesibilitas
- Memakai ulang komponen atomic & molecule existing (`PageHeader`, `Tabs`, `SearchInput`, `Pagination`, `EmptyState`, `Skeleton`, `AlertBanner`, `Modal`, `ConfirmDialog`, `Badge`, `Button`, `Card`, `Input`, `Select`, `Switch`).
- Seluruh angka NIP, tanggal, durasi, dan metrik memakai `tabular-nums`; seluruh state loading/empty/error terdefinisi.
