# SE-123: Rapikan Tabel Log Aksi Per Hari & Modal Detail Aktivitas Harian

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 13:45 |

## Tugas
Perbarui halaman Log Aksi (`AuditLogsPage.tsx`) agar tabel utama menampilkan ringkasan **per hari** (`GET /api/audit-logs/daily`), dan saat tombol lihat detail ditekan, modal menampilkan seluruh daftar aktivitas pada hari tersebut (berpaginasi) lengkap dengan rincian perubahan (diff) per aksi.

## Referensi
- Kode terkait: `src/features/audit-logs/auditLogs.api.ts`, `src/pages/AuditLogsPage.tsx`
- Tiket backend terkait: `../hr-backend/docs/tickets/software-engineer/SE-090-audit-log-ringkasan-per-hari.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — struktur tabel & modal `AuditLogsPage` sudah ada | Tabel utama menampilkan baris per hari; modal detail memuat `listAuditLogsApi` untuk tanggal tersebut dengan expandable diff per item | kode |

<!-- Level: standar — Perubahan tampilan tabel & modal detail di `AuditLogsPage` + API client. -->

## Kriteria Selesai
- [x] `listDailyAuditLogsApi` tersedia di `src/features/audit-logs/auditLogs.api.ts`.
- [x] `AuditLogsPage.tsx` menampilkan tabel ringkasan per hari (Tanggal, Jumlah Aktivitas, Rincian `CREATE`/`UPDATE`/`DELETE`, Aktor Unik, Modul, Aksi Lihat Detail).
- [x] Modal detail hari memuat seluruh log aksi pada tanggal tersebut (berpaginasi) beserta tampilan diff perubahan yang rapi per item.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah `listDailyAuditLogsApi` di `src/features/audit-logs/auditLogs.api.ts`.
- [x] Perbarui `src/pages/AuditLogsPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-123`.

## Log Progres
- 2026-12-12 13:45 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 13:40 — Tiket dibuat (`in-progress`), Level: standar.

## Hasil
- Tujuan: Merapikan tabel utama Log Aksi menjadi ringkasan per hari dengan modal detail berisi seluruh aktivitas pada hari tersebut.
- Kelas perubahan: fe
- Perubahan: `src/features/audit-logs/auditLogs.api.ts`, `src/pages/AuditLogsPage.tsx`.
- Kontrak/Data: Memanggil `GET /api/audit-logs/daily` (`SE-090`) dan `GET /api/audit-logs` untuk detail hari.
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules, 670ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: tabel log aksi per hari & modal detail selesai dan build lulus.
