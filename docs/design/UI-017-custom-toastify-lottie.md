# UI-017: Custom Toast Notification (`react-toastify`) dengan Ikon Animasi Lottie (`lottie-react`)

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-017 |
| Tiket | DES-017 |
| Update | 2026-12-06 |

## Tujuan & Pengguna
Memberikan umpan balik visual yang langsung terlihat, responsif, dan berkarakter pada setiap aksi pembuatan, pembaruan, penghapusan, peringatan, dan approval di seluruh aplikasi tanpa tersembunyi di balik modal atau scroll halaman.

## Desain Visual Custom Toast
- **Posisi:** `top-right` (desktop) dengan padding aman dari tepi (`top-4 right-4`), auto-close `3800ms`, `pauseOnHover`, `closeOnClick`, maksimal `4` toast menumpuk.
- **Bentuk & Token:**
  - Container: `rounded-2xl border bg-white/95 backdrop-blur-md shadow-lg px-4 py-3.5 text-neutral font-sans` (tanpa sudut lancip).
  - Varian border & progress bar:
    - **Success:** aksen `#10B981` (`border-tertiary/35`), progress bar `bg-tertiary`.
    - **Error:** aksen `#DC2626` (`border-danger/35`), progress bar `bg-danger`.
    - **Warning:** aksen `#D97706` (`border-secondary/35`), progress bar `bg-secondary`.
    - **Info:** aksen `#155E3B` (`border-primary/35`), progress bar `bg-primary`.
- **Ikon Animasi Lottie (`lottie-react`):**
  - Ukuran `32px × 32px` (`h-8 w-8 shrink-0`), `loop={false}`, `autoplay={true}` agar animasi bermain sekali secara elegan saat toast muncul.
  - 4 file JSON vektor lokal di `src/assets/lottie/`:
    - `success.json` — lingkaran & centang animasi hijau (`#10B981`).
    - `error.json` — lingkaran & silang animasi merah (`#DC2626`).
    - `warning.json` — segitiga/lingkaran & tanda seru animasi amber (`#D97706`).
    - `info.json` — lingkaran & huruf `i` animasi hijau primer (`#155E3B`).
- **Aksesibilitas:** Kontras teks `text-neutral` (`#13231B`) di atas `bg-white/95` memenuhi WCAG AA; `role="alert"` otomatis dari `react-toastify`.
