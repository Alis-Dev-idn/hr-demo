# ADR-002: Pemisahan Enum & Katalog User Permission ke Folder `src/data/`

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-003 / ARC-003 |
| Tanggal | 2026-12-02 |

## Konteks
Saat ini di `hr-backend`, definisi enum permission (`PermissionMenuCode`, `PermissionSubMenuCode`, `PermissionActionCode`, `PermissionResourceType`) berada di `src/models/users/user.permission.model.ts`, sedangkan `PERMISSION_CATALOG` berada di `src/modules/auth/permission.sync.ts`. Di `hr-frontend`, belum ada folder `src/data/` maupun definisi enum permission untuk kebutuhan UI role/sidebar mendatang.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A. Pusat `src/data/permissions.data.ts` + barrel `src/data/index.ts` di BE & FE** | Pemisahan tanggung jawab jelas (model hanya skema DB, sync hanya logika sinkronisasi), siap dipakai FE & BE dengan kontrak identik | Perlu menjaga sinkronisasi manual antara BE & FE saat menu baru ditambahkan | Rendah (re-export di model menjaga kompatibilitas mundur) |
| **B. Hanya enum di `src/data/`, `PERMISSION_CATALOG` tetap di `permission.sync.ts`** | Perubahan lebih kecil | Data master permission masih terpecah di dua lokasi | Rendah |

## Keputusan
Memilih **Opsi A**: memusatkan semua enum permission (`PermissionMenuCode`, `PermissionSubMenuCode`, `PermissionActionCode`, `PermissionResourceType`) dan `PERMISSION_CATALOG` ke `src/data/permissions.data.ts` (diekspor ulang via `src/data/index.ts`) di `hr-backend` dan `hr-frontend`.

## Desain
- **`hr-backend`**:
  - `src/data/permissions.data.ts`: sumber kebenaran enum, tipe, `ALL_CRUD_ACTIONS`, `PermissionCatalogItem`, dan `PERMISSION_CATALOG`.
  - `src/data/index.ts`: barrel export.
  - `src/models/users/user.permission.model.ts`: mengimpor dari `../../data/permissions.data` dan melakukan re-export untuk kompatibilitas mundur.
  - `src/modules/auth/permission.sync.ts`: mengimpor `PERMISSION_CATALOG` dan enum dari `../../data/permissions.data` (serta re-export `PERMISSION_CATALOG` & `PermissionCatalogItem`).
  - Modul lain (`user.role.model.ts`, `role.route.ts`, `role.schema.ts`, `role.service.ts`, `user.route.ts`) mengimpor langsung dari `../../data/permissions.data`.
- **`hr-frontend`**:
  - `src/data/permissions.data.ts` & `src/data/index.ts`: padanan kontrak identik (siap dipakai modul Role & Sidebar filtering pada tiket berikutnya).

## Konsekuensi
- Positif: Model Mongoose lebih bersih; data master permission mudah ditemukan dan diperluas setelah user memfilter katalog `UI-003`.
- Negatif / utang teknis: Belum menggunakan shared npm package antara BE & FE, sehingga penambahan menu baru di `UI-003` nanti perlu disinkronkan di kedua file `permissions.data.ts`.
- Dampak ke modul / migrasi / rollback: Tidak mengubah skema DB maupun kontrak API; rollback cukup mengembalikan import.

## Catatan untuk Security & QC
- Titik sensitif: Pastikan nilai enum numeric (`100`, `101`, `200`, `201`, dst.) dan string action (`CREATE`, `READ`, `UPDATE`, `DELETE`) tidak berubah saat dipindahkan.
- Skenario kritis yang wajib diuji: Verifikasi TypeScript build (`npm.cmd run build` di `hr-backend`, `npm.cmd run typecheck && npm.cmd run build` di `hr-frontend`).
