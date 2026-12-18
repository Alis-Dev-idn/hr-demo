# UI-018: Perbaikan Layout Konten, Animasi Sidebar, Sinkronisasi Pegawai-Jabatan-User, Halaman Performa Pegawai, Guard Absensi, & Pie Chart Laporan Departemen

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-018 (Panggilan langsung multi-peran) |
| Tiket | DES-018 |
| Update | 2026-12-08 |

## Tujuan & Pengguna
- **Pengguna**: SuperAdmin, Admin HR, Manager, dan Pegawai/Staff di kantor maupun lapangan (desktop 1280px+, tablet 768px, mobile 375px).
- **Tujuan**:
  1. Memaksimalkan ruang kerja konten pada layar lebar dengan menghilangkan gap berlebih akibat pembatasan `max-w-screen-2xl mx-auto`.
  2. Membuat animasi drawer sidebar mobile meluncur mulus dari kiri ke kanan (dan sebaliknya) tanpa efek pudar/hilang mendadak.
  3. Mempertahankan identitas visual (`BrandLogo` tanpa teks) bersama tombol perlebar saat sidebar desktop diperkecil (`collapsed`).
  4. Memperjelas alur pembuatan akun user pada form Tambah Pegawai (opsi segmented 2-pilihan + filter user belum tertaut) dan menyinkronkan Role akun dari Jabatan default (`defaultRoleId`) dengan Departemen & Jabatan wajib diisi.
  5. Memisahkan halaman Edit & Performa tiap pegawai ke `/employees/:id` dengan 2 tab terstruktur.
  6. Memberi kejelasan status bagi user non-pegawai/tanpa departemen pada fitur absensi, cuti, lembur, dan WFA.
  7. Memperkaya Laporan Absensi dengan filter/kolom Departemen serta Pie Chart Top Departemen Terajin vs Kurang Rajin.

## Arah Kreatif
- **Konsep visual**: *Ruang kerja HR organik yang lapang, responsif, dan presisi — navigasi terasa seperti panel fisik yang meluncur mulus, sementara data performa individu dan departemen tersaji dalam hierarki kartu yang tegas.*
- **Mood**: Lapang, presisi, responsif, informatif, konsisten.
- **Referensi**: Pola shell modern (Linear/Raycast) untuk drawer & collapsed rail, serta Recharts radial/donut pie chart untuk perbandingan departemen.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A (Dipilih) | Segmented control 2-opsi pada form Pegawai + auto-sync Role dari Jabatan + halaman `/employees/:id` bertab (Profil & Edit / Performa) + 2 Pie Chart (Terajin vs Kurang Rajin) berdampingan | Alur eksplisit, tidak ada kebingungan toggle, 1 sumber kebenaran RBAC, halaman detail pegawai tidak sesak | Memerlukan 1 halaman route baru & penyesuaian Master Jabatan | **Dipilih** — sesuai konfirmasi user |
| B (Ditolak) | Mempertahankan modal edit pegawai & menambahkan drawer performa samping | Tidak menambah route baru | Modal terlalu sempit untuk grafik performa & riwayat log | Ditolak |

## User Flow
```mermaid
flowchart TD
  A[Admin buka Master Data - Jabatan] --> B[Set Default Role untuk Jabatan]
  B --> C[Admin buka Daftar Pegawai - Tambah Pegawai]
  C --> D{Pilih Mode Akun}
  D -->|Buat Akun Baru| E[Isi username/password]
  D -->|Pilih User Tersedia| F[Pilih dari user yg belum tertaut pegawai]
  E & F --> G[Wajib pilih Departemen & Jabatan]
  G --> H[Role akun otomatis ter-sinkron dari Jabatan, bisa override]
  H --> I[Simpan Pegawai]
  I --> J[Klik Detail/Edit pada baris pegawai]
  J --> K[/employees/:id - Tab 1: Profil & Edit | Tab 2: Performa Absensi/]
```

