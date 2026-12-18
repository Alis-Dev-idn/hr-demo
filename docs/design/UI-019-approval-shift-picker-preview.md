# UI-019: Approval Berbasis Jabatan, Pengaturan Approval, Jadwal Shift Saya, Custom Date/Time Picker, Location Preview, & PDF Preview Lebar

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User Request (langsung) |
| Tiket | [DES-019](../tickets/desain/DES-019-approval-shift-picker-preview.md) |
| Update | 2026-12-08 |

## Tujuan & Pengguna
Menyelaraskan tata kelola approval berbasis jabatan, privasi jadwal shift pegawai, konsistensi komponen input tanggal/waktu, serta pengalaman pratinjau lokasi & PDF di dalam aplikasi:
- **Admin / SuperAdmin**: mengatur jabatan mana yang berhak melakukan approval per modul (`Absensi/WFA`, `Cuti`, `Lembur`, `Shift`) di satu halaman khusus di bawah grup Absensi.
- **Pegawai dengan Jabatan Approver**: melihat tab/bagian approval pada modul terkait dan dapat menyetujui/menolak pengajuan pegawai dalam satu perusahaan/tenant.
- **Pegawai Reguler**: hanya melihat informasi pengajuan & daftar ajuan terakhir miliknya sendiri pada Absensi, serta hanya melihat jadwal shift miliknya sendiri pada submenu `Jadwal Shift Saya`.
- **Semua Pengguna**: memilih tanggal dan waktu menggunakan komponen custom `DatePicker` & `TimePicker` yang selaras dengan design system UpaJiwa, meninjau lokasi koordinat langsung di modal peta in-app, serta membaca dokumen PDF dengan lebar optimal.

## Arah Kreatif
- **Konsep visual**: Panel kontrol terstruktur yang tenang namun tegas — batas wewenang (approver vs pegawai), privasi jadwal pribadi, dan alat input presisi terasa menyatu dalam satu bahasa visual hijau botani (`#155E3B`) dan permukaan lembut (`#EDF4F0`).
- **Mood**: Tegas, presisi, tepercaya, ringan, selaras.
- **Persona & konteks pakai**: HR/Admin yang mengonfigurasi matriks jabatan approver di desktop, serta pegawai lapangan/kantor yang mengajukan WFA/cuti/lembur, mengecek jadwal shift pribadi, dan meninjau lokasi/dokumen dari desktop maupun ponsel.
- **Referensi**: Komponen `Select` (`react-select` portal) & `MapLocationPicker` (`react-leaflet`) yang sudah ada di UpaJiwa — diambil pola portal popover `z-[60]` (`rounded-xl`, shadow lembut, fokus ring `primary/15`) serta marker pin hijau `#155E3B`.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A (Terpilih)** | **Matriks Kartu per Modul Approval + Popover Portal Custom Picker + Modal Preview Terpadu** — Pengaturan Approval memakai 4 kartu modul dengan multi-select jabatan; `Jadwal Shift Saya` sebagai halaman/submenu terpisah fokus jadwal pribadi; `DatePicker` & `TimePicker` berbasis portal; `LocationPreviewModal` & `FilePreviewModal` (`size="xl"`) terpadu. | Isolasi hak akses sangat jelas, nol kebocoran data jadwal pegawai lain, popover tidak terpotong di dalam modal (`overflow-y-auto`), konsisten 100% dengan `Select` & `Modal` yang ada. | Membutuhkan komponen portal terkelola untuk `DatePicker` & `TimePicker`. | **Dipilih** — memenuhi seluruh syarat keamanan/privasi, UX, dan konsistensi sistem. |
| **B** | Tabel matriks checkbox jabatan × modul + inline accordion untuk picker & preview. | Padat untuk admin. | Checkbox matriks sempit di mobile (375px), inline picker terpotong di dalam `Modal` ber-scroll. | **Ditolak** — kurang responsif dan rentan clipping di modal. |

## User Flow

```mermaid
flowchart TD
  A[Admin buka Absensi > Pengaturan Approval] --> B[Pilih Jabatan Approver per Modul: WFA, Cuti, Lembur, Shift]
  B --> C[Simpan Aturan Approval]
  C --> D{Pegawai Login}
  D -->|Jabatan termasuk Approver WFA| E[Absensi: Tab Pengajuan & Approval WFA tampil penuh + aksi Setujui/Tolak]
  D -->|Pegawai biasa| F[Absensi: Hanya Info Pengajuan & Daftar Ajuan Terakhir milik sendiri]
  D -->|Menu Jadwal Shift Saya| G[Tampil hanya jadwal shift milik user login]
  H[User klik koordinat lokasi di mana pun] --> I[Buka LocationPreviewModal in-app dengan peta Leaflet]
  J[User buka preview PDF] --> K[Buka FilePreviewModal size xl max-w-5xl]
```

