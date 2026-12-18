# UI-032: Revisi Navigasi Payroll, Nested Tabs Reusable, Preview Payroll Infinite Scroll, & Masa Kerja Pegawai

| Field | Nilai |
|---|---|
| Status | disetujui |
| Requirement | User request langsung (2026-12-12) |
| Tiket | DES-034 |
| Update | 2026-12-12 |

## Tujuan & Pengguna
Menyelesaikan 6 celah UX, konsistensi navigasi, tata letak sub-tab, performa preview payroll, dan akurasi masa kerja pegawai untuk pengguna HR/Admin dan Pegawai di desktop maupun mobile (`375px`, `768px`, `1280px+`).

## Arah Kreatif
- Konsep visual: **Modular & rapi secara struktural** — setiap kontrol sekunder (sub-tab, pencarian, filter) menyatu di dalam header kartu konten (`CardToolbar`) sehingga hierarki visual antara level halaman dan level data tetap tegas.
- Mood: bersih, terstruktur, responsif, konsisten.
- Referensi: `SppdPage.tsx` & `PayrollReimbursementsPage.tsx` (pola `SearchInput` + `Tabs variant="segmented"` di dalam `Card` header).

## Konsep yang Dieksplorasi
| Konsep | Ide inti | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|---|
| A | Komponen reusable `CardToolbar` di `components/molecules` untuk menyatukan `SearchInput`/filter (kiri) dan `Tabs variant="segmented"` / aksi sekunder (kanan) di dalam `Card` | Nol duplikasi layout; responsif seragam; mudah dirawat | Perlu sedikit refactor di 5 halaman | **Dipilih** — memenuhi prinsip DRY & konsistensi global |
| B | Menyalin markup `flex-col lg:flex-row` di masing-masing halaman | Cepat per file | Duplikasi tinggi, mudah melenceng di mobile | **Ditolak** |

## Spesifikasi per Item

### 1. Fix Dropdown Role pada Import Pegawai (`EmployeeExcelImportModal`)
- **Masalah**: `EmployeesPage` memuat `roles` secara lazy (`useOnDemandList`), sehingga saat `EmployeeExcelImportModal` dibuka sebelum dropdown Role di form tambah pegawai pernah dibuka, `roles` masih `[]`.
- **Solusi UI**:
  - `EmployeeExcelImportModal` menerima `onEnsureRoles?: () => Promise<void> | void` dan `isLoadingRoles?: boolean`.
  - Saat `isOpen` menjadi `true`, modal otomatis memanggil `onEnsureRoles?.()`.
  - Setiap `<Select>` Role di dalam modal (Role Default Global, Bulk Role Pemetaan Jabatan, Role per Jabatan) juga meneruskan `isLoading={isLoadingRoles}` dan `onMenuOpen={() => void onEnsureRoles?.()}` agar selalu sinkron.

### 2. Pemindahan SPPD & Reimbursement ke Grup Payroll + Kode Menu
- **Kode Menu (`permissions.data.ts` BE & FE)**:
  - `MENU_REIMBURSEMENT = 305` (tetap di grup `300 - Payroll`).
  - `MENU_SPPD`: dipindah dari `409` ke `308` di grup `300 - Payroll`.
- **Navigasi (`Sidebar.tsx`)**:
  - Pindahkan item `SPPD & Reimbursement` dari grup `Absensi, Shift & Cuti` (`showAttendanceGroup`) ke grup `Payroll` (`showPayrollGroup`).
  - `showAttendanceGroup` tidak lagi bergantung pada `canSeeSppd` / `canSeePayrollReimbursements`.
  - `showPayrollGroup` memasukkan `canSeeSppd || canSeePayrollReimbursements`.

### 3. Perubahan Nama Grup Menu `Payroll & Kompensasi` -> `Payroll`
- `src/config/i18n/id.ts` & `en.ts`: `nav.payrollGroup` diubah dari `'Payroll & Kompensasi'` / `'Payroll & Compensation'` menjadi `'Payroll'`.
- `permissions.data.ts` (BE & FE): label grup `300` diubah menjadi `Payroll`.

### 4. Reusable `CardToolbar` & Standardisasi Nested Tabs Global
- **Komponen Baru**: `src/components/molecules/CardToolbar.tsx` (diekspor dari `molecules/index.ts`):
  - Props: `left?: ReactNode` (untuk `SearchInput` dan/atau `<Select>` filter), `right?: ReactNode` (untuk `Tabs variant="segmented"` atau tombol aksi sekunder), `className?: string`.
  - Layout: `flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between`
  - Pada mobile (`375px`): `left` tersusun vertikal penuh (`w-full`), `right` (`Tabs variant="segmented"` dengan `w-full` di mobile, `sm:w-auto` di tablet/desktop) tampil rapi di bawah filter tanpa overflow horizontal.
