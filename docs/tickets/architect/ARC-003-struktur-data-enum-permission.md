# ARC-003: Desain Struktur `src/data/` untuk Enum & Katalog User Permission

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-003 |
| Dari | Designer (DES-003) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 15:29 |

## Tugas
Merancang pemisahan enum user permission (`PermissionMenuCode`, `PermissionSubMenuCode`, `PermissionActionCode`, `PermissionResourceType`) dan `PERMISSION_CATALOG` ke folder `src/data/` di `hr-backend` (dengan re-export kompatibilitas mundur di `user.permission.model.ts` atau update import seluruh modul) serta penyiapan padanan `src/data/` di `hr-frontend`.

## Referensi
- Desain: [UI-003-katalog-menu-permission-hr.md](../../design/UI-003-katalog-menu-permission-hr.md)
- Tiket induk: [DES-003-katalog-menu-permission-hr.md](../desain/DES-003-katalog-menu-permission-hr.md)
- ADR index: [docs/adr/_index.md](../../adr/_index.md)

## Keputusan & Klarifikasi
Mengacu pada `DES-003`:
1. Target: `hr-backend/src/data/` dan `hr-frontend/src/data/`.
2. Isi: Semua enum permission + `PERMISSION_CATALOG`.
3. Daftar menu HR usulan (`UI-003`) tidak dimasukkan ke kode saat ini (menunggu filter user).

## Kriteria Selesai
- [x] Rancangan struktur folder `src/data/` dan batas dependensi terdokumentasi (beserta kompatibilitas mundur import).
- [x] Tidak ada file kode yang diubah oleh Architect.
- [x] Tiket handoff `SE-003` dibuat dengan langkah implementasi konkret.

## Checklist Pengerjaan
- [x] Baca dokumen arsitektur terkait (`docs/adr/_index.md`, `docs/route-map.md`, `04-stack-struktur.md`, `06-manajemen-konteks.md`, `11-format-dokumentasi.md`).
- [x] Tentukan lokasi & nama file di `hr-backend/src/data/` dan `hr-frontend/src/data/`.
- [x] Tulis ADR-002 untuk mendokumentasikan keputusan pemisahan ke `src/data/` di kedua repo.
- [x] Buat tiket `SE-003` lalu tutup `ARC-003`.

## Log Progres
- 2026-12-02 15:30 — `ADR-002` selesai dan didaftarkan di `docs/adr/_index.md`. Handoff ke Software Engineer (`SE-003`).
- 2026-12-02 15:29 — Tiket dibuat (`in-progress`) dari handoff `DES-003`. Memulai analisis struktur & bacaan wajib Architect.

## Hasil
- Ringkasan: Menetapkan struktur `src/data/permissions.data.ts` + `src/data/index.ts` di `hr-backend` dan `hr-frontend`, lengkap dengan re-export kompatibilitas mundur.
- Artefak: [ADR-002-pemisahan-enum-permission-ke-data.md](../../adr/ADR-002-pemisahan-enum-permission-ke-data.md)
- Verifikasi: n/a — dokumen arsitektur (`ADR-002`)
- Handoff: SE-003
