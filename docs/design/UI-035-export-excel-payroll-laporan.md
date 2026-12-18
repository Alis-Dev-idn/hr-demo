# UI-035: Export Excel Detail Proses Payroll, Laporan Pegawai, & Laporan Payroll

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-038 (User langsung) |
| Tiket | DES-038 |
| Update | 2026-12-15 |

## Tujuan & Pengguna
Memudahkan HR/Admin/Finance mengunduh data **Detail Proses Payroll**, **Laporan Pegawai**, dan **Laporan Payroll** dalam format `.xlsx` yang rapi (kop perusahaan, logo, header beku, angka terformat) untuk keperluan audit, arsip, dan pelaporan manajemen melalui `hr-worker`.

## Arah Kreatif
- Konsep visual: Konsisten dengan pola `AttendanceReportPage` — tombol aksi sekunder yang tenang namun jelas dikenali lewat ikon `FileSpreadsheet`, terintegrasi di `PageHeader` agar tidak menambah beban visual pada area filter maupun tabel.
- Mood: Profesional, konsisten, presisi, responsif.
- Referensi: `AttendanceReportPage` (`SE-121`) dan `report_export_worker.py` (`SE-088`).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A — Tombol `PageHeader` + Toast Progress (Konsisten) | Menempatkan tombol `Export Excel` (`variant="secondary"`, ikon `FileSpreadsheet`) di slot `action` pada `PageHeader` tiap halaman, dengan loading spinner inline + toast progress worker | Konsisten 100% dengan `AttendanceReportPage` & `EmployeesPage`; mudah ditemukan di atas layar desktop & mobile | Pada `PayrollProcessDetailPage` yang sudah punya tombol edit/approval, perlu `flex-wrap` | **Dipilih** — konsisten dengan design system yang ada (`03-desain-ui.md` Adaptif) |
| B — Tombol di `CardToolbar` tabel | Menempatkan tombol export di toolbar atas tabel | Dekat dengan data tabel | Tidak konsisten dengan `AttendanceReportPage` (`PageHeader` action); kurang terlihat saat ringkasan KPI panjang | Ditolak |

## User Flow
```mermaid
flowchart TD
  A[User klik tombol Export Excel] --> B{Data tersedia?}
  B -- Tidak --> C[Tombol disabled, tidak dapat diklik]
  B -- Ya --> D[State loading aktif + tampil toast progress]
  D --> E[BE enqueue job ke Redis -> hr-worker proses Excel]
  E --> F{Job selesai?}
  F -- Sukses --> G[Download file .xlsx otomatis + toast sukses]
  F -- Gagal / Timeout --> H[Toast error informatif + tombol kembali normal]
```

## Layout & Wireframe
1. **Detail Proses Payroll (`PayrollProcessDetailPage`)**:
   - Letak di `PageHeader.action` (`flex flex-wrap items-center gap-2`), ditempatkan setelah tombol `Kembali` dan sebelum tombol aksi edit/approval (`Hitung Ulang`, `Edit`, `Ajukan Approval`), saat `!isEditing`.
   - `disabled={!run || slips.length === 0 || isExportingExcel}`.
2. **Laporan Pegawai (`EmployeeReportPage`)**:
   - Letak di `PageHeader.action` sebagai aksi tunggal di kanan header.
   - `disabled={!report || report.summary.totalEmployees === 0 || isExportingExcel}`.
