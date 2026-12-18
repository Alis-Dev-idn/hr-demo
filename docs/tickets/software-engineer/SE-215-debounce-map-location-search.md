# SE-215: Debounce Auto-Search Lokasi Peta pada `MapLocationPicker`

- **ID**: SE-215
- **Peran**: Software Engineer
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-214
- **Tanggal Dibuat**: 2026-12-17
- **Tanggal Diperbarui**: 2026-12-17

---

## Ringkasan

Menambahkan debounce (`450ms`) pada input pencarian lokasi di `MapLocationPicker` sehingga saat pengguna mengetik minimal 3 karakter, daftar hasil pencarian lokasi langsung muncul otomatis tanpa harus menekan tombol `Cari` atau `Enter`.

## Perubahan

- `src/main/components/molecules/MapLocationPicker.tsx`:
  - Menambahkan `useEffect` debounce `450ms` untuk pencarian otomatis saat `searchQuery.trim().length >= 3`.
  - Menggunakan `suppressAutoSearchRef` agar pemilihan hasil dari dropdown tidak memicu pencarian ulang.
  - Menjaga state loading (`isSearching`) agar tidak dimatikan oleh request lama yang di-abort.

## Verifikasi

- `npx.cmd tsc --noEmit` (filtered `MapLocationPicker`): 0 error.
- `npx.cmd vite build`: sukses.
