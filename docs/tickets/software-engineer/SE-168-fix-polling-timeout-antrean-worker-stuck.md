# SE-168: Fix Polling `pollAsyncJobUntilDone` Menggantung Saat Worker Belum Di-restart / Tidak Aktif

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Severity | high |
| Prioritas | P0 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 09:22 |

## Tugas
Perbaiki `pollAsyncJobUntilDone` (`src/main/features/jobs/jobs.api.ts`) agar tidak menunggu 180 detik saat status job tetap `queued` karena worker belum di-restart atau tidak aktif.

## Referensi
- Kode terkait: `src/main/features/jobs/jobs.api.ts`
- Tiket BE/Worker terkait: `../hr-backend/docs/tickets/software-engineer/SE-116-fix-unknown-job-type-dan-timeout-antrean-worker.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — selaras dengan `SE-116` | Batasi status `queued` berturut-turut maksimal 30 detik sebelum melempar error yang jelas ke UI | kode & `SE-116` |

<!-- Level: mini — Perbaikan terisolasi pada `jobs.api.ts`. -->

## Kriteria Selesai
- [x] `pollAsyncJobUntilDone` gagal cepat dengan pesan error jelas bila job tetap `queued` selama 30 detik berturut-turut.
- [x] `npx.cmd tsc --noEmit` (file terkait) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbarui `pollAsyncJobUntilDone` di `src/main/features/jobs/jobs.api.ts`.
- [x] Verifikasi typecheck & `npx.cmd vite build`.
- [x] Update `docs/CHANGELOG.md`, tutup tiket `SE-168`, dan commit.

## Log Progres
- 2026-12-15 09:24 — `tsc --noEmit` pada `jobs.api.ts` bersih dan `npx.cmd vite build` lulus (612ms). `CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-15 09:22 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Memastikan polling frontend gagal cepat bila worker tidak memproses antrean.
- Kelas perubahan: fe
- Perubahan: `src/main/features/jobs/jobs.api.ts`.
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (file terkait 0 error) & `npx.cmd vite build` → exit code 0 (612ms, 3304 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md` · Struktur folder: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md`.
