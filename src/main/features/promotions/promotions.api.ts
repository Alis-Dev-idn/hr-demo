import { http } from '../../lib/http';
import type {
  CreatePromotionPayload,
  DashboardPromotionRemindersDto,
  PromotionItemDto,
  PromotionListResponse,
  PromotionMode,
  PromotionSettingsDto,
  PromotionSignal,
  PromotionStatus,
  UpdatePromotionPayload,
} from '../../data/types/promotion.types';

export type { PromotionSummaryDto } from '../../data/types/promotion.types';

export type {
  CreatePromotionPayload,
  DashboardPromotionRemindersDto,
  PromotionItemDto,
  PromotionListResponse,
  PromotionMode,
  PromotionSettingsDto,
  PromotionSignal,
  PromotionStatus,
  UpdatePromotionPayload,
};

export async function listPromotionsApi(params?: {
  signal?: PromotionSignal;
  mode?: PromotionMode;
  status?: PromotionStatus;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PromotionListResponse> {
  const { data } = await http.get('/promotions', { params });
  return data.data;
}

export async function getDashboardPromotionRemindersApi(): Promise<DashboardPromotionRemindersDto> {
  const { data } = await http.get('/promotions/reminders');
  return data.data;
}

export async function getMyPromotionsApi(): Promise<{
  items: PromotionItemDto[];
  yellowThresholdDays: number;
}> {
  const { data } = await http.get('/promotions/my');
  return data.data;
}

export async function getEmployeePromotionsApi(employeeId: string): Promise<{
  items: PromotionItemDto[];
  yellowThresholdDays: number;
}> {
  const { data } = await http.get(`/promotions/employee/${employeeId}`);
  return data.data;
}

export async function getPromotionSettingsApi(): Promise<PromotionSettingsDto> {
  const { data } = await http.get('/promotions/settings');
  return data.data;
}

export async function updatePromotionSettingsApi(
  payload: PromotionSettingsDto
): Promise<PromotionSettingsDto> {
  const { data } = await http.put('/promotions/settings', payload);
  return data.data;
}

export async function createPromotionApi(
  payload: CreatePromotionPayload
): Promise<PromotionItemDto> {
  const { data } = await http.post('/promotions', payload);
  return data.data;
}

export async function updatePromotionApi(
  id: string,
  payload: UpdatePromotionPayload
): Promise<PromotionItemDto> {
  const { data } = await http.patch(`/promotions/${id}`, payload);
  return data.data;
}

export async function applyPromotionApi(id: string, notes?: string): Promise<PromotionItemDto> {
  const { data } = await http.post(`/promotions/${id}/apply`, { notes });
  return data.data;
}

export async function dismissPromotionApi(id: string, notes?: string): Promise<PromotionItemDto> {
  const { data } = await http.post(`/promotions/${id}/dismiss`, { notes });
  return data.data;
}

export async function deletePromotionApi(id: string): Promise<{ id: string }> {
  const { data } = await http.delete(`/promotions/${id}`);
  return data.data;
}
