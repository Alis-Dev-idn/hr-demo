# DES-031: Spesifikasi UI Payroll Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung — rantai `[Designer, Architect, Software Engineer]`) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:22 |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-031 | done | Spesifikasi UI `UI-029` |
| 2 | Architect | ARC-022 | done | Kontrak API & Skema DB Payroll Batch 1 (`ADR-017`) |
| 3 | Software Engineer | SE-069 (BE), SE-090 (FE) | done | Implementasi BE + FE Batch 1 |

Jalur: Fitur Baru (`Designer → Architect → SE`, QC & unit test diabaikan sesuai `project.md`) · Level: `penuh` · Mode: `lanjut-terus`
Dilewati: PM, Security, QC (sesuai input rantai user & `project.md`)

## Tugas
Merancang spesifikasi UI untuk **Payroll & Kompensasi Batch 1 (Fondasi)**:
1. Navigasi grup menu Payroll (`300`) di Sidebar + Topbar heading.
2. Halaman **Komponen Gaji & Struktur Gaji Pegawai** (`303`, `/payroll/components`):
   - Tab 1: **Komponen Gaji** (Tunjangan & Potongan — tipe tetap/persentase/harian, kena pajak PPh 21 atau tidak, status aktif).
   - Tab 2: **Struktur Gaji Pegawai** (atur Gaji Pokok + daftar tunjangan/potongan tetap per pegawai, status PTKP pegawai mis. `TK/0`, `K/0`..`K/3`, ikut BPJS atau tidak, dan preview take-home pay).
3. Halaman **Pengaturan Pajak PPh 21 & BPJS** (`304`, `/payroll/tax-bpjs`):
   - Tab 1: **Pengaturan BPJS** (tarif konfigurabel: Kesehatan 1%/4%, JHT 2%/3.7%, JP 1%/2%, JKK 0.24%–1.74%, JKM 0.30%, batas upah maksimum BPJS Kes & JP).
   - Tab 2: **Pengaturan PPh 21** (mode TER 2024+ vs Progresif Pasal 17, tabel PTKP `TK/0`–`K/3`, serta kalkulator simulasi cepat PPh 21 & BPJS).

## Referensi
- `src/data/permissions.data.ts` (`300`, `303`, `304`)
- `docs/design/_index.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Cakupan Batch | Batch 1 (Fondasi): `303` Komponen Gaji & Struktur Gaji Pegawai + `304` Pengaturan Pajak PPh 21 & BPJS | user |
| 2026-12-11 | Aturan PPh 21 & BPJS | Konfigurabel di UI dengan default standar Indonesia (TER PPh 21 / PTKP + BPJS Kes 1%/4%, JHT 2%/3.7%, JP 1%/2%, JKK, JKM) | user |
| 2026-12-11 | Sumber Gaji Pokok | Kelola Struktur Gaji per Pegawai di modul `303` | user |

## Kriteria Selesai
- [x] Spesifikasi UI `docs/design/UI-029-payroll-batch1-komponen-pajak-bpjs.md` lengkap (arah kreatif, ≥ 2 konsep, user flow, wireframe, komponen Atomic, state 4+1, motion, signature detail, responsif, aksesibilitas).
- [x] `docs/design/_index.md` diperbarui.
- [x] Tiket `ARC-022` dibuat untuk handoff ke Architect.

## Checklist Pengerjaan
- [ ] Audit komponen Atomic & pola desain yang ada (`PageHeader`, `Tabs`, `Select`, `AsyncSelect`, `Modal`, `Badge`).
- [ ] Tulis `docs/design/UI-029-payroll-batch1-komponen-pajak-bpjs.md`.
- [ ] Update `docs/design/_index.md`, tutup `DES-031`, dan buat `ARC-022`.

## Log Progres
- 2026-12-11 16:25 — `UI-029` disetujui & terdaftar di `docs/design/_index.md`. `DES-031` ditutup `done`, handoff ke `ARC-022`.
- 2026-12-11 16:22 — Tiket induk `DES-031` dibuat (`in-progress`), Level: penuh.

## Hasil
- Ringkasan: Spesifikasi UI Payroll Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS) selesai di `UI-029`.
- Artefak: `docs/design/UI-029-payroll-batch1-komponen-pajak-bpjs.md`, `docs/design/_index.md`
- Verifikasi: n/a — dokumen desain (tidak ada file kode yang diubah)
- Handoff: `ARC-022` (Architect)
