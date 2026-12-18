export type PromotionMode = 'manual' | 'auto';
export type PromotionStatus = 'active' | 'applied' | 'dismissed';
export type PromotionSignal = 'green' | 'yellow' | 'red';

export interface PromotionItemDto {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  departmentName: string;
  fromPositionId: string | null;
  fromPositionName: string;
  toPositionId: string;
  toPositionName: string;
  fromGradeId?: string | null;
  fromGradeName?: string;
  toGradeId?: string | null;
  toGradeName?: string;
  mode: PromotionMode;
  intervalMonths: number | null;
  baseDate: string | null;
  targetDate: string;
  status: PromotionStatus;
  signal: PromotionSignal;
  daysRemaining: number;
  notes: string;
  appliedAt: number | null;
  dismissedAt: number | null;
  createdAt: number | null;
}

export interface PromotionSummaryDto {
  red: number;
  yellow: number;
  green: number;
  totalActive: number;
}

export interface PromotionListResponse {
  items: PromotionItemDto[];
  summary: PromotionSummaryDto;
  yellowThresholdDays: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PromotionSettingsDto {
  yellowThresholdDays: number;
  designatedPositionIds: string[];
}

export interface DashboardPromotionRemindersDto {
  canViewOrg: boolean;
  isDesignated: boolean;
  yellowThresholdDays: number;
  orgReminders: PromotionItemDto[];
  myReminders: PromotionItemDto[];
}

export interface CreatePromotionPayload {
  employeeId: string;
  toPositionId: string;
  toGradeId?: string | null;
  mode: PromotionMode;
  intervalMonths?: number | null;
  baseDate?: string | null;
  targetDate?: string | null;
  notes?: string;
}

export interface UpdatePromotionPayload {
  toPositionId?: string;
  toGradeId?: string | null;
  mode?: PromotionMode;
  intervalMonths?: number | null;
  baseDate?: string | null;
  targetDate?: string;
  notes?: string;
}
