# SE-040: Implementasi UI Approval Berbasis Jabatan, Pengaturan Approval, Jadwal Shift Saya, Custom Date/Time Picker, Location Preview, & PDF Preview Lebar

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-019 |
| Dari | Architect (ARC-016) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 11:55 |

## Tugas
Mengimplementasikan seluruh 6 poin UI & integrasi API pada `hr-frontend` sesuai [UI-019](../../design/UI-019-approval-shift-picker-preview.md) dan [ADR-012](../../adr/ADR-012-approval-berbasis-jabatan-dan-shift-saya.md):
1. Tambah `MENU_SHIFT_SAYA = 407` & `MENU_PENGATURAN_APPROVAL = 408` di `src/data/permissions.data.ts`, i18n (`id.ts`, `en.ts`), `Sidebar.tsx`, dan `App.tsx`.
2. Tambah atom `DatePicker` & `TimePicker` custom (portal `z-[60]`, selaras `Input`/`Select`) dan ganti seluruh `<Input type="date">` / `<Input type="time">` di semua halaman.
3. Tambah organism `LocationPreviewModal` (`react-leaflet`) dan ganti seluruh link koordinat `target="_blank"` di `AttendanceLogPage` (dan lokasi lainnya) agar membuka modal in-app.
4. Perlebar `Modal.tsx` (`size="xl"` → `max-w-5xl`) dan terapkan di `FilePreviewModal.tsx`.
5. Buat halaman `ApprovalSettingsPage.tsx` (`/attendance/approval-settings`) dan `MyShiftPage.tsx` (`/attendance/my-shifts`).
6. Integrasikan `getMyApprovalPermissionsApi()` pada `AttendanceLogPage`, `LeaveRequestPage`, dan `OvertimePage` sehingga pegawai berjabatan approver melihat panel approval penuh, sedangkan pegawai biasa di Absensi hanya melihat informasi pengajuan & daftar ajuan terakhir miliknya.

## Referensi
- Desain: [UI-019](../../design/UI-019-approval-shift-picker-preview.md)
- ADR: [ADR-012](../../adr/ADR-012-approval-berbasis-jabatan-dan-shift-saya.md)
- Tiket Induk: [DES-019](../desain/DES-019-approval-shift-picker-preview.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Seluruh 4 keputusan klarifikasi | Dicatat di `DES-019` | user |

<!-- Level: penuh -->

## Kriteria Selesai
- [x] Seluruh 6 poin terimplementasi sesuai `UI-019` & `ADR-012`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.
- [x] Tiket ditutup `done` sesuai aturan `project.md` (QC & unit test diabaikan).

## Checklist Pengerjaan
- [x] Update `permissions.data.ts`, `i18n`, `attendance.schema.ts`, `attendance.api.ts`.
- [x] Buat atom `DatePicker.tsx` & `TimePicker.tsx`, serta organism `LocationPreviewModal.tsx`, dan perlebar `Modal.tsx` + `FilePreviewModal.tsx`.
- [x] Buat `ApprovalSettingsPage.tsx` & `MyShiftPage.tsx`, daftarkan di `Sidebar.tsx` & `App.tsx`.
- [x] Update `AttendanceLogPage.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx` untuk approval berbasis jabatan & location preview.
- [x] Ganti semua native `type="date"` / `type="time"` di 10 halaman dengan `DatePicker` / `TimePicker`.
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`.

## Log Progres
- 2026-12-08 11:50 — Selesai: `npm.cmd run typecheck` & `npm.cmd run build` (`tsc --noEmit && vite build`) lulus 0 error. Ditutup oleh Software Engineer sesuai `project.md`.
- 2026-12-08 11:55 — Tiket `SE-040` dibuat dari `ARC-016` dan langsung dikerjakan oleh Software Engineer.

## Hasil
- Ringkasan: Implementasi 6 poin lengkap (Approval berbasis jabatan pada WFA/Cuti/Lembur, halaman Pengaturan Approval, submenu Jadwal Shift Saya, custom `DatePicker` & `TimePicker`, `LocationPreviewModal` in-app, serta `FilePreviewModal` `size="xl"`).
- Artefak: `DatePicker.tsx`, `TimePicker.tsx`, `LocationPreviewModal.tsx`, `Modal.tsx`, `FilePreviewModal.tsx`, `ApprovalSettingsPage.tsx`, `MyShiftPage.tsx`, `Sidebar.tsx`, `App.tsx`, dan pembaruan 10 halaman.
- Verifikasi: `npm.cmd run typecheck` (0 error) & `npm.cmd run build` (0 error, 625ms).
- Handoff: Ditutup oleh Software Engineer (sesuai `project.md`: QC & unit test diabaikan).
