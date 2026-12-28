# SE-236: [TODO Sinkronisasi] Auto-Detect Mode Absensi, Wajib GPS + Reverse Geocode, & Peningkatan `MapLocationPicker`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-238` & `hr-backend` `SE-161`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 13:45 |

## Tugas
Menyamakan perubahan absensi & peta dari `hr-frontend` (`SE-238`) dan `hr-backend` (`SE-161`) ke `hr-demo`:
1. Salin `src/main/lib/geolocation.ts` (`getRequiredBrowserPosition`, `reverseGeocodePosition`) dan `src/main/components/molecules/MapAttributionControl.tsx` (+ ekspor di `molecules/index.ts`).
2. Sinkronkan `MapLocationPicker.tsx` (hapus input lat/lng, tambah tombol Layar Penuh, pakai `MapAttributionControl`) dan `LocationPreviewModal.tsx` (tombol Layar Penuh & `MapAttributionControl`).
3. Sinkronkan `AttendanceLogPage.tsx` (hapus toggle `WFO/WFA/WFH`, input lokasi, & tombol `Ajukan WFA / WFH` di kartu absensi; auto-detect `approvedWfaToday`, wajib GPS) serta sesuaikan demo handler clock-in/clock-out di `src/main/demo/` agar mendukung auto-detect `approvedWfaToday` dan fallback lokasi.

## Referensi
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-238-auto-detect-absensi-wajib-gps-dan-map-ui.md`
- Tiket `hr-backend`: `../hr-backend/docs/tickets/software-engineer/SE-161-auto-detect-workmode-dan-wajib-gps.md`

## Checklist Pengerjaan
- [x] Salin `geolocation.ts` & `MapAttributionControl.tsx`.
- [x] Update `MapLocationPicker.tsx` & `LocationPreviewModal.tsx`.
- [x] Update `AttendanceLogPage.tsx` & demo handler clock-in/out.
- [x] Verifikasi build, update `CHANGELOG.md`, dan hapus dari daftar TODO aktif di `.agent/memory/project.md`.

## Log Progres
- 2026-12-28 13:30 — Tiket TODO dibuat untuk sinkronisasi dengan `hr-frontend` (`SE-238`).
- 2026-12-28 13:45 — Seluruh perubahan disinkronkan ke `hr-demo` beserta update demo handler `employeesAndAttendance.demo.ts`, dan lolos `vite build`.

## Hasil
- Ringkasan: Fitur auto-detect `WFO/WFA/WFH`, wajib GPS + reverse-geocode + loader status pada `AttendanceLogPage.tsx` & `employeesAndAttendance.demo.ts`, penghapusan input lat/lng pada `MapLocationPicker.tsx`, tombol Layar Penuh + popup penanda wilayah dengan tombol `->`, serta `MapAttributionControl` (`Map by Upajiwa`) sudah disinkronkan ke `hr-demo`.
- Artefak: `src/main/lib/geolocation.ts`, `MapAttributionControl.tsx`, `MapLocationPicker.tsx`, `molecules/index.ts`, `LocationPreviewModal.tsx`, `AttendanceLogPage.tsx`, `MasterDataPage.tsx`, `employeesAndAttendance.demo.ts`.
- Verifikasi: `0` error TypeScript pada file baru/terubah; `vite build` lulus (`✓ built in 2.10s`, exit code 0).
- Handoff: Selesai.
