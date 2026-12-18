# DES-037: Perbaikan Layout Box List Permission pada `UserPermissionModal`

- **Peran**: Designer
- **Jenis**: design
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-160
- **Tanggal**: 2026-12-14

## Masalah Desain (dari Screenshot)
1. Header permission (kode + nama menu + badge `Submenu` + badge `Dari Role`) diletakkan dalam satu `flex-row` bersama 4 checkbox aksi (`CREATE`, `READ`, `UPDATE`, `DELETE`) dan tombol hapus di dalam modal `size="lg"`.
2. Ruang horizontal tidak cukup sehingga badge `Dari Role` terbungkus menjadi 2 baris (`Dari` / `Role`) dan daftar checkbox terjepit menumpuk vertikal serta terpotong di tepi kontainer scroll (`max-h-80`).

## Spesifikasi Desain Perbaikan
1. **Struktur Baris Bertumpuk (2 Baris Bersih per Item)**:
   - **Baris 1 (Header Baris)**: `flex flex-wrap items-center justify-between gap-2`:
     - Kiri (`flex min-w-0 items-center gap-2`): kode (`font-mono text-xs font-semibold text-primary`) + nama permission (`min-w-0 break-words text-sm font-medium text-neutral`).
     - Kanan (`flex shrink-0 items-center gap-1.5`): badge tipe (`Menu`/`Submenu`, `whitespace-nowrap`) + badge status (`Dari Role`/`Custom`, `whitespace-nowrap`) + tombol hapus (`Trash2`, `h-8 w-8`).
   - **Baris 2 (Kontrol Aksi)**:
     - Untuk menu induk (`type === 'menu'`): teks ringkas `Menu induk (flag tampil)` (`text-xs text-neutral/60`).
     - Untuk submenu: checkbox aksi disusun `grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-5` pada lebar penuh di bawah header sehingga `CREATE`, `READ`, `UPDATE`, `DELETE` tampil rapi dalam 1 baris horizontal di desktop (`sm:`) dan 2x2 di mobile tanpa terjepit atau terpotong.
2. **Kontainer Scroll**:
   - Gunakan `max-h-[50vh] overflow-y-auto rounded-xl border border-border bg-white divide-y divide-border` dengan padding item `px-4 py-3.5` agar setiap item lega dan nyaman di-scroll.

## Handoff
- Lanjut ke Software Engineer: `SE-161`
