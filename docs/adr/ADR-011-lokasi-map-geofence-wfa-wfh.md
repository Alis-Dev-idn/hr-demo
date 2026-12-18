# ADR-011: Arsitektur Map Lokasi Kerja, Geofence Haversine, Multi-Lokasi Pegawai, & WFA/WFH

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | REQ-002 / ARC-014 |
| Tanggal | 2026-12-06 |

## Konteks
Dibutuhkan validasi posisi GPS terhadap titik & radius lokasi kerja saat Clock In/Out, dukungan lebih dari 1 lokasi kerja per pegawai, dan alur pengajuan + approval WFA/WFH dengan pemilihan lokasi di peta (`react-leaflet` + `leaflet` + OpenStreetMap).

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A. Haversine di Service + `WfaRequestModel` di bawah modul `attendance` (`401`) + `locationIds[]` di `EmployeeModel`** | Tidak butuh index GeoJSON khusus; backward-compatible dengan `EmployeeModel.locationId`; memakai permission `401` yang sudah ada tanpa migrasi permission baru. | Query masih mengiterasi lokasi aktif tenant (jumlah lokasi per tenant kecil, <100). | Rendah. |
| B. MongoDB `$geoNear` + menu permission baru `407` | Skala ribuan lokasi lebih cepat. | Butuh migrasi index `2dsphere` dan penambahan kode permission baru ke seluruh role eksisting. | Over-engineering untuk skala HR tenant. |

## Keputusan
Memilih **Opsi A**:
1. **`MasterLocationModel`**: tambah `latitude?: number | null`, `longitude?: number | null`, `radiusMeters: number` (default `100`).
2. **`EmployeeModel`**: tambah `locationIds: Types.ObjectId[]` (sinkron dengan `locationId = locationIds[0] ?? null` untuk kompatibilitas mundur).
3. **`AttendanceLogModel`**: tambah `workMode: 'wfo' | 'wfa' | 'wfh'` (default `'wfo'`), `clockInLat?`, `clockInLng?`, `clockOutLat?`, `clockOutLng?`, `wfaRequestId?`.
4. **`WfaRequestModel`**: koleksi `wfa_requests` menyimpan `ownerId`, `idUser`, `date`, `type` (`'wfa' | 'wfh'`), `locationName`, `latitude`, `longitude`, `reason`, `status` (`'pending' | 'approved' | 'rejected'`), `reviewedBy?`, `reviewedAt?`, `reviewNotes?`.
5. **Validasi Geofence (`clockIn` & `clockOut`)**:
   - Mode `wfa`/`wfh` wajib memiliki `WfaRequestModel` berstatus `approved` pada tanggal hari ini.
   - Mode `wfo`: cek jarak `haversineDistanceMeters` terhadap `MasterLocation` aktif milik pegawai (`locationIds`) yang punya koordinat, atau seluruh lokasi aktif tenant berkoordinat jika pegawai belum di-assign. Jika tidak ada lokasi tenant yang memiliki koordinat, absen tetap diizinkan (graceful transition).

## Konsekuensi
- Positif: Validasi radius aman di server, multi-lokasi pegawai langsung didukung, dan fitur WFA/WFH terintegrasi mulus dengan izin `401`.
- Negatif: Pegawai wajib mengizinkan akses GPS browser saat WFO jika lokasi kantor sudah memiliki koordinat peta.

## Catatan untuk Security & QC
- Validasi jarak wajib di backend; jangan percaya klaim jarak dari client.
- Approval WFA/WFH (`PATCH /api/attendance/wfa/:id/review`) wajib diproteksi `401:UPDATE` dan tenant isolation (`ownerId`).
