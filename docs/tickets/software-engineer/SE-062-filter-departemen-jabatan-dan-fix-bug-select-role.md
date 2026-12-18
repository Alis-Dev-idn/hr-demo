# SE-062: Filter Departemen pada Jabatan Master Data & Perbaikan Bug Select Role Default

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 11:11 |

## Tugas
Pada halaman Master Data (`MasterDataPage`), tambahkan pilihan departemen pada form create/edit jabatan, tambahkan filter `<Select>` departemen pada tab Jabatan untuk memilih departemen terlebih dahulu, perbaiki bug field "Role Default (Hak Akses)" yang tampil ganda pada form create/edit jabatan, dan perbaiki bug komponen `<Select>` di mana teks nilai/placeholder tidak memiliki opacity saat sedang search/fokus.

## Referensi
- `src/pages/MasterDataPage.tsx`, `src/features/settings/settings.schema.ts`, `src/features/settings/settings.api.ts`
- `src/components/atoms/Select.tsx`
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-045-master-jabatan-ikat-departemen-dan-script-hapus.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-10 | Bagaimana alur filter & create jabatan? | Tab Jabatan menampilkan `<Select>` filter departemen; saat departemen dipilih, tabel jabatan terfilter dan tombol tambah otomatis prefill departemen tersebut. Di modal create/edit jabatan, `<Select>` Departemen wajib dipilih. | Instruksi user + konvensi `project.md` |

<!-- Level: standar — perubahan UI Master Data, schema/API FE, & perbaikan bug komponen Select -->

## Kriteria Selesai
- [x] `MasterPositionDto` & `createPositionApi`/`updatePositionApi`/`listPositionsApi` mendukung `departmentId` & `department`.
- [x] Tab Jabatan di `MasterDataPage.tsx` memiliki filter `<Select>` departemen, menampilkan info departemen pada tabel, dan mewajibkan pilihan departemen di modal create/edit jabatan.
- [x] Bug duplikasi field "Role Default (Hak Akses)" di modal create/edit jabatan teratasi (hanya muncul sekali).
- [x] Bug teks `singleValue` pada `Select.tsx` saat `isSearchable` fokus/search dibuat redup (opacity) agar tidak bertabrakan visual dengan kursor ketik.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `settings.schema.ts` dan `settings.api.ts` untuk `departmentId`, `department`, dan query filter `listPositionsApi`
- [x] Perbaiki `Select.tsx` agar `singleValue` meredup (`opacity`) saat focused/menuIsOpen pada mode searchable
- [x] Update `MasterDataPage.tsx`: hapus duplikat `Role Default`, tambah `<Select>` departemen di modal & filter `<Select>` departemen di tab Jabatan, serta tampilkan departemen di tabel Jabatan
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`, lalu sinkronkan `docs/CHANGELOG.md`

## Log Progres
- 2026-12-10 11:11 — `typecheck` & `build` lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup oleh SE sesuai `project.md`.
- 2026-12-10 11:09 — Tiket dibuat (panggilan langsung user, level `standar`), status `in-progress`.

## Hasil
- Tujuan: Menambah pengikatan & filter departemen pada tab Jabatan `MasterDataPage` serta memperbaiki bug duplikat `Role Default` dan `Select` searchable opacity.
- Kelas perubahan: fe
- Perubahan: `src/features/settings/settings.schema.ts`, `src/features/settings/settings.api.ts`, `src/components/atoms/Select.tsx`, `src/pages/MasterDataPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` (`[Unreleased]`), `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer: typecheck & build hijau, QC dilewati sesuai `project.md`.
