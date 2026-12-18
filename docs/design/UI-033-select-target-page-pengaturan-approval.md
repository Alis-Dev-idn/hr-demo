# UI-033: Input Select Target Page pada Pengaturan Approval

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-035 |
| Tiket | DES-035 |
| Update | 2026-12-12 |

## Tujuan & Pengguna
- **Pengguna**: SuperAdmin & Admin HR yang mengelola aturan persetujuan berjenjang per departemen.
- **Tujuan**: Menyederhanakan area kanan halaman `Pengaturan Approval` (`/settings/approval`) dari grid 8 kartu modul yang padat menjadi satu panel konfigurasi bersih dengan `<Select>` pemilih target halaman/menu (`menu -> input target page`).

## Arah Kreatif
- **Konsep visual**: Panel konfigurasi fokus-tunggal yang tenang dan presisi — satu pemilih target halaman memandu perhatian admin ke satu alur persetujuan tanpa kebisingan visual 8 kartu sekaligus.
- **Mood**: bersih, terstruktur, fokus, ringan, konsisten.
- **Referensi**: Pola bar pemilih `Kelompok Departemen` yang sudah ada di bagian atas `ApprovalSettingsPage.tsx` (konsistensi kontrol `<Select>` antar-cakupan).

## Konsep yang Dieksplorasi
*(Penyesuaian pada layar yang ada — 1 konsep terpilih dengan alasan)*

| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| Single Panel + `<Select>` Target Page | Kolom kanan (`lg:col-span-8`) menjadi 1 `<Card>` dengan `<Select>` pemilih modul/halaman di atas, diikuti konfigurasi approver & preview alur untuk modul terpilih | Sangat clean, mengurangi scroll & kepadatan visual, konsisten dengan `<Select>` Kelompok Departemen, seluruh state `draft` 8 modul tetap tersimpan saat berpindah halaman | Admin melihat 1 modul per waktu (dimitigasi dengan info jumlah tahap pada label opsi `<Select>`) | **Dipilih** — sesuai permintaan user untuk mengganti card tiap page menjadi input select target page agar lebih clean |

## User Flow
```mermaid
flowchart TD
  A[Buka Pengaturan Approval] --> B[Pilih Kelompok Departemen]
  B --> C[Susun Urutan Hierarki Jabatan di Kiri]
  C --> D[Pilih Target Page di Select Kanan]
  D --> E[Tambah/Hapus Jabatan Approver Sesuai Urutan]
  E --> F{Atur Halaman Lain?}
  F -- Ya --> D
  F -- Tidak --> G[Klik Simpan]
  G --> H{Valid & Berhasil?}
  H -- Ya --> I[Toast/Banner Sukses]
  H -- Error --> J[AlertBanner Error + State Tetap Terjaga]
```

