# SE-201: Placeholder Otomatis & Tombol Batal Pilih (`isClearable`) Global pada `Select` dan `AsyncSelect`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 06:29 |

## Tugas
Mengubah perilaku seluruh komponen `Select` dan `AsyncSelect` secara global agar:
1. Opsi default bernilai kosong (`value: ''`, misalnya "— Pilih ... —", "— Semua ... —", "— Tidak Ada ... —") tidak tampil sebagai pilihan di dalam daftar dropdown, melainkan otomatis menjadi `placeholder` ketika belum ada nilai yang dipilih (`value === ''`).
2. Menampilkan tombol tanda silang (`×` / `isClearable = true` secara default) pada `Select` dan `AsyncSelect` untuk membatalkan/mengosongkan pilihan secara global.

## Referensi
- Komponen terkait: `src/main/components/atoms/Select.tsx`, `src/main/components/atoms/AsyncSelect.tsx`, `src/main/components/atoms/select-theme.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | tidak ada — instruksi eksplisit user untuk menerapkan placeholder otomatis & tombol clear (`×`) secara global di semua input select | - | user |

<!-- Level: standar — perubahan komponen atom global yang dipakai di seluruh halaman. -->

## Kriteria Selesai
- [x] `Select` memfilter opsi `value === ''` dari daftar dropdown dan menjadikannya fallback `placeholder`, serta mengaktifkan `isClearable = true` secara default.
- [x] `AsyncSelect` memfilter opsi `value === ''` dari `staticPrefixOptions` agar tidak masuk ke daftar dropdown dan menjadikannya fallback `placeholder`, serta mengaktifkan `isClearable = true` secara default.
- [x] `select-theme.ts` menata `clearIndicator` agar serasi dengan tema komponen.
- [ ] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. *(Catatan: `vite.cmd build` lulus 0 error & 0 error TS pada file yang diubah; `npm.cmd run typecheck` gagal pada error pra-ada di luar scope SE-201 seperti `SettingsPageShell.tsx`, `use-approval-list.ts`, dan `src/test/`.)*
- [x] `docs/CHANGELOG.md` `[Unreleased]`, `docs/route-map.md`, tiket `SE-201`, dan `docs/tickets/_index.md` diperbarui, lalu `git commit` lokal sesuai `project.md`.

## Checklist Pengerjaan
- [x] Perbarui `src/main/components/atoms/select-theme.ts` (styling `clearIndicator`)
- [x] Perbarui `src/main/components/atoms/Select.tsx` (strip `value === ''` ke `placeholder`, default `isClearable = true`)
- [x] Perbarui `src/main/components/atoms/AsyncSelect.tsx` (strip `value === ''` dari `staticPrefixOptions` ke `placeholder`, default `isClearable = true`)
- [x] Jalankan `npm.cmd run typecheck` & `vite.cmd build` di `hr-frontend`
- [x] Sinkronkan `docs/CHANGELOG.md`, cek `docs/route-map.md`, tutup tiket & update `docs/tickets/_index.md`, lalu `git commit`

## Log Progres
- 2026-12-17 06:29 — `Select.tsx`, `AsyncSelect.tsx`, dan `select-theme.ts` diperbarui. `vite.cmd build` lulus dan 0 error TS pada file terkait (`npm.cmd run typecheck` masih memiliki error pra-ada di file lain di luar scope). Tiket ditutup (`done`).
- 2026-12-17 06:27 — Tiket dibuat dari instruksi langsung user, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Mengubah seluruh `Select` dan `AsyncSelect` secara global agar opsi default bernilai kosong (`value: ''`) tidak tampil sebagai pilihan di dropdown melainkan otomatis menjadi `placeholder`, serta mengaktifkan tombol batal pilih (`×` / `isClearable = true`) secara default dengan styling `clearIndicator` di `select-theme.ts`.
- Artefak: `src/main/components/atoms/Select.tsx`, `src/main/components/atoms/AsyncSelect.tsx`, `src/main/components/atoms/select-theme.ts`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-201-global-select-placeholder-dan-clearable.md`, `docs/tickets/_index.md`
- Verifikasi: `./node_modules/.bin/vite.cmd build` → lulus (4.12s); `./node_modules/.bin/tsc.cmd --noEmit` → 0 error pada file yang diubah (`npm.cmd run typecheck` gagal pada error pra-ada di luar scope).
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati).
