# UI-015: Sinkronisasi Tambah Pegawai dengan Pembuatan Akun User & Kuota

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-015 |
| Tiket | DES-015 |
| Update | 2026-12-06 |

## Tujuan & Pengguna
Memudahkan Admin HR / SuperAdmin saat menambahkan pegawai baru di `EmployeesPage` agar **dalam satu langkah** pegawai tersebut langsung mendapatkan akun login (`User`), tanpa harus berpindah ke halaman `Users` lalu menautkan ulang secara manual.

## Arah Kreatif
- **Konsep visual:** Seksi *"Akun Login Pegawai"* yang terintegrasi rapi di bagian bawah modal Tambah Pegawai sebagai panel berkontras halus (`bg-surface/60`, border `border-border`, radius `rounded-2xl`), dengan switch toggle sebagai pemicu utama dan indikator kuota user yang jujur di tempat.
- **Mood:** Efisien, terpadu, jelas, bebas friksi.
- **Referensi:** Pola form modal `UserFormModal.tsx` (password + toggle show/hide, `Select` role) & `Switch` atom (`src/components/atoms/Switch.tsx`).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A. Panel Toggle Terpadu di Modal Tambah Pegawai | Seksi khusus di bawah grid data pegawai dengan `Switch` "Buat akun login sekaligus" (ON by default). Saat ON menampilkan field Username (auto-fill NIP), Password (+ generator), dan Role (`User` default). Saat OFF menampilkan dropdown "Tautkan ke User Eksisting (Opsional)". | 1 klik selesai; fleksibel untuk pegawai tanpa akun atau akun eksisting; jelas pemisahannya antara data HR dan kredensial login. | Modal sedikit lebih tinggi saat mode Tambah. | **Dipilih** — sesuai keputusan user (`1a`) dan konsisten dengan `Modal size="lg"`. |
| B. Wizard 2 Langkah (Data Pegawai → Data Akun) | Stepper 2 halaman di dalam modal. | Mengurangi kepadatan vertikal. | Menambah klik dan memperlambat input harian HR. | Ditolak — friksi lebih tinggi. |

## User Flow
```mermaid
flowchart TD
  A[Klik Tambah Pegawai] --> B[Modal Tambah Pegawai terbuka]
  B --> C{Cek Kuota User SaaS}
  C -- Tersedia / Standalone --> D[Switch 'Buat akun login' ON by default]
  C -- Kuota User Penuh --> E[Tampilkan AlertBanner kuota user penuh; Switch tetap bisa dimatikan untuk buat pegawai tanpa akun]
  D --> F[Isi NIP -> Username terisi otomatis lowercase, bisa diedit]
  F --> G[Isi/Generate Password + Pilih Role default User]
  G --> H[Klik Simpan]
  H --> I{Validasi FE & BE}
  I -- Sukses --> J[Tutup modal, refresh list pegawai & user quota]
  I -- Error konflik/kuota --> K[Tampilkan AlertBanner error di modal]
```

## Layout & Wireframe
Pada `Modal size="lg"` (khusus mode **Tambah Pegawai**; pada mode **Edit Pegawai** tetap mempertahankan dropdown *Tautkan ke User* seperti saat ini, plus catatan bila status diubah ke `inactive` akun terkait ikut dinonaktifkan):

```text
+-------------------------------------------------------------------+
| Tambah Pegawai                                                [X] |
+-------------------------------------------------------------------+
| [NIP *]                       | [Nama Lengkap *]                  |
| [Email]                       | [No. Telepon]                     |
| [Departemen]                  | [Jabatan]                         |
| [Lokasi]                      | [Tanggal Bergabung *]             |
| [Status Kepegawaian *]        |                                   |
+-------------------------------------------------------------------+
| +-- Panel Akun Login (bg-surface/60 border rounded-2xl p-4) ----+ |
| | [Icon UserPlus] Buat Akun Login Sekaligus        [Switch: ON] | |
| | Pegawai langsung bisa login ke sistem dengan kredensial ini.  | |
| | (Bila SaaS & kuota user penuh: AlertBanner warning ringkas)   | |
| |                                                               | |
| | [Username * (auto dari NIP)]  | [Role * (default: User)]      | |
| | [Password *  (eye) (Generate)]                                | |
| +---------------------------------------------------------------+ |
| (Jika Switch OFF: tampilkan Select "Tautkan ke User Eksisting")   |
+-------------------------------------------------------------------+
|                                          [Batal]  [Simpan]        |
+-------------------------------------------------------------------+
```

