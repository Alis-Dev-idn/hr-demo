# DES-034: Revisi Navigasi Payroll, Nested Tabs Reusable, Preview Payroll Infinite Scroll, & Masa Kerja Pegawai

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:00 |

## Tugas
Merancang spesifikasi UI/UX (`UI-032`) untuk 6 perbaikan lintas modul:
1. Perbaikan bug dropdown Role pada Import Data Pegawai yang kosong saat modal dibuka.
2. Pemindahan menu SPPD & Reimbursement ke grup Payroll serta penyesuaian kode menu (`MENU_SPPD` -> `308`, `MENU_REIMBURSEMENT` tetap `305`).
3. Perubahan nama grup menu `Payroll & Kompensasi` menjadi `Payroll`.
4. Standardisasi pola **Nested Tabs Reusable** (`CardToolbar` / `FilterBar`): setiap sub-tab di dalam halaman/tab wajib ditempatkan di dalam kotak konten (`Card`) sejajar dengan `SearchInput` / filter dan responsif di mobile, diterapkan pada Approval Payroll (`PayrollProcessPage` & `PayrollApprovalsPage`), Komponen & Struktur Gaji -> Pajak (`PayrollTaxBpjsPage`), Cuti & Izin (`LeaveRequestPage`), dan Kuota Cuti (`LeaveQuotaPage`).
5. Penambahan search debounce + infinite scroll / paging pada modal preview daftar slip proses payroll (`PayrollProcessPage`) sebelum diajukan.
6. Penambahan kolom & input manual Masa Kerja pada modul Kepegawaian serta dukungan parsing kolom masa kerja adaptif (local AI-mini) di `hr-worker` saat import Excel.

## Referensi
- Requirement: User request langsung (2026-12-12)
- Desain terkait: [UI-031](../../design/UI-031-revisi-payroll-currency-simulasi-struk-approval.md), [UI-008](../../design/UI-008-reusable-page-header-compact-tabs.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | Tidak ada celah memblokir; `hr-worker` tidak memiliki API key LLM eksternal sehingga "AI mini" dirancang sebagai local semantic fuzzy header scorer + NLP duration parser tanpa dependency berbayar. | Diterapkan sesuai konvensi project (`13-klarifikasi.md`) | Riset repo |

<!-- Level: standar — multi-peran [Designer, Software Engineer] mencakup spesifikasi UI reusable, kontrak data masa kerja, backend, worker, dan frontend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-034 | done | UI-032 disetujui |
| 2 | Software Engineer | SE-094 (FE), SE-073 (BE+Worker) | open | Siap implementasi |
Jalur: Fitur/Perbaikan Lintas Modul · Level: standar · Mode: lanjut-terus
Dilewati: Architect (perubahan kontrak ringan dicatat langsung di api-spec), QC (dilewati sesuai `project.md`)

## Kriteria Selesai
- [x] Spesifikasi `docs/design/UI-032-revisi-nav-payroll-nested-tabs-masa-kerja.md` lengkap (komponen reusable, layout mobile/desktop, state, dan catatan SE).
- [x] `docs/design/_index.md` dan `docs/tickets/_index.md` sinkron.
- [x] Tiket handoff `SE-094` (FE) dan `SE-073` (BE) dibuat dengan status `open`.

## Checklist Pengerjaan
- [x] Audit komponen eksisting (`Tabs`, `Card`, `PageHeader`, `EmployeeExcelImportModal`, `PayrollProcessPage`, `PayrollApprovalsPage`, `PayrollTaxBpjsPage`, `LeaveRequestPage`, `LeaveQuotaPage`).
- [x] Rancang komponen reusable `CardToolbar` untuk nested tabs + search/filter responsif.
- [x] Rancang spesifikasi modal preview slip payroll (debounced search + infinite scroll) & input/tampilan Masa Kerja pegawai.
- [x] Tulis `docs/design/UI-032-revisi-nav-payroll-nested-tabs-masa-kerja.md` dan daftarkan di `docs/design/_index.md`.
- [x] Tutup `DES-034` dan buat tiket handoff `SE-094` + `SE-073`.

## Log Progres
- 2026-12-12 06:05 — `UI-032` selesai disusun, didaftarkan di `docs/design/_index.md`, dan tiket handoff `SE-094` (FE) + `SE-073` (BE) dibuat. `DES-034` ditutup `done`.
- 2026-12-12 06:00 — Level: standar — multi-peran [Designer, Software Engineer] untuk 6 perbaikan UI, navigasi, nested tabs reusable, paging preview payroll, dan masa kerja pegawai. Tiket dibuat dan diset `in-progress`.

## Hasil
- Ringkasan: Spesifikasi desain `UI-032` disetujui untuk 6 perbaikan (bug role import, pindah SPPD & Reimbursement ke Payroll `308`/`305`, rename Payroll, reusable `CardToolbar` untuk nested tabs, infinite scroll preview payroll, & masa kerja pegawai + AI-mini worker).
- Artefak: `docs/design/UI-032-revisi-nav-payroll-nested-tabs-masa-kerja.md`
- Verifikasi: n/a — dokumen desain
- Handoff: `SE-094` (`hr-frontend`), `SE-073` (`hr-backend`)
