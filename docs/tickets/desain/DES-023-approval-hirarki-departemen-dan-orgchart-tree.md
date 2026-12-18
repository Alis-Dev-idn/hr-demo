# DES-023: Pengaturan Approval Hierarki Per Departemen, Flowchart Tree OrgChart, & Departemen Compact

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 09:10 |

## Tugas
Merancang spesifikasi UI untuk:
1. Perbaikan halaman **Pengaturan Approval** (`ApprovalSettingsPage`) agar mendukung:
   - Pengaturan urutan hierarki jabatan (tertinggi → terendah, mis. `MANAGER → LEADER → STAFF`) **berdasarkan kelompok departemen** (serta fallback Default/Global).
   - Pengaturan per modul (`WFA/WFH`, `Cuti & Izin`, `Lembur`, `Shift & Jadwal`) untuk memilih jabatan approver dan **batas stop approval** (mis. stop di Leader vs berjenjang sampai Manager).
   - Tampilan konten yang lebih **compact** dan rapi.
2. Pembaruan halaman **Struktur Organisasi** (`OrgChartPage`):
   - Tab **Hierarki Tim** berbentuk **Flowchart Tree (top-down)** dengan konektor garis hirarki, dan **bundle grup otomatis** ketika bawahan langsung dalam satu cabang > 3 orang (klik bundle untuk expand semua anggota).
   - Tab **Per Departemen** dengan desain yang lebih **compact** (kartu departemen ringkas, grid anggota padat 2–3 kolom, collapse/expand, dan pencarian cepat).

## Referensi
- Halaman terkait: `src/pages/ApprovalSettingsPage.tsx`, `src/pages/OrgChartPage.tsx`
- Design tokens: `src/index.css`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-09 | Di mana Admin mengatur urutan hierarki jabatan? | Di halaman Pengaturan Approval, **berdasarkan kelompok departemen** sehingga tiap departemen bisa berbeda | user |
| 2026-12-09 | Batas berhenti approval diatur per modul atau global? | Per modul (`WFA`, `Cuti/Izin`, `Lembur`, `Shift`) bisa pilih jabatan approver & batas stop-nya | user |
| 2026-12-09 | Alur jika Staff langsung di bawah Manager / Leader mengajukan? | Ikuti rantai `managerId` ke atas di OrgChart: lewati level yang tidak ada, berhenti di jabatan stop-at (Admin/SuperAdmin override) | user |
| 2026-12-09 | Orientasi Flowchart Tree & aturan bundle grup? | Top-down tree dengan bundle otomatis jika bawahan langsung > 3 orang (klik bundle untuk expand semua anggota) | user |
| 2026-12-09 | Desain compact Per Departemen? | Kartu departemen ringkas dengan daftar anggota grid padat 2–3 kolom + collapse/expand & search cepat | user |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-023 | done | Spesifikasi UI `UI-023` |
| 2 | Architect | ARC-017 | done | `ADR-013` selesai |
| 3 | Software Engineer | SE-037 (BE), SE-050 (FE) | done | Implementasi BE & FE terverifikasi build hijau |

Jalur: Designer → Architect → Software Engineer · Level: standar · Mode: lanjut-terus
Dilewati: QC & Security (sesuai `.agent/memory/project.md`: unit test & QC diabaikan atas instruksi user)

## Kriteria Selesai
- [x] Dokumen spesifikasi UI `docs/design/UI-023-approval-hirarki-orgchart-tree.md` selesai dan terdaftar di `docs/design/_index.md`.
- [x] Semua komponen, token, state (default, loading, empty, error, hover, focus, active), motion, responsif (375px, 768px, 1280px+), dan aksesibilitas terdefinisi.
- [x] Tiket handoff untuk Architect (`ARC-*`) dibuat dengan status `open`.

## Checklist Pengerjaan
- [x] Audit komponen & token existing (`src/index.css`, `components/atoms|molecules|organisms`, `ApprovalSettingsPage.tsx`, `OrgChartPage.tsx`).
- [x] Tetapkan arah kreatif & eksplorasi minimal 2 konsep UI untuk Pengaturan Approval & OrgChart Tree.
- [x] Susun user flow, wireframe, spesifikasi komponen, state, motion, signature detail, microcopy, responsif, dan uji anti-kaku di `UI-023`.
- [x] Daftarkan `UI-023` di `docs/design/_index.md` dan buat tiket Architect.

## Log Progres
- 2026-12-09 09:12 — `UI-023` selesai & terdaftar di index. `DES-023` ditutup `done` dan handoff ke `ARC-017`.
- 2026-12-09 09:10 — Level: standar — mencakup desain UI, perubahan skema/kontrak API multi-level approval, dan implementasi FE+BE (QC dilewati sesuai `project.md`). Tiket dibuat & klarifikasi dicatat.

## Hasil
- Ringkasan: Spesifikasi UI lengkap `UI-023` untuk Pengaturan Approval Hierarki Per Departemen (compact) dan OrgChart Flowchart Tree (top-down + bundle grup > 3) serta tab Per Departemen compact.
- Artefak: `docs/design/UI-023-approval-hirarki-orgchart-tree.md`
- Verifikasi: n/a — dokumen desain (lolos Uji Anti-Kaku `03-desain-ui.md`)
- Handoff: ARC-017
