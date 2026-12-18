# DES-018: Perbaikan Layout Konten, Animasi Sidebar, Sinkronisasi Pegawai-Jabatan-User, Halaman Performa Pegawai, Guard Absensi, & Pie Chart Laporan Departemen

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung — multi-peran `[Desainer, Architect, Software Engineer]`) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 10:01 |

## Tugas
Merancang spesifikasi UI/UX (`UI-018`) untuk 8 item peningkatan di aplikasi HR:
1. Menghilangkan gap/ruang kosong berlebih pada layout konten halaman dashboard (hapus pembatasan `max-w-screen-2xl mx-auto` agar konten mengisi ruang kerja secara proporsional).
2. Memperbaiki animasi drawer sidebar mobile agar slide mulus dari kiri ke kanan saat dibuka dan kanan ke kiri saat ditutup (tanpa efek menghilang/opacity-0 pada panel drawer).
3. Mempertahankan logo (`BrandLogo` tanpa teks) bersama tombol perlebar (`PanelLeftOpen`) saat sidebar desktop dalam keadaan diperkecil (`collapsed`).
4. Mengubah toggle pembuatan akun di form Tambah Pegawai menjadi segmented control 2-pilihan eksplisit ("Buat Akun Baru" vs "Pilih User Tersedia") dan memfilter hanya user yang belum tertaut ke pegawai lain.
5. Menyinkronkan Jabatan (`MasterPosition`) dengan Role default (`defaultRoleId`), mewajibkan Departemen & Jabatan saat buat/edit pegawai, dan otomatis mengisi Role akun saat memilih Jabatan.
6. Membuat halaman terpisah Detail & Performa Pegawai (`/employees/:id`) dengan 2 tab: Profil & Edit Pegawai + Performa Absensi Individu.
7. Menolak absensi (clock-in/clock-out, pengajuan cuti/lembur/WFA) bagi user yang belum terdaftar sebagai pegawai aktif dengan Departemen, beserta banner informasi di UI.
8. Menambahkan filter & kolom Departemen pada Laporan Absensi serta Pie Chart (Recharts) Top Departemen Terajin vs Kurang Rajin berdasarkan persentase hadir tepat waktu (*present rate*).

## Referensi
- Desain target: [UI-018](../../design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md)
- Desain terkait: [UI-015](../../design/UI-015-sinkronisasi-pegawai-akun-user.md), [UI-013](../../design/UI-013-pengaturan-kepegawaian-laporan.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | (Poin 4) Bentuk opsi buat akun baru vs pilih user yang sudah ada | Segmented control 2 opsi eksplisit ('Buat Akun Baru' vs 'Pilih User Tersedia') + filter hanya user yang belum tertaut ke pegawai lain | user |
| 2026-12-08 | (Poin 5) Sinkronisasi hak akses Jabatan & Role | Jabatan terhubung ke 1 Role default (`MasterPosition.defaultRoleId`) — saat pilih Jabatan di form Pegawai, Role akun otomatis ter-sinkron (bisa override jika perlu) | user |
| 2026-12-08 | (Poin 6) Struktur halaman terpisah Edit & Performa Pegawai | Halaman baru `/employees/:id` dengan 2 tab: Profil & Edit Pegawai + Performa Absensi Individu (KPI, grafik ringkas, riwayat log) | user |
| 2026-12-08 | (Poin 7) Ketatnya pembatasan absensi user non-pegawai/tanpa departemen | Tolak clock-in/clock-out (dan pengajuan cuti/lembur/WFA) jika user belum tertaut ke pegawai aktif yang punya Departemen; tampilkan banner info di UI | user |
| 2026-12-08 | (Poin 8) Metrik & tampilan Pie Chart Laporan Departemen | Tambah filter & kolom Departemen di Laporan Absensi, plus Pie Chart Recharts untuk Departemen Terajin vs Kurang Rajin berdasarkan persentase hadir tepat waktu (present rate) | user |

<!-- Level: penuh — perubahan lintas modul FE+BE, perubahan skema DB, guard otorisasi absensi, dan halaman baru. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-018 | done | UI-018 disetujui |
| 2 | Architect | ARC-015 | done | ADR-006 di hr-backend disetujui |
| 3 | Software Engineer | SE-027 (BE) / SE-036 (FE) | done | Build backend & frontend lulus 0 error |
Jalur: Fitur lintas modul (Designer → Architect → SE; QC dilewati sesuai `project.md`) · Level: penuh · Mode: lanjut-terus
Dilewati: PM (panggilan langsung user), QC (instruksi user di `project.md`)

## Kriteria Selesai
- [x] Dokumen `docs/design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md` lengkap mencakup 8 item, state, motion, responsif, aksesibilitas, dan lolos Uji Anti-Kaku.
- [x] Terdaftar di `docs/design/_index.md` dengan status `disetujui`.
- [x] Tiket handoff untuk Architect (`ARC-015` di `hr-frontend` / `ARC-006` di `hr-backend`) dibuat berstatus `open`.

## Checklist Pengerjaan
- [x] Audit komponen & halaman terkait (`DashboardLayout`, `Sidebar`, `EmployeesPage`, `MasterDataPage`, `AttendanceLogPage`, `LeaveRequestPage`, `OvertimePage`, `AttendanceReportPage`)
- [x] Tulis spesifikasi lengkap `UI-018`
- [x] Daftarkan `UI-018` ke `docs/design/_index.md`
- [x] Buat tiket Architect (`ARC-015`) dan tutup `DES-018`

## Log Progres
- 2026-12-08 10:02 — `UI-018` selesai & terdaftar di index; handoff ke `ARC-015`.
- 2026-12-08 10:01 — Tiket induk `DES-018` dibuat (`in-progress`), Klarifikasi Awal Terpadu selesai dan dicatat.

## Hasil
- Ringkasan: Spesifikasi UI lengkap (`UI-018`) untuk 8 item perbaikan shell, sidebar, sinkronisasi pegawai-jabatan-user, halaman performa pegawai `/employees/:id`, guard absensi, dan Pie Chart laporan departemen.
- Artefak: `docs/design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md`
- Verifikasi: n/a — dokumen desain (lolos Uji Anti-Kaku).
- Handoff: ARC-015
