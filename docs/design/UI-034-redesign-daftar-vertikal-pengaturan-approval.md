# UI-034: Redesign Daftar Vertikal & Area Tambah Penyetuju Pengaturan Approval

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-036 |
| Tiket | DES-036 |
| Update | 2026-12-14 |

## Tujuan & Pengguna
- **Pengguna**: Admin / SuperAdmin HR yang mengatur alur persetujuan per departemen dan per modul (Cuti, Lembur, WFA/WFH, Shift, SPPD, Reimbursement, THR, Payroll).
- **Tujuan**: Menyederhanakan konfigurasi alur persetujuan dari dua panel chip terpisah + baris preview alur menjadi satu daftar vertikal berurutan yang langsung mencerminkan urutan persetujuan nyata, dengan satu area tambah penyetuju di bagian bawah.

## Arah Kreatif
- **Konsep visual**: Alur persetujuan seperti tangga estafet vertikal yang tenang dan tegas — pemohon berdiri di posisi awal tetap, diikuti penyetuju bernomor urut yang mudah digeser dan ditambah dari satu bilah aksi di bawah.
- **Mood**: ringkas, terstruktur, presisi, ringan.
- **Referensi**: Pola daftar drag-and-drop `RolesPage` (pointer-event handle `GripVertical`) yang dipadukan dengan `Card` dan `Select`/`AsyncSelect` standar aplikasi.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A — Daftar Vertikal Estafet + Bilah Tambah Terpadu | Satu card dengan header `"Alur persetujuan"` + subjudul menu di kiri & dropdown menu di kanan; daftar vertikal `Pemohon (tetap)` → penyetuju `1..N` (handle geser, nomor urut, nama, `Jabatan · Departemen`, hapus); satu area tambah di bawah (dropdown jenis + cari + tombol `Filter` kecil). | Menghilangkan duplikasi informasi, urutan langsung terlihat & bisa digeser, fokus tunggal. | Mengubah jenis mengosongkan daftar jenis sebelumnya karena API tidak mencampur keduanya. | **Dipilih** — memenuhi seluruh 6 poin user tanpa mengubah format data. |

*(Penyesuaian pada layar yang ada: 1 konsep terfokus sesuai `DESIGNER_SKILL.md` Bagian 12.)*

## User Flow
```mermaid
flowchart TD
  A[Pilih Departemen di bar atas] --> B[Card Alur Persetujuan tampil]
  B --> C[Pilih Menu di dropdown kanan header]
  C --> D{Ada item di daftar?}
  D -- Ya --> E[Tampilkan Pemohon tetap + daftar penyetuju 1..N]
  D -- Tidak --> F[Tampilkan Pemohon tetap + empty state Admin/SuperAdmin]
  E --> G[Geser handle untuk ubah urutan / klik Hapus]
  E --> H[Area tambah bawah: pilih Jenis Pegawai/Jabatan]
  F --> H
  H -- Jenis Pegawai --> I[Cari pegawai di AsyncSelect + opsional klik tombol Filter]
  H -- Jenis Jabatan --> J[Cari jabatan departemen di Select]
  H -- Ubah Jenis saat daftar terisi --> K[Beralih ke jenis baru & kosongkan daftar jenis lama di draft]
  I --> L[Penyetuju masuk ke urutan terakhir daftar]
  J --> L
  L --> M[Klik Simpan di PageHeader]
```

