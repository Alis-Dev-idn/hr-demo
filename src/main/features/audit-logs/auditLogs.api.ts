import { z } from 'zod';
import { http } from '../../lib/http';

export const auditChangeItemSchema = z.object({
  field: z.string(),
  from: z.unknown().nullable().optional(),
  to: z.unknown().nullable().optional(),
});

import type { AuditActorScope } from '../../data/types/audit-log.types';

export type { AuditActorScope };

export const auditLogItemSchema = z.object({
  id: z.string(),
  actorId: z.string(),
  actorUsername: z.string(),
  actorRoles: z.array(z.string()),
  actorScope: z.enum(['superadmin', 'admin', 'employee']).optional(),
  ownerId: z.string().nullable().optional(),
  action: z.enum(['CREATE', 'UPDATE', 'DELETE']),
  module: z.string(),
  method: z.string(),
  path: z.string(),
  targetId: z.string().nullable().optional(),
  statusCode: z.number(),
  summary: z.string().optional(),
  changes: z.array(auditChangeItemSchema),
  ip: z.string().nullable().optional(),
  createdAt: z.number(),
});

export type AuditLogItem = z.infer<typeof auditLogItemSchema>;

export const auditLogListResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ok: z.boolean().optional(),
    items: z.array(auditLogItemSchema),
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
});

export type AuditLogListData = z.infer<typeof auditLogListResponseSchema>['data'];

export async function listAuditLogsApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  action?: 'CREATE' | 'UPDATE' | 'DELETE' | '';
  actorId?: string;
  scope?: AuditActorScope | '';
  ownerId?: string;
  startDate?: string;
  endDate?: string;
}): Promise<AuditLogListData> {
  const clean: Record<string, string | number> = {};
  if (params.page) clean.page = params.page;
  if (params.limit) clean.limit = params.limit;
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.action) clean.action = params.action;
  if (params.actorId?.trim()) clean.actorId = params.actorId.trim();
  if (params.scope) clean.scope = params.scope;
  if (params.ownerId?.trim()) clean.ownerId = params.ownerId.trim();
  if (params.startDate) clean.startDate = params.startDate;
  if (params.endDate) clean.endDate = params.endDate;

  const res = await http.get('/audit-logs', { params: clean });
  return auditLogListResponseSchema.parse(res.data).data;
}

export const dailyAuditLogItemSchema = z.object({
  date: z.string(),
  totalActions: z.number(),
  createCount: z.number(),
  updateCount: z.number(),
  deleteCount: z.number(),
  actorsCount: z.number(),
  modules: z.array(z.string()),
  latestAt: z.number(),
});

export type DailyAuditLogItem = z.infer<typeof dailyAuditLogItemSchema>;

export const dailyAuditLogListResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ok: z.boolean().optional(),
    items: z.array(dailyAuditLogItemSchema),
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
});

export type DailyAuditLogListData = z.infer<typeof dailyAuditLogListResponseSchema>['data'];

export async function listDailyAuditLogsApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  action?: 'CREATE' | 'UPDATE' | 'DELETE' | '';
  actorId?: string;
  scope?: AuditActorScope | '';
  ownerId?: string;
  startDate?: string;
  endDate?: string;
}): Promise<DailyAuditLogListData> {
  const clean: Record<string, string | number> = {};
  if (params.page) clean.page = params.page;
  if (params.limit) clean.limit = params.limit;
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.action) clean.action = params.action;
  if (params.actorId?.trim()) clean.actorId = params.actorId.trim();
  if (params.scope) clean.scope = params.scope;
  if (params.ownerId?.trim()) clean.ownerId = params.ownerId.trim();
  if (params.startDate) clean.startDate = params.startDate;
  if (params.endDate) clean.endDate = params.endDate;

  const res = await http.get('/audit-logs/daily', { params: clean });
  return dailyAuditLogListResponseSchema.parse(res.data).data;
}
