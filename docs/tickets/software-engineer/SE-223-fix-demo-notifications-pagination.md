# SE-223: Fix Error `Cannot read properties of undefined (reading 'total')` di Notifikasi Demo

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Severity | high |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:46 |

## Tugas
Memperbaiki handler `GET /notifications` di `src/main/demo/handlers/authAndUsers.demo.ts` agar mengembalikan struktur `{ items, unreadCount, pagination: { page, limit, total, totalPages } }` sesuai `NotificationListResponse`, serta mendukung filter `query.unreadOnly === 'true'` dan field `readAt` saat `PATCH /notifications/:id/read` / `POST /notifications/read-all`.

## Referensi
- File terdampak: `src/main/demo/handlers/authAndUsers.demo.ts`
- Kontrak tipe: `src/main/data/types/notification.types.ts`, `src/main/pages/profile/NotificationsPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Error `Cannot read properties of undefined (reading 'total')` di Notifikasi Demo | Akar masalah: `GET /notifications` demo mengembalikan `total/page/limit/totalPages` secara flat, bukan di dalam objek `pagination`. | riset kode |

<!-- Level: mini — perbaikan bug format response handler demo GET /notifications. -->

## Kriteria Selesai
- [x] `GET /notifications` mengembalikan `{ items, unreadCount, pagination: { page, limit, total, totalPages } }`.
- [x] Filter `unreadOnly=true` memfilter notifikasi yang belum dibaca.
- [x] `npx.cmd tsc --noEmit` (0 error pada `authAndUsers.demo.ts`) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbaiki `GET /notifications`, `PATCH /notifications/:id/read`, dan `POST /notifications/read-all` di `authAndUsers.demo.ts`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:46 — Selesai. `tsc --noEmit` 0 error pada `authAndUsers.demo.ts`; `vite build` lulus (`built in 712ms`). Tiket ditutup `done`.
- 2026-12-18 16:45 — Level: mini — Kelas perubahan: `fe`. Reproduksi dari kode: `NotificationsPage.tsx:47` membaca `res.pagination.total`, sedangkan `authAndUsers.demo.ts:378-385` mengembalikan field `total` di root tanpa `pagination`.

## Hasil
- Tujuan: Memperbaiki error `Cannot read properties of undefined (reading 'total')` di halaman Notifikasi mode demo.
- Kelas perubahan: `fe`
- Perubahan: `src/main/demo/handlers/authAndUsers.demo.ts` (`GET /notifications` mengembalikan `pagination` object + filter `unreadOnly`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`).
- Kontrak/Data: n/a (menyelaraskan response demo ke `NotificationListResponse`)
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `authAndUsers.demo.ts`), `npx.cmd vite build` lulus (`built in 712ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
