# UI-031: Revisi Payroll — `CurrencyInput` Global, Simulasi Detail, Struk Payroll, & Approval THR/Reimbursement

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | Revisi User (`DES-033`) |
| Tiket | DES-033 |
| Update | 2026-12-11 |

## 1. Atom Baru: `CurrencyInput` (`src/components/atoms/CurrencyInput.tsx`)
- **Mode `currency` (default):** Prefix `Rp` di kiri (`bg-surface/80 border-r border-border text-neutral/70`), input terformat pemisah ribuan `.` (mis. `10.000.000`) dengan `tabular-nums`, tetap memancarkan angka numerik mentah ke state/form.
- **Mode `percent`:** Suffix `%` di kanan (`bg-surface/80 border-l border-border`), mendukung desimal (mis. `2.5` atau `2,5`), tanpa prefix `Rp`.

## 2. Simulasi Detail di Modal Struktur Gaji (`303`)
- Tambahkan kontrol simulasi mini di atas panel ringkasan: `Simulasi Hari Hadir` (default `22`) dan `Simulasi Alpha` (default `0`).
- Tampilkan **Struk Simulasi Detail**:
  - Baris **Pendapatan (+)**: Gaji Pokok + tiap Tunjangan aktif beserta tag `[Pajak]` / `[Non-Pajak]` dan keterangan rumus (mis. `10% × Gaji Pokok` atau `22 hr × Rp 50.000`).
  - Baris **Potongan (-)**: tiap Potongan aktif (termasuk yang bertipe `%` dari Gaji Pokok!) + Potongan Alpha (jika > 0) + Estimasi BPJS Karyawan + Estimasi PPh 21.
  - Ringkasan akhir: `Total Bruto`, `Bruto Kena Pajak`, `Total Potongan & Pajak`, dan sorotan **`Estimasi Take-Home Pay`**.

## 3. Modal Rincian Proses Payroll (`301`) → Popup Struk Gaji
- **Modal Level 1 (`Rincian Payroll`):** 4 KPI ringkas di atas + daftar pegawai ringkas hanya 3 kolom: **Pegawai (Nama + NIP)**, **Take-Home Pay (`tabular-nums`)**, dan **Aksi (`Detail Struk`)**.
- **Modal Level 2 (`Struk Gaji Pegawai`):** Popup terpisah berbentuk **Struk / Slip Resmi** (header periode, info pegawai & kehadiran `Hadir / Alpha / Lembur`, 2 blok rapi `Pendapatan (+)` dan `Potongan, BPJS & PPh 21 (-)`, serta kotak sorotan `Take-Home Pay`).

## 4. THR & Bonus (`306`) + Pengaturan Approval
- **Generate THR Massal:** Tambahkan banner/deskripsi jelas bahwa THR dihitung dari Gaji Pokok pada Struktur Gaji (`303`), dan laporkan jumlah pegawai yang dilewati jika belum memiliki Struktur Gaji.
- **Alur Status THR/Bonus:** `Draft` → tombol `Ajukan` (`Menunggu Approval`) → `Disetujui` / `Ditolak` (dengan alasan) → `Dibayar`. Pada modal Tambah THR/Bonus tersedia 2 tombol aksi: **`Simpan Draft`** dan **`Ajukan Approval`**.
- **Pengaturan Approval (`ApprovalSettingsPage`):** Tambahkan kartu konfigurasi jabatan approver untuk **`Reimbursement (305)`**, **`THR & Bonus (306)`**, dan **`Proses Payroll (301/307)`**, agar hak approve (`canApprove.reimbursement`, `canApprove.thr`, `canApprove.payroll`) dikendalikan secara eksplisit seperti modul Absensi.
