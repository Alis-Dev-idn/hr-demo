# SE-216: Larang Backdate pada Form Pengajuan WFH/WFA, Cuti, dan Lembur

- **ID**: SE-216
- **Peran**: Software Engineer
- **Jenis**: requirement-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal Dibuat**: 2026-12-17
- **Tanggal Diperbarui**: 2026-12-17

---

## Ringkasan

Membatasi pemilih tanggal (`DatePicker` `min={today}`) serta menambahkan validasi sebelum submit pada form Pengajuan WFH/WFA, Cuti, dan Lembur agar tidak dapat memilih atau mengirim tanggal sebelum hari ini (backdate).

## Perubahan

- `src/main/pages/attendance/AttendanceLogPage.tsx`:
  - Menambahkan `min={todayStr}` pada `DatePicker` WFA/WFH serta validasi `wfaDate < today` pada `handleCreateWfa`.
- `src/main/pages/attendance/LeaveRequestPage.tsx`:
  - Menggunakan `toLocalDateString()` untuk nilai awal & batas minimal `min={todayStr}` pada `startDate` serta `endDate`, dan validasi `startDate < today` pada `handleSubmit`.
- `src/main/pages/attendance/OvertimePage.tsx`:
  - Menggunakan `toLocalDateString()` untuk nilai awal & batas minimal `min={todayStr}` pada `date`, serta validasi `date < today` pada `handleSubmit`.

## Verifikasi

- `npx.cmd tsc --noEmit` (filtered `AttendanceLogPage|LeaveRequestPage|OvertimePage`): 0 error.
- `npx.cmd vite build`: sukses.
