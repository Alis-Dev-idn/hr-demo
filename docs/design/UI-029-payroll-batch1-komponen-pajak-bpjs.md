# UI-029: Payroll & Kompensasi Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | Klarifikasi Terpadu User (`DES-031`) |
| Tiket | DES-031 |
| Update | 2026-12-11 |

## 1. Tujuan & Pengguna
- **Pengguna utama:** HR Admin / Finance Payroll Admin (desktop sebagai perangkat kerja utama, mobile untuk tinjauan cepat).
- **Tujuan:** Menyiapkan fondasi perhitungan gaji yang transparan dan akurat:
  1. Mengelola katalog **Komponen Gaji** (Tunjangan & Potongan) serta **Struktur Gaji per Pegawai** (`303`, `/payroll/components`).
  2. Mengonfigurasi tarif **BPJS** (Kesehatan, JHT, JP, JKK, JKM) & **Pajak PPh 21** (TER 2024+ / Progresif Pasal 17 + tabel PTKP) beserta simulasi hitung cepat (`304`, `/payroll/tax-bpjs`).

## 2. Arah Kreatif
- **Konsep visual:** *"Buku besar kompensasi yang tenang, presisi, dan dapat diaudit — angka finansial tampil tegas dengan `tabular-nums` dan pemisahan warna semantik antara pendapatan (+) dan potongan (-)."*
- **Mood:** Presisi, tenang, tepercaya, ringan, terstruktur.
- **Referensi:** Stripe Dashboard / Gusto Payroll — pemisahan jelas antara aturan global vs struktur per individu, disertai *live preview* take-home pay.

## 3. Konsep yang Dieksplorasi
| Konsep | Ide Inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A (Tabs Terfokus + Live Summary Card)** | `303` memakai 2 tab (`Komponen Gaji` \| `Struktur Gaji Pegawai`) dengan modal editor & *live preview* Gaji Bruto → Take-Home Pay; `304` memakai 2 tab (`BPJS` \| `PPh 21 & PTKP`) + panel **Simulasi Cepat** di sisi kanan/bawah. | Hierarki jelas, tidak penuh sesak di 1 layar, mudah diaudit per tanggung jawab. | Butuh 1 klik pindah tab saat pindah dari master komponen ke struktur pegawai. | **Dipilih** — konsisten dengan `Tabs` & `PageHeader` aplikasi. |
| **B (Single-Page Split Master-Detail)** | Semua komponen, daftar pegawai, dan form pajak tampil dalam 1 halaman panjang. | Tidak perlu pindah tab. | Terlalu padat di layar 1280px dan sulit dipakai di mobile 375px. | **Ditolak**. |

## 4. User Flow
```mermaid
flowchart TD
  A["Buka Sidebar -> Payroll & Kompensasi (300)"] --> B["303 Komponen & Struktur Gaji"]
  A --> C["304 Pengaturan Pajak & BPJS"]
  B --> B1["Tab Komponen Gaji: Tambah/Edit/Nonaktifkan Tunjangan & Potongan"]
  B --> B2["Tab Struktur Gaji Pegawai: Pilih Pegawai (AsyncSelect) -> Set Gaji Pokok, PTKP, BPJS, Komponen Tetap -> Lihat Live Preview -> Simpan"]
  C --> C1["Tab BPJS: Atur Tarif & Batas Upah -> Simpan"]
  C --> C2["Tab PPh 21: Pilih Metode (TER / Progresif), Cek PTKP -> Uji di Simulasi Cepat -> Simpan"]
```

## 5. Layout & Wireframe
### A. `/payroll/components` (`303`)
- **Header:** `PageHeader` ("Komponen & Struktur Gaji") + tombol aksi utama `primary` (`+ Tambah Komponen` di Tab 1, `+ Atur Gaji Pegawai` di Tab 2).
- **Tabs:** `Komponen Gaji` | `Struktur Gaji Pegawai`.
- **Tab 1 (Komponen Gaji):**
  - Filter bar: `SearchInput` + `<Select>` Tipe (`Semua`, `Tunjangan`, `Potongan`).
  - Tabel responsif (otomatis card di `< 768px`): Nama Komponen, Kode, Tipe (`Badge` `primary` Tunjangan / `danger` Potongan), Metode Hitung (`Nominal Tetap` / `% Gaji Pokok` / `Per Hari Hadir`), Kena PPh 21 (`Ya`/`Tidak`), Status (`Switch` aktif/nonaktif), Aksi (Edit, Hapus).