## Layout & Wireframe

### 1. Absensi — Pengajuan & Approval WFA/WFH (`AttendanceLogPage`, tab `wfa`)
- **Jika user adalah Admin/SuperAdmin ATAU memiliki jabatan approver WFA**:
  - Header aksi: tombol `Ajukan WFA / WFH`.
  - Strip filter status (`Semua / Menunggu / Disetujui / Ditolak`) + **Tabel Penuh** seluruh pengajuan dalam tenant dengan kolom `Pengguna`, `Tanggal`, `Jenis`, `Lokasi` (klik → `LocationPreviewModal`), `Alasan`, `Status`, `Aksi` (`Setujui`, `Tolak`, `Hapus`).
- **Jika user adalah Pegawai biasa (bukan approver)**:
  - **Titik fokus**: Kartu **Informasi Pengajuan WFA/WFH** (ringkasan status pengajuan terakhir & panduan singkat pengajuan + tombol CTA `Ajukan WFA / WFH` untuk pegawai).
  - Di bawahnya: **Daftar Ajuan Terakhir Saya** (hanya milik user login, tanpa kolom pengguna lain dan tanpa tombol approve/reject).

### 2. Halaman Baru: Pengaturan Approval (`/attendance/approval-settings`)
- **Titik fokus**: 4 kartu modul approval dalam grid responsif (`grid-cols-1 md:grid-cols-2 gap-4`):
  1. **Approval Absensi (WFA/WFH)**
  2. **Approval Cuti & Izin**
  3. **Approval Lembur**
  4. **Approval Shift / Jadwal**
- Setiap kartu berisi: ikon modul + judul + deskripsi singkat + **Multi-Select Jabatan (`MasterPosition`)** dengan badge jabatan terpilih yang bisa di-toggle/hapus + catatan bahwa `Admin & SuperAdmin selalu memiliki hak approval`.
- Footer sticky/card action: tombol primer `Simpan Pengaturan Approval`.

### 3. Submenu Baru: Jadwal Shift Saya (`/attendance/my-shifts`)
- **Titik fokus**: Kartu **Shift Aktif Saya Hari Ini** (hero card beraksen `border-primary/20 bg-gradient-to-br from-primary/5`) menampilkan nama shift, kode, jam masuk–pulang, toleransi keterlambatan, dan hari kerja (badge 7 hari dengan hari aktif disorot `bg-primary text-white`).
- Di bawahnya: **Riwayat / Penugasan Shift Saya** (hanya data milik user login; tombol assign/edit/hapus shift dan tab daftar seluruh pegawai **tidak ada**).

### 4. Custom `DatePicker` & `TimePicker` (Atoms)
- Trigger menyerupai `Input` (`h-11 rounded-xl border-border bg-white px-3.5 text-sm`): ikon kalender (`Calendar`) atau jam (`Clock`) di kiri, nilai terformat di tengah, tombol clear opsional (`X`) di kanan jika `isClearable`.
- Popover dirender via `createPortal(..., document.body)` dengan posisi dinamis (`fixed`, flip ke atas jika ruang bawah sempit, `z-[60]`) agar tidak pernah terpotong di dalam `Modal`!
- **`DatePicker`**: header navigasi bulan/tahun (`<` `Bulan Tahun` `>`), grid 7 kolom hari (`Min`–`Sab`), hari ini diberi ring `border-primary/40`, tanggal terpilih `bg-primary text-white`, tombol footer `Hari Ini` & `Tutup`.
- **`TimePicker`**: dua kolom scroll presisi (`Jam 00–23` dan `Menit 00–59` atau step 5 menit + input cepat/klik langsung) dengan item terpilih disorot `bg-primary text-white`, tombol `Sekarang` / `Selesai`.

### 5. `LocationPreviewModal` (Organism)
- Dipicu dari klik badge/link koordinat lokasi di `AttendanceLogPage` (log absensi & pengajuan WFA/WFH) maupun halaman lain yang menampilkan koordinat.
- Berisi: nama lokasi, koordinat (`tabular-nums`), peta interaktif read-only `react-leaflet` (`h-80 rounded-2xl border-border`) dengan marker pin `#155E3B` + optional radius circle, dan tombol `Tutup` (tanpa membuka tab baru).

