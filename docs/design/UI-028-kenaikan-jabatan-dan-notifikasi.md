# UI-028: Menu Kenaikan Jabatan (Pengingat Kode Warna) & Pusat Notifikasi

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User Request Langsung (2026-12-10) |
| Tiket | [DES-030](../tickets/desain/DES-030-kenaikan-jabatan-dan-notifikasi.md) |
| Update | 2026-12-10 |

## Tujuan & Pengguna
- **Pengguna utama:**
  1. **Admin / HR & Jabatan yang Ditunjuk** (mis. HRD / Manager yang dikonfigurasi sebagai penerima pengingat kenaikan jabatan): memantau jadwal kenaikan jabatan seluruh pegawai, mengatur mode manual (default) atau otomatis berdasarkan rentang bulan, serta menindaklanjuti dengan tombol **Terapkan Kenaikan** atau **Tandai Selesai**.
  2. **Pegawai (User bersangkutan):** melihat pengingat kenaikan jabatannya sendiri di Dashboard, Profil Saya, dan menu Notifikasi agar mengetahui status kesiapan/tenggat kenaikan jabatan.
- **Tujuan:** Menyediakan sistem pengingat kenaikan jabatan berbasis kode warna lalu lintas (**Hijau** = masih lama, **Kuning** = mendekati, **Merah** = sudah melebihi/jatuh tempo) tanpa mengubah jabatan secara otomatis sebelum Admin mengonfirmasi.

## Arah Kreatif
- **Konsep visual:** "Radar karier yang tenang dan tegas — status tenggat kenaikan jabatan menyala seperti indikator lampu sinyal di atas kanvas hijau-netral yang bersih."
- **Mood:** Tegas, terstruktur, antisipatif, manusiawi, presisi.
- **Referensi:** Linear status pills + Stripe Radar alert cards → diambil kejelasan badge sinyal berikon (bukan warna saja) dan ringkasan angka prioritas di bagian atas sebelum daftar detail.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A: Signal Summary + Tabel/Card Terpadu + Notification Bell & Drawer** | Baris KPI 3 sinyal warna (Merah/Kuning/Hijau) yang dapat diklik sebagai filter cepat di atas tabel jadwal kenaikan jabatan, ditambah lonceng Notifikasi di Topbar (dropdown cepat + halaman `/notifications`) serta kartu pengingat di Dashboard & Profil Saya. | Hierarki visual langsung terbaca ("berapa yang merah/kuning hari ini?"), konsisten dengan pola halaman Kepegawaian lain (`EmployeesPage`, `ContractsPage`), tetap ringkas di mobile berkat konversi tabel→card global. | Perlu sinkronisasi badge lonceng di Topbar. | **Dipilih** — paling cepat dipindai HR saat audit harian dan langsung terintegrasi ke alur kerja user. |
| **B: Kanban 3 Kolom (Hijau / Kuning / Merah)** | Memisahkan daftar pegawai ke 3 kolom status warna seperti papan Kanban. | Visual seketika memisahkan urgensi. | Sulit discroll jika pegawai Hijau berjumlah ratusan, tidak efisien untuk filter departemen/jabatan & aksi massal. | **Ditolak** — kurang skalabel untuk data kepegawaian besar. |

## User Flow
```mermaid
flowchart TD
  A[Admin / Jabatan Ditunjuk buka Kepegawaian -> Kenaikan Jabatan] --> B[Lihat Ringkasan Sinyal Merah / Kuning / Hijau]
  B --> C{Aksi}
  C -->|Tambah Jadwal| D[Pilih Pegawai, Jabatan Tujuan, Mode Manual default atau Otomatis rentang bulan]
  D --> E[Simpan -> Hitung targetDate & status warna]
  C -->|Atur Pengingat| F[Modal Pengaturan: pilih Jabatan Ditunjuk + ambang hari Kuning default 30]
  C -->|Tindak Lanjut Merah/Kuning| G[Klik 'Terapkan Kenaikan' -> Konfirmasi -> Jabatan pegawai diperbarui + riwayat tercatat]
  C -->|Tutup Pengingat tanpa ubah jabatan| H[Klik 'Tandai Selesai']
  E --> I[Notifikasi in-app dikirim ke Admin, Jabatan Ditunjuk, & Pegawai terkait saat Kuning/Merah]
  I --> J[Tampil di Lonceng Topbar, Halaman Notifikasi, Dashboard, & Profil Saya]
```

