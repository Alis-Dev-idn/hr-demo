import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  applyPromotionApi,
  createPromotionApi,
  deletePromotionApi,
  dismissPromotionApi,
  getDashboardPromotionRemindersApi,
  getPromotionSettingsApi,
  listPromotionsApi,
  updatePromotionApi,
  updatePromotionSettingsApi,
} from '../../../main/features/promotions/promotions.api';

describe('features/promotions/promotions.api', () => {
  it('calls promotion CRUD, settings, and reminder endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({ data: { data: { items: [] } } });
    await listPromotionsApi({ signal: 'red' });

    getSpy.mockResolvedValueOnce({ data: { data: { orgReminders: [], myReminders: [] } } });
    await getDashboardPromotionRemindersApi();

    getSpy.mockResolvedValueOnce({ data: { data: { yellowThresholdDays: 30, designatedPositionIds: [] } } });
    await getPromotionSettingsApi();

    vi.spyOn(http, 'put').mockResolvedValueOnce({ data: { data: { yellowThresholdDays: 14, designatedPositionIds: [] } } });
    await updatePromotionSettingsApi({ yellowThresholdDays: 14, designatedPositionIds: [] });

    const postSpy = vi.spyOn(http, 'post');
    postSpy.mockResolvedValueOnce({ data: { data: { id: 'p1' } } });
    await createPromotionApi({ employeeId: 'e1', toPositionId: 'pos2', mode: 'manual' });

    vi.spyOn(http, 'patch').mockResolvedValueOnce({ data: { data: { id: 'p1' } } });
    await updatePromotionApi('p1', { notes: 'updated' });

    postSpy.mockResolvedValueOnce({ data: { data: { id: 'p1', status: 'applied' } } });
    await applyPromotionApi('p1');

    postSpy.mockResolvedValueOnce({ data: { data: { id: 'p1', status: 'dismissed' } } });
    await dismissPromotionApi('p1');

    vi.spyOn(http, 'delete').mockResolvedValueOnce({ data: { data: { id: 'p1' } } });
    expect(await deletePromotionApi('p1')).toEqual({ id: 'p1' });
  });
});
