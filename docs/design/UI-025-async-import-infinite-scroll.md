# UI-025: Import Excel Asinkron (Progress Worker, Infinite Scroll, Server Search) & Fix Dropdown Role

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-026 (Lanjutan UI-024) |
| Tiket | DES-026 |
| Update | 2026-12-09 |

## Tujuan & Pengguna
- **Pengguna**: Admin HR & SuperAdmin saat mengimpor data pegawai atau absensi dalam jumlah besar (ratusan hingga ribuan baris) tanpa membuat browser lambat.
- **Perbaikan**: Memastikan dropdown *Role Default Akun Baru* pada modal import pegawai selalu menampilkan seluruh role yang tersedia.

## Arah Kreatif & Eksplorasi
- **Konsep visual**: *"Antrean Transparan & Aliran Tanpa Batas"* — admin melihat progres pemrosesan worker secara langsung (persentase & status), lalu menelusuri seluruh baris hasil parsing lewat *search* dan *infinite scroll* yang mulus.
- **Konsep yang dieksplorasi**:
  - **A (Dipilih)**: Progress bar terpadu di dalam `Modal` + toolbar *SearchInput* & filter `<Select>` + tabel *infinite scroll* (memuat 30 baris/halaman via `IntersectionObserver`).
  - **B (Ditolak)**: Paginasi tombol Next/Prev klasik — terasa lambat saat admin ingin memindai cepat ratusan nama pegawai.

## User Flow
```mermaid
flowchart TD
  A[Upload .xlsx] --> B[POST /import/preview -> 202 jobId]
  B --> C[Modal State: Processing Bar + Polling Job]
  C -- failed --> D[AlertBanner error + tombol Coba Lagi]
  C -- ready --> E[Tampil KPI + SearchInput + Filter Select + Infinite Scroll Table]
  E --> F[Scroll ke bawah -> load page berikutnya 30 baris]
  E --> G[Ketik Search -> debounce 300ms -> reset page 1 & query Redis]
  E --> H[Klik Terapkan -> POST /import/apply -> Polling Apply Progress -> Toast Sukses]
```

## Komponen & State
- **Processing State**: Ikon beranimasi + progress bar (`bg-primary`, transisi `duration-300 ease-out`) + teks status (`"Mengunggah file..."`, `"Worker memproses baris Excel..."`, `"Menyimpan data..."`).
- **Toolbar Preview**:
  - `SearchInput` (debounce 300ms) mencari nama/NIP/NIK secara server-side di Redis.
  - `<Select>` filter status:
    - Pegawai: `Semua Baris`, `Master Baru (Auto-create)`, `Dengan Peringatan`
    - Absensi: `Semua Pegawai`, `Perlu Mapping`, `Tanpa Akun User`, `Sudah Cocok`
- **Infinite Scroll Table**:
  - Kontainer `max-h-[45vh] overflow-auto` dengan elemen sentinel `<div ref={sentinelRef} />` di bagian bawah.
  - Saat sentinel terlihat dan `hasMore && !isFetchingMore`, tampilkan 2–3 baris `Skeleton` lalu append `items`.
- **Dropdown Role Default**: Memastikan `ensureMastersLoaded()` dipanggil saat tombol Import Excel ditekan agar `roles` terisi penuh.

## Responsif & Aksesibilitas
- Mobile (`375px`): `SearchInput` dan filter `<Select>` tersusun vertikal (`flex-col sm:flex-row`).
- `aria-live="polite"` pada teks status progress worker.
