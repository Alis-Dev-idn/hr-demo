# SE-118: Batasi Lebar Search Desktop pada ResponsiveFilterBar & Lock Nama Pengguna pada Modal Catatan Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | SE-117 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:45 |

## Tugas
1. Perbaiki lebar `SearchInput` di `ResponsiveFilterBar.tsx` pada layar desktop agar tidak terlalu panjang melebar memenuhi seluruh card.
2. Perbaiki modal input catatan absensi (`AttendanceLogPage.tsx`) ketika dibuka dari baris pegawai (`not_logged` / `openLogModal(item)`): kunci (`readOnly`/`disabled`) input Pengguna dan Tanggal, serta tampilkan **nama pegawai** (bukan ID mentah yang baru berubah setelah diklik).

## Referensi
- Kode terkait: `src/components/organisms/ResponsiveFilterBar.tsx`, `src/pages/AttendanceLogPage.tsx`
- Tiket terkait: [SE-117](SE-117-global-responsive-filter-popup.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — penyebab ditemukan langsung di `ResponsiveFilterBar.tsx` dan `AttendanceLogPage.tsx` | Batasi search wrapper dengan `sm:max-w-xs md:max-w-sm`, dan pada `openLogModal(item)` simpan `lockedLogUserLabel` (nama pegawai) + render `<Input readOnly disabled />` serta `<DatePicker disabled />` | kode |

<!-- Level: mini — Penyesuaian lebar CSS `ResponsiveFilterBar` dan state label user pada `AttendanceLogPage`. -->

## Kriteria Selesai
- [x] Lebar `SearchInput` di `ResponsiveFilterBar.tsx` proporsional di desktop (`sm:max-w-xs md:max-w-sm`) dengan tombol `Filter` tepat di sebelahnya.
- [x] Saat membuka modal input catatan absensi dari baris pegawai (`openLogModal(item)`), kolom Pengguna terkunci (`readOnly`/`disabled`) dan langsung menampilkan nama pegawai, bukan ID.
- [x] Saat membuka `+ Tambah Catatan Manual` (`openLogModal()`), `AsyncSelect` menampilkan placeholder atau nama yang dipilih dengan benar tanpa menampilkan ID mentah.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Batasi lebar container search di `src/components/organisms/ResponsiveFilterBar.tsx`.
- [x] Perbarui `openLogModal` dan modal input catatan di `src/pages/AttendanceLogPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-118`.

## Log Progres
- 2026-12-12 12:45 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 12:43 — Tiket dibuat (`in-progress`), Level: mini.

## Hasil
- Tujuan: Memperbaiki lebar search desktop di `ResponsiveFilterBar` dan mengunci nama pengguna di modal catatan absensi.
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/ResponsiveFilterBar.tsx`, `src/pages/AttendanceLogPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: perbaikan lebar search & modal catatan absensi selesai dan build lulus.
