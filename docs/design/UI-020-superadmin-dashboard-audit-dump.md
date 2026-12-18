# UI-020: Pemisahan Menu & Dashboard SuperAdmin vs Admin, Log Aksi Admin, & Dump Data User

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User prompt langsung (multi-peran `[Desainer, Software Engineer]`, level `penuh`) |
| Tiket | [DES-020](../tickets/desain/DES-020-superadmin-dashboard-audit-dump.md) |
| Update | 2026-12-08 |

## Tujuan & Pengguna
1. **SuperAdmin (mode SaaS)**: Operator platform SaaS yang hanya mengelola akun Admin, role/permission, memantau batas kuota (`userQuota` & `employeeQuota`) tiap Admin, meninjau log aksi mutasi (`CREATE`/`UPDATE`/`DELETE`) Admin, serta melakukan backup/dump data per Admin dalam format `.zip` — **tanpa** melihat menu atau data sensitif operasional HR (pegawai, absensi, cuti, lembur, laporan).
2. **Admin (mode Standalone)**: Administrator tunggal yang memiliki akses penuh karena tidak ada SuperAdmin. Memiliki **2 menu Dashboard terpisah** di sidebar:
   - **Dashboard HR** (`/dashboard`): Ringkasan operasional HR (pegawai, absensi hari ini, tren, approval, hari libur).
   - **Dashboard Monitoring User** (`/dashboard/monitoring`): Ringkasan jumlah user, distribusi role, serta kapasitas/kuota user & pegawai.
   Serta akses ke **Log Aksi User/Admin** (`/audit-logs`) dan **Backup / Dump Data** (`/data-dump`).

## Arah Kreatif
- **Konsep visual**: *Console tata kelola SaaS yang tenang, presisi, dan terstruktur* — memisahkan kontrol platform (emerald `#155E3B` + surface `#EDF4F0`) dari data sensitif operasional, dengan indikator kuota dan aksi mutasi yang langsung terbaca dalam satu sapuan mata.
- **Mood**: Tegas, bersih, audit-ready, terpercaya, hemat kognisi.
- **Referensi**: Vercel / Linear Admin Console & Stripe Tenant Quota Monitor (diambil pola: KPI header kontras tinggi + progress meter semantik + timeline/tabel log dengan badge aksi berwarna dan diff drawer/expandable).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A — Console Terfokus (KPI + Tabel Kuota & Drawer Diff) | Dashboard SuperAdmin menampilkan 4 KPI agregat + tabel monitoring kuota per Admin dengan progress bar; Log Aksi pakai tabel + expandable diff ("dari → menjadi"); Dump Data pakai selector Admin + preview jumlah record per koleksi + unduh `.zip`. | Ringkas, mudah dipindai, komponen existing (`Card`, `Badge`, `Pagination`, `QuotaMeter`) langsung terpakai, responsif di mobile. | Perlu interaksi klik/expand untuk melihat diff panjang di Log Aksi. | **Dipilih** — paling efisien untuk operator SaaS dan konsisten dengan sistem desain UpaJiwa. |
| B — Bento Grid + Split Diff Modal | Semua kartu kuota ditampilkan sebagai grid kartu besar dan diff selalu membuka modal penuh. | Visual menarik untuk jumlah tenant sedikit. | Sulit dipindai saat Admin > 10 akun; terlalu banyak klik untuk inspeksi log beruntun. | Ditolak — kurang skalabel untuk monitoring banyak user/log. |

## User Flow
```mermaid
flowchart TD
  L[Login] --> M{Mode Sistem & Role}
  M -- SaaS + SuperAdmin --> SA_NAV[Sidebar: Dashboard, Manajemen User & Role, Log Aksi Admin, Dump Data User]
  SA_NAV --> SA_DASH[/dashboard -> SuperAdmin Monitoring/]
  SA_NAV --> SA_LOG[/audit-logs -> Log Aksi CREATE/UPDATE/DELETE/]
  SA_NAV --> SA_DUMP[/data-dump -> Pilih Admin -> Preview -> Unduh ZIP/]
  M -- Standalone + Admin --> ST_NAV[Sidebar: Dashboard HR, Dashboard Monitoring User, + Menu HR + User/Log/Dump]
  ST_NAV --> HR_DASH[/dashboard -> Dashboard HR/]
  ST_NAV --> MON_DASH[/dashboard/monitoring -> Monitoring User & Kuota/]
  M -- SaaS + Admin/Staff --> AD_NAV[Sidebar: Dashboard HR + Menu sesuai Permission]
```

## Layout & Wireframe

