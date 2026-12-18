# SE-211: Fix `customPermissions` Tidak Terkirim Saat Simpan Hak Akses Khusus User

- **ID**: SE-211
- **Peran**: Software Engineer
- **Jenis**: bug
- **Status**: done
- **Prioritas**: P0
- **Induk**: -
- **Tanggal Dibuat**: 2026-12-17
- **Tanggal Diperbarui**: 2026-12-17

---

## Ringkasan Masalah

Pada halaman Detail User maupun Daftar User (`UserPermissionModal`), ketika admin memberikan atau mengubah **Hak Akses Khusus** (`customPermissions`) lalu menekan Simpan, request `PATCH /api/users/:id` berhasil (200 OK) tetapi perubahan tidak tersimpan di database.

**Akar Masalah:**
Di `src/main/features/users/users.api.ts`, fungsi `updateUserApi` (dan `createUserApi`) tidak menyertakan field `payload.customPermissions` ke dalam objek `body` yang dikirim ke backend. Akibatnya backend menerima `customPermissions: undefined` dan mengabaikan pembaruan override permission user.

## Perubahan

- `src/main/features/users/users.api.ts`:
  - Menambahkan `...(payload.customPermissions !== undefined ? { customPermissions: payload.customPermissions } : {})` pada `createUserApi` dan `updateUserApi`.

## Verifikasi

- `npx.cmd tsc --noEmit` (filtered `users.api.ts`): 0 error.
- `npx.cmd vite build`: sukses.
