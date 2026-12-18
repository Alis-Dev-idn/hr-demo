# ADR-012: Approval Berbasis Jabatan (`MasterPosition`), Pengaturan Approval, & Isolasi Jadwal Shift Saya

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-019 / ARC-016 |
| Tanggal | 2026-12-08 |

## Konteks
1. Saat ini hak approval pada modul Absensi (WFA/WFH), Cuti (`403`), dan Lembur (`404`) hanya memeriksa role `admin`/`superadmin` di frontend (`actorIsAdminOrSuper`) maupun backend (`isActorAdminRole()`). Pegawai dengan jabatan tertentu (mis. Supervisor/Manager) tidak dapat diberi hak approval oleh admin tanpa mengubah role RBAC-nya.
2. Belum ada halaman khusus untuk mengonfigurasi jabatan mana yang berhak melakukan approval per modul (`wfa`, `leave`, `overtime`, `shift`).
3. Endpoint `GET /attendance/shift-assignments` mengembalikan seluruh penugasan shift pegawai dalam tenant, dan halaman `/attendance/shifts` (`402`) menampilkan daftar shift + penugasan seluruh pegawai. Pegawai biasa belum memiliki submenu khusus yang hanya menampilkan jadwal shift miliknya sendiri.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **Opsi A (Dipilih): Model `ApprovalRule` per Tenant (`ownerId`) + Endpoint `GET /attendance/shift-assignments/me` + Submenu `407` & `408`** | Resolusi hak approval dinamis berdasarkan `Employee.positionId`; admin cukup atur jabatan di satu halaman; isolasi data shift pribadi dijamin oleh endpoint `/me` terpisah; tetap backward-compatible dengan Admin/SuperAdmin. | Perlu 1 koleksi/dokumen baru (`settings_approval_rules`) dan 2 kode submenu baru (`407`, `408`) di `permissions.data.ts` & seed role. | Rendah — `Employee.positionId` sudah ada dan tersinkron. |
| **Opsi B: Menambah field boolean `canApprove*` di `MasterPosition`** | Tidak perlu koleksi baru. | Mencampur konfigurasi modul absensi ke Master Data Jabatan; sulit diperluas jika modul approval bertambah. | Sedang — coupling antar modul `settings` dan `attendance`. |

## Keputusan
Memilih **Opsi A**:
1. **Model `ApprovalRuleModel`** (`settings_approval_rules`, `ownerId` unik per tenant):
   - `wfaPositionIds: ObjectId[]`
   - `leavePositionIds: ObjectId[]`
   - `overtimePositionIds: ObjectId[]`
   - `shiftPositionIds: ObjectId[]`
2. **Helper Resolusi Approval (`resolveActorApprovalCapabilities`)**:
   - Jika aktor `SuperAdmin` atau `isAdminRole(actor.roles)` → `{ wfa: true, leave: true, overtime: true, shift: true }`.
   - Jika bukan → cari `EmployeeModel.findOne({ idUser: actor.id, employmentStatus: { $ne: 'inactive' } })`, ambil `positionId`, lalu cek keanggotaan `positionId` di masing-masing array pada `ApprovalRuleModel` milik tenant (`ownerId`).
3. **Kontrak API Baru / Diperbarui**:
   - `GET /api/attendance/approval-rules` (`MENU_PENGATURAN_APPROVAL`, `READ`) → mengembalikan `ApprovalRuleDto` (daftar `positionIds` per modul + metadata jabatan).
   - `PUT /api/attendance/approval-rules` (`MENU_PENGATURAN_APPROVAL`, `UPDATE`) → menyimpan `wfaPositionIds`, `leavePositionIds`, `overtimePositionIds`, `shiftPositionIds`.
   - `GET /api/attendance/approval-permissions/me` (`authenticated`) → mengembalikan `{ isAdminOrSuper, positionId, positionName, canApprove: { wfa, leave, overtime, shift } }`.
   - `GET /api/attendance/shift-assignments/me` (`MENU_SHIFT_SAYA`, `READ`) → mengembalikan **hanya** penugasan shift & detail shift milik `actor.id` (tidak pernah mengembalikan data pegawai lain).
   - Penegakan di endpoint existing:
     - `GET /attendance/wfa`, `GET /attendance/leaves`, `GET /attendance/overtimes`: jika `canApprove[module]` true → tampilkan seluruh pengajuan tenant; jika false → paksa filter `idUser: actor.id`.
     - `PATCH /attendance/wfa/:id/review`, `PATCH /attendance/leaves/:id/review`, `PATCH /attendance/overtimes/:id/review`: permission route cukup `READ` pada modul terkait, lalu **service wajib memanggil `assertCanApprove(module)`** (403 jika bukan admin/superadmin dan jabatan tidak terdaftar).
4. **Katalog Permission (`permissions.data.ts` backend & frontend)**:
   - `MENU_SHIFT_SAYA = 407` (`READ` only) di bawah `MENU_ABSENSI = 400`.
   - `MENU_PENGATURAN_APPROVAL = 408` (`READ`, `UPDATE`) di bawah `MENU_ABSENSI = 400`.
   - Default seed role: role `staff`/`pegawai` mendapat `407: [READ]`; role `admin` mendapat `407` & `408`.

## Konsekuensi
- **Positif**: Hak approval fleksibel berbasis jabatan tanpa mengubah role RBAC; jadwal pegawai lain terlindungi secara ketat di API `/shift-assignments/me`.
- **Negatif / Utang Teknis**: Role eksisting di MongoDB yang sudah di-seed sebelumnya tidak otomatis memiliki `407`/`408` kecuali admin mencentangnya atau di-ensure saat startup/seed (akan ditambahkan auto-ensure atau fallback untuk `407` pada pegawai & `408` pada admin bila belum ada).

## Catatan untuk Security & SE
- Pastikan `PATCH /attendance/*/review` **selalu** memvalidasi `ownerId` tenant dan `assertCanApprove(module)` di layer service.
- Pastikan `GET /attendance/shift-assignments/me` tidak menerima parameter `idUser` dari query agar tidak terjadi IDOR.
