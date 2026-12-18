# ADR-014: Pengiriman Password Email (Fallback Default), Ekstensi Skema Pegawai, Import Excel 2-Tahap, & Multi-Logo Perusahaan

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-025 / ARC-018 |
| Tanggal | 2026-12-09 |

## Konteks
Menindaklanjuti kebutuhan transisi dari data manual Excel (`Data Karyawan Juli 2026-seluruh.xlsx`, `ABSENSI KARYAWAN BTL.xlsx`), otomatisasi kredensial akun baru via email, serta kebutuhan aset multi-logo perusahaan (maks. 10MB/file) untuk export dokumen di masa depan.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **Opsi A (Dipilih)**: `nodemailer` (SMTP) + `xlsx` (SheetJS pure JS) + Import 2-Tahap (Preview/Apply) + Array `logos` di `CompanyProfile` | Kompatibel dengan `@yao-pkg/pkg` (tanpa native addon), admin bisa verifikasi & mapping nama sebelum simpan, email gagal tidak memblokir pembuatan akun berkat fallback password default | Payload preview untuk 250+ pegawai/31 hari perlu dijaga tetap ringkas | SMTP tidak aktif di lokal → tertangani oleh fallback password default |
| **Opsi B**: Langsung simpan Excel saat upload + tolak user jika SMTP gagal | Lebih sedikit endpoint | Tidak ada kesempatan memperbaiki nama pegawai yang typo/tanpa spasi di `ABSENSI KARYAWAN BTL.xlsx`; akun gagal dibuat jika SMTP down | Data absensi salah masuk atau terlewat |

## Keputusan
Memilih **Opsi A** untuk seluruh 4 fitur dengan rincian kontrak di bawah.

## Desain

### 1. Pengiriman Password Acak ke Email (`nodemailer`)
- Helper baru `src/helper/mail.helper.ts` membaca konfigurasi `env.SMTP_*` yang sudah ada di `src/config/env.ts`.
- `POST /api/users` & `POST /api/employees` (objek `createAccount`) menerima `sendRandomPasswordEmail?: boolean`.
- Jika `sendRandomPasswordEmail: true`:
  - `email` wajib diisi; `password` (password default fallback) wajib diisi minimal 6 karakter.
  - Backend menghasilkan password acak 12 karakter (`crypto.randomBytes`) lalu mencoba mengirim email kredensial via SMTP.
  - Jika berhasil → simpan hash password acak, kembalikan `emailSent: true`.
  - Jika SMTP belum dikonfigurasi atau gagal kirim → simpan hash `password` (fallback default), kembalikan `emailSent: false` dan `emailError` agar UI menampilkan notifikasi peringatan.

### 2. Ekstensi Skema `Employee` (`src/models/employee/employee.model.ts`)
Menambahkan field opsional (kompatibel mundur) sesuai `Data Karyawan Juli 2026-seluruh.xlsx` & `ABSENSI REKAP KARYAWAN SELURUH CABANG.xlsx`:
- `nikKtp`, `gender` (`'male' | 'female'`), `birthPlace`, `birthDate`, `rankGrade`, `educationLevel`, `educationMajor`, `motherName`, `bloodType`
- `addressDetail`: `{ street, rt, rw, village, district, postalCode }`
- `contractDate`, `honorDate`, `capegDate`, `permanentDate`
- `bankAccountNumber`, `maritalTaxStatus`
- `employmentStatus` diperluas menjadi: `'permanent' | 'contract' | 'intern' | 'honor' | 'capeg' | 'director' | 'inactive'`.

### 3. Import Excel 2-Tahap (`xlsx`)
- **Pegawai**:
  - `POST /api/employees/import/preview` (multipart `.xlsx`, maks 10MB) → parsing header dinamis dari `Data Karyawan Juli 2026-seluruh.xlsx` atau template standar, mengembalikan `rows`, `missingMasters` (`departments`, `positions`, `locations`), dan `summary`.
  - `POST /api/employees/import/apply` → auto-create Master Data yang belum ada (jika `autoCreateMasters: true`), upsert `Employee`, serta opsional membuat `Users` (mematuhi `userQuota` & `employeeQuota`).
- **Absensi Harian**:
  - `POST /api/attendance/logs/import/preview` (multipart `.xlsx`, maks 10MB, opsional `year`) → mendukung format matriks `ABSENSI KARYAWAN BTL.xlsx` (`Dari DD-MM-YYYY...`, kolom `DD/MM`, normalisasi nama `Nama(1)` untuk pencocokan ke `Employee`) & template datar. Pemetaan kode: `TL` → `present` (`workMode: 'wfa'`, `notes: 'Tugas Luar'`), `S` → `sick`, `I` → `excused`, `C` → `leave`, `TK` → `absent`.
  - `POST /api/attendance/logs/import/apply` → upsert `AttendanceLogModel` per `(idUser, date)`.

### 4. Multi-Logo Perusahaan (`CompanyProfileModel`)
- Tambah sub-dokumen `logos`: `[{ _id, label, url, fileName, mimeType, sizeBytes, isPrimary, uploadedAt }]`.
- Endpoint:
  - `POST /api/settings/company-profile/logos` (multipart, maks 10MB/file, PNG/JPG/JPEG/WebP/SVG, simpan di `uploads/company-logos/`)
  - `PATCH /api/settings/company-profile/logos/:logoId` (ubah `label` / `isPrimary`)
  - `DELETE /api/settings/company-profile/logos/:logoId` (hapus dari DB & file lokal)

## Konsekuensi
- **Positif**: Data historis karyawan & absensi dapat dimigrasi dengan aman; password acak aman dikirim via email namun tidak memblokir operasional jika SMTP belum siap.
- **Negatif / Utang Teknis**: Menambah 2 dependency baru di `hr-backend` (`nodemailer`, `xlsx`, serta `@types/nodemailer`).

## Catatan untuk Security & QC
- **Titik sensitif**: Validasi tipe & ukuran file upload (maks 10MB, hanya MIME/ekstensi yang diizinkan, sanitasi nama file); jangan pernah mengembalikan password acak atau fallback plaintext di response API.
- **Skenario kritis**: Upload file >10MB ditolak 400; import pegawai saat kuota penuh tidak melewati batas SaaS; baris absensi untuk pegawai tanpa `idUser` ditandai jelas di preview.
