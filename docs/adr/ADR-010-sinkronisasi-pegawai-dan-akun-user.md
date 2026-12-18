# ADR-010: Sinkronisasi Tambah Pegawai, Pembuatan Akun User, & Validasi Kuota Atomik

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-015 / ARC-013 |
| Tanggal | 2026-12-06 |

## Konteks
Sebelumnya (`SE-028`), `Employee` dan `User` dibuat secara terpisah (`POST /api/employees` hanya menerima `idUser` opsional). Akibatnya, admin harus membuat akun di `/users` terlebih dahulu sebelum menautkannya di `/employees`. Dibutuhkan mekanisme satu langkah pada `POST /api/employees` untuk langsung membuatkan akun login (`User`) dengan validasi kuota SaaS ganda (`employeeQuota` + `userQuota`) serta sinkronisasi status `inactive` pada `PATCH /api/employees/:id`.

## Opsi yang Dipertimbangkan
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A. Orkestrasi di Backend (`POST /api/employees` menerima `createAccount` opsional) + Compensating Rollback** | 1 request atomik dari FE; validasi NIP, kuota pegawai, kuota user, dan keunikan username/email terjadi sebelum penulisan; aman di MongoDB standalone tanpa replica set (rollback hapus user jika insert pegawai gagal). | Sedikit menambah kompleksitas `EmployeeService.createEmployee`. | Race condition minimal pada NIP/username unik (ditangani dengan compensating delete). |
| B. Dua request terpisah dari Frontend (`POST /api/users` lalu `POST /api/employees`) | Backend tidak berubah. | Rentan membuat akun user yatim (*orphan*) jika `POST /api/employees` gagal (mis. NIP duplikat atau kuota pegawai penuh). | Data tidak konsisten di produksi. |

## Keputusan
Memilih **Opsi A**: `POST /api/employees` menerima field opsional `createAccount?: { username: string; password: string; idRole?: string }`.

1. **Validasi Pra-Tulis (Fail-Fast):**
   - Jika `employmentStatus !== 'inactive'`, cek `employeeQuota`.
   - Cek duplikasi `employeeNumber` (`ownerId` + `employeeNumber`).
   - Jika `createAccount` dikirim:
     - Tolak (`400`) jika `idUser` juga dikirim bersamaan (mutually exclusive).
     - Resolve `idRole` (jika kosong, cari role default bernama `'User'` case-insensitive).
     - Validasi hak penetapan role (`assertRoleAssignableByActor`).
     - Cek `userQuota` (jika `employmentStatus !== 'inactive'`).
     - Cek keunikan `username` & `email` di `UsersModel`.
2. **Eksekusi & Compensating Rollback:**
   - Buat user baru (`UsersModel`) melalui `UserService` (password di-hash Argon2/bcrypt sesuai helper eksisting, `isActive: employmentStatus !== 'inactive'`).
   - Buat `EmployeeModel` dengan `idUser` merujuk ke user baru.
   - Jika pembuatan `EmployeeModel` gagal, hapus dokumen user yang baru dibuat agar tidak ada akun yatim.
3. **Sinkronisasi Status Nonaktif (`PATCH /api/employees/:id`):**
   - Saat `employmentStatus` diubah menjadi `'inactive'` dan pegawai memiliki `idUser` (dan bukan akun aktor yang sedang login), otomatis set `isActive: false` pada `UsersModel` terkait.

## Konsekuensi
- **Positif:** Alur tambah pegawai + akun user menjadi 1 langkah atomik, kuota SaaS tetap akurat, dan eks-pegawai yang dinonaktifkan langsung kehilangan akses login.
- **Negatif / utang teknis:** Memakai compensating delete alih-alih MongoDB multi-document transaction agar tetap kompatibel dengan MongoDB standalone lokal.

## Catatan untuk Security & QC
- **Titik sensitif:**
  - Role escalation: `createAccount.idRole` wajib melewati `assertRoleAssignableByActor` agar Admin tidak bisa membuat akun `Admin` atau `SuperAdmin` lewat endpoint pegawai.
  - Self-lockout: sinkronisasi `inactive` → `isActive = false` wajib melewati guard `String(emp.idUser) !== actor.id`.
  - Password minimal 6 karakter dan tidak pernah dikembalikan di response DTO.