## Komponen
| Komponen | Level | Baru/Pakai ulang | Varian | Ukuran/Spacing | Tipografi | Warna (token) |
|---|---|---|---|---|---|---|
| `Modal` | organism | Pakai ulang | `size="lg"` | `p-6`, `space-y-4` | `font-display` | `bg-white` |
| `Switch` | atom | Pakai ulang | default | — | — | `bg-primary` saat ON |
| `FormField` + `Input` | molecule/atom | Pakai ulang | default | `h-11 rounded-xl` | `text-sm` | `border-border` |
| `Select` | atom | Pakai ulang | searchable (Role & User) | `h-11` | `text-sm` | `border-border` |
| `Button` | atom | Pakai ulang | `ghost` (`size="sm"`) untuk Generate Password | `h-8 px-2.5 text-xs` | `text-xs font-semibold` | `text-primary` |
| `AlertBanner` | molecule | Pakai ulang | `warning` / `error` | `rounded-xl p-3` | `text-xs` | `bg-warning/10` / `bg-danger/10` |

## State & Interaksi
| Elemen | Default | Interaksi / Perubahan | Disabled / Error |
|---|---|---|---|
| `Switch` Buat Akun | `true` saat modal Tambah dibuka | Toggle `true`/`false`; saat `false`, field Username/Password/Role disembunyikan dan `Select` User Eksisting ditampilkan | Disabled saat `isSaving` |
| Input `Username` | Auto-fill dari `nip.trim().toLowerCase()` selama user belum mengedit manual field username (`isUsernameDirty = false`) | Begitu user mengetik di field Username, `isUsernameDirty = true` sehingga perubahan NIP tidak menimpa editan user | Required saat Switch ON |
| Input `Password` | Kosong (atau bisa klik tombol **Generate** untuk mengisi 12 karakter acak aman) | Tombol ikon mata (`Eye`/`EyeOff`) untuk toggle `text`/`password`; tombol `Generate` mengisi password acak | Required (min 6 karakter) saat Switch ON |
| `Select` Role | Otomatis memilih role bernama `'User'` (case-insensitive) dari daftar role yang boleh dipilih | User dapat mengganti ke role lain yang diizinkan (mis. `Staff`) | Required saat Switch ON |
| Kuota User Penuh (SaaS) | Jika `user.quotaInfo?.isExceeded` bernilai `true` | Tampilkan `AlertBanner` peringatan di dalam panel akun; user tetap dapat mematikan Switch untuk membuat pegawai tanpa akun | Submit ditolak BE jika kuota user penuh & Switch ON |
| Edit Pegawai (`inactive`) | Saat `editing !== null` dan `status === 'inactive'` serta `editing.idUser` ada | Tampilkan catatan informatif singkat: *"Mengubah status ke Nonaktif akan menonaktifkan akun login terkait."* | — |

## Motion & Micro-interaction
- Transisi halus (`transition-all duration-200 ease-out`, menghormati `prefers-reduced-motion`) saat panel field akun login berganti dengan `Select` User Eksisting.
- Tombol `Generate` memberi umpan balik langsung dengan mengisi field password dan membuka preview (`showPassword = true`) agar admin bisa langsung menyalin password awal tersebut.

## Signature Detail
- **Auto-sync Username dari NIP tanpa mengganggu edit manual:** mengetik NIP `EMP-001` langsung mengisi username `emp-001` secara real-time, namun berhenti menimpa begitu admin menyentuh field Username.

## Microcopy (`id` & `en`)
| Kunci (`t.hrMod.*`) | Indonesia (`id`) | English (`en`) |
|---|---|---|
| `createAccountToggle` | Buat Akun Login Sekaligus | Create Login Account Simultaneously |
| `createAccountHint` | Pegawai langsung dibuatkan akun untuk login ke aplikasi. | Employee will immediately get a login account. |
| `accountUsernameLabel` | Username Akun | Account Username |
| `accountPasswordLabel` | Password Awal | Initial Password |
| `accountRoleLabel` | Role Akun | Account Role |
| `generatePassword` | Acak | Generate |
| `userQuotaFullCreateHint` | Kuota akun user Anda sudah penuh. Matikan opsi ini untuk menambah pegawai tanpa akun login. | Your user account quota is full. Turn this off to add an employee without a login account. |
| `inactiveWillDisableUser` | Mengubah status ke Nonaktif akan menonaktifkan akun login terkait. | Setting status to Inactive will disable the linked login account. |

## Responsif
- **Mobile (`375px`):** Grid form 1 kolom (`grid-cols-1`), header panel switch dan tombol Generate tetap mudah disentuh (≥ 36–44px).
- **Tablet & Desktop (`768px`, `1280px+`):** Grid 2 kolom (`sm:grid-cols-2`) di dalam `Modal size="lg"` sehingga modal tetap ringkas dan tidak memanjang berlebihan.

## Aksesibilitas
- `Switch` memiliki `aria-label` / `aria-labelledby` yang jelas; tombol Eye/EyeOff memiliki `aria-label`; error dari backend ditampilkan via `AlertBanner` di dalam modal agar langsung terbaca.
