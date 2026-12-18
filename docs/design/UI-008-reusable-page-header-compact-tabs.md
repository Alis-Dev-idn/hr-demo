# UI-008: Reusable PageHeader & Compact Segmented Tabs (Mobile-First)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-008 |
| Tiket | DES-008 |
| Update | 2026-12-03 |

## Tujuan & Pengguna
Admin / HR Admin yang mengelola user, role, dan hak akses baik dari desktop maupun ponsel (375px). Di layar mobile sebelumnya, tombol aksi utama (`+ Tambah Role`) turun ke baris baru dan menjadi lebar penuh, sementara tab `Role & Matriks Permission` dan `Master Permission` memakan ruang tidak merata. Pola baru memadatkan header menjadi 1 baris atas (`Judul + Aksi`) + `Subtitle` ringkas di bawahnya, diikuti `Segmented Tabs` 2 kolom yang rapi dan dapat dipakai ulang di semua halaman.

## Arah Kreatif
- Konsep visual: Header kendali yang ringkas dan presisi — aksi utama sejajar dengan judul halaman tanpa memakan tinggi layar, diikuti tab tersegmentasi yang seimbang.
- Mood: Ringkas, presisi, bersih, konsisten.
- Referensi: Mobile segmented control & compact app header (Linear / Stripe mobile web).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A — Inline Header + Segmented Bar | Judul kiri + tombol kompak kanan pada 1 baris (`flex items-start justify-between gap-3`), subtitle di bawahnya, `Tabs` varian `segmented` 2 kolom penuh di mobile | Hemat ruang vertikal di 375px, pola identik untuk semua halaman, langsung sesuai wireframe user | Label tombol aksi harus singkat agar tidak sempit di 375px | **Dipilih** — paling bersih, reusable, dan sesuai arahan user |

## User Flow
```mermaid
flowchart LR
  A[Buka Halaman] --> B[Lihat PageHeader: Judul + Aksi Utama]
  B --> C[Pilih Segmented Tab: Role / Permission]
  C --> D[Konten Tab Aktif Tampil]
```

## Layout & Wireframe
### Mobile (375px) & Desktop (1280px+)
```text
Role & Hak Akses              [+ Role]
Atur peran dan izin pengguna.
┌──────────────────┬──────────────────┐
│ 🛡 Role  4        │ 🔑 Permission  43 │
└──────────────────┴──────────────────┘
```
- **Titik fokus**: Baris `PageHeader` (judul + tombol aksi utama `+ Role`) dan `Tabs` segmented yang langsung mengarahkan navigasi sub-tampilan.
- Di `UsersPage`: `Manajemen User` di kiri, `[+ User]` / `[+ Tambah]` di kanan, subtitle di bawahnya.
- Di `ProfilePage`: `Profil Saya` di kiri, subtitle di bawahnya (tanpa tombol aksi).

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `PageHeader` | molecule | **Baru** (`src/components/molecules/PageHeader.tsx`) | default | `flex flex-col gap-1`; baris atas `flex items-center justify-between gap-3` | `h1`: `font-display text-xl font-bold sm:text-2xl` (mobile lebih compact); `subtitle`: `text-xs sm:text-sm text-neutral/70` | `text-neutral`, `text-neutral/70` |
| `Tabs` | molecule | **Pakai ulang + perluas** (`src/components/molecules/Tabs.tsx`) | `pill` (default lama) & `segmented` (baru) | `segmented`: `grid w-full grid-cols-2 sm:inline-flex sm:w-auto` (atau `grid-cols-{n}`), kontainer `rounded-xl border border-border bg-card divide-x divide-border overflow-hidden` atau `bg-surface/80 p-1`; tinggi item `h-10` | `text-xs sm:text-sm font-semibold` | Aktif: `bg-primary/8 text-primary` (atau `bg-card text-primary shadow-xs`); Nonaktif: `text-neutral/70 hover:bg-surface/60` |
| `Button` (aksi header) | atom | Pakai ulang | `primary` | Tinggi kompak `h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm shrink-0` | `font-semibold whitespace-nowrap` | `bg-primary text-white` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| `PageHeader` action | Terlihat di kanan baris judul | `bg-primary-hover` | `ring-2 ring-primary/35` | `scale-[0.98]` | `opacity-55` | `Spinner` | - | - | - |
| `Tabs` (`segmented`) | Tab aktif berlatar highlight + teks `primary` | Nonaktif: `bg-surface/60 text-neutral` | `ring-2 ring-inset ring-primary/35` | `scale-[0.99]` | - | Skeleton di bawah tabs | EmptyState di bawah tabs | AlertBanner di bawah tabs | AlertBanner di bawah tabs |

