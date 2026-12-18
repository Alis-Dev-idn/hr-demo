import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  createUserApi,
  deactivateMeApi,
  deactivateUserApi,
  getMyThemeApi,
  getUserByIdApi,
  listUsersApi,
  resetMyThemeApi,
  updateMeApi,
  updateMyThemeApi,
  updateUserApi,
  uploadMyAvatarApi,
  uploadMyThemeLogoApi,
} from '../../../main/features/users/users.api';

const sampleUser = {
  idUser: 'u1',
  idRole: 'r1',
  username: 'alice',
  email: 'alice@example.com',
  isActive: true,
};

describe('features/users/users.api', () => {
  it('calls user management and profile endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { items: [sampleUser], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } },
    });
    expect((await listUsersApi({ page: 1, search: 'a' })).items).toHaveLength(1);

    getSpy.mockResolvedValueOnce({ data: { success: true, data: sampleUser } });
    expect((await getUserByIdApi('u1')).username).toBe('alice');

    const postSpy = vi.spyOn(http, 'post');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: sampleUser } });
    await createUserApi({ username: 'alice', password: 'secret12', idRole: 'r1' });

    const putSpy = vi.spyOn(http, 'put');
    const patchSpy = vi.spyOn(http, 'patch');
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: sampleUser } });
    await updateUserApi('u1', { email: 'new@example.com' });

    const delSpy = vi.spyOn(http, 'delete');
    delSpy.mockResolvedValueOnce({ data: { success: true, data: { ok: true, idUser: 'u1', isActive: false, message: 'ok' } } });
    await deactivateUserApi('u1');

    patchSpy.mockResolvedValueOnce({ data: { success: true, data: sampleUser } });
    await updateMeApi({ username: 'alice2' });

    postSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: { ok: true, avatarUrl: '/a.png', fileId: 'f1', fileName: 'a.png', mimeType: 'image/png', size: 10, message: 'ok' },
      },
    });
    await uploadMyAvatarApi(new Blob(['img']));

    delSpy.mockResolvedValueOnce({ data: { success: true, data: { ok: true, idUser: 'u1', isActive: false, message: 'ok' } } });
    await deactivateMeApi();

    getSpy.mockResolvedValueOnce({ data: { data: { themePreferences: null } } });
    expect(await getMyThemeApi()).toBeNull();

    const theme = {
      primaryColor: '#111',
      primaryHoverColor: '#222',
      secondaryColor: '#333',
      tertiaryColor: '#444',
      surfaceColor: '#fff',
    };
    putSpy.mockResolvedValueOnce({ data: { data: { themePreferences: theme } } });
    expect(await updateMyThemeApi(theme)).toEqual(theme);

    postSpy.mockResolvedValueOnce({
      data: { data: { fileId: 'f1', themePreferences: { ...theme, logoUrl: '/logo.png' } } },
    });
    await uploadMyThemeLogoApi(new File(['x'], 'logo.png', { type: 'image/png' }));

    delSpy.mockResolvedValueOnce({ data: {} });
    await resetMyThemeApi();
  });
});
