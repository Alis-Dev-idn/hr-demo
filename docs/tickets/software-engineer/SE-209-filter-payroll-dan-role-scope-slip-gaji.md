# SE-209: Filter Departemen/Jabatan/Periode (Slip, Proses Payroll, THR/Bonus), Draft-Only Proses Payroll, & Role Scope Slip Gaji

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 15:00 |

## Tugas
1. **Slip Gaji (`PayrollPayslipsPage.tsx`)**: Tambahkan filter cascading Departemen, Jabatan, dan Periode; tambahkan capability `VIEW_ALL` dan `VIEW_SUBORDINATES` pada `MENU_SLIP_GAJI` (`302`) di `permissions.data.ts`.
2. **Proses Payroll (`PayrollProcessPage.tsx` & `PayrollApprovalsPage.tsx`)**: Pastikan tab Proses Payroll hanya menampilkan status `draft` (sisanya `pending_approval`, `approved`, `rejected` di Approval / Riwayat) serta tambahkan filter Departemen, Jabatan, dan Periode.
3. **THR & Bonus (`PayrollThrBonusPage.tsx`)**: Tambahkan filter Departemen, Jabatan, dan Periode.

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-157-filter-payroll-dan-scope-slip-gaji.md`

## Keputusan & Klarifikasi
<!-- Level: standar — menyentuh RBAC capability UI dan 4 halaman payroll (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — kontrak filter & capability selaras dengan backend SE-157. | - | kode |

## Kriteria Selesai
- [x] `SUBMENU_CAPABILITIES[MENU_SLIP_GAJI]` menampilkan opsi `VIEW_ALL` dan `VIEW_SUBORDINATES`.
- [x] `PayrollPayslipsPage.tsx` memiliki filter Departemen, Jabatan, dan Periode.
- [x] `PayrollProcessPage.tsx` hanya menampilkan status `draft` di tab Proses Payroll dan memiliki filter Departemen, Jabatan, dan Periode (juga di `PayrollApprovalsPage.tsx`).
- [x] `PayrollThrBonusPage.tsx` memiliki filter Departemen, Jabatan, dan Periode.
- [x] `npx.cmd vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Tambah `VIEW_ALL` & `VIEW_SUBORDINATES` di `permissions.data.ts`
- [x] Update `payroll.api.ts` untuk parameter `departmentId`, `positionId`, `periodMonth`, `periodYear`
- [x] Update `PayrollPayslipsPage.tsx`, `PayrollProcessPage.tsx`, `PayrollApprovalsPage.tsx`, & `PayrollThrBonusPage.tsx`
- [x] Verifikasi build, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 15:00 — Implementasi selesai, `vite build` lulus (859ms) & 0 error baru pada file yang diubah, `CHANGELOG.md` diperbarui, tiket ditutup (`done`).
- 2026-12-17 14:50 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Filter departemen/jabatan/periode pada slip gaji, proses payroll, approval payroll, & THR/Bonus, pembatasan draft-only di Proses Payroll, serta capability role slip gaji.
- Kelas perubahan: fe
- Perubahan: `permissions.data.ts`, `payroll.api.ts`, `PayrollPayslipsPage.tsx`, `PayrollProcessPage.tsx`, `PayrollApprovalsPage.tsx`, `PayrollThrBonusPage.tsx`.
- Verifikasi: `npx.cmd vite build` → sukses dalam 859ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
