import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  listNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from '../../../main/features/notifications/notifications.api';

describe('features/notifications/notifications.api', () => {
  it('lists and marks notifications as read', async () => {
    vi.spyOn(http, 'get').mockResolvedValueOnce({
      data: { data: { items: [], unreadCount: 0, pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } } },
    });
    const list = await listNotificationsApi({ unreadOnly: true });
    expect(list.unreadCount).toBe(0);

    vi.spyOn(http, 'patch').mockResolvedValueOnce({ data: { data: { id: 'n1', isRead: true } } });
    expect(await markNotificationReadApi('n1')).toEqual({ id: 'n1', isRead: true });

    vi.spyOn(http, 'post').mockResolvedValueOnce({ data: { data: { updatedCount: 3 } } });
    expect(await markAllNotificationsReadApi()).toEqual({ updatedCount: 3 });
  });
});
