# SE-146: Blok Penyetuju Pengganti di Pengaturan Approval & Log Historikal Approval Berdampingan dengan Request

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 14:15 |

## Tugas
1. **Blok Penyetuju Pengganti (`*SelfApprovalEmployeeIds`) di `ApprovalSettingsPage.tsx`**:
   - Tambah `*SelfApprovalEmployeeIds` pada `attendance.schema.ts`, `attendance.types.ts`, dan `ApprovalSettingsPage.tsx`.
   - Sediakan blok di bawah alur tiap modul untuk memilih pegawai pengganti lintas departemen (`AsyncSelect`), dengan keterangan default Admin/SuperAdmin bila kosong.
2. **Komponen `ApprovalHistoryModal` + Integrasi di Halaman Approval**:
   - Buat `ApprovalHistoryModal` di `src/main/components/organisms/ApprovalHistoryModal.tsx` yang menampilkan detail ringkasan pengajuan berdampingan dengan timeline log historikal persetujuan (siapa, jabatan, status, jam `actedAt`, dan keterangan/alasan reject `notes`/`reviewNotes`).
   - Integrasikan tombol detail (`Eye`) + `ApprovalHistoryModal` pada halaman pengajuan/approval (`WfaPage`, `LeaveRequestPage`, `OvertimePage`, `SppdPage`, `PayrollReimbursementsPage`, `PayrollThrBonusPage`).

## Referensi
- Backend terkait: `hr-backend/docs/tickets/software-engineer/SE-104-self-approval-fallback-kebijakan-tunggal-dan-reset-payroll.md`
- Halaman terkait: `ApprovalSettingsPage.tsx`, `WfaPage.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx`, `SppdPage.tsx`, `PayrollReimbursementsPage.tsx`, `PayrollThrBonusPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Bentuk tampilan log historikal & lokasi blok penyetuju pengganti? | Ringkasan status di baris tabel + modal detail berdampingan (info request & timeline log); blok penyetuju pengganti di bawah alur tiap modul. | user |

<!-- Level: standar — integrasi self-approval fallback & komponen reusable ApprovalHistoryModal -->

## Kriteria Selesai
- [x] `ApprovalSettingsPage.tsx` dapat memilih, menampilkan, dan menyimpan `*SelfApprovalEmployeeIds` lintas departemen per modul.
- [x] `ApprovalHistoryModal` menampilkan detail pengajuan berdampingan dengan log historikal persetujuan (siapa, jam, status, keterangan/alasan reject) dari awal hingga selesai.
- [x] Halaman approval (`AttendanceLogPage` WFA, `LeaveRequestPage`, `OvertimePage`, `SppdPage`, `PayrollReimbursementsPage`, `PayrollThrBonusPage`) memiliki tombol detail untuk membuka `ApprovalHistoryModal`.
- [x] File yang diubah 0 error typecheck (pada kode baru) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbarui `attendance.schema.ts`, `attendance.types.ts`, dan `ApprovalSettingsPage.tsx` untuk `*SelfApprovalEmployeeIds`.
- [x] Buat `ApprovalHistoryModal.tsx` dan export di `organisms/index.ts`.
- [x] Integrasikan `ApprovalHistoryModal` pada halaman approval terkait.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-14 14:15 — Integrasi blok penyetuju pengganti dan `ApprovalHistoryModal` di seluruh halaman approval selesai; `vite build` lulus; tiket ditutup `done`.
- 2026-12-14 13:50 — Tiket dibuat dari kesepakatan dengan user (`kelas: fe`, `level: standar`).

## Hasil
- Tujuan: Menyediakan pengaturan penyetuju pengganti lintas departemen dan log historikal persetujuan berdampingan dengan detail pengajuan.
- Kelas perubahan: fe
- Perubahan: `attendance.schema.ts`, `attendance.types.ts`, `ApprovalSettingsPage.tsx`, `ApprovalHistoryModal.tsx`, `organisms/index.ts`, `ApprovalRowActions.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx`, `AttendanceLogPage.tsx`, `SppdPage.tsx`, `PayrollReimbursementsPage.tsx`, `PayrollThrBonusPage.tsx`, `PayrollProcessDetailPage.tsx`.
- Kontrak/Data: Tambahan opsional `*SelfApprovalEmployeeIds` & `approvalChain`/`stepMode`/`currentApproverUserIds`.
- Verifikasi: typecheck pada kode baru → 0 error; `npx.cmd vite build` → sukses (860ms).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md`, `SE-146`, `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
