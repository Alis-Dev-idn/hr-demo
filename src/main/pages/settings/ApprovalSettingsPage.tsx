import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarOff,
  Clock,
  Gift,
  GripVertical,
  Plus,
  Receipt,
  Save,
  SlidersHorizontal,
  Timer,
  User,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Badge, Button, Card, Checkbox, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, PageHeader, SearchInput } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { getApprovalRulesApi, upsertApprovalRulesApi } from '../../features/attendance/attendance.api';
import type {
  ApprovalEmployeeRefDto,
  ApprovalRuleItemDto,
  ApprovalRulesDto,
  EmployeeApprovalStageDto,
} from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { listEmployeesApi } from '../../features/employees/employees.api';
import type { EmployeeDto } from '../../features/employees/employees.schema';
import { listDepartmentsApi, listPositionsApi } from '../../features/settings/settings.api';
import type { MasterDepartmentDto, MasterPositionDto } from '../../features/settings/settings.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission } from '../../lib/rbac';
import { useFeedback } from '../../lib/toast';
import { useUnsavedChanges } from '../../lib/unsaved-changes';

type ModulePosKey =
  | 'wfaPositionIds'
  | 'leavePositionIds'
  | 'overtimePositionIds'
  | 'shiftPositionIds'
  | 'sppdPositionIds'
  | 'reimbursementPositionIds'
  | 'thrPositionIds'
  | 'payrollPositionIds';

type ModuleStopKey =
  | 'wfaStopPositionId'
  | 'leaveStopPositionId'
  | 'overtimeStopPositionId'
  | 'shiftStopPositionId'
  | 'sppdStopPositionId'
  | 'reimbursementStopPositionId'
  | 'thrStopPositionId'
  | 'payrollStopPositionId';

type ModuleEmpKey =
  | 'wfaEmployeeIds'
  | 'leaveEmployeeIds'
  | 'overtimeEmployeeIds'
  | 'shiftEmployeeIds'
  | 'sppdEmployeeIds'
  | 'reimbursementEmployeeIds'
  | 'thrEmployeeIds'
  | 'payrollEmployeeIds';

type ModuleStageKey =
  | 'wfaEmployeeStages'
  | 'leaveEmployeeStages'
  | 'overtimeEmployeeStages'
  | 'shiftEmployeeStages'
  | 'sppdEmployeeStages'
  | 'reimbursementEmployeeStages'
  | 'thrEmployeeStages'
  | 'payrollEmployeeStages';

type ModuleSelfKey =
  | 'wfaSelfApprovalEmployeeIds'
  | 'leaveSelfApprovalEmployeeIds'
  | 'overtimeSelfApprovalEmployeeIds'
  | 'shiftSelfApprovalEmployeeIds'
  | 'sppdSelfApprovalEmployeeIds'
  | 'reimbursementSelfApprovalEmployeeIds'
  | 'thrSelfApprovalEmployeeIds'
  | 'payrollSelfApprovalEmployeeIds';

interface ApprovalModuleMeta {
  posKey: ModulePosKey;
  stopKey: ModuleStopKey;
  empKey: ModuleEmpKey;
  stageKey: ModuleStageKey;
  selfKey: ModuleSelfKey;
  title: string;
  shortDesc: string;
  icon: typeof Clock;
}

const APPROVAL_MODULES: ApprovalModuleMeta[] = [
  {
    posKey: 'wfaPositionIds',
    stopKey: 'wfaStopPositionId',
    empKey: 'wfaEmployeeIds',
    stageKey: 'wfaEmployeeStages',
    selfKey: 'wfaSelfApprovalEmployeeIds',
    title: 'Absensi (WFA / WFH)',
    shortDesc: 'Persetujuan pengajuan kerja fleksibel / WFH.',
    icon: Clock,
  },
  {
    posKey: 'leavePositionIds',
    stopKey: 'leaveStopPositionId',
    empKey: 'leaveEmployeeIds',
    stageKey: 'leaveEmployeeStages',
    selfKey: 'leaveSelfApprovalEmployeeIds',
    title: 'Cuti & Izin',
    shortDesc: 'Persetujuan cuti tahunan, sakit, dan izin.',
    icon: CalendarOff,
  },
  {
    posKey: 'overtimePositionIds',
    stopKey: 'overtimeStopPositionId',
    empKey: 'overtimeEmployeeIds',
    stageKey: 'overtimeEmployeeStages',
    selfKey: 'overtimeSelfApprovalEmployeeIds',
    title: 'Lembur',
    shortDesc: 'Persetujuan pengajuan jam lembur pegawai.',
    icon: Timer,
  },
  {
    posKey: 'shiftPositionIds',
    stopKey: 'shiftStopPositionId',
    empKey: 'shiftEmployeeIds',
    stageKey: 'shiftEmployeeStages',
    selfKey: 'shiftSelfApprovalEmployeeIds',
    title: 'Shift & Jadwal',
    shortDesc: 'Wewenang penyesuaian jadwal shift.',
    icon: CalendarClock,
  },
  {
    posKey: 'sppdPositionIds',
    stopKey: 'sppdStopPositionId',
    empKey: 'sppdEmployeeIds',
    stageKey: 'sppdEmployeeStages',
    selfKey: 'sppdSelfApprovalEmployeeIds',
    title: 'SPPD (Perjalanan Dinas)',
    shortDesc: 'Persetujuan pengajuan surat perintah perjalanan dinas.',
    icon: Briefcase,
  },
  {
    posKey: 'reimbursementPositionIds',
    stopKey: 'reimbursementStopPositionId',
    empKey: 'reimbursementEmployeeIds',
    stageKey: 'reimbursementEmployeeStages',
    selfKey: 'reimbursementSelfApprovalEmployeeIds',
    title: 'Reimbursement',
    shortDesc: 'Persetujuan klaim reimbursement pegawai.',
    icon: Receipt,
  },
  {
    posKey: 'thrPositionIds',
    stopKey: 'thrStopPositionId',
    empKey: 'thrEmployeeIds',
    stageKey: 'thrEmployeeStages',
    selfKey: 'thrSelfApprovalEmployeeIds',
    title: 'THR & Bonus',
    shortDesc: 'Persetujuan pengajuan THR dan bonus pegawai.',
    icon: Gift,
  },
  {
    posKey: 'payrollPositionIds',
    stopKey: 'payrollStopPositionId',
    empKey: 'payrollEmployeeIds',
    stageKey: 'payrollEmployeeStages',
    selfKey: 'payrollSelfApprovalEmployeeIds',
    title: 'Proses Payroll',
    shortDesc: 'Persetujuan finalisasi penggajian & penerbitan slip gaji.',
    icon: Wallet,
  },
];

interface DraftRuleState {
  wfaPositionIds: string[];
  wfaStopPositionId: string | null;
  leavePositionIds: string[];
  leaveStopPositionId: string | null;
  overtimePositionIds: string[];
  overtimeStopPositionId: string | null;
  shiftPositionIds: string[];
  shiftStopPositionId: string | null;
  sppdPositionIds: string[];
  sppdStopPositionId: string | null;
  reimbursementPositionIds: string[];
  reimbursementStopPositionId: string | null;
  thrPositionIds: string[];
  thrStopPositionId: string | null;
  payrollPositionIds: string[];
  payrollStopPositionId: string | null;
  wfaEmployeeIds: string[];
  leaveEmployeeIds: string[];
  overtimeEmployeeIds: string[];
  shiftEmployeeIds: string[];
  sppdEmployeeIds: string[];
  reimbursementEmployeeIds: string[];
  thrEmployeeIds: string[];
  payrollEmployeeIds: string[];
  wfaEmployeeStages: EmployeeApprovalStageDto[];
  leaveEmployeeStages: EmployeeApprovalStageDto[];
  overtimeEmployeeStages: EmployeeApprovalStageDto[];
  shiftEmployeeStages: EmployeeApprovalStageDto[];
  sppdEmployeeStages: EmployeeApprovalStageDto[];
  reimbursementEmployeeStages: EmployeeApprovalStageDto[];
  thrEmployeeStages: EmployeeApprovalStageDto[];
  payrollEmployeeStages: EmployeeApprovalStageDto[];
  wfaSelfApprovalEmployeeIds: string[];
  leaveSelfApprovalEmployeeIds: string[];
  overtimeSelfApprovalEmployeeIds: string[];
  shiftSelfApprovalEmployeeIds: string[];
  sppdSelfApprovalEmployeeIds: string[];
  reimbursementSelfApprovalEmployeeIds: string[];
  thrSelfApprovalEmployeeIds: string[];
  payrollSelfApprovalEmployeeIds: string[];
}

