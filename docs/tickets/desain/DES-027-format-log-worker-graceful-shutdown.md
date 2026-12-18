# DES-027: Desain Format Log CLI `hr-worker` & Graceful Shutdown

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P2 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 13:27 |

## Tugas
Merancang format output log terminal `hr-worker` agar rapi, mudah dibaca saat memproses job, dan menampilkan pesan berhenti yang bersih saat `Ctrl+C` (`SIGINT`/`SIGTERM`).

## Spesifikasi Format Log CLI
- **Format baris**: `YYYY-MM-DD HH:MM:SS | LEVEL | [komponen] pesan`
- **Level & Warna (ANSI saat TTY, polos saat non-TTY/Docker log)**:
  - `INFO` (cyan/biru): koneksi awal, antrean siap, shutdown bersih.
  - `JOB ` (amber/kuning): job diterima (`jobId`, `type`, `ownerId`).
  - `DONE` (hijau): job selesai beserta durasi (`ms`/`s`) & ringkasan hasil (`totalRows`, `created`, `updated`, `accountsCreated`).
  - `WARN` (kuning redup): standby timeout / auto-reconnect Redis.
  - `ERR ` (merah): kegagalan pemrosesan job.
- **Banner Startup**: kotak ringkas berisi `STORAGE_MODE`, `REDIS_HOST:PORT`, dan `QUEUE_KEY`.
- **Graceful Shutdown (`Ctrl+C` / `SIGTERM`)**:
  - Flag `running = False`; saat `BRPOP` selesai atau `KeyboardInterrupt` tertangkap, tidak mencetak `Traceback`, melainkan menutup koneksi Redis & MongoDB lalu mencetak `INFO | [worker] Worker berhenti dengan aman.`.

<!-- Level: mini — penyesuaian format log CLI internal worker. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-027 | done | Spesifikasi format log CLI selesai |
| 2 | Software Engineer | SE-040 | done | `py_compile` hijau |
Jalur: Perubahan kecil · Level: mini · Mode: lanjut-terus

## Log Progres
- 2026-12-09 13:27 — Adaptasi: spesifikasi CLI log ditulis ringkas di tiket DES-027 (bukan UI web) dan langsung diteruskan ke SE-040.

## Hasil
- Ringkasan: Spesifikasi format log CLI terstruktur (`INFO`, `JOB`, `DONE`, `WARN`, `ERR`) dan alur graceful shutdown selesai.
- Handoff: SE-040