- **Tab 2 (Struktur Gaji Pegawai):**
  - Filter bar: `SearchInput` pegawai + `<Select>` Status PTKP.
  - Tabel responsif: Pegawai (Nama + NIP + Jabatan), Status PTKP (`Badge` `tertiary`), Gaji Pokok (`tabular-nums` Rp), Total Tunjangan (+), Total Potongan (-), Estimasi Bruto, Aksi (`Atur Gaji`).
  - **Modal Editor Struktur Gaji Pegawai:**
    - `AsyncSelect` Pegawai (on-demand + debounce + infinite scroll).
    - `Input` Gaji Pokok (Rp) + `<Select>` Status PTKP (`TK/0`..`K/3`) + `Checkbox` Ikut BPJS Kesehatan & BPJS Ketenagakerjaan.
    - Daftar checklist/baris Komponen Gaji aktif (bisa override nominal per pegawai).
    - **Signature Detail — Live Take-Home Pay Card:** Panel ringkas di bagian bawah modal menampilkan `Gaji Pokok + Tunjangan - Potongan = Estimasi Bruto` secara real-time saat angka diketik.

### B. `/payroll/tax-bpjs` (`304`)
- **Header:** `PageHeader` ("Pengaturan Pajak PPh 21 & BPJS") + tombol `Simpan Pengaturan`.
- **Tabs:** `Tarif BPJS` | `PPh 21 & PTKP`.
- **Layout 2 kolom (Desktop `lg:grid-cols-3`):**
  - Kiri (`lg:col-span-2`): Form konfigurasi BPJS (Kesehatan Karyawan `1%` / Perusahaan `4%` + Batas Upah `Rp 12.000.000`; JHT `2%`/`3.7%`; JP `1%`/`2%` + Batas Upah; JKK `0.24%`–`1.74%`; JKM `0.30%`) atau Form PPh 21 (Metode `TER 2024+` vs `Progresif Pasal 17`, tabel nilai PTKP `TK/0`–`K/3`).
  - Kanan (`lg:col-span-1`): **Card Simulasi Cepat** — input Gaji Bruto + pilih PTKP + toggle BPJS → tampilkan rincian real-time potongan BPJS Karyawan, iuran Perusahaan, estimasi PPh 21 bulanan, dan Gaji Bersih!

## 6. Komponen Atomic
| Komponen | Level | Sumber | Catatan |
|---|---|---|---|
| `PageHeader`, `Tabs`, `SearchInput`, `FormField`, `EmptyState`, `AlertBanner` | Molecule | Pakai ulang | Sudah tersedia di `src/components/molecules/` |
| `Card`, `Button`, `Input`, `Select`, `AsyncSelect`, `Badge`, `Switch`, `Checkbox`, `Skeleton` | Atom | Pakai ulang | Gunakan `onMenuOpen` / `AsyncSelect` (on-demand) |
| `Modal`, `ConfirmDialog` | Organism | Pakai ulang | Untuk editor Komponen Gaji & Struktur Gaji Pegawai |
| `Sidebar`, `Topbar` | Organism | Update | Tambah grup menu `300 Payroll & Kompensasi` + route `/payroll/components` & `/payroll/tax-bpjs` |

## 7. State & Interaksi (4+1 State)
- **Loading:** `Skeleton` tabel/kartu saat fetch awal.
- **Empty:** `EmptyState` dengan ikon `Wallet`/`Coins` + CTA "+ Tambah Komponen" / "Atur Gaji Pegawai".
- **Error:** `AlertBanner variant="error"` dengan tombol `Coba Lagi`.
- **Sukses:** `notify.success(...)` (Toastify Lottie) saat simpan/hapus.
- **Tanpa Hak:** Tombol Create/Update/Delete disembunyikan sesuai RBAC `303`/`304` (`hasPermission`).

## 8. Motion, Responsif & Aksesibilitas
- **Motion:** `animate-card-enter` pada panel & modal; transisi angka ringkasan halus (`transition-all duration-150`); `prefers-reduced-motion` dihormati oleh CSS global.
- **Responsif:**
  - `375px`: Tabel otomatis menjadi card berlabel (CSS global `index.css` + `useResponsiveTableLabels`); form 1 kolom; simulasi pindah ke bawah form.
  - `768px`: Grid 2 kolom untuk form; tabel horizontal scroll aman.
  - `1280px+`: Layout 2:1 pada `304`, modal `size="xl"` pada `303`.
- **Aksesibilitas:** Label eksplisit pada setiap `Input`/`Select`, format `Rp` dengan `tabular-nums`, status aktif menggunakan `Switch` + teks bukan warna saja, target sentuh minimal `44px` (`min-h-[44px]`).