function normalizeStages(
  stages?: EmployeeApprovalStageDto[],
  fallbackIds?: string[]
): EmployeeApprovalStageDto[] {
  const clean = (stages ?? [])
    .map((st) => ({
      mode: st.mode === 'any' ? ('any' as const) : ('all' as const),
      employeeIds: (st.employeeIds ?? []).filter(Boolean),
    }))
    .filter((st) => st.employeeIds.length > 0);
  if (clean.length > 0) return clean;
  return (fallbackIds ?? []).map((id) => ({ mode: 'all' as const, employeeIds: [id] }));
}

function toDraftRule(rule?: Partial<ApprovalRuleItemDto>): DraftRuleState {
  const wfaIds = rule?.wfaPositionIds ?? [];
  const leaveIds = rule?.leavePositionIds ?? [];
  const overtimeIds = rule?.overtimePositionIds ?? [];
  const shiftIds = rule?.shiftPositionIds ?? [];
  const sppdIds = rule?.sppdPositionIds ?? [];
  const reimbIds = rule?.reimbursementPositionIds ?? [];
  const thrIds = rule?.thrPositionIds ?? [];
  const payrollIds = rule?.payrollPositionIds ?? [];

  const wfaEmpIds = rule?.wfaEmployeeIds ?? [];
  const leaveEmpIds = rule?.leaveEmployeeIds ?? [];
  const overtimeEmpIds = rule?.overtimeEmployeeIds ?? [];
  const shiftEmpIds = rule?.shiftEmployeeIds ?? [];
  const sppdEmpIds = rule?.sppdEmployeeIds ?? [];
  const reimbEmpIds = rule?.reimbursementEmployeeIds ?? [];
  const thrEmpIds = rule?.thrEmployeeIds ?? [];
  const payrollEmpIds = rule?.payrollEmployeeIds ?? [];

  return {
    wfaPositionIds: wfaIds,
    wfaStopPositionId: rule?.wfaStopPositionId ?? wfaIds[wfaIds.length - 1] ?? null,
    leavePositionIds: leaveIds,
    leaveStopPositionId: rule?.leaveStopPositionId ?? leaveIds[leaveIds.length - 1] ?? null,
    overtimePositionIds: overtimeIds,
    overtimeStopPositionId: rule?.overtimeStopPositionId ?? overtimeIds[overtimeIds.length - 1] ?? null,
    shiftPositionIds: shiftIds,
    shiftStopPositionId: rule?.shiftStopPositionId ?? shiftIds[shiftIds.length - 1] ?? null,
    sppdPositionIds: sppdIds,
    sppdStopPositionId: rule?.sppdStopPositionId ?? sppdIds[sppdIds.length - 1] ?? null,
    reimbursementPositionIds: reimbIds,
    reimbursementStopPositionId:
      rule?.reimbursementStopPositionId ?? reimbIds[reimbIds.length - 1] ?? null,
    thrPositionIds: thrIds,
    thrStopPositionId: rule?.thrStopPositionId ?? thrIds[thrIds.length - 1] ?? null,
    payrollPositionIds: payrollIds,
    payrollStopPositionId: rule?.payrollStopPositionId ?? payrollIds[payrollIds.length - 1] ?? null,
    wfaEmployeeIds: wfaEmpIds,
    leaveEmployeeIds: leaveEmpIds,
    overtimeEmployeeIds: overtimeEmpIds,
    shiftEmployeeIds: shiftEmpIds,
    sppdEmployeeIds: sppdEmpIds,
    reimbursementEmployeeIds: reimbEmpIds,
    thrEmployeeIds: thrEmpIds,
    payrollEmployeeIds: payrollEmpIds,
    wfaEmployeeStages: normalizeStages(rule?.wfaEmployeeStages, wfaEmpIds),
    leaveEmployeeStages: normalizeStages(rule?.leaveEmployeeStages, leaveEmpIds),
    overtimeEmployeeStages: normalizeStages(rule?.overtimeEmployeeStages, overtimeEmpIds),
    shiftEmployeeStages: normalizeStages(rule?.shiftEmployeeStages, shiftEmpIds),
    sppdEmployeeStages: normalizeStages(rule?.sppdEmployeeStages, sppdEmpIds),
    reimbursementEmployeeStages: normalizeStages(
      rule?.reimbursementEmployeeStages,
      reimbEmpIds
    ),
    thrEmployeeStages: normalizeStages(rule?.thrEmployeeStages, thrEmpIds),
    payrollEmployeeStages: normalizeStages(rule?.payrollEmployeeStages, payrollEmpIds),
    wfaSelfApprovalEmployeeIds: rule?.wfaSelfApprovalEmployeeIds ?? [],
    leaveSelfApprovalEmployeeIds: rule?.leaveSelfApprovalEmployeeIds ?? [],
    overtimeSelfApprovalEmployeeIds: rule?.overtimeSelfApprovalEmployeeIds ?? [],
    shiftSelfApprovalEmployeeIds: rule?.shiftSelfApprovalEmployeeIds ?? [],
    sppdSelfApprovalEmployeeIds: rule?.sppdSelfApprovalEmployeeIds ?? [],
    reimbursementSelfApprovalEmployeeIds: rule?.reimbursementSelfApprovalEmployeeIds ?? [],
    thrSelfApprovalEmployeeIds: rule?.thrSelfApprovalEmployeeIds ?? [],
    payrollSelfApprovalEmployeeIds: rule?.payrollSelfApprovalEmployeeIds ?? [],
  };
}

type ApproverFlowType = 'employee' | 'position';

const APPROVER_TYPE_OPTIONS = [
  { value: 'employee', label: 'Pegawai' },
  { value: 'position', label: 'Jabatan' },
];

const STAGE_MODE_OPTIONS = [
  { value: 'any', label: 'Salah satu' },
  { value: 'all', label: 'Semua' },
];

