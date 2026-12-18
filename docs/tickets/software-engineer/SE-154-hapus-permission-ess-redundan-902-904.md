# SE-154: Hapus Permission ESS Redundan (`902`, `903`, `904`) & Rapikan Dashboard Pribadi

- **Peran**: SE
- **Jenis**: refactor
- **Status**: done
- **Prioritas**: P2
- **Induk**: SE-110 (hr-backend)
- **Tanggal**: 2026-12-14

## Ringkasan
Menghapus kode permission ESS yang tumpang tindih dengan menu Absensi & Payroll (`MENU_ESS_ABSENSI = 902`, `MENU_ESS_PENGAJUAN = 903`, `MENU_ESS_SLIP_GAJI = 904`) dari `permissions.data.ts`, tetap mempertahankan `MENU_ESS_PROFIL = 901`, serta menghapus fallback `/ess/attendance` di `DashboardPage.tsx` sehingga tombol kehadiran mengarah ke `/attendance/logs` bila user memiliki `MENU_LOG_ABSENSI`.

## Kriteria Penerimaan
- `902`, `903`, `904` dihapus dari `src/main/data/permissions.data.ts`.
- `DashboardPage.tsx` tidak lagi merujuk `MENU_ESS_ABSENSI` atau `/ess/attendance`.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/data/permissions.data.ts`
  - `src/main/pages/dashboard/DashboardPage.tsx`
