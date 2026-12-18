# SE-208: Fix Error Login `GET /api/users/me` 200 Gagal Parse Zod Saat Ada Implicit Approval Permission (`permissionId` Kosong)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 12:35 |

## Tugas
Memperbaiki bug di mana login / `fetchMeApi()` menampilkan pesan `"Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."` meskipun `GET /api/users/me` mengembalikan HTTP `200`, karena item permission implisit (seperti `MENU_SHIFT_JADWAL` kode `402` untuk approver) tidak memiliki field `permissionId` sedangkan `permissionSchema` di `auth.schema.ts` mewajibkan `permissionId: z.string()`.

## Referensi
- File: `src/main/features/auth/auth.schema.ts`, `src/main/features/auth/auth.api.ts`

## Keputusan & Klarifikasi
<!-- Level: mini — perbaikan skema Zod `permissionSchema` pada `auth.schema.ts` (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — hasil uji `GET /api/users/me` akun `nasim.suwarno` membuktikan item `code: 402` (`MENU_SHIFT_JADWAL`) tidak memiliki `permissionId`. | - | verifikasi API lokal |

## Kriteria Selesai
- [x] `permissionId` pada `permissionSchema` di `auth.schema.ts` bersifat opsional (`z.string().optional()`).
- [x] `npx.cmd tsc --noEmit` (file `auth.schema.ts`) dan `npx.cmd vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Ubah `permissionId: z.string().optional()` di `src/main/features/auth/auth.schema.ts`
- [x] Verifikasi build, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 12:35 — Fix diterapkan, `vite build` lulus (690ms) & 0 error pada `auth.schema.ts`, `CHANGELOG.md` diperbarui, tiket ditutup (`done`).
- 2026-12-17 12:32 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Memperbaiki gagal parse Zod `GET /api/users/me` saat ada permission implisit tanpa `permissionId`.
- Kelas perubahan: fe
- Perubahan: `hr-frontend/src/main/features/auth/auth.schema.ts`.
- Verifikasi: Uji `POST /api/auth/login` + `GET /api/users/me` untuk `nasim.suwarno` → `code: 402` tanpa `permissionId` terkonfirmasi; `npx.cmd vite build` → sukses dalam 690ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
