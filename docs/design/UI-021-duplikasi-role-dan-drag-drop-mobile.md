# UI-021: Duplikasi Role, Drag-Drop Urutan Role, & Drag-Drop Mobile Onboarding

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-021 |
| Tiket | DES-021 |
| Update | 2026-12-08 |

## Tujuan & Pengguna
- **Pengguna**: SuperAdmin / Admin (mengelola Role & Hak Akses) dan HR / Admin (mengelola papan Kanban Onboarding & Offboarding).
- **Tujuan**:
  1. Mempercepat pembuatan role baru dengan **duplikasi langsung dari tiap item pada daftar role** (menyalin seluruh hak akses, lalu user cukup memasukkan nama role baru yang unik).
  2. Memungkinkan **pengurutan daftar role via drag-and-drop** yang bekerja mulus di **desktop (mouse) maupun mobile (sentuhan jari)** dan tersimpan permanen di backend.
  3. Memperbaiki **drag-and-drop papan Kanban Onboarding/Offboarding** agar juga berfungsi di **mobile (sentuhan jari)**, bukan hanya desktop.

## Arah Kreatif
- **Konsep visual**: Panel kendali taktil yang responsif di setiap sentuhan — duplikasi sekejap dari daftar role dan pengurutan geser yang terasa hidup baik dengan mouse maupun jari.
- **Mood**: Taktil, presisi, ringan, aman, responsif.
- **Referensi**: Pola sortable list & touch-friendly drag handle modern (Linear / Notion mobile list) yang memisahkan *drag handle* (`touch-none`) dari area scroll konten.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A — Pointer Events Sortable & Touch Handle | Menggunakan Pointer Events (`onPointerDown`/`Move`/`Up`/`Cancel` + `setPointerCapture`) dengan `touch-none` khusus pada ikon `GripVertical` | Bekerja 100% di mobile (iOS/Android) & desktop tanpa library eksternal; halaman tetap bisa di-scroll saat menyentuh area di luar handle | Perlu pengelolaan koordinat/bounding-box di komponen | **Dipilih** — Andal di mobile, ringan, nol dependency baru |
| B — HTML5 Native Drag & Drop (`draggable`) | Memakai `draggable` dan `onDragStart`/`onDrop` bawaan browser | Kode singkat di desktop | **Gagal total di browser mobile/touch** (seperti kendala pada `OnboardingPage` sebelumnya) | Ditolak — Tidak memenuhi syarat mobile |

## User Flow

```mermaid
flowchart TD
  A[Buka Menu Role & Hak Akses] --> B{Pilih Aksi}
  B -- Klik ikon Copy pada item Role --> C[Buka Modal Duplikasi Role]
  C --> D[Tampil info role sumber & jumlah hak akses]
  D --> E[Input nama role baru]
  E --> F{Nama valid & unik?}
  F -- Tidak --> G[Tampilkan pesan error inline]
  G --> E
  F -- Ya --> H[POST /role dengan permission salinan]
  H --> I[Role baru muncul di daftar & otomatis terpilih + Toast Sukses]
  B -- Tekan & geser GripVertical di item Role --> J[Item terangkat / elevasi + indikator posisi target]
  J --> K[Lepas pointer di posisi baru]
  K --> L[Update urutan optimistik + PATCH /role/reorder]
  L -- Sukses --> M[Toast urutan tersimpan]
  L -- Gagal --> N[Rollback urutan + Toast error]
```

## Layout & Wireframe

### 1. Daftar Role (Panel Kiri `RolesPage`)
```text
+----------------------------------------------------+
| DAFTAR ROLE                                        |
| +------------------------------------------------+ |
| | [::] (*) HR Staff                [Copy]        | |
| |       12 modul aktif                           | |
| +------------------------------------------------+ |
| | ─────── garis indikator sisipan (saat drag) ── | |
| +------------------------------------------------+ |
| | [::] ( ) Finance        [Template] [Copy]      | |
| |       8 modul aktif                            | |
| +------------------------------------------------+ |
+----------------------------------------------------+
```
- **Titik fokus**: Item role terpilih (`border-primary bg-primary/5`) dengan indikator titik hijau dan badge status.
- `[::]` = Drag handle `GripVertical` (`touch-none`, `cursor-grab active:cursor-grabbing`).
- `[Copy]` = Tombol ikon `Copy` untuk duplikasi role tersebut (hanya tampil jika `canCreate` bernilai `true`).

