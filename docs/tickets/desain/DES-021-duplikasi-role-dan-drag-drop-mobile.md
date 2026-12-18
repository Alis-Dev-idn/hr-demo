# DES-021: Duplikasi Role, Drag-Drop Urutan Role, & Drag-Drop Mobile Onboarding

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 13:58 |

## Tugas
Merancang spesifikasi UI/UX untuk:
1. Aksi **Duplikasi Role** langsung pada setiap item di daftar role pada menu Role & Hak Akses, yang membuka modal input nama role baru (validasi nama unik) dan menyalin seluruh hak akses role sumber.
2. **Drag-and-drop pengurutan daftar role** yang berfungsi mulus di **desktop maupun mobile (touch)**, tersimpan permanen ke backend (`PATCH /role/reorder`).
3. Perbaikan **drag-and-drop Kanban pada menu Onboarding/Offboarding** agar juga berfungsi penuh di **mobile (touch)** menggunakan mekanisme pointer-based drag-and-drop yang sama.

## Referensi
- Kode terkait: `src/pages/RolesPage.tsx`, `src/features/roles/RoleFormModal.tsx`, `src/pages/OnboardingPage.tsx`
- Backend terkait: `hr-backend/src/modules/role/`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Apakah urutan daftar role perlu disimpan permanen ke backend? | Simpan permanen ke database backend (endpoint reorder di `hr-backend`) agar sinkron di semua perangkat | user |
| 2026-12-08 | Apakah perbaikan drag-drop mobile hanya untuk Daftar Role atau sekalian Menu Onboarding? | Sekalian perbaiki drag-and-drop mobile pada Menu Onboarding/Offboarding juga | user |
| 2026-12-08 | Bagaimana UX duplikasi role yang diinginkan? | Di bagian daftar tiap rolenya saja ada menu/aksi untuk melakukan duplikasi role, kemudian input namanya (karena nama role tidak boleh sama) | user |

<!-- Level: standar — Penyesuaian/penambahan interaksi pada layar yang sudah ada beserta kontrak reorder backend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-021 | done | Spesifikasi UI-021 disetujui |
| 2 | Software Engineer | SE-032 (BE) / SE-044 (FE) | done | Implementasi backend & frontend selesai (`tsc` & `vite build` hijau) |
Jalur: Designer → Software Engineer (QC dilewati sesuai `project.md`) · Level: standar · Mode: lanjut-terus
Dilewati: Architect (perubahan endpoint tunggal sederhana `PATCH /role/reorder` & field `sortOrder`), QC (dilewati sesuai `project.md`)

## Kriteria Selesai
- [x] Spesifikasi `docs/design/UI-021-duplikasi-role-dan-drag-drop-mobile.md` tertulis lengkap (alur, komponen, state, motion, responsif mobile/desktop, aksesibilitas, microcopy).
- [x] `docs/design/_index.md` terupdate dengan `UI-021` berstatus `disetujui`.
- [x] Tiket handoff untuk Software Engineer dibuat (`SE-044` di `hr-frontend` dan `SE-032` di `hr-backend`).

## Checklist Pengerjaan
- [x] Audit token & komponen yang sudah ada (`src/index.css`, `RolesPage.tsx`, `RoleFormModal.tsx`, `OnboardingPage.tsx`).
- [x] Tentukan arah kreatif, konsep interaksi pointer-event drag-drop mobile, dan alur duplikasi role.
- [x] Tulis `docs/design/UI-021-duplikasi-role-dan-drag-drop-mobile.md` dan daftarkan di `docs/design/_index.md`.
- [x] Review mandiri (Uji Anti-Kaku) & tutup tiket `DES-021`, buat tiket SE.

## Log Progres
- 2026-12-08 13:58 — Spesifikasi `UI-021` selesai & lolos Uji Anti-Kaku. Tiket `SE-032` (BE) dan `SE-044` (FE) dibuat. Status `DES-021` -> `done`.
- 2026-12-08 13:55 — Tiket induk dibuat dari panggilan langsung user (mode multi-peran: Desainer → Software Engineer). Klarifikasi Awal Terpadu selesai dijawab user. Status `in-progress`. Level: standar.

## Hasil
- Ringkasan: Spesifikasi UI/UX `UI-021` untuk duplikasi role dari daftar role, drag-and-drop pengurutan role berbasis Pointer Events (desktop + mobile), dan perbaikan drag-and-drop mobile Kanban Onboarding telah selesai disusun.
- Artefak: `docs/design/UI-021-duplikasi-role-dan-drag-drop-mobile.md`
- Verifikasi: n/a — dokumen desain (lolos Uji Anti-Kaku).
- Handoff: `SE-032` (hr-backend) & `SE-044` (hr-frontend)
