# UI-023: Pengaturan Approval Hierarki Per Departemen, Flowchart Tree OrgChart, & Departemen Compact

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User Request (langsung) — Klarifikasi `DES-023` |
| Tiket | [DES-023](../tickets/desain/DES-023-approval-hirarki-departemen-dan-orgchart-tree.md) |
| Update | 2026-12-09 (Revisi DES-024) |

## Tujuan & Pengguna
- **Pengguna**: Admin HR / SuperAdmin yang mengatur struktur organisasi dan alur persetujuan pengajuan, serta Manager/Leader/Staff yang melihat struktur timnya.
- **Tujuan**:
  1. Membuat **Pengaturan Approval** (`ApprovalSettingsPage`) mampu mendefinisikan urutan hierarki jabatan (`MANAGER → LEADER → STAFF`) **per kelompok departemen** (dengan fallback Default/Global) dan mengatur **jabatan approver + batas stop-at** per modul (`WFA/WFH`, `Cuti & Izin`, `Lembur`, `Shift & Jadwal`) dalam tampilan yang **compact dan rapi**.
  2. Mengubah tab **Hierarki Tim** pada **Struktur Organisasi** (`OrgChartPage`) menjadi **Flowchart Tree (top-down)** dengan garis konektor hirarki yang jelas, serta **bundle grup otomatis** apabila bawahan langsung dalam satu cabang > 3 orang (klik bundle untuk expand seluruh anggota).
  3. Memperbarui tab **Per Departemen** pada **Struktur Organisasi** menjadi kartu departemen **compact** (grid anggota padat 2–3 kolom, collapse/expand, dan pencarian cepat).

## Arah Kreatif
- **Konsep visual**: *"Peta komando organisasi yang presisi dan lapang"* — garis konektor hijau halus menuntun mata dari puncak ke tim di bawahnya, sementara matriks approval tampil ringkas seperti panel instrumen tanpa daftar panjang yang melelahkan.
- **Mood**: Presisi, hierarkis, ringkas, tegas, organik-hijau (`UpaJiwa`).
- **Referensi**: Linear/Figma org tree & Notion permission matrix → mengambil pola node kompak dengan konektor L-shaped/T-shaped bersih dan chip/pill ringkas alih-alih kartu raksasa berulang.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A — Departmental Split Panel + Top-Down Bundle Tree** | Pengaturan Approval memakai selector departemen di atas + panel kiri urutan jabatan (compact) & kanan grid 2x2 modul dengan chip jabatan + dropdown "Stop di". OrgChart memakai top-down CSS/SVG tree dengan bundle node (`+N Tim`) yang dapat di-expand in-place/modal. | Hemat ruang vertikal >45%, relasi urutan jabatan ↔ modul langsung terlihat berdampingan, tree mudah dibaca di desktop & mobile. | Perlu horizontal scroll halus untuk tree yang sangat lebar. | **Dipilih** — paling jelas menunjukkan hubungan departemen, hierarki jabatan, dan batas stop-at. |
| **B — Wizard Tab Bertahap + Horizontal Left-to-Right Tree** | Pengaturan Approval dibagi 2 tab terpisah (Urutan vs Modul). OrgChart mengalir kiri ke kanan. | Pemisahan tugas jelas. | Harus bolak-balik tab saat mencocokkan urutan jabatan dengan stop-at; tree kiri-kanan sulit dibaca di layar laptop standar. | **Ditolak** — menambah klik dan menyulitkan verifikasi visual cepat. |

## User Flow
```mermaid
flowchart TD
  A[Buka Pengaturan Approval] --> B[Pilih Kelompok Departemen atau Default]
  B --> C[Atur Urutan Hierarki Jabatan Tertinggi ke Terendah]
  C --> D[Per Modul: Centang Jabatan Approver & Pilih Batas Stop-At]
  D --> E{Simpan?}
  E -- Ya --> F[Validasi & Simpan per Departemen]
  F -- Sukses --> G[Toast Sukses + Badge Terkonfigurasi]
  F -- Gagal --> H[AlertBanner Error + Pertahankan Draft]
  E -- Batal/Pindah --> I[Guard Unsaved Changes]
```

