# UI-024: Kirim Password Email, Import Excel Pegawai & Absensi, serta Multi-Logo Perusahaan

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-025 (User langsung + Klarifikasi 2026-12-09) |
| Tiket | DES-025 |
| Update | 2026-12-09 |

## Tujuan & Pengguna
- **Pengguna utama**: Admin HR & SuperAdmin pada desktop kantor (1280px+) dan tablet/mobile (375px–768px) saat onboarding massal pegawai, transisi absensi dari Excel manual, serta pengelolaan identitas visual perusahaan.
- **Tujuan**:
  1. Mempercepat pembuatan akun user & pegawai dengan opsi kirim password acak ke email (fallback password default).
  2. Menyediakan alur Import Excel Pegawai & Absensi Harian yang aman lewat **Preview & Mapping** sebelum data ditulis ke database, serta melengkapi seluruh field profil kepegawaian.
  3. Memungkinkan perusahaan mengunggah beberapa logo/ikon (maks. 10MB/file) di Profil Perusahaan untuk kebutuhan export dokumen di masa depan.

## Arah Kreatif
- **Konsep visual**: *"Meja Transisi Presisi"* — antarmuka import dan manajemen aset yang tenang, terstruktur dua tahap (unggah → verifikasi visual → terapkan), dengan indikator status mapping yang tegas agar admin percaya diri sebelum menekan tombol simpan massal.
- **Mood**: presisi, tepercaya, terstruktur, ringan, manusiawi.
- **Referensi**: pola *2-step CSV/Excel importer* (Notion/Linear/Retool) + galeri aset brand (Figma/Vercel settings) yang diadaptasi ke token hijau zamrud (`#155E3B`), amber aksen (`#D97706`), dan permukaan lembut (`#EDF4F0`).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A: Modal 2-Tahap Terpandu + Galeri Kartu Logo** | Import Excel memakai `Modal` lebar (`xl`/`2xl`) dengan Stepper 2 tahap (*1. Pilih File & Opsi* → *2. Preview & Mapping*); Multi-Logo memakai grid kartu di bawah form Profil Perusahaan. | Konteks halaman utama (`EmployeesPage`/`AttendanceLogPage`) tetap terjaga, tidak perlu route baru, konsisten dengan pola modal existing. | Ruang tabel preview di modal harus responsif di mobile. | **Dipilih** — paling cepat dipelajari admin & konsisten dengan pola modal aplikasi. |
| **B: Halaman Wizard Terpisah (`/import/...`)** | Membuka halaman penuh khusus wizard import dan galeri logo di tab baru. | Ruang layar sangat luas untuk tabel. | Memutus konteks daftar pegawai/absensi, menambah route & item sidebar baru. | **Ditolak** — terlalu berat untuk aksi periodik admin. |

## User Flow

```mermaid
flowchart TD
  A[Admin klik Import Excel] --> B[Modal Tahap 1: Dropzone .xlsx + Opsi]
  B --> C{Upload & Parse ke Backend}
  C -- Error format/size --> B1[AlertBanner error + reset file]
  C -- Sukses --> D[Modal Tahap 2: Ringkasan KPI + Tabel Preview & Mapping]
  D --> E{Ada baris belum terpetakan / error?}
  E -- Ya (Absensi: Nama belum cocok) --> F[Admin pilih Pegawai via AsyncSelect]
  E -- Ya (Pegawai: Master baru) --> G[Tampil badge 'Auto-create Master']
  F --> H[Klik Terapkan Import]
  G --> H
  E -- Tidak --> H
  H --> I[Toast Lottie Sukses + Refresh Tabel Utama]
```

## Layout & Wireframe

### 1. Opsi Kirim Password Acak ke Email (`UserFormModal` & `EmployeesPage`)
- Di bagian **Keamanan / Password** (`UserFormModal`) dan bagian **Buat Akun User** (`EmployeesPage`):
  - **Checkbox** (`Checkbox` atom): `"Kirim password acak langsung ke email"` (dengan helper text kecil: *"Sistem membuat password acak dan mengirimkannya ke email pengguna. Jika pengiriman email gagal, password default di bawah akan dipakai."*).
  - Saat checkbox aktif:
    - Field **Email** menampilkan indikator wajib (`*`).
    - Label field password berubah menjadi **"Password Default (Fallback jika email gagal)"** dan tetap wajib diisi agar akun selalu dapat dibuat meski SMTP bermasalah.
  - Saat checkbox nonaktif: perilaku tetap seperti sekarang (field **Password** biasa + tombol Generate Acak lokal).

