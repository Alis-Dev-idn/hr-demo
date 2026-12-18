# ARC-017: Arsitektur Multi-Level Approval Hierarki Per Departemen & Kontrak API

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-023 |
| Dari | Designer (DES-023) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 09:15 |

## Tugas
Merancang skema database MongoDB, kontrak API (`hr-backend` & `hr-frontend`), dan alur state machine multi-level approval berjenjang berdasarkan hierarki jabatan per departemen (dengan batas `stopAtPositionId` per modul serta fallback Default/Global) sesuai [UI-023](../../design/UI-023-approval-hirarki-orgchart-tree.md).

## Referensi
- Desain: [UI-023](../../design/UI-023-approval-hirarki-orgchart-tree.md)
- Tiket Induk: [DES-023](../desain/DES-023-approval-hirarki-departemen-dan-orgchart-tree.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Cakupan aturan hierarki jabatan & approval | Per kelompok departemen (dengan fallback Default/Global) | user (DES-023) |
| 2026-12-09 | Batas berhenti approval (`stopAt`) | Per modul (`wfa`, `leave`, `overtime`, `shift`) | user (DES-023) |
| 2026-12-09 | Rantai approval saat ada level jabatan yang kosong | Mengikuti rantai `managerId` ke atas di OrgChart, melewati jabatan yang tidak termasuk approver, berhenti di `stopAtPositionId` (Admin/SuperAdmin override) | user (DES-023) |

<!-- Level: standar — mencakup perubahan skema DB, kontrak API, dan state machine approval multi-level. -->

## Kriteria Selesai
- [x] Skema `ApprovalRuleModel` (per departemen + urutan jabatan + `stopAtPositionId` per modul) & skema `approvalHistory` / `currentApproverId` pada request (`WfaRequest`, `LeaveRequest`, `OvertimeRequest`) terdokumentasi di ADR.
- [x] Kontrak API `GET/PUT /attendance/approval-rules` (dukungan query/payload per departemen + daftar semua aturan departemen) terdokumentasi.
- [x] Alur `assertActorCanApprove`, `getPendingApprovals`, dan transisi `pending → approved/rejected` multi-level terdokumentasi untuk SE.
- [x] Tiket `SE-050` (frontend) dan `SE-037` (backend) dibuat dengan status `open`, dan `ARC-017` ditutup `done`.

## Checklist Pengerjaan
- [x] Baca model & service existing (`settings.model.ts`, `attendance.service.ts`, `attendance-batch2.service.ts`, `approval-auth.helper.ts`, `attendance.schema.ts`).
- [x] Rancang skema DB & kontrak API kompatibel mundur (backward-compatible) dan tulis ADR `docs/adr/ADR-006-multi-level-approval-departemen.md`.
- [x] Daftarkan ADR di `docs/adr/_index.md`, buat tiket SE (`SE-050` di `hr-frontend` & `SE-037` di `hr-backend`), dan tutup `ARC-017`.

## Log Progres
- 2026-12-09 09:20 — `ADR-013` selesai & terdaftar di index. Tiket `SE-037` (BE) dan `SE-050` (FE) dibuat. `ARC-017` ditutup `done`.
- 2026-12-09 09:15 — Tiket ARC-017 dibuat & langsung berstatus `in-progress` dalam rantai multi-peran `DES-023`.

## Hasil
- Ringkasan: Arsitektur multi-level approval berbasis hierarki jabatan per departemen (`ApprovalRuleModel` per `ownerId + departmentId`, `approvalChain` snapshot pada request, dan kontrak API backward-compatible) selesai dirancang di `ADR-013`.
- Artefak: `docs/adr/ADR-013-multi-level-approval-departemen.md`
- Verifikasi: n/a — dokumen arsitektur
- Handoff: SE-037 (hr-backend), SE-050 (hr-frontend)
