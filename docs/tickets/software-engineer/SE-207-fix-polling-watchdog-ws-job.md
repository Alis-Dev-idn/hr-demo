# SE-207: Percepat Watchdog `pollAsyncJobUntilDone` Saat WS Aktif

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 11:40 |

## Tugas
Memperbaiki `pollAsyncJobUntilDone` di `src/main/features/jobs/jobs.api.ts` agar watchdog saat `isWsConnected()` bernilai `true` memeriksa `/jobs/:jobId` setiap 4 detik (bukan 60 detik), dengan batas timeout antrean tetap 60 detik, sehingga download/export tidak pernah terasa stuck menunggu bila event WS tertunda.

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-152-fix-ws-job-progress-non-admin.md`

## Keputusan & Klarifikasi
<!-- Level: mini — perbaikan interval watchdog polling job (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — akar masalah terverifikasi di `jobs.api.ts`. | - | kode |

## Kriteria Selesai
- [x] Watchdog `pollAsyncJobUntilDone` mengecek status job setiap 4 detik saat WS aktif tanpa langsung gagal sebelum 60 detik.
- [x] `npx.cmd vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Perbarui `resetWatchdog` di `src/main/features/jobs/jobs.api.ts`
- [x] Verifikasi build, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 11:40 — Watchdog dipercepat ke 4 detik, `vite build` lulus (762ms) & 0 error TS di `jobs.api.ts`, tiket ditutup (`done`).
- 2026-12-17 11:35 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Mencegah FE menunggu lama saat event WS job tertunda.
- Kelas perubahan: fe
- Perubahan: `hr-frontend/src/main/features/jobs/jobs.api.ts`.
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `jobs.api.ts`) · `npx.cmd vite build` → sukses dalam 762ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
