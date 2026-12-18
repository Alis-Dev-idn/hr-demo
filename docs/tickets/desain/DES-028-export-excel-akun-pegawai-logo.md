# DES-028: Desain Export Excel Akun Pegawai Baru (Freeze Header, Warna, & Logo Perusahaan)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 14:05 |

## Tugas
Merancang tata letak, skema warna, freeze header, kolom nomor, dan penyisipan logo perusahaan pada hasil export Excel (`.xlsx`) daftar akun user baru setelah import pegawai bersama pembuatan akun, yang digenerate oleh `hr-worker` melalui endpoint baru di `hr-backend`.

## Referensi
- Kode terkait: `hr-frontend/src/features/employees/EmployeeExcelImportModal.tsx`, `hr-worker/employee_worker.py`, `hr-backend/src/modules/employee/employee.route.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Scope target export Excel | Khusus export Excel Akun Pegawai Baru (`akun-pegawai-import-*.xlsx`) setelah import pegawai + buat user | user |
| 2026-12-09 | Sumber logo perusahaan | Logo Utama (`isPrimary`) dari Profil Perusahaan (`/settings/company`), fallback ke logo default aplikasi (`assets/img/logo.png`) | user |
| 2026-12-09 | Skema warna header & kolom nomor | Header hijau tua (`#155E3B`) teks putih; kolom `No` tint hijau muda (`#ECFDF5`) | user |
| 2026-12-09 | Arsitektur generate Excel | Gunakan `hr-worker` (Python `openpyxl`) + endpoint baru di `hr-backend`, lalu diunduh oleh `hr-frontend` | user |

<!-- Level: standar — mencakup desain dokumen Excel + endpoint worker baru lintas hr-worker, hr-backend, dan hr-frontend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-028 | done | `UI-026` disetujui |
| 2 | Software Engineer | SE-041 (BE) & SE-059 (FE) | done | Build BE, FE, & Python worker hijau |

Jalur: Penyesuaian Fitur (Designer → SE) · Level: standar · Mode: lanjut-terus
Dilewati: QC (sesuai `project.md`: unit test & QC diabaikan, SE verifikasi build hijau)

## Kriteria Selesai
- [x] Spesifikasi `UI-026` tertulis lengkap di `hr-frontend/docs/design/UI-026-export-excel-akun-pegawai-logo.md` dan terdaftar di `_index.md`.
- [x] Struktur baris judul, logo perusahaan, freeze header, warna kolom `No` & header tabel, serta state tombol download di FE terdefinisi jelas tanpa ambiguitas.
- [x] Tiket handoff SE dibuat di `hr-backend` (`SE-041`) dan `hr-frontend` (`SE-059`).

## Checklist Pengerjaan
- [x] Susun spesifikasi `UI-026` (layout sheet Excel, logo, warna, freeze pane, lebar kolom, dan state tombol download di modal).
- [x] Daftarkan `UI-026` di `docs/design/_index.md`.
- [x] Buat tiket handoff SE & tutup `DES-028`.

## Log Progres
- 2026-12-09 14:05 — `UI-026` selesai disusun & didaftarkan. Tiket `SE-041` (BE) & `SE-059` (FE) dibuat. `DES-028` ditutup (`done`).
- 2026-12-09 14:03 — Tiket `DES-028` dibuat (`in-progress`) setelah Klarifikasi Awal Terpadu selesai. Level: `standar`.

## Hasil
- Ringkasan: Spesifikasi desain dokumen Excel (`UI-026`) untuk daftar akun pegawai baru telah disusun dengan kop logo perusahaan, freeze header `#155E3B`, kolom `No` tint `#ECFDF5`, dan state tombol download di FE.
- Artefak: `hr-frontend/docs/design/UI-026-export-excel-akun-pegawai-logo.md`
- Verifikasi: n/a — dokumen desain
- Handoff: `SE-041` (`hr-backend`) & `SE-059` (`hr-frontend`)
