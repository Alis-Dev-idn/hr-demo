# SE-066: Filter Departemen pada Modal Tambah Tim Organisasi & Tab Leader Antar Departemen

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 11:41 |

## Tugas
Pada `OrgChartPage`:
1. Di modal `Atur Tim / Bawahan`, wajibkan pemilihan Departemen terlebih dahulu sebelum menampilkan daftar kandidat Atasan/Leader dan Bawahan Langsung di departemen tersebut.
2. Tambahkan tab khusus `Leader Antar Departemen` yang hanya menampilkan para leader dari setiap departemen beserta jumlah anggota timnya.

## Referensi
- `src/pages/OrgChartPage.tsx`

<!-- Level: standar — perubahan UI OrgChartPage -->

## Kriteria Selesai
- [x] Modal `Atur Tim / Bawahan` memiliki `<Select>` Departemen di paling atas; pada mode tambah, kandidat Atasan/Leader dan Bawahan hanya muncul setelah departemen dipilih dan hanya menampilkan pegawai dari departemen tersebut.
- [x] Pada mode edit, departemen otomatis terisi dari departemen leader yang diedit.
- [x] `OrgChartPage` memiliki tab ke-3 (`Leader Departemen`) yang menampilkan daftar leader per departemen (hanya leader saja, tanpa daftar bawahan panjang).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah state `modalDeptKey` & filter kandidat berdasarkan departemen di `OrgChartPage.tsx`
- [x] Tambah tab `leaders` (`Leader Departemen`) dan tampilannya di `OrgChartPage.tsx`
- [x] Verifikasi `typecheck` & `build` dan update `CHANGELOG.md`

## Log Progres
- 2026-12-10 11:41 — `typecheck` & `build` lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup oleh SE sesuai `project.md`.
- 2026-12-10 11:41 — Tiket dibuat (panggilan langsung user, level `standar`), status `in-progress`.

## Hasil
- Tujuan: Mewajibkan pemilihan departemen pada modal tambah tim `OrgChartPage` dan menambah tab `Leader Departemen`.
- Kelas perubahan: fe
- Perubahan: `src/pages/OrgChartPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` (`[Unreleased]`), `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
