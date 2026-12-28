# SE-235: [TODO Sinkronisasi] Pengelompokan Form Panjang dengan `FormSection`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-234`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 12:00 |

## Tugas
Membuat komponen reusable `FormSection.tsx` dan menerapkannya pada `EmployeeDetailPage.tsx`, `MyEmployeeProfilePage.tsx`, `SystemRulesPage.tsx`, dan `UserFormModal.tsx` di `hr-demo` sesuai `hr-frontend` `SE-234`.

## Referensi
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-234-kelompokkan-form-panjang-dengan-formsection.md`

## Checklist Pengerjaan
- [x] Buat `FormSection.tsx` dan ekspor di `molecules/index.ts`.
- [x] Terapkan `FormSection` di `EmployeeDetailPage.tsx`, `MyEmployeeProfilePage.tsx`, `SystemRulesPage.tsx`, `UserFormModal.tsx`.
- [x] Verifikasi build, update `CHANGELOG.md`, dan hapus dari daftar TODO aktif di `.agent/memory/project.md`.

## Log Progres
- 2026-12-28 11:52 — Tiket TODO dibuat untuk sinkronisasi dengan `hr-frontend` (`SE-234`).
- 2026-12-28 12:00 — `FormSection.tsx` disinkronkan dan diterapkan pada 4 form panjang di `hr-demo`.

## Hasil
- Ringkasan: `FormSection.tsx` dibuat dengan accordion collapsible, badge indikator jumlah field terisi, dan ikon `lucide-react`, lalu diterapkan pada `EmployeeDetailPage.tsx`, `MyEmployeeProfilePage.tsx`, `SystemRulesPage.tsx`, dan `UserFormModal.tsx`.
- Artefak: `src/main/components/molecules/FormSection.tsx`, `src/main/components/molecules/index.ts`, `EmployeeDetailPage.tsx`, `MyEmployeeProfilePage.tsx`, `SystemRulesPage.tsx`, `UserFormModal.tsx`.
- Verifikasi: `vite build` lulus (`✓ built in 711ms`, exit code 0); 0 error TypeScript pada file baru/terubah.
- Handoff: Selesai.