## Layout & Wireframe
```text
+-------------------------------------------------------------------------+
| PageHeader: Pengaturan Approval        [Admin & SuperAdmin selalu aktif] [Simpan] |
+-------------------------------------------------------------------------+
| Card: Kelompok Departemen: [ Default (Semua Departemen) v ]             |
+-------------------------------+-----------------------------------------+
| Card (lg:col-span-4)          | Card (lg:col-span-8)                    |
| Urutan Hierarki Jabatan       | Target Halaman: [ Absensi (WFA/WFH) v ] |
| [+ Tambah jabatan...]         | --------------------------------------- |
| [1] Manager HR       [^][v][x]| [Icon] Absensi (WFA / WFH)    [2 tahap] |
| [2] Direktur         [^][v][x]| Persetujuan pengajuan kerja fleksibel.. |
|                               | [+ Pilih jabatan sesuai urutan (1->2)]  |
|                               | (1) Manager HR [x]  (2) Direktur [x]    |
|                               | --------------------------------------- |
|                               | Alur: Pemohon -> 1. Manager HR -> ...   |
+-------------------------------+-----------------------------------------+
```
- **Titik fokus**: Panel kanan atas (`<Select>` Target Halaman) dan area preview alur persetujuan di bagian bawah card.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Card` | Atom | Pakai ulang | Default | `p-4 sm:p-5`, `lg:col-span-8` | - | `bg-white`, `border-border` |
| `Select` (Target Page) | Atom | Pakai ulang | Searchable (`isSearchable`) | `w-full sm:max-w-sm` | `text-sm` | Token `Select` baku |
| `Select` (Pilih Jabatan) | Atom | Pakai ulang | Searchable jika > 4 | `w-full` | `text-sm` | Token `Select` baku |
| `Badge` | Atom | Pakai ulang | `primary` / `neutral` | `text-xs tabular-nums` | `font-medium` | `primary` / `neutral` |
| `Skeleton` | Atom | Pakai ulang | - | `h-72 rounded-2xl lg:col-span-8` | - | Token `Skeleton` baku |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| `<Select>` Target Page | Modul pertama (`wfaPositionIds`) terpilih | Border highlight token | Ring `focus-visible` | Dropdown terbuka | Saat `isSaving` | Diganti 1 `<Skeleton>` `h-72` | - (selalu ada 8 opsi) | - | - |
| `<Select>` Tambah Jabatan | Placeholder `+ Pilih jabatan...` | Border highlight token | Ring `focus-visible` | Dropdown terbuka | Bila `orderedPositions` kosong / semua terpilih / `isSaving` | Skeleton | Placeholder informatif | - | Chip tahap langsung muncul |
| Chip Jabatan Terpilih | Pill `bg-primary/10` + nomor urut | Tombol `X` highlight | Ring `focus-visible` | - | Tombol `X` disabled saat `isSaving` | - | Teks `Belum ada jabatan dipilih.` | - | - |

## Motion & Micro-interaction
- Card kanan memakai `animate-card-enter` saat mount.
- Transisi tombol hapus chip menggunakan `transition-colors duration-150` dengan `motion-reduce:transition-none`.

## Signature Detail
- **Indikator Tahap pada Opsi Target Page**: Setiap opsi di `<Select>` Target Page menampilkan jumlah tahap aktif secara ringkas, mis. `Absensi (WFA / WFH) — 2 tahap` atau `Cuti & Izin — Admin/SuperAdmin`, sehingga admin langsung tahu halaman mana yang sudah memiliki aturan khusus tanpa perlu membuka satu per satu.

## Microcopy
| Kunci | Teks |
|---|---|
| Label Target Page | `Target Halaman / Menu:` |
| Placeholder Target Page | `Pilih halaman / modul` |
| Opsi dengan tahap > 0 | `<Judul Modul> — <N> tahap` |
| Opsi tanpa tahap | `<Judul Modul> — Admin / SuperAdmin` |
| Empty jabatan terpilih | `Belum ada jabatan dipilih.` |
| Preview tanpa tahap | `Hanya Admin / SuperAdmin yang dapat memproses modul ini.` |

## Responsif
- **Mobile (375px)**: Layout 1 kolom; label `Target Halaman / Menu:` di atas `<Select>` full-width (`flex-col gap-2`).
- **Tablet (768px)**: Label & `<Select>` sejajar horizontal (`sm:flex-row sm:items-center`), panel tetap 1 kolom di bawah Hierarki Jabatan.
- **Desktop (1280px+)**: Split 12 kolom (`lg:col-span-4` Hierarki Jabatan di kiri, `lg:col-span-8` Panel Target Halaman di kanan).

## Aksesibilitas
- `<label htmlFor="approval-target-page-select">` terhubung eksplisit ke `<Select id="approval-target-page-select">`.
- `ariaLabel` pada `<Select>` tambah jabatan tetap spesifik per modul terpilih.
- Target sentuh tombol dan input minimal sesuai komponen atomik baku (`Select`, `Button`), `focus-visible` aktif, kontras teks `text-neutral` dan `text-primary` memenuhi WCAG AA.

## Catatan untuk Software Engineer
- Pertahankan seluruh state `draft` untuk ke-8 modul (`wfaPositionIds`, `leavePositionIds`, dst.) di `ApprovalSettingsPage.tsx` agar perpindahan `<Select>` Target Page tidak menghapus perubahan yang belum disimpan.
- Tambahkan state `selectedModuleKey` (default `'wfaPositionIds'`) dan `useMemo` untuk `targetPageOptions` yang menyertakan ringkasan jumlah tahap masing-masing modul.
- Sesuaikan skeleton loading kolom kanan dari 4 kotak grid menjadi 1 `<Skeleton className="h-72 rounded-2xl lg:col-span-8" />`.
