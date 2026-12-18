# SE-034: Perbaikan Reset Grup Sidebar Saat Logout & Desain Floating Rounded Sidebar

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
| Update | 2026-12-06 23:03 |

## Tugas
1. Memperbaiki bug di `Sidebar.tsx` di mana grup menu yang sudah dibuka (*expanded*) tetap terbuka setelah user logout dan login kembali ke `/dashboard` karena state modul `savedGroupOpen` tidak di-reset.
2. Membuat tampilan `Sidebar` melayang (*floating*) dengan jarak dari sisi kiri, atas, dan bawah serta sudut membulat (`rounded-3xl`).

## Referensi
- Desain / Context: [src-components.md](../../.agent/context/src-components.md)

## Kriteria Selesai
- [x] Saat logout (atau user berganti/`null`), seluruh `savedGroupOpen`, posisi scroll sidebar, dan state grup tertutup semua (`false`), hanya grup rute aktif yang terbuka.
- [x] Sidebar desktop & mobile tampil melayang (*floating*) dengan margin dari tepi layar dan sudut membulat (`rounded-3xl`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.
- [x] Versi `package.json` di-bump (`0.11.1`), `CHANGELOG.md` & tiket diperbarui, lalu di-commit.

## Checklist Pengerjaan
- [x] Reproduksi akar masalah pada `Sidebar.tsx` (`savedGroupOpen` module-level state).
- [x] Tambahkan `resetSidebarState()` di `Sidebar.tsx` + `useEffect` reset saat `user` berubah/`null`, dan panggil saat logout di `DashboardLayout.tsx`.
- [x] Ubah styling `<aside>` desktop & mobile di `Sidebar.tsx` menjadi floating rounded (`rounded-3xl`).
- [x] Jalankan `npm.cmd run typecheck` & `npm.cmd run build`, bump versi, update `CHANGELOG.md`, tutup tiket, & commit.

## Log Progres
- 2026-12-06 23:03 — `npm.cmd run typecheck` & `npm.cmd run build` lulus (exit 0). Versi di-bump ke `0.11.1`, `CHANGELOG.md` diperbarui, tiket ditutup (`done`).
- 2026-12-06 23:02 — Memulai `SE-034` (`in-progress`). Akar masalah ditemukan: `savedGroupOpen` dan `savedDesktopScrollTop` adalah variabel module-level di `Sidebar.tsx` yang tidak di-reset saat logout di SPA.

## Hasil
- Ringkasan: Menambahkan `resetSidebarState()` di `Sidebar.tsx` (dipanggil di `DashboardLayout.tsx` saat logout dan otomatis saat `user?.id` berubah/logout) serta mengubah container sidebar menjadi floating rounded (`rounded-3xl`).
- Artefak: `src/components/organisms/Sidebar.tsx`, `src/components/templates/DashboardLayout.tsx`, `package.json` (`0.11.1`), `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` → exit 0 · `npm.cmd run build` → exit 0 (3210 modules transformed)
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md` (instruksi user 2026-12-02).
