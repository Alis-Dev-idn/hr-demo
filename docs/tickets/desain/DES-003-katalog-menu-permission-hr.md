# DES-003: Rancangan Katalog Menu & Submenu HR untuk User Permission

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 15:28 |

## Tugas
Menyusun rancangan katalog menu dan submenu standar aplikasi HR (Human Resources) agar dapat difilter oleh user sebelum ditambahkan ke enum/katalog permission, serta menjadi acuan struktur navigasi sidebar dan manajemen role di `hr-frontend` dan `hr-backend`.

## Referensi
- Kode existing: `hr-backend/src/models/users/user.permission.model.ts`, `hr-backend/src/modules/auth/permission.sync.ts`, `hr-frontend/src/components/organisms/Sidebar.tsx`
- Desain index: `docs/design/_index.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-02 | Pemisahan enum user permission ke folder `data` diterapkan di repository mana? | `hr-backend` dan `hr-frontend` — sekalian siapkan `src/data/` di `hr-frontend` untuk kebutuhan UI role/sidebar nanti | user |
| 2026-12-02 | Apa saja yang dipisahkan ke folder `src/data/`? | Semua enum permission (`PermissionMenuCode`, `PermissionSubMenuCode`, `PermissionActionCode`, `PermissionResourceType`) + `PERMISSION_CATALOG` | user |
| 2026-12-02 | Bagaimana penanganan daftar menu & submenu HR standar? | Refactor enum ke `src/data/` sekarang, lalu sajikan daftar menu & submenu HR standar untuk difilter user terlebih dahulu sebelum masuk kode/DB | user |

<!-- Level: standar — menyentuh struktur data otorisasi/RBAC di dua repository dan menyusun katalog referensi menu HR -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-003 | done | Katalog menu & submenu HR standar selesai (`UI-003`) |
| 2 | Architect | ARC-003 | done | `ADR-002` selesai: desain `src/data/permissions.data.ts` di BE & FE |
| 3 | Software Engineer | SE-003 / SE-024 (backend) | done | Refactor `src/data/` di `hr-backend` & `hr-frontend` + verifikasi build lulus |
Jalur: Designer → Architect → Software Engineer · Level: standar · Mode: lanjut-terus
Dilewati: QC (berdasarkan `project.md`: tahap QC & unit test dilewati atas instruksi eksplisit user 2026-12-02)

## Kriteria Selesai
- [x] Katalog menu & submenu standar aplikasi HR tersusun jelas (pengelompokan domain, kode blok 100-an, rekomendasi aksi CRUD, dan catatan filter untuk user) di `docs/design/UI-003-katalog-menu-permission-hr.md`.
- [x] `docs/design/_index.md` diperbarui dengan `UI-003`.
- [x] Tidak ada file kode yang diubah oleh Designer.
- [x] Tiket handoff `ARC-003` dibuat untuk Architect.

## Checklist Pengerjaan
- [x] Klarifikasi Awal Terpadu selesai dan dicatat.
- [x] Susun katalog menu & submenu standar HR di `docs/design/UI-003-katalog-menu-permission-hr.md`.
- [x] Daftarkan `UI-003` di `docs/design/_index.md`.
- [x] Buat tiket handoff `ARC-003` dan tutup `DES-003`.

## Log Progres
- 2026-12-02 15:29 — `UI-003` selesai disusun dan didaftarkan di `docs/design/_index.md`. Handoff ke Architect (`ARC-003`).
- 2026-12-02 15:28 — Tiket dibuat (`in-progress`). Memulai penyusunan katalog menu HR standar (`UI-003`).
- 2026-12-02 15:28 — Adaptasi: `UI-003` berfokus pada arsitektur informasi menu/navigasi HR & matriks permission (tanpa wireframe/motion detail layar baru karena belum masuk implementasi halaman CRUD), sesuai kebutuhan user untuk memfilter menu terlebih dahulu.

## Hasil
- Ringkasan: Katalog menu & submenu standar HR (blok inti `100`–`500` dan opsional `600`–`900`) disusun di `UI-003` untuk difilter user di akhir.
- Artefak: [UI-003-katalog-menu-permission-hr.md](../../design/UI-003-katalog-menu-permission-hr.md)
- Verifikasi: n/a — dokumen desain (`UI-003`)
- Handoff: ARC-003
