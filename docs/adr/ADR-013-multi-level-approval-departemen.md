# ADR-013: Multi-Level Approval Berbasis Hierarki Jabatan Per Departemen

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-023 / ARC-017 |
| Tanggal | 2026-12-09 |

## Konteks
Sebelumnya, `ApprovalRuleModel` hanya menyimpan daftar datar `wfaPositionIds`, `leavePositionIds`, `overtimePositionIds`, dan `shiftPositionIds` per tenant (`ownerId`), dan `assertActorCanApprove` hanya mengizinkan atasan langsung 1 level (`Employee.managerId`). Akibatnya:
1. Tidak ada urutan hierarki jabatan (`MANAGER → LEADER → STAFF`) untuk membedakan atasan berjenjang.
2. Tidak ada pengaturan **per kelompok departemen** maupun batas akhir (`stopAtPositionId`) per modul (mis. WFA cukup stop di Leader, sedangkan Cuti harus berjenjang sampai Manager).
3. Pengajuan tidak mendukung progres berjenjang (`Leader` approve → lanjut ke `Manager` → baru final `approved`).

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **Opsi A — `ApprovalRuleModel` per `(ownerId, departmentId)` + `approvalChain` di Request** | Konfigurasi hierarki & stop-at mandiri per departemen dengan fallback `departmentId: null` (Default); rantai approver di-snapshot saat submit sehingga riwayat tidak rusak jika struktur tim berubah belakangan. | Perlu migrasi index `ApprovalRuleModel` (`ownerId_1` → `ownerId_1_departmentId_1`). | Pengajuan lama tanpa `approvalChain` harus tetap didukung via fallback 1-level. |
| **Opsi B — Simpan level angka di `MasterPosition` + evaluasi dinamis tanpa snapshot** | Tidak perlu ubah index `ApprovalRuleModel`. | Tidak bisa berbeda urutan jabatan antar departemen; jika `managerId` berubah saat pengajuan masih pending, alur approval bisa melompat. | Inkonsistensi audit trail. |

## Keputusan
Memilih **Opsi A**:
1. **`ApprovalRuleModel` per `(ownerId, departmentId)`** (`departmentId: ObjectId | null`, `null` = Default/Global). Menyimpan:
   - `positionHierarchyIds: ObjectId[]` (urutan tertinggi index `0` ke terendah).
   - `wfaPositionIds`, `leavePositionIds`, `overtimePositionIds`, `shiftPositionIds` (tetap dipertahankan untuk kompatibilitas).
   - `wfaStopPositionId`, `leaveStopPositionId`, `overtimeStopPositionId`, `shiftStopPositionId` (`ObjectId | null`).
2. **Snapshot `approvalChain` pada `WfaRequest`, `LeaveRequest`, dan `OvertimeRequest`**:
   - Field baru (opsional/default untuk data lama):
     - `approvalChain: [{ stepOrder: number, positionId: ObjectId|null, positionName: string|null, approverUserId: ObjectId, approverName?: string, status: 'pending'|'approved'|'rejected', actedAt?: number|null, notes?: string }]`
     - `currentStepIndex: number` (`default: 0`)
     - `currentApproverUserId: ObjectId | null` (`default: null`, indexed)
3. **Kontrak API `GET /attendance/approval-rules` & `PUT /attendance/approval-rules`**:
   - Query opsional `?departmentId=<id|default>` pada `GET /attendance/approval-rules` (tanpa query mengembalikan aturan Default + array `departmentRules` sehingga UI dapat berpindah departemen tanpa request tambahan, tetap mempertahankan field top-level `wfaPositionIds`, dll. untuk kompatibilitas mundur).
   - `PUT /attendance/approval-rules` menerima `departmentId?: string | null`, `positionHierarchyIds?: string[]`, `<module>PositionIds`, dan `<module>StopPositionId?: string | null`.
   - Endpoint `GET /attendance/approval-rules/all` (atau `departmentRules` di payload `GET /attendance/approval-rules`) mengembalikan seluruh konfigurasi per departemen.

## Desain
```mermaid
sequenceDiagram
  participant Staff
  participant API as Attendance Service
  participant Leader
  participant Manager
  Staff->>API: Submit Pengajuan (WFA/Leave/Overtime)
  API->>API: Resolve ApprovalRule (deptId -> fallback default)
  API->>API: Walk managerId ke atas s.d. stopPositionId -> build approvalChain
  API-->>Leader: currentApproverUserId = Leader
  Leader->>API: Approve
  alt Belum step terakhir
    API-->>Manager: Advance currentStepIndex, status tetap pending
    Manager->>API: Approve (Final)
    API->>API: status = approved + jalankan side-effect (kuota/log)
  else Sudah stopAt / step terakhir
    API->>API: status = approved + jalankan side-effect
  end
```

## Konsekuensi
- **Positif**: Mendukung multi-level approval berbeda per departemen dan per modul; aman terhadap perubahan struktur org setelah pengajuan dibuat; kompatibel mundur dengan pengajuan lama.
- **Negatif / utang teknis**: Saat startup/upsert pertama, index lama `ownerId_1` unik pada koleksi `settings_approval_rules` perlu di-drop/sinkronkan (`syncIndexes()` atau drop index jika ada konflik) agar satu tenant bisa memiliki > 1 dokumen (1 default + N departemen).
- **Dampak ke modul**: `settings.model.ts`, `approval-auth.helper.ts`, `leave-request.model.ts`, `overtime.model.ts`, `wfa-request.model.ts`, `attendance.service.ts`, `attendance-batch2.service.ts`, `attendance.schema.ts`, `attendance.controller.ts`, dan frontend `ApprovalSettingsPage.tsx`, `OrgChartPage.tsx`, serta tampilan status step di halaman approval.

## Catatan untuk Security & QC
- **Titik sensitif**: Non-Admin hanya boleh menyetujui jika `currentApproverUserId === actor.id` (atau fallback legacy `getDirectSubordinateUserIds` bila `approvalChain` kosong). Self-approval tetap dilarang. Tenant isolation (`ownerId`) wajib dijaga pada `ApprovalRule` per departemen.
- **Skenario kritis**:
  1. Staff → Leader (stop-at Leader) → langsung `approved`.
  2. Staff → Leader → Manager (stop-at Manager) → setelah Leader approve status masih `pending` dan muncul di daftar Manager; setelah Manager approve baru `approved` & kuota cuti terpotong.
  3. Penolakan di Leader langsung menghentikan alur (`rejected`).
  4. Admin/SuperAdmin override langsung `approved`.
