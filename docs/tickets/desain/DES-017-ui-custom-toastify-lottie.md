# DES-017: Spesifikasi UI Custom Toastify (`react-toastify`) dengan Ikon Animasi Lottie

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:55 |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-017 | done | UI-017 disetujui |
| 2 | Software Engineer | SE-033 | done | Implementasi `react-toastify` + `lottie-react` + integrasi 17 halaman selesai |
Jalur: Perubahan UI & Library Frontend (`Designer → Software Engineer`, Architect dilewati karena tidak ada perubahan DB/API, QC dilewati sesuai `project.md`) · Level: standar · Mode: lanjut-terus

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-06 | Instalasi `react-toastify@11.2.0` + `lottie-react@3.1.2` | Disetujui | user |
| 2026-12-06 | Sumber aset animasi Lottie | File JSON lokal di `src/assets/lottie/` (`success`, `error`, `warning`, `info`) | user (2a) |
| 2026-12-06 | Cakupan penerapan toast | Seluruh 17 halaman/komponen yang memiliki aksi CRUD/approval | user (3a) |

## Kriteria Selesai
- [x] `docs/design/UI-017-custom-toastify-lottie.md` selesai & terdaftar di `docs/design/_index.md`.
- [x] Tiket `SE-033` dibuat untuk Software Engineer.

## Log Progres
- 2026-12-06 21:55 — `UI-017` selesai dan `SE-033` dibuat. `DES-017` ditutup (`done`).

## Hasil
- Ringkasan: Spesifikasi `UI-017` untuk custom `ToastContainer` (`react-toastify`), 4 varian warna sesuai token UpaJiwa, dan ikon animasi `lottie-react` lokal.
- Artefak: `docs/design/UI-017-custom-toastify-lottie.md`, `docs/design/_index.md`, `docs/tickets/software-engineer/SE-033-implementasi-custom-toastify-lottie.md`
- Verifikasi: n/a — dokumen desain UI
- Handoff: `SE-033` (Software Engineer)
