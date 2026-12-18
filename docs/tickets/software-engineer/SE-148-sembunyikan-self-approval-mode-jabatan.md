# SE-148: Sembunyikan Blok Penyetuju Pengganti Saat Jenis Penyetuju Adalah Jabatan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-147 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 14:45 |

## Tugas
Menyembunyikan blok **Penyetuju Pengganti (Saat Penyetuju Mengajukan Sendiri)** pada `ApprovalSettingsPage.tsx` ketika dropdown jenis berada pada **`Jabatan`** (hanya tampil pada mode **`Pegawai`**), serta mengosongkan `*SelfApprovalEmployeeIds` pada payload saat modul memakai mode `Jabatan`.

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-147](SE-147-filter-dan-exclude-self-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — blok Penyetuju Pengganti hanya tampil pada mode Pegawai. | Langsung dikerjakan dengan level `mini` | user |

<!-- Level: mini — kondisi render & payload bersih untuk mode Jabatan -->

## Kriteria Selesai
- [x] Blok **Penyetuju Pengganti** tidak tampil saat `activeFlowType === 'position'` (`Jabatan`) dan hanya tampil saat `activeFlowType === 'employee'` (`Pegawai`).
- [x] Saat Simpan pada mode `Jabatan`, `*SelfApprovalEmployeeIds` ikut dikosongkan di payload.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Bungkus blok Penyetuju Pengganti dengan `activeFlowType === 'employee'` dan kosongkan `selfKey` di `handleSubmit` untuk mode `position`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 14:45 — Blok Penyetuju Pengganti disembunyikan pada mode Jabatan; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; tiket ditutup `done`.
- 2026-12-14 14:40 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: mini`).

## Hasil
- Tujuan: Memastikan blok Penyetuju Pengganti hanya tampil pada mode Pegawai, bukan mode Jabatan.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (717ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-148`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
