# ADR-001: Arsitektur Frontend, Autentikasi Cookie/Bearer, & i18n Terpusat

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | [REQ-001](../requirements/REQ-001-auth-dashboard-shell.md) / [ARC-001](../tickets/architect/ARC-001-arsitektur-frontend-auth-i18n.md) |
| Tanggal | 2026-12-02 |

## Konteks
`hr-frontend` dibangun dari nol menggunakan **Vite + React + TypeScript**, **Axios**, **Zod**, dan **Tailwind CSS** untuk mengonsumsi REST API `hr-backend` (`/api/auth/*`, `/api/users/me`). `hr-backend` menerbitkan `accessToken` (`15m`) dan `refreshToken` (`7d`) melalui `httpOnly` cookie sekaligus mengembalikan `data.token` pada JSON response `/auth/login` dan `/auth/refresh`. Aplikasi juga harus mendukung dwibahasa (Indonesia sebagai default, Inggris sebagai alternatif) dengan konfigurasi terpusat.

## Opsi yang Dipertimbangkan

### 1. Strategi Autentikasi & Session
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A. `httpOnly` Cookie (`withCredentials: true`) + in-memory token fallback & Axios refresh interceptor** | Aman dari XSS untuk `refreshToken`, sinkron dengan mekanisme `hr-backend`, otomatis rotasi token saat `401`. | Butuh Vite dev proxy `/api` saat development agar cookie same-origin di `localhost`. | Race condition bila beberapa request paralel terkena `401` bersamaan (dimitigasi dengan single-flight refresh queue). |
| **B. Simpan JWT di `localStorage` + Bearer header** | Tidak butuh proxy cookie. | Rentan terhadap XSS; tidak memanfaatkan `httpOnly` cookie `hr-backend`. | Risiko pencurian token lebih tinggi. |

### 2. Strategi i18n (Konfigurasi Terpusat)
| Opsi | Kelebihan | Kekurangan | Risiko |
|---|---|---|---|
| **A. Typed i18n dictionary terpusat (`src/config/i18n/`) + React Context (`LanguageProvider`)** | Zero dependency tambahan, 100% type-safe (key autocomplete & compile-time check), satu file kamus per bahasa mudah diedit. | Tidak ada pluralization ICU kompleks (belum dibutuhkan di fase ini). | Rendah — dapat dimigrasi ke `react-i18next` nanti tanpa mengubah pemakaian `t(key)` di komponen. |
| **B. Pasang `i18next` + `react-i18next`** | Fitur plural/namespace lengkap. | Over-engineering untuk 3 halaman awal. | Menambah bundle & konfigurasi tanpa kebutuhan saat ini. |

## Keputusan
1. Memilih **Opsi A** untuk autentikasi (`withCredentials: true` + Vite proxy `/api` → `VITE_API_TARGET` default `http://localhost:3000`, serta single-flight Axios response interceptor untuk `POST /api/auth/refresh`). `accessToken` tidak disimpan di `localStorage`; hanya preferensi bahasa (`hr_locale`) yang disimpan di `localStorage`.
2. Memilih **Opsi A** untuk i18n terpusat (`src/config/i18n/id.ts`, `src/config/i18n/en.ts`, `src/config/i18n/index.ts`) dengan default `'id'` dan `LanguageContext`.
3. Validasi form & respons API menggunakan **Zod** (`src/features/auth/auth.schema.ts`), dipisahkan dari komponen presentasi.

## Desain

### Alur Autentikasi & Refresh Token
```mermaid
sequenceDiagram
  participant U as User (Browser)
  participant FE as hr-frontend (Axios)
  participant BE as hr-backend (/api)

  U->>FE: Submit Login (username, password)
  FE->>FE: Validasi Zod (loginSchema)
  FE->>BE: POST /api/auth/login (withCredentials: true)
  BE-->>FE: 200 { success: true, data: { token } } + Set-Cookie (httpOnly)
  FE->>BE: GET /api/users/me
  BE-->>FE: 200 { success: true, data: { user: { id, username, email, roles, permissions } } }
  FE-->>U: Redirect ke /dashboard

  Note over FE,BE: Bila request terproteksi mendapat 401:
  FE->>BE: POST /api/auth/refresh (single-flight lock)
  alt Refresh sukses (200)
    BE-->>FE: 200 { success: true, data: { token } } + Set-Cookie baru
    FE->>BE: Retry request awal
  else Refresh gagal (401)
    FE-->>U: Clear auth state & redirect /login
  end
```

### Batas Modul & Arah Dependensi
- `src/config/` → konfigurasi env (`env.ts`) & kamus i18n (`i18n/`). Tidak bergantung pada `features/` atau `pages/`.
- `src/lib/http.ts` → instance Axios terpusat (`baseURL`, `withCredentials`, interceptor refresh).
- `src/features/auth/` → skema Zod (`auth.schema.ts`), service API (`auth.api.ts`), dan `AuthContext` (`auth.context.tsx`).
- `src/components/{atoms,molecules,organisms}/` → komponen UI murni sesuai `UI-001`, tidak memanggil Axios langsung.
- `src/pages/` → komposisi halaman (`LoginPage`, `ForgotPasswordPage`, `DashboardPage`) yang menghubungkan `features/auth/` + `components/`.

## Konsekuensi
- **Positif**: Keamanan cookie `httpOnly` terjaga, kontrak BE⇄FE tervalidasi dengan Zod, terjemahan ID/EN terpusat dalam 1 folder `src/config/i18n/`, dan tidak ada ketergantungan berlebih.
- **Negatif / utang teknis**: Saat deploy terpisah (domain FE ≠ domain BE), CORS `credentials: true` & `SameSite` cookie di `hr-backend` harus disesuaikan dengan origin produksi.
- **Dampak / rollback**: Seluruh setup baru, tanpa migrasi data.

## Catatan untuk Security & QC
- **Titik sensitif**:
  1. Pastikan `withCredentials: true` aktif dan tidak pernah menyimpan `password` atau `refreshToken` di `localStorage`/`sessionStorage`.
  2. Interceptor `401` harus mengecualikan endpoint `/auth/login`, `/auth/refresh`, dan `/auth/forgot-password` agar tidak terjadi infinite loop.
  3. Pesan error API tidak boleh membocorkan stack trace ke UI.
- **Skenario kritis yang wajib diuji**:
  1. Login valid → `/users/me` → `/dashboard`.
  2. Login gagal (`401`) → tampil pesan terlokalisasi tanpa reload.
  3. Akses `/dashboard` tanpa sesi → redirect `/login`.
  4. Forgot password dengan email valid/invalid.
  5. Logout → sesi bersih → akses `/dashboard` kembali ke `/login`.
  6. Switch bahasa ID ↔ EN di Login, Forgot Password, dan Dashboard.
