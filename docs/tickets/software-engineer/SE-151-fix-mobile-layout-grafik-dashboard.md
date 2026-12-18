# SE-151: Perbaiki Layout Mobile Header & Filter Grafik Dashboard (`AttendanceTrendChart`)

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal**: 2026-12-14

## Ringkasan
Pada halaman Dashboard (`AttendanceTrendChart`), di tampilan mobile/tablet (`< lg`), judul/subjudul grafik dan tombol filter periode (`Tabs variant="segmented"`) sempat sejajar pada breakpoint `sm:` sehingga teks terjepit dan berantakan. Layout header grafik perlu di-stack secara vertikal hingga breakpoint `lg:` agar teks memiliki ruang penuh dan tombol filter tampil rapi di bawahnya.

## Kriteria Penerimaan
- Header `AttendanceTrendChart` menumpuk vertikal (`flex-col gap-3`) pada layar mobile/tablet (`< lg`) dan sejajar horizontal (`lg:flex-row lg:items-center lg:justify-between`) pada layar desktop.
- Kontainer teks judul/subjudul memiliki `min-w-0` agar wrapping teks rapi dan tidak terpotong.
- Komponen `Tabs variant="segmented"` membentang penuh (`w-full`) di bawah judul pada layar `< lg` dan menyesuaikan lebarnya (`lg:inline-grid lg:w-auto`) pada desktop.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/components/organisms/AttendanceTrendChart.tsx`
