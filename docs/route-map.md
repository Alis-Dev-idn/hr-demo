# Route Map & Arsitektur — HR Frontend

## 1. Arsitektur Umum
`hr-frontend` adalah Single Page Application (SPA) berbasis **Vite + React + TypeScript** yang menjadi antarmuka pengguna untuk sistem HR. Aplikasi berkomunikasi dengan `hr-backend` melalui REST API (`/api/*`) menggunakan **Axios** dengan `httpOnly` cookie (`withCredentials: true`) dan mekanisme auto-refresh token pada respons `401`. Validasi form dan kontrak payload menggunakan **Zod**, sedangkan styling menggunakan **Tailwind CSS** sesuai token desain `UI-001`.

> Catatan `api-spec.md`: `hr-frontend` tidak memiliki backend sendiri; kontrak REST API dikelola di `../hr-backend/docs/api-spec.md` (dan diringkas di `docs/api-spec.md` sebagai referensi konsumen).

## 2. Struktur Folder (Rencana Target `SE-001`)
```
hr-frontend/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
├── .env.example
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                     # Tailwind CSS + theme tokens (colors.png & fonts)
    ├── assets/img/                   # logo.png, colors.png
    ├── config/
    │   ├── env.ts                    # Validasi env Vite (Zod)
    │   └── i18n/                     # Konfigurasi terpusat dwibahasa (ID/EN)
    │       ├── index.ts
    │       ├── id.ts
    │       ├── en.ts
    │       └── context.tsx
    ├── data/
    │   ├── index.ts                  # Barrel export data master
    │   └── permissions.data.ts       # Enum & katalog user permission (sinkron dgn BE)
    ├── lib/
    │   ├── http.ts                   # Axios instance + single-flight refresh interceptor
    │   ├── rbac.ts                   # Helper isSuperAdmin, hasPermission, filter akses
    │   ├── master-data-filter.ts     # Helper filter cascading Departemen -> Jabatan -> Golongan & Lokasi
    │   ├── motion.ts                 # Konfigurasi spring & stagger variants (motion)
    │   └── error.ts                  # Ekstraksi pesan error API terstruktur
    ├── features/
    │   ├── auth/
    │   │   ├── auth.schema.ts        # Skema Zod request & response auth/user
    │   │   ├── auth.api.ts           # Pemanggilan /auth/* & /users/me
    │   │   └── auth.context.tsx      # AuthProvider, useAuth, session bootstrap
    │   ├── users/
    │   │   ├── users.schema.ts       # Skema Zod UserDto, pagination, create/update/me
    │   │   ├── users.api.ts          # Pemanggilan /users & /users/me
    │   │   └── UserFormModal.tsx     # Modal Tambah/Edit User
    │   └── roles/
    │       ├── roles.schema.ts       # Skema Zod RoleDto, PermissionDto, payload
    │       ├── roles.api.ts          # Pemanggilan /role & /role/permission
    │       ├── RoleFormModal.tsx     # Modal Tambah Role
    │       ├── RoleMatrixPanel.tsx   # Panel kanan Matriks Hak Akses (blok 100-900)
    │       ├── PermissionFormModal.tsx # Modal Tambah/Edit Master Permission
    │       └── PermissionMasterTab.tsx # Tab CRUD Master Permission
    ├── components/
    │   ├── atoms/                    # BrandLogo, Card, Button, Input, Select, Checkbox, Switch, Badge, RollingNumber, Spinner, Skeleton + index.ts
    │   ├── molecules/                # ActionMenu, BottomSheet, FormSection, InfoTooltip, FormField, LanguageSwitcher, AlertBanner, UserChip, NavItem, SearchInput, Pagination, Tabs, EmptyState + index.ts
    │   ├── organisms/                # AuthCard, Sidebar, Topbar, ConfirmDialog, Modal, WelcomeCard, EmptyWorkspaceCard + index.ts
    │   └── templates/                # AuthLayout, DashboardLayout, RouteGuards + index.ts
    └── pages/
        ├── LoginPage.tsx
        ├── ForgotPasswordPage.tsx
        ├── DashboardPage.tsx
        ├── UsersPage.tsx
        ├── UserDetailPage.tsx
        ├── RolesPage.tsx
        ├── ProfilePage.tsx
        ├── AttendanceLogPage.tsx       # /attendance/logs (401)
        ├── ShiftSchedulePage.tsx       # /attendance/shifts (402)
        ├── HolidayCalendarPage.tsx     # /attendance/holidays (406)
        ├── LeaveRequestPage.tsx        # /attendance/leaves (403)
        ├── OvertimePage.tsx            # /attendance/overtimes (404)
        ├── LeaveQuotaPage.tsx          # /attendance/leave-quotas (405)
        ├── CompanyProfilePage.tsx      # /settings/company (501)
        ├── SystemRulesPage.tsx         # /settings/rules (502)
        ├── MasterDataPage.tsx          # /settings/master-data (503)
        ├── EmployeesPage.tsx           # /employees/list (101)
        ├── EmployeeCreatePage.tsx      # /employees/new (Tambah Pegawai Multiple)
        ├── OrgChartPage.tsx            # /employees/org-chart (102)
        ├── ContractsPage.tsx           # /employees/contracts (103)
        ├── EmployeeDocumentsPage.tsx   # /employees/documents (104)
        ├── OnboardingPage.tsx          # /employees/onboarding (105)
        └── AttendanceReportPage.tsx    # /reports/attendance (802)
        ├── UserDetailPage.tsx
        ├── RolesPage.tsx
        └── ProfilePage.tsx
```

