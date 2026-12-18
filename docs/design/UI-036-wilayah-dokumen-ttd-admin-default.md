# UI-036: Wilayah Perusahaan, Dokumen Paraf/TTD & Tab Kategori, serta Indikator Admin Default

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | REQ-002 (AC-1, AC-2, AC-3) |
| Tiket | DES-039 |
| Update | 2026-12-15 |

## Tujuan & Pengguna
Memberikan pengalaman input alamat administratif perusahaan yang akurat (tanpa salah ketik), pengelolaan dokumen pegawai yang rapi per kategori termasuk multi-paraf/TTD dengan pilihan aktif, kejelasan label wajib (`*`) vs opsional, perlindungan dokumen Admin, serta kejelasan status Admin Bawaan.

## Arah Kreatif
- Konsep visual: Bersih, terstruktur, dan konsisten dengan design system Tailwind HR Apps (`#155E3B` primary, `#D97706` secondary, `#10B981` tertiary).
- Mood: Terpercaya, rapi, presisi, informatif.

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A — Cascading `<Select>` + `Tabs` Kategori + Badge Lock/Default | Menggunakan komponen `<Select>` berjenjang di `CompanyProfilePage`, `<Tabs>` kategori di `EmployeeDocumentsPage`, dan `<Badge>`/`Lock` di dokumen & user | 100% konsisten dengan `project.md` (wajib `<Select>` untuk opsi & `Tabs` untuk kategori) | Memerlukan reset pilihan anak saat induk wilayah berubah | **Dipilih** |
| B — Input teks bebas + filter dropdown | Input manual wilayah dan dropdown kategori | Cepat dibuat | Rawan typo wilayah dan kategori dokumen kurang terlihat | Ditolak |

## User Flow
```mermaid
flowchart TD
  A[Admin buka Profil Perusahaan] --> B[Pilih Provinsi]
  B --> C[Load & pilih Kabupaten/Kota]
  C --> D[Load & pilih Kecamatan]
  D --> E[Load & pilih Desa/Kelurahan -> Kode Pos terisi otomatis/dapat dipilih]
  E --> F[Simpan Profil Perusahaan]
```

## Layout & Wireframe
1. **`CompanyProfilePage`**:
   - Di bawah/dalam blok Alamat Perusahaan, susun grid 2 kolom (`grid-cols-1 sm:grid-cols-2 gap-4`):
     - `Provinsi` (`<Select isSearchable>`)
     - `Kabupaten / Kota` (`<Select isSearchable>`, disabled jika Provinsi kosong)
     - `Kecamatan` (`<Select isSearchable>`, disabled jika Kab/Kota kosong)
     - `Desa / Kelurahan` (`<Select isSearchable>`, disabled jika Kecamatan kosong)
     - `Kode Pos` (`<Input>` / terisi otomatis saat Desa dipilih, tetap dapat disesuaikan)
     - `Alamat Lengkap (Jalan / Gedung / RT-RW)` (`<Input>` / `<Textarea>`)
   - Header/toolbar kartu Alamat menampilkan status jumlah data wilayah & tombol sekunder `Sinkronkan Wilayah` (dengan konfirmasi `ConfirmDialog`).
2. **`EmployeeDocumentsPage`**:
   - Di atas tabel dokumen, tampilkan `Tabs` (`Semua`, `Kontrak`, `Identitas (KTP)`, `Sertifikat`, `NPWP`, `Paraf & TTD`, `Lainnya`) dengan jumlah item per tab bila tersedia.
   - Pada modal Tambah/Edit Dokumen:
     - Kategori menyertakan `Paraf & Tanda Tangan` (`signature`).
     - Saat kategori = `signature`:
       - Input file menerima hanya `.png,.jpg,.jpeg` (`image/png,image/jpeg`) dengan keterangan `"Format PNG/JPEG (latar transparan disarankan)"`.
       - Tampilkan toggle/checkbox `"Jadikan Paraf/TTD Aktif"` (hanya 1 `signature` aktif per pegawai; mengaktifkan baru otomatis menonaktifkan yang lama).
     - Label `Tanggal Kadaluarsa`: hapus teks `(opsional)` di mana pun ia muncul (`Tanggal Kadaluarsa`, tanpa `*`). Hanya field wajib yang memakai `*`.
   - Pada baris tabel dokumen:
     - Jika `category === 'signature'`, tampilkan preview thumbnail kecil + badge `Aktif` (`variant="primary"`) atau tombol aksi `Jadikan Aktif` (bila belum aktif).
     - Jika dokumen memiliki `source === 'admin'` dan user login adalah pegawai non-Admin: tampilkan badge `Input Admin` + ikon gembok `Lock`, sembunyikan tombol Edit & Hapus (hanya tombol Preview/Unduh).
3. **`UsersPage` / `UserDetailPage`**:
   - Akun dengan `isSystemDefault === true` menampilkan `<Badge variant="primary">Admin Bawaan</Badge>`.
   - Bagi Admin non-default, tombol Edit/Nonaktifkan/Hapus/Ubah Role pada baris Admin Bawaan dinonaktifkan/disembunyikan dengan tooltip `"Admin bawaan sistem tidak dapat diubah"`.

## State & Interaksi
| Elemen | Default | Loading | Empty | Error | Sukses |
|---|---|---|---|---|---|
| Cascading Wilayah `<Select>` | Placeholder `Pilih ...` | Spinner di dalam `<Select>` | `Belum ada data wilayah — klik Sinkronkan Wilayah` | Toast error / `AlertBanner` | Terpilih + kode pos terisi |
| Tab Kategori Dokumen | Tab `Semua` aktif | Skeleton baris tabel | `EmptyState` spesifik kategori | `AlertBanner` | Filter tabel langsung diperbarui |
| Toggle Aktif Paraf/TTD | Badge `Nonaktif` + tombol `Aktifkan` | Tombol disabled | `n/a` | Toast error | Badge berubah menjadi `Aktif` + toast sukses |

## Motion & Micro-interaction
- Transisi halus `transition-colors duration-150` pada tab kategori, badge aktif, dan `<Select>`. Hormati `prefers-reduced-motion`.

## Signature Detail
- Auto-fill **Kode Pos** seketika saat **Desa/Kelurahan** dipilih, serta preview mini **Paraf/TTD** langsung di baris tabel dengan badge `Aktif`.

## Microcopy
| Kunci | Teks |
|---|---|
| Tombol sync wilayah | `Sinkronkan Wilayah` |
| Kategori TTD | `Paraf & Tanda Tangan` |
| Hint file TTD | `Hanya file PNG atau JPEG (disarankan latar transparan).` |
| Label kadaluarsa | `Tanggal Kadaluarsa` |
| Badge lock dokumen | `Terkunci (Input Admin)` |
| Badge Admin bawaan | `Admin Bawaan` |

## Responsif & Aksesibilitas
- Mobile (375px): Grid wilayah 1 kolom; `Tabs` kategori horizontal scroll (`overflow-x-auto`); tombol tetap target sentuh ≥ 44px.
- Kontras WCAG AA, ikon `Lock`/`Shield` disertai teks/aria-label.
