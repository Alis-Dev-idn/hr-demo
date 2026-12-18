# ARC-019: Arsitektur Python Worker + Redis Cache/Queue & Storage Mode (Standalone Disk Stream vs Kube S3)

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-026 |
| Dari | Designer (DES-026) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 11:24 |

## Tugas
Merancang `ADR-015` dan kontrak API untuk:
1. `STORAGE_MODE=standalone` (default, disk stream) dan `STORAGE_MODE=kube` (wajib S3/MinIO, fail-fast saat startup jika env S3 tidak lengkap).
2. Redis Queue & Short-Lived Preview Cache (`~upajiwa:*`) yang kompatibel dengan ACL Redis terbatas (`-@dangerous -@admin`).
3. Python Worker (`hr-worker/`) untuk memproses job import Excel (preview & apply) secara asinkron serta siap untuk generate PDF/Excel Payroll ke depan.
4. Endpoint polling job & paginated/searchable preview untuk Infinite Scroll.

## Referensi
- Desain UI: [UI-025](../../design/UI-025-async-import-infinite-scroll.md)

## Log Progres
- 2026-12-09 11:24 — Tiket ARC-019 dibuat (in-progress) dari DES-026.

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
