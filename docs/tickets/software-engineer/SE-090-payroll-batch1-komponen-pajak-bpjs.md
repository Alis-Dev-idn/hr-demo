# SE-090: Implementasi Frontend Payroll Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-031 |
| Dari | Architect (ARC-022) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:35 |

## Tugas
Implementasikan UI Payroll Batch 1 sesuai `UI-029` & `ADR-017`.

## Referensi
- `docs/design/UI-029-payroll-batch1-komponen-pajak-bpjs.md`
- `docs/adr/ADR-017-arsitektur-payroll-batch1.md`

## Kriteria Selesai
- [x] Menu Sidebar `Payroll & Kompensasi` (`303`, `304`) dan Topbar heading tampil sesuai RBAC.
- [x] Halaman `/payroll/components` (`303`) & `/payroll/tax-bpjs` (`304`) lengkap dengan semua state, on-demand `AsyncSelect`, dan simulasi cepat.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Tambah i18n, `payroll.schema.ts`, dan `payroll.api.ts`.
- [x] Buat `PayrollComponentsPage.tsx` dan `PayrollTaxBpjsPage.tsx`.
- [x] Daftarkan route di `App.tsx`, menu di `Sidebar.tsx`, dan heading di `Topbar.tsx`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` lulus.

## Log Progres
- 2026-12-11 16:35 — `typecheck` dan `vite build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-11 16:30 — Tiket dibuat dari handoff `ARC-022` (`in-progress`).

## Hasil
- Tujuan: Implementasi frontend Payroll Batch 1 (`303` + `304`).
- Kelas perubahan: fe
- Perubahan: `src/features/payroll/payroll.{schema,api}.ts`, `src/pages/PayrollComponentsPage.tsx`, `src/pages/PayrollTaxBpjsPage.tsx`, `src/components/organisms/{Sidebar,Topbar}.tsx`, `src/config/i18n/{id,en,types}.ts`, `src/App.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: Ditutup oleh Software Engineer: unit test & tahap QC dilewati sesuai `.agent/memory/project.md`, typecheck & build hijau.
