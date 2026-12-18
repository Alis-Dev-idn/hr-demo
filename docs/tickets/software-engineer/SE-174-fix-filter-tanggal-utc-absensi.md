# SE-174: Fix Filter Tanggal Log Absensi Terbaca UTC (Mundur 1 Hari Sebelum Jam 07:00 WIB)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 05:50 |

## Tugas
Memperbaiki bug filter tanggal (`startDate`, `endDate`, `todayStr`, serta default tanggal form/WFA pada halaman Log Absensi) yang menampilkan tanggal kemarin (tanggal 15 padahal sudah tanggal 16 pukul 05:45 WIB) karena menggunakan `new Date().toISOString().slice(0, 10)` (UTC).

## Referensi
- Kode terkait: `src/main/pages/attendance/AttendanceLogPage.tsx`, `src/main/utils/format.ts`
- Konvensi project: `.agent/memory/project.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | tidak ada — penyebab bug jelas dari riset kode (`toISOString().slice(0, 10)` mengonversi waktu lokal WIB 05:45 ke UTC hari sebelumnya) | Gunakan tanggal lokal (`getFullYear`, `getMonth`, `getDate`) melalui helper terpusat `toLocalDateString` di `src/main/utils/format.ts` | riset kode & `project.md` |

<!-- Level: mini — perbaikan bug terisolasi pada utilitas format tanggal lokal dan AttendanceLogPage tanpa perubahan kontrak API. -->

## Kriteria Selesai
- [x] Tersedia helper `toLocalDateString` di `src/main/utils/format.ts` yang memformat `Date` menjadi `YYYY-MM-DD` berdasarkan zona waktu lokal.
- [x] Filter tanggal (`startDate`, `endDate`, `todayStr`) dan default tanggal terkait pada `AttendanceLogPage.tsx` menggunakan `toLocalDateString()` sehingga menampilkan tanggal lokal yang benar (mis. `2026-12-16` pada pukul `05:45 WIB`).
- [ ] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error. *(Catatan: `vite build` lulus tanpa error; `tsc --noEmit` masih gagal pada error pra-ada di file lain di luar scope seperti `src/test/**` dan beberapa halaman lain, sedangkan `format.ts` & `AttendanceLogPage.tsx` 0 error.)*

## Checklist Pengerjaan
- [x] Tambah helper `toLocalDateString` di `src/main/utils/format.ts` dan ekspor melalui `src/main/utils/index.ts` (bila perlu)
- [x] Ganti `new Date().toISOString().slice(0, 10)` di `src/main/pages/attendance/AttendanceLogPage.tsx` dengan `toLocalDateString()`
- [x] Catat temuan pola serupa (`toISOString().slice(0, 10)`) di halaman lain sebagai catatan/tiket terpisah (di luar scope)
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`
- [x] Update `CHANGELOG.md` `[Unreleased]`, cek `route-map.md`, tutup tiket, dan `git commit`

## Log Progres
<!-- terbaru di atas, 1–2 baris per entri -->
- 2026-12-16 05:50 — Selesai: `CHANGELOG.md` `[Unreleased]` diperbarui, struktur folder `route-map.md` dicek (tidak berubah). Ditutup oleh SE sesuai aturan `project.md` (QC dilewati).
- 2026-12-16 05:48 — Verifikasi: `npx.cmd vite build` lulus (680ms). `npm.cmd run typecheck` gagal pada error pra-ada di file di luar scope (`SettingsPageShell.tsx`, `use-approval-list.ts`, `src/test/**`, dll.), 0 error pada `format.ts` dan `AttendanceLogPage.tsx`.
- 2026-12-16 05:47 — Implementasi: menambah `toLocalDateString` di `src/main/utils/format.ts` dan mengganti 7 pemanggilan `new Date().toISOString().slice(0, 10)` di `AttendanceLogPage.tsx` (`startDate`, `endDate`, `todayStr`, `wfaDate`, `formDate`).
- 2026-12-16 05:45 — Level: mini — bug fix terlokalisasi tanpa perubahan kontrak API.
- 2026-12-16 05:45 — Reproduksi & akar masalah: pada 2026-12-16 05:45 WIB (+07:00), `new Date().toISOString().slice(0, 10)` menghasilkan `2026-12-15` (UTC 22:45) sehingga filter `startDate`, `endDate`, dan `max={todayStr}` pada `AttendanceLogPage.tsx` mundur 1 hari.
- 2026-12-16 05:45 — Tiket dibuat dari panggilan langsung user, status `in-progress`.

## Hasil
- Tujuan: Memperbaiki filter tanggal di `AttendanceLogPage.tsx` agar memakai tanggal lokal (bukan UTC).
- Kelas perubahan: `fe`
- Perubahan:
  - `src/main/utils/format.ts`: menambahkan helper `toLocalDateString(date?: Date): string` (format `YYYY-MM-DD` lokal).
  - `src/main/pages/attendance/AttendanceLogPage.tsx`: mengganti `new Date().toISOString().slice(0, 10)` pada `startDate`, `endDate`, `todayStr`, `wfaDate`, dan `formDate` menjadi `toLocalDateString()`.
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd vite build` → lulus (680ms); `npm.cmd run typecheck` → 0 error di `format.ts` & `AttendanceLogPage.tsx` (gagal pada error pra-ada di file di luar scope).
- Test: n/a — unit test & tahap QC dilewati atas instruksi eksplisit user di `.agent/memory/project.md` (2026-12-02).
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Temuan di luar scope (untuk tiket terpisah bila diperlukan): `new Date().toISOString().slice(0, 10)` juga masih dipakai untuk default tanggal form/nama file di `LeaveRequestPage.tsx`, `OvertimePage.tsx`, `ShiftSchedulePage.tsx`, `ContractsPage.tsx`, `EmployeesPage.tsx`, `OnboardingPage.tsx`, `PromotionsPage.tsx`, `PayrollReimbursementsPage.tsx`, `EmployeeExcelImportModal.tsx`, `AttendanceReportPage.tsx`, `EmployeeReportPage.tsx`, dan `EmployeeDocumentsPage.tsx`.
- Handoff: Ditutup oleh Software Engineer: perbaikan terlokalisasi selesai dan tahap QC dilewati sesuai `.agent/memory/project.md`.
