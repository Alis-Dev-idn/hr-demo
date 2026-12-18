# SE-030: Perbaikan Bug Ikon Aksi pada Tabel Tidak Terender

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:13 |

## Tugas
Memperbaiki bug pada tombol aksi di setiap tabel di mana ikon (`lucide-react`, misalnya `Pencil`, `Trash2`, `Eye`) tidak terender/tidak terlihat.

## Referensi
- Requirement: n/a — panggilan langsung user
- Desain / ADR / API: n/a — perbaikan bug CSS/komponen atom `Button`
- Tiket terkait: -

## Keputusan & Klarifikasi
<!-- Level: standar — bugfix komponen reusable Button yang berdampak ke banyak halaman tabel -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-06 | Tidak ada — akar masalah ditemukan langsung di kode (`Button.tsx` memaksa `px-4` yang menimpa `p-0` pada Tailwind v4 sehingga tombol `h-9 w-9 p-0` menyisakan lebar konten ~2px dan ikon `<svg>` menyusut) | Perbaiki di `Button.tsx` (dukung `size` prop + jangan paksa `px-4`/`h-11` saat `className` meng-override padding/tinggi) | riset kode |

## Kriteria Selesai
- [x] Akar masalah pada `src/components/atoms/Button.tsx` teridentifikasi dan diperbaiki sehingga tombol ikon (`h-9 w-9 p-0` / `size="icon"`) merender ikon dengan ukuran penuh dan terpusat.
- [x] Seluruh penggunaan tombol aksi ikon di halaman tabel diperiksa konsistensinya.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.
- [x] Versi `package.json` di-bump (`0.8.2`), `docs/CHANGELOG.md`, `.agent/context/src-components.md`, dan tiket diperbarui.

## Checklist Pengerjaan
- [x] Reproduksi & analisis akar masalah pada `Button.tsx` dan halaman tabel.
- [x] Perbarui `src/components/atoms/Button.tsx` agar mendukung prop `size` (`md | sm | icon`) dan tidak memaksakan `px-4`/`h-11` saat di-override `className`.
- [x] Periksa seluruh pemakaian `<Button>` aksi tabel di `src/pages/` dan `src/features/` (termasuk memastikan tidak ada `px-4` konflik atau ukuran ikon terpotong).
- [x] Jalankan verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Bump versi `package.json`, update `docs/CHANGELOG.md`, `.agent/context/src-components.md`, dan tutup tiket.

## Log Progres
- 2026-12-06 21:13 — Verifikasi `npm.cmd run typecheck` & `npm.cmd run build` lulus (exit 0). Versi `package.json` di-bump ke `0.8.2`, `CHANGELOG.md` & `.agent/context/src-components.md` diperbarui. Ditutup oleh Software Engineer (`done`) sesuai `project.md` (QC dilewati atas instruksi user 2026-12-02).
- 2026-12-06 21:12 — `Button.tsx` diperbarui dengan prop `size?: 'md' | 'sm' | 'icon'`, deteksi override `h-*`/`p-*`/`px-*` di `className`, serta `[&_svg]:shrink-0`. Seluruh pemakaian tombol aksi tabel di `src/pages/` dan `src/features/` terverifikasi kompatibel.
- 2026-12-06 21:12 — Level: standar — bugfix komponen `Button` dan aksi tabel. Reproduksi analisis: di `src/components/atoms/Button.tsx`, class dasar `px-4` (`padding-inline: 1rem`) di Tailwind v4 mengalahkan `p-0` (`padding: 0`) pada tombol `h-9 w-9 p-0` (36px - 32px padding - 2px border = 2px ruang konten), membuat ikon `<svg className="h-4 w-4">` tergencet hingga tidak terlihat.

## Hasil
- Ringkasan: Memperbaiki bug ikon tombol aksi pada tabel yang tidak terender dengan menghilangkan konflik `px-4` vs `p-0` di `src/components/atoms/Button.tsx` serta menambahkan prop `size` (`md | sm | icon`) dan `[&_svg]:shrink-0`.
- Artefak: `src/components/atoms/Button.tsx`, `package.json` (`0.8.2`), `docs/CHANGELOG.md`, `.agent/context/src-components.md`, `.agent/context/_index.md`, `docs/tickets/_index.md`.
- Verifikasi: `npm.cmd run typecheck` (exit 0) dan `npm.cmd run build` (exit 0, `vite build` 3107 modules transformed).
- Handoff: Ditutup oleh Software Engineer: bugfix komponen UI dengan verifikasi `typecheck` + `build` lulus, dan tahap QC dilewati sesuai konvensi `.agent/memory/project.md` (instruksi user 2026-12-02).
