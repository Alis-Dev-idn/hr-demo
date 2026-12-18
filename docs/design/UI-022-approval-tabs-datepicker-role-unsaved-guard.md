# UI-022: Pemisahan Tab Approval & Riwayat, Modal Penolakan, DatePicker Bulan/Tahun, & Unsaved Changes Guard

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | DES-022 |
| Tiket | DES-022 |
| Update | 2026-12-08 |

## Tujuan & Pengguna
- Memisahkan alur **Pengajuan Saya**, **Antrean Approval** (hanya pending dari user lain), dan **Riwayat Pengajuan** di semua modul approval (`Log Absensi / WFA-WFH`, `Cuti & Izin`, `Lembur`).
- Mencegah kesalahan klik saat menolak pengajuan dengan dialog konfirmasi + alasan opsional.
- Mempercepat pemilihan tanggal lahir/riwayat lama di `DatePicker` lewat pemilih bulan & tahun langsung.
- Memperbaiki dropdown menu di `RoleMatrixPanel` agar hanya menampilkan menu induk yang belum ditambahkan.
- Melindungi user dari kehilangan data edit/tambah yang belum disimpan saat pindah halaman atau reload browser.

## Arah Kreatif
- **Konsep visual**: Alur kerja persetujuan yang bersih tanpa kebisingan — antrean kerja hanya menampilkan yang butuh tindakan, dengan pengaman taktil di setiap langkah berisiko.
- **Mood**: Fokus, aman, efisien, bebas friksi.

## Desain Per Bagian

### 1. Pemisahan Tab Pengajuan, Approval, & Riwayat (3 Halaman)
- **`AttendanceLogPage`**:
  - Tab `logs`: **Log Absensi**
  - Tab `wfa-request`: **Pengajuan WFA/WFH** (hanya pengajuan milik user login + form/tombol Ajukan WFA/WFH)
  - Tab `wfa-approval` (tampil jika `canApproveWfa`): **Approval WFA/WFH** + badge jumlah pending (hanya status `pending` & `item.userId !== user?.id`). Setelah disetujui/ditolak, item langsung hilang dari daftar.
  - Tab `wfa-history` (tampil jika `canApproveWfa`): **Riwayat WFA/WFH** (filter `approved`/`rejected`, kolom User + Status + Catatan Penolakan).
- **`LeaveRequestPage`** & **`OvertimePage`**:
  - Tab `request`: **Pengajuan Saya** (hanya milik user login + tombol Ajukan + alasan penolakan jika ditolak)
  - Tab `approval` (tampil jika `canApprove*`): **Approval** + badge jumlah pending (hanya status `pending` & `item.userId !== user?.id`)
  - Tab `history` (tampil jika `canApprove*`): **Riwayat** (menampilkan pengajuan yang sudah `approved`/`rejected`).

### 2. Modal Konfirmasi Penolakan (`RejectReasonModal`)
- Reusable molecule `src/components/molecules/RejectReasonModal.tsx` memakai `Modal` (`size="sm"`).
- Menampilkan ikon peringatan (`XCircle` / `AlertTriangle` dengan aksen `bg-danger/10 text-danger`), judul `"Tolak Pengajuan?"`, deskripsi ringkas nama pengaju, textarea `"Alasan Penolakan (Opsional)"` (maks 500 karakter), tombol `[Batal]` dan `[Tolak Pengajuan]` (`variant="danger"`).
- Mengirim `{ status: 'rejected', reviewNotes: reason.trim() || undefined }`.

### 3. `DatePicker` — Pemilih Bulan & Tahun Langsung
- Header popover `DatePicker`:
  - Tombol `{months[viewMonth]}` (clickable, `hover:bg-surface rounded-lg px-2 py-1 font-display text-sm font-bold`) → toggle ke mode `'month'` (grid 3×4 bulan Jan–Des, bulan aktif disorot `bg-primary text-white`).
  - Tombol `{viewYear}` (clickable) → toggle ke mode `'year'` (grid 3×4 = 12 tahun per halaman dengan panah `<` / `>` untuk geser 12 tahun, tahun aktif disorot `bg-primary text-white`).
  - Klik salah satu bulan/tahun langsung mengupdate `viewMonth`/`viewYear` dan kembali ke mode `'day'`.

