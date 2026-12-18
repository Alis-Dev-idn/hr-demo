# SE-199: Samakan Format `/users/new` (`UserCreatePage`) dengan Tabel + Modal Detail & Default Role/Password (`/employees/new`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-193 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 14:45 |

## Tugas
Menyeragamkan tampilan dan alur halaman `/users/new` (`UserCreatePage.tsx`) agar sama dengan `/employees/new` (`EmployeeCreatePage.tsx`):
1. Mengubah daftar kartu menjadi **Tabel** multi-entri (`No.`, `Username *`, `Email`, `Role *`, `Validasi`, `Aksi`) dengan tombol **Detail** yang membuka **Modal Detail** (Password, opsi kirim password acak ke email, serta Kuota User/Pegawai untuk Tenant Admin).
2. Menambahkan panel **Atur Role & Password Default untuk Semua User Baru** di bagian atas; saat aktif, `Role Akun Default` dan `Password Default` diisi sekali di atas dan pengaturan role/password di Modal Detail disembunyikan.
3. Menerapkan validasi ketat **all-or-nothing** (menolak penyimpanan seluruh baris bila ada satu saja yang belum lengkap/duplikat) dan menyembunyikan `QuotaMeter` bila kuota unlimited (`limit === null`).

## Referensi
- Tiket induk: [SE-193](SE-193-tambah-pegawai-user-multiple-dan-hapus-user.md)
- Referensi pola UI: [SE-195](SE-195-redesign-tabel-tambah-pegawai-multiple.md), [SE-197](SE-197-atur-role-password-default-hide-detail-akun.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| - | tidak ada — instruksi langsung menyamakan format dengan tambah pegawai | - | - |

<!-- Level: standar — redesign halaman UserCreatePage.tsx mengikuti pola EmployeeCreatePage.tsx. -->

## Kriteria Selesai
- [ ] `UserCreatePage.tsx` menggunakan layout tabel multi-entri + modal detail.
- [ ] Panel **Atur Role & Password Default** tersedia di atas; saat aktif, input role & password di detail/baris disembunyikan/terkunci.
- [ ] Validasi menolak seluruh penyimpanan jika ada baris yang belum lengkap/valid/duplikat.
- [ ] `QuotaMeter` tidak tampil saat `limit === null`.
- [ ] `vite build` & `typecheck` (`UserCreatePage.tsx`) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Redesign `UserCreatePage.tsx` mengikuti pola `EmployeeCreatePage.tsx`.
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket `SE-199`, `_index.md`, dan `git commit`.

## Log Progres
- 2026-12-16 14:50 — Redesign `UserCreatePage.tsx` selesai (tabel multi-entri + modal detail, panel Atur Role & Password Default, validasi all-or-nothing, sembunyikan QuotaMeter saat unlimited). `vite build` lulus & typecheck 0 error pada `UserCreatePage.tsx`. Tiket ditutup (`done`).
- 2026-12-16 14:45 — Tiket dibuat dari instruksi langsung user, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Halaman `/users/new` (`UserCreatePage.tsx`) berhasil diseragamkan dengan pola tabel + modal detail `/employees/new`.
- Artefak: `src/main/pages/users/UserCreatePage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 700ms`), `npm.cmd run typecheck` → 0 error pada `UserCreatePage.tsx`.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
