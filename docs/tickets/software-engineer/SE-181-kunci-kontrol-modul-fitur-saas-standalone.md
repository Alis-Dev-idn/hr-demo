# SE-181: Kunci Kontrol Modul & Fitur di SystemRules & Pindah Pengaturan ke Detail Admin (SuperAdmin SaaS)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | security-fix |
| Prioritas | P1 |
| Induk | SE-175 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 07:55 |

## Tugas
1. Menghilangkan bagian `Kontrol Modul & Fitur` dari `SystemRulesPage.tsx` agar Admin (SaaS maupun Standalone) tidak dapat mengubah modul/fitur dari menu Pengaturan.
2. Menambahkan panel `Kontrol Modul & Fitur` pada `UserDetailPage.tsx` khusus ketika `SuperAdmin` (mode SaaS) membuka detail akun `Admin`, terhubung ke `GET/PUT /api/users/:id/feature-flags`.

## Referensi
- Tiket terkait: [SE-175](SE-175-kontrol-modul-fitur-dan-permission.md), `hr-backend/docs/tickets/software-engineer/SE-132-kunci-kontrol-modul-fitur-saas-standalone.md`
- Kode terkait: `src/main/pages/settings/SystemRulesPage.tsx`, `src/main/pages/users/UserDetailPage.tsx`, `src/main/features/users/users.api.ts`, `src/main/features/users/users.schema.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Lokasi Kontrol Modul & Fitur untuk SuperAdmin mode SaaS | Di halaman Detail User Admin (`UserDetailPage.tsx`), bukan di Aturan Sistem global. | user |

<!-- Level: standar — pembaruan UI SystemRulesPage & UserDetailPage -->

## Kriteria Selesai
- [x] `SystemRulesPage.tsx` tidak lagi menampilkan atau mengirim perubahan `Kontrol Modul & Fitur`.
- [x] `UserDetailPage.tsx` menampilkan panel `Kontrol Modul & Fitur` saat SuperAdmin (SaaS) membuka detail user ber-role `Admin`, dan berhasil menyimpan ke `/api/users/:id/feature-flags`.
- [x] `vite build` lulus tanpa error dan `tsc --noEmit` bebas error pada seluruh file yang disentuh.

## Checklist Pengerjaan
- [x] Hapus blok `Kontrol Modul & Fitur` dari `SystemRulesPage.tsx`
- [x] Tambah schema & API `getUserFeatureFlagsApi` / `updateUserFeatureFlagsApi` di `users.api.ts`
- [x] Tambah panel `Kontrol Modul & Fitur` di `UserDetailPage.tsx` untuk SuperAdmin SaaS pada user Admin
- [x] Verifikasi `vite build` & `tsc --noEmit` pada file yang disentuh
- [x] Update `CHANGELOG.md`, `route-map.md` check, tutup tiket, & commit

## Log Progres
- 2026-12-16 07:55 — Penghapusan kontrol modul dari `SystemRulesPage` dan penambahan panel per-Admin pada `UserDetailPage` selesai; `vite build` lulus; tiket ditutup `done`.
- 2026-12-16 07:45 — Level: standar — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Mengunci Kontrol Modul & Fitur dari `SystemRulesPage` dan memindahkan pengaturannya ke `UserDetailPage` khusus SuperAdmin SaaS pada akun Admin.
- Kelas perubahan: fe
- Perubahan: `SystemRulesPage.tsx`, `settings.api.ts`, `users.api.ts`, `UserDetailPage.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (588ms); 0 error TypeScript pada file yang disentuh
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
