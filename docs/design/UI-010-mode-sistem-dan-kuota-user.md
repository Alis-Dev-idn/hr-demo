# UI-010: Mode Sistem (Standalone vs SaaS) & Pengaturan Kuota User

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung (DES-010) |
| Tiket | [DES-010](../tickets/desain/DES-010-mode-sistem-dan-kuota-user.md) |
| Update | 2026-12-06 |

## Tujuan & Pengguna
- **Pengguna**:
  1. **SuperAdmin (mode `saas`)**: Mengelola daftar Admin/tenant, menetapkan batas kuota user aktif tiap Admin saat pembuatan maupun pembaruan (upgrade/downgrade paket), dan memantau pemakaian kuota tiap Admin secara cepat.
  2. **Admin (mode `saas`)**: Memantau sisa kuota user aktif yang dimiliki sebelum menambah/mengaktifkan pegawai, serta memahami alasan jika tombol tambah/aktifkan terkunci karena kuota penuh.
  3. **Admin (mode `standalone`)**: Menggunakan sistem layaknya pemilik tunggal penuh tanpa `SuperAdmin` dan tanpa tampilan/batasan kuota.
- **Perangkat & Konteks**: Desktop kantor (1280px+) untuk operasional HR & manajemen tenant, serta mobile/tablet (375px–768px) untuk pengecekan cepat.

## Arah Kreatif
- **Konsep visual**: *Indikator kapasitas yang tenang namun tegas — seperti meteran bahan bakar presisi di kokpit hijau zamrud, selalu terbaca sekilas tanpa mendominasi daftar data.*
- **Mood**: presisi, terpercaya, hemat ruang, informatif, organik-profesional.
- **Referensi**: Vercel/Linear *Seat & Usage Meter* (angka `tabular-nums` besar + progress bar tipis bergradien status) dipadukan dengan palet hijau `#155E3B` / amber `#D97706` / merah `#DC2626` milik aplikasi.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A — Contextual Quota Strip + Dedicated Detail Card** | Menampilkan *Quota Meter Strip* ringkas di atas tabel `UsersPage` (khusus `Admin` di `saas`), kolom badge kuota di tabel `SuperAdmin`, kontrol kuota di `UserFormModal` & card khusus di `UserDetailPage`, plus ringkasan di `ProfilePage`. | Selalu kontekstual di tempat aksi (`UsersPage` & modal); tidak menambah halaman baru; hemat ruang vertikal. | Membutuhkan sinkronisasi prop/state kuota di 4 titik. | **Dipilih** — paling cepat dipahami pengguna saat hendak menambah/mengatur user. |
| **B — Halaman Khusus "Paket & Kuota"** | Memisahkan seluruh monitoring dan pengaturan kuota ke menu/halaman baru `/quota`. | Ruang visual sangat luas untuk grafik. | Memaksa user berpindah halaman saat ingin mengecek sisa kuota sebelum klik `+ Tambah User`; over-engineering untuk 1 metrik. | **Ditolak** — menambah friksi navigasi. |

## User Flow
```mermaid
flowchart TD
  A[Login / Load App] --> B{Mode Sistem?}
  B -- standalone --> C[Admin setara SuperAdmin: UI kuota & SuperAdmin tersembunyi]
  B -- saas --> D{Role Actor?}
  D -- SuperAdmin --> E[UsersPage: Lihat tabel Admin + kolom Kuota Terpakai/Maks]
  E --> F[Tambah/Edit Admin: Set angka Kuota atau toggle Unlimited]
  E --> G[UserDetailPage Admin: Panel Pengaturan Kuota + Ubah Kuota]
  G --> H{Kuota baru < User aktif?}
  H -- Ya --> I[Simpan sebagai Soft Cap + Tampilkan peringatan]
  H -- Tidak --> J[Simpan & perbarui meter]
  D -- Admin --> K[UsersPage: Lihat Quota Strip Sisa Kuota]
  K --> L{Sisa Kuota > 0 atau Unlimited?}
  L -- Ya --> M[Klik Tambah User -> UserFormModal aktif]
  L -- Tidak --> N[Tombol Tambah disabled / Modal tampilkan banner Kuota Penuh]
```

## Layout & Wireframe

