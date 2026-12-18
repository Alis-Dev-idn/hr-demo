# UI-026: Export Excel Akun Pegawai Baru (Freeze Header, Warna, & Logo Perusahaan)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-028 |
| Tiket | DES-028 |
| Update | 2026-12-09 |

## Tujuan & Pengguna
Admin HR yang baru saja mengimpor data pegawai sekaligus membuat akun user baru membutuhkan file Excel (`.xlsx`) berisi daftar kredensial akun yang rapi, resmi beridentitas perusahaan, mudah dibaca saat discroll, dan langsung siap dibagikan/dicetak.

## Arah Kreatif
- **Konsep visual**: Dokumen spreadsheet korporat hijau-emerald yang tegas dan resmi — kop perusahaan berlogo di bagian atas, diikuti tabel data berstruktur dengan header kontras tinggi yang tetap menempel (*freeze*) saat menggulir daftar panjang.
- **Mood**: Rapi, resmi, kontras tinggi, siap cetak.
- **Referensi**: Token warna aplikasi (`#155E3B` Primary, `#ECFDF5` Emerald Tint, `#13231B` Neutral Dark).

## Struktur Layout Sheet (`Akun Pegawai Baru`)

```text
+--------+------------------------------------------------------------------+
|        | [B1:G1] NAMA PERUSAHAAN (14pt Bold, #13231B)                     |
| LOGO   | [B2:G2] DAFTAR AKUN PENGGUNA PEGAWAI BARU (11pt Bold, #155E3B)   |
| A1:A3  | [B3:G3] Diekspor: 09 Des 2026, 14:05 WIB · Total: 42 akun (9.5pt)|
+--------+------------------------------------------------------------------+
| (Baris 4: spacer tinggi 8pt)                                              |
+--------+------------+----------------+-----------+----------+------+------+
| No     | NIP        | Nama Lengkap   | Username  | Password | Email| Role |  <- Baris 5: #155E3B fill, teks #FFFFFF, FREEZE PANE (A6)
+--------+------------+----------------+-----------+----------+------+------+
|   1    | 2026001    | Budi Santoso   | budi.s    | Pegawai..| ...  | User |  <- Kolom No: #ECFDF5 fill, teks #155E3B bold
|   2    | 2026002    | Siti Aminah    | siti.a    | Pegawai..| ...  | User |  <- Baris genap/ganjil zebra (#FFFFFF / #F8FAFC)
+--------+------------+----------------+-----------+----------+------+------+
```

### Spesifikasi Detail Excel
1. **Kop & Logo Perusahaan (Baris 1–3)**:
   - **Logo**: Diambil dari `company_profiles.logos` yang bertanda `isPrimary: true` (jika tidak ada yang `isPrimary`, ambil item pertama; jika kosong atau file SVG tidak didukung raster, gunakan fallback logo default aplikasi). Ditempatkan pada sel `A1:A3` (di-merge) dengan tinggi proporsional ~48px agar pas di dalam tinggi total 3 baris kop (`20pt` × 3 = `60pt`).
   - **Teks Kop**:
     - `B1:G1`: `companyName` (fallback `'UpaJiwa HR'`), 14pt Bold `#13231B`, rata kiri, vertical center.
     - `B2:G2`: `'DAFTAR AKUN PENGGUNA PEGAWAI BARU'`, 11pt Bold `#155E3B`, rata kiri, vertical center.
     - `B3:G3`: `'Diekspor pada: <DD MMM YYYY HH:mm> · Total Akun: <N>'`, 9.5pt Regular `#475569`, rata kiri, vertical center.
   - **Garis Bawah Kop**: Border bawah `medium` berwarna `#155E3B` pada `A3:G3`.
2. **Freeze Header**:
   - `freeze_panes = "A6"` → Baris 1 sampai 5 (Kop + Logo + Header Tabel) terkunci saat di-scroll vertikal.
3. **Header Tabel (Baris 5)**:
   - Tinggi baris `26pt`.
   - Latar: Solid `#155E3B`, Teks: `#FFFFFF` 10.5pt Bold, rata tengah untuk `No`, `NIP`, `Role`, dan rata kiri untuk `Nama Lengkap`, `Username`, `Password`, `Email`.
   - Border tipis `#0F472C` di semua sisi.
4. **Kolom Nomor & Baris Data (Baris 6+)**:
   - Tinggi baris `21pt`, vertical center, border tipis `#D1D5DB` di semua sisi.
   - **Kolom `No` (`A`)**: Fill `#ECFDF5`, teks `#155E3B` Bold, rata tengah, format angka `0`.
   - **Zebra Striping (`B..G`)**: Baris ganjil data `#FFFFFF`, baris genap data `#F8FAFC`.
   - **Format Teks**: `NIP` dan `Password` memakai format teks (`@`) agar nol di depan tidak hilang.
   - **Lebar Kolom (Auto-fit dengan batas aman)**:
     - `No`: min `7`
     - `NIP`: min `16`, max `24`
     - `Nama Lengkap`: min `24`, max `38`
     - `Username`: min `18`, max `28`
     - `Password`: min `16`, max `24`
     - `Email`: min `24`, max `38`
     - `Role`: min `16`, max `24`
5. **Page Setup**: Landscape, `fitToWidth = 1`, `fitToHeight = 0`.

## State & Interaksi UI (`EmployeeExcelImportModal.tsx`)
| Elemen | Default | Loading | Error | Sukses |
|---|---|---|---|---|
| Tombol `Download Excel (.xlsx)` | Ikon `Download` + teks `Download Excel (.xlsx)` | `isLoading` spinner, disabled agar tidak double-click | Toast / AlertBanner error | File `akun-pegawai-import-YYYY-MM-DD.xlsx` terunduh otomatis |

## Catatan untuk Software Engineer
- Generate Excel dijalankan oleh **`hr-worker`** (Python `openpyxl` + `Pillow`) melalui job Redis atau fallback in-process jika Redis tidak aktif, dan dilayani lewat endpoint baru di **`hr-backend`** (mengikuti arsitektur `STORAGE_MODE=standalone|kube`).
- Logo perusahaan di `hr-backend/uploads/company-logos/...` atau S3 dibaca oleh `hr-worker` berdasarkan `ownerId` perusahaan. Siapkan fallback ke logo default aplikasi jika perusahaan belum memiliki logo.
