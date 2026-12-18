# UI-011: Modul Absensi Batch 1 (`401` Log Absensi, `402` Shift & Jadwal, `406` Kalender Libur)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung ([DES-011](../tickets/desain/DES-011-absensi-batch1-ui.md)) |
| Tiket | [DES-011](../tickets/desain/DES-011-absensi-batch1-ui.md) |
| Update | 2026-12-06 |

## Tujuan & Pengguna
- **Pengguna**:
  1. **Pegawai / Staff**: Melakukan *Clock-In* & *Clock-Out* harian, melihat jam shift aktifnya hari ini, serta memantau riwayat log absensi dan kalender hari libur.
  2. **Admin / SuperAdmin**: Mengatur master **Shift & Jadwal** (`402`) beserta penugasan shift ke user, mengelola **Kalender Libur** (`406`), serta memantau, memfilter, dan mengoreksi/menambah **Log Absensi** (`401`) seluruh user dalam lingkup tenant-nya.
- **Perangkat & Konteks**: Desktop kantor (1280px+) untuk rekap & pengelolaan jadwal, serta mobile (375px+) untuk *Clock-In / Clock-Out* cepat.

## Arah Kreatif
- **Konsep visual**: *Papan waktu kerja yang jernih dan taktis — aksi Clock-In/Out tampil sebagai kartu fokus utama dengan jam langsung (`tabular-nums`), diikuti data terstruktur tanpa noise.*
- **Mood**: presisi, responsif, ringan, tepercaya, tenang.
- **Referensi**: Rippling / Gusto *Time & Attendance* (hero clock card dengan status shift aktif + tabel log berstatus badge warna semantik).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A — Dedicated Submenu Pages + Hero Clock Card** | Grup Sidebar **"Absensi & Cuti"** dengan 3 rute terpisah (`/attendance/logs`, `/attendance/shifts`, `/attendance/holidays`) sesuai kode permission `401`, `402`, `406`. Halaman Log memiliki Hero Clock-In/Out Card + KPI ringkas + tabel log. | Selaras 1:1 dengan `PermissionSubMenuCode` & `PermissionRoute`; mudah dikembangkan ke Batch 2 (`403`, `404`, `405`). | User berpindah rute antar submenu lewat Sidebar. | **Dipilih** — paling bersih dan sesuai arsitektur RBAC per submenu. |
| **B — Single Page Tabs** | Semua `401`, `402`, `406` digabung dalam satu halaman `/attendance` bertab. | Tidak perlu klik Sidebar untuk pindah fitur. | Halaman terlalu berat, URL tidak mencerminkan submenu RBAC. | **Ditolak** — kurang skalabel saat Batch 2 masuk. |

## User Flow
```mermaid
flowchart TD
  A[Buka Sidebar: Absensi & Cuti] --> B{Pilih Submenu}
  B -- 401 Log Absensi --> C[Lihat Hero Clock Card + KPI + Tabel Log]
  C --> D{Sudah Clock-In hari ini?}
  D -- Belum --> E[Klik Clock In -> Simpan waktu & hitung Hadir/Terlambat]
  D -- Sudah, belum Clock-Out --> F[Klik Clock Out -> Hitung durasi kerja]
  C --> G[Admin: Klik Input/Koreksi Absensi -> Modal Form]
  B -- 402 Shift & Jadwal --> H[Tab Master Shift | Tab Penugasan Shift User]
  H --> I[Tambah/Edit Shift: jam masuk, pulang, toleransi, hari kerja]
  H --> J[Assign Shift ke User]
  B -- 406 Kalender Libur --> K[Filter Tahun -> Daftar Hari Libur Nasional/Perusahaan]
  K --> L[Tambah/Edit/Hapus Hari Libur]
```

## Layout & Wireframe

### 1. Sidebar — Grup Baru **"Absensi & Cuti"** (`400`)
- Ditampilkan bila `hasAnyMenuPermission(user, [401, 402, 406])` bernilai `true`.
- Submenu berurutan:
  - `Log Absensi` (`/attendance/logs`, ikon `Clock`) — butuh `401:READ`
  - `Shift & Jadwal` (`/attendance/shifts`, ikon `CalendarClock`) — butuh `402:READ`
  - `Kalender Libur` (`/attendance/holidays`, ikon `CalendarDays`) — butuh `406:READ`

### 2. `AttendanceLogPage` (`/attendance/logs` — `401`)
Titik fokus: **Hero Clock-In/Out Card** di bagian atas halaman.
```text
+-----------------------------------------------------------------------+
| Log Absensi                                      [+ Catat Absensi]    |
+-----------------------------------------------------------------------+
| [Hero Card: Hijau/Surface]                                            |
| Shift Hari Ini: Reguler (08:00 - 17:00)  |  08:04:12 WIB (live)       |
| Status: Belum Clock In / Sudah Masuk 08:02   [ Clock In ] / [Clock Out]|
+-----------------------------------------------------------------------+
| [Hadir: 18]   [Terlambat: 2]   [Cuti/Izin: 1]   [Alpha: 0]           |
+-----------------------------------------------------------------------+
| [Cari user...] [Dari Tgl] [Sampai Tgl] [Status v]                     |
| Tabel: Pengguna | Tanggal | Shift | Masuk | Pulang | Durasi | Status  |
+-----------------------------------------------------------------------+
```

