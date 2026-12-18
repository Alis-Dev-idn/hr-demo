# UI-007: Revisi Layout Matriks Permission Role & Default Accordion Tertutup

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-007 |
| Tiket | DES-007 |
| Update | 2026-12-03 |

## Tujuan & Pengguna
Admin / HR Manager yang mengelola hak akses Role pada tab **Role & Matriks** (`RolesPage` → `RoleMatrixPanel`). Perbaikan ini memastikan baris permission dengan nama panjang (mis. `102 MENU_STRUKTUR_ORGANISASI`) tetap rapi tanpa checkbox yang patah ke baris baru, sekaligus menjaga daftar grup modul tetap ringkas saat awal dibuka (tidak langsung terbuka semua).

## Arah Kreatif
- Konsep visual: Matriks kendali akses yang terstruktur presisi seperti lembar kendali tabular — setiap baris permission punya hierarki dua tingkat yang konsisten sehingga mata langsung memindai nama modul lalu aksi CRUD-nya.
- Mood: presisi, lapang, terstruktur, tenang.
- Referensi: Spesifikasi [UI-005](UI-005-rbac-accordion-dan-tema-hijau.md) & pola design system hijau (`#155E3B`, surface lembut).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| Layout 2-Baris Terstruktur + Default Collapsed | Memisahkan Baris 1 (identitas permission + badge + hapus) dan Baris 2 (4 checkbox CRUD dalam grid 2x2 mobile / 4-kolom sejajar desktop), serta default semua grup accordion tertutup | Nama panjang tidak pernah mematahkan checkbox; kolom CRUD lurus vertikal antar baris; tampilan awal ringkas | Sedikit menambah tinggi vertikal per baris (~16px) | Dipilih — langsung menjawab kebutuhan kerapian di mobile & desktop sesuai target user |

## Layout & Wireframe

### Mobile (`< 640px`)
```text
102  MENU_STRUKTUR_ORGANISASI              🗑
     [Submenu]
     ☐ CREATE          ☑ READ
     ☐ UPDATE          ☐ DELETE
```

### Desktop (`>= 640px`)
```text
102  MENU_STRUKTUR_ORGANISASI  [Submenu]   🗑
     ☐ CREATE   ☑ READ   ☐ UPDATE   ☐ DELETE
```

### Kondisi Awal Accordion
```text
[>] 100  MENU_PEGAWAI                   [-] Pilih semua
[>] 200  MENU_ABSENSI                   [ ] Pilih semua
```
- Semua grup modul default **tertutup** (`isExpanded = false`) saat awal dibuka maupun saat berpindah role.
- Pengecualian UX: jika user menambah permission baru lewat kontrol `+ Tambah Permission`, grup induk dari permission tersebut otomatis dibuka (`true`) agar item yang baru ditambahkan langsung terlihat.

## Komponen & Spesifikasi
| Bagian | Implementasi | Keterangan |
|---|---|---|
| Baris Item Permission | `flex flex-col gap-2.5 px-4 py-3.5 transition-colors hover:bg-surface/35` | Tetap gunakan `bg-surface/20` untuk `Menu Induk` dan `pl-8 sm:pl-10` untuk `Submenu` |
| Baris 1 (Identitas + Hapus) | `flex items-start justify-between gap-3 sm:items-center` | Tombol `Trash2` (`h-9 w-9 shrink-0`) tetap di kanan atas |
| Grup Kode + Nama + Badge | `flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5` | Di mobile badge `[Submenu]` berada di baris bawah nama; di desktop sejajar inline di kanan nama |
| Baris 2 (4 Checkbox CRUD) | `grid grid-cols-2 gap-x-4 gap-y-2.5 pl-8 sm:max-w-xl sm:grid-cols-4 sm:gap-x-6 sm:pl-9` | 2×2 di mobile, 4 kolom sejajar lurus di desktop |
| State `expandedGroups` | Default `{}` dan reset `{}` pada `useEffect([role])`; pembacaan `expandedGroups[group.parentCode] ?? false` | Hapus `useEffect` yang otomatis mengisi `true` untuk semua grup |

## State & Interaksi
- **Default**: Semua grup tertutup; klik header grup membuka/menutup accordion (`transition-transform duration-200` pada `ChevronDown`).
- **Hover / Focus**: Hover baris memberi tint `bg-surface/35`; tombol accordion & hapus memiliki `focus-visible:ring-2`.
- **Disabled / Read-only (`SuperAdmin` atau tanpa hak `UPDATE`)**: Checkbox nonaktif, tombol hapus & kontrol tambah permission disembunyikan.

## Aksesibilitas & Microcopy
- Target sentuh tombol hapus `h-9 w-9` dan label checkbox tetap mudah diklik.
- Tidak ada perubahan teks/microcopy i18n.