## 3. Peta Route / Navigasi
| Route | Akses | Lokasi Kode | Deskripsi Singkat |
|---|---|---|---|
| `/` | Redirect | `src/App.tsx` | Redirect ke `/dashboard` (atau `/login` bila belum login) |
| `/login` | Guest-only | `src/pages/LoginPage.tsx` | Halaman Login (Boxed), konsumsi `POST /api/auth/login` |
| `/forgot-password` | Guest-only | `src/pages/ForgotPasswordPage.tsx` | Halaman Lupa Kata Sandi, konsumsi `POST /api/auth/forgot-password` |
| `/dashboard` | Protected | `src/pages/DashboardPage.tsx` | Dashboard Shell, tampilkan profil `GET /api/users/me` & Logout |
| `/users` | Protected (`201:READ`) | `src/pages/UsersPage.tsx` | Manajemen Daftar User terkelompok (`GET/POST /api/users`) |
| `/users/new` | Protected (`201:CREATE`) | `src/main/pages/users/UserCreatePage.tsx` | Tambah User Multiple (satu atau beberapa akun sekaligus) |
| `/users/:id` | Protected (`201:READ`) | `src/pages/UserDetailPage.tsx` | Detail User, aksi Edit/Hak Akses/Nonaktifkan/Hapus Permanen Berlapis, & daftar user bawahan |
| `/employees/new` | Protected (`101:CREATE`) | `src/main/pages/employees/EmployeeCreatePage.tsx` | Tambah Pegawai Multiple (satu atau beberapa pegawai sekaligus) |
| `/roles` | Protected (`202:READ` / `201:READ`) | `src/pages/RolesPage.tsx` | Role & Matriks Permission + Tab Master Permission (`/api/role*`) |
| `/profile` | Protected | `src/pages/ProfilePage.tsx` | Profil Saya, ubah profil/password & nonaktifkan akun (`/api/users/me`) |
| `*` | Fallback | `src/App.tsx` | Redirect ke `/` |

## 4. Konvensi Penamaan
- **Halaman**: `<Nama>Page.tsx` di `src/pages/`.
- **Komponen UI**: PascalCase di `src/components/{atoms,molecules,organisms,templates}/`.
- **Fitur/Domain**: `<domain>.<layer>.ts(x)` di `src/features/<domain>/` (`schema`, `api`, `context`).
- **Kamus i18n**: satu file per kode bahasa (`id.ts`, `en.ts`) dengan tipe struktur identik (`TranslationKeys`).

## 5. Dependency Utama
| Library | Untuk Apa |
|---|---|
| `react`, `react-dom` | UI library utama |
| `react-router-dom` | Client-side routing & route guards |
| `axios` | HTTP client & interceptor refresh token |
| `zod` | Validasi skema form, env, & respons API |
| `lucide-react` | Ikon UI konsisten |
| `tailwindcss`, `@tailwindcss/vite` | Utility-first CSS & design tokens |
