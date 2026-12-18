# UI-014: Dashboard Summary Terpadu

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung ([DES-014](../tickets/desain/DES-014-ui-dashboard-summary.md)) |
| Tiket | [DES-014](../tickets/desain/DES-014-ui-dashboard-summary.md) |
| Update | 2026-12-06 |

## Tujuan & Pengguna
Menggantikan `EmptyWorkspaceCard` pada `DashboardPage` (`/dashboard`) dengan **Dashboard Summary** real-time yang merangkum seluruh modul aktif (`Users & Kuota SaaS`, `Kepegawaian 100`, `Absensi & Cuti 400`, `Pengaturan 500`, `Laporan 802`) sesuai hak akses & tenant pengguna.

## Arah Kreatif & Layout
- **Konsep visual**: *Pusat kendali HR harian — angka kunci langsung terbaca di baris KPI atas, diikuti dua panel fokus (Aktivitas Hari Ini & Struktur Organisasi) serta aksi cepat.*
- **Hierarki**:
  1. `WelcomeCard` + `QuotaMeter` (jika `Admin` pada mode `saas`).
  2. **4 Kartu KPI Utama** (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`): Total User Aktif, Pegawai Aktif, Kehadiran Hari Ini, Menunggu Persetujuan (`Cuti + Lembur`).
  3. **2 Panel Detail** (`grid-cols-1 lg:grid-cols-2`):
     - **Aktivitas Absensi Hari Ini**: status Clock-In/Out pribadi, rekap hadir/telat hari ini, & hari libur terdekat.
     - **Ringkasan Organisasi & Akses Cepat**: jumlah Departemen, Jabatan, Lokasi, Shift Aktif, Onboarding berjalan, serta tautan cepat ke modul yang diizinkan.
- **State**: `Skeleton` saat memuat, `AlertBanner` + `Coba lagi` jika gagal, `tabular-nums` pada seluruh angka.
