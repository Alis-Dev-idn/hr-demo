# SE-085: Penyesuaian UI Mode Standalone (Hapus Dashboard Monitoring & Scope Audit/User)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 08:20 |

## Tugas
Sesuaikan tampilan frontend untuk mode `standalone`:
1. Sembunyikan menu `Dashboard Monitoring` di `Sidebar.tsx` dan blokir akses `/dashboard/monitoring` di `MonitoringDashboardPage.tsx` pada mode `standalone`.
2. Di `UsersPage.tsx`, jangan kirim `topLevel: true` pada mode `standalone` agar daftar user mengikuti scoping pegawai milik Admin sendiri.
3. Di `AuditLogsPage.tsx`, sembunyikan tab scope `SuperAdmin` & filter antar-admin (`canSeeSuperAdminScopes`) pada mode `standalone`.

## Referensi
- Backend terkait: `hr-backend` `SE-065`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Penyesuaian UI mode standalone | Hapus dashboard monitoring & sesuaikan scope user/audit log | User |

<!-- Level: mini — penyesuaian kondisional UI pada Sidebar, MonitoringDashboardPage, UsersPage, dan AuditLogsPage -->

## Kriteria Selesai
- [x] Menu `Dashboard Monitoring` tidak tampil di sidebar pada mode `standalone`, dan `/dashboard/monitoring` redirect ke `/dashboard`.
- [x] `UsersPage` tidak mengirim `topLevel: true` pada mode `standalone`.
- [x] `AuditLogsPage` tidak menampilkan tab `SuperAdmin` dan filter `ownerFilter` pada mode `standalone`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Update `src/components/organisms/Sidebar.tsx` dan `src/pages/MonitoringDashboardPage.tsx`.
- [x] Update `src/pages/UsersPage.tsx` dan `src/pages/AuditLogsPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-11 08:20 — Penyesuaian UI mode `standalone` selesai dan `npm.cmd run typecheck` + `npm.cmd run build` lulus 0 error. Ditutup sesuai `project.md`.
- 2026-12-11 08:18 — Tiket dibuat dari instruksi langsung user. Level: `mini`. Status `in-progress`.

## Hasil
- Ringkasan: UI mode `standalone` disesuaikan agar Dashboard Monitoring disembunyikan, dan daftar user serta audit log mengikuti scoping Admin sendiri.
- Artefak: `src/components/organisms/Sidebar.tsx`, `src/pages/MonitoringDashboardPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/AuditLogsPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer: build & typecheck hijau, QC dilewati sesuai `project.md`.
