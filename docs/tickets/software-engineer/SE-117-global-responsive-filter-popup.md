# SE-117: Komponen Global ResponsiveFilterBar untuk Mobile Filter Popup & Tombol Terapkan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:40 |

## Tugas
Buat komponen global `ResponsiveFilterBar` dan helper `useMobileFilterDraft` agar di layar mobile (`< md`), halaman dengan banyak filter hanya menampilkan `SearchInput` + tombol `Filter` (dengan badge jumlah filter aktif) di sebelahnya. Menekan tombol `Filter` membuka popup modal berisi seluruh filter beserta tombol `Terapkan` (baru menerapkan filter/mencari data saat ditekan) dan `Reset`. Terapkan secara global ke halaman-halaman multi-filter.

## Referensi
- Komponen terkait: `src/components/organisms/Modal.tsx`, `src/components/molecules/CardToolbar.tsx`
- Halaman target: `ContractsPage`, `EmployeeDocumentsPage`, `EmployeesPage`, `UsersPage`, `AuditLogsPage`, `AttendanceLogPage`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — pola Atomic Design & requirement eksplisit | Buat `ResponsiveFilterBar` di `src/components/organisms/` dan `useMobileFilterDraft` di `src/lib/` agar desktop tetap inline sedangkan mobile memakai tombol sebelah search + popup dengan draft & tombol `Terapkan` | user & `project.md` |

<!-- Level: standar — Komponen global reusable + adopsi di halaman-halaman multi-filter. -->

## Kriteria Selesai
- [x] `ResponsiveFilterBar` dan `useMobileFilterDraft` tersedia dan diekspor dari `src/components/organisms/index.ts`.
- [x] Pada desktop dan mobile, tampil `SearchInput` + tombol `Filter` (dengan badge jumlah filter aktif) di sebelahnya.
- [x] Menekan tombol `Filter` membuka modal popup dengan draft filter; menekan `Terapkan` baru menerapkan filter dan memicu pencarian/pembaruan data.
- [x] Diterapkan pada `ContractsPage`, `EmployeeDocumentsPage`, `EmployeesPage`, `UsersPage`, `AuditLogsPage`, dan `AttendanceLogPage`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Buat `src/lib/use-mobile-filter-draft.ts`.
- [x] Buat `src/components/organisms/ResponsiveFilterBar.tsx` dan ekspor di `src/components/organisms/index.ts`.
- [x] Terapkan di `ContractsPage.tsx` dan `EmployeeDocumentsPage.tsx`.
- [x] Terapkan di `EmployeesPage.tsx`, `UsersPage.tsx`, `AuditLogsPage.tsx`, dan `AttendanceLogPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-117`.

## Log Progres
- 2026-12-12 12:40 — `ResponsiveFilterBar` diperluas untuk desktop & mobile sesuai instruksi lanjutan user. `npm.cmd run typecheck` dan `npm.cmd run build` lulus. Tiket ditutup `done`.
- 2026-12-12 12:35 — Tiket dibuat (`in-progress`), Level: standar.

## Hasil
- Tujuan: Menyediakan komponen global `ResponsiveFilterBar` agar filter tampil ringkas sebagai `SearchInput` + tombol `Filter` dengan popup draft & tombol `Terapkan` di desktop dan mobile.
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/ResponsiveFilterBar.tsx`, `src/components/organisms/index.ts`, `src/lib/use-mobile-filter-draft.ts`, `src/pages/ContractsPage.tsx`, `src/pages/EmployeeDocumentsPage.tsx`, `src/pages/EmployeesPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/AuditLogsPage.tsx`, `src/pages/AttendanceLogPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules, 558ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: komponen global `ResponsiveFilterBar` selesai diterapkan dan build lulus.
