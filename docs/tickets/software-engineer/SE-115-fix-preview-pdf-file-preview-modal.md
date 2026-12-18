# SE-115: Fix Preview PDF pada Dokumen Kontrak & FilePreviewModal (`/api/files/:fileId`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | high |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:27 |

## Tugas
Perbaiki bug preview PDF pada dokumen kontrak (`ContractsPage`) dan halaman lain yang memakai `FilePreviewModal`: URL `/api/files/:fileId` tidak memiliki ekstensi `.pdf` sehingga `isPdfUrl` mengembalikan `false` dan merender `<img>` alih-alih `<iframe>`.

## Referensi
- Kode terkait: `src/components/organisms/FilePreviewModal.tsx`, `src/pages/ContractsPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — penyebab ditemukan langsung di `FilePreviewModal.tsx` | Deteksi tipe file via ekstensi URL bila ada (`.pdf` / ekstensi gambar), dan bila URL opak seperti `/api/files/:fileId`, cek `Content-Type` lewat `fetch(..., { method: 'HEAD' })` sebelum merender `<iframe>` atau `<img>` | kode |

<!-- Level: mini — Perbaikan deteksi tipe file di `FilePreviewModal.tsx`. -->

## Kriteria Selesai
- [x] `FilePreviewModal.tsx` mendeteksi PDF dengan benar baik dari ekstensi `.pdf` maupun dari header `Content-Type: application/pdf` (untuk `/api/files/:fileId`).
- [x] Menampilkan loading state (`Skeleton`) saat pengecekan `HEAD` berlangsung, serta fallback aman bila `HEAD` gagal.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui `src/components/organisms/FilePreviewModal.tsx` untuk mendukung deteksi `Content-Type` via `HEAD`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-115`.

## Log Progres
- 2026-12-12 12:27 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 12:25 — Tiket dibuat (`in-progress`), Level: mini. Akar masalah: `isPdfUrl` di `FilePreviewModal.tsx` hanya memeriksa `.endsWith('.pdf')`, padahal endpoint `/api/files/:fileId` tidak memiliki ekstensi file.

## Hasil
- Tujuan: Memperbaiki preview PDF pada dokumen kontrak dan seluruh pemakai `FilePreviewModal`.
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/FilePreviewModal.tsx` (deteksi tipe file via URL + `HEAD` `Content-Type`, loading `Skeleton`, dan `?download=true` untuk `/api/files/:fileId`).
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3266 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: perbaikan preview PDF selesai dan build lulus.