## Layout & Wireframe
1. **Shell & Konten Utama (Poin 1, 2, 3)**:
   - Hapus `max-w-screen-2xl mx-auto` pada wrapper root di seluruh halaman `src/pages/*Page.tsx` (ganti dengan `w-full space-y-4 sm:space-y-6`) sehingga konten mengisi penuh area `main` (`p-4 sm:p-6 lg:p-8`) tanpa ruang kosong menganga di layar lebar.
   - **Sidebar Desktop Collapsed (`lg:w-20`)**: Header sidebar menampilkan `<BrandLogo size="sm" showText={false} tone="on-primary" />` dan tombol `PanelLeftOpen` tersusun rapi vertikal (`flex-col items-center justify-center gap-2 py-3 h-auto`) atau horizontal compact (`gap-1.5 px-2`) — gunakan tata letak vertikal compact `py-3 gap-2` agar logo dan tombol sama-sama punya target sentuh nyaman (`h-9 w-9`) tanpa terpotong di lebar `80px`.
   - **Sidebar Mobile Drawer**: Overlay tetap `fixed inset-0 z-40 lg:hidden`, backdrop pakai `transition-opacity duration-300 ease-out`, sedangkan `<aside>` drawer pakai `transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]` dengan `isOpen ? 'translate-x-0' : '-translate-x-[calc(100%+2rem)]'` (**tanpa `opacity-0`** pada `<aside>` agar tidak menghilang pudar sebelum selesai bergeser).
2. **Form Tambah Pegawai (Poin 4 & 5)**:
   - **Departemen** & **Jabatan** diberi tanda wajib (`required`) dengan validasi inline jelas.
   - Bagian akun user memakai **Segmented Control 2-pilihan** (atom/molecule tab pill):
     - Tab 1: `Buat Akun Baru` (default jika kuota user tersedia)
     - Tab 2: `Pilih User Tersedia` (hanya menampilkan user yang `employeeId === null` / belum tertaut ke pegawai lain; jika kosong tampilkan helper microcopy *"Semua akun user sudah tertaut ke pegawai"*).
   - Saat **Jabatan** dipilih dan jabatan memiliki `defaultRoleId`:
     - Field **Role Akun** otomatis terisi sesuai `defaultRoleId` jabatan tersebut, disertai badge/hint kecil *"Disinkronkan dari jabatan (dapat diubah)"*.
     - Jika user memilih mode "Pilih User Tersedia", tampilkan info role user saat ini dan opsi untuk tetap menyinkronkan/mempertahankan role.
3. **Halaman Detail & Performa Pegawai `/employees/:id` (Poin 6)**:
   - Header: Tombol kembali ke `/employees/list`, Avatar inisial + Nama Lengkap + NIP + Badge Status + Departemen & Jabatan.
   - **Compact Segmented Tabs**:
     - Tab 1: `Profil & Edit Data` — Form lengkap edit pegawai (NIP, Nama, Email, No HP, Departemen*, Jabatan*, Tanggal Bergabung, Status, Multi-Lokasi, Tautan Akun User) + tombol Simpan & Hapus/Nonaktifkan.
     - Tab 2: `Performa Absensi` — Filter rentang tanggal (`startDate`, `endDate`), 5 kartu KPI (`Hadir`, `Terlambat`, `Izin/Sakit/Cuti`, `Alpha`, `Total Jam Kerja` + `Present Rate %`), Grafik Tren/Distribusi Kehadiran Recharts, dan Tabel Riwayat Log Absensi pegawai tersebut.
4. **Guard Absensi User Non-Pegawai / Tanpa Departemen (Poin 7)**:
   - Pada `AttendanceLogPage`, `LeaveRequestPage`, `OvertimePage`: jika `eligibility` / error `EMPLOYEE_DEPARTMENT_REQUIRED` terdeteksi (atau dari `GET /attendance/today` `canAttend === false`), tampilkan `<AlertBanner variant="warning">` di bagian atas: *"Akun Anda belum terdaftar sebagai pegawai aktif pada departemen mana pun. Hubungi Admin HR untuk melengkapi data kepegawaian sebelum melakukan absensi atau pengajuan."* dan nonaktifkan tombol Clock-In / Clock-Out / Ajukan Cuti / Ajukan Lembur / Ajukan WFA.