### 1. `UsersPage` — Tampilan `Admin` (Mode `saas`)
Titik fokus: **Quota Meter Strip** tepat di bawah `PageHeader` dan di atas filter/tabel.
```text
+-----------------------------------------------------------------------+
| Manajemen User                                       [+ Tambah User]  |
+-----------------------------------------------------------------------+
| [Icon] Kuota Akun Pegawai                     12 / 15 Aktif (Sisa 3)  |
| [========================------]  80% terpakai · Nonaktif tak dihitung|
+-----------------------------------------------------------------------+
| [Cari user...]  [Role v]  [Status v]                                  |
| Tabel User...                                                         |
+-----------------------------------------------------------------------+
```
- Jika **kuota penuh / terlampaui** (`used >= max`): strip berubah ke aksen bahaya (`bg-danger/5 border-danger/30`), tombol `+ Tambah User` menjadi `disabled` dengan tooltip/teks penjelas, dan muncul ajakan menghubungi `SuperAdmin`.
- Jika **Unlimited (`userQuota === null`)**: tampilkan badge `Unlimited` (`variant="tertiary"`) dengan teks `12 Akun Aktif · Tanpa batas kuota`.

### 2. `UsersPage` — Tampilan `SuperAdmin` (Mode `saas`)
- Pada tabel utama (`topLevel=true`), tambahkan kolom **Kuota User** (di antara kolom `Bawahan` dan `Status`):
  - Untuk baris ber-role `Admin`: tampilkan `QuotaBadge` kompak, mis. `8 / 10` (hijau jika < 80%, amber jika 80–99%, merah jika ≥ 100%) atau `8 / ∞` (`Unlimited`).
  - Untuk baris non-Admin (mis. `SuperAdmin` atau `Staff` langsung): tampilkan `—`.

### 3. `UserFormModal` (Tambah / Edit User)
- **Saat `SuperAdmin` memilih role `Admin` (mode `saas`)**:
  Muncul bagian **Pengaturan Kuota User**:
  - Toggle `Switch`: *"Tanpa Batas Kuota (Unlimited)"* (default: `false` / terbatas).
  - Jika switch `false`: `Input` angka `min=0`, `step=1`, placeholder mis. `10`, disertai teks bantu: *"Batas jumlah user aktif yang dapat dibuat Admin ini (0 = tidak dapat membuat user)."*
- **Saat `Admin` membuka modal Tambah User (mode `saas`)**:
  - Di bagian atas form tampil `QuotaBanner` mini: *"Sisa kuota aktif: X dari Y"* (atau peringatan merah jika sisa `0` / soft-cap terlampaui, dengan tombol `Simpan` dinonaktifkan).

### 4. `UserDetailPage` — Panel Pengaturan Kuota (Mode `saas`, khusus `SuperAdmin` melihat detail `Admin`)
Titik fokus: Card **Kuota Akun Bawahan** tepat di bawah Card Profil Utama:
```text
+-----------------------------------------------------------------------+
| Kuota Akun Bawahan                                    [Ubah Kuota]    |
| --------------------------------------------------------------------- |
| Terpakai: 8 aktif    |  Maksimal: 10     |  Sisa: 2 slot              |
| [====================------] 80%                                      |
| (Jika mode edit inline/modal aktif):                                  |
| [Switch: Tanpa Batas]   Batas Maksimal: [ 10 ]   [Batal] [Simpan]     |
+-----------------------------------------------------------------------+
```

### 5. `ProfilePage` — Kartu Ringkas Kuota (Mode `saas`, khusus `Admin`)
- Di bawah kartu informasi akun, tampilkan `QuotaMeterCard` read-only berisi angka `Terpakai`, `Maksimal`, `Sisa`, dan progress bar status.

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `QuotaMeter` | Molecule (`src/components/molecules/QuotaMeter.tsx`) | **Baru** | `banner` (UsersPage/Profile) & `compact` (Modal/Detail) | `p-4 rounded-2xl border`, bar `h-2 rounded-full` | Label `text-xs font-medium`, angka `text-sm font-semibold tabular-nums` | Normal: `bg-primary` / `bg-tertiary`; Peringatan (≥80%): `bg-secondary`; Penuh (≥100%): `bg-danger` |
| `Badge` | Atom | Pakai ulang | `primary`, `secondary`, `tertiary`, `neutral` | `px-2.5 py-0.5 rounded-full` | `text-xs font-medium tabular-nums` | Token existing (`primary`, `secondary`, `danger` via class) |
| `Switch` | Atom | Pakai ulang | Default | `h-6 w-11` | `text-sm` | `bg-primary` saat aktif |
| `Input` | Atom | Pakai ulang | Number (`min=0`) | `h-10 rounded-xl` | `text-sm tabular-nums` | `border-border focus:border-primary` |
| `AlertBanner` | Molecule | Pakai ulang | `error`, `warning`, `info` | `rounded-xl p-3.5` | `text-sm` | Token semantik |

