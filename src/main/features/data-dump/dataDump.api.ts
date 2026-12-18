import { z } from 'zod';
import { http } from '../../lib/http';

export const dataDumpTargetSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.number().nullable(),
});

export type DataDumpTarget = z.infer<typeof dataDumpTargetSchema>;

export const dataDumpTargetsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    allowAllDump: z.boolean(),
    targets: z.array(dataDumpTargetSchema),
    pagination: z
      .object({
        page: z.number(),
        limit: z.number(),
        total: z.number(),
        totalPages: z.number(),
      })
      .optional(),
  }),
});

export const dataDumpPreviewResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    target: z.object({
      id: z.string(),
      username: z.string(),
      email: z.string().nullable(),
    }),
    counts: z.record(z.string(), z.number()),
    totalRecords: z.number(),
  }),
});

export type DataDumpPreviewData = z.infer<typeof dataDumpPreviewResponseSchema>['data'];

export const dataDumpHistoryItemSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  targetUserId: z.string(),
  targetUsername: z.string(),
  format: z.enum(['zip', 'excel']),
  fileName: z.string(),
  mimeType: z.string(),
  size: z.number(),
  totalRecords: z.number(),
  status: z.enum(['queued', 'completed', 'failed']),
  isAuto: z.boolean(),
  createdBy: z.object({ id: z.string(), username: z.string() }).nullable(),
  createdAt: z.number(),
  completedAt: z.number().nullable(),
});

export type DataDumpHistoryItem = z.infer<typeof dataDumpHistoryItemSchema>;

export const dataDumpScheduleSchema = z.object({
  enabled: z.boolean(),
  targetUserId: z.string(),
  format: z.enum(['zip', 'excel']),
  intervalDays: z.number(),
  runTime: z.string(),
  lastRunAt: z.number().nullable(),
  nextRunAt: z.number().nullable(),
  updatedAt: z.number().nullable(),
});

export type DataDumpSchedule = z.infer<typeof dataDumpScheduleSchema>;

export async function listDataDumpTargetsApi(params?: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const clean: Record<string, string | number> = {};
  if (params?.search?.trim()) clean.search = params.search.trim();
  if (params?.page) clean.page = params.page;
  if (params?.limit) clean.limit = params.limit;
  const res = await http.get('/data-dump/targets', { params: clean });
  return dataDumpTargetsResponseSchema.parse(res.data).data;
}

export async function previewDataDumpApi(userId: string): Promise<DataDumpPreviewData> {
  const res = await http.get(`/data-dump/${encodeURIComponent(userId)}/preview`);
  return dataDumpPreviewResponseSchema.parse(res.data).data;
}

import type { DataDumpFormat } from '../../data/types/data-dump.types';

export type { DataDumpFormat };

export async function exportDataDumpApi(
  userId: string,
  format: DataDumpFormat
): Promise<{ jobId: string; status: string; format: DataDumpFormat }> {
  const res = await http.post(`/data-dump/${encodeURIComponent(userId)}/export`, { format });
  return res.data.data;
}

export async function listDataDumpHistoryApi(): Promise<DataDumpHistoryItem[]> {
  const res = await http.get('/data-dump/history');
  return z
    .object({
      success: z.literal(true),
      data: z.object({ items: z.array(dataDumpHistoryItemSchema) }),
    })
    .parse(res.data).data.items;
}

export async function downloadDataDumpHistoryApi(id: string, fallbackFileName: string): Promise<void> {
  const res = await http.get(`/data-dump/history/${encodeURIComponent(id)}/download`, {
    responseType: 'blob',
  });
  const disposition = String(res.headers['content-disposition'] ?? '');
  const match = disposition.match(/filename="?([^";]+)"?/i);
  const fileName = match?.[1] || fallbackFileName;
  const contentType = String(res.headers['content-type'] ?? 'application/octet-stream');
  const blob = new Blob([res.data as BlobPart], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function deleteDataDumpHistoryApi(id: string): Promise<void> {
  await http.delete(`/data-dump/history/${encodeURIComponent(id)}`);
}

export async function getDataDumpScheduleApi(): Promise<DataDumpSchedule> {
  const res = await http.get('/data-dump/schedule');
  return z
    .object({
      success: z.literal(true),
      data: z.object({ schedule: dataDumpScheduleSchema }),
    })
    .parse(res.data).data.schedule;
}

export async function upsertDataDumpScheduleApi(payload: {
  enabled: boolean;
  targetUserId: string;
  format: DataDumpFormat;
  intervalDays: number;
  runTime: string;
}): Promise<DataDumpSchedule> {
  const res = await http.put('/data-dump/schedule', payload);
  return z
    .object({
      success: z.literal(true),
      data: z.object({ schedule: dataDumpScheduleSchema }),
    })
    .parse(res.data).data.schedule;
}
