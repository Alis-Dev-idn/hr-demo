# SE-140: Tampilan Flowchart Horizontal (Kiri ke Kanan) dengan Scroll & Drag-Drop di Pengaturan Approval

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-139 |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 11:35 |

## Tugas
Mengubah daftar alur persetujuan pada `ApprovalSettingsPage.tsx` dari daftar vertikal menjadi tampilan **flowchart horizontal (kiri ke kanan)**:
1. `Pemohon` (tetap) di posisi paling kiri, diikuti panah penghubung (`ArrowRight`) dan kartu tiap penyetuju (`1..N`) berjajar ke kanan.
2. Kontainer mendukung scroll horizontal (`overflow-x-auto`) bila alur panjang.
3. Pertahankan drag-and-drop (`GripVertical` + pointer events `clientX` + indikator sisip kiri/kanan) dan navigasi keyboard (`ArrowLeft`/`ArrowRight`).

## Referensi
- Halaman terkait: `src/main/pages/settings/ApprovalSettingsPage.tsx`
- Tiket sebelumnya: [SE-139](SE-139-fix-state-jenis-dan-tabel-ceklis-infinite-approval.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Tidak ada celah memblokir — arah layout (kiri ke kanan), scroll horizontal, dan drag-drop sudah jelas. | Langsung dikerjakan dengan level `standar` | user |

<!-- Level: standar — perubahan layout & interaksi drag-drop horizontal pada ApprovalSettingsPage -->

## Kriteria Selesai
- [x] Daftar alur persetujuan tampil sebagai flowchart horizontal dari kiri ke kanan (`Pemohon` tetap → panah → penyetuju `1..N`).
- [x] Kontainer alur dapat di-scroll ke kiri/kanan (`overflow-x-auto`) saat item melebihi lebar layar.
- [x] Drag-and-drop pointer (`clientX`) dan keyboard (`ArrowLeft`/`ArrowRight`) berfungsi untuk mengubah urutan penyetuju.
- [x] `ApprovalSettingsPage.tsx` 0 error typecheck dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Tambah ikon `ArrowRight` dan sesuaikan `handleApproverPointerDown` (`clientX`) + `handleApproverKeyDown` (`ArrowLeft`/`ArrowRight`).
- [x] Ubah markup daftar penyetuju menjadi flowchart horizontal scrollable dengan kartu `shrink-0` dan panah penghubung.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, dan tutup tiket.

## Log Progres
- 2026-12-14 11:35 — Flowchart horizontal scrollable + drag-and-drop `clientX` selesai; `ApprovalSettingsPage.tsx` 0 error typecheck & `npx.cmd vite build` lulus; `CHANGELOG.md` diperbarui; tiket ditutup `done`.
- 2026-12-14 11:30 — Tiket dibuat dari permintaan langsung user (`kelas: fe`, `level: standar`).

## Hasil
- Tujuan: Ubah daftar alur persetujuan menjadi flowchart horizontal kiri ke kanan dengan scroll horizontal dan drag-drop.
- Kelas perubahan: fe
- Perubahan: `src/main/pages/settings/ApprovalSettingsPage.tsx` — kontainer `overflow-x-auto` dengan `Pemohon` (tetap) di kiri, `ArrowRight` penghubung, kartu penyetuju `w-60 shrink-0`, drag-and-drop pointer horizontal (`clientX`) dengan garis indikator kiri/kanan, serta keyboard `ArrowLeft`/`ArrowRight`.
- Kontrak/Data: n/a — format `ApprovalRuleItemDto` tetap.
- Verifikasi: `npm.cmd run typecheck 2>&1 | Select-String "ApprovalSettingsPage"` → 0 error; `npx.cmd vite build` → sukses (612ms). Global `npm.cmd run typecheck` masih gagal pada file lain di luar scope (`SE-137`).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-140`, `docs/tickets/_index.md`.
- Commit/versi: belum di-commit karena `npm.cmd run typecheck` global belum hijau (error pre-existing `SE-137`).
- Area berisiko untuk reviewer: -
- Keputusan & asumsi: Lebar kartu penyetuju diset `w-60 shrink-0` dan `Pemohon` `w-48 shrink-0` agar mudah digeser dan terbaca saat scroll horizontal.
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & tahap QC dilewati sesuai `project.md`).