### 2. Modal Duplikasi Role (`RoleFormModal`)
- Judul: **"Duplikasi Role"**
- Banner sumber (pakai tint `bg-primary/5 border-primary/20 rounded-xl`): *"Menyalin 12 hak akses dari role **HR Staff**"*
- Input: **Nama Role** (kosong, fokus otomatis, placeholder `"Contoh: HR Staff Regional"`), validasi wajib unik (case-insensitive terhadap daftar role yang sudah ada).
- Footer: `[Batal]` `[Simpan Duplikasi]`

### 3. Papan Kanban Onboarding (`OnboardingPage`)
- Kartu memiliki drag handle `GripVertical` dengan `touch-none` di pojok kiri header kartu (sebelah judul karyawan).
- Saat `GripVertical` ditekan & digeser (desktop maupun jari mobile):
  - Kartu melayang mengikuti pointer (atau menampilkan preview ghost/elevasi ringkas di kolom asal + highlight `border-primary bg-primary/5` pada kolom target yang dilewati pointer via `document.elementsFromPoint` / bounding rect kolom).
  - Saat dilepas di atas kolom berbeda, status langsung berpindah (`moveCardStatus`).
  - Tombol panah kiri/kanan (`ArrowLeft` / `ArrowRight`) tetap dipertahankan sebagai alternatif satu ketukan.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| Role List Item | Molecule/Inline | Pakai ulang & perluas | `default`, `selected`, `dragging` | `rounded-xl border px-2.5 py-2.5 gap-2` | `font-display text-sm font-bold` | `bg-white`, `border-border`, `border-primary bg-primary/5` |
| Drag Handle (`GripVertical`) | Atom/Control | Baru (pola reusable) | `idle`, `grabbing` | `h-9 w-7 rounded-lg` (`touch-none`) | - | `text-neutral/40 hover:text-primary hover:bg-primary/10` |
| Duplicate Action Button (`Copy`) | Atom/IconButton | Pakai ulang `Button`/button | `ghost` | `h-8 w-8 rounded-lg shrink-0` | - | `text-neutral/55 hover:text-primary hover:bg-primary/10` |
| `RoleFormModal` | Organism | Perluas (`sourceRole?: RoleDto \| null`) | `create`, `duplicate` | `size="sm"`, `space-y-4` | `font-display` | `bg-primary/5 border-primary/20 text-primary` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active / Dragging | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| Drag Handle | `text-neutral/40` | `text-primary bg-primary/10` | `ring-2 ring-primary/35` | `cursor-grabbing text-primary bg-primary/15` | `opacity-40 pointer-events-none` | - | - | - | - |
| Item Role (saat di-drag) | `bg-white border-border` | `border-primary/40` | `ring-2 ring-primary/35` | `scale-[1.02] shadow-lg ring-2 ring-primary/35 opacity-95 z-10` | `opacity-60` | `Skeleton` | `EmptyState` | Rollback + Toast Error | Toast Sukses |
| Tombol Duplikasi | `text-neutral/55` | `text-primary bg-primary/10` | `ring-2 ring-primary/35` | `scale-95` | `opacity-40` | - | - | - | Buka modal |
| Kolom Kanban (saat drag) | `bg-surface/55 border-border` | - | - | Target aktif: `border-primary bg-primary/5 ring-2 ring-primary/25` | - | `Skeleton` | `EmptyState` | Rollback + Toast Error | Kartu pindah kolom |

## Motion & Micro-interaction
| Elemen | Pemicu | Properti | Durasi | Easing | Reduced motion |
|---|---|---|---|---|---|
| Kartu/Item Role saat diangkat | `onPointerDown` di handle | `transform, box-shadow, opacity` | `150ms` | `ease-out` | `motion-reduce:transition-none motion-reduce:transform-none` |
| Indikator sisipan / highlight kolom | Pointer masuk area target | `border-color, background-color` | `150ms` | `ease-out` | `motion-reduce:transition-none` |
| Tombol Duplikasi | Click / Tap | `transform, background-color` | `150ms` | `ease-out` | `motion-reduce:transition-none` |