## Layout & Wireframe

### 1. Pengaturan Approval (`ApprovalSettingsPage`) — Titik Fokus: Panel Konfigurasi Departemen
```text
+-----------------------------------------------------------------------+
| PageHeader: Pengaturan Approval        [Badge: Admin selalu aktif]    |
+-----------------------------------------------------------------------+
| Bar Departemen (<Select>):                                            |
| Kelompok Departemen: [ Default (Semua Departemen)               v ]   |
+------------------------------------+----------------------------------+
| KIRI (4 col): Hierarki Jabatan     | KANAN (8 col): Aturan per Modul  |
| Tertinggi (1) -> Terendah (N)      | +-------------+ +--------------+ |
| [::] [1] Manager     [↑] [↓]       | | WFA / WFH   | | Cuti & Izin  | |
| ===== Letakkan di sini =====       | | Klik sesuai | | Klik sesuai  | |
| [::] [2] Leader      [↑] [↓]       | | urutan:     | | urutan:      | |
| [::] [3] Staff       [↑] [↓]       | | [1] Leader  | | [1] Leader   | |
|                                    | | [ ] Manager | | [2] Manager  | |
| *Drag & drop support mobile/touch* | | Alur: Ldr   | | Alur: Ldr->Mg| |
| [Salin dari Default] (jika dept)   | +-------------+ +--------------+ |
+------------------------------------+----------------------------------+
| Footer Bar: Info singkat              [Simpan Pengaturan Departemen]  |
+-----------------------------------------------------------------------+
```
- **Revisi Interaksi & Tipografi (`DES-024`)**:
  - **Input Pilihan Standar**: Pemilihan kelompok departemen wajib menggunakan komponen `<Select>` (bukan pill button) — konvensi ini berlaku untuk seluruh input pilihan ke depannya.
  - **Drag-and-Drop Mobile & Indikator Drop**: Menggunakan Pointer Events (`onPointerDown` + `touch-none` pada handle) agar responsif di layar sentuh mobile maupun desktop, dilengkapi **garis indikator drop hijau terang + label `"Letakkan di sini"`** di posisi target sisipan.
  - **Urutan Approval Berdasarkan Klik**: Input `<Select>` "Batas Stop" dihapus. Pada tiap kartu modul, pengguna cukup **mengklik jabatan sesuai urutan approval** (`1`, `2`, `3`, ...); angka urutan tampil langsung pada pilihan yang diklik dan pilihan terakhir otomatis menjadi batas stop (`stopPositionId`).
  - **Skala Tipografi (+3px)**: Token teks global (`--text-xs`, `--text-sm`, `--text-base`) dinaikkan `+3px` dan teks kecil `< 13px` dihilangkan agar terbaca nyaman di semua halaman.

### 2. Struktur Organisasi — Tab Hierarki Tim (Flowchart Tree + Bundle)
```text
                    +-----------------------------+
                    | * Budi Santoso (Manager)    |
                    |   Engineering · [Ubah]      |
                    +--------------+--------------+
                                   |
              +--------------------+--------------------+
              |                                         |
+-------------+-------------+             +-------------+-------------+
| * Andi (Leader Tim A)     |             | * Sari (Leader Tim B)     |
|   2 Bawahan · [Ubah]      |             |   6 Bawahan · [Ubah]      |
+-------------+-------------+             +-------------+-------------+
              |                                         |
      +-------+-------+                         +-------+-------+
      |               |                         | [x2 Staff]    |
  [Staff 1]       [Staff 2]                     | +4 Anggota    | <-- Bundle (>3)
                                                | Klik: Lihat   |
                                                +---------------+
```
- **Aturan Bundle Grup**:
  - Jika sebuah node memiliki **> 3 bawahan langsung** (yang tidak punya bawahan lagi / leaf nodes, atau total direct children > 3), tampilkan **maksimal 2 node pertama + 1 kartu Bundle** (`+N Anggota Lainnya`) **atau** 1 kartu Bundle terpadu (`N Anggota Tim — Klik untuk tampilkan semua`).
  - **Saat kartu Bundle diklik**: expand in-place (animasi halus) menampilkan semua anggota dalam grid tree padat di bawah node induk tersebut, dengan tombol `Ringkas kembali` agar kanvas tetap terkendali.
  - Pegawai tanpa atasan & tanpa bawahan tetap tampil di bagian bawah sebagai strip compact `Pegawai Mandiri (N)` yang dapat di-collapse.

