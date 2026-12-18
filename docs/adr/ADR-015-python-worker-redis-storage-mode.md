# ADR-015: Python Worker + Redis Cache/Queue & Storage Mode (`standalone` Disk Stream vs `kube` S3)

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-026 / ARC-019 |
| Tanggal | 2026-12-09 |

## Konteks
Import data Excel skala besar (pegawai & absensi) dan kebutuhan generate PDF/Excel Payroll di masa depan membutuhkan eksekusi asinkron di belakang layar (*background worker* Python) agar API Node.js tetap responsif, serta arsitektur penyimpanan file yang bekerja mulus baik di lingkungan tunggal (`standalone`) maupun terdistribusi di Kubernetes (`kube`).

## Keputusan
1. **Storage Mode (`STORAGE_MODE=standalone | kube`)**:
   - `standalone` *(default)*: File upload/export di-stream ke disk lokal (`uploads/...`).
   - `kube`: Wajib mengisi `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_REGION` (validasi *fail-fast* saat startup jika salah satu kosong). File di-stream ke/dari S3/MinIO melalui `@aws-sdk/client-s3` (Node) dan `boto3` (Python).
2. **Redis Queue & Cache (`upajiwa:*`)**:
   - Kompatibel dengan ACL Redis (`~upajiwa:* ~bull:* &* +@all -@dangerous -@admin +info +ping`) — seluruh key memakai prefix `upajiwa:`, tanpa `KEYS`/`FLUSHDB`/`CONFIG`.
   - Antrean job: Redis List `upajiwa:queue:jobs` (`LPUSH` dari Node, `BRPOP` di Python worker).
   - Status job: `upajiwa:job:<jobId>` (JSON, TTL 3600 detik).
   - Preview cache (Opsi 1): `upajiwa:import:<jobId>:meta` & `upajiwa:import:<jobId>:rows` (JSON, TTL 1800 detik, otomatis dihapus setelah `apply` selesai).
3. **Fallback Mode Lokal (Tanpa Redis)**:
   - Jika `REDIS_HOST` tidak diisi pada mode `standalone`, `hr-backend` tetap dapat memproses preview/apply secara *in-process* (mengisi store memori sementara dengan kontrak endpoint & response paginasi/search yang sama persis) agar developer lokal tetap bisa menjalankan tanpa Redis.
4. **Kontrak API Baru**:
   - `POST /api/employees/import/preview` → `202` `{ jobId, status }`
   - `POST /api/attendance/logs/import/preview` → `202` `{ jobId, status }`
   - `GET /api/jobs/:jobId` → `{ jobId, type, status, progress, message, result?, error? }`
   - `GET /api/jobs/:jobId/preview?page=1&limit=30&search=&filter=` → `{ meta, items, pagination: { page, limit, total, hasMore } }`
   - `POST /api/employees/import/apply` (terima `jobId` atau `rows`) → `202` `{ jobId, status }`
   - `POST /api/attendance/logs/import/apply` (terima `jobId` + `overrides` atau `mappings`) → `202` `{ jobId, status }`

## Konsekuensi
- **Positif**: Pod Node.js & Python 100% *stateless* di Kubernetes (`STORAGE_MODE=kube`), preview mendukung *infinite scroll* + *server-side search* tanpa membebani browser, dan fondasi Python worker siap untuk generate PDF/Excel Payroll.
- **Negatif**: Menambah dependency `ioredis` & `@aws-sdk/client-s3` di `hr-backend`, serta folder service baru `hr-worker/` (Python).