### 3. `ShiftSchedulePage` (`/attendance/shifts` — `402`)
Titik fokus: **Compact Segmented Tabs** (`Master Shift` | `Penugasan User`).
- **Tab Master Shift**: Grid kartu atau tabel shift berisi Nama Shift, Jam (`08:00 - 17:00`), Toleransi (`15 mnt`), Hari Kerja (pill `Sen`–`Min`), Status (`Aktif`/`Nonaktif`), serta aksi Edit/Hapus.
- **Tab Penugasan User**: Tabel user beserta shift aktifnya + tanggal efektif, dengan tombol `Atur Shift` (Modal pilih user + shift + tanggal efektif).

### 4. `HolidayCalendarPage` (`/attendance/holidays` — `406`)
- `PageHeader` + tombol `+ Tambah Hari Libur` (butuh `406:CREATE`).
- Filter tahun (`Select`, mis. `2025`, `2026`, `2027`) + filter jenis (`Semua`, `Nasional`, `Perusahaan`).
- Daftar kartu/tabel tanggal libur berurutan kronologis dengan badge jenis (`Nasional` = `secondary`, `Perusahaan` = `primary`), nama libur, dan aksi Edit/Hapus (`406:UPDATE`/`DELETE`).

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `PageHeader`, `Tabs`, `SearchInput`, `Pagination`, `EmptyState`, `AlertBanner` | Molecule | Pakai ulang | `segmented` (Tabs) | Token existing | `font-display` | Token existing |
| `Badge`, `Button`, `Card`, `Input`, `Select`, `Switch`, `Skeleton` | Atom | Pakai ulang | `primary`, `secondary`, `tertiary`, `neutral` | `rounded-xl` / `rounded-full` | `tabular-nums` untuk jam/tanggal/durasi | Token semantik |
| `Modal`, `ConfirmDialog`, `Sidebar` | Organism | Pakai ulang | Default | `rounded-2xl` | Token existing | Token existing |

## State & Interaksi
| Elemen | Default | Hover | Focus | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|
| Tombol `Clock In` / `Clock Out` | `bg-primary text-white` / `bg-secondary text-white` | Hover darken | `ring-2` | Setelah selesai Clock-Out hari ini | Spinner `Menyimpan...` | — | `AlertBanner` error | `AlertBanner` sukses + kartu & tabel refresh |
| Tabel Log / Shift / Libur | Baris bersih `hover:bg-surface/40` | Highlight halus | Keyboard focus | — | 5 baris `Skeleton` | `EmptyState` dengan ikon & ajakan aksi | `AlertBanner` + tombol `Coba Lagi` | Feedback banner |

## Motion & Micro-interaction
- **Kartu & Modal**: `animate-card-enter` (250ms `ease-out`) dan `animate-dialog-enter` (200ms `ease-out`).
- **Indikator status aktif**: dot hijau `bg-tertiary` untuk shift/absensi aktif; versi `prefers-reduced-motion` otomatis menonaktifkan animasi.

## Signature Detail
- **Live Attendance Clock Strip**: Jam berjalan real-time berformat `tabular-nums` di dalam kartu *Clock-In/Out* yang otomatis menampilkan shift user hari ini (atau keterangan *Hari Libur* jika tanggal tersebut terdaftar di Kalender Libur `406`).

## Microcopy (ID & EN)
Seluruh label navigasi, judul halaman, tombol `Clock In` / `Clock Out`, status absensi (`Hadir`, `Terlambat`, `Izin`, `Sakit`, `Cuti`, `Alpha`), nama hari kerja, dan pesan validasi disediakan lengkap di `src/config/i18n/id.ts` dan `en.ts`.

## Responsif
- **Mobile (`375px`)**: Hero Clock Card menumpuk vertikal dengan tombol `Clock In / Out` lebar penuh (`w-full sm:w-auto`); tabel log/shift/libur berubah menjadi kartu ringkas (`md:hidden`).
- **Tablet (`768px`)**: Filter sejajar horizontal; KPI 2x2 grid.
- **Desktop (`1280px+`)**: KPI 4 kolom sejajar; tabel penuh dengan `overflow-x-auto`.

## Aksesibilitas
- Target sentuh tombol minimal `40px–44px`, `focus-visible` ring terlihat, status absensi selalu menyertakan teks badge (bukan warna saja), dan `aria-label` pada seluruh tombol ikon.

## Catatan untuk Architect & Software Engineer
- Rute FE: `/attendance/logs` (`401`), `/attendance/shifts` (`402`), `/attendance/holidays` (`406`) dilindungi oleh `PermissionRoute`.
- Di `hr-backend`, pastikan `ownerId` pada Shift, Penugasan Shift, Kalender Libur, dan Log Absensi terisolasi per tenant (`Admin`) pada mode `saas` dan global (`null`) pada mode `standalone`.