## Layout & Wireframe
1. **Halaman Kenaikan Jabatan (`/employees/promotions`, submenu `107`)**:
   - **Titik fokus:** Baris 3 Kartu Sinyal (Merah: Sudah Melebihi/Jatuh Tempo, Kuning: Mendekati, Hijau: Masih Lama) + Tombol Utama `+ Tambah Jadwal Kenaikan` & Tombol Sekunder `Pengaturan Pengingat` di `PageHeader`.
   - **Toolbar Filter:** `SearchInput` (nama/NIP), `<Select>` Filter Warna (`Semua`, `Merah`, `Kuning`, `Hijau`), `<Select>` Mode (`Semua`, `Manual`, `Otomatis`), `<Select>` Status (`Aktif`, `Diterapkan`, `Ditutup`).
   - **Tabel Jadwal:** Kolom: Pegawai (Nama, NIP, Jabatan Sekarang), Jabatan Tujuan, Mode (`Manual` / `Otomatis • N bln`), Tanggal Target & Sisa Hari (`H-12` / `Lewat 5 hr`), Status Warna (Badge berikon), Aksi (`Terapkan`, `Edit`, `Tutup`, `Hapus`).
2. **Pusat Notifikasi (Topbar Bell + Halaman `/notifications`)**:
   - **Topbar:** Ikon `<Bell />` di sebelah language switcher/avatar dengan badge angka unread (`bg-[var(--color-danger)]`). Klik membuka popover dropdown (maks 6 notifikasi terbaru, tombol "Tandai semua dibaca", tautan "Lihat semua notifikasi →").
   - **Halaman `/notifications`:** `PageHeader`, tab `Belum Dibaca` / `Semua`, daftar kartu notifikasi dengan strip aksen warna kiri (merah/kuning/hijau/netral), ikon, judul, pesan, waktu relatif, dan tombol aksi cepat menuju halaman terkait.
3. **Banner/Kartu Pengingat di Dashboard & Profil Saya**:
   - **DashboardPage:** Kartu ringkas "Pengingat Kenaikan Jabatan" di bawah KPI utama bila ada jadwal Kuning/Merah untuk user (pribadi) atau tim/perusahaan (untuk Admin & Jabatan yang ditunjuk), menampilkan maksimal 3 item paling mendesak + tautan ke `/employees/promotions` atau `/profile`.
   - **ProfilePage & EmployeeDetailPage:** Kartu "Status Kenaikan Jabatan" menampilkan jabatan saat ini → jabatan tujuan, tanggal target, hitung mundur hari, dan pill warna (Hijau/Kuning/Merah).

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `PageHeader` | molecule | Pakai ulang | default | `mb-6` | `font-display text-2xl font-bold` | `--color-neutral` |
| `PromotionSignalBadge` | molecule | Baru | `green`, `yellow`, `red` | `px-2.5 py-1 rounded-full gap-1.5` | `text-xs font-semibold tabular-nums` | `emerald-50/700`, `amber-50/700`, `red-50/700` |
| `PromotionReminderCard` | organism | Baru | `personal`, `admin` | `p-4 rounded-2xl border` | `text-sm` + `text-xs` | `--color-card`, `--color-border` |
| `NotificationBell` | organism | Baru | topbar | `h-10 w-10 rounded-full` + popover `w-80 sm:w-96 rounded-2xl` | `text-sm` / `text-xs` | `--color-card`, `--color-danger` |
| `Select` / `AsyncSelect` | atom | Pakai ulang | default | `rounded-xl` | `text-sm` | `--color-border` |
| `DatePicker` | atom | Pakai ulang | default | `rounded-xl` | `text-sm` | `--color-border` |
| `Modal` / `ConfirmDialog` | organism | Pakai ulang | `md` / `lg` | `rounded-2xl p-6` | `font-display` | `--color-card` |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| Kartu Sinyal Warna | Border tipis, angka `tabular-nums` | `shadow-sm border-primary/40` | `ring-2 ring-primary` | `scale-[0.99]` | — | `Skeleton` 3 kartu | Angka `0` redup | `AlertBanner` + Coba Lagi | Filter aktif dengan ring |
| Tabel / Card Jadwal | Zebra hover halus | `bg-surface/60` | `focus-visible:ring-2` | — | — | `Skeleton` 5 baris | `EmptyState` berikon `TrendingUp` + CTA Tambah | `AlertBanner` | Toast Lottie sukses |
| Notification Bell | Ikon lonceng + badge unread (jika > 0) | `bg-white/15` | `ring-2 ring-white/50` | `scale-95` | — | `Spinner` kecil di popover | Ikon lonceng tenang + "Semua notifikasi sudah dibaca" | Pesan retry di popover | Badge berkurang instan (optimistic) |

