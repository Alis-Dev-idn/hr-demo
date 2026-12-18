# SE-225: Fix Response `my-shifts` Demo & Improve Mobile Card Kenaikan Jabatan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Severity | high |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 17:02 |

## Tugas
1. Memperbaiki handler `GET /attendance/shift-assignments/me` di `src/main/demo/handlers/employeesAndAttendance.demo.ts` agar mengembalikan `{ assignment, shift }` sesuai `myShiftAssignmentResponseSchema` (mengatasi error `Invalid input: expected object, received undefined` pada `data.assignment`).
2. Memperbaiki layout mobile card pada `src/main/pages/employees/PromotionsPage.tsx` (selaras dengan `SE-225` di `hr-frontend`).

## Referensi
- File terdampak: `src/main/demo/handlers/employeesAndAttendance.demo.ts`, `src/main/pages/employees/PromotionsPage.tsx`
- Kontrak tipe: `src/main/features/attendance/attendance.schema.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Error `data.assignment` di Jadwal Shift Saya & mobile card Kenaikan Jabatan | Akar masalah: `GET /attendance/shift-assignments/me` mengembalikan `items` bukan `assignment`. Mobile card `PromotionsPage` diganti dedicated card (`md:hidden`). | riset kode |

<!-- Level: mini — perbaikan bug schema my-shifts demo + improve mobile card PromotionsPage. -->

## Kriteria Selesai
- [x] Halaman Jadwal Shift Saya di `hr-demo` tidak melempar error Zod `data.assignment`.
- [x] Daftar Kenaikan Jabatan di mobile (`< 768px`) tampil rapi sebagai dedicated card.
- [x] `npx.cmd tsc --noEmit` (0 error baru pada file diubah) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbaiki `GET /attendance/shift-assignments/me` di `employeesAndAttendance.demo.ts`
- [x] Tambah dedicated mobile card list (`md:hidden`) di `PromotionsPage.tsx`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 17:02 — Selesai. `tsc` 0 error pada `employeesAndAttendance.demo.ts` & 0 error baru pada `PromotionsPage.tsx`; `vite build` lulus (`built in 590ms`). Tiket ditutup `done`.
- 2026-12-18 17:00 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Fix error `data.assignment` di Jadwal Shift Saya demo & improve mobile card Kenaikan Jabatan.
- Kelas perubahan: `fe`
- Perubahan: `employeesAndAttendance.demo.ts` (`GET /attendance/shift-assignments/me` mengembalikan `{ assignment, shift }`), `PromotionsPage.tsx` (dedicated mobile card `md:hidden` + desktop table `hidden md:block`).
- Kontrak/Data: n/a (menyelaraskan response demo ke `myShiftAssignmentResponseSchema`)
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `employeesAndAttendance.demo.ts`, 0 error baru pada `PromotionsPage.tsx`), `npx.cmd vite build` lulus (`built in 590ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