### 6. `FilePreviewModal` Lebar (`Modal` `size="xl"`)
- Menambah varian `size="xl"` (`max-w-5xl`, `w-[95vw]`) pada `Modal.tsx`.
- `FilePreviewModal` menggunakan `size="xl"` saat menampilkan PDF (dan gambar besar) dengan tinggi `h-[78vh]` agar dokumen kontrak & dokumen pegawai terbaca jelas tanpa scroll horizontal sempit.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `DatePicker` | atom | Baru | default, error, disabled | `h-11`, popover `w-72 p-3`, `rounded-xl` | `text-sm`, angka `tabular-nums` | `bg-card`, `border-border`, `bg-primary` |
| `TimePicker` | atom | Baru | default, error, disabled | `h-11`, popover `w-56 p-3`, `rounded-xl` | `text-sm`, `tabular-nums` | `bg-card`, `border-border`, `bg-primary` |
| `LocationPreviewModal` | organism | Baru | — | `Modal size="md"`, peta `h-80` | `font-display text-lg`, `text-xs tabular-nums` | `bg-card`, `text-primary` |
| `Modal` | organism | Pakai ulang (+`xl`) | `sm \| md \| lg \| xl` | `xl`: `max-w-5xl` | `font-display text-lg` | `bg-card`, `border-border` |
| `FilePreviewModal` | organism | Pakai ulang | `size="xl"` untuk PDF | `h-[78vh] w-full` | `text-xs font-semibold` | `bg-surface/50`, `bg-white` |
| `ApprovalSettingsPage` | page | Baru | — | `grid-cols-1 md:grid-cols-2 gap-4` | `font-display text-base font-bold` | `bg-card`, `border-border`, `text-primary` |
| `MyShiftPage` | page | Baru | — | `p-5 sm:p-6`, `gap-4` | `font-display text-xl font-bold` | `border-primary/20`, `bg-surface` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| `DatePicker` / `TimePicker` | `border-border bg-white` | `border-primary/40` | `ring-2 ring-primary/15 border-primary` | Popover terbuka `z-[60]` | `bg-surface/60 cursor-not-allowed` | — | Placeholder redup `text-neutral/40` | `border-danger ring-danger/15` | Nilai terformat tampil |
| `ApprovalSettingsPage` | Daftar jabatan tercentang per modul | Item jabatan `bg-surface` | `ring-2 ring-primary/35` | Toggle pilih/hapus | Saat saving tombol disabled | `Skeleton` 4 kartu | Banner info jika Master Jabatan kosong + link ke Master Data | `AlertBanner variant="error"` | Toastify sukses + `AlertBanner` |
| `MyShiftPage` | Hero shift aktif + riwayat | Baris `bg-surface/40` | `ring-2` | — | — | `Skeleton` hero + tabel | `EmptyState` ramah ("Belum ada jadwal shift yang ditugaskan untuk Anda") | `AlertBanner variant="error"` | — |
| `LocationPreviewModal` | Peta terpusat di koordinat | Tombol `bg-surface` | `ring-2 ring-primary/35` | — | — | — | Pesan jika koordinat tidak tersedia | — | Marker pin tampil di titik |

## Motion & Micro-interaction
| Elemen | Pemicu | Properti | Durasi | Easing | Reduced motion |
|---|---|---|---|---|---|
| Popover `DatePicker` / `TimePicker` | Klik trigger | `opacity`, `transform` (`animate-dialog-enter`) | 150–200ms | `ease-out` | `animate: none` via `@media (prefers-reduced-motion: reduce)` |
| Kartu `ApprovalSettingsPage` & `MyShiftPage` | Mount halaman | `opacity`, `translateY` (`animate-card-enter`) | 250ms | `ease-out` | `animate: none` |
| Tombol koordinat lokasi | Hover / press | `color`, `transform` (`active:scale-95`) | 150ms | `ease-out` | Tanpa scale |

## Signature Detail
- **Indikator Jabatan Approver**: Pada `AttendanceLogPage`, `LeaveRequestPage`, dan `OvertimePage`, pegawai yang memiliki jabatan approver melihat badge halus `Approver Aktif` pada header/info agar jelas mengapa panel approval muncul bagi mereka.
- **Kartu Hari Kerja Shift Saya**: Strip 7 hari (`Min`–`Sab`) dengan kapsul hari aktif berwarna `bg-primary text-white` dan hari ini ditandai ring halus, langsung terbaca dalam 1 detik tanpa membaca tabel.

