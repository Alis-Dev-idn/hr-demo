# SE-164: Edit Draft THR/Bonus & Ganti Tombol Ajukan Menjadi Submit

- **Peran**: SE
- **Jenis**: feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-112 (hr-backend)
- **Tanggal**: 2026-12-14

## Ringkasan
1. Menambahkan aksi **Edit** pada `PayrollThrBonusPage` khusus untuk item berstatus `draft` (mengarah ke `/payroll/thr-bonus/:id/edit`), sedangkan status selain `draft` terkunci dari edit.
2. Mendukung mode Edit pada `PayrollThrBonusFormPage` (beserta `ConfirmDialog` sebelum menyimpan/submit perubahan) dan mengganti label tombol `Ajukan Persetujuan` / `Buat & Ajukan Persetujuan` menjadi **`Submit`** yang langsung mengajukan ke persetujuan.

## Kriteria Penerimaan
- Tombol Edit hanya muncul untuk item `draft` pada `PayrollThrBonusPage`.
- `PayrollThrBonusFormPage` dapat memuat dan mengedit item `draft` melalui `/payroll/thr-bonus/:id/edit`, serta menampilkan status terkunci jika item bukan `draft`.
- Label tombol pengajuan diganti menjadi `Submit` dan langsung mengajukan (`submitAsApproval: true`).
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/features/payroll/payroll.api.ts`
  - `src/main/pages/payroll/PayrollThrBonusPage.tsx`
  - `src/main/pages/payroll/PayrollThrBonusFormPage.tsx`
  - `src/main/App.tsx`
