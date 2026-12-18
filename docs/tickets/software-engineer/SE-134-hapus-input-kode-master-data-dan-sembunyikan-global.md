# SE-134: Hapus Input Kode Saat Tambah Master Data & Tampilkan Nama Saja Secara Global

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-13 |
| Update | 2026-12-13 06:12 |

## Tugas
Menghapus input field `Kode` pada modal tambah baru di `MasterDataPage.tsx` (karena kode dibuat otomatis di backend), menjadikan `code` opsional pada `create*Api` di `settings.api.ts`, serta menghapus tampilan badge `code` departemen pada `DepartmentPerformanceCharts.tsx` agar di luar halaman Master Data hanya menampilkan nama.

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-098-auto-generate-kode-master-data.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-13 | Tampilan kode di luar Master Data | Tampilkan nama saja secara global selain di halaman Master Data | user |

<!-- Level: standar — penyesuaian form MasterDataPage, settings.api.ts, dan chart tooltip -->

## Kriteria Selesai
- [x] Form tambah baru pada `MasterDataPage.tsx` (Departemen, Jabatan, Lokasi Kerja) tidak meminta input `Kode`.
- [x] `DepartmentPerformanceCharts.tsx` hanya menampilkan nama departemen tanpa badge kode.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Jadikan `code?: string` opsional pada `createDepartmentApi`, `createPositionApi`, dan `createLocationApi` di `src/features/settings/settings.api.ts`.
- [x] Sembunyikan input `Kode` saat tambah baru pada `src/pages/MasterDataPage.tsx` (tetap tampil `disabled` saat edit).
- [x] Hapus badge `p.code` pada `src/components/organisms/DepartmentPerformanceCharts.tsx`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error & update `docs/CHANGELOG.md`.

## Log Progres
- 2026-12-13 06:12 — Typecheck & build lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup `done` sesuai `project.md`.
- 2026-12-13 06:09 — Tiket dibuat dari permintaan langsung user (`alur: requirement-change`, `level: standar`).

## Hasil
- Ringkasan: Menghapus input `Kode` saat tambah Master Data di `MasterDataPage.tsx` dan menghapus badge `code` pada `DepartmentPerformanceCharts.tsx` agar di luar Master Data hanya menampilkan nama.
- Artefak: `src/features/settings/settings.api.ts`, `src/pages/MasterDataPage.tsx`, `src/components/organisms/DepartmentPerformanceCharts.tsx`, `docs/CHANGELOG.md`.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
