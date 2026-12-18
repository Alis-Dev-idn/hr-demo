# SE-195: Redesign Halaman Tambah Pegawai Multiple Menjadi Tabel + Modal Detail, Global Default Password, & Validasi All-or-Nothing

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-193 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 13:40 |

## Tugas
Memperbaiki tata letak `/employees/new` (`EmployeeCreatePage.tsx`):
1. Mengubah tampilan daftar kartu yang berantakan menjadi **Tabel** untuk input cepat kolom utama (`NIP`, `Nama Lengkap`, `Departemen`, `Jabatan`, `Status`, `Akun`) disertai tombol **Detail** yang membuka **Modal Detail** (3 tab: `Kepegawaian`, `Data Pribadi & Alamat`, `Riwayat & Rekening`).
2. Menghapus tampilan badge/meter `Tanpa Batas (Unlimited)` pada halaman tambah pegawai (`QuotaMeter` hanya tampil jika kuota terbatas `limit !== null`).
3. Menambahkan panel **Set Password Default** di bagian atas halaman: jika aktif, `createAccount` otomatis aktif dan terkunci (`username` otomatis di-generate dari `Nama Lengkap`, password memakai password default, pilihan user/akun di detail terkunci).
4. Menolak seluruh penyimpanan jika ada satu saja baris yang belum lengkap/tidak valid sebelum mengeksekusi API (`all-or-nothing` validation gate).

## Referensi
- Tiket induk: [SE-193](SE-193-tambah-pegawai-user-multiple-dan-hapus-user.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Bentuk UI, validasi, & default password tambah pegawai | Tabel + modal detail, tolak simpan jika ada yang tidak lengkap, hapus badge Unlimited, set default password di depan (username dari nama pegawai, pilihan user terkunci) | user |

<!-- Level: standar — redesign UI halaman EmployeeCreatePage.tsx. -->

## Kriteria Selesai
- [ ] `EmployeeCreatePage.tsx` menggunakan layout tabel untuk multi-entri + modal detail 3 tab untuk melengkapi informasi.
- [ ] Badge/meter `Tanpa Batas (Unlimited)` tidak tampil pada `/employees/new`.
- [ ] Panel `Set Password Default` tersedia di atas tabel; saat aktif, username diambil dari nama pegawai dan pengaturan akun/user per baris terkunci.
- [ ] Validasi menolak seluruh penyimpanan jika ada baris yang belum lengkap/valid, dengan penandaan error per baris.
- [ ] `vite build` & `typecheck` (file terkait) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Redesign `EmployeeCreatePage.tsx` (panel default password, tabel inline + modal detail, validasi ketat, sembunyikan `QuotaMeter` saat unlimited).
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket `SE-195`, `_index.md`, dan `git commit`.

## Log Progres
- 2026-12-16 13:50 — Redesign `EmployeeCreatePage.tsx` selesai (tabel multi-entri + modal detail 3 tab, panel Set Password Default + lock pilihan user, hapus badge Unlimited, validasi all-or-nothing). `vite build` lulus & typecheck 0 error pada `EmployeeCreatePage.tsx`. Tiket ditutup (`done`).
- 2026-12-16 13:40 — Tiket dibuat dari feedback langsung user atas SE-193, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Halaman `/employees/new` (`EmployeeCreatePage.tsx`) berhasil dirombak menjadi tabel + modal detail dengan Set Password Default global dan validasi all-or-nothing.
- Artefak: `src/main/pages/employees/EmployeeCreatePage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 702ms`), `npm.cmd run typecheck` → 0 error pada `EmployeeCreatePage.tsx`.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
