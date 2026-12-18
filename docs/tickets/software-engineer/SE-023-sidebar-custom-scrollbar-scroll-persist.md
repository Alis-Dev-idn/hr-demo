# SE-023: Custom Scrollbar Sidebar, Persistensi Scroll, & Default Grup Tertutup

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 13:01 |

## Tugas
1. Membuat scrollbar Sidebar custom agar selaras dengan tema hijau `bg-primary` (`#155E3B`).
2. Mempertahankan posisi scroll `<nav>` Sidebar (serta status buka/tutup grup) saat berpindah halaman agar tidak melompat kembali ke atas.
3. Menyetel default seluruh grup menu Sidebar dalam kondisi tertutup (`false`).

## Kriteria Selesai
- [x] Scrollbar `<nav>` Sidebar menggunakan `.sidebar-scrollbar` yang selaras dengan warna primer hijau.
- [x] Posisi scroll Sidebar & status grup tetap terjaga saat user mengklik item menu dan berpindah halaman.
- [x] Seluruh grup menu Sidebar default tertutup (`false`).
- [x] Typecheck & build `hr-frontend` lulus.

## Log Progres
- 2026-12-06 13:01 — `npm.cmd run typecheck && npm.cmd run build` lulus (exit 0). Versi `0.5.1`, `CHANGELOG.md` diperbarui, tiket ditutup `done`.

## Hasil
- Tujuan: Custom scrollbar, persistensi posisi scroll & status grup Sidebar, dan default grup tertutup.
- Perubahan: `src/index.css`, `src/components/organisms/Sidebar.tsx`, `package.json` (`0.5.1`), `docs/CHANGELOG.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-BDI_b795.js` 790.98 kB).
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
