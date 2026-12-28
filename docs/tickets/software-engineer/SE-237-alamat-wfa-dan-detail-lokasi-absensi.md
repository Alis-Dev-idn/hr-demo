# SE-237: Sinkronisasi Input Alamat WFA/WFH & Modal Detail Lokasi/Alamat di List Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-239` & `hr-backend` `SE-162`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 14:35 |

## Tugas
Menyamakan `SE-239` (`hr-frontend`) dan `SE-162` (`hr-backend`) ke `hr-demo`:
1. Sinkronkan `attendance.schema.ts`, `attendance.api.ts`, `AttendanceLogDetailModal.tsx`, dan `AttendanceLogPage.tsx`.
2. Perbarui `employeesAndAttendance.demo.ts` untuk menyimpan dan mengembalikan `address`, `clockInAddress`, `clockOutAddress`, `clockInLat`, `clockInLng`, `clockOutLat`, `clockOutLng`.

## Kriteria Selesai
- [x] Seluruh file tersinkron dan `vite build` lulus.

## Log Progres
- 2026-12-28 14:25 — Tiket dibuat dan dimulai (`in-progress`).
- 2026-12-28 14:35 — Sinkronisasi ke `hr-demo` selesai dan lolos `vite build`.

## Hasil
- Ringkasan: Input `Alamat Lokasi` WFA/WFH, `AttendanceLogDetailModal`, aksi `Detail Lokasi` di tabel Log Absensi, dan penyimpanan `address` / `clockInAddress` / `clockOutAddress` / koordinat di `employeesAndAttendance.demo.ts` sudah disinkronkan.
- Artefak: `attendance.schema.ts`, `attendance.api.ts`, `AttendanceLogDetailModal.tsx`, `AttendanceLogPage.tsx`, `employeesAndAttendance.demo.ts`.
- Verifikasi: `0` error TypeScript pada file baru/terubah; `vite build` lulus (`✓ built in 669ms`, exit code 0).
- Handoff: Selesai.
