# SE-159: Format Waktu Absensi 24 Jam (`HH:mm` / `HH:mm:ss` Dua Digit)

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal**: 2026-12-14

## Ringkasan
Mengubah seluruh format tampilan jam pada absensi (`formatTime`, jam real-time `nowStr` di `AttendanceLogPage`, serta `formatShortTime` di `DashboardPage`) agar selalu menggunakan format 24 jam dua digit (`00`–`23`, contoh `01:05`–`09:59`, `14:46`), bukan format 12 jam atau satu digit tergantung locale browser.

## Kriteria Penerimaan
- `formatTime` di `src/main/utils/format.ts` selalu menghasilkan `HH:mm` (24 jam, 2 digit).
- `formatTimeWithSeconds` ditambahkan di `src/main/utils/format.ts` dan dipakai untuk jam live `nowStr` di `AttendanceLogPage.tsx` (`HH:mm:ss`).
- `DashboardPage.tsx` menggunakan `formatTime` (24 jam, 2 digit) untuk tampilan jam absensi hari ini.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/utils/format.ts`
  - `src/main/pages/attendance/AttendanceLogPage.tsx`
  - `src/main/pages/dashboard/DashboardPage.tsx`
