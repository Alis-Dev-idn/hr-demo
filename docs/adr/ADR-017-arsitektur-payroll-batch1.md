# ADR-017: Arsitektur Payroll & Kompensasi Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS)

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-031 / ARC-022 |
| Tanggal | 2026-12-11 |

## Konteks
Menu Payroll (`300`) memiliki 7 submenu (`301`–`307`). Batch 1 membangun fondasi data dan aturan kompensasi:
1. **`303` Komponen Gaji & Struktur Gaji Pegawai**: katalog tunjangan/potongan & gaji pokok + komponen tetap per pegawai.
2. **`304` Pengaturan Pajak PPh 21 & BPJS**: tarif BPJS & metode PPh 21 (`TER 2024+` atau `Progresif Pasal 17` + tabel PTKP) yang dapat dikonfigurasi serta diuji via simulasi cepat.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A: Modul `payroll` terpisah di `hr-backend` dengan 3 koleksi (`payroll_components`, `employee_salary_structures`, `payroll_tax_bpjs_settings`) scoped `ownerId`** | Terisolasi rapi, mendukung multi-tenant (`SaaS` per `ownerId` & `Standalone`), siap diperluas ke Batch 2 (`305`/`306`) & Batch 3 (`301`/`302`/`307`). | Menambah 1 modul baru di `src/modules/payroll/`. | Rendah — tidak menyentuh skema `employees` lama. |
| **B: Menyimpan gaji langsung di dokumen `EmployeeModel`** | Lebih sedikit join/lookup. | Membebani dokumen pegawai dengan data finansial sensitif & sulit diaudit RBAC per `303`. | Sedang — risiko kebocoran data gaji di endpoint daftar pegawai umum. |

## Keputusan
Memilih **Opsi A** — memisahkan modul `src/modules/payroll/` (`payroll.model.ts`, `payroll.schema.ts`, `payroll.service.ts`, `payroll.controller.ts`, `payroll.route.ts`) dengan scoping `ownerId` (menggunakan helper `resolveOwnerId` yang sudah ada di proyek).

### 1. Skema Data (`src/models/payroll/payroll.model.ts`)
- **`payroll_components`** (`PayrollComponentModel`):
  - `ownerId: string | null`, `code: string` (unik per `ownerId`), `name: string`
  - `type: 'allowance' | 'deduction'` (Tunjangan / Potongan)
  - `calcMethod: 'fixed' | 'percentage_base' | 'per_attendance_day'`
  - `defaultAmount: number` (nominal atau persentase)
  - `isTaxable: boolean` (masuk objek PPh 21)
  - `isActive: boolean`
- **`employee_salary_structures`** (`EmployeeSalaryStructureModel`):
  - `ownerId: string | null`, `employeeId: ObjectId` (unik per `ownerId` + `employeeId`)
  - `baseSalary: number`
  - `ptkpStatus: 'TK/0' | 'TK/1' | 'TK/2' | 'TK/3' | 'K/0' | 'K/1' | 'K/2' | 'K/3'` (default `'TK/0'`)
  - `participateBpjsKes: boolean`, `participateBpjsTk: boolean`
  - `components: Array<{ componentId: ObjectId; amount: number; isEnabled: boolean }>`
  - `notes?: string`
- **`payroll_tax_bpjs_settings`** (`PayrollTaxBpjsSettingModel`):
  - `ownerId: string | null` (unik per `ownerId`)
  - `bpjs`:
    - `kesEmployeePct: 1`, `kesCompanyPct: 4`, `kesSalaryCap: 12_000_000`
    - `jhtEmployeePct: 2`, `jhtCompanyPct: 3.7`
    - `jpEmployeePct: 1`, `jpCompanyPct: 2`, `jpSalaryCap: 10_042_300`
    - `jkkCompanyPct: 0.24`, `jkmCompanyPct: 0.3`
  - `pph21`:
    - `method: 'ter' | 'progressive'` (default `'ter'`)
    - `ptkpValues`: map `TK/0` (`54_000_000`) s.d. `K/3` (`72_000_000`)
    - `biayaJabatanPct: 5`, `biayaJabatanMaxMonthly: 500_000`

### 2. Kontrak API (`/api/payroll`)
Seluruh endpoint menggunakan `auth: 'authenticated'` dan RBAC `PermissionSubMenuCode.MENU_KOMPONEN_GAJI` (`303`) atau `PermissionSubMenuCode.MENU_PAJAK_BPJS` (`304`):
- **Komponen Gaji (`303`):**
  - `GET /api/payroll/components` (`READ`) — query `search`, `type`, `isActive`
  - `POST /api/payroll/components` (`CREATE`)
  - `PATCH /api/payroll/components/:id` (`UPDATE`)
  - `DELETE /api/payroll/components/:id` (`DELETE`)
- **Struktur Gaji Pegawai (`303`):**
  - `GET /api/payroll/salary-structures` (`READ`) — paginasi `page`, `limit`, `search`, `ptkpStatus`
  - `PUT /api/payroll/salary-structures/:employeeId` (`UPDATE`) — upsert struktur gaji pegawai
  - `DELETE /api/payroll/salary-structures/:employeeId` (`DELETE`)
- **Pengaturan Pajak & BPJS (`304`):**
  - `GET /api/payroll/tax-bpjs-settings` (`READ`) — kembalikan pengaturan tersimpan atau default Indonesia
  - `PUT /api/payroll/tax-bpjs-settings` (`UPDATE`) — simpan konfigurasi BPJS & PPh 21
  - `POST /api/payroll/tax-bpjs-settings/simulate` (`READ`) — hitung simulasi cepat BPJS (karyawan & perusahaan), PPh 21 bulanan (TER kategori A/B/C atau Pasal 17), dan Gaji Bersih.