### 2. Form & Detail Pegawai Lengkap (`EmployeesPage` & `EmployeeDetailPage`)
- **Titik fokus**: Tab/Accordion atau Section terstruktur di dalam `UserFormModal`/`EmployeeModal` dan `EmployeeDetailPage` agar form tidak terasa penuh sesak:
  1. **Data Kepegawaian Inti** (NIK Karyawan, Nama Lengkap, Email, No. HP, Departemen, Jabatan, Lokasi Kerja, Atasan, Status Kepegawaian, Jam Fleksibel).
  2. **Riwayat Tanggal & Golongan** (Tgl Kontrak, Tgl Honor, Tgl Capeg, Tgl Pegawai, Tgl Bergabung, Pangkat & Golongan, Nomor Rekening, Status KW/TKW).
  3. **Data Pribadi & Pendidikan** (NIK KTP, Jenis Kelamin `<Select>`, Golongan Darah `<Select>`, Tempat Lahir, Tanggal Lahir `<DatePicker>`, Pendidikan Terakhir `<Select>`, Jurusan, Nama Ibu Kandung).
  4. **Alamat Lengkap (KTP/Domisili)** (Jalan, RT, RW, Kel/Desa, Kecamatan, Kode Pos).
- Pada `EmployeeDetailPage`: tampilkan dalam 2–3 `Card` terpisah dengan grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4` dan angka/kode memakai `tabular-nums`.

### 3. Modal Import Excel Pegawai & Absensi (`EmployeesPage` & `AttendanceLogPage`)
- **Titik fokus Tahap 1**: Dropzone unggah `.xlsx` (menggunakan `FileUploadField` / zona seret-lepas dengan border putus-putus `border-border` dan hover `border-primary`) + opsi kontekstual:
  - **Pegawai**: Checkbox `"Sekalian buat akun user untuk baris yang memiliki email"`, input `"Password Default Akun Baru"`, `<Select>` `"Role Default Akun Baru"`, Checkbox `"Auto-create Departemen / Jabatan / Wilayah yang belum terdaftar"` (default: `true`).
  - **Absensi**: Info format yang didukung (`ABSENSI KARYAWAN BTL.xlsx` matriks tanggal atau template baku), `<Select>` tahun (default tahun berjalan jika header tanggal hanya `DD/MM`), Checkbox `"Timpa data absensi jika tanggal sudah ada"` (default: `true`).
- **Titik fokus Tahap 2 (Preview & Mapping)**:
  - Baris ringkasan 3–4 mini KPI (`Total Baris`, `Siap Import`, `Perlu Mapping / Peringatan`, `Master Baru / Lewati`).
  - Tabel preview scrollable (`max-h-[50vh]`) dengan kolom status `Badge`:
    - Pegawai: `No`, `NIK KTP`, `Nama`, `Bagian (Badge baru jika auto-create)`, `Jabatan`, `Wilayah`, `Akun User`, `Status Baris`.
    - Absensi: `Nama di Excel`, `Pegawai Cocok` (`AsyncSelect` bila belum cocok / ingin ubah), `Jumlah Hari Terdeteksi`, `Ringkasan (Hadir/TL/S/I/C/TK)`, `Status`.

### 4. Multi-Logo Perusahaan (`CompanyProfilePage`)
- **Titik fokus**: Section baru `Card` **"Logo & Ikon Perusahaan"** di bawah form Profil Perusahaan:
  - Header section dengan tombol **"+ Unggah Logo"** (atau dropzone ringkas di atas grid, maks. 10MB/file, format PNG/JPG/JPEG/WebP/SVG).
  - Grid kartu (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`): tiap kartu menampilkan:
    - Thumbnail logo di kotak berpola checkerboard halus (`bg-surface`) agar logo transparan/putih tetap terlihat.
    - Badge `"Logo Utama"` (`tertiary`/`primary`) jika `isPrimary === true`.
    - Input/label nama logo (mis. `"Logo Utama"`, `"Logo Kop Surat"`, `"Ikon Stempel"`), ukuran file (`tabular-nums`), dan 3 aksi ikon/tombol: **Preview** (`FilePreviewModal`), **Jadikan Utama**, **Hapus** (`ConfirmDialog`).

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Modal` | organism | Pakai ulang | `lg` / `xl` | `p-5 sm:p-6` | `font-display font-bold` | `bg-card border-border` |
| `ExcelImportModal` | organism | Baru (modular reusable) | `employee` / `attendance` | `max-w-4xl w-full` | `text-sm` / `text-xs` | `bg-card`, `bg-surface` |
| `CompanyLogoGallery` | organism | Baru | grid card | `p-4 gap-4 rounded-xl` | `text-sm font-semibold` | `bg-card border-border` |
| `AsyncSelect` / `Select` | atom | Pakai ulang | default | `min-h-[42px]` | `text-sm` | `border-border focus:border-primary` |
| `Checkbox` / `Badge` | atom | Pakai ulang | `success` / `warning` / `danger` / `neutral` | `rounded-full px-2.5 py-0.5` | `text-xs font-medium` | `tertiary` / `secondary` / `danger` |
| `FilePreviewModal` / `ConfirmDialog` | organism | Pakai ulang | default | `rounded-2xl` | `text-sm` | `bg-card` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| Dropzone Excel / Logo | Border dashed `border-border` | `border-primary bg-surface/60` | `ring-2 ring-primary/30` | `scale-[0.99]` | `opacity-50 cursor-not-allowed` | Spinner + label `"Memproses..."` | Ilustrasi ikon + ajakan pilih file | `AlertBanner` merah + border `danger` | Badge hijau + ringkasan |
| Kartu Logo | `border-border shadow-xs` | `border-primary/50 shadow-sm` | `focus-within:ring-2` | — | Aksi terkunci saat upload | Skeleton card (`h-44 rounded-xl`) | `EmptyState` *"Belum ada logo — unggah logo pertama untuk export dokumen"* | Banner error ukuran >10MB / format | Toast Lottie sukses + kartu muncul |
| Tombol Terapkan Import | `bg-primary text-white` | `bg-primary-hover` | `focus-visible:ring-2` | `active:scale-95` | `disabled` jika 0 baris valid | Spinner + `"Menyimpan..."` | — | `AlertBanner` ringkasan baris gagal | Toast Lottie + tutup modal |

## Motion & Micro-interaction
- Transisi antar tahap modal (Tahap 1 → Tahap 2): `animate-card-enter` (`250ms ease-out`, `translateY(8px)` → `0`).
- Kartu logo baru muncul dengan `animate-card-enter`.
- Tombol aksi memakai `active:scale-95 transition-transform duration-150`.
- `prefers-reduced-motion`: dibungkus `motion-safe:` atau aturan global `src/index.css` yang menonaktifkan animasi saat reduced motion aktif.

## Signature Detail
- **Checkerboard Transparansi Logo**: Kotak pratinjau logo menggunakan pola kotak halus CSS (`bg-surface` + gradasi netral) sehingga logo PNG/SVG berwarna putih atau transparan langsung terlihat jelas sebelum dipakai di dokumen export.
- **Inline Mapping Badge pada Preview Excel**: Kolom yang memicu pembuatan Master Data otomatis diberi badge amber halus `"Baru (Auto)"` agar admin sadar persis entitas master apa yang akan ikut dibuat.

## Microcopy
| Kunci | Teks |
|---|---|
| `sendRandomPasswordEmail` | `"Kirim password acak langsung ke email"` |
| `defaultPasswordFallback` | `"Password Default (Fallback jika email gagal)"` |
| `importExcelBtn` | `"Import Excel"` |
| `importPreviewTitle` | `"Pratinjau & Pemetaan Data Import"` |
| `importApplyBtn` | `"Terapkan & Simpan Data"` |
| `companyLogosTitle` | `"Logo & Ikon Perusahaan"` |
| `companyLogosEmpty` | `"Belum ada logo perusahaan — unggah logo (maks. 10 MB) untuk keperluan export dokumen."` |

## Responsif
- **Mobile (375px)**: Modal full-width (`mx-2`), grid form & kartu logo 1 kolom (`grid-cols-1`), tabel preview otomatis menjadi card berlabel via global responsive table CSS, tombol aksi modal tersusun vertikal (`flex-col-reverse sm:flex-row`).
- **Tablet (768px)**: Form & kartu logo 2 kolom (`sm:grid-cols-2`), KPI preview 2x2.
- **Desktop (1280px+)**: Kartu logo 3 kolom (`lg:grid-cols-3`), form detail pegawai 3 kolom, modal preview lebar (`max-w-4xl`) dengan tabel penuh.

## Aksesibilitas
- Kontras teks ≥ 4.5:1 (`#13231B` di atas `#FFFFFF` / `#EDF4F0`), target sentuh minimal `44px` (`min-h-[44px]`), semua input terhubung dengan `<label htmlFor>`, tombol ikon punya `aria-label`, `focus-visible` ring aktif.

## Catatan untuk Software Engineer
- Gunakan komponen existing (`Modal`, `AsyncSelect`, `Select`, `DatePicker`, `Checkbox`, `Badge`, `FilePreviewModal`, `ConfirmDialog`, `EmptyState`, `AlertBanner`) — tidak perlu membuat atom baru kecuali `ExcelImportModal` dan `CompanyLogoGallery` di level `organisms` atau `features/`.
- Semua `<Select>` untuk opsi tetap (Jenis Kelamin, Golongan Darah, Pendidikan Terakhir, Status Kepegawaian, Tahun) wajib memakai komponen `<Select>` (sesuai konvensi `project.md`).