3. **Laporan Payroll (`PayrollReportPage`)**:
   - Letak di `PageHeader.action` sebagai aksi tunggal di kanan header.
   - `disabled={!report || report.summary.slipCount === 0 || isExportingExcel}`.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Button` + `FileSpreadsheet` (`lucide-react`) | atom | Pakai ulang | `secondary` | `h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm`, gap `gap-2` / `mr-1.5` | `font-medium` | Token `secondary` (`surface` / `border` / `neutral`) |
| `PageHeader` | molecule | Pakai ulang | default | Slot `action` | Sesuai `PageHeader` | Sesuai token |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| Tombol `Export Excel` | `variant="secondary"`, ikon `FileSpreadsheet` + label `Export Excel` | Surface tint halus sesuai `Button` | `focus-visible` ring token `primary` | `active:scale-95` sesuai `Button` | Opacity redup, cursor `not-allowed` saat data kosong atau proses export berjalan | `isLoading={true}`, `loadingText="Menyiapkan..."`, spinner aktif | Tombol `disabled` bila jumlah data = 0 | Toast error via `notify.error` dengan pesan dari API/worker | Unduh `.xlsx` otomatis + toast `notify.success` |

## Motion & Micro-interaction
- Menggunakan transisi bawaan `Button` (`transition-colors`, `active:scale-95`, durasi 150ms) dan spinner `isLoading`.
- Menghormati `prefers-reduced-motion` melalui utility `motion-reduce:` bawaan `Button`.

## Signature Detail
- Umpan balik progres real-time via toast (`notify.info` / progress polling 1 detik `pollAsyncJobUntilDone`) hingga file `.xlsx` terunduh otomatis, menyamakan pengalaman export worker di seluruh aplikasi.

## Microcopy
| Kunci | Teks |
|---|---|
| Label tombol | `Export Excel` |
| Loading text | `Menyiapkan...` |
| Toast mulai | `Menyiapkan file Excel...` |
| Toast sukses | `File Excel berhasil diunduh` |
| Toast gagal | Pesan error API atau `Gagal mengekspor data ke Excel` |

## Responsif
- Mobile (375px): `PageHeader` menyusun `action` rata kanan / wrap rapi (`flex-wrap`), tombol `h-9 px-3 text-xs`.
- Tablet (768px) & Desktop (1280px+): Tombol `sm:h-10 sm:px-4 sm:text-sm` sejajar di kanan `PageHeader`.

## Aksesibilitas
- Menggunakan elemen `<button>` semantik melalui komponen `Button`, ikon diberi `aria-hidden="true"`, teks label eksplisit `Export Excel`, serta `disabled` attribute saat data kosong/loading.

## Spesifikasi Struktur Excel (`hr-worker`)
Semua file `.xlsx` menggunakan kop & logo perusahaan (`_load_company_header_info`), header tabel berwarna primary (`#155E3B`), freeze panes di bawah header tabel, border tipis (`#D1DBD5`), format angka `#,##0` untuk nominal Rupiah, dan auto-fit lebar kolom:
1. **Detail Proses Payroll (`payroll_run_export`)**:
   - **Sheet 1: `Ringkasan Payroll`** — Info periode, tanggal cut-off, status, penanggung jawab, catatan, dan ringkasan KPI (Jumlah Pegawai, Total Bruto, PPh 21, BPJS Pegawai, BPJS Perusahaan, Take Home Pay).
   - **Sheet 2: `Rincian Slip Pegawai`** — Kolom: `No`, `NIP`, `Nama Pegawai`, `Departemen`, `Jabatan`, `Hadir`, `Terlambat`, `Gaji Pokok`, `Tunjangan`, `Lembur`, `Reimbursement`, `THR/Bonus`, `Total Bruto`, `PPh 21`, `BPJS Pegawai`, `Potongan Lain`, `Total Potongan`, `Take Home Pay`, `Status`, dilengkapi baris `TOTAL`.
2. **Laporan Pegawai (`employee_report_export`)**:
   - **Sheet 1: `Ringkasan & Departemen`** — KPI Kepegawaian (Total, Aktif, Nonaktif, Laki-laki, Perempuan, Jam Fleksibel), Rekap per Departemen, dan Rekap Status Kepegawaian.
   - **Sheet 2: `Daftar Pegawai`** — Semua pegawai sesuai filter aktif (tanpa terpotong paginasi tabel UI): `No`, `NIP`, `Nama Lengkap`, `Departemen`, `Jabatan`, `Lokasi Kerja`, `Status`, `Jenis Kelamin`, `Tgl Masuk`, `Jam Fleksibel`, `Email`, `Telepon`.
3. **Laporan Payroll (`payroll_report_export`)**:
   - **Sheet 1: `Ringkasan & Departemen`** — KPI Payroll (Total Slip, Terbit, Draft, Total Gaji Pokok, Total Bruto, PPh 21, BPJS Pegawai, BPJS Perusahaan, Potongan Lain, Total Take Home Pay), Rekap per Departemen, dan Tren Bulanan.
   - **Sheet 2: `Rincian Slip`** — Semua slip sesuai filter aktif (tanpa terpotong paginasi tabel UI): `No`, `Periode`, `NIP`, `Nama Pegawai`, `Departemen`, `Gaji Pokok`, `Penghasilan Bruto`, `PPh 21`, `BPJS Pegawai`, `BPJS Perusahaan`, `Potongan Lain`, `Take Home Pay`, `Status`.

## Catatan untuk Software Engineer
- Tidak perlu token atau komponen baru; gunakan `Button` (`variant="secondary"`) dan `FileSpreadsheet` dari `lucide-react`.
- Pastikan filter aktif pada `EmployeeReportPage` dan `PayrollReportPage` dikirim ke endpoint export agar hasil Excel sesuai filter yang sedang dilihat user.
