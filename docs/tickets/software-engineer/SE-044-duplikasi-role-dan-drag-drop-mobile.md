# SE-044: Duplikasi Role, Drag-Drop Urutan Role Mobile, & Drag-Drop Mobile Onboarding

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-021 |
| Dari | Designer (DES-021) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 14:05 |

## Tugas
Implementasi UI/UX sesuai `docs/design/UI-021-duplikasi-role-dan-drag-drop-mobile.md`:
1. Tambah aksi **Duplikasi Role** (`Copy`) langsung pada setiap item di daftar role (`RolesPage.tsx`), membuka `RoleFormModal` dalam mode duplikasi (menampilkan info role sumber, menyalin seluruh permission, dan memvalidasi nama role baru agar unik).
2. Tambah fitur **drag-and-drop pengurutan daftar role** berbasis Pointer Events (`touch-none` pada handle `GripVertical`) yang bekerja di desktop dan mobile, serta menyimpan urutan ke backend via `PATCH /role/reorder`.
3. Perbaiki **drag-and-drop Kanban pada `OnboardingPage.tsx`** menggunakan Pointer Events (`touch-none` pada handle `GripVertical`) agar bekerja penuh di perangkat mobile/sentuh maupun desktop.

## Referensi
- Desain: [UI-021](../../design/UI-021-duplikasi-role-dan-drag-drop-mobile.md)
- Tiket induk: [DES-021](../desain/DES-021-duplikasi-role-dan-drag-drop-mobile.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Lihat `DES-021` | Persistensi urutan di backend + perbaiki drag-drop mobile Onboarding + aksi duplikasi di tiap item role | user |

<!-- Level: standar — Implementasi fitur UI & integrasi API reorder role. -->

## Kriteria Selesai
- [x] Setiap item di daftar role memiliki tombol Duplikasi (`Copy`) yang membuka modal input nama unik dan membuat role baru dengan salinan permission role sumber.
- [x] Daftar role dapat diurutkan ulang via drag-and-drop di desktop maupun mobile (touch), dan tersimpan ke backend (`PATCH /role/reorder`).
- [x] Drag-and-drop kartu Kanban di `OnboardingPage.tsx` berfungsi di desktop maupun mobile (touch).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Tambah i18n keys (`id.ts`, `en.ts`, `types.ts`) untuk duplikasi role dan reorder.
- [x] Update `roles.schema.ts` & `roles.api.ts` untuk `sortOrder` dan `reorderRolesApi`.
- [x] Update `RoleFormModal.tsx` untuk mendukung mode duplikasi (`duplicateFromRole`, `existingRoleNames`).
- [x] Update `RolesPage.tsx` untuk tombol Duplikasi per item role & pointer-based drag-and-drop reorder.
- [x] Update `OnboardingPage.tsx` untuk pointer-based drag-and-drop Kanban yang mendukung mobile touch.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`, lalu tutup tiket.

## Log Progres
- 2026-12-08 14:05 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai aturan `project.md`.
- 2026-12-08 13:58 — Tiket dibuat dari handoff DES-021 dan dimulai (`in-progress`).

## Hasil
- Tujuan: Menyediakan duplikasi role langsung dari daftar role, drag-and-drop pengurutan role mobile/desktop + persistensi backend, dan perbaikan drag-and-drop mobile di Kanban Onboarding.
- Kelas perubahan: fe
- Perubahan: `src/config/i18n/{types,id,en}.ts`, `src/features/roles/roles.{schema,api}.ts`, `src/features/roles/RoleFormModal.tsx`, `src/pages/RolesPage.tsx`, `src/pages/OnboardingPage.tsx`.
- Kontrak/Data: Konsumsi endpoint baru `PATCH /role/reorder` (`reorderRolesApi`) dan field `sortOrder` pada `RoleDto`.
- Verifikasi: `npm.cmd run typecheck` → lulus (0 error); `npm.cmd run build` → lulus (`vite build` 3227 modules, 0 error).
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Dokumen diperbarui: `docs/tickets/_index.md`, `docs/tickets/desain/DES-021-duplikasi-role-dan-drag-drop-mobile.md`.
- Handoff: Ditutup oleh Software Engineer: typecheck & build produksi hijau (`project.md`).
