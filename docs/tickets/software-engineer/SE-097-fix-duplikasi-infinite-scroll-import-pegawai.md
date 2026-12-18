# SE-097: Fix Duplikasi Baris Saat Infinite Scroll Preview Import Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-094 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:15 |

## Tugas
Memperbaiki bug pada `EmployeeExcelImportModal.tsx` di mana `IntersectionObserver` dan `onScroll` memicu `fetchPreviewPage` ganda secara bersamaan sebelum state `isFetchingMore` ter-render, sehingga total baris yang tampil menjadi 300+ padahal `totalRows` hanya 210.

## Kriteria Selesai
- [x] `fetchPreviewPage` dikunci secara sinkron dengan `useRef` (`isFetchingRef`) dan hasil append dideduplikasi berdasarkan `rowNumber`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Tambah `isFetchingRef` + deduplikasi `rowNumber` di `EmployeeExcelImportModal.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:18 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:15 — Level: mini — root cause ditemukan: race condition `isFetchingMore` state antara `IntersectionObserver` dan `handleTableScroll` + append tanpa deduplikasi `rowNumber`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Ditambahkan synchronous ref lock (`isFetchingRef`) dan deduplikasi berdasarkan `rowNumber` saat append halaman berikutnya di `EmployeeExcelImportModal.tsx`, sehingga jumlah list selalu akurat sesuai `totalRows`.
- Artefak: `src/features/employees/EmployeeExcelImportModal.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
