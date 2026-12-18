# SE-165: Grid Maksimal 2 Kolom pada Tarif BPJS & Pajak serta Simulasi Cepat Terpisah dengan Tombol Kembali

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal**: 2026-12-14

## Ringkasan
1. Mengubah grid input pada tab **Tarif BPJS** dan **Pajak PPh 21** (termasuk tabel PTKP) di `PayrollTaxBpjsPage` menjadi maksimal 2 kolom (`grid-cols-1 sm:grid-cols-2`).
2. Memisahkan **Simulasi Cepat** antara simulasi **BPJS** dan **Pajak (PPh 21)** (mengikuti pilihan tab/mode simulasi, tidak dicampur), serta saat hasil simulasi dihitung, box simulasi menampilkan hasil relevan saja diikuti tombol **Kembali** untuk kembali ke form input simulasi.
3. Menambahkan `ConfirmDialog` sebelum menyimpan pengaturan Pajak & BPJS.

## Kriteria Penerimaan
- Input di tab BPJS & Pajak (termasuk PTKP) memakai maksimal 2 kolom (`grid-cols-1 sm:grid-cols-2`).
- Simulasi Cepat terpisah antara mode BPJS dan Pajak (PPh 21).
- Saat hasil simulasi tampil, form input disembunyikan dan diganti tampilan hasil + tombol `Kembali`.
- `npm.cmd run typecheck` pada `PayrollTaxBpjsPage.tsx` dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/pages/payroll/PayrollTaxBpjsPage.tsx`
