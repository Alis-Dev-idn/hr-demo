# UI-016: Peta Lokasi Kerja (`react-leaflet`), Multi-Lokasi Pegawai, Geofence Absensi, & Pengajuan/Approval WFA/WFH

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | REQ-002 (AC-1..AC-6) |
| Tiket | DES-016 |
| Update | 2026-12-06 |

## Tujuan & Pengguna
Menyediakan antarmuka peta interaktif (`react-leaflet` + OpenStreetMap) yang konsisten di dua titik utama (Master Lokasi Kerja & Pengajuan WFA/WFH), mendukung pemilihan lebih dari 1 lokasi kerja pada form Pegawai, serta mempermudah pegawai memilih mode absen WFO vs WFA/WFH dan Admin meninjau pengajuan WFA/WFH di wadah Approval khusus.

## Arah Kreatif
- **Konsep visual:** Peta interaktif terintegrasi dalam card/modal berbingkai lembut (`rounded-2xl border-border overflow-hidden`) dengan lingkaran radius hijau primer (`#155E3B` / `fillOpacity: 0.14`) yang langsung menunjukkan area geofence secara visual.
- **Mood:** Presisi, spasial, mudah dipahami, responsif.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A. Reusable `MapLocationPicker` + Tab Terpadu di `AttendanceLogPage`** | 1 komponen `MapLocationPicker` dipakai ulang di `MasterDataPage` (Lokasi Kerja) dan modal Pengajuan WFA/WFH; `AttendanceLogPage` memiliki segmented `Tabs` (`Log Absensi` \| `Pengajuan & Approval WFA/WFH`). | Tidak perlu menu sidebar baru; pegawai langsung bisa ajukan WFA/WFH dari halaman Absensi; Admin langsung punya wadah Approval di tab yang sama. | Modal Lokasi Kerja perlu diperbesar (`size="lg"` saat tab `locations`). | **Dipilih** — memenuhi seluruh AC-1..AC-6 secara ringkas dan konsisten. |
| B. Halaman terpisah untuk Approval WFA/WFH | Route baru `/attendance/wfa`. | Terisolasi. | Menambah kompleksitas permission menu baru. | Ditolak — cukup tab di `401` (`AttendanceLogPage`). |

## Komponen Reusable Baru
### `MapLocationPicker` (`src/components/molecules/MapLocationPicker.tsx`)
- **Props:** `latitude: number | null`, `longitude: number | null`, `radiusMeters?: number`, `showRadius?: boolean`, `onChange: (lat: number, lng: number) => void`, `heightClass?: string` (default `h-64`).
- **Fitur:**
  - `MapContainer` (`react-leaflet`) dengan `TileLayer` OpenStreetMap, default center Jakarta (`-6.2088, 106.8456`) bila koordinat belum ada.
  - Klik di peta memindahkan marker (`Marker` + `Circle` radius dalam meter bila `showRadius`).
  - Tombol **"Gunakan Lokasi Saya"** (`LocateFixed` icon) memanggil `navigator.geolocation.getCurrentPosition` untuk memusatkan peta ke posisi saat ini.
  - Input angka `Latitude` & `Longitude` di bawah peta untuk penyesuaian manual presisi.

## Perubahan per Halaman
1. **Master Lokasi Kerja (`MasterDataPage.tsx`, tab `locations`)**:
   - Modal diperbesar ke `size="lg"` khusus saat `tab === 'locations'`.
   - Tambah `FormField` **Radius (meter)** (`Input type="number"`, min `10`, default `100`) dan `MapLocationPicker` (`showRadius={true}`).
   - Tabel menampilkan badge koordinat/radius (mis. `Radius 100 m` + pin terpasang).
2. **Data Pegawai (`EmployeesPage.tsx`)**:
   - Field Lokasi Kerja mendukung **multi-select** (memilih > 1 lokasi kerja menggunakan checkbox/chip list atau multi-select pill di dalam form, mengirim `locationIds: string[]`).
   - Tabel menampilkan semua badge nama lokasi kerja yang di-assign.
3. **Log Absensi & WFA/WFH (`AttendanceLogPage.tsx`)**:
   - **Segmented Tabs** di atas halaman:
     - Tab 1: **Log & Absen Hari Ini** (default).
     - Tab 2: **Pengajuan & Approval WFA/WFH** (menampilkan badge jumlah `pending` untuk Admin).
   - **Kartu Absen Hari Ini (Tab 1):**
     - Segmented mode selector: **WFO (Lokasi Kantor)** vs **WFA / WFH**.
     - Saat mode **WFO**: tombol **"Ambil Lokasi GPS & Clock In/Out"** otomatis mengambil GPS browser (`latitude`, `longitude`) dan mengirim ke backend untuk validasi jarak radius. Menampilkan status GPS (koordinat terdeteksi / error izin lokasi).
     - Saat mode **WFA / WFH**:
       - Jika sudah ada pengajuan WFA/WFH `approved` untuk hari ini: tampilkan ringkasan lokasi WFA/WFH yang disetujui + tombol **Clock In / Clock Out (WFA/WFH)**.
       - Jika belum ada pengajuan `approved` hari ini: tampilkan `AlertBanner` informatif + tombol **"Ajukan WFA/WFH Sekarang"** yang langsung membuka modal Pengajuan WFA/WFH.
   - **Wadah Pengajuan & Approval WFA/WFH (Tab 2):**
     - Tombol **"Ajukan WFA / WFH"** membuka modal berisi: Jenis (`WFA` / `WFH`), Tanggal (`date`), Nama Lokasi (mis. *Rumah / Coworking Space*), **`MapLocationPicker`** (wajib pilih titik pada peta), dan Alasan.
     - Tabel daftar pengajuan: Pegawai, Tanggal, Jenis (`WFA`/`WFH`), Lokasi (nama + link koordinat), Alasan, Status (`pending`/`approved`/`rejected`), dan **tombol Aksi Approval** (`Setujui` / `Tolak` untuk Admin dengan hak `UPDATE`, serta `Hapus` untuk pengajuan `pending` milik sendiri).

## Responsif & Aksesibilitas
- Peta `MapLocationPicker` memiliki tinggi tetap (`h-56 sm:h-64`) agar tidak meluber di layar mobile (`375px`).
- Seluruh tombol aksi (`Setujui`, `Tolak`, `Hapus`, `Gunakan Lokasi Saya`) memiliki `aria-label` dan kontras sesuai token.