## Microcopy
| Kunci | Teks |
|---|---|
| Menu Sidebar: Pengaturan Approval | `Pengaturan Approval` |
| Menu Sidebar: Jadwal Shift Saya | `Jadwal Shift Saya` |
| Subjudul Pengaturan Approval | `Tentukan jabatan yang berhak melakukan persetujuan pada setiap modul absensi & pengajuan.` |
| Info Pegawai Biasa di Tab WFA/WFH | `Informasi Pengajuan WFA / WFH` / `Daftar Ajuan Terakhir Anda` |
| Empty State Jadwal Shift Saya | `Belum ada jadwal shift yang ditugaskan kepada Anda. Hubungi admin atau HR untuk penugasan shift.` |
| Judul Modal Preview Lokasi | `Pratinjau Lokasi` |

## Responsif
- **Mobile (`375px`)**:
  - `ApprovalSettingsPage`: 1 kolom kartu, tombol simpan full-width.
  - `MyShiftPage`: hero card tersusun vertikal, strip 7 hari `flex-wrap gap-1.5`.
  - `DatePicker` / `TimePicker`: popover menyesuaikan viewport (`max-w-[calc(100vw-2rem)]`).
  - `FilePreviewModal`: lebar `w-[95vw]` dengan `h-[72vh]`.
- **Tablet (`768px`)**: `ApprovalSettingsPage` 2 kolom (`md:grid-cols-2`), `FilePreviewModal` `max-w-3xl`–`max-w-5xl`.
- **Desktop (`1280px+`)**: `ApprovalSettingsPage` 2 kolom lapang, `FilePreviewModal` `max-w-5xl` dengan `h-[78vh]`.

## Aksesibilitas
- `DatePicker` & `TimePicker` menggunakan `<button type="button">` trigger dengan `aria-haspopup="dialog"`, `aria-expanded`, penutupan via `Escape` dan klik di luar (`mousedown`), serta navigasi grid yang jelas.
- Tombol preview lokasi memakai `<button type="button">` (bukan `<a>` dengan `target="_blank"`), sehingga pembaca layar mengenali aksi membuka dialog modal.
- Kontras warna teks `#13231B` di `#FFFFFF` / `#EDF4F0` dan `#FFFFFF` di `#155E3B` memenuhi WCAG AA (≥ 4.5:1).

## Uji Anti-Kaku
- [x] **Uji logo**: Tema hijau botani (`#155E3B`), sudut `rounded-xl`/`rounded-2xl`, tipografi `Plus Jakarta Sans` + `Inter` tetap khas UpaJiwa.
- [x] **Uji sipit**: Titik fokus tiap layar jelas (4 kartu modul di Pengaturan Approval, Hero Shift di Jadwal Shift Saya, Info Pengajuan di Pegawai).
- [x] Kontras ukuran nyata antara judul (`font-display`), label uppercase kecil, dan data `tabular-nums`.
- [x] Signature detail & motion bermakna terdefinisi.
- [x] Empty/loading/error state dirancang.

## Catatan untuk Architect & Software Engineer
- **Untuk Architect**:
  - Perlu 2 submenu baru di `PermissionSubMenuCode`: `407` (`MENU_SHIFT_SAYA` — Jadwal Shift Saya) dan `408` (`MENU_PENGATURAN_APPROVAL` — Pengaturan Approval) di bawah `MENU_ABSENSI = 400`, beserta seed/default role permissions agar role `pegawai`/`staff` otomatis memiliki `407` (READ) dan `admin` memiliki `407` & `408`.
  - Perlu model/endpoint `ApprovalRule` (menyimpan daftar `positionIds` per modul `wfa | leave | overtime | shift` per `ownerId` tenant).
  - Perlu mengekspos kemampuan approval efektif (`canApprove: { wfa, leave, overtime, shift }`) pada endpoint profil (`GET /users/me` atau `GET /attendance/approval-permissions/me`), serta menegakkan otorisasi di backend pada endpoint list & review (`WFA`, `Leave`, `Overtime`, dan `Shift`) serta isolasi ketat `GET /attendance/shift-assignments/me` (atau scoping `listShiftAssignments` agar non-admin hanya melihat miliknya sendiri).
- **Untuk Software Engineer**:
  - Ganti seluruh `<Input type="date">` dan `<Input type="time">` (26 kemunculan di 10 halaman) dengan atom `DatePicker` & `TimePicker`.
  - Ganti semua tautan koordinat lokasi (`target="_blank"`) menjadi tombol yang membuka `LocationPreviewModal`.
  - Perlebar `Modal` (`size="xl"` → `max-w-5xl`) dan gunakan di `FilePreviewModal`.
