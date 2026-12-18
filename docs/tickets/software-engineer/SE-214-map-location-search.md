# SE-214: Tambah Pencarian Lokasi Peta pada `MapLocationPicker` (WFA & Lokasi Kerja)

- **ID**: SE-214
- **Peran**: Software Engineer
- **Jenis**: feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal Dibuat**: 2026-12-17
- **Tanggal Diperbarui**: 2026-12-17

---

## Ringkasan

Menambahkan fitur pencarian alamat/lokasi pada komponen `MapLocationPicker` menggunakan OpenStreetMap Nominatim API sehingga pengguna dapat mencari nama tempat/alamat lalu memilih hasil untuk menandai koordinat pada peta—otomatis berlaku untuk **Pengajuan WFA** (`AttendanceLogPage`) dan **Master Lokasi Kerja** (`MasterDataPage`).

## Perubahan

- `src/main/components/molecules/MapLocationPicker.tsx`:
  - Menambahkan bar pencarian lokasi (`Input` + tombol `Cari` + tombol `X` reset), penanganan Enter tanpa men-submit form induk, daftar hasil pencarian (`display_name`), serta pesan kosong/error bila pencarian gagal.
  - Saat hasil dipilih, koordinat `latitude` & `longitude` langsung diperbarui (`onChange`) dan peta otomatis mengarah ke titik tersebut dengan zoom minimal `16`.

## Verifikasi

- `npx.cmd tsc --noEmit` (filtered `MapLocationPicker`): 0 error.
- `npx.cmd vite build`: sukses.