### 1. Sidebar Navigasi
- **Mode SaaS — SuperAdmin** (`isActualSuperAdmin(user) && !isStandaloneMode(user)`):
  - `Dashboard` (`/dashboard`)
  - Grup `Manajemen User`:
    - `Daftar User` (`/users`)
    - `Role & Permission` (`/roles`)
    - `Log Aksi Admin` (`/audit-logs`)
    - `Backup / Dump Data` (`/data-dump`)
  - Grup `Kepegawaian`, `Absensi`, `Pengaturan`, `Laporan` **disembunyikan** sepenuhnya.
- **Mode Standalone — Admin** (`isStandaloneMode(user)` & role `Admin`):
  - `Dashboard HR` (`/dashboard`)
  - `Dashboard Monitoring User` (`/dashboard/monitoring`)
  - Grup `Manajemen User`: `Daftar User`, `Role & Permission`, `Log Aksi User` (`/audit-logs`), `Backup / Dump Data` (`/data-dump`)
  - Grup HR lainnya (`Kepegawaian`, `Absensi`, `Pengaturan`, `Laporan`) tetap tampil sesuai izin.

### 2. Dashboard Monitoring User & Kuota (`/dashboard` untuk SuperAdmin SaaS, `/dashboard/monitoring` untuk Admin Standalone)
- **Titik fokus**: Baris KPI atas (4 kartu dengan angka `text-3xl font-bold tabular-nums`):
  1. Total Admin / Akun Utama (aktif vs nonaktif)
  2. Total Sub-User Terdaftar (aktif vs nonaktif)
  3. Akun Mendekati/Melebihi Limit (`>= 80%` atau exceeded)
  4. Total Role Aktif
- **Tabel Monitoring Limit per Admin** (di bawah KPI):
  - Kolom: Admin (Avatar/Initial + Username + Email), Status (`Aktif`/`Nonaktif`), Kuota Sub-User (`used / limit` + progress bar mini + badge `Unlimited` bila `null`), Kuota Pegawai (`used / limit` + progress bar mini), Aksi cepat (`Log Aksi` -> `/audit-logs?actorId=...`, `Dump Data` -> `/data-dump?userId=...`).
  - **Tanpa** menampilkan nama pegawai, detail absensi, atau data operasional HR milik Admin tersebut.

### 3. Halaman Log Aksi User/Admin (`/audit-logs`)
- `PageHeader`: Judul "Log Aksi Admin" (SaaS) / "Log Aksi Pengguna" (Standalone), subjudul penjelasan, tombol `Refresh`.
- Filter bar: `SearchInput` (cari username/modul/targetId), `Select` Aksi (`Semua`, `CREATE`, `UPDATE`, `DELETE`), `DatePicker` Rentang Tanggal.
- Tabel log:
  - Waktu (`DD MMM YYYY, HH:mm:ss`, `tabular-nums`)
  - Aktor (`username` + `Badge` role)
  - Aksi (`Badge`: `CREATE` emerald/tertiary, `UPDATE` amber/secondary, `DELETE` red/danger)
  - Modul / Resource (mis. `employees`, `users`, `roles`, `attendance`, `settings`) + `targetId` ringkas
  - Ringkasan Perubahan ("Dari → Menjadi"): tombol expand inline per baris untuk melihat daftar field `{ field, from, to }` dalam format diff 2 kolom (`Sebelum` merah muda vs `Sesudah` hijau muda), dengan nilai sensitif tetap tampil `***`.

### 4. Halaman Backup / Dump Data User (`/data-dump`)
- `PageHeader`: Judul "Backup & Dump Data User", subjudul peringatan privasi/kebutuhan internal.
- Kartu Selector Target:
  - Dropdown `Select` memilih User/Admin target (di SaaS: daftar akun Admin; di Standalone: daftar Admin/User atau seluruh sistem).
  - Kartu Ringkasan Koleksi (preview jumlah dokumen per koleksi sebelum diunduh: Users, Roles, Employees, Attendance Logs, Shifts, Leaves, Overtimes, WFA, Holidays, Master Data, Company Profile) — hanya menampilkan **jumlah**, bukan isi data sensitif di layar.
  - **Aksi Utama (1 tombol fokus)**: `Unduh Backup (.zip)` — menampilkan spinner/progress saat membuat arsip dan toast sukses setelah file `backup-<username>-<YYYYMMDD-HHmm>.zip` terunduh.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `PageHeader` | molecule | Pakai ulang | default | `mb-6` | `font-display text-2xl font-bold` | `text-neutral` |
