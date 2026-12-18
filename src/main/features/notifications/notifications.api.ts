import { http } from '../../lib/http';
import type { NotificationListResponse } from '../../data/types/notification.types';

export type {
  NotificationItemDto,
  NotificationSeverity,
  NotificationType,
} from '../../data/types/notification.types';

export type { NotificationListResponse };

export async function listNotificationsApi(params?: {
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}): Promise<NotificationListResponse> {
  const { data } = await http.get('/notifications', { params });
  return data.data;
}

export async function markNotificationReadApi(id: string): Promise<{ id: string; isRead: boolean }> {
  const { data } = await http.patch(`/notifications/${id}/read`);
  return data.data;
}

export async function markAllNotificationsReadApi(): Promise<{ updatedCount: number }> {
  const { data } = await http.post('/notifications/read-all');
  return data.data;
}
