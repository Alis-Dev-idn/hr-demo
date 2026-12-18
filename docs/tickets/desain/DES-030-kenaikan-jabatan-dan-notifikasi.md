# DES-030: Desain UI Menu Kenaikan Jabatan, Pengingat Warna, & Notifikasi

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 13:38 |

## Tugas
Merancang spesifikasi UI untuk:
1. Submenu **Kenaikan Jabatan** (`107`) di grup **Kepegawaian** (`100`): daftar jadwal kenaikan jabatan dengan kode warna (**Hijau** > H-30 / masih lama, **Kuning** H-30 s/d H-1 / mendekati, **Merah** >= H-0 / sudah melebihi), mode **Manual (default)** & **Otomatis (rentang bulan dari tanggal mulai menjabat/masuk, bisa override per pegawai)**, aksi Admin **Terapkan Kenaikan** (baru mengubah jabatan & mencatat riwayat) / **Tandai Selesai**, serta pengaturan **Jabatan yang Ditunjuk** sebagai penerima pengingat dan ambang batas hari kuning.
2. Kartu/banner pengingat Kenaikan Jabatan di **Dashboard** (untuk Admin, Jabatan yang ditunjuk, & User bersangkutan).
3. Bagian pengingat Kenaikan Jabatan di **Profil Saya** (`ProfilePage`) & **Detail Pegawai** (`EmployeeDetailPage`).
4. **Menu/Pusat Notifikasi** in-app (ikon lonceng + badge jumlah belum dibaca + dropdown/drawer & halaman riwayat notifikasi) di Navbar untuk Admin, Jabatan yang ditunjuk, dan User bersangkutan.

## Referensi
- User request langsung (2026-12-10)
- `hr-frontend/.agent/context/src-employees-settings.md`
- `hr-frontend/docs/design/_index.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-10 | Ambang batas warna Hijau / Kuning / Merah? | Kuning <= 30 hari sebelum target (H-30 s/d H-1, dapat diubah), Merah >= hari target (H-0 / lewat), Hijau > 30 hari | user |
| 2026-12-10 | Aturan mode Otomatis vs Manual (default)? | Default manual per pegawai (input target tanggal); mode otomatis pilih rentang bulan (12/24/36 bln atau custom) dari tanggal mulai menjabat/masuk, bisa override per pegawai | user |
| 2026-12-10 | Tindak lanjut Admin saat pengingat muncul/merah? | Tidak otomatis ganti jabatan; pengingat tetap aktif sampai Admin menekan tombol 'Terapkan Kenaikan' (memperbarui jabatan pegawai) atau 'Tutup/Selesai' | user |
| 2026-12-10 | Lokasi pengingat & notifikasi? | Halaman Kenaikan Jabatan di Kepegawaian, banner/kartu di Dashboard, bagian di Profil Saya & Detail Pegawai, serta menu Notifikasi baru | user |

<!-- Level: penuh — fitur lintas modul (Kepegawaian, Dashboard, Profil, Notifikasi) pada hr-backend dan hr-frontend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-030 | done | Spesifikasi UI Kenaikan Jabatan & Notifikasi (`UI-028`) |
| 2 | Architect | ARC-021 | done | Skema DB, kontrak API, permission `107`, & engine notifikasi (`ADR-016`) |
| 3 | Software Engineer (Backend) | SE-053 | done | Implementasi di `hr-backend` (`npm.cmd run build` hijau) |
| 4 | Software Engineer (Frontend) | SE-071 | done | Implementasi di `hr-frontend` (`typecheck` & `build` hijau) |
Jalur: Fitur baru (tanpa PM, tanpa QC sesuai `project.md`) · Level: penuh · Mode: lanjut-terus
Dilewati: PM (user langsung memberi requirement & klarifikasi terjawab), QC (dilewati sesuai `project.md`)

## Kriteria Selesai
- [x] Dokumen `docs/design/UI-028-kenaikan-jabatan-dan-notifikasi.md` selesai dan terdaftar di `docs/design/_index.md` dengan status `disetujui`.
- [x] Seluruh state (default, hover, focus, active, disabled, loading, empty, error, sukses), responsif (375px, 768px, 1280px+), motion (`prefers-reduced-motion`), dan aksesibilitas WCAG AA terdefinisi.
- [x] Tiket handoff `ARC-021` dibuat di `docs/tickets/architect/`.

## Checklist Pengerjaan
- [x] Audit komponen, token (`src/index.css`), Navbar/Topbar, Dashboard, ProfilePage, dan EmployeesPage.
- [x] Tetapkan arah kreatif, eksplorasi minimal 2 konsep, user flow, dan wireframe.
- [x] Tulis spesifikasi lengkap `UI-028-kenaikan-jabatan-dan-notifikasi.md` dan daftarkan di `docs/design/_index.md`.
- [x] Buat tiket `ARC-021` untuk Architect dan tutup `DES-030`.

## Log Progres
- 2026-12-10 13:39 — `UI-028` selesai, terdaftar di `docs/design/_index.md`, handoff ke `ARC-021`, `DES-030` ditutup `done`.
- 2026-12-10 13:38 — Tiket dibuat (`in-progress`) setelah Klarifikasi Awal Terpadu selesai dijawab user. Level: penuh.

## Hasil
- Ringkasan: Spesifikasi UI Kenaikan Jabatan (`107`), pengingat kode warna (Hijau/Kuning/Merah), dan Pusat Notifikasi (`NotificationBell` + `/notifications`) selesai dirancang di `UI-028`.
- Artefak: `docs/design/UI-028-kenaikan-jabatan-dan-notifikasi.md`
- Verifikasi: Lolos checklist kualitas & Uji Anti-Kaku (`03-desain-ui.md` Bagian 14).
- Handoff: ARC-021
