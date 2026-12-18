# SE-200: Ganti Sisa Pengecekan Hardcode `role === 'admin'` ke `isAdminOrSuperAdmin(user)` di Frontend

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Severity | high |
| Induk | SE-194 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 15:00 |

## Tugas
Mengganti seluruh pengecekan status Admin actor di frontend yang masih membandingkan string `=== 'admin'` secara manual menjadi `isAdminOrSuperAdmin(user)` (yang mendukung `user.isAdmin === true`) pada `AttendanceLogPage.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx`, `SppdPage.tsx`, `use-approval-list.ts`, `UserDetailPage.tsx`, dan `RoleUserAccessTab.tsx`.

## Referensi
- Tiket induk: [SE-194](SE-194-role-isadmin-dan-info-admin-user.md)
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-146-ganti-isAdminRole-ke-isActorAdmin.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| - | tidak ada — temuan langsung dari audit kode `=== 'admin'` | - | - |

<!-- Level: standar — perbaikan bug konsistensi role Admin di beberapa halaman frontend. -->

## Kriteria Selesai
- [ ] `AttendanceLogPage.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx`, `SppdPage.tsx`, `use-approval-list.ts`, `UserDetailPage.tsx`, dan `RoleUserAccessTab.tsx` mendukung role Tenant Admin (`isAdmin: true`).
- [ ] `vite build` & `typecheck` (file terkait) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Perbarui seluruh file frontend terkait ke `isAdminOrSuperAdmin(user)` / `isTenantAdmin` / `isAdmin`.
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket `SE-200`, `_index.md`, dan `git commit`.

## Log Progres
- 2026-12-16 15:10 — Seluruh pengecekan status Admin di 7 file frontend diperbarui ke `isAdminOrSuperAdmin(user)` / `isAdmin` / `isTenantAdmin`. `vite build` lulus & typecheck 0 error pada file terkait. Tiket ditutup (`done`).
- 2026-12-16 15:00 — Tiket dibuat dari audit frontend menyertai SE-146, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Pengecekan status Admin di seluruh halaman absensi, pengajuan, approval, detail user, dan akses user kini mendukung role Tenant Admin (`isAdmin: true`).
- Artefak: `src/main/lib/use-approval-list.ts`, `src/main/pages/attendance/{AttendanceLogPage.tsx,LeaveRequestPage.tsx,OvertimePage.tsx}`, `src/main/pages/payroll/SppdPage.tsx`, `src/main/pages/users/UserDetailPage.tsx`, `src/main/features/roles/RoleUserAccessTab.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 2.46s`), `npm.cmd run typecheck` → 0 error pada file yang diubah.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