| `Card` | atom | Pakai ulang | default | `p-5 sm:p-6 rounded-2xl` | — | `bg-card border-border` |
| `Badge` | atom | Pakai ulang | `primary`/`secondary`/`tertiary`/`danger` | `px-2.5 py-0.5 rounded-full` | `text-xs font-semibold` | semantik token |
| `QuotaProgressMini` | molecule | Baru (atau reuse pola `QuotaMeter`) | compact | `h-2 rounded-full` | `text-xs tabular-nums` | `bg-primary` / `bg-secondary` / `bg-danger` |
| `AuditDiffRow` | molecule | Baru | inline-expand | `p-3 rounded-xl` | `font-mono text-xs` | `bg-surface` |
| `Pagination`, `SearchInput`, `Select`, `DatePicker`, `EmptyState`, `Skeleton` | atom/molecule | Pakai ulang | default | standar | standar | standar |

## State & Interaksi
| Elemen | Default | Hover | Focus | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|
| Monitoring Dashboard | KPI + tabel limit | Row `bg-surface/60` | `ring-2 ring-primary/40` | — | 4 `Skeleton` KPI + 5 baris tabel | `EmptyState` dengan ikon Users + ajakan buat Admin | `AlertBanner` + tombol Coba Lagi | Data tampil |
| Tabel Log Aksi | Daftar log terbaru + pagination | Row hover + tombol expand diff | `focus-visible` ring | — | `Skeleton` baris tabel | `EmptyState` "Belum ada aktivitas mutasi tercatat" | `AlertBanner` + Retry | Expand diff mulus |
| Dump Data | Pilih target -> preview jumlah koleksi | Tombol `bg-primary-hover` | `focus-visible` ring | Tombol unduh disabled jika belum pilih target / sedang proses | Spinner + teks "Menyiapkan arsip ZIP..." | `EmptyState` "Pilih akun Admin untuk melihat ringkasan backup" | `AlertBanner` / Toast error | Toast sukses + file `.zip` terunduh |

## Motion & Micro-interaction
- Kartu KPI & panel utama memakai `.animate-card-enter` (`250ms ease-out`, otomatis mati di `prefers-reduced-motion`).
- Tombol `Unduh Backup (.zip)` memakai `active:scale-95 transition-transform duration-150`.
- Expand/collapse diff di Log Aksi menggunakan transisi `duration-200 ease-out`.

## Signature Detail
- **Diff Pill "Dari → Menjadi"**: Setiap perubahan field pada Log Aksi ditampilkan sebagai chip perbandingan `field: [nilai lama] → [nilai baru]` dengan warna semantik halus dan sensor otomatis untuk field sensitif, sehingga audit trail terbaca cepat tanpa membuka modal berlapis.
- **Privacy-First Dump Preview**: Halaman Dump Data hanya menampilkan *jumlah record* per koleksi di layar sebelum mengunduh `.zip`, menjaga prinsip bahwa SuperAdmin tidak melihat isi data sensitif HR secara langsung di UI.

## Microcopy
- Sidebar SaaS SuperAdmin: `Dashboard`, `Daftar User`, `Role & Permission`, `Log Aksi Admin`, `Backup / Dump Data`
- Sidebar Standalone Admin: `Dashboard HR`, `Dashboard Monitoring User`
- Empty Log Aksi: `"Belum ada aktivitas CREATE, UPDATE, atau DELETE yang tercatat pada filter ini."`
- Empty Dump Preview: `"Pilih akun Admin di atas untuk melihat ringkasan jumlah data sebelum mengunduh arsip backup (.zip)."`
- Tombol Dump: `"Unduh Backup (.zip)"`

## Responsif
- Mobile (375px): KPI grid 1 kolom, tabel Monitoring & Log Aksi membungkus atau menggunakan card/scroll horizontal bersih (`overflow-x-auto`), filter tersusun vertikal.
- Tablet (768px): KPI grid 2 kolom, filter 2 baris.
- Desktop (1280px+): KPI grid 4 kolom, filter 1 baris sejajar, tabel lebar penuh.

## Aksesibilitas
- Kontras teks utama `#13231B` di `#FFFFFF` / `#EDF4F0` memenuhi WCAG AA (`> 4.5:1`).
- Semua tombol aksi dan baris expand memiliki `aria-expanded`, `aria-label`, dan `focus-visible:ring-2`.
- Status tidak hanya mengandalkan warna (selalu disertai label teks/ikon di `Badge`).

## Catatan untuk Software Engineer
- Gunakan token warna yang sudah ada di `src/index.css` (`primary`, `secondary`, `tertiary`, `neutral`, `surface`, `card`, `border`, `danger`) dan komponen Atomic Design dari `src/components/`.
- Tambahkan key i18n baru di `src/config/i18n/{types,id,en}.ts` untuk kedua bahasa (`id` dan `en`).
- Pastikan permission code `MENU_AUDIT_LOG = 203` dan kode baru `MENU_DATA_DUMP = 205` (atau sesuai backend) disinkronkan di `src/data/permissions.data.ts` di kedua repo.