## Layout & Wireframe
```text
+-----------------------------------------------------------------------+
| Pengaturan Approval                    [Admin & SuperAdmin] [Simpan]  |
+-----------------------------------------------------------------------+
| Departemen: [ Pilih Departemen v ]   (Badge: Belum dikonfigurasi)     |
+-----------------------------------------------------------------------+
| Alur persetujuan                        [ Dropdown Menu v ]           |
| <Subjudul sesuai menu terpilih>                                       |
|-----------------------------------------------------------------------|
|  (●)  Pemohon                                               [Tetap]   |
|       Pengaju permohonan                                              |
|                                                                       |
|  [::] (1)  Budi Santoso                                      [ x ]    |
|            HR Manager · Human Resources                               |
|                                                                       |
|  [::] (2)  Siti Aminah                                       [ x ]    |
|            Finance Director · Finance                                 |
|-----------------------------------------------------------------------|
| Tambah Penyetuju                                                      |
| [ Pegawai v ] [ Cari & pilih pegawai...            ] [ Filter (2) ]   |
|   (Saat Filter aktif/dibuka: popover/panel Departemen & Jabatan)      |
+-----------------------------------------------------------------------+
```
*Titik fokus*: Daftar vertikal berurutan di tengah card.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Card` | atom | Pakai ulang | default | `p-4 sm:p-5`, `space-y-4` | - | `bg-white border-border` |
| Header Card | - | Ubah layout | - | `flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between` | Judul `font-display text-base font-bold text-neutral`, subjudul `text-xs text-neutral/65` | `text-neutral` |
| `Select` (Menu di kanan header) | atom | Pakai ulang | searchable | `w-full sm:w-64` | `text-sm` | token `Select` |
| Baris `Pemohon (tetap)` | - | Baru (lokal) | fixed | `flex items-center gap-3 rounded-xl border border-dashed border-border bg-surface/50 px-3 py-2.5` | Nama `text-sm font-semibold text-neutral`, sub `text-xs text-neutral/60` | `bg-surface/50`, badge `Badge variant="neutral"` `"Tetap"` |
| Baris Penyetuju | - | Baru (lokal) | draggable | `flex items-center gap-2.5 rounded-xl border border-border bg-white px-2.5 py-2.5` | Nomor `text-xs font-bold tabular-nums`, Nama `text-sm font-semibold text-neutral`, Sub `text-xs text-neutral/65` | Nomor `bg-primary text-white`, dragging `border-primary ring-2 ring-primary/25 shadow-md` |
| Handle Geser (`GripVertical`) | atom/icon | Pola `RolesPage` | button | `h-9 w-7 shrink-0 rounded-lg touch-none` | - | `text-neutral/40 hover:bg-primary/10 hover:text-primary` |
| Tombol Hapus (`X`) | atom/icon | Pakai ulang | ghost | `h-8 w-8 shrink-0 rounded-lg` | - | `text-neutral/50 hover:bg-danger/10 hover:text-danger` |
| Dropdown Jenis (`Pegawai` / `Jabatan`) | atom (`Select`) | Pakai ulang | compact | `w-full sm:w-36 shrink-0` | `text-sm` | token `Select` |
| Kolom Cari (`AsyncSelect` / `Select`) | atom | Pakai ulang | searchable | `min-w-0 flex-1` | `text-sm` | token `AsyncSelect` / `Select` |
| Tombol `"Filter"` kecil | atom (`Button`) | Pakai ulang | `outline` / `sm` | `h-10 shrink-0 px-3 gap-1.5` (tampil saat jenis `Pegawai`) | `text-xs font-semibold` | `border-border text-neutral hover:border-primary/40` + titik/badge angka saat filter aktif |
| Panel Popover/Collapsible Filter | - | Baru (lokal) | inline panel | `rounded-xl border border-border bg-surface/40 p-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2` | `text-xs` | `bg-surface/40` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active / Dragging | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| Baris Penyetuju | `border-border bg-white` | `hover:border-primary/40` | `focus-within:border-primary/50` | `scale-[1.01] border-primary shadow-md ring-2 ring-primary/25` | `opacity-50` saat `isSaving` | `Skeleton` halaman | Kotak dashed: `"Belum ada penyetuju — hanya Admin / SuperAdmin yang dapat memproses modul ini."` | `AlertBanner variant="error"` | `AlertBanner variant="success"` |
| Tombol Filter | `border-border bg-white` | `hover:bg-surface` | `focus-visible:ring-2 focus-visible:ring-primary/35` | `border-primary bg-primary/5 text-primary` saat panel terbuka / filter aktif | `disabled={isSaving}` | - | - | - | - |

## Motion & Micro-interaction
- **Drag-and-drop baris penyetuju**: `transition-all duration-150`, garis indikator sisip `h-0.5 rounded-full bg-primary` di posisi target; `motion-reduce:transition-none motion-reduce:transform-none`.
- **Panel Filter**: muncul/tutup halus di bawah bilah tambah penyetuju (`animate-card-enter` atau transisi ringan, hormati `motion-reduce`).

## Signature Detail
- Garis indikator target sisip `bg-primary` + elevasi lembut kartu saat penyetuju digeser, menjadikan penyusunan hierarki terasa langsung dan taktil tanpa modal terpisah.

## Microcopy
| Kunci | Teks |
|---|---|
| Judul header card | `Alur persetujuan` |
| Subjudul header card | `{mod.shortDesc}` (contoh: `Persetujuan pengajuan kerja fleksibel / WFH.`) |
| Baris tetap | `Pemohon` · subteks `Pengaju permohonan` · badge `Tetap` |
| Empty penyetuju | `Belum ada penyetuju — hanya Admin / SuperAdmin yang dapat memproses modul ini.` |
| Opsi jenis | `Pegawai`, `Jabatan` |
| Placeholder cari pegawai | `Cari & tambah pegawai...` |
| Placeholder cari jabatan | `Cari & tambah jabatan...` |
| Tombol filter | `Filter` |
| Reset filter | `Reset filter` |

## Responsif
- **Mobile (375px)**: Header card menumpuk vertikal (judul+subjudul di atas, dropdown menu penuh lebar di bawah). Baris penyetuju tetap 1 baris flex dengan `min-w-0 flex-1` agar teks truncate rapi dan handle + hapus tetap berukuran sentuh nyaman. Bilah tambah penyetuju menumpuk: dropdown jenis di atas, kolom cari + tombol `Filter` sejajar di baris kedua.
- **Tablet (768px) & Desktop (1280px+)**: Header card 2 sisi (kiri judul+subjudul, kanan dropdown menu `w-64`). Bilah tambah penyetuju 1 baris horizontal (`Jenis` + `Cari` `flex-1` + `Filter`).

## Aksesibilitas
- Handle geser memiliki `aria-label="Geser urutan <nama>"` dan mendukung keyboard `ArrowUp` / `ArrowDown` untuk memindahkan urutan tanpa mouse.
- Tombol hapus memiliki `aria-label="Hapus <nama> dari alur"`.
- Tombol `Filter` memiliki `aria-expanded={isFilterOpen}`.
- Kontras teks ≥ 4.5:1 (menggunakan token `text-neutral`, `text-neutral/65`, `bg-primary text-white`).

## Catatan untuk Software Engineer
- **Format data tetap**: `ApprovalRuleItemDto` (`*PositionIds`, `*StopPositionId`, `*EmployeeIds`) tidak diubah.
- **Jenis berlaku untuk seluruh alur**: State `flowTypeByModule` (atau `activeFlowType` per `selectedModuleKey`) diturunkan dari data tersimpan (`empIds.length > 0 && posIds.length === 0 ? 'employee' : 'position'`). Saat user mengganti jenis di dropdown, kosongkan array jenis yang ditinggalkan pada draft modul aktif agar saat simpan hanya satu jenis yang aktif.
- **Label `"Jabatan · Departemen"`**:
  - Untuk **Jabatan**: nama baris = `pos.name` (atau + level), subjudul = `Jabatan · ${deptName}` (dari `departments` berdasarkan `pos.departmentId`).
  - Untuk **Pegawai**: nama baris = `ref.fullName`, subjudul = `[ref.positionName, ref.departmentName].filter(Boolean).join(' · ') || 'Pegawai terpilih'`. Periksa apakah `ApprovalEmployeeRefDto` / `loadEmployeeSelectOptions` dapat menyimpan `departmentName` di `employeeRefMap` saat pegawai dipilih dari `AsyncSelect` (tanpa mengubah kontrak backend yang wajib).
