# SE-198: Sembunyikan UI Switch & Badge Template Global Role Sementara

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 14:30 |

## Tugas
Menyembunyikan sementara kontrol dan badge **Jadikan Template Global** (`isTemplate`) pada `RoleFormModal.tsx` dan `RoleMatrixPanel.tsx` agar selaras dengan kebijakan isolasi grup role per tenant Admin dan penonaktifan template global sementara di backend (`SE-145`).

## Referensi
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-145-tutup-celah-role-dan-takeout-template.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| - | tidak ada — instruksi langsung user untuk menonaktifkan template sementara | - | - |

<!-- Level: mini — menyembunyikan toggle UI template global sementara. -->

## Kriteria Selesai
- [ ] Switch `Jadikan Template Global` disembunyikan pada `RoleFormModal.tsx` dan `RoleMatrixPanel.tsx`.
- [ ] `vite build` & `typecheck` (file terkait) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Perbarui `RoleFormModal.tsx` dan `RoleMatrixPanel.tsx` untuk menyembunyikan UI `isTemplate` sementara.
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket `SE-198`, `_index.md`, dan `git commit`.

## Log Progres
- 2026-12-16 14:40 — Switch `Jadikan Template Global` disembunyikan di `RoleFormModal.tsx` dan `RoleMatrixPanel.tsx`. `vite build` lulus & typecheck 0 error pada file terkait. Tiket ditutup (`done`).
- 2026-12-16 14:30 — Tiket dibuat dari instruksi langsung user, level: mini, status `in-progress`.

## Hasil
- Ringkasan: UI switch template global disembunyikan sementara di `RoleFormModal.tsx` dan `RoleMatrixPanel.tsx`.
- Artefak: `src/main/features/roles/{RoleFormModal.tsx,RoleMatrixPanel.tsx}`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 664ms`), `npm.cmd run typecheck` → 0 error pada `RoleFormModal.tsx` & `RoleMatrixPanel.tsx`.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
