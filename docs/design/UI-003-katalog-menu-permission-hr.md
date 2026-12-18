# UI-003: Katalog Menu & Submenu Aplikasi HR (User Permission)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User Request (langsung) — `DES-003` |
| Tiket | DES-003 |
| Update | 2026-12-02 |

## Tujuan & Pengguna
Menyediakan peta menu dan submenu standar pada aplikasi HR (Human Resources Information System) yang selaras dengan skema penomoran blok `100`-an di `user.permission.model.ts`, agar pemilik produk/user dapat memfilter modul mana saja yang akan diaktifkan sebelum masuk ke enum dan database `user_permissions`.

## Arah Kreatif & Informasi
- Prinsip navigasi: **terstruktur berdasarkan siklus kerja HR** (Data Pegawai → Kehadiran → Kompensasi → Pengaturan), bukan daftar menu datar yang membingungkan.
- Konvensi kode:
  - **Parent Menu**: kelipatan `100` (`100`, `200`, `300`, ...), bertipe `menu`, aksi default `['READ']`.
  - **Submenu**: `parentCode + 1..99` (`101`, `102`, ...), bertipe `submenu`, aksi `CREATE | READ | UPDATE | DELETE` sesuai sifat fiturnya.

## Katalog Menu Standar Aplikasi HR (Untuk Difilter User)

### A. Blok Menu Inti (Sudah Ada Kerangka Kode `100`–`500`)

| Kode | Enum Key | Nama / Label UI | Tipe | Rekomendasi Aksi | Status di Kode Saat Ini |
|---|---|---|---|---|---|
| `100` | `MENU_PEGAWAI` | Kepegawaian | `menu` | `READ` | **Sudah ada** |
| `101` | `MENU_LIST_PEGAWAI` | Daftar Pegawai | `submenu` | `CREATE, READ, UPDATE, DELETE` | **Sudah ada** |
| `102` | `MENU_STRUKTUR_ORGANISASI` | Departemen, Divisi & Jabatan | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `103` | `MENU_KONTRAK_MUTASI` | Kontrak, Mutasi & Promosi | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `104` | `MENU_DOKUMEN_PEGAWAI` | Dokumen & Berkas Pegawai | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `105` | `MENU_ONBOARDING_OFFBOARDING` | Onboarding & Resign/Offboarding | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `200` | `MENU_USERS` | Manajemen User & Akses | `menu` | `READ` | **Sudah ada** |
| `201` | `MENU_LIST_USERS` | Daftar User | `submenu` | `CREATE, READ, UPDATE, DELETE` | **Sudah ada** |
| `202` | `MENU_ROLE_PERMISSION` | Role & Hak Akses | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan (endpoint `/api/roles` sudah ada) |
| `203` | `MENU_AUDIT_LOG` | Log Aktivitas Sistem | `submenu` | `READ` | Aktif (terfilter) |
| `204` | `MENU_ADMIN_QUOTA` | Manajemen Admin & Kapasitas User | `submenu` | `CREATE, READ, UPDATE, DELETE` | Aktif (kontrol Super Admin atas Admin & batas user pegawai) |
| `300` | `MENU_PAYROLL` | Payroll & Kompensasi | `menu` | `READ` | Enum ada, belum di catalog |
| `301` | `MENU_PROSES_PAYROLL` | Proses Penggajian (Run Payroll) | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `302` | `MENU_SLIP_GAJI` | Slip Gaji | `submenu` | `CREATE, READ, DELETE` | Usulan |
| `303` | `MENU_KOMPONEN_GAJI` | Komponen Gaji, Tunjangan & Potongan | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `304` | `MENU_PAJAK_BPJS` | Pajak (PPh 21) & BPJS | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `305` | `MENU_REIMBURSEMENT` | Reimbursement / Klaim & Pinjaman | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `306` | `MENU_THR_BONUS` | THR & Bonus | `submenu` | `CREATE, READ, UPDATE, DELETE` | Aktif (terfilter) |
| `307` | `MENU_APPROVAL_PAYROLL` | Approval Payroll | `submenu` | `READ, UPDATE` | Aktif (approval sebelum payroll terbit & disebarkan) |
| `400` | `MENU_ABSENSI` | Absensi, Shift & Cuti | `menu` | `READ` | Enum ada, belum di catalog |
| `401` | `MENU_LOG_ABSENSI` | Log Kehadiran / Presensi | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `402` | `MENU_SHIFT_JADWAL` | Shift & Jadwal Kerja | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `403` | `MENU_CUTI_IZIN` | Pengajuan & Persetujuan Cuti/Izin | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `404` | `MENU_LEMBUR` | Pengajuan & Persetujuan Lembur | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `405` | `MENU_KUOTA_CUTI` | Saldo / Kuota Cuti | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `406` | `MENU_KALENDER_LIBUR` | Hari Libur & Kalender Perusahaan | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |
| `500` | `MENU_SETTING` | Pengaturan | `menu` | `READ` | Enum ada, belum di catalog |
| `501` | `MENU_PROFIL_PERUSAHAAN` | Profil Perusahaan & Lokasi Cabang | `submenu` | `READ, UPDATE` | Usulan |
| `502` | `MENU_ATURAN_SISTEM` | Aturan Absensi & Payroll | `submenu` | `READ, UPDATE` | Usulan |
| `503` | `MENU_MASTER_DATA` | Master Data Umum (Bank, Pendidikan, dll.) | `submenu` | `CREATE, READ, UPDATE, DELETE` | Usulan |

