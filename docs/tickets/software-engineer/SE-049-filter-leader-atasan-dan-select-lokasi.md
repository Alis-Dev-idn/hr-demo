# SE-049: Filter Atasan Hanya Leader & Ubah Lokasi Kerja Menjadi Input Select

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 15:02 |

## Tugas
1. Pada menu Tambah & Edit Pegawai (`EmployeesPage.tsx` dan `EmployeeDetailPage.tsx`), dropdown **Atasan Langsung** hanya menampilkan pegawai yang sudah ditetapkan sebagai **Leader** di Struktur Organisasi (memiliki minimal 1 bawahan).
2. Mengubah input **Lokasi Kerja** pada Tambah & Edit Pegawai (`EmployeesPage.tsx` dan `EmployeeDetailPage.tsx`) dari daftar tombol pill menjadi **input select** (`MultiSelect` berbasis `react-select`).

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Siapa yang boleh muncul di dropdown Atasan Langsung? | Hanya pegawai yang sudah ditetapkan sebagai Leader di Struktur Organisasi (memiliki minimal 1 bawahan) | user |

## Kriteria Selesai
- [x] Dropdown Atasan Langsung di `EmployeesPage` & `EmployeeDetailPage` hanya menampilkan Leader (punya ≥ 1 bawahan).
- [x] Input Lokasi Kerja di `EmployeesPage` & `EmployeeDetailPage` menggunakan `MultiSelect` (`react-select`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-08 15:02 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-08 15:01 — Tiket dibuat dari panggilan langsung user (peran default: Software Engineer). Klarifikasi selesai. Status `in-progress`.

## Hasil
- Tujuan: Memfilter dropdown Atasan Langsung agar hanya menampilkan Leader (punya ≥ 1 bawahan) dan mengubah Lokasi Kerja menjadi input `MultiSelect` pada Tambah & Edit Pegawai.
- Kelas perubahan: fe
- Perubahan: `src/components/atoms/Select.tsx` (`MultiSelect`), `src/components/atoms/index.ts`, `src/lib/async-options.ts` (`onlyIds`), `src/pages/EmployeesPage.tsx`, `src/pages/EmployeeDetailPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` → lulus (0 error); `npm.cmd run build` → lulus (`vite build` 3231 modules, 0 error).
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Dokumen diperbarui: `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: typecheck & build produksi hijau (`project.md`).
