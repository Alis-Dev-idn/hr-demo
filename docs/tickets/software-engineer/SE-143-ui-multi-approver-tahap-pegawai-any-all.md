# SE-143: UI Multi-Approver per Tahap (`Salah satu` / `Semua`) pada Pengaturan Approval Mode Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 12:45 |

## Tugas
Menambahkan dukungan multi-approver dalam satu tahap untuk mode `Pegawai` pada `ApprovalSettingsPage.tsx`, `attendance.schema.ts`, dan `attendance.types.ts` sesuai kontrak backend `SE-103`:
1. Setiap kartu tahap pada flowchart mode `Pegawai` dapat menampung 1 atau lebih pegawai (klik kartu tahap untuk memilih target penambahan, atau `+ Tahap Baru` untuk membuat tahap baru).
2. Jika suatu tahap memiliki ≥ 2 pegawai, tampilkan `<Select>` pada kartu tahap untuk memilih aturan **`Salah satu`** (`any`) atau **`Semua`** (`all`).
3. Pertahankan drag-and-drop urutan tahap dan tombol hapus per pegawai.

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-103-multi-approver-tahap-pegawai-any-all.md`
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Mode & UI yang disepakati? | Hanya berlaku untuk mode Pegawai; saat tahap ≥ 2 orang, tampil `<Select>` `Salah satu` / `Semua` pada grup tahap tersebut. | user |

<!-- Level: standar — integrasi kontrak *EmployeeStages & UI grup tahap pada flowchart -->

## Kriteria Selesai
- [x] `attendance.schema.ts` & `attendance.types.ts` mendukung `*EmployeeStages`.
- [x] Pada mode `Pegawai`, user dapat menambahkan > 1 pegawai ke dalam satu tahap, menghapus pegawai dari tahap, mengubah urutan tahap (drag-and-drop), dan memilih `Salah satu` / `Semua` via `<Select>` saat tahap berisi ≥ 2 pegawai.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Tambah `employeeApprovalStageSchema` & `*EmployeeStages` di `attendance.schema.ts` dan `attendance.types.ts`.
- [x] Perbarui `ApprovalSettingsPage.tsx` untuk mengelola `stages` (`mode`, `employeeIds`) pada mode `Pegawai`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 12:45 — Implementasi UI multi-approver per tahap selesai; verifikasi typecheck file berubah (0 error) & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 12:35 — Tiket dibuat dari kesepakatan dengan user (`kelas: fe`, `level: standar`).

## Hasil
- Tujuan: Mendukung multi-approver per tahap (`Salah satu` / `Semua`) pada mode `Pegawai` di `ApprovalSettingsPage`.
- Kelas perubahan: fe
- Perubahan: `src/main/features/attendance/attendance.schema.ts`, `src/main/data/types/attendance.types.ts`, `src/main/pages/settings/ApprovalSettingsPage.tsx`.
- Kontrak/Data: Tambahan opsional `*EmployeeStages` selaras dengan `hr-backend` `SE-103`.
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage|attendance\.schema|attendance\.types"` → 0 error; `npx.cmd vite build` → sukses (655ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-143`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
