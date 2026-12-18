# SE-133: Revisi Pengaturan Approval (Hapus Hierarki Kiri & Default, Filter Jabatan per Departemen, + Approver Pegawai)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-13 |
| Update | 2026-12-13 06:06 |

## Tugas
Mengubah `ApprovalSettingsPage.tsx` dan kontrak `attendance.schema.ts`/`attendance.api.ts`:
1. Menghapus panel kiri **Urutan Hierarki Jabatan**.
2. Menghapus opsi **Default (Semua Departemen)** pada pemilih departemen di atas (langsung memilih departemen spesifik).
3. Di panel **Target Halaman / Menu**: pilihan **Jabatan** langsung terfilter berdasarkan departemen yang dipilih di atas (`p.departmentId === selectedDeptId`), serta menambahkan pemilih **Pegawai Terpilih** lintas departemen dengan filter opsional Departemen & Jabatan (`AsyncSelect`).

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-097-approver-pegawai-terpilih-approval-rules.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-13 | Pilihan pegawai di target dari mana? | Semua pegawai aktif lintas departemen dengan filter opsional departemen & jabatan | user |

<!-- Level: standar — perubahan kontrak opsional & UI ApprovalSettingsPage -->

## Kriteria Selesai
- [x] Panel kiri Urutan Hierarki Jabatan dan opsi Default (Semua Departemen) dihapus dari `ApprovalSettingsPage.tsx`.
- [x] Input Jabatan di Target Halaman / Menu terfilter berdasarkan departemen yang dipilih di atas (`p.departmentId === selectedDeptId`).
- [x] Input Pegawai Terpilih (`AsyncSelect` lintas departemen + filter Departemen & Jabatan) tersedia di Target Halaman / Menu dan tersimpan ke `*EmployeeIds`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah `*EmployeeIds` & `employeeRefs` pada `src/features/attendance/attendance.schema.ts` dan `attendance.api.ts`.
- [x] Redesign `src/pages/ApprovalSettingsPage.tsx` sesuai spesifikasi baru.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error & update `docs/CHANGELOG.md`.

## Log Progres
- 2026-12-13 06:06 — Typecheck & build lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup `done` sesuai `project.md`.
- 2026-12-13 06:01 — Tiket dibuat dari permintaan langsung user (`alur: requirement-change`, `level: standar`).

## Hasil
- Ringkasan: Merevisi `ApprovalSettingsPage` untuk menghapus Urutan Hierarki Jabatan & opsi Default, memfilter Jabatan per departemen, serta menambahkan pemilih Pegawai Terpilih lintas departemen dengan filter Departemen & Jabatan.
- Artefak: `src/features/attendance/attendance.schema.ts`, `src/features/attendance/attendance.api.ts`, `src/pages/ApprovalSettingsPage.tsx`, `docs/CHANGELOG.md`.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