export function ApprovalSettingsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const canUpdate = hasPermission(
    user,
    PermissionSubMenuCode.MENU_PENGATURAN_APPROVAL,
    PermissionActionCode.UPDATE
  );

  const [positions, setPositions] = useState<MasterPositionDto[]>([]);
  const [departments, setDepartments] = useState<MasterDepartmentDto[]>([]);
  const [savedRulesMap, setSavedRulesMap] = useState<Record<string, ApprovalRuleItemDto>>({});
  const [employeeRefMap, setEmployeeRefMap] = useState<Record<string, ApprovalEmployeeRefDto>>({});
  const [empDeptNameMap, setEmpDeptNameMap] = useState<Record<string, string>>({});
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [selectedModuleKey, setSelectedModuleKey] = useState<ModulePosKey>('wfaPositionIds');
  const [draft, setDraft] = useState<DraftRuleState>(() => toDraftRule(undefined));
  const [flowTypeByModule, setFlowTypeByModule] = useState<Partial<Record<ModulePosKey, ApproverFlowType>>>({});

  const [pickerSearch, setPickerSearch] = useState('');
  const [debouncedPickerSearch, setDebouncedPickerSearch] = useState('');
  const [empFilterDeptId, setEmpFilterDeptId] = useState<string>('');
  const [empFilterPosId, setEmpFilterPosId] = useState<string>('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [selfFilterDeptId, setSelfFilterDeptId] = useState<string>('');
  const [selfFilterPosId, setSelfFilterPosId] = useState<string>('');
  const [isSelfFilterOpen, setIsSelfFilterOpen] = useState(false);
  const [isSelfModalOpen, setIsSelfModalOpen] = useState(false);
  const [selfSearch, setSelfSearch] = useState('');
  const [debouncedSelfSearch, setDebouncedSelfSearch] = useState('');
  const [selfEmpList, setSelfEmpList] = useState<EmployeeDto[]>([]);
  const [selfEmpPage, setSelfEmpPage] = useState(1);
  const [selfEmpHasMore, setSelfEmpHasMore] = useState(false);
  const [isLoadingSelfEmpList, setIsLoadingSelfEmpList] = useState(false);
  const selfScrollRef = useRef<HTMLDivElement | null>(null);
  const selfSentinelRef = useRef<HTMLDivElement | null>(null);

  const [empList, setEmpList] = useState<EmployeeDto[]>([]);
  const [empPage, setEmpPage] = useState(1);
  const [empHasMore, setEmpHasMore] = useState(false);
  const [isLoadingEmpList, setIsLoadingEmpList] = useState(false);
  const empScrollRef = useRef<HTMLDivElement | null>(null);
  const empSentinelRef = useRef<HTMLDivElement | null>(null);

  const [posVisibleCount, setPosVisibleCount] = useState(20);
  const posScrollRef = useRef<HTMLDivElement | null>(null);
  const posSentinelRef = useRef<HTMLDivElement | null>(null);

  const [draggingApproverId, setDraggingApproverId] = useState<string | null>(null);
  const [dragOverInfo, setDragOverInfo] = useState<{ id: string; position: 'before' | 'after' } | null>(null);
  const [targetStageIndex, setTargetStageIndex] = useState<number | null>(null);
  const approverItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const flowScrollRef = useRef<HTMLDivElement | null>(null);
  const [isPanningFlow, setIsPanningFlow] = useState(false);
  const suppressNextClickRef = useRef(false);

  const handleFlowPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const container = flowScrollRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, select, a, [role="combobox"], [data-no-pan]')) {
      return;
    }

    const startX = e.clientX;
    const startScrollLeft = container.scrollLeft;
    let moved = false;

    const handleMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        setIsPanningFlow(true);
      }
      if (moved) {
        container.scrollLeft = startScrollLeft - dx;
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      setIsPanningFlow(false);
      if (moved) {
        suppressNextClickRef.current = true;
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 0);
      }
    };

    const handleUp = () => {
      cleanup();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  useUnsavedChanges(isDirty);

  useEffect(() => {
    document.title = `Pengaturan Approval | ${t.common.appName}`;
  }, [t.common.appName]);

  const applyResponseToState = useCallback(
    (ruleData: ApprovalRulesDto, deptId: string) => {
      const nextMap: Record<string, ApprovalRuleItemDto> = {};
      const list = ruleData.departmentRules ?? [ruleData];
      for (const item of list) {
        if (item.departmentId) {
          nextMap[item.departmentId] = item;
        }
      }
      setSavedRulesMap(nextMap);
      if (ruleData.employeeRefs) {
        setEmployeeRefMap((prev) => ({ ...prev, ...ruleData.employeeRefs }));
      }
      setDraft(toDraftRule(deptId ? nextMap[deptId] : undefined));
      setFlowTypeByModule({});
    },
    []
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [posList, deptList, ruleData] = await Promise.all([
        listPositionsApi(),
        listDepartmentsApi(),
        getApprovalRulesApi(),
      ]);
      const activePos = posList.filter((p) => p.isActive);
      const activeDepts = deptList.filter((d) => d.isActive);
      setPositions(activePos);
      setDepartments(activeDepts);
      const initialDeptId = activeDepts[0]?._id ?? '';
      setSelectedDeptId(initialDeptId);
      setEmpFilterDeptId(initialDeptId);
      setEmpFilterPosId('');
      applyResponseToState(ruleData, initialDeptId);
      setIsDirty(false);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [applyResponseToState, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const positionById = useMemo(
    () => new Map(positions.map((p) => [p._id, p])),
    [positions]
  );

  const departmentById = useMemo(
    () => new Map(departments.map((d) => [d._id, d])),
    [departments]
  );

  const departmentSelectOptions = useMemo(
    () =>
      departments.map((dept) => ({
        value: dept._id,
        label: savedRulesMap[dept._id] ? `${dept.name} (Tersimpan)` : dept.name,
      })),
    [departments, savedRulesMap]
  );

  const deptPositions = useMemo(
    () => positions.filter((p) => p.departmentId === selectedDeptId),
    [positions, selectedDeptId]
  );

  const empFilterDeptOptions = useMemo(
    () => [
      { value: '', label: 'Semua Departemen' },
      ...departments.map((d) => ({ value: d._id, label: d.name })),
    ],
    [departments]
  );

  const empFilterPosOptions = useMemo(() => {
    const filtered = empFilterDeptId
      ? positions.filter((p) => p.departmentId === empFilterDeptId)
      : positions;
    return [
      { value: '', label: 'Semua Jabatan' },
      ...filtered.map((p) => ({
        value: p._id,
        label: p.level ? `${p.name} (${p.level})` : p.name,
      })),
    ];
  }, [positions, empFilterDeptId]);

  const handleSelectDepartment = (deptId: string) => {
    setSelectedDeptId(deptId);
    setEmpFilterDeptId(deptId);
    setEmpFilterPosId('');
    setTargetStageIndex(null);
    const nextRule = savedRulesMap[deptId];
    setDraft(toDraftRule(nextRule));
    setFlowTypeByModule((prev) => {
      if (!nextRule) return prev;
      const next = { ...prev };
      for (const mod of APPROVAL_MODULES) {
        const hasPos = (nextRule[mod.posKey] ?? []).length > 0;
        const hasEmp = (nextRule[mod.empKey] ?? []).length > 0;
        if (hasPos || hasEmp) {
          delete next[mod.posKey];
        }
      }
      return next;
    });
    setIsDirty(false);
    setFeedback(null);
  };

  const toggleModulePosition = (posKey: ModulePosKey, stopKey: ModuleStopKey, positionId: string) => {
    if (!canUpdate || !positionId) return;
    setDraft((prev) => {
      const current = prev[posKey];
      const exists = current.includes(positionId);
      const nextIds = exists
        ? current.filter((id) => id !== positionId)
        : [...current, positionId];
      return {
        ...prev,
        [posKey]: nextIds,
        [stopKey]: nextIds.length > 0 ? nextIds[nextIds.length - 1] : null,
      };
    });
    setIsDirty(true);
  };

  const removeModulePosition = (posKey: ModulePosKey, stopKey: ModuleStopKey, positionId: string) => {
    if (!canUpdate) return;
    setDraft((prev) => {
      const nextIds = prev[posKey].filter((id) => id !== positionId);
      return {
        ...prev,
        [posKey]: nextIds,
        [stopKey]: nextIds.length > 0 ? nextIds[nextIds.length - 1] : null,
      };
    });
    setIsDirty(true);
  };

  const toggleModuleEmployee = (
    empKey: ModuleEmpKey,
    stageKey: ModuleStageKey,
    emp: EmployeeDto
  ) => {
    if (!canUpdate) return;
    const posName = emp.position?.name ?? null;
    const deptName = emp.department?.name ?? '';
    setEmployeeRefMap((prev) => ({
      ...prev,
      [emp.id]: {
        id: emp.id,
        fullName: emp.fullName,
        employeeNumber: emp.employeeNumber,
        positionName: posName,
      },
    }));
    if (deptName) {
      setEmpDeptNameMap((prev) => ({ ...prev, [emp.id]: deptName }));
    }
    setDraft((prev) => {
      const stages = prev[stageKey];
      const existingStageIdx = stages.findIndex((st) => st.employeeIds.includes(emp.id));
      let nextStages: EmployeeApprovalStageDto[];
      if (existingStageIdx !== -1) {
        nextStages = stages
          .map((st, idx) =>
            idx === existingStageIdx
              ? { ...st, employeeIds: st.employeeIds.filter((id) => id !== emp.id) }
              : st
          )
          .filter((st) => st.employeeIds.length > 0);
        if (targetStageIndex !== null && targetStageIndex >= nextStages.length) {
          setTargetStageIndex(nextStages.length > 0 ? nextStages.length - 1 : null);
        }
      } else if (targetStageIndex !== null && stages[targetStageIndex]) {
        nextStages = stages.map((st, idx) =>
          idx === targetStageIndex
            ? { ...st, employeeIds: [...st.employeeIds, emp.id] }
            : st
        );
      } else {
        nextStages = [...stages, { mode: 'all', employeeIds: [emp.id] }];
      }
      return {
        ...prev,
        [stageKey]: nextStages,
        [empKey]: nextStages.flatMap((st) => st.employeeIds),
        [selectedModule?.selfKey ?? 'wfaSelfApprovalEmployeeIds']:
          selectedModule
            ? prev[selectedModule.selfKey].filter((id) => id !== emp.id)
            : prev.wfaSelfApprovalEmployeeIds,
      };
    });
    setIsDirty(true);
  };

  const removeModuleEmployee = (
    empKey: ModuleEmpKey,
    stageKey: ModuleStageKey,
    stageIdx: number,
    empId: string
  ) => {
    if (!canUpdate) return;
    setDraft((prev) => {
      const nextStages = prev[stageKey]
        .map((st, idx) =>
          idx === stageIdx
            ? { ...st, employeeIds: st.employeeIds.filter((id) => id !== empId) }
            : st
        )
        .filter((st) => st.employeeIds.length > 0);
      if (targetStageIndex !== null && targetStageIndex >= nextStages.length) {
        setTargetStageIndex(nextStages.length > 0 ? nextStages.length - 1 : null);
      }
      return {
        ...prev,
        [stageKey]: nextStages,
        [empKey]: nextStages.flatMap((st) => st.employeeIds),
      };
    });
    setIsDirty(true);
  };

  const updateEmployeeStageMode = (
    stageKey: ModuleStageKey,
    stageIdx: number,
    mode: 'any' | 'all'
  ) => {
    if (!canUpdate) return;
    setDraft((prev) => ({
      ...prev,
      [stageKey]: prev[stageKey].map((st, idx) =>
        idx === stageIdx ? { ...st, mode } : st
      ),
    }));
    setIsDirty(true);
  };

  const toggleSelfApprovalEmployee = (selfKey: ModuleSelfKey, emp: EmployeeDto) => {
    if (!canUpdate) return;
    const posName = emp.position?.name ?? null;
    const deptName = emp.department?.name ?? '';
    setEmployeeRefMap((prev) => ({
      ...prev,
      [emp.id]: {
        id: emp.id,
        fullName: emp.fullName,
        employeeNumber: emp.employeeNumber,
        positionName: posName,
      },
    }));
    if (deptName) {
      setEmpDeptNameMap((prev) => ({ ...prev, [emp.id]: deptName }));
    }
    setDraft((prev) => {
      const current = prev[selfKey];
      const exists = current.includes(emp.id);
      const nextIds = exists
        ? current.filter((id) => id !== emp.id)
        : [...current, emp.id];
      return { ...prev, [selfKey]: nextIds };
    });
    setIsDirty(true);
  };

  const removeSelfApprovalEmployee = (selfKey: ModuleSelfKey, empId: string) => {
    if (!canUpdate) return;
    setDraft((prev) => ({
      ...prev,
      [selfKey]: prev[selfKey].filter((id) => id !== empId),
    }));
    setIsDirty(true);
  };

  const selectedModule = useMemo(
    () => APPROVAL_MODULES.find((m) => m.posKey === selectedModuleKey) ?? APPROVAL_MODULES[0],
    [selectedModuleKey]
  );

  const activeFlowType: ApproverFlowType = useMemo(() => {
    const mod = selectedModule;
    if (!mod) return 'position';
    const override = flowTypeByModule[mod.posKey];
    if (override) return override;
    if (draft[mod.empKey].length > 0 && draft[mod.posKey].length === 0) {
      return 'employee';
    }
    return 'position';
  }, [draft, flowTypeByModule, selectedModule]);

  const handleChangeFlowType = (nextType: ApproverFlowType) => {
    if (!canUpdate || !selectedModule || nextType === activeFlowType) return;
    setFlowTypeByModule((prev) => ({ ...prev, [selectedModule.posKey]: nextType }));
    setIsDirty(true);
    if (nextType === 'position') {
      setIsFilterOpen(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedPickerSearch(pickerSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [pickerSearch]);

  const fetchEmpPickerList = useCallback(
    async (pageNum: number, append: boolean) => {
      setIsLoadingEmpList(true);
      try {
        const res = await listEmployeesApi({
          page: pageNum,
          limit: 5,
          search: debouncedPickerSearch || undefined,
          departmentId: empFilterDeptId || undefined,
          positionId: empFilterPosId || undefined,
        });
        setEmpList((prev) => (append ? [...prev, ...res.items] : res.items));
        if (!append) {
          empScrollRef.current?.scrollTo({ top: 0 });
        }
        setEmpDeptNameMap((prev) => {
          const next = { ...prev };
          for (const emp of res.items) {
            const deptName = emp.department?.name;
            if (deptName) next[emp.id] = deptName;
          }
          return next;
        });
        setEmpPage(pageNum);
        setEmpHasMore(res.pagination.page < res.pagination.totalPages);
      } catch {
        // ignore silently in picker list
      } finally {
        setIsLoadingEmpList(false);
      }
    },
    [debouncedPickerSearch, empFilterDeptId, empFilterPosId]
  );

  useEffect(() => {
    if (!canUpdate || activeFlowType !== 'employee') return;
    void fetchEmpPickerList(1, false);
  }, [canUpdate, activeFlowType, fetchEmpPickerList]);

  useEffect(() => {
    if (!canUpdate || activeFlowType !== 'employee' || !empHasMore || !empSentinelRef.current) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingEmpList) {
          void fetchEmpPickerList(empPage + 1, true);
        }
      },
      { root: empScrollRef.current, threshold: 0.1 }
    );
    observer.observe(empSentinelRef.current);
    return () => observer.disconnect();
  }, [canUpdate, activeFlowType, empHasMore, isLoadingEmpList, empPage, fetchEmpPickerList]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSelfSearch(selfSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [selfSearch]);

  const fetchSelfEmpPickerList = useCallback(
    async (pageNum: number, append: boolean) => {
      setIsLoadingSelfEmpList(true);
      try {
        const res = await listEmployeesApi({
          page: pageNum,
          limit: 5,
          search: debouncedSelfSearch || undefined,
          departmentId: selfFilterDeptId || undefined,
          positionId: selfFilterPosId || undefined,
        });
        setSelfEmpList((prev) => (append ? [...prev, ...res.items] : res.items));
        if (!append) {
          selfScrollRef.current?.scrollTo({ top: 0 });
        }
        setEmpDeptNameMap((prev) => {
          const next = { ...prev };
          for (const emp of res.items) {
            const deptName = emp.department?.name;
            if (deptName) next[emp.id] = deptName;
          }
          return next;
        });
        setSelfEmpPage(pageNum);
        setSelfEmpHasMore(res.pagination.page < res.pagination.totalPages);
      } catch {
        // ignore silently in picker list
      } finally {
        setIsLoadingSelfEmpList(false);
      }
    },
    [debouncedSelfSearch, selfFilterDeptId, selfFilterPosId]
  );

  useEffect(() => {
    if (!canUpdate || !isSelfModalOpen) return;
    void fetchSelfEmpPickerList(1, false);
  }, [canUpdate, isSelfModalOpen, fetchSelfEmpPickerList]);

  useEffect(() => {
    if (!canUpdate || !isSelfModalOpen || !selfEmpHasMore || !selfSentinelRef.current) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingSelfEmpList) {
          void fetchSelfEmpPickerList(selfEmpPage + 1, true);
        }
      },
      { root: selfScrollRef.current, threshold: 0.1 }
    );
    observer.observe(selfSentinelRef.current);
    return () => observer.disconnect();
  }, [canUpdate, isSelfModalOpen, selfEmpHasMore, isLoadingSelfEmpList, selfEmpPage, fetchSelfEmpPickerList]);

  const filteredDeptPositions = useMemo(() => {
    const q = debouncedPickerSearch.toLowerCase();
    if (!q) return deptPositions;
    return deptPositions.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.level ? p.level.toLowerCase().includes(q) : false)
    );
  }, [deptPositions, debouncedPickerSearch]);

  useEffect(() => {
    setPosVisibleCount(20);
  }, [selectedDeptId, debouncedPickerSearch, activeFlowType]);

  const posHasMore = posVisibleCount < filteredDeptPositions.length;

  useEffect(() => {
    if (!canUpdate || activeFlowType !== 'position' || !posHasMore || !posSentinelRef.current) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setPosVisibleCount((prev) => prev + 20);
        }
      },
      { root: posScrollRef.current, threshold: 0.1 }
    );
    observer.observe(posSentinelRef.current);
    return () => observer.disconnect();
  }, [canUpdate, activeFlowType, posHasMore]);

  const activeApproverIds = useMemo(() => {
    if (!selectedModule) return [];
    return activeFlowType === 'employee'
      ? draft[selectedModule.stageKey].map((_, idx) => `stage-${idx}`)
      : draft[selectedModule.posKey];
  }, [activeFlowType, draft, selectedModule]);

  const reorderActiveApprovers = useCallback(
    (nextIds: string[]) => {
      if (!canUpdate || !selectedModule) return;
      if (activeFlowType === 'employee') {
        setDraft((prev) => {
          const stages = prev[selectedModule.stageKey];
          const reordered = nextIds
            .map((key) => {
              const idx = Number(key.replace('stage-', ''));
              return Number.isInteger(idx) ? stages[idx] : undefined;
            })
            .filter((st): st is EmployeeApprovalStageDto => Boolean(st));
          return {
            ...prev,
            [selectedModule.stageKey]: reordered,
            [selectedModule.empKey]: reordered.flatMap((st) => st.employeeIds),
          };
        });
        setTargetStageIndex(null);
      } else {
        setDraft((prev) => ({
          ...prev,
          [selectedModule.posKey]: nextIds,
          [selectedModule.stopKey]: nextIds[nextIds.length - 1] ?? null,
        }));
      }
      setIsDirty(true);
    },
    [activeFlowType, canUpdate, selectedModule]
  );

  const handleApproverPointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    sourceId: string
  ) => {
    if (!canUpdate || isSaving || activeApproverIds.length < 2) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    setDraggingApproverId(sourceId);
    let currentOver: { id: string; position: 'before' | 'after' } | null = null;

    const findTarget = (
      clientX: number,
      clientY: number
    ): { id: string; position: 'before' | 'after' } | null => {
      if (activeApproverIds.length === 0) return null;

      let closest: { id: string; position: 'before' | 'after'; dist: number } | null = null;

      for (const id of activeApproverIds) {
        const el = approverItemRefs.current[id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (
          clientX >= rect.left &&
          clientX <= rect.right &&
          clientY >= rect.top &&
          clientY <= rect.bottom
        ) {
          return {
            id,
            position: clientX < rect.left + rect.width / 2 ? 'before' : 'after',
          };
        }
        const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
        const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
        const dist = dx * dx + dy * dy;
        if (!closest || dist < closest.dist) {
          closest = {
            id,
            position: clientX < rect.left + rect.width / 2 ? 'before' : 'after',
            dist,
          };
        }
      }

      return closest ? { id: closest.id, position: closest.position } : null;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const target = findTarget(ev.clientX, ev.clientY);
      currentOver = target;
      setDragOverInfo(target);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      setDraggingApproverId(null);
      setDragOverInfo(null);
    };

    const handlePointerCancel = () => {
      cleanup();
    };

    const handlePointerUp = () => {
      const target = currentOver;
      cleanup();

      if (!target || target.id === sourceId) return;
      const withoutSource = activeApproverIds.filter((id) => id !== sourceId);
      const targetIndex = withoutSource.findIndex((id) => id === target.id);
      if (targetIndex === -1) return;

      const insertIndex = target.position === 'before' ? targetIndex : targetIndex + 1;
      const nextIds = [
        ...withoutSource.slice(0, insertIndex),
        sourceId,
        ...withoutSource.slice(insertIndex),
      ];

      const isChanged = nextIds.some((id, idx) => id !== activeApproverIds[idx]);
      if (isChanged) {
        reorderActiveApprovers(nextIds);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
  };

  const handleApproverKeyDown = (
    e: ReactKeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (!canUpdate || isSaving || activeApproverIds.length < 2) return;
    const isPrev = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    const isNext = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    if (!isPrev && !isNext) return;
    const targetIndex = isPrev ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activeApproverIds.length) return;
    e.preventDefault();
    const nextIds = [...activeApproverIds];
    const [moved] = nextIds.splice(index, 1);
    if (!moved) return;
    nextIds.splice(targetIndex, 0, moved);
    reorderActiveApprovers(nextIds);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canUpdate || !selectedDeptId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const payloadDraft: DraftRuleState = { ...draft };
      for (const mod of APPROVAL_MODULES) {
        const override = flowTypeByModule[mod.posKey];
        const modType: ApproverFlowType =
          override ??
          (payloadDraft[mod.empKey].length > 0 && payloadDraft[mod.posKey].length === 0
            ? 'employee'
            : 'position');
        if (modType === 'employee') {
          const stages = payloadDraft[mod.stageKey];
          payloadDraft[mod.empKey] = stages.flatMap((st) => st.employeeIds);
          payloadDraft[mod.posKey] = [];
          payloadDraft[mod.stopKey] = null;
        } else {
          payloadDraft[mod.empKey] = [];
          payloadDraft[mod.stageKey] = [];
          payloadDraft[mod.selfKey] = [];
        }
      }
      const saved = await upsertApprovalRulesApi({
        departmentId: selectedDeptId,
        positionHierarchyIds: [],
        ...payloadDraft,
      });
      applyResponseToState(saved, selectedDeptId);
      setFeedback({
        variant: 'success',
        message: `Pengaturan approval ${
          departments.find((d) => d._id === selectedDeptId)?.name ?? 'Departemen'
        } berhasil disimpan.`,
      });
      setIsDirty(false);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const targetPageOptions = useMemo(
    () =>
      APPROVAL_MODULES.map((mod) => ({
        value: mod.posKey,
        label: mod.title,
      })),
    []
  );

  const activeFilterCount = (empFilterDeptId ? 1 : 0) + (empFilterPosId ? 1 : 0);

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4">
        <PageHeader
          title="Pengaturan Approval"
          subtitle="Atur approver per departemen berdasarkan jabatan departemen tersebut maupun pegawai terpilih."
          action={
            canUpdate && departments.length > 0 ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'save',
                    label: isSaving ? t.common.saving : 'Simpan',
                    icon: <Save className="h-4 w-4" aria-hidden="true" />,
                    isLoading: isSaving,
                    disabled: isSaving,
                    onClick: () => {
                      const form = document.getElementById('approval-settings-form') as HTMLFormElement | null;
                      form?.requestSubmit();
                    },
                  },
                ]}
              />
            ) : null
          }
        />

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}
        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-14 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        ) : departments.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={<Building2 className="h-5 w-5" />}
              title="Belum ada Master Departemen aktif"
              description="Tambahkan daftar departemen pada menu Pengaturan > Master Data terlebih dahulu agar dapat mengatur approval per departemen."
            />
          </Card>
        ) : (
          <form id="approval-settings-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Bar Selector Departemen */}
            <Card className="p-3.5">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                  <label
                    htmlFor="approval-dept-select"
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-neutral"
                  >
                    <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>Departemen:</span>
                  </label>
                  <div className="w-full sm:max-w-xs">
                    <Select
                      id="approval-dept-select"
                      options={departmentSelectOptions}
                      value={selectedDeptId}
                      onChange={handleSelectDepartment}
                      isSearchable={departments.length > 5}
                      placeholder="Pilih departemen"
                    />
                  </div>
                </div>
                {!savedRulesMap[selectedDeptId] ? (
                  <Badge variant="neutral" className="self-start text-xs sm:self-auto">
                    Belum dikonfigurasi — simpan untuk menyimpan aturan departemen ini
                  </Badge>
                ) : null}
              </div>
            </Card>

            {/* Panel Alur Persetujuan */}
            {(() => {
              const mod = selectedModule;
              if (!mod) return null;
              const Icon = mod.icon;
              const selectedPosIds = draft[mod.posKey];
              const selectedPosSet = new Set(selectedPosIds);
              const employeeStages = draft[mod.stageKey];
              const empStageMap = new Map<string, number>();
              employeeStages.forEach((st, stIdx) => {
                for (const id of st.employeeIds) {
                  empStageMap.set(id, stIdx + 1);
                }
              });
              const displayedPositions = filteredDeptPositions.slice(0, posVisibleCount);
              const posRows = selectedPosIds.map((posId) => {
                const pos = positionById.get(posId);
                const deptName = pos?.departmentId
                  ? departmentById.get(pos.departmentId)?.name
                  : undefined;
                const posLabel = pos
                  ? pos.level
                    ? `${pos.name} (${pos.level})`
                    : pos.name
                  : posId;
                return {
                  id: posId,
                  name: posLabel,
                  subtitle: deptName ? `Jabatan · ${deptName}` : 'Jabatan',
                };
              });

              return (
                <Card className="animate-card-enter flex flex-col gap-5 p-4 sm:p-5">
                  {/* Header: Judul "Alur persetujuan" + subjudul menu, dropdown menu di kanan */}
                  <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-neutral">
                          Alur persetujuan
                        </h3>
                        <p className="text-xs text-neutral/65">{mod.shortDesc}</p>
                      </div>
                    </div>
                    <div className="w-full sm:w-64">
                      <Select
                        id="approval-target-page-select"
                        options={targetPageOptions}
                        value={selectedModuleKey}
                        onChange={(val) => {
                          setSelectedModuleKey(val as ModulePosKey);
                          setTargetStageIndex(null);
                        }}
                        isSearchable
                        disabled={isSaving}
                        placeholder="Pilih menu"
                        ariaLabel="Pilih menu alur persetujuan"
                      />
                    </div>
                  </div>

                  {/* Flowchart Horizontal (Kiri ke Kanan, Overflow Scroll Tersembunyi + Grab-to-Scroll Mouse) */}
                  <div
                    ref={flowScrollRef}
                    onPointerDown={handleFlowPointerDown}
                    className={`flex items-center gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                      isPanningFlow ? 'cursor-grabbing select-none' : 'cursor-grab'
                    }`}
                    role="list"
                    aria-label="Alur persetujuan kiri ke kanan"
                  >
                    {/* Pemohon (Tetap) */}
                    <div
                      role="listitem"
                      className="flex w-auto shrink-0 items-center gap-2 rounded-xl border border-dashed border-border bg-surface/50 px-3 py-2.5"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral/10 text-neutral/70">
                        <User className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-neutral">Pemohon</span>
                    </div>

                    {activeFlowType === 'employee' ? (
                      employeeStages.length > 0 ? (
                        <>
                          {employeeStages.map((stage, stageIdx) => {
                            const stageKey = `stage-${stageIdx}`;
                            const isDragging = draggingApproverId === stageKey;
                            const isTargeted = targetStageIndex === stageIdx;
                            const showLineBefore =
                              dragOverInfo?.id === stageKey && dragOverInfo.position === 'before';
                            const showLineAfter =
                              dragOverInfo?.id === stageKey && dragOverInfo.position === 'after';

                            return (
                              <div
                                key={stageKey}
                                className="flex shrink-0 items-center gap-2.5"
                                role="listitem"
                              >
                                <ArrowRight
                                  className="h-4 w-4 shrink-0 text-primary/60"
                                  aria-hidden="true"
                                />

                                <div className="relative flex items-stretch">
                                  {showLineBefore ? (
                                    <div className="mr-1.5 w-0.5 self-stretch rounded-full bg-primary transition-all duration-150 motion-reduce:transition-none" />
                                  ) : null}

                                  <div
                                    ref={(el) => {
                                      approverItemRefs.current[stageKey] = el;
                                    }}
                                    onClick={() => {
                                      if (suppressNextClickRef.current) return;
                                      if (canUpdate && !isSaving) {
                                        setTargetStageIndex((prev) =>
                                          prev === stageIdx ? null : stageIdx
                                        );
                                      }
                                    }}
                                    className={`flex w-auto shrink-0 flex-col gap-2 rounded-xl border px-2.5 py-2 transition-all duration-150 motion-reduce:transition-none ${
                                      canUpdate ? 'cursor-pointer' : ''
                                    } ${
                                      isDragging
                                        ? 'z-10 scale-[1.02] border-primary bg-white opacity-95 shadow-md ring-2 ring-primary/25 motion-reduce:transform-none'
                                        : isTargeted
                                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                          : 'border-border bg-white hover:border-primary/40'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5">
                                        {canUpdate ? (
                                          <button
                                            type="button"
                                            disabled={isSaving || employeeStages.length < 2}
                                            onClick={(e) => e.stopPropagation()}
                                            onPointerDown={(e) =>
                                              handleApproverPointerDown(e, stageKey)
                                            }
                                            onKeyDown={(e) => handleApproverKeyDown(e, stageIdx)}
                                            aria-label={`Geser urutan Tahap ${stageIdx + 1}`}
                                            title="Geser untuk mengubah urutan tahap (atau gunakan panah kiri/kanan)"
                                            className="flex h-7 w-6 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-neutral/40 transition-colors hover:bg-primary/10 hover:text-primary active:cursor-grabbing active:bg-primary/15 active:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:cursor-default disabled:opacity-30 motion-reduce:transition-none"
                                          >
                                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                                          </button>
                                        ) : null}

                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold tabular-nums text-white">
                                          {stageIdx + 1}
                                        </span>

                                        {isTargeted ? (
                                          <span className="text-[11px] font-semibold text-primary">
                                            Target
                                          </span>
                                        ) : null}
                                      </div>

                                      {stage.employeeIds.length >= 2 && canUpdate ? (
                                        <div
                                          className="w-44 shrink-0"
                                          data-no-pan="true"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Select
                                            id={`stage-mode-${mod.stageKey}-${stageIdx}`}
                                            options={STAGE_MODE_OPTIONS}
                                            value={stage.mode}
                                            onChange={(val) =>
                                              updateEmployeeStageMode(
                                                mod.stageKey,
                                                stageIdx,
                                                val === 'any' ? 'any' : 'all'
                                              )
                                            }
                                            disabled={isSaving}
                                            isClearable={false}
                                            ariaLabel={`Aturan persetujuan Tahap ${stageIdx + 1}`}
                                          />
                                        </div>
                                      ) : stage.employeeIds.length >= 2 ? (
                                        <Badge variant="neutral" className="text-[11px]">
                                          {stage.mode === 'any' ? 'Salah satu' : 'Semua'}
                                        </Badge>
                                      ) : null}
                                    </div>

                                    <div className="space-y-1.5">
                                      {stage.employeeIds.map((empId) => {
                                        const ref = employeeRefMap[empId];
                                        const deptName = empDeptNameMap[empId];
                                        const subtitleParts = [
                                          ref?.positionName,
                                          deptName,
                                        ].filter(Boolean);
                                        const empName = ref?.fullName ?? empId;
                                        const empSubtitle =
                                          subtitleParts.length > 0
                                            ? subtitleParts.join(' · ')
                                            : 'Pegawai terpilih';
                                        return (
                                          <div
                                            key={empId}
                                            className="flex items-center justify-between gap-2 rounded-lg bg-surface/50 px-2 py-1"
                                          >
                                            <div className="min-w-0">
                                              <p className="text-sm font-semibold text-neutral">
                                                {empName}
                                              </p>
                                              <p className="text-xs text-neutral/65">
                                                {empSubtitle}
                                              </p>
                                            </div>
                                            {canUpdate ? (
                                              <button
                                                type="button"
                                                disabled={isSaving}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  removeModuleEmployee(
                                                    mod.empKey,
                                                    mod.stageKey,
                                                    stageIdx,
                                                    empId
                                                  );
                                                }}
                                                aria-label={`Hapus ${empName} dari ${mod.title}`}
                                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral/50 transition-colors duration-150 hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35 disabled:opacity-40 motion-reduce:transition-none"
                                              >
                                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                              </button>
                                            ) : null}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  {showLineAfter ? (
                                    <div className="ml-1.5 w-0.5 self-stretch rounded-full bg-primary transition-all duration-150 motion-reduce:transition-none" />
                                  ) : null}
                                </div>
                              </div>
                            );
                          })}

                          {canUpdate && targetStageIndex !== null ? (
                            <button
                              type="button"
                              onClick={() => setTargetStageIndex(null)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-dashed border-primary/50 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tahap baru</span>
                            </button>
                          ) : null}
                        </>
                      ) : (
                        <div className="flex shrink-0 items-center gap-2">
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-neutral/35"
                            aria-hidden="true"
                          />
                          <div className="flex items-center rounded-xl border border-dashed border-border/80 bg-surface/30 px-3.5 py-2.5 text-xs text-neutral/60">
                            Belum ada penyetuju — hanya Admin / SuperAdmin yang dapat memproses modul ini.
                          </div>
                        </div>
                      )
                    ) : posRows.length > 0 ? (
                      posRows.map((item, idx) => {
                        const isDragging = draggingApproverId === item.id;
                        const showLineBefore =
                          dragOverInfo?.id === item.id && dragOverInfo.position === 'before';
                        const showLineAfter =
                          dragOverInfo?.id === item.id && dragOverInfo.position === 'after';

                        return (
                          <div
                            key={item.id}
                            className="flex shrink-0 items-center gap-2.5"
                            role="listitem"
                          >
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-primary/60"
                              aria-hidden="true"
                            />

                            <div className="relative flex items-stretch">
                              {showLineBefore ? (
                                <div className="mr-1.5 w-0.5 self-stretch rounded-full bg-primary transition-all duration-150 motion-reduce:transition-none" />
                              ) : null}

                              <div
                                ref={(el) => {
                                  approverItemRefs.current[item.id] = el;
                                }}
                                className={`flex w-auto shrink-0 items-center gap-2 rounded-xl border px-2.5 py-2 transition-all duration-150 motion-reduce:transition-none ${
                                  isDragging
                                    ? 'z-10 scale-[1.02] border-primary bg-white opacity-95 shadow-md ring-2 ring-primary/25 motion-reduce:transform-none'
                                    : 'border-border bg-white hover:border-primary/40'
                                }`}
                              >
                                {canUpdate ? (
                                  <button
                                    type="button"
                                    disabled={isSaving || posRows.length < 2}
                                    onPointerDown={(e) => handleApproverPointerDown(e, item.id)}
                                    onKeyDown={(e) => handleApproverKeyDown(e, idx)}
                                    aria-label={`Geser urutan ${item.name}`}
                                    title="Geser untuk mengubah urutan (atau gunakan panah kiri/kanan)"
                                    className="flex h-8 w-6 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-neutral/40 transition-colors hover:bg-primary/10 hover:text-primary active:cursor-grabbing active:bg-primary/15 active:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:cursor-default disabled:opacity-30 motion-reduce:transition-none"
                                  >
                                    <GripVertical className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                ) : null}

                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold tabular-nums text-white">
                                  {idx + 1}
                                </span>

                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-neutral">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-neutral/65">{item.subtitle}</p>
                                </div>

                                {canUpdate ? (
                                  <button
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() =>
                                      removeModulePosition(mod.posKey, mod.stopKey, item.id)
                                    }
                                    aria-label={`Hapus ${item.name} dari ${mod.title}`}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral/50 transition-colors duration-150 hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35 disabled:opacity-40 motion-reduce:transition-none"
                                  >
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                ) : null}
                              </div>

                              {showLineAfter ? (
                                <div className="ml-1.5 w-0.5 self-stretch rounded-full bg-primary transition-all duration-150 motion-reduce:transition-none" />
                              ) : null}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex shrink-0 items-center gap-2">
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-neutral/35"
                          aria-hidden="true"
                        />
                        <div className="flex items-center rounded-xl border border-dashed border-border/80 bg-surface/30 px-3.5 py-2.5 text-xs text-neutral/60">
                          Belum ada penyetuju — hanya Admin / SuperAdmin yang dapat memproses modul ini.
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Satu Area Tambah Penyetuju di Bawah Daftar */}
                  {canUpdate ? (
                    <div className="space-y-3 border-t border-border/70 pt-4">
                      {/* Bar Ringkas Penyetuju Pengganti (Hanya untuk mode Pegawai, sebelum pilih pegawai) */}
                      {activeFlowType === 'employee' ? (
                        <div className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-surface/35 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <UserCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                              <span className="text-xs font-bold text-neutral">
                                Penyetuju Pengganti
                              </span>
                              <span className="text-[11px] text-neutral/60">
                                (Saat penyetuju mengajukan sendiri · Kosong = Admin / SuperAdmin)
                              </span>
                            </div>
                            {draft[mod.selfKey].length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {draft[mod.selfKey].map((empId) => {
                                  const ref = employeeRefMap[empId];
                                  const deptName = empDeptNameMap[empId];
                                  const meta = [ref?.positionName, deptName]
                                    .filter(Boolean)
                                    .join(' · ');
                                  const label = ref
                                    ? `${ref.fullName}${meta ? ` · ${meta}` : ''}`
                                    : empId;
                                  return (
                                    <span
                                      key={empId}
                                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-2.5 py-1 text-xs font-semibold text-neutral"
                                    >
                                      <span>{label}</span>
                                      <button
                                        type="button"
                                        disabled={isSaving}
                                        onClick={() =>
                                          removeSelfApprovalEmployee(mod.selfKey, empId)
                                        }
                                        aria-label={`Hapus ${label} dari penyetuju pengganti`}
                                        className="rounded-full p-0.5 text-neutral/50 transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-40"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </span>
                                  );
                                })}
                              </div>
                            ) : null}
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            disabled={isSaving}
                            onClick={() => setIsSelfModalOpen(true)}
                            className="h-9 shrink-0 self-start rounded-xl border-border bg-white px-3 text-xs font-semibold text-neutral sm:self-center"
                          >
                            {draft[mod.selfKey].length > 0
                              ? `Atur (${draft[mod.selfKey].length})`
                              : 'Atur Pengganti'}
                          </Button>
                        </div>
                      ) : null}

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="w-full shrink-0 sm:w-36">
                          <Select
                            id="approver-type-select"
                            options={APPROVER_TYPE_OPTIONS}
                            value={activeFlowType}
                            onChange={(val) => handleChangeFlowType(val as ApproverFlowType)}
                            disabled={isSaving}
                            ariaLabel="Jenis penyetuju"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <div className="min-w-0 flex-1">
                            <SearchInput
                              value={pickerSearch}
                              onChange={setPickerSearch}
                              placeholder={
                                activeFlowType === 'employee'
                                  ? 'Cari nama atau NIP pegawai...'
                                  : 'Cari nama atau level jabatan...'
                              }
                            />
                          </div>

                          {activeFlowType === 'employee' ? (
                            <Button
                              type="button"
                              variant="ghost"
                              disabled={isSaving}
                              onClick={() => setIsFilterOpen((prev) => !prev)}
                              aria-expanded={isFilterOpen}
                              className={`h-[42px] shrink-0 gap-1.5 rounded-xl bg-white px-3.5 text-sm font-medium ${
                                isFilterOpen || activeFilterCount > 0
                                  ? 'border-primary/60 text-primary'
                                  : 'border-border text-neutral'
                              }`}
                            >
                              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                              <span>Filter</span>
                              {activeFilterCount > 0 ? (
                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold tabular-nums text-white">
                                  {activeFilterCount}
                                </span>
                              ) : null}
                            </Button>
                          ) : null}
                        </div>
                      </div>

                      {activeFlowType === 'employee' && isFilterOpen ? (
                        <div className="animate-card-enter space-y-2.5 rounded-xl border border-border bg-surface/40 p-3">
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <Select
                              id="emp-approver-filter-dept"
                              options={empFilterDeptOptions}
                              value={empFilterDeptId}
                              onChange={(val) => {
                                setEmpFilterDeptId(val);
                                setEmpFilterPosId('');
                              }}
                              isSearchable={departments.length > 5}
                              placeholder="Filter Departemen"
                              ariaLabel="Filter departemen untuk pilihan pegawai"
                            />
                            <Select
                              id="emp-approver-filter-pos"
                              options={empFilterPosOptions}
                              value={empFilterPosId}
                              onChange={setEmpFilterPosId}
                              isSearchable={empFilterPosOptions.length > 5}
                              placeholder="Filter Jabatan"
                              ariaLabel="Filter jabatan untuk pilihan pegawai"
                            />
                          </div>
                          {activeFilterCount > 0 ? (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setEmpFilterDeptId('');
                                  setEmpFilterPosId('');
                                }}
                                className="text-xs font-medium text-primary hover:underline"
                              >
                                Reset filter
                              </button>
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                      {/* List Tabel Ceklis dengan Infinite Scroll */}
                      {activeFlowType === 'employee' ? (
                        <div
                          ref={empScrollRef}
                          className="max-h-72 overflow-y-auto rounded-xl border border-border bg-white"
                        >
                          <table className="w-full text-left text-sm">
                            <thead className="sticky top-0 z-10 border-b border-border bg-surface text-xs font-semibold text-neutral/70">
                              <tr>
                                <th className="w-10 px-3 py-2.5 text-center">Pilih</th>
                                <th className="px-3 py-2.5">Pegawai</th>
                                <th className="px-3 py-2.5">Departemen</th>
                                <th className="px-3 py-2.5">Jabatan</th>
                                <th className="px-3 py-2.5 text-right">Urutan</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                              {empList.length === 0 && !isLoadingEmpList ? (
                                <tr>
                                  <td
                                    colSpan={5}
                                    className="px-3 py-6 text-center text-xs text-neutral/55"
                                  >
                                    Tidak ada pegawai yang sesuai pencarian atau filter.
                                  </td>
                                </tr>
                              ) : (
                                empList.map((emp) => {
                                  const stageNum = empStageMap.get(emp.id) ?? null;
                                  const isChecked = stageNum !== null;
                                  const deptName = emp.department?.name ?? '-';
                                  const posName = emp.position?.name ?? '-';
                                  return (
                                    <tr
                                      key={emp.id}
                                      onClick={() =>
                                        toggleModuleEmployee(mod.empKey, mod.stageKey, emp)
                                      }
                                      className={`cursor-pointer transition-colors hover:bg-surface/60 ${
                                        isChecked ? 'bg-primary/5' : ''
                                      }`}
                                    >
                                      <td
                                        className="px-3 py-2.5 text-center"
                                        onClick={(ev) => ev.stopPropagation()}
                                      >
                                        <Checkbox
                                          id={`appr-emp-chk-${emp.id}`}
                                          checked={isChecked}
                                          disabled={isSaving}
                                          onChange={() =>
                                            toggleModuleEmployee(mod.empKey, mod.stageKey, emp)
                                          }
                                        />
                                      </td>
                                      <td className="px-3 py-2.5">
                                        <p className="font-medium text-neutral">{emp.fullName}</p>
                                        <p className="text-xs text-neutral/60">
                                          {emp.employeeNumber}
                                        </p>
                                      </td>
                                      <td className="px-3 py-2.5 text-xs text-neutral/75">
                                        {deptName}
                                      </td>
                                      <td className="px-3 py-2.5 text-xs text-neutral/75">
                                        {posName}
                                      </td>
                                      <td className="px-3 py-2.5 text-right text-xs tabular-nums">
                                        {stageNum ? (
                                          <Badge variant="primary">Tahap #{stageNum}</Badge>
                                        ) : (
                                          <span className="text-neutral/40">—</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                          {isLoadingEmpList ? (
                            <div className="space-y-2 p-3">
                              <Skeleton className="h-8 w-full" />
                              <Skeleton className="h-8 w-full" />
                            </div>
                          ) : null}
                          {empHasMore ? <div ref={empSentinelRef} className="h-4" /> : null}
                        </div>
                      ) : (
                        <div
                          ref={posScrollRef}
                          className="max-h-72 overflow-y-auto rounded-xl border border-border bg-white"
                        >
                          <table className="w-full text-left text-sm">
                            <thead className="sticky top-0 z-10 border-b border-border bg-surface text-xs font-semibold text-neutral/70">
                              <tr>
                                <th className="w-10 px-3 py-2.5 text-center">Pilih</th>
                                <th className="px-3 py-2.5">Jabatan</th>
                                <th className="px-3 py-2.5">Level</th>
                                <th className="px-3 py-2.5">Departemen</th>
                                <th className="px-3 py-2.5 text-right">Urutan</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                              {displayedPositions.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={5}
                                    className="px-3 py-6 text-center text-xs text-neutral/55"
                                  >
                                    {deptPositions.length === 0
                                      ? 'Belum ada jabatan aktif di departemen ini.'
                                      : 'Tidak ada jabatan yang sesuai pencarian.'}
                                  </td>
                                </tr>
                              ) : (
                                displayedPositions.map((pos) => {
                                  const isChecked = selectedPosSet.has(pos._id);
                                  const orderIdx = isChecked
                                    ? selectedPosIds.indexOf(pos._id) + 1
                                    : null;
                                  const deptName = pos.departmentId
                                    ? (departmentById.get(pos.departmentId)?.name ?? '-')
                                    : '-';
                                  return (
                                    <tr
                                      key={pos._id}
                                      onClick={() =>
                                        toggleModulePosition(mod.posKey, mod.stopKey, pos._id)
                                      }
                                      className={`cursor-pointer transition-colors hover:bg-surface/60 ${
                                        isChecked ? 'bg-primary/5' : ''
                                      }`}
                                    >
                                      <td
                                        className="px-3 py-2.5 text-center"
                                        onClick={(ev) => ev.stopPropagation()}
                                      >
                                        <Checkbox
                                          id={`appr-pos-chk-${pos._id}`}
                                          checked={isChecked}
                                          disabled={isSaving}
                                          onChange={() =>
                                            toggleModulePosition(mod.posKey, mod.stopKey, pos._id)
                                          }
                                        />
                                      </td>
                                      <td className="px-3 py-2.5 font-medium text-neutral">
                                        {pos.name}
                                      </td>
                                      <td className="px-3 py-2.5 text-xs text-neutral/75">
                                        {pos.level || '-'}
                                      </td>
                                      <td className="px-3 py-2.5 text-xs text-neutral/75">
                                        {deptName}
                                      </td>
                                      <td className="px-3 py-2.5 text-right text-xs tabular-nums">
                                        {orderIdx ? (
                                          <Badge variant="primary">#{orderIdx}</Badge>
                                        ) : (
                                          <span className="text-neutral/40">—</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                          {posHasMore ? <div ref={posSentinelRef} className="h-4" /> : null}
                        </div>
                      )}
                    </div>
                  ) : null}
                </Card>
              );
            })()}
          </form>
        )}
      </div>

      {/* Modal Popup Pilih Penyetuju Pengganti */}
      {(() => {
        const mod = selectedModule;
        if (!mod) return null;
        const selfFilterCount = (selfFilterDeptId ? 1 : 0) + (selfFilterPosId ? 1 : 0);
        const selfFilterPosOpts = [
          { value: '', label: 'Semua Jabatan' },
          ...(selfFilterDeptId
            ? positions.filter((p) => p.departmentId === selfFilterDeptId)
            : positions
          ).map((p) => ({
            value: p._id,
            label: p.level ? `${p.name} (${p.level})` : p.name,
          })),
        ];
        const primaryEmpSet = new Set(
          activeFlowType === 'employee'
            ? draft[mod.stageKey].flatMap((st) => st.employeeIds)
            : []
        );
        const selfSelectedSet = new Set(draft[mod.selfKey]);
        const filteredSelfRows = selfEmpList.filter((emp) => !primaryEmpSet.has(emp.id));

        return (
          <Modal
            isOpen={isSelfModalOpen}
            onClose={() => setIsSelfModalOpen(false)}
            title="Atur Penyetuju Pengganti"
            subtitle={`Pilih pegawai lintas departemen yang dapat menyetujui pengajuan dari penyetuju pada modul ${mod.title}.`}
            size="lg"
            closeOnBackdropClick
          >
            <div className="space-y-4">
              {draft[mod.selfKey].length > 0 ? (
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface/35 p-2.5">
                  {draft[mod.selfKey].map((empId) => {
                    const ref = employeeRefMap[empId];
                    const deptName = empDeptNameMap[empId];
                    const meta = [ref?.positionName, deptName].filter(Boolean).join(' · ');
                    const label = ref ? `${ref.fullName}${meta ? ` · ${meta}` : ''}` : empId;
                    return (
                      <span
                        key={empId}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-2.5 py-1 text-xs font-semibold text-neutral"
                      >
                        <span>{label}</span>
                        <button
                          type="button"
                          onClick={() => removeSelfApprovalEmployee(mod.selfKey, empId)}
                          aria-label={`Hapus ${label}`}
                          className="rounded-full p-0.5 text-neutral/50 transition-colors hover:bg-danger/10 hover:text-danger"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border bg-surface/30 px-3 py-2 text-xs text-neutral/60">
                  Belum ada pegawai pengganti dipilih — pengajuan dari penyetuju akan ditangani Admin / SuperAdmin.
                </p>
              )}

              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <SearchInput
                    value={selfSearch}
                    onChange={setSelfSearch}
                    placeholder="Cari nama atau NIP pegawai..."
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsSelfFilterOpen((prev) => !prev)}
                  aria-expanded={isSelfFilterOpen}
                  className={`h-[42px] shrink-0 gap-1.5 rounded-xl bg-white px-3.5 text-sm font-medium ${
                    isSelfFilterOpen || selfFilterCount > 0
                      ? 'border-primary/60 text-primary'
                      : 'border-border text-neutral'
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Filter</span>
                  {selfFilterCount > 0 ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold tabular-nums text-white">
                      {selfFilterCount}
                    </span>
                  ) : null}
                </Button>
              </div>

              {isSelfFilterOpen ? (
                <div className="animate-card-enter space-y-2.5 rounded-xl border border-border bg-surface/40 p-3">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <Select
                      id="self-approver-filter-dept"
                      options={empFilterDeptOptions}
                      value={selfFilterDeptId}
                      onChange={(val) => {
                        setSelfFilterDeptId(val);
                        setSelfFilterPosId('');
                      }}
                      isSearchable={departments.length > 5}
                      placeholder="Filter Departemen"
                      ariaLabel="Filter departemen penyetuju pengganti"
                    />
                    <Select
                      id="self-approver-filter-pos"
                      options={selfFilterPosOpts}
                      value={selfFilterPosId}
                      onChange={setSelfFilterPosId}
                      isSearchable={selfFilterPosOpts.length > 5}
                      placeholder="Filter Jabatan"
                      ariaLabel="Filter jabatan penyetuju pengganti"
                    />
                  </div>
                  {selfFilterCount > 0 ? (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setSelfFilterDeptId('');
                          setSelfFilterPosId('');
                        }}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Reset filter
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div
                ref={selfScrollRef}
                className="max-h-72 overflow-y-auto rounded-xl border border-border bg-white"
              >
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 z-10 border-b border-border bg-surface text-xs font-semibold text-neutral/70">
                    <tr>
                      <th className="w-10 px-3 py-2.5 text-center">Pilih</th>
                      <th className="px-3 py-2.5">Pegawai</th>
                      <th className="px-3 py-2.5">Departemen</th>
                      <th className="px-3 py-2.5">Jabatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {filteredSelfRows.length === 0 && !isLoadingSelfEmpList ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-3 py-6 text-center text-xs text-neutral/55"
                        >
                          Tidak ada pegawai yang tersedia.
                        </td>
                      </tr>
                    ) : (
                      filteredSelfRows.map((emp) => {
                        const isChecked = selfSelectedSet.has(emp.id);
                        return (
                          <tr
                            key={emp.id}
                            onClick={() => toggleSelfApprovalEmployee(mod.selfKey, emp)}
                            className={`cursor-pointer transition-colors hover:bg-surface/60 ${
                              isChecked ? 'bg-primary/5' : ''
                            }`}
                          >
                            <td
                              className="px-3 py-2.5 text-center"
                              onClick={(ev) => ev.stopPropagation()}
                            >
                              <Checkbox
                                id={`self-emp-chk-${emp.id}`}
                                checked={isChecked}
                                onChange={() => toggleSelfApprovalEmployee(mod.selfKey, emp)}
                              />
                            </td>
                            <td className="px-3 py-2.5">
                              <p className="font-medium text-neutral">{emp.fullName}</p>
                              <p className="text-xs text-neutral/60">{emp.employeeNumber}</p>
                            </td>
                            <td className="px-3 py-2.5 text-xs text-neutral/75">
                              {emp.department?.name ?? '-'}
                            </td>
                            <td className="px-3 py-2.5 text-xs text-neutral/75">
                              {emp.position?.name ?? '-'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
                {isLoadingSelfEmpList ? (
                  <div className="space-y-2 p-3">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : null}
                {selfEmpHasMore ? <div ref={selfSentinelRef} className="h-4" /> : null}
              </div>

              <div className="flex justify-end pt-1">
                <Button type="button" onClick={() => setIsSelfModalOpen(false)}>
                  Selesai
                </Button>
              </div>
            </div>
          </Modal>
        );
      })()}
    </DashboardLayout>
  );
}
