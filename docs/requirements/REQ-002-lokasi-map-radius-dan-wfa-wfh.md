# REQ-002: Lokasi Kerja Map & Radius Geofence, Multi-Lokasi Pegawai, & WFA/WFH

| Field | Nilai |
|---|---|
| Status | diterima |
| Tiket induk | PM-002 |
| Prioritas | P1 |
| Jalur | Fitur standar (`PM → Designer → Architect → SE`; QC dilewati sesuai `project.md`) |
| Dibuat / Update | 2026-12-06 / 2026-12-06 |

## Latar Belakang & Tujuan
Saat ini lokasi kerja hanya berupa teks tanpa koordinat maupun radius, dan absensi belum memvalidasi posisi fisik pegawai. Perusahaan membutuhkan validasi geofence berbasis titik peta & radius untuk absensi WFO, dukungan multi-lokasi kerja per pegawai, serta mekanisme pengajuan & approval WFA/WFH dengan pemilihan lokasi di peta.

## Pengguna & Konteks
- **Admin HR / SuperAdmin:** Mengelola titik map + radius lokasi kerja, menetapkan 1 atau lebih lokasi kerja ke pegawai, serta menyetujui/menolak pengajuan WFA/WFH.
- **Pegawai:** Melakukan Clock In/Out (WFO sesuai radius atau WFA/WFH jika disetujui) dan mengajukan WFA/WFH beserta titik lokasinya.

## User Story
- US-1: Sebagai Admin HR, saya ingin menentukan titik koordinat di peta dan radius (meter) pada Master Lokasi Kerja agar area absen kantor terdefinisi akurat.
- US-2: Sebagai Admin HR, saya ingin menetapkan lebih dari 1 lokasi kerja ke satu pegawai agar pegawai mobile/lintas cabang bisa absen di lokasi yang diizinkan.
- US-3: Sebagai Pegawai, saya ingin sistem memvalidasi posisi GPS saya terhadap radius lokasi kerja saat Clock In dan Clock Out WFO.
- US-4: Sebagai Pegawai, saya ingin mengajukan WFA/WFH dengan memilih titik lokasi di peta terlebih dahulu, lalu melihat status persetujuannya sebelum bisa absen WFA/WFH.
- US-5: Sebagai Admin/Atasan, saya ingin memiliki wadah/halaman Approval WFA/WFH untuk meninjau lokasi yang diajukan pegawai dan menyetujui/menolaknya.

## Acceptance Criteria
| ID | Given | When | Then (terukur) | Prioritas |
|---|---|---|---|---|
| AC-1 | Admin membuka form Tambah/Edit Lokasi Kerja | Admin memilih titik pada peta (`react-leaflet`) dan mengisi radius (meter, default 100m, min 10m) | Data `latitude`, `longitude`, dan `radiusMeters` tersimpan dan tampil pada daftar lokasi | Must |
| AC-2 | Admin membuka form Tambah/Edit Pegawai | Admin memilih 1 atau lebih lokasi kerja | Pegawai menyimpan `locationIds` (>1 lokasi didukung) dan tetap kompatibel dengan `locationId` | Must |
| AC-3 | Pegawai melakukan Clock In atau Clock Out mode WFO | Browser mengirim koordinat GPS (`lat`, `lng`) | Backend menghitung jarak Haversine terhadap lokasi kerja pegawai (atau lokasi aktif tenant bila pegawai belum di-assign); ditolak (`403`) jika di luar radius, berhasil jika di dalam radius | Must |
| AC-4 | Pegawai ingin absen mode WFA/WFH | Belum ada pengajuan WFA/WFH berstatus `approved` untuk tanggal hari ini | Opsi Clock In WFA/WFH tidak diizinkan (diarahkan ke form Pengajuan WFA/WFH) | Must |
| AC-5 | Pegawai mengajukan WFA/WFH | Pegawai mengisi tanggal, jenis (`WFA`/`WFH`), memilih titik lokasi di peta (`latitude`, `longitude`, `locationName`), dan alasan | Pengajuan tersimpan dengan status `pending` dan muncul di daftar pengajuan pegawai maupun wadah Approval | Must |
| AC-6 | Admin/Atasan membuka wadah Approval WFA/WFH | Admin menyetujui (`approved`) atau menolak (`rejected`) pengajuan | Status pengajuan terupdate; jika `approved` untuk hari ini, pegawai dapat Clock In & Clock Out dengan mode WFA/WFH tanpa terblokir radius kantor | Must |

## Scope
- **Termasuk:** Map picker `react-leaflet` di Master Lokasi Kerja & Form Pengajuan WFA/WFH; multi-select lokasi kerja di Pegawai; validasi jarak Haversine di Clock In/Out; tabel & API pengajuan/approval WFA/WFH.
- **Tidak termasuk:** Live GPS tracking real-time sepanjang jam kerja; integrasi Google Maps berbayar.

## Kebutuhan Non-Fungsional
- Instalasi dependency peta: `leaflet` (`1.9.4`), `react-leaflet` (`5.0.0`), `@types/leaflet` (`1.9.23`) menggunakan tile OpenStreetMap.
- Validasi radius dilakukan di **backend** (tidak hanya di frontend) agar tidak dapat di-bypass.
