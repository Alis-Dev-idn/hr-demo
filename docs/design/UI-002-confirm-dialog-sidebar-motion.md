# UI-002: Komponen Reusable (Atomic), Confirm Dialog, & Animasi Sidebar

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | [REQ-001](../requirements/REQ-001-auth-dashboard-shell.md) (AC-9, AC-10) |
| Tiket | [DES-002](../tickets/desain/DES-002-atomic-confirm-sidebar-motion.md) |
| Update | 2026-12-02 |

## Tujuan & Pengguna
Meningkatkan keterpakaian ulang (*reusability*) dan kerapian hierarki komponen (`atoms`, `molecules`, `organisms`), menambahkan dialog konfirmasi yang dapat dipakai untuk aksi kritis (dimulai dari Logout), serta menghaluskan transisi buka/tutup Sidebar agar interaksi terasa responsif dan tidak kaku.

## Arah Kreatif
- **Konsep visual**: Konsisten dengan *organic botanical precision* pada `UI-001` — dialog konfirmasi mengapung lembut dengan aksen atas gradien atau ikon semantik, dan drawer sidebar meluncur halus dari kiri.
- **Mood**: Responsif, halus, aman, konsisten.
- **Referensi**: [UI-001](UI-001-auth-dashboard-shell.md) & `src/assets/img/colors.png`.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| **A. Reusable `ConfirmDialog` + Animated Slide Drawer** | Satu organism `ConfirmDialog` generik (varian `danger`/`primary`/`secondary`, props `title`, `message`, `confirmText`, `cancelText`, `isLoading`) + drawer sidebar selalu ter-render dengan transisi `translate-x` & `opacity` backdrop. | Bisa dipakai ulang di semua modul HR (hapus data, ubah status, logout), animasi 60fps tanpa flicker. | Perlu manajemen `aria-hidden` & `inert`/pointer-events saat drawer tertutup. | **Dipilih** — paling bersih dan sesuai kebutuhan jangka panjang. |
| **B. `window.confirm()` bawaan browser** | Dialog native OS. | Nol kode UI. | Kaku, tidak sesuai tema `colors.png`, tidak bisa dikustomisasi. | **Ditolak** — melanggar Uji Anti-Kaku. |

## Komponen Tambahan / Refactor (Atomic Design)
| Komponen | Level | Baru/Refactor | Deskripsi |
|---|---|---|---|
| `BrandLogo` | atom | Baru | Logo `logo.png` + opsional teks nama aplikasi dengan ukuran varian (`sm`, `md`, `lg`) |
| `Card` | atom | Baru | Kontainer kartu standar (`rounded-2xl border border-border bg-card`) dengan opsi `withAccentStrip` |
| `UserChip` | molecule | Baru | Pill profil ringkas (`username` + `Badge` peran) untuk Topbar/Header |
| `NavItem` | molecule | Baru | Item menu sidebar dengan state aktif/hover, ikon, dan target sentuh `h-11` |
| `ConfirmDialog` | organism | Baru | Modal konfirmasi reusable (`isOpen`, `variant`, `title`, `description`, `confirmLabel`, `cancelLabel`, `isLoading`, `onConfirm`, `onCancel`) |
| `WelcomeCard` | organism | Baru | Kartu sambutan dashboard (`username`, `email`, `roles`) |
| `EmptyWorkspaceCard` | organism | Baru | Kartu placeholder area kerja kosong |

## State & Motion
| Elemen | Pemicu | Properti | Durasi | Easing | Reduced motion |
|---|---|---|---|---|---|
| `Sidebar` drawer (mobile) | `isOpen` true/false | `transform: translateX(-100% -> 0)` | `300ms` | `cubic-bezier(0.22, 1, 0.36, 1)` (`ease-out`) | `motion-reduce:transition-none` |
| `Sidebar` backdrop | `isOpen` true/false | `opacity: 0 -> 1` | `250ms` | `ease-out` | `motion-reduce:transition-none` |
| `ConfirmDialog` panel | `isOpen` true | `opacity: 0 -> 1`, `scale(0.96 -> 1)` | `200ms` | `ease-out` | `motion-reduce:animate-none` |

## Microcopy (Kunci i18n Baru)
| Kunci | Indonesia | English |
|---|---|---|
| `common.cancel` | Batal | Cancel |
| `common.confirm` | Ya, Lanjutkan | Yes, Continue |
| `auth.logoutConfirm.title` | Konfirmasi Keluar | Confirm Sign Out |
| `auth.logoutConfirm.description` | Apakah Anda yakin ingin keluar dari sesi saat ini? | Are you sure you want to sign out of your current session? |
| `auth.logoutConfirm.confirm` | Ya, Keluar | Yes, Sign Out |

## Aksesibilitas
- `ConfirmDialog` memakai `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, serta menutup dengan tombol `Escape` (kecuali saat `isLoading`).
- Drawer mobile yang tertutup menggunakan `pointer-events-none` dan `aria-hidden={!isOpen}` agar tidak tertangkap tab keyboard.