### 3. Struktur Organisasi — Tab Per Departemen (Compact)
```text
+-----------------------------------------------------------------------+
| [SearchInput: Cari pegawai atau departemen...]   [Expand/Collapse All]|
+------------------------------------+----------------------------------+
| v Engineering            [12 org]  | > HR & GA               [4 org]  |
| +---------------+ +--------------+ | (collapsed - hanya header)       |
| | Budi · Mgr    | | Andi · Ldr   | +----------------------------------+
| | Sari · Ldr    | | Rina · Stf   | | v Operasional           [8 org]  |
| +---------------+ +--------------+ | ...                              |
+------------------------------------+----------------------------------+
```
- Setiap anggota ditampilkan sebagai **compact chip/card** (`px-2.5 py-1.5 rounded-lg`) dalam grid 2–3 kolom (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5`) menampilkan Nama (bold), Jabatan (muted), dan NIP (mono/tabular-nums kecil).

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `DepartmentRuleSelector` | Molecule | Baru (inline/modular) | Pill tabs + indicator | `gap-1.5`, `px-3 py-1.5`, `rounded-full` | `text-xs font-semibold` | `bg-primary text-white` (aktif), `bg-white border-border` |
| `PositionHierarchyList` | Organism | Baru | Compact sortable row | `p-3`, `space-y-1.5`, `rounded-xl` | `text-xs font-semibold`, nomor `tabular-nums` | `bg-surface/60`, badge peringkat `bg-primary/10 text-primary` |
| `CompactApprovalModuleCard` | Organism | Revisi `ApprovalSettingsPage` | Compact 2x2 card | `p-4`, pill `px-2.5 py-1.5 rounded-lg` | `font-display text-sm font-bold` | `border-primary/40 bg-primary/8` (terpilih) |
| `OrgTreeNodeCard` | Molecule | Baru (`src/components/molecules/` atau `features/employees/`) | Root / Leader / Leaf | `min-w-44 max-w-56 p-2.5 rounded-xl` | `text-xs font-bold` (nama), `text-[11px]` (jabatan) | `border-primary/40 bg-white shadow-sm` |
| `OrgTreeBundleCard` | Molecule | Baru | Dashed interactive bundle | `min-w-44 p-2.5 rounded-xl border-dashed` | `text-xs font-semibold text-primary` | `border-primary/40 bg-primary/5 hover:bg-primary/10` |
| `OrgDepartmentCompactCard` | Organism | Revisi `OrgChartPage` | Collapsible card | `p-3.5 rounded-2xl`, grid `gap-1.5` | `font-display text-sm font-bold` | `bg-card border-border` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| Pill Approver Jabatan | `bg-white border-border` | `bg-surface/70` | `ring-2 ring-primary/30` | `scale-95` | `opacity-60 cursor-not-allowed` | `Skeleton h-8` | EmptyState Master Jabatan | `AlertBanner error` | Toast + Badge |
| Tombol Naik/Turun Urutan | `bg-white border-border` | `bg-primary/10 text-primary` | `focus-visible:ring-2` | `scale-95` | `opacity-35` (ujung atas/bawah) | - | - | - | - |
| Bundle Grup Tree | `border-dashed bg-primary/5` | `bg-primary/10 border-primary` | `ring-2 ring-primary/30` | `scale-98` | - | `Skeleton` | - | - | Expand anggota |
| Kartu Departemen | Header clickable | `bg-surface/40` | `focus-visible:ring-2` | - | - | `Skeleton` | `EmptyState` | `AlertBanner` | - |

## Motion & Micro-interaction
- **Expand/Collapse Bundle & Departemen**: transisi smooth `duration-200 ease-out` (ikon chevron berputar `rotate-180 transition-transform duration-200`).
- **Reorder Hierarki Jabatan**: transisi ringkas `duration-150 ease-out` pada highlight baris yang baru dipindahkan.
- **Reduced Motion**: semua animasi memakai prefix `motion-safe:` atau menghormati `@media (prefers-reduced-motion: reduce)` yang sudah ada di `src/index.css`.

## Signature Detail
1. **Preview Alur Berjenjang Mini** di dalam setiap kartu modul Pengaturan Approval: badge alur hidup (`Staff → Leader → Manager (Stop)`) yang otomatis berubah saat urutan jabatan atau pilihan "Stop di" diubah, sehingga admin langsung memverifikasi logika approval sebelum menyimpan.
2. **Konektor Flowchart Tree dengan Titik Node**: garis penghubung `border-primary/30` lengkap dengan titik simpul bulat hijau pada setiap node atasan dan kartu bundle bertumpuk (efek layered card tipis) untuk cabang dengan > 3 anggota.

## Microcopy
- `Pengaturan Hierarki & Approval`: *"Atur urutan jabatan tertinggi ke terendah dan batas persetujuan per departemen."*
- `Default (Semua Departemen)`: *"Berlaku untuk departemen yang belum memiliki aturan khusus."*
- `Batas Stop Approval`: *"Berhenti di jabatan"* (tooltip/helper: *"Pengajuan dianggap selesai (Disetujui) setelah disetujui hingga jabatan ini."*)
- `Bundle Tree`: *"+{count} Anggota Lainnya — Klik untuk lihat semua"* / *"Ringkas anggota"*

## Responsif
- **Mobile (`375px`)**:
  - Pengaturan Approval: panel Hierarki Jabatan di atas, 4 kartu Modul bertumpuk 1 kolom di bawah; selector departemen menggunakan `Select` / horizontal scrollable pills.
  - Flowchart Tree: container `overflow-x-auto pb-4` dengan node berukuran compact agar garis tree tetap utuh dan dapat digeser mulus; tombol `Ubah` tetap ≥ 36px/44px touch target.
  - Per Departemen: 1 kolom kartu, grid anggota 1 kolom.
- **Tablet (`768px`)**:
  - Pengaturan Approval: 1 kolom atau 2 kolom, kartu modul 2 kolom.
  - Per Departemen: 2 kolom kartu, grid anggota 2 kolom.
- **Desktop (`1280px+`)**:
  - Pengaturan Approval: Split 4:8 (Hierarki kiri, 2x2 Modul kanan).
  - Flowchart Tree: Full width canvas centered dengan horizontal scroll fallback jika cabang sangat lebar.
  - Per Departemen: 2 kolom kartu, grid anggota 2–3 kolom.

## Aksesibilitas
- Kontras teks `neutral` (`#13231b`) di atas `white` dan `surface` (`#edf4f0`) > 10:1 (lolos WCAG AA).
- Tombol reorder urutan jabatan wajib punya `aria-label` jelas (`Naikkan urutan Manager`, `Turunkan urutan Manager`).
- Kartu Bundle dan Header Accordion Departemen memakai elemen `<button type="button">` dengan `aria-expanded={isExpanded}`.

## Uji Anti-Kaku
- [x] Uji logo: Identitas hijau `UpaJiwa` (`#155e3b`, `#edf4f0`, `Plus Jakarta Sans`) tetap terasa khas.
- [x] Uji sipit: Titik fokus jelas (panel departemen + tree puncak + kartu modul 2x2).
- [x] Semua sudut membulat (`rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-full`), tanpa magic number.
- [x] Empty, loading, error state terdefinisi dengan komponen `Skeleton`, `EmptyState`, dan `AlertBanner`.

## Catatan untuk Software Engineer & Architect
- `ApprovalRule` perlu mendukung konfigurasi **per departemen** (`departmentId: null` sebagai Default/Global, dan `departmentId: ObjectId` untuk override per departemen), menyimpan `positionOrder: ObjectId[]` (urutan tertinggi → terendah) serta per modul (`approverPositionIds` + `stopAtPositionId`).
- Untuk `OrgChartPage`, build tree secara rekursif dari `items` (`managerId`) dan tangani kemungkinan root ganda (multi-root forest) serta cegah infinite loop jika ada data cycle.
