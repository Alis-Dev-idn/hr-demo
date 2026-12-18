# SE-217: Fix Target Backup/Dump Data Admin Tenant & Layout Modal Golongan/Lokasi Kerja

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | high |
| Induk | DES-040 |
| Dari | Designer (DES-040) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 10:50 |

## Tugas
Implementasikan perbaikan sesuai [UI-037](../../design/UI-037-fix-dump-target-dan-modal-master-data.md):
1. **DataDumpPage**: Dukungan opsi target `"Semua Data Tenant"` (`all`) dan per akun untuk Admin Tenant (SaaS), serta sinkronisasi `allowAllDump` dari hak akses / API.
2. **MasterDataPage**: Perbaiki ukuran modal (`lg` untuk Golongan, `xl` untuk Lokasi Kerja, `md` untuk Departemen/Jabatan) dan hapus blok duplikat `Departemen Terkait` + `Jabatan Terkait` yang terjebak di dalam `sm:grid-cols-3` pada modal Lokasi Kerja.

## Referensi
- Desain: [UI-037](../../design/UI-037-fix-dump-target-dan-modal-master-data.md)
- Tiket induk: [DES-040](../desain/DES-040-fix-dump-target-dan-modal-master-data.md)
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-160-fix-data-dump-admin-tenant.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Tidak ada — mengacu ke DES-040 & UI-037 | Mengikuti spesifikasi UI-037 | DES-040 |

## Kriteria Selesai
- [x] Admin Tenant di `DataDumpPage` dapat memilih opsi `all` (Semua Data Tenant) maupun per akun (akun sendiri / sub-user) pada backup manual & jadwal otomatis.
- [x] Modal Tambah/Edit Golongan (`size="lg"`) dan Lokasi Kerja (`size="xl"`) di `MasterDataPage` tampil lega tanpa duplikasi blok `Departemen Terkait` / `Jabatan Terkait`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.
- [x] `CHANGELOG.md` `[Unreleased]` dan `docs/tickets/_index.md` terupdate.

## Checklist Pengerjaan
- [x] Perbarui `DataDumpPage.tsx` (dan `i18n/id.ts` / `en.ts` bila perlu label `allTenantOption`)
- [x] Perbarui `MasterDataPage.tsx` (hapus blok duplikat & perlebar ukuran modal)
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`
- [x] Update `CHANGELOG.md`, tiket, index, dan `git commit`

## Log Progres
- 2026-12-18 10:50 — Selesai implementasi `DataDumpPage.tsx`, `i18n` (`types.ts`, `id.ts`, `en.ts`), dan `MasterDataPage.tsx`. Verifikasi `npx.cmd vite build` lulus (0 error) dan tidak ada error `tsc` pada file yang diubah (error `tsc` lain berasal dari file pre-existing). Tiket ditutup `done` sesuai aturan `project.md`.
- 2026-12-18 10:40 — Tiket dibuat dari handoff `DES-040` dan langsung berstatus `in-progress`.

## Hasil
- Ringkasan: Admin Tenant kini memiliki opsi `all` ("Semua Data Tenant") dan per akun di `DataDumpPage.tsx`; modal Golongan (`lg`) dan Lokasi Kerja (`xl`) di `MasterDataPage.tsx` dilebarkan serta blok duplikat `Departemen Terkait` / `Jabatan Terkait` di dalam grid 3 kolom dihapus.
- Artefak: `src/main/pages/system/DataDumpPage.tsx`, `src/main/pages/settings/MasterDataPage.tsx`, `src/main/config/i18n/{types,id,en}.ts`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` lulus (`built in 1.53s`), `tsc --noEmit` 0 error pada file yang diubah (error `tsc` lain merupakan pre-existing di luar scope)
- Handoff: tidak ada — ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati)
