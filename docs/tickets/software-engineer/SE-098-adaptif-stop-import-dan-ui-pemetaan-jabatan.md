# SE-098: Filter Adaptif Baris Stop Import Pegawai & Absensi + Perbaikan UI Pemetaan Jabatan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-094 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:22 |

## Tugas
1. Membuat `hr-worker/employee_worker.py` adaptif mendeteksi batas akhir data pegawai dan menghentikan/melewati baris gangguan/sub-tabel di bawah tabel utama (seperti `PERUBAHAN STATUS KARYAWAN DAN JABATAN`, `MUTASI DAN ROTASI`, `REKAP`, `TOTAL`, baris kosong beruntun).
2. Membuat `hr-worker/attendance_worker.py` adaptif mendeteksi kolom nama/tanggal, matching NIP/fuzzy nama, dan batas akhir data.
3. Memperbaiki UI `EmployeeExcelImportModal.tsx`: hapus dropdown `Role Default Akun Baru` di samping password, tambahkan header kolom `Jabatan`, `Departemen`, `Role` di tab Pemetaan Jabatan, dan hilangkan opsi `— Custom —`.

## Kriteria Selesai
- [x] `employee_worker.py` & `attendance_worker.py` lulus `py_compile` + test assertions.
- [x] `EmployeeExcelImportModal.tsx` lulus `typecheck` & `build`.
- [x] Commit perubahan yang relevan di `hr-worker` & `hr-frontend`.

## Checklist Pengerjaan
- [x] Update `hr-worker/employee_worker.py` & `hr-worker/attendance_worker.py`.
- [x] Update `EmployeeExcelImportModal.tsx`.
- [x] Verifikasi `py_compile`, `typecheck`, & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:25 — `py_compile`, worker stop-detection assertions, `typecheck`, & `build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:22 — Level: mini — perbaikan stop-detection import worker & UI pemetaan jabatan. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Worker pegawai & absensi kini adaptif berhenti pada sub-tabel/footer/baris kosong beruntun (seperti `PERUBAHAN STATUS KARYAWAN DAN JABATAN`, `MUTASI DAN ROTASI`, `REKAP`, `TOTAL`) serta mendukung fuzzy/NIP matching pada absensi; modal import pegawai menghapus dropdown `Role Default Akun Baru` di samping password, menghapus opsi `— Custom —`, dan menambah header kolom `Jabatan`, `Departemen`, `Role`.
- Artefak: `../hr-worker/employee_worker.py`, `../hr-worker/attendance_worker.py`, `src/features/employees/EmployeeExcelImportModal.tsx`
- Verifikasi: `python -m py_compile` + stop-detection tests (OK); `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
