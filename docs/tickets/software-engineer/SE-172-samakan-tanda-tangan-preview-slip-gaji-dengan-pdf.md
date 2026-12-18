# SE-172: Samakan Blok Tanda Tangan `PayslipPreviewCard` dengan PDF Slip Gaji

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-125 |
| Dari | User (langsung) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 10:27 |

## Tugas
Perbarui `payrollSlipSchema` (`src/main/features/payroll/payroll.schema.ts`) dan `PayslipPreviewCard.tsx` agar menampilkan blok tanda tangan **Menyetujui,** (1 atau lebih approver) dan **Membuat,** lengkap dengan jabatan, nama, dan `NIP.`, sama seperti hasil export PDF Slip Gaji.

## Referensi
- Kode terkait: `src/main/features/payroll/payroll.schema.ts`, `src/main/components/organisms/PayslipPreviewCard.tsx`
- Tiket BE terkait: `../hr-backend/docs/tickets/software-engineer/SE-125-sertakan-signatures-slip-gaji-dto.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — user mengonfirmasi "ya samakan" | Render `approvers` (`Menyetujui,`) + `creator` (`Membuat,`) pada `PayslipPreviewCard.tsx` dengan fallback ke `supervisorName`/`supervisorTitle` | user & `SE-125` |

<!-- Level: mini — Penyesuaian schema & tampilan tanda tangan `PayslipPreviewCard`. -->

## Kriteria Selesai
- [x] `payrollSlipSchema` mendukung `signatures?: { approvers, creator }`.
- [x] `PayslipPreviewCard.tsx` menampilkan seluruh `Menyetujui,` dan `Membuat,` secara responsif.
- [x] `npx.cmd tsc --noEmit` (file terkait) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbarui `src/main/features/payroll/payroll.schema.ts`.
- [x] Perbarui `src/main/components/organisms/PayslipPreviewCard.tsx`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup `SE-172`, dan commit.

## Log Progres
- 2026-12-15 10:29 — `tsc --noEmit` pada file terkait bersih dan `npx.cmd vite build` lulus (942ms). `CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-15 10:27 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Menyelaraskan blok tanda tangan pada `PayslipPreviewCard` dengan PDF Slip Gaji.
- Kelas perubahan: fe
- Perubahan: `src/main/features/payroll/payroll.schema.ts`, `src/main/components/organisms/PayslipPreviewCard.tsx`.
- Kontrak/Data: Memanfaatkan `signatures` dari DTO slip gaji (`SE-125`).
- Verifikasi: `npx.cmd tsc --noEmit` (file terkait 0 error) & `npx.cmd vite build` → exit code 0 (942ms, 3304 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md`.
