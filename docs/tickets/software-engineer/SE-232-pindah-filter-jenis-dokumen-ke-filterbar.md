# SE-232: [TODO Sinkronisasi] Pindahkan Filter Jenis Dokumen ke Dalam `ResponsiveFilterBar` pada `EmployeeDocumentsPage`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | open |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-230`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 11:25 |

## Tugas
Memindahkan filter jenis/kategori dokumen pada `EmployeeDocumentsPage.tsx` di `hr-demo` dari `<Tabs>` ke dalam popup filter `OrgDateFilterBar` menggunakan `<Select>` (sesuai `hr-frontend` `SE-230`).

## Referensi
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-230-pindah-filter-jenis-dokumen-ke-filterbar.md`

## Checklist Pengerjaan
- [ ] Tambahkan `extraFilters`, `extraActiveCount`, `onOpenExtra`, `onApplyExtra`, `onResetExtra` di `OrgDateFilterFields.tsx`.
- [ ] Hapus `<Tabs>` kategori dokumen di `EmployeeDocumentsPage.tsx` dan pindahkan ke `<Select>` dalam `OrgDateFilterBar`.
- [ ] Verifikasi build, update `CHANGELOG.md`, dan hapus dari daftar TODO aktif di `.agent/memory/project.md`.

## Log Progres
- 2026-12-28 11:25 — Tiket TODO dibuat untuk sinkronisasi dengan `hr-frontend` (`SE-230`).

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