### B. Blok Menu Lanjutan / Opsional (`600`–`900`)

| Kode | Enum Key | Nama / Label UI | Tipe | Rekomendasi Aksi | Catatan |
|---|---|---|---|---|---|
| `600` | `MENU_RECRUITMENT` | Rekrutmen | `menu` | `READ` | Opsional jika ada modul hiring |
| `601` | `MENU_LOWONGAN` | Lowongan Kerja | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `602` | `MENU_PELAMAR` | Data Pelamar (ATS) | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `603` | `MENU_INTERVIEW_OFFERING` | Jadwal Interview & Offering | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `700` | `MENU_PERFORMANCE` | Kinerja & Pelatihan | `menu` | `READ` | Opsional untuk appraisal/KPI |
| `701` | `MENU_KPI_OKR` | KPI / OKR | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `702` | `MENU_APPRAISAL` | Penilaian Kinerja Berkala | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `703` | `MENU_TRAINING` | Pelatihan & Sertifikasi | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `800` | `MENU_REPORT` | Laporan & Analitik | `menu` | `READ` | Opsional (umumnya `READ` saja) |
| `801` | `MENU_LAPORAN_PEGAWAI` | Laporan Kepegawaian & Turnover | `submenu` | `READ` | — |
| `802` | `MENU_LAPORAN_ABSENSI` | Laporan Absensi & Lembur | `submenu` | `READ` | — |
| `803` | `MENU_LAPORAN_PAYROLL` | Laporan Payroll & Pajak | `submenu` | `READ` | — |
| `900` | `MENU_ESS` | Portal Pegawai (ESS) | `menu` | `READ` | Opsional jika staf punya self-service |
| `901` | `MENU_ESS_PROFIL` | Profil Saya | `submenu` | `READ, UPDATE` | — |
| `902` | `MENU_ESS_ABSENSI` | Presensi & Riwayat Saya | `submenu` | `CREATE, READ` | — |
| `903` | `MENU_ESS_PENGAJUAN` | Pengajuan Cuti/Lembur/Klaim Saya | `submenu` | `CREATE, READ, UPDATE, DELETE` | — |
| `904` | `MENU_ESS_SLIP_GAJI` | Slip Gaji Saya | `submenu` | `READ` | — |

## Catatan Keputusan Filter User (2026-12-02)
- Blok aktif yang disetujui: `100`, `200` (ditambah `204 MENU_ADMIN_QUOTA`), `300` (ditambah `307 MENU_APPROVAL_PAYROLL`), `400`, `500`, `700`, `800`, `900`.
- Blok `600` (Rekrutmen) **dilewatkan terlebih dahulu**.
