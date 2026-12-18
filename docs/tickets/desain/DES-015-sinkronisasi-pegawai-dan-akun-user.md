# DES-015: Sinkronisasi Tambah Pegawai dengan Pembuatan Akun User & Kuota

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:23 |

## Tugas
Merancang spesifikasi UI untuk alur tambah/edit pegawai di `EmployeesPage.tsx` agar saat menambah pegawai dapat langsung dibuatkan akun user sekaligus secara default (toggle ON), lengkap dengan field Username (auto-fill NIP), Password (+ generator), Role default `User`, informasi kuota user & pegawai, serta opsi penautan akun eksisting atau tanpa akun.

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-015 | done | UI-015 disetujui |
| 2 | Architect | ARC-013 | done | ADR-010 + api-spec selesai |
| 3 | Software Engineer | SE-031 | done | Implementasi BE & FE selesai |
Jalur: Fitur standar (Designer → Architect → SE, QC dilewati sesuai `project.md`) · Level: standar · Mode: lanjut-terus
Dilewati: PM (user langsung), QC (instruksi user 2026-12-02 di `project.md`)

## Referensi
- Requirement: n/a — panggilan langsung user
- Desain / ADR / API: [UI-013](../../design/UI-013-pengaturan-kepegawaian-laporan.md), [SE-028](../software-engineer/SE-028-pemisahan-kuota-user-dan-pegawai.md)
- Tiket terkait: -

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-06 | Alur pembuatan akun saat Tambah Pegawai | Toggle "Buat akun login sekaligus" aktif secara default (ON), dengan opsi dimatikan atau ditautkan ke akun eksisting | user (setuju rekomendasi 1a) |
| 2026-12-06 | Aturan limit kuota SaaS (`userQuota` vs `employeeQuota`) | Tetap pisah `userQuota` & `employeeQuota`; saat buat pegawai + akun baru, sistem memvalidasi keduanya secara atomik | user (setuju rekomendasi 2a) |
| 2026-12-06 | Detail akun awal (username, password, role) | Username auto-fill dari NIP (bisa diedit), password manual + tombol auto-generate, role default `User` (bisa dipilih) | user (setuju rekomendasi 3) |
| 2026-12-06 | Sinkronisasi status saat pegawai `inactive` | Otomatis nonaktifkan akun user terkait (`isActive = false`) saat `employmentStatus` pegawai diubah ke `inactive` | user (setuju rekomendasi 4a) |

## Kriteria Selesai
- [x] Spesifikasi `docs/design/UI-015-sinkronisasi-pegawai-akun-user.md` selesai & terdaftar di `docs/design/_index.md`.
- [x] Mencakup alur, layout modal, komponen atomic yang dipakai ulang, seluruh state (default, toggle off, kuota penuh, error, loading), microcopy i18n, dan aksesibilitas.
- [x] Tiket handoff `ARC-013` dibuat untuk Architect.

## Checklist Pengerjaan
- [x] Audit komponen atomic & token warna/layout di `EmployeesPage.tsx` dan `src/components/`.
- [x] Tulis spesifikasi UI-015 di `docs/design/UI-015-sinkronisasi-pegawai-akun-user.md`.
- [x] Daftarkan `UI-015` di `docs/design/_index.md` dengan status `disetujui`.
- [x] Buat tiket `ARC-013` (`open`), tutup `DES-015` (`done`), sinkronkan `docs/tickets/_index.md`.

## Log Progres
- 2026-12-06 21:23 — `UI-015` selesai dan didaftarkan di `docs/design/_index.md`. Tiket `ARC-013` dibuat untuk Architect. `DES-015` ditutup (`done`).
- 2026-12-06 21:22 — Memulai peran Designer (`DES-015` in-progress). Seluruh keputusan produk/desain sudah dikonfirmasi user.

## Hasil
- Ringkasan: Spesifikasi UI-015 selesai — panel toggle "Buat Akun Login Sekaligus" (ON default), auto-fill username dari NIP, password + generator, role default `User`, warning kuota user penuh, dan catatan penonaktifan akun saat status pegawai `inactive`.
- Artefak: `docs/design/UI-015-sinkronisasi-pegawai-akun-user.md`, `docs/design/_index.md`, `docs/tickets/architect/ARC-013-arsitektur-sinkronisasi-pegawai-user.md`
- Verifikasi: n/a — dokumen desain UI-015 lengkap dan konsisten dengan token/komponen atomic yang ada.
- Handoff: `ARC-013` (Architect)