- **Penerapan**:
  1. `PayrollProcessPage.tsx` (tab `approvals`): Ganti dua `<Button>` lepas di luar `Card` menjadi `<Tabs variant="segmented" />` di dalam `<Card>` via `<CardToolbar>` sejajar dengan `SearchInput` (filter nama/periode approval).
  2. `PayrollApprovalsPage.tsx`: Pindahkan `<Tabs>` (`Menunggu Approval` | `Riwayat Approval`) dari luar `Card` ke dalam `<CardToolbar>` sebagai `variant="segmented"` sejajar `SearchInput` (seperti `SppdPage` & `PayrollReimbursementsPage`).
  3. `PayrollTaxBpjsPage.tsx`: Ketika `embedded` (di dalam `Komponen & Struktur Gaji`), pindahkan `<Tabs variant="segmented">` (`Tarif BPJS` | `PPh 21 & PTKP`) dan tombol `Simpan Pengaturan` ke dalam `<CardToolbar>` di bagian atas `<Card>` utama sehingga tidak ada tombol melayang dan tab ganda tidak berantakan.
  4. `LeaveRequestPage.tsx`: Pindahkan `<Tabs variant="segmented">` (`Pengajuan Saya` | `Approval` | `Riwayat`) ke dalam `<CardToolbar>` sejajar dengan `SearchInput` & filter status.
  5. `LeaveQuotaPage.tsx`: Ketika `embedded` (di dalam `Cuti & Izin`), pindahkan tombol `+ Tambah/Atur Kuota` ke dalam `<CardToolbar>` sejajar dengan `<Select>` filter tahun, menghapus `<div className="flex justify-end">` yang terpisah di atas kartu.
  6. `SppdPage.tsx` & `PayrollReimbursementsPage.tsx`: Refactor wrapper toolbar agar menggunakan `<CardToolbar>` yang sama (tanpa duplikasi class layout).

### 5. Preview Proses Payroll: Search Debounce + Infinite Scroll
- Pada modal **Detail Proses Payroll** (`PayrollProcessPage.tsx`):
  - Tambahkan `<SearchInput>` di atas tabel `detailRun.slips` dengan debounce `250ms` (cari berdasarkan nama pegawai atau NIP/employeeNumber).
  - Terapkan **progressive infinite scroll** (batch `20` baris per halaman dengan `IntersectionObserver` pada sentinel di dalam container `max-h-96 overflow-y-auto`), menampilkan indikator jumlah data (`Menampilkan X dari Y pegawai`) dan skeleton/loading saat memuat batch berikutnya.
  - Tidak mengubah kontrak `GET /api/payroll/runs/:id` bila data sudah tersedia; filtering + incremental rendering berjalan mulus dan responsif di mobile & desktop.

### 6. Masa Kerja Pegawai (Kepegawaian, Import Excel, & Worker AI-Mini)
- **Model & API (`hr-backend`)**:
  - Tambah field opsional `workTenureMonths?: number | null` pada `EmployeeModel` (disimpan sebagai total bulan masa kerja; contoh 2 tahun 6 bulan = `30`).
  - Jika `workTenureMonths` diisi saat create/update/import dan `joinDate` tidak diisi manual dari Excel, sistem tetap mengisi `joinDate` secara konsisten (atau sebaliknya jika `joinDate` ada dan `workTenureMonths` kosong, dapat dihitung dari `joinDate`).
  - Perhitungan THR proporsional (`payroll-ops.service.ts`) & dasar masa kerja (`promotion.service.ts`) memprioritaskan `workTenureMonths` bila tersedia, fallback ke selisih `joinDate`.
- **Worker AI-Mini (`hr-worker/employee_worker.py`)**:
  - Tambahkan **local AI-mini adaptive column & duration engine** (zero external API dependency):
    1. **Header Scorer**: menggabungkan exact/synonym dictionary + fuzzy `SequenceMatcher` + token Jaccard similarity untuk mendeteksi kolom masa kerja (`masa kerja`, `lama kerja`, `lama masa kerja`, `masa kerja (tahun)`, `mk`, `tenure`, `service years`, `years of service`, `lama bekerja`, dll.).
    2. **NLP Duration Parser**: mengurai berbagai format nilai seperti `"5 tahun 3 bulan"`, `"3 thn 6 bln"`, `"2,5 tahun"`, `"18 bulan"`, `"4 yrs 2 mos"`, `"5"` (angka murni di kolom tahun → `60` bulan, atau di kolom bulan → `5` bulan berdasarkan konteks header), atau tanggal `YYYY-MM-DD`.
- **UI Kepegawaian (`hr-frontend`)**:
  - Form Tambah/Edit Pegawai (`EmployeesPage.tsx`): tambah 2 input terstruktur `Masa Kerja (Tahun)` & `Masa Kerja (Bulan)` (opsional, otomatis terkonversi ke `workTenureMonths`).
  - Tabel Pegawai & `EmployeeDetailPage`: tampilkan badge/teks masa kerja (mis. `3 thn 2 bln`).
  - `EmployeeExcelImportModal`: tampilkan kolom `Masa Kerja` pada tabel preview import sehingga admin bisa memverifikasi hasil deteksi AI-mini worker sebelum apply.

## Responsif & Aksesibilitas
- Mobile (`375px`): `CardToolbar` menumpuk filter di atas dan `Tabs variant="segmented"` full-width di bawah; `<table>` otomatis menjadi card lewat aturan global `responsive-table`.
- Tablet (`768px`) & Desktop (`1280px+`): `CardToolbar` sejajar horizontal (`lg:flex-row lg:items-center lg:justify-between`).
- Kontras WCAG AA terjaga; target sentuh tombol/tab minimal `h-10` (`40px+`).

## Catatan untuk Software Engineer
1. Pastikan `CardToolbar` diekspor dari `src/components/molecules/index.ts`.
2. Gunakan `PermissionSubMenuCode.MENU_SPPD = 308` di `hr-backend` dan `hr-frontend` secara serentak, serta pastikan route `/payroll/sppd` atau `/attendance/sppd` tetap kompatibel (disarankan `/payroll/sppd` dengan redirect atau alias `/attendance/sppd` jika ada bookmark).
3. Verifikasi `npm.cmd run build` di `hr-backend`, `python -m py_compile` di `hr-worker`, dan `npm.cmd run typecheck && npm.cmd run build` di `hr-frontend`.
