# SE-076: Tambah Filter Opsional Departemen pada Modal Tambah/Edit Jadwal Kenaikan Jabatan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P2 |
| Induk | SE-071 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:22 |

## Tugas
Menambahkan input `<Select>` **Filter Departemen (Opsional)** pada modal Tambah/Edit Jadwal Kenaikan Jabatan di `PromotionsPage.tsx` untuk memfilter daftar **Pegawai** (`AsyncSelect`) dan **Jabatan Tujuan** (`Select`).

## Kriteria Selesai
- [x] Filter departemen opsional tersedia di modal Tambah/Edit Jadwal Kenaikan Jabatan.
- [x] Pilihan Pegawai & Jabatan Tujuan terfilter otomatis saat departemen dipilih.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Load `listDepartmentsApi` di `PromotionsPage.tsx`.
- [x] Tambah state `formDepartmentId`, filter `loadEmployeeOptions` & `filteredPositionOptions`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:22 — Filter opsional Departemen ditambahkan pada modal Tambah/Edit Jadwal di `PromotionsPage.tsx`. `typecheck` & `build` lulus 0 error. `SE-076` ditutup `done`.

## Hasil
- Ringkasan: Modal Tambah/Edit Jadwal Kenaikan Jabatan kini memiliki filter Departemen opsional yang otomatis menyaring pilihan Pegawai dan Jabatan Tujuan.
- Artefak: `src/pages/PromotionsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
