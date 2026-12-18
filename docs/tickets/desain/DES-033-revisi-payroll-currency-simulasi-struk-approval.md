# DES-033: Revisi UI & Alur Payroll (`CurrencyInput` Global, Simulasi Detail, Struk Proses Payroll, THR Draft→Ajukan, & Pengaturan Approval)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung — `[Designer, Software Engineer]`) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:58 |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-033 | done | Spesifikasi `UI-031` |
| 2 | Software Engineer | SE-071 (BE), SE-092 (FE) | in-progress | Implementasi penuh 4 poin revisi |

## Tugas
Merancang perbaikan UI/UX Payroll:
1. Atom `CurrencyInput` global dengan format pemisah `.` ribuan + prefix `Rp` (atau suffix `%` saat mode persentase).
2. Panel Simulasi Detail di modal Struktur Gaji (`303`) yang menampilkan breakdown komponen tetap/persentase/harian, input hari hadir & alpha simulasi, pemisahan Kena Pajak vs Non-Pajak, estimasi BPJS, estimasi PPh 21, dan Take-Home Pay.
3. Modal Rincian Proses Payroll (`301`): daftar ringkas (`Nama + Take-Home Pay + Aksi Detail`) → klik membuka popup **Struk Gaji** yang rapi.
4. Menu THR & Bonus (`306`): penjelasan jelas Generate THR Massal (+ info pegawai yang belum punya Struktur Gaji), alur `Draft → Ajukan Approval → Disetujui / Ditolak`, serta penambahan modul `reimbursement`, `thr`, dan `payroll` di Pengaturan Approval (`ApprovalSettingsPage`).

## Hasil
- Artefak: `docs/design/UI-031-revisi-payroll-currency-simulasi-struk-approval.md`, `docs/design/_index.md`
- Handoff: `SE-071` (`hr-backend`), `SE-092` (`hr-frontend`)