## State & Interaksi
| Elemen | Default | Hover | Focus | Active | Disabled | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|---|---|---|---|
| `QuotaMeter` | Bar + angka `used / max` | — | — | — | — | `Skeleton` 2 baris (`h-4` + `h-2`) | Jika `max === null`: badge `Unlimited` | Fallback teks `Kuota tidak tersedia` | Bar update halus |
| Tombol `+ Tambah User` (`Admin`) | `bg-primary text-white` | `bg-primary-hover` | `ring-2 ring-primary/30` | `scale-95` | Jika sisa kuota ≤ 0: `opacity-50 cursor-not-allowed` + label penjelas | — | — | — | — |
| Input & Switch Kuota (`SuperAdmin`) | Nilai saat ini / `10` | Border `primary/50` | `ring-2 ring-primary/25` | — | Saat `isSaving` atau `unlimited=true` (input disabled) | Spinner di tombol `Simpan` | — | Border `danger` + pesan validasi angka `>= 0` | `AlertBanner` sukses + meter langsung ter-update |

## Motion & Micro-interaction
- **Progress bar fill**: `transition-[width] duration-300 ease-out` saat angka terpakai atau kuota berubah.
- **Kemunculan form kuota di `UserFormModal`**: `animate-card-enter` (250ms `ease-out`) saat role diubah ke `Admin`.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` menonaktifkan transisi & animasi (`motion-reduce:transition-none`).

## Signature Detail
- **Semantic Threshold Meter (`tabular-nums`)**: Bilah kuota otomatis bergeser warna secara semantik — hijau (`#155E3B`) saat aman (< 80%), amber (`#D97706`) saat mendekati penuh (80%–99%), dan merah (`#DC2626`) saat penuh/terlampaui (≥ 100%) — disertai ikon & teks status agar tidak pernah mengandalkan warna saja.

## Microcopy (ID & EN)
| Kunci | Teks (ID) | Teks (EN) |
|---|---|---|
| `quota.title` | Kuota User Aktif | Active User Quota |
| `quota.unlimited` | Tanpa Batas (Unlimited) | Unlimited |
| `quota.remaining` | Sisa {count} slot | {count} slots remaining |
| `quota.full` | Kuota user aktif sudah penuh ({used}/{max}). Nonaktifkan user lama atau hubungi SuperAdmin untuk menambah kuota. | Active user quota is full ({used}/{max}). Deactivate an existing user or contact SuperAdmin to increase quota. |
| `quota.exceeded` | Pemakaian aktif ({used}) melebihi kuota ({max}). Penambahan/pengaktifan user dibatasi. | Active usage ({used}) exceeds quota ({max}). Creating or activating users is restricted. |
| `quota.fieldLabel` | Batas Kuota User Aktif | Active User Quota Limit |
| `quota.unlimitedToggle` | Tanpa batas kuota (Unlimited) | Unlimited user quota |
| `quota.hint` | Hanya user berstatus aktif yang dihitung. Isi 0 jika Admin belum diizinkan membuat user. | Only active users are counted. Set 0 to block user creation. |
| `quota.updateAction` | Ubah Kuota | Update Quota |
| `quota.updateSuccess` | Kuota user Admin berhasil diperbarui | Admin user quota updated successfully |

## Responsif
- **Mobile (`375px`)**: `QuotaMeter` menumpuk vertikal (judul + badge di baris atas, angka + progress bar di bawah); kolom Kuota di tabel `UsersPage` tetap terbaca lewat `overflow-x-auto` yang sudah ada.
- **Tablet (`768px`)**: Header `QuotaMeter` sejajar horizontal (`flex-row justify-between`).
- **Desktop (`1280px+`)**: Tata letak penuh dengan ruang lega; pada `UserDetailPage` statistik `Terpakai | Maksimal | Sisa` tampil 3 kolom sejajar.

## Aksesibilitas
- Progress bar memakai atribut ARIA `role="progressbar"`, `aria-valuenow`, `aria-valuemin={0}`, `aria-valuemax`.
- Warna status selalu dipasangkan dengan teks angka dan ikon/label status (kontras teks ≥ 4.5:1 terhadap latar `#FFFFFF` / `#EDF4F0`).
- Seluruh kontrol (`Switch`, `Input`, `Button`) mendukung navigasi keyboard (`focus-visible:ring-2`) dan target sentuh minimal `44px` pada tombol aksi.

## Catatan untuk Architect & Software Engineer
- Pada mode `standalone`, backend mengembalikan `systemMode: 'standalone'` dan `isSuperAdmin(user)` di FE harus bernilai `true` untuk role `Admin` (sehingga seluruh fitur manajemen user/role terbuka penuh tanpa kuota).
- Tidak diperlukan token CSS baru di `src/index.css`; semua warna sudah tercakup oleh `--color-primary`, `--color-secondary`, `--color-danger`, `--color-border`, dan `--color-surface`.
