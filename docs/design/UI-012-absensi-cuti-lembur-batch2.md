# UI-012: Modul Absensi Batch 2 (`403` Cuti & Izin, `404` Lembur, `405` Kuota Cuti)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung ([DES-012](../tickets/desain/DES-012-absensi-batch2-ui.md)) |
| Tiket | [DES-012](../tickets/desain/DES-012-absensi-batch2-ui.md) |
| Update | 2026-12-06 |

## Tujuan & Pengguna
- **Pengguna**:
  1. **Pegawai / Staff**: Melihat sisa saldo cutinya (`405`), mengajukan **Cuti & Izin** (`403`), serta mengajukan **Lembur** (`404`) dan memantau status persetujuan (`Pending` / `Approved` / `Rejected`).
  2. **Admin / SuperAdmin**: Mengatur jatah **Kuota Cuti** per user per tahun (`405`), menyetujui atau menolak pengajuan **Cuti & Izin** (`403`) dan **Lembur** (`404`) dengan catatan keputusan.
- **Perangkat & Konteks**: Desktop & mobile (375px–1280px+).

## Arah Kreatif
- **Konsep visual**: *Alur persetujuan yang transparan dan cepat — saldo cuti tampil sebagai meteran ringkas sebelum mengajukan, dan tombol Setujui/Tolak langsung tersedia di baris pengajuan Pending.*
- **Mood**: jelas, akuntabel, tenang, responsif.
- **Referensi**: Melanjutkan bahasa visual [UI-011](UI-011-absensi-shift-kalender-batch1.md) & `QuotaMeter` [UI-010](UI-010-mode-sistem-dan-kuota-user.md).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A — 3 Rute Submenu di Grup Sidebar "Absensi & Cuti"** | Menambahkan `/attendance/leaves` (`403`), `/attendance/overtimes` (`404`), dan `/attendance/leave-quotas` (`405`) di bawah grup Sidebar yang sudah ada. | Konsisten 100% dengan Batch 1 (`UI-011`) dan kontrol RBAC per submenu. | Berpindah rute lewat Sidebar. | **Dipilih** — seragam dengan arsitektur aplikasi. |
| **B — Gabung di Halaman Log Absensi** | Menaruh cuti/lembur sebagai tab di `/attendance/logs`. | Satu halaman. | Membebani halaman Log Absensi dan mengaburkan izin `403/404/405`. | **Ditolak**. |

## User Flow
```mermaid
flowchart TD
  A[Buka Sidebar: Absensi & Cuti] --> B{Submenu}
  B -- 405 Kuota Cuti --> C[Filter Tahun -> Lihat Kuota User + Atur Kuota]
  B -- 403 Cuti & Izin --> D[Lihat Saldo Cuti Pribadi + Tabel Pengajuan]
  D --> E[Ajukan Cuti/Izin -> Status Pending]
  D --> F[Admin: Setujui -> Potong Kuota Cuti & Catat Log Absensi]
  D --> G[Admin: Tolak -> Simpan Alasan Penolakan]
  B -- 404 Lembur --> H[Ajukan Lembur: Tanggal, Jam Mulai-Selesai, Alasan]
  H --> I[Admin: Setujui / Tolak Lembur]
```

## Layout & Wireframe
1. **Sidebar (`Absensi & Cuti`)**: Menambah 3 item setelah `Kalender Libur`:
   - `Cuti & Izin` (`/attendance/leaves`, ikon `CalendarOff`, `403:READ`)
   - `Lembur` (`/attendance/overtimes`, ikon `Timer`, `404:READ`)
   - `Kuota Cuti` (`/attendance/leave-quotas`, ikon `PieChart`, `405:READ`)
2. **`LeaveRequestPage` (`/attendance/leaves` — `403`)**:
   - `PageHeader` + tombol `+ Ajukan Cuti / Izin` (`403:CREATE`).
   - Banner ringkas saldo kuota cuti tahun berjalan milik user (`Terpakai / Total · Sisa X hari`).
   - Filter Status (`Semua`, `Menunggu`, `Disetujui`, `Ditolak`) + Pencarian user (khusus Admin).
   - Tabel/kartu pengajuan dengan tombol aksi `Setujui` & `Tolak` (khusus Admin pada status `pending`, `403:UPDATE`).
3. **`OvertimePage` (`/attendance/overtimes` — `404`)**:
   - `PageHeader` + tombol `+ Ajukan Lembur` (`404:CREATE`).
   - Filter Status & Tanggal.
   - Tabel/kartu lembur menampilkan tanggal, rentang jam (`17:30 – 20:00`), durasi (`2j 30m`), alasan, status, dan tombol `Setujui`/`Tolak` (`404:UPDATE`).
4. **`LeaveQuotaPage` (`/attendance/leave-quotas` — `405`)**:
   - `PageHeader` + tombol `+ Atur Kuota Cuti` (`405:CREATE`).
   - Filter Tahun (`2025`, `2026`, `2027`).
   - Tabel user dengan kolom `User`, `Tahun`, `Total Kuota`, `Terpakai`, `Sisa`, dan tombol `Ubah` (`405:UPDATE`).

## Komponen, State, Motion, Responsif, & Aksesibilitas
- Memakai ulang atom & molecule existing (`PageHeader`, `SearchInput`, `Select`, `Badge`, `Button`, `Card`, `Modal`, `ConfirmDialog`, `EmptyState`, `Skeleton`, `AlertBanner`, `Pagination`).
- Status badge semantik: `pending` = `secondary`, `approved` = `tertiary`, `rejected` = `danger` (`!bg-danger/10 !text-danger !border-danger/25`).
- Semua angka tanggal, jam, durasi, dan hari cuti memakai `tabular-nums`.
- Mobile (`375px`): tabel berubah menjadi daftar kartu ringkas dengan tombol aksi sentuh minimal `36px–44px`.
