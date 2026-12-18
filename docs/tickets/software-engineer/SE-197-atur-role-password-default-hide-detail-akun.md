# SE-197: Tambah Pilihan Role Default di Panel Atas & Sembunyikan Blok Akun Login pada Detail Pegawai (`/employees/new`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-195 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 14:15 |

## Tugas
Memperbarui panel switch di bagian atas `EmployeeCreatePage.tsx` (`/employees/new`) menjadi **Atur Role & Password Default**:
1. Saat switch aktif, tampilkan input **Role Akun Default** (`Select` dari daftar role) berdampingan dengan **Password Default**.
2. Seluruh pegawai baru otomatis dibuatkan akun dengan username dari nama pegawai, role dari **Role Akun Default**, dan password dari **Password Default**.
3. Saat switch aktif, sembunyikan (hide) seluruh blok **Akun Login Pegawai** di dalam Modal Detail tiap baris pegawai.

## Referensi
- Tiket induk: [SE-195](SE-195-redesign-tabel-tambah-pegawai-multiple.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| - | tidak ada — instruksi langsung dan spesifik | - | - |

<!-- Level: mini — penyesuaian panel switch dan visibilitas blok akun di modal detail. -->

## Kriteria Selesai
- [ ] Switch panel atas `EmployeeCreatePage.tsx` menyediakan pilihan **Role Akun Default** dan **Password Default**.
- [ ] Validasi & penyimpanan memakai `defaultRoleId` dan `defaultPassword` saat switch aktif.
- [ ] Blok **Akun Login Pegawai** di dalam Modal Detail disembunyikan (`!useDefaultPassword`) saat switch aktif.
- [ ] `vite build` & `typecheck` (file terkait) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Perbarui `EmployeeCreatePage.tsx` (state `defaultRoleId`, UI Select Role di panel atas, validasi & payload `createEmployeeApi`, sembunyikan blok Akun Login Pegawai di Modal Detail).
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket `SE-197`, `_index.md`, dan `git commit`.

## Log Progres
- 2026-12-16 14:20 — Penambahan `Role Akun Default` di panel atas & penyembunyian blok `Akun Login Pegawai` di Modal Detail saat switch aktif selesai. `vite build` lulus & typecheck 0 error pada `EmployeeCreatePage.tsx`. Tiket ditutup (`done`).
- 2026-12-16 14:15 — Tiket dibuat dari instruksi langsung user atas SE-195, level: mini, status `in-progress`.

## Hasil
- Ringkasan: Panel atas `/employees/new` kini menyediakan **Atur Role & Password Default**, dan blok `Akun Login Pegawai` di Modal Detail disembunyikan saat switch aktif.
- Artefak: `src/main/pages/employees/EmployeeCreatePage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 644ms`), `npm.cmd run typecheck` → 0 error pada `EmployeeCreatePage.tsx`.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