## Motion & Micro-interaction
- **Popover Notifikasi & Kartu Masuk:** `animate-card-enter` (`250ms ease-out`).
- **Indikator Merah (Jatuh Tempo):** Titik indikator `animate-pulse` halus pada dot 8px di samping badge Merah agar urgensi langsung tertangkap mata tanpa mengganggu bacaan.
- **Tombol Aksi:** `transition-all duration-150 active:scale-95`.
- **Reduced motion:** Seluruh animasi/pulse dinonaktifkan otomatis oleh `@media (prefers-reduced-motion: reduce)` (`motion-reduce:animate-none`).

## Signature Detail
- **Sinyal Hitung Mundur Dual-Cue (Warna + Ikon + Chip Hari `H-N` / `+N hr`):** Setiap baris dan kartu pengingat tidak hanya memakai warna Hijau/Kuning/Merah, tetapi selalu memasangkan ikon (`CheckCircle2` / `Clock` / `AlertTriangle`), label status, dan chip selisih hari `tabular-nums` (`H-14`, `Hari Ini`, `Lewat 3 hari`) agar aksesibel bagi penyandang buta warna dan langsung terbaca dalam sekali lirik.

## Microcopy
| Kunci | Teks (ID) |
|---|---|
| Menu Kepegawaian | `Kenaikan Jabatan` |
| Signal Hijau | `Masih Lama` |
| Signal Kuning | `Mendekati` |
| Signal Merah | `Sudah Melebihi` |
| Mode Manual | `Manual (Tanggal Tetap)` |
| Mode Otomatis | `Otomatis (Rentang Waktu)` |
| CTA Terapkan | `Terapkan Kenaikan` |
| Konfirmasi Terapkan | `Terapkan kenaikan jabatan sekarang? Jabatan pegawai akan diperbarui ke jabatan tujuan dan dicatat ke riwayat.` |
| Empty Jadwal | `Belum ada jadwal kenaikan jabatan. Tambahkan jadwal manual atau aktifkan rentang waktu otomatis untuk mulai memantau.` |
| Empty Notifikasi | `Belum ada notifikasi baru untuk Anda saat ini.` |

## Responsif
- **Mobile (`375px`):** Header menumpuk vertikal; 3 Kartu Sinyal menjadi grid 1 kolom ringkas (atau 3 kolom mini); tabel otomatis berubah menjadi card berlabel via `useResponsiveTableLabels`; popover lonceng memakai `w-[calc(100vw-2rem)]` agar tidak meluber (`overflow-x: clip`).
- **Tablet (`768px`):** 3 Kartu Sinyal sejajar (`grid-cols-3`), toolbar filter 2 kolom.
- **Desktop (`1280px+`):** 3 Kartu Sinyal sejajar di atas toolbar 1 baris, tabel penuh dengan kolom aksi rata kanan.

## Aksesibilitas
- Kontras teks WCAG AA (>= 4.5:1) pada seluruh badge (`emerald-800` di `emerald-50`, `amber-800` di `amber-50`, `red-800` di `red-50`).
- Target sentuh tombol/ikon >= 40–44px (`h-10 w-10` untuk bell, `min-h-[40px]` untuk tombol).
- Tidak pernah mengandalkan warna saja: setiap indikator warna disertai teks status + ikon + jumlah hari.
- `aria-label` pada tombol lonceng notifikasi (termasuk jumlah belum dibaca), `focus-visible:ring-2` di seluruh elemen interaktif.

## Catatan untuk Software Engineer
- Seluruh pilihan (mode, filter warna, jabatan tujuan, jabatan yang ditunjuk) wajib memakai komponen `<Select>` / `<AsyncSelect>` sesuai `project.md`.
- Gunakan `useResponsiveTableLabels` pada `<table>` jadwal kenaikan jabatan.
- Pastikan i18n (`id.ts` & `en.ts`) lengkap untuk seluruh microcopy di atas.
