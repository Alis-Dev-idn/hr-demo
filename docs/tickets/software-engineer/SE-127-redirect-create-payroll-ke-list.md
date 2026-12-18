# SE-127: Arahkan Tambah Proses Payroll Kembali ke Daftar List

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bugfix |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 13:57 |

## Tugas
Perbaiki redirect setelah berhasil menambah data proses payroll di `PayrollProcessFormPage` (`/payroll/process/new`) agar kembali ke daftar proses payroll (`/payroll/process`), bukan langsung masuk ke halaman detail (`/payroll/process/:id`).

## Referensi
- Kode terkait: `src/pages/PayrollProcessFormPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | - | Ubah `onSuccess` di `PayrollProcessFormPage.tsx` menjadi `navigate('/payroll/process')` | user |

<!-- Level: mini — Perbaikan satu baris redirect setelah create proses payroll. -->

## Kriteria Selesai
- [x] Setelah berhasil membuat proses payroll baru di `/payroll/process/new`, pengguna diarahkan ke `/payroll/process`.
- [x] Mode edit pada `PayrollProcessDetailPage` tetap berjalan in-place tanpa terdampak.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Perbarui callback `onSuccess` pada `src/pages/PayrollProcessFormPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-127`.

## Log Progres
- 2026-12-12 13:57 — Tiket dibuat dan diselesaikan (`done`), Level: mini.

## Hasil
- Ringkasan: Mengubah `onSuccess` pada `PayrollProcessFormPage.tsx` dari `navigate(\`/payroll/process/\${newId}\`)` menjadi `navigate('/payroll/process')` agar setelah tambah data proses payroll langsung kembali ke daftar list.
- Artefak: `src/pages/PayrollProcessFormPage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.
- Handoff: Tidak ada — siap digunakan.
