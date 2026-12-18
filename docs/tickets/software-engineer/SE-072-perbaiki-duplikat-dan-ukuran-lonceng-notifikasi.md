# SE-072: Hapus Lonceng Duplikat di Topbar & Perbesar/Lebarkan Tombol serta Popover Notifikasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-071 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 13:46 |

## Tugas
Menghapus ikon lonceng duplikat di `Topbar.tsx`, memperbesar dan memberi ruang lebih lega pada tombol lonceng + popover `NotificationBell`, serta menyesuaikan responsivitasnya pada layar mobile, tablet, dan desktop.

## Referensi
- Tiket asal: [SE-071](SE-071-kenaikan-jabatan-dan-notifikasi.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-10 | Perbaikan tampilan lonceng notifikasi | Hapus lonceng duplikat, perbesar & lebarkan agar tidak berdesakan, sesuaikan responsif | user |

<!-- Level: mini — perbaikan UI terlokalisasi di Topbar & NotificationBell. -->

## Kriteria Selesai
- [x] Hanya ada 1 ikon lonceng notifikasi aktif di `Topbar`.
- [x] Tombol lonceng & pill Topbar lebih lega (tidak berdesakan) dan popover notifikasi lebih lebar & responsif.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Hapus tombol lonceng placeholder duplikat di `Topbar.tsx` dan rapikan spacing pill Topbar.
- [x] Perbesar tombol `NotificationBell`, badge, ikon, dan lebarkan popover responsif.
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build` lalu tutup tiket.

## Log Progres
- 2026-12-10 13:47 — Duplikat lonceng di `Topbar.tsx` dihapus, ukuran tombol & popover `NotificationBell.tsx` diperbesar/dilebarkan secara responsif. `typecheck` & `build` lulus 0 error. `SE-072` ditutup `done`.

## Hasil
- Ringkasan: Lonceng notifikasi di Topbar kini hanya 1, lebih besar/lega, dan popover notifikasi lebih lebar & responsif di mobile hingga desktop.
- Artefak: `src/components/organisms/Topbar.tsx`, `src/components/organisms/NotificationBell.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
