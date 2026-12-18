export type NotificationType = 'promotion_reminder' | 'promotion_applied' | 'system';
export type NotificationSeverity = 'info' | 'green' | 'yellow' | 'red';

export interface NotificationItemDto {
  id: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  readAt: number | null;
  createdAt: number | null;
}

export interface NotificationListResponse {
  items: NotificationItemDto[];
  unreadCount: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
