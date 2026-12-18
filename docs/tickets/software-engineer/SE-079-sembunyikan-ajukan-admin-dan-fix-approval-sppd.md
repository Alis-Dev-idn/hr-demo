# SE-079: Sembunyikan Tombol Ajukan Cuti, Lembur, & SPPD bagi Admin + Perbaiki Tampilan Approval SPPD

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-078 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:38 |

## Tugas
1. Menyembunyikan tombol Ajukan Cuti, Ajukan Lembur, dan Ajukan SPPD jika user adalah Admin/SuperAdmin di `LeaveRequestPage.tsx`, `OvertimePage.tsx`, dan `SppdPage.tsx`.
2. Memastikan tombol Setujui / Tolak SPPD muncul bagi Admin/SuperAdmin (termasuk fallback jika `/approval-permissions/me` belum mengembalikan `sppd`) pada `SppdPage.tsx`.

## Kriteria Selesai
- [x] Admin/SuperAdmin tidak melihat tombol pengajuan pribadi di `LeaveRequestPage`, `OvertimePage`, dan `SppdPage`.
- [x] Admin/SuperAdmin selalu dapat melihat tombol Setujui/Tolak pada pengajuan SPPD `pending` milik pegawai.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `LeaveRequestPage.tsx`, `OvertimePage.tsx`, dan `SppdPage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:39 — Tombol Ajukan disembunyikan untuk Admin/SuperAdmin dan `canApproveSppd` + `canActOnStep` diperbaiki di `SppdPage.tsx`. `typecheck` & `build` lulus 0 error. `SE-079` ditutup `done`.

## Hasil
- Ringkasan: Admin/SuperAdmin tidak lagi bisa mengajukan Cuti/Lembur/SPPD pribadi di UI, dan tombol approval SPPD selalu tampil untuk Admin/SuperAdmin pada pengajuan pegawai.
- Artefak: `src/pages/LeaveRequestPage.tsx`, `src/pages/OvertimePage.tsx`, `src/pages/SppdPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