## Signature Detail
1. **Isolated Touch Drag Handle (`touch-none`)**: Hanya tombol pegangan `GripVertical` yang mengunci sentuhan (`touch-action: none`), sehingga di layar mobile pengguna tetap bisa menggulir daftar role atau papan Kanban dengan lancar saat menyentuh area kartu, namun langsung melakukan drag-and-drop presisi saat menyentuh ikon `GripVertical`.
2. **Source Context Pill di Modal Duplikasi**: Menampilkan jumlah hak akses dan nama role asal di atas input nama baru agar pengguna yakin hak akses yang disalin sudah tepat sebelum menamai role baru.

## Microcopy
| Kunci | Teks (ID) | Teks (EN) |
|---|---|---|
| `roles.duplicateAction` | `Duplikasi role` | `Duplicate role` |
| `roles.duplicateRoleTitle` | `Duplikasi Role` | `Duplicate Role` |
| `roles.duplicateRoleSubtitle` | `Salin hak akses dari role yang dipilih ke role baru.` | `Copy permissions from the selected role to a new role.` |
| `roles.duplicateSourceInfo` | `Menyalin {count} hak akses dari role "{name}"` | `Copying {count} permissions from "{name}"` |
| `roles.duplicateNameExists` | `Nama role sudah digunakan. Masukkan nama yang berbeda.` | `Role name already exists. Please enter a different name.` |
| `roles.reorderSuccess` | `Urutan daftar role berhasil disimpan.` | `Role order saved.` |
| `roles.dragHandleLabel` | `Geser untuk mengubah urutan role` | `Drag to reorder role` |

## Responsif
- **Mobile (375px)**:
  - Daftar role tampil penuh di atas panel matriks; drag handle `GripVertical` berukuran nyaman disentuh (`h-9 w-7`, `touch-none`) dan tombol Duplikasi (`h-8 w-8`) terpisah dengan jarak `gap-1.5` agar tidak salah ketuk.
  - Pada Onboarding Kanban, kolom tersusun vertikal (1 kolom) dan kartu dapat di-drag dari `GripVertical` melintasi batas vertikal kolom dengan deteksi bounding-box kolom secara real-time + auto-scroll tepi layar bila perlu.
- **Tablet (768px)**: Sama dengan mobile untuk tata letak daftar, namun modal dan tab memiliki ruang lebih lega.
- **Desktop (1280px+)**: Daftar role di panel kiri (`lg:w-80`), matriks hak akses di kanan; Onboarding Kanban 3 kolom horizontal; pointer drag bekerja identik dengan mouse.

## Aksesibilitas
- Setiap drag handle memiliki `aria-label` deskriptif dan `type="button"`.
- Setiap tombol Duplikasi memiliki `aria-label={`Duplikasi role ${role.name}`}` dan `title`.
- `focus-visible:ring-2 focus-visible:ring-primary/35` pada seluruh tombol interaktif.
- Status warna selalu didampingi ikon/teks (tidak mengandalkan warna saja).

## Catatan untuk Software Engineer
1. **Backend (`hr-backend`)**:
   - Tambahkan field `sortOrder: { type: Number, default: 0 }` pada `UsersRoleModel` (`src/models/users/user.role.model.ts`).
   - Tambahkan endpoint `PATCH /role/reorder` (permission `UPDATE` pada `MENU_LIST_USERS`, validasi Zod `{ roleIds: string[] }`) untuk menyimpan urutan role secara permanen.
   - Pada `listRoles`, urutkan hasil berdasarkan `sortOrder` ascending lalu `createdAt` ascending (termasuk untuk daftar gabungan Admin).
   - Catatan Postman: perbarui koleksi Postman di `docs/postman/postman/collections/` sesuai aturan `hr-backend/.agent/memory/project.md`.
2. **Frontend (`hr-frontend`)**:
   - Gunakan Pointer Events (`onPointerDown`, `window` `pointermove`/`pointerup`/`pointercancel` atau `setPointerCapture`) + `touch-none` pada drag handle `GripVertical` untuk daftar role maupun `OnboardingPage` (menghapus ketergantungan pada HTML5 `draggable` yang gagal di mobile).
   - Pada `RoleFormModal`, tambahkan prop opsional `duplicateFromRole?: RoleDto | null` dan `existingRoleNames?: string[]` untuk validasi nama unik sebelum submit.
   - Tambahkan tombol ikon `Copy` pada setiap baris role di `RolesPage.tsx` (di sebelah badge, jika `canCreate`).
