# SE-048: AsyncSelect (Limit 10 + Debounce + Infinite Scroll), Debounce SearchInput Global, & Aturan Leader/Bawahan OrgChart

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 14:56 |

## Tugas
1. Tambah debounce bawaan (`350ms`) di `SearchInput.tsx` agar seluruh pencarian biasa di aplikasi otomatis ter-debounce.
2. Buat komponen `AsyncSelect` (`src/components/atoms/AsyncSelect.tsx`) berbasis `react-select` dengan:
   - Ambil data awal `limit: 10` per halaman.
   - Pencarian server-side dengan debounce `350ms` (`onInputChange` -> reset ke `page: 1`).
   - Infinite scroll (`onMenuScrollToBottom` -> muat halaman berikutnya `page + 1` selama `hasMore === true`).
3. Terapkan `AsyncSelect` menggantikan `limit: 100` pada seluruh select User & Pegawai (`EmployeesPage`, `EmployeeDetailPage`, `ContractsPage`, `EmployeeDocumentsPage`, `LeaveQuotaPage`, `OnboardingPage`, `ShiftSchedulePage`, `AttendanceLogPage`, `OrgChartPage`).
4. Perbaiki aturan di `OrgChartPage.tsx`:
   - Mode **Ubah** (dari kartu leader): saat mengganti atasan di dropdown, daftar bawahan (`selectedSubIds`) tidak ikut berubah/hilang; saat disimpan, bawahan tetap terikat ke leader baru.
   - Mode **Tambah** ("Atur Tim / Bawahan"): pegawai yang sudah menjadi leader tidak muncul lagi di pilihan Atasan / Leader.
   - Daftar **Bawahan Langsung**: pegawai yang sudah menjadi leader atau sudah menjadi bawahan leader lain tidak bisa dipilih kecuali dilepas dulu.

## Kriteria Selesai
- [x] `SearchInput` memiliki debounce bawaan `350ms`.
- [x] `AsyncSelect` mengambil 10 item per halaman dengan debounced search & infinite scroll ke backend, diterapkan di semua dropdown User/Pegawai.
- [x] Aturan leader & bawahan di `OrgChartPage` terpenuhi.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-08 14:56 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-08 14:53 — Tiket dibuat dari panggilan langsung user (peran default: Software Engineer). Status `in-progress`.

## Hasil
- Tujuan: Menghindari payload besar pada dropdown & pencarian dengan debounced server-side search + infinite scroll `limit: 10`, serta memperketat aturan leader/bawahan di `OrgChartPage`.
- Kelas perubahan: fe
- Perubahan: `src/components/atoms/AsyncSelect.tsx`, `src/components/molecules/SearchInput.tsx`, `src/lib/async-options.ts`, `src/pages/{EmployeesPage,EmployeeDetailPage,ContractsPage,EmployeeDocumentsPage,LeaveQuotaPage,OnboardingPage,ShiftSchedulePage,AttendanceLogPage,OrgChartPage}.tsx`.
- Verifikasi: `npm.cmd run typecheck` → lulus (0 error); `npm.cmd run build` → lulus (`vite build` 3231 modules, 0 error).
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Dokumen diperbarui: `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: typecheck & build produksi hijau (`project.md`).