## Motion & Micro-interaction
| Elemen | Pemicu | Properti | Durasi | Easing | Reduced motion |
|---|---|---|---|---|---|
| `Tabs` item | Klik / pindah tab | `background-color, color` | `150ms` | `ease-out` | `motion-reduce:transition-none` |
| `Button` aksi | Tekan | `transform` (`active:scale-[0.98]`) | `150ms` | `ease-out` | `motion-reduce:active:scale-100` |

## Signature Detail
- **Segmented Divider Bar**: Pada varian `segmented`, setiap tab dipisahkan oleh garis vertikal halus (`divide-x divide-border`) di dalam kontainer `rounded-xl border border-border bg-card shadow-2xs`, dengan tab aktif mendapat tint `bg-primary/8 text-primary` dan badge angka `tabular-nums` yang ringkas, memberi kesan instrumen presisi di mobile tanpa terlihat seperti tombol mengambang yang terputus.

## Microcopy
| Kunci | Teks (ID) | Teks (EN) |
|---|---|---|
| `roles.subtitle` | `Atur peran dan izin pengguna.` | `Manage user roles and permissions.` |
| `roles.addRole` | `Role` (dengan ikon `+` → `+ Role`) | `Role` (with `+` icon → `+ Role`) |
| `roles.tabMatrix` | `Role` | `Roles` |
| `roles.tabMasterPermission` | `Permission` | `Permissions` |

## Responsif
- **Mobile (375px)**:
  - `PageHeader`: Judul (`text-xl`) di kiri, tombol aksi (`h-9 px-3 text-xs`, `shrink-0`) di kanan pada **satu baris**, subtitle (`text-xs`) di bawahnya.
  - `Tabs` (`segmented`): `grid w-full grid-cols-2` (membagi lebar 50%-50% rata dengan pemisah tengah), padding horizontal ringkas (`px-2.5`), ikon `h-3.5 w-3.5`, label + badge `tabular-nums` tetap 1 baris (`whitespace-nowrap`).
  - Kontainer halaman: `space-y-4 sm:space-y-6`.
- **Tablet (768px)**:
  - `PageHeader`: Judul `text-2xl`, subtitle `text-sm`, tombol `sm:h-10 sm:px-4 sm:text-sm`.
  - `Tabs` (`segmented`): `sm:inline-grid sm:w-auto sm:min-w-[360px]` agar proporsional tanpa memanjang ke seluruh layar.
- **Desktop (1280px+)**:
  - Sama dengan tablet dalam kontainer `max-w-6xl`.

## Aksesibilitas
- `PageHeader` memakai elemen semantik `<header>` atau `<div>` dengan `<h1>` tunggal per halaman.
- `Tabs` mempertahankan `role="tablist"`, `role="tab"`, dan `aria-selected={isActive}`, serta `focus-visible:ring-2`.
- Target sentuh tab `h-10` (40px) dan tombol aksi `h-9`–`h-10` dengan area klik penuh per segmen di mobile (~170px lebar).

## Catatan untuk Software Engineer
1. Buat `src/components/molecules/PageHeader.tsx` dan ekspor dari `src/components/molecules/index.ts`:
   ```ts
   interface PageHeaderProps {
     title: string;
     subtitle?: string;
     action?: ReactNode;
     className?: string;
   }
   ```
2. Perluas `Tabs` di `src/components/molecules/Tabs.tsx` dengan prop `variant?: 'pill' | 'segmented'` (default `'pill'` untuk backward-compatibility, atau `'segmented'` untuk pola compact baru).
3. Terapkan `PageHeader` pada `RolesPage.tsx`, `UsersPage.tsx`, dan `ProfilePage.tsx` agar seluruh halaman konsisten.
4. Perbarui microcopy `roles.subtitle`, `roles.addRole`, `roles.tabMatrix`, `roles.tabMasterPermission` di `src/config/i18n/id.ts` dan `en.ts`.