5. **Laporan Absensi & Pie Chart Departemen (Poin 8)**:
   - Baris filter tabel laporan ditambah dropdown `Select` **Semua Departemen**.
   - Tabel & Export CSV ditambah kolom **Departemen**.
   - Di atas tabel (sejajar atau di bawah `AttendanceTrendChart`), tambahkan organisme `DepartmentPerformanceCharts`:
     - Kartu kiri: **Top Departemen Terajin** (Pie/Donut Chart Recharts + daftar peringkat top 5 departemen dengan persentase hadir tepat waktu tertinggi, token `--color-primary` & `--color-tertiary`).
     - Kartu kanan: **Departemen Perlu Perhatian (Kurang Rajin)** (Pie/Donut Chart Recharts + daftar peringkat departemen dengan tingkat hadir terendah / tingkat telat+alpha tertinggi, token `--color-secondary` & `--color-danger`).
     - Tooltip interaktif menampilkan nama departemen, jumlah pegawai/log, dan persentase `presentRate%`.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Sidebar` | organism | Pakai ulang (revisi) | desktop collapsed & mobile drawer | `lg:w-20` / `lg:w-72` | `font-display` | `bg-primary`, `text-white` |
| `EmployeeDetailPage` | page | Baru | 2-tab (`/employees/:id`) | `w-full space-y-6` | `text-2xl font-bold` | `bg-card`, `border-border` |
| `DepartmentPerformanceCharts` | organism | Baru | Donut Pie Chart + ranking list | `grid-cols-1 lg:grid-cols-2 gap-4` | `tabular-nums` | `primary`, `tertiary`, `secondary`, `danger` |
| `Tabs` | molecule | Pakai ulang | segmented pill | `h-10` | `text-xs sm:text-sm font-semibold` | `bg-surface`, `bg-white` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|
| Mobile Sidebar Drawer | `-translate-x-[calc(100%+2rem)]` | — | Focus trap / Esc close | — | — | — | — | `translate-x-0` |
| Segmented Mode Akun | `Buat Akun Baru` aktif | `bg-white/60` | `ring-2 ring-primary/35` | `opacity-50` saat saving | — | Info jika user tersedia kosong | AlertBanner di modal | Toast sukses |
| Guard Absensi Banner | Tersembunyi jika eligible | — | — | Tombol aksi `disabled` | Skeleton | — | Warning AlertBanner jelas | — |
| Pie Chart Departemen | Donut chart + legend | Tooltip aktif | — | — | Skeleton `h-64` | EmptyState *"Belum ada data absensi per departemen"* | AlertBanner | Chart animasi halus |

## Motion & Micro-interaction
- **Mobile Drawer**: `transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none` (hanya `transform`, tanpa `opacity-0`).
- **Desktop Collapse**: `transition-[width] duration-300 ease-out`.
- **Tab Performa Pegawai**: `animate-card-enter` saat berpindah tab.

## Signature Detail
- **Auto-Sync Role Badge**: Saat memilih Jabatan di form Pegawai, badge kecil berikon `ShieldCheck` muncul di sebelah dropdown Role bertuliskan *"Otomatis dari jabatan"* dengan transisi halus, memberi kejelasan tanpa mengunci kebebasan admin untuk override.

## Microcopy
- Segmented akun: `"Buat Akun Baru"` | `"Pilih User Tersedia"`
- Guard absensi: `"Akun Anda belum terdaftar sebagai pegawai aktif di departemen mana pun. Hubungi Admin HR untuk melakukan absensi."`
- Pie Chart: `"Top Departemen Terajin"` (sub: `"Berdasarkan persentase kehadiran tepat waktu"`) & `"Departemen Perlu Perhatian"` (sub: `"Tingkat kehadiran tepat waktu terendah"`).

## Responsif
- **Mobile (375px)**: Drawer meluncur penuh dari kiri (`max-w-[85vw]`), chart departemen stack 1 kolom, tab detail pegawai full-width.
- **Tablet (768px)**: Filter laporan 2 baris, KPI performa pegawai 3 kolom.
- **Desktop (1280px+)**: Konten `w-full` tanpa ruang kosong berlebih, chart departemen 2 kolom berdampingan, tabel penuh.

## Aksesibilitas
- Kontras teks ≥ 4.5:1 (`neutral` di atas `white`/`surface`, `white` di atas `primary`).
- Target sentuh tombol collapse & close minimal `36px–44px`.
- Semua chart dilengkapi ringkasan teks/tabel peringkat di sampingnya sehingga informasi tidak hanya bergantung pada warna pie chart.

## Catatan untuk Software Engineer
- Pastikan seluruh halaman di `src/pages/*Page.tsx` yang menggunakan `max-w-screen-2xl mx-auto` diubah ke `w-full` agar konsisten tidak ada gap ruang kosong.
- Di `EmployeesPage.tsx`, klik tombol Edit / Detail mengarah ke `navigate('/employees/' + item.id)`.
