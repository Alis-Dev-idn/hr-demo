# SE-111: Implementasi Input Select Target Page pada Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-035 |
| Dari | Designer (DES-035) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 11:57 |

## Tugas
Implementasikan spesifikasi `UI-033` pada `src/pages/ApprovalSettingsPage.tsx`: ganti grid 8 kartu modul pada kolom kanan menjadi satu `<Card>` dengan `<Select>` pemilih target halaman/menu (`menu -> input target page`), sambil mempertahankan seluruh state `draft` untuk 8 modul dan menyesuaikan skeleton loading.

## Referensi
- Desain: [UI-033](../../design/UI-033-select-target-page-pengaturan-approval.md)
- Tiket induk: [DES-035](../desain/DES-035-select-target-page-pengaturan-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | Mengikuti keputusan `DES-035` & `UI-033` | State `draft` ke-8 modul tetap dipertahankan; hanya tampilan kolom kanan yang diganti dari grid 8 card menjadi 1 panel dengan `<Select>` target page | `DES-035` / `UI-033` |

<!-- Level: standar — Perubahan UI pada satu halaman (`ApprovalSettingsPage.tsx`), verifikasi `typecheck` & `build` sesuai `project.md`. -->

## Kriteria Selesai
- [x] Kolom kanan `ApprovalSettingsPage.tsx` menggunakan satu `<Card>` dengan `<Select id="approval-target-page-select">` untuk memilih target halaman/menu (`APPROVAL_MODULES`).
- [x] Opsi `<Select>` target page menampilkan ringkasan jumlah tahap aktif (`— <N> tahap` / `— Admin / SuperAdmin`).
- [x] State `draft` untuk semua 8 modul tetap terjaga saat berpindah target page maupun saat disimpan.
- [x] Skeleton loading kolom kanan disesuaikan menjadi 1 `<Skeleton>` (`h-72 rounded-2xl lg:col-span-8`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah state `selectedModuleKey` dan `targetPageOptions` di `src/pages/ApprovalSettingsPage.tsx`.
- [x] Ganti grid 8 card menjadi 1 panel target page + `<Select>` + preview alur sesuai `UI-033`.
- [x] Sesuaikan skeleton loading kolom kanan.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-111`.

## Log Progres
- 2026-12-12 11:57 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done` (QC dilewati sesuai `.agent/memory/project.md`).
- 2026-12-12 11:55 — Implementasi `<Select>` Target Page pada `src/pages/ApprovalSettingsPage.tsx` selesai, termasuk guard `noUncheckedIndexedAccess` untuk `selectedModule`.
- 2026-12-12 11:52 — Tiket dibuat (`open`) dari handoff `DES-035`.

## Hasil
- Tujuan: Mengganti grid 8 card modul di `ApprovalSettingsPage.tsx` menjadi satu panel dengan `<Select>` pemilih target halaman/menu sesuai `UI-033`.
- Kelas perubahan: fe
- Perubahan: `src/pages/ApprovalSettingsPage.tsx` (state `selectedModuleKey`, memo `selectedModule` & `targetPageOptions`, single card target page, skeleton loading kolom kanan).
- Kontrak/Data: n/a — tidak ada perubahan API atau skema.
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3266 modules, 739ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md` (2026-12-02).
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: implementasi UI `UI-033` selesai dan `typecheck` + `build` lulus (QC dilewati sesuai `.agent/memory/project.md`).
