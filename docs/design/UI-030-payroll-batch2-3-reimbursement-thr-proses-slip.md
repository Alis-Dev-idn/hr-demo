# UI-030: Payroll & Kompensasi Batch 2 & 3 (`305` Reimbursement, `306` THR/Bonus, `301` Proses, `307` Approval, `302` Slip Gaji)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | Klarifikasi Terpadu User (`DES-032`) |
| Tiket | DES-032 |
| Update | 2026-12-11 |

## 1. Tujuan & Pengguna
- **Pengguna:** Pegawai (mengajukan `305` Reimbursement & melihat `302` Slip Gaji pribadi), Approver/Finance (`307` Approval Payroll & approval `305`), dan HR/Finance Admin (`306` THR/Bonus & `301` Proses Payroll).

## 2. Arah Kreatif & Konsep Terpilih
- Melanjutkan bahasa visual **UI-029**: angka finansial `tabular-nums`, pemisahan semantik `+` (`primary`) dan `-` (`danger`), status alur menggunakan `Badge` konsisten (`draft` → `secondary`, `pending_approval` → `secondary`, `approved` → `primary`, `rejected` → `danger`/`secondary`).
- **Signature Detail:**
  - Pada **`301` Proses Payroll** & **`307` Approval Payroll**: kartu ringkasan *Payroll Run* menampilkan 4 metrik utama (`Total Pegawai`, `Total Bruto`, `Total Potongan + Pajak/BPJS`, `Total Take-Home Pay`) sebelum tabel rincian per pegawai.
  - Pada **`302` Slip Gaji**: tampilan Slip Gaji terformat rapi seperti dokumen resmi (header perusahaan, periode, tabel 2 kolom Pendapatan vs Potongan, Take-Home Pay tebal, dan tombol **Cetak / Simpan PDF**).

## 3. Rancangan Layar
1. **`/payroll/reimbursements` (`305`):**
   - `Tabs`: `Pengajuan Saya / Daftar Klaim` | `Menunggu Persetujuan` (jika punya akses `UPDATE`).
   - Modal `+ Ajukan Reimbursement`: `AsyncSelect` Pegawai (otomatis terisi jika user pegawai), `<Select>` Kategori (`Transport`, `Kesehatan`, `Makan`, `Perlengkapan`, `Lainnya`), `DatePicker` Tanggal, `Input` Nominal (Rp), `Input` Keterangan, dan upload bukti (menggunakan `/api/employees/upload` → `fileId` + preview `/api/files/:fileId`).
2. **`/payroll/thr-bonus` (`306`):**
   - `PageHeader` + tombol `+ Tambah THR / Bonus` dan `Generate THR Massal`.
   - Tabel daftar THR/Bonus: Pegawai, Jenis (`THR` / `Bonus`), Judul/Periode, Nominal (`tabular-nums`), Status (`Draft` / `Disetujui` / `Dibayar`), Aksi (`Setujui`, `Hapus`).
3. **`/payroll/process` (`301`):**
   - Panel/Modal `+ Buat Proses Payroll`: pilih `Bulan`, `Tahun`, `Periode Cut-off Mulai` & `Selesai` (`DatePicker`), opsi sertakan `Reimbursement disetujui` & `THR/Bonus disetujui`.
   - Daftar Payroll Run + Detail Payroll Run: ringkasan 4 KPI + tabel rincian gaji per pegawai (Gaji Pokok, Tunjangan, Lembur, Reimbursement/THR, Potongan Absensi, BPJS, PPh 21, Take-Home Pay) + tombol `Hitung Ulang` (saat `draft`) dan `Ajukan Approval` (`draft` → `pending_approval`).
4. **`/payroll/approvals` (`307`):**
   - `Tabs`: `Menunggu Approval` | `Riwayat Approval`.
   - Kartu/tabel Payroll Run dengan tombol `Tinjau & Proses` → Modal ringkasan + rincian pegawai + tombol `Setujui & Terbitkan Slip Gaji` atau `Tolak (Alasan)`.
5. **`/payroll/payslips` (`302`):**
   - Filter Bulan & Tahun + `SearchInput` (untuk admin).
   - Tabel Slip Gaji (Periode, Pegawai, Bruto, Total Potongan, PPh 21, Take-Home Pay, Aksi `Lihat / Cetak`).
   - Modal Preview Slip Gaji dengan area `print:block` + tombol `Cetak / PDF`.

## 4. State, Responsif & Aksesibilitas
- Semua tabel mendukung mobile card layout otomatis; state loading (`Skeleton`), empty (`EmptyState`), error (`AlertBanner`), sukses (`notify.success`), dan RBAC (`hasPermission`) ditangani seragam.
