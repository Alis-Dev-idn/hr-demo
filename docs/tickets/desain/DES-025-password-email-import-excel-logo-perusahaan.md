# DES-025: Desain UI Kirim Password Email, Import Excel Pegawai & Absensi, serta Multi-Logo Perusahaan

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 10:50 |

## Tugas
Merancang spesifikasi UI untuk empat fitur:
1. Opsi kirim password acak ke email pada form Tambah User dan Tambah Pegawai (saat buat akun baru), dengan input password default sebagai fallback.
2. Kelengkapan field Data Karyawan & alur Import Excel Pegawai (2-tahap: Upload & Preview/Mapping termasuk auto-create Master Data & opsi buat akun user).
3. Alur Import Excel Absensi Harian (2-tahap: Upload format matriks BTL / template baku → Preview & Mapping Nama Pegawai → Terapkan).
4. Multi-Logo/Icon pada Profil Perusahaan (upload maksimal 10MB per file, bisa lebih dari 1, label/nama logo, tandai logo utama, preview, hapus).

## Referensi
- Excel sumber: `D:\doc_ibnu\_works\hr-apps\docs\Data Karyawan Juli 2026-seluruh.xlsx`, `ABSENSI KARYAWAN BTL.xlsx`, `ABSENSI REKAP KARYAWAN SELURUH CABANG.xlsx`
- Token & komponen: `src/index.css`, `src/components/{atoms,molecules,organisms}/`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Fallback jika email gagal / SMTP belum siap pada opsi kirim password acak | Tetap berhasil dibuat, tetapi admin menginput password default di form sebagai fallback | User |
| 2026-12-09 | Cakupan field Data Karyawan baru dari Excel | Lengkapi semua field (NIK KTP, Jenis Kelamin, Tempat/Tgl Lahir, Pangkat/Golongan, Pendidikan & Jurusan, Nama Ibu Kandung, Alamat Lengkap RT/RW/Kel/Kec/KodePos, Gol. Darah, Tgl Honor/Capeg/Pegawai/Kontrak, plus No. Rekening & KW/TKW) | User |
| 2026-12-09 | Aturan import Excel Pegawai | Auto-create Master Departemen/Jabatan/Lokasi yang belum ada, tampilkan preview mapping dulu sebelum simpan, buat akun user opsional | User |
| 2026-12-09 | Mekanisme import Absensi Harian BTL | Format matriks BTL dengan tahap Preview & Mapping Nama sebelum diterapkan; TL -> hadir (catatan Tugas Luar); upsert per tanggal | User |
| 2026-12-09 | Penanganan file Rekap Seluruh Cabang | Fokus import absensi harian dulu; Rekap Cabang dijadikan referensi format bulanan (& No. Rekening/KW-TKW masuk profil pegawai) | User |

<!-- Level: penuh — menyentuh autentikasi/password + email, bulk import Excel & skema baru Employee/Attendance, serta multi-upload file 10MB lintas backend & frontend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-025 | done | Tiket induk |
| 2 | Architect | ARC-018 | done | ADR-014 selesai |
| 3 | Software Engineer | SE-038 (BE), SE-056 (FE) | done | Build & typecheck hijau |
Jalur: Fitur baru (tanpa PM, tanpa QC sesuai project.md) · Level: penuh · Mode: lanjut-terus
Dilewati: PM, Security, QC — sesuai permintaan peran `[Desainer, Architect, Software Engineer]` & aturan `project.md`.

## Kriteria Selesai
- [ ] Spesifikasi UI lengkap (`UI-024`) mencakup seluruh 4 fitur, state (default/loading/empty/error/sukses), responsif (375px/768px/1280px+), dan aksesibilitas.
- [ ] `docs/design/_index.md` dan `docs/tickets/_index.md` sinkron.
- [ ] Tiket handoff untuk Architect (`ARC-018`) dibuat sebelum transisi.

## Checklist Pengerjaan
- [ ] Audit komponen & halaman existing (`UsersPage`, `EmployeesPage`, `EmployeeDetailPage`, `AttendanceLogPage`, `CompanyProfilePage`).
- [ ] Tetapkan arah kreatif & eksplorasi konsep UI untuk alur Import Excel 2-tahap dan Multi-Logo Perusahaan.
- [ ] Susun `docs/design/UI-024-password-email-import-excel-logo.md` dan daftarkan di `docs/design/_index.md`.
- [ ] Lakukan Uji Anti-Kaku & buat tiket Architect (`ARC-018`).

## Log Progres
- 2026-12-09 10:50 — Tiket DES-025 dibuat (in-progress) setelah Klarifikasi Awal Terpadu dan commit awal selesai (`hr-backend`: `e2e8b81`, `hr-frontend`: `9c7f6e2`).

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
