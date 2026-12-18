# DES-040: Perbaikan Target Backup/Dump Data Admin Tenant & Layout Modal Master Data

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 10:40 |

## Tugas
1. **Backup / Dump Data (`DataDumpPage`)**: Admin tenant (mode SaaS) tidak bisa melakukan backup karena pilihan user/target tidak tersedia (baik opsi semua data tenant maupun per akun).
2. **Master Data (`MasterDataPage`)**: Modal tambah/edit **Golongan** dan **Lokasi Kerja** memiliki item di dalamnya yang berantakan dan terlalu sempit (termasuk duplikasi blok relasi Departemen/Jabatan Terkait di dalam grid 3 kolom Lokasi Kerja dan ukuran modal `sm` untuk Golongan).

## Referensi
- Requirement: User request langsung (2026-12-18)
- Desain / ADR / API: [UI-037](../../design/UI-037-fix-dump-target-dan-modal-master-data.md)
- Tiket terkait: -

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Tidak ada pertanyaan memblokir | Masalah & ruang lingkup sudah jelas dari riset kode: (1) `DataDumpService` menolak `isActorAdmin()` dan `DataDumpPage` membatasi `allowAllDump` hanya untuk standalone; (2) `MasterDataPage` memiliki modal `size="sm"` untuk `grades` dan duplikasi blok `Departemen Terkait` + `Jabatan Terkait` di dalam `sm:grid-cols-3` pada `locations`. | riset kode |

<!-- Level: standar — perbaikan bug UI & otorisasi lintas FE/BE dengan spesifikasi UI ringkas-adaptif. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-040 | done | Tiket induk & spesifikasi UI-037 |
| 2 | Software Engineer | SE-217 (FE), SE-160 (BE) | done | Selesai & terverifikasi build hijau |

Jalur: Designer → Software Engineer (perbaikan bug + UI) · Level: standar · Mode: lanjut-terus

## Kriteria Selesai
- [x] Spesifikasi UI `UI-037` mendefinisikan ulang pilihan target Backup/Dump Data untuk Admin Tenant (`Semua Data Tenant` + per akun dalam tenant) dan layout/ukuran modal Golongan & Lokasi Kerja.
- [x] `UI-037` terdaftar di `docs/design/_index.md` dengan status `disetujui`.
- [x] Tiket handoff `SE-*` dibuat di `hr-frontend` dan `hr-backend`.

## Checklist Pengerjaan
- [x] Audit `DataDumpPage.tsx`, `data-dump.service.ts`, dan `MasterDataPage.tsx` (read-only)
- [x] Audit `DataDumpPage.tsx`, `data-dump.service.ts`, dan `MasterDataPage.tsx` (read-only)
- [x] Susun `docs/design/UI-037-fix-dump-target-dan-modal-master-data.md`
- [x] Daftarkan `UI-037` di `docs/design/_index.md`
- [x] Buat tiket SE (`SE-217` di `hr-frontend`, `SE-160` di `hr-backend`) dan tutup `DES-040`

## Log Progres
- 2026-12-18 10:40 — `UI-037` selesai dan didaftarkan ke `docs/design/_index.md`. Tiket SE (`SE-217` FE, `SE-160` BE) dibuat; `DES-040` ditutup `done` dan lanjut ke peran Software Engineer.
- 2026-12-18 10:35 — Level: standar — perbaikan bug UI & otorisasi lintas FE/BE. Tiket dibuat `in-progress` setelah membaca `AGENT.md`, `DESIGNER_SKILL.md`, rules `01, 03, 10, 12, 13, 14, 15`, `project.md`, dan audit read-only `DataDumpPage.tsx` + `MasterDataPage.tsx`.

## Hasil
- Ringkasan: Spesifikasi UI-037 disusun dan disetujui untuk perbaikan target Backup/Dump Data Admin Tenant dan layout/ukuran modal Golongan & Lokasi Kerja di Master Data.
- Artefak: `docs/design/UI-037-fix-dump-target-dan-modal-master-data.md`
- Verifikasi: n/a — dokumen desain (`UI-037` & `docs/design/_index.md` sinkron, tanpa perubahan code)
- Handoff: `SE-217` (FE), `SE-160` (BE)
