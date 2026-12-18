# ADR-009: Arsitektur Endpoint Agregasi Dashboard Summary

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-014 / [ARC-012](../tickets/architect/ARC-012-arsitektur-dashboard-summary.md) |
| Tanggal | 2026-12-06 |

## Konteks
Menyediakan satu endpoint terpadu `GET /api/reports/dashboard` (`auth: 'authenticated'`) agar `DashboardPage` hanya melakukan **1 HTTP request** untuk menampilkan seluruh ringkasan lintas modul (`users`, `employees`, `attendance`, `leaves`, `overtimes`, `settings`) sesuai cakupan tenant (`standalone` vs `saas`) dan peran aktor (`SuperAdmin` / `Admin` / non-Admin).

## Keputusan
1. Menambahkan `getDashboardSummary()` di `hr-backend/src/modules/report/report.service.ts` menggunakan `Promise.all` paralel untuk menghitung metrik dari koleksi existing:
   - `users`: `totalActive`, `totalInactive`, `adminCount` (khusus `SuperAdmin` di `saas`)
   - `employees`: `totalActive`, `permanent`, `contract`, `intern`, `onboardingActive`
   - `attendanceToday`: `date`, `present`, `late`, `myClockInAt`, `myClockOutAt`, `myStatus`
   - `approvals`: `pendingLeaves`, `pendingOvertimes`
   - `master`: `departments`, `positions`, `locations`, `shifts`, `upcomingHoliday`
2. Scoping:
   - `SuperAdmin` (atau `Admin` di `standalone`): agregat global.
   - `Admin` di `saas`: scoped ke `createdBy === actor.id` / `ownerId === actor.id`.
   - Non-Admin (`Staff`/`User`): metrik personal (`myClockInAt`, `pendingLeaves` milik sendiri, `upcomingHoliday`, dan informasi organisasi tenant-nya).
