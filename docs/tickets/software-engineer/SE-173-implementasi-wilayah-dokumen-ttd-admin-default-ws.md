# SE-173: Implementasi UI Wilayah Perusahaan, Dokumen Paraf/TTD & Tab Kategori, Admin Default, & WebSocket Client

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | PM-002 |
| Dari | Architect (ARC-007) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 11:00 |

## Tugas
Implementasikan UI sesuai [UI-036](../../design/UI-036-wilayah-dokumen-ttd-admin-default.md) dan [ADR-008](../../../hr-backend/docs/adr/ADR-008-wilayah-ttd-admin-default-websocket.md):
1. `CompanyProfilePage`: cascading `<Select>` Provinsi → Kab/Kota → Kecamatan → Desa/Kelurahan → Kode Pos + tombol `Sinkronkan Wilayah`.
2. `EmployeeDocumentsPage`: `Tabs` per kategori, kategori `Paraf & Tanda Tangan` (`PNG`/`JPEG`, multi-file + aktifkan 1), hapus teks `(opsional)` di Tanggal Kadaluarsa, serta lock read-only untuk dokumen `source === 'admin'` bagi pegawai non-Admin.
3. `UsersPage` / `UserDetailPage`: tampilkan badge `Admin Bawaan` & proteksi tombol aksi bagi Admin non-default.
4. WebSocket client (`/api/ws`) dengan fallback polling otomatis untuk job progress & notifikasi real-time.

## Referensi
- Desain: [UI-036](../../design/UI-036-wilayah-dokumen-ttd-admin-default.md)
- Tiket BE terkait: `../hr-backend/docs/tickets/software-engineer/SE-127-implementasi-wilayah-dokumen-ttd-admin-ws.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — desain & kontrak sudah final di `UI-036` & `ADR-008` | Ikuti `UI-036` & `ADR-008` | `UI-036` & `ADR-008` |

## Kriteria Selesai
- [ ] `CompanyProfilePage`, `EmployeeDocumentsPage`, `UsersPage`, dan WebSocket client berfungsi sesuai `UI-036` & `AC-1..AC-4`.
- [ ] `npx.cmd tsc --noEmit` (file terkait) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [ ] Tahap 1: `CompanyProfilePage` + `settings.api.ts` / `settings.schema.ts` (wilayah berjenjang & sync).
- [ ] Tahap 2: `EmployeeDocumentsPage` + `employees.api.ts` / `employees.schema.ts` (tab kategori, `signature` + aktif, hapus `(opsional)`, lock Admin).
- [ ] Tahap 3: `UsersPage` / `UserDetailPage` + `users.schema.ts` (`isSystemDefault`).
- [ ] Tahap 4: WebSocket client (`src/main/lib/ws.ts`) terintegrasi ke `jobs.api.ts` & notifikasi dengan fallback polling.
- [ ] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup `SE-173`, dan commit.

## Log Progres
- 2026-12-15 11:00 — Tiket dibuat (`open`) dari handoff `ARC-007`.
