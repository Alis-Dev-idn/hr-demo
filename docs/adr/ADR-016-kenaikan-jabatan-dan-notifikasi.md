# ADR-016: Arsitektur Menu Kenaikan Jabatan (Otomatis/Manual + Kode Warna) & Sistem Notifikasi

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | [DES-030](../tickets/desain/DES-030-kenaikan-jabatan-dan-notifikasi.md) / [ARC-021](../tickets/architect/ARC-021-arsitektur-kenaikan-jabatan-dan-notifikasi.md) |
| Tanggal | 2026-12-10 |

## Konteks
Perlu menambahkan fitur pengingat kenaikan jabatan pada grup Kepegawaian (`100`) yang:
- Mendukung mode **Manual (default)** dan **Otomatis berdasarkan rentang waktu** (bulan dari tanggal mulai menjabat/masuk, dapat di-override per pegawai).
- Menampilkan kode warna: **Hijau** (masih lama, `> yellowThresholdDays`), **Kuning** (mendekati, `1..yellowThresholdDays`), **Merah** (sudah melebihi / jatuh tempo, `<= 0` hari).
- **Tidak otomatis mengganti jabatan**: perubahan jabatan hanya terjadi saat Admin menekan **Terapkan Kenaikan** (atau dapat ditutup dengan **Tandai Selesai**).
- Memberikan pengingat & notifikasi in-app kepada **Admin**, **Jabatan yang Ditunjuk**, dan **Pegawai bersangkutan** di halaman Kenaikan Jabatan, Dashboard, Profil Saya, dan Menu Notifikasi baru.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **Opsi A: Koleksi terpisah `EmployeePromotion` + `Notification` + sinkronisasi idempoten on-demand/event** | Skema bersih, mendukung riwayat & multi-jadwal, tidak butuh cron/worker terpisah untuk in-app notification, mudah diuji | Perlu helper sinkronisasi notifikasi yang ringan | Rendah — deduplikasi `lastNotifiedSignal` mencegah duplikat |
| **Opsi B: Simpan field kenaikan langsung di dokumen `Employee` + cron job eksternal** | Tidak perlu koleksi baru | Tidak menyimpan riwayat/multi-jadwal kenaikan dengan rapi, bergantung pada proses cron eksternal | Sedang |

## Keputusan
Memilih **Opsi A**:
1. Koleksi `employee_promotions` (`EmployeePromotionModel`) dan `notifications` (`NotificationModel`), serta ekstensi `SystemRuleModel` (`promotionYellowThresholdDays` default `30`, `promotionDesignatedPositionIds`).
2. Submenu permission baru `MENU_KENAIKAN_JABATAN = 107` pada `PermissionSubMenuCode` (`hr-backend` & `hr-frontend`).
3. Sinkronisasi notifikasi dijalankan secara idempoten saat jadwal dibuat/diubah dan saat `GET /api/notifications` atau `GET /api/promotions/reminders` diakses, dengan deduplikasi `lastNotifiedSignal` (`yellow` / `red`).

## Desain
### Model Data
- **`EmployeePromotion`**: `ownerId`, `employeeId`, `fromPositionId`, `toPositionId`, `mode ('manual'|'auto')`, `intervalMonths`, `baseDate`, `targetDate`, `status ('active'|'applied'|'dismissed')`, `notes`, `appliedAt`, `appliedBy`, `dismissedAt`, `dismissedBy`, `lastNotifiedSignal ('yellow'|'red'|null)`.
- **`Notification`**: `ownerId`, `recipientUserId`, `type`, `severity ('info'|'green'|'yellow'|'red')`, `title`, `message`, `link`, `referenceId`, `isRead`, `readAt`.
- **`SystemRule` (ekstensi)**: `promotionYellowThresholdDays (default: 30)`, `promotionDesignatedPositionIds (ObjectId[])`.

### Kontrak API Utama
- `GET /api/promotions` — daftar jadwal + ringkasan sinyal `{ red, yellow, green, totalActive }`
- `GET /api/promotions/reminders` — pengingat mendesak untuk Dashboard
- `GET /api/promotions/my` — jadwal aktif milik user login (Profil Saya)
- `GET /api/promotions/settings` & `PUT /api/promotions/settings` — konfigurasi ambang kuning & jabatan ditunjuk
- `POST /api/promotions`, `PATCH /api/promotions/:id`, `DELETE /api/promotions/:id`
- `POST /api/promotions/:id/apply` — terapkan kenaikan ke `Employee.positionId` & catat `EmployeeContract` (`actionType: 'promotion'`)
- `POST /api/promotions/:id/dismiss` — tutup pengingat tanpa mengubah jabatan
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `POST /api/notifications/read-all`

## Konsekuensi
- **Positif:** Pemisahan yang jelas antara pengingat dan eksekusi perubahan jabatan; notifikasi real-time saat user membuka aplikasi tanpa ketergantungan worker tambahan.
- **Negatif / utang teknis:** Penambahan 2 koleksi MongoDB dan 1 submenu permission (`107`).
- **Dampak migrasi:** Field baru pada `SystemRule` memiliki default (`30` dan `[]`), aman untuk data lama.

## Catatan untuk Security & QC
- **Titik sensitif:** Otorisasi endpoint `/api/promotions/*` harus memvalidasi `ownerId` (isolasi tenant SaaS), permission `107`, atau status jabatan ditunjuk / pemilik data (`employee.idUser === auth.idUser`) untuk mencegah IDOR.