### 4. Fix `PermissionPicker` pada `RoleMatrixPanel`
- Tambah prop opsional `hideExistingParents?: boolean` (default `false`, diisi `true` di `RoleMatrixPanel`).
- Saat `hideExistingParents === true`, `parentMenus` menyaring keluar setiap `parent` yang `parent.code` sudah ada di `existingCodes` ATAU sudah punya minimal 1 child di `existingCodes` (karena grup tersebut sudah tampil di matriks dengan dropdown inline `+ Submenu`).
- Tambahkan `key={selectedRole.id}` pada `<RoleMatrixPanel>` di `RolesPage.tsx`.

### 5. Unsaved Changes Guard (`UnsavedChangesContext` + `useUnsavedChanges`)
- Upgrade `App.tsx` ke `createBrowserRouter` + `RouterProvider` agar `useBlocker` React Router v7 berfungsi native untuk seluruh navigasi SPA (Sidebar, Navbar, link, tombol Back).
- Context `UnsavedChangesContext` menyediakan `registerDirty(id, isDirty)` sehingga beberapa komponen/modal bisa melapor tanpa saling menimpa.
- Saat `hasUnsavedChanges === true`:
  - `window.addEventListener('beforeunload', ...)` memicu dialog native browser saat reload / tutup tab.
  - `useBlocker(({ currentLocation, nextLocation }) => hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname)` menahan navigasi SPA dan menampilkan `ConfirmDialog` (`variant="warning"`, judul `"Perubahan Belum Disimpan"`, tombol `"Tetap di Halaman"` & `"Tinggalkan Halaman"`).
- Dipasang pada: `RoleMatrixPanel` (`isDirty`), `ProfilePage`, `CompanyProfilePage`, `ApprovalSettingsPage`, `SystemRulesPage`, `LeaveQuotaPage`, serta modal form yang sedang terbuka & memiliki input berubah/terisi (`RoleFormModal`, `UserFormModal`, `EmployeeFormModal`, dll. via helper `useUnsavedChanges`).

## Microcopy
| Kunci | Teks (ID) | Teks (EN) |
|---|---|---|
| `attendance.tabMyRequest` | `Pengajuan Saya` | `My Requests` |
| `attendance.tabApproval` | `Approval` | `Approvals` |
| `attendance.tabHistory` | `Riwayat` | `History` |
| `attendance.rejectConfirmTitle` | `Tolak Pengajuan?` | `Reject Request?` |
| `attendance.rejectReasonLabel` | `Alasan Penolakan (Opsional)` | `Rejection Reason (Optional)` |
| `attendance.rejectReasonPlaceholder` | `Tuliskan alasan penolakan jika perlu...` | `Enter rejection reason if needed...` |
| `attendance.confirmRejectBtn` | `Tolak Pengajuan` | `Reject Request` |
| `common.unsavedTitle` | `Perubahan Belum Disimpan` | `Unsaved Changes` |
| `common.unsavedDesc` | `Anda memiliki perubahan yang belum disimpan. Jika meninggalkan halaman ini, perubahan tersebut akan hilang.` | `You have unsaved changes. Leaving this page will discard them.` |
| `common.stayOnPage` | `Tetap di Halaman` | `Stay on Page` |
| `common.leavePage` | `Tinggalkan Halaman` | `Leave Page` |

## Aksesibilitas & Responsif
- Semua tab memakai komponen `Tabs` (`variant="segmented"`) yang sudah mobile-friendly (horizontal scroll/wrap rapi di 375px).
- Grid bulan & tahun di `DatePicker` tetap muat dalam lebar popover `min(288px, 100vw - 24px)`.
- `ConfirmDialog` dan `RejectReasonModal` mendukung keyboard `Escape` dan `focus-visible`.
