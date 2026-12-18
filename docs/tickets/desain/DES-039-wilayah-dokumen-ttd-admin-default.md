# DES-039: Spesifikasi UI Wilayah Perusahaan, Dokumen Paraf/TTD & Tab Kategori, serta Indikator Admin Default

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | PM-002 |
| Dari | PM (PM-002) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 10:56 |

## Tugas
Menyusun spesifikasi UI (`UI-036`) untuk:
1. `CompanyProfilePage`: input berjenjang Provinsi, Kabupaten/Kota, Kecamatan, Desa/Kelurahan (`<Select>`), Kode Pos, serta tombol sinkronisasi wilayah (`AC-1`).
2. `EmployeeDocumentsPage`: tab per kategori dokumen, upload & pemilih aktif `Paraf & Tanda Tangan` (`PNG`/`JPEG`), penghapusan teks `(opsional)` pada Tanggal Kadaluarsa, serta tampilan lock read-only untuk dokumen inputan Admin bagi pegawai non-Admin (`AC-2`).
3. `UsersPage` / `UserDetailPage`: indikator `Admin Bawaan` yang terlindungi (`AC-3`).

## Referensi
- Requirement: [REQ-002](../../../hr-backend/docs/requirements/REQ-002-wilayah-dokumen-admin-websocket.md)
- Tiket induk: [PM-002](../../../hr-backend/docs/tickets/pm/PM-002-wilayah-dokumen-admin-websocket.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — semua sudah dikonfirmasi di `PM-002` / `REQ-002` | Ikuti `AC-1`, `AC-2`, `AC-3` dan design system Tailwind yang ada | `REQ-002` |

## Kriteria Selesai
- [x] `docs/design/UI-036-wilayah-dokumen-ttd-admin-default.md` selesai dan terdaftar di `docs/design/_index.md`.
- [x] Tiket `ARC-007` dibuat (`open`) untuk Architect.
- [x] Tidak ada file code yang diubah oleh Designer.

## Checklist Pengerjaan
- [x] Audit `CompanyProfilePage.tsx`, `EmployeeDocumentsPage.tsx`, `UsersPage.tsx`.
- [x] Tulis `UI-036` dan daftarkan di `docs/design/_index.md`.
- [x] Buat tiket `ARC-007` (`open`), tutup `DES-039`.

## Log Progres
- 2026-12-15 10:58 — `UI-036` disetujui & `ARC-007` dibuat (`open`). `DES-039` ditutup `done`.
- 2026-12-15 10:56 — Tiket dibuat (`open`) dari `PM-002`.

## Hasil
- Ringkasan: Spesifikasi `UI-036` untuk input wilayah berjenjang, tab & upload Paraf/TTD PNG/JPEG + lock dokumen Admin, serta indikator Admin Bawaan.
- Artefak: `docs/design/UI-036-wilayah-dokumen-ttd-admin-default.md`
- Verifikasi: n/a — dokumen desain
- Handoff: `ARC-007` (hr-backend)
