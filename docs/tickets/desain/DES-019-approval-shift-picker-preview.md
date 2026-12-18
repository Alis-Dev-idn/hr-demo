# DES-019: Spesifikasi UI Approval Berbasis Jabatan, Pengaturan Approval, Jadwal Shift Saya, Custom Date/Time Picker, Location Preview, & PDF Preview Lebar

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 11:45 |

## Tugas
Merancang spesifikasi UI untuk 6 kebutuhan pengguna:
1. Pada Absensi (`AttendanceLogPage`), tab/menu approval WFA/WFH muncul jika pegawai memiliki jabatan approver yang diatur admin; pegawai biasa hanya melihat informasi pengajuan & daftar ajuan terakhir miliknya.
2. Halaman tersendiri (`Pengaturan Approval`) di bawah grup Absensi (`400`) untuk mengatur jabatan mana yang berhak melakukan approval pada modul-modul ber-approval (Absensi/WFA, Cuti, Lembur, Shift).
3. Submenu baru di bawah grup Absensi (`400`) khusus pegawai (`Jadwal Shift Saya`) yang hanya menampilkan jadwal shift miliknya sendiri (jadwal pegawai lain tidak terlihat).
4. Komponen custom `DatePicker` dan `TimePicker` (selaras desain token UpaJiwa) menggantikan semua native `<input type="date">` dan `<input type="time">` di seluruh aplikasi.
5. Preview lokasi dalam modal (`LocationPreviewModal`) saat mengklik koordinat/lokasi di mana pun (tidak membuka tab baru).
6. Memperlebar tampilan preview PDF pada `FilePreviewModal` (`size="xl"`, `max-w-5xl` / `max-w-6xl`).

## Referensi
- Requirement: User Request (langsung)
- Desain terkait: [UI-016](../../design/UI-016-lokasi-map-geofence-wfa-wfh.md), [UI-011](../../design/UI-011-absensi-shift-kalender-batch1.md), [UI-012](../../design/UI-012-absensi-cuti-lembur-batch2.md)
- Tiket terkait: -

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Scope pegawai yang dapat di-approve oleh jabatan approver? | Semua pegawai dalam perusahaan/tenant yang sama | user |
| 2026-12-08 | Penempatan menu Pengaturan Approval? | Di bawah grup Absensi (`400`) sebagai submenu baru "Pengaturan Approval" | user |
| 2026-12-08 | Kriteria penentu hak approval pada Pengaturan Approval? | Jabatan saja (`MasterPosition`) — plus Admin/SuperAdmin tetap punya akses penuh secara default | user |
| 2026-12-08 | Penempatan submenu Shift khusus pegawai? | Di bawah grup Absensi (`400`) sebagai submenu "Jadwal Shift Saya" yang hanya menampilkan jadwal milik user login | user |

<!-- Level: penuh — menyentuh otorisasi/approval matrix lintas modul, submenu baru, komponen reusable global, serta kontrak backend & frontend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-019 | done | Spesifikasi UI-019 selesai & disetujui |
| 2 | Architect | ARC-016 | done | ADR-012 selesai |
| 3 | Software Engineer | SE-040 (FE) & SE-030 (BE) | done | Implementasi backend & frontend selesai dan build hijau |
Jalur: Designer → Architect → Software Engineer · Level: penuh · Mode: lanjut-terus
Dilewati: QC (sesuai aturan `project.md`: QC & unit test diabaikan; verifikasi dengan `tsc` & `vite build`)

## Kriteria Selesai
- [x] Spesifikasi UI lengkap (`UI-019`) terdokumentasi untuk seluruh 6 poin (arah kreatif, eksplorasi konsep, user flow, wireframe, komponen, state, motion, signature detail, microcopy, responsif, aksesibilitas).
- [x] `docs/design/_index.md` diperbarui dengan status `disetujui`.
- [x] Tiket handoff `ARC-016` dibuat di `docs/tickets/architect/` (status `open`).

## Checklist Pengerjaan
- [x] Gerbang Mulai: baca `AGENT.md`, `DESIGNER_SKILL.md`, rules `01`, `03`, `10`, `12`, `13`, `14`, `15`, `project.md`, & Klarifikasi Awal Terpadu.
- [x] Audit komponen atom/molecule/organism & token di `src/index.css` dan `src/components/`.
- [x] Susun spesifikasi `docs/design/UI-019-approval-shift-picker-preview.md` & daftarkan di `docs/design/_index.md`.
- [x] Jalankan Uji Anti-Kaku & buat tiket handoff Architect (`ARC-016`).

## Log Progres
- 2026-12-08 11:50 — Selesai: UI-019 ditulis & didaftarkan di `docs/design/_index.md`. Handoff ke `ARC-016`.
- 2026-12-08 11:45 — Level: penuh — menyentuh otorisasi approval berbasis jabatan, 2 submenu baru (`407`, `408`), komponen custom picker global, serta modal preview lokasi & PDF. Tiket induk dibuat dan Klarifikasi Awal Terpadu dicatat.
