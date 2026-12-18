# SE-210: Gunakan `ResponsiveFilterBar` (Popup Filter) pada Slip Gaji, Proses Payroll, Approval Payroll, & THR/Bonus

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-209 |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 15:18 |

## Tugas
Mengubah tampilan filter pada halaman `PayrollPayslipsPage.tsx`, `PayrollProcessPage.tsx`, `PayrollApprovalsPage.tsx`, dan `PayrollThrBonusPage.tsx` dari deretan dropdown inline menjadi `ResponsiveFilterBar` (search bar + tombol Filter popup dengan badge jumlah filter aktif, draft state, Reset, & Terapkan) agar konsisten dengan halaman lain saat item filter banyak.

## Referensi
- Pola referensi: `src/main/pages/payroll/PayrollComponentsPage.tsx`, `src/main/components/organisms/ResponsiveFilterBar.tsx`

## Keputusan & Klarifikasi
<!-- Level: standar — penyeragaman UX filter ke ResponsiveFilterBar pada 4 halaman payroll (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — pola `ResponsiveFilterBar` sudah tersedia dan dipakai di `PayrollComponentsPage`. | - | kode |

## Kriteria Selesai
- [x] `PayrollPayslipsPage.tsx`, `PayrollProcessPage.tsx`, `PayrollApprovalsPage.tsx`, dan `PayrollThrBonusPage.tsx` menggunakan `ResponsiveFilterBar`.
- [x] Filter Departemen, Jabatan, Periode (dan Jenis di THR/Bonus) bekerja dengan draft + Terapkan + Reset + badge `activeFilterCount`.
- [x] `npx.cmd vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Terapkan `ResponsiveFilterBar` di `PayrollPayslipsPage.tsx`
- [x] Terapkan `ResponsiveFilterBar` di `PayrollProcessPage.tsx` & `PayrollApprovalsPage.tsx`
- [x] Terapkan `ResponsiveFilterBar` di `PayrollThrBonusPage.tsx`
- [x] Verifikasi build, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 15:18 — Implementasi selesai, `vite build` lulus (687ms), `CHANGELOG.md` diperbarui, tiket ditutup (`done`).
- 2026-12-17 15:10 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Menyeragamkan filter multi-kriteria payroll menggunakan popup `ResponsiveFilterBar`.
- Kelas perubahan: fe
- Perubahan: `PayrollPayslipsPage.tsx`, `PayrollProcessPage.tsx`, `PayrollApprovalsPage.tsx`, `PayrollThrBonusPage.tsx`.
- Verifikasi: `npx.cmd vite build` → sukses dalam 687ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
