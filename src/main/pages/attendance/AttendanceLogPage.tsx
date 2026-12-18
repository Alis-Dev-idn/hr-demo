import { Check, Clock, Eye, FileSpreadsheet, LogIn, LogOut, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AsyncSelect, Badge, Button, Card, DatePicker, Input, Select, Skeleton, TimePicker } from '../../components/atoms';
import { loadEmployeeUserSelectOptions } from '../../lib/async-options';
import { AlertBanner, EmptyState, FormField, MapLocationPicker, PageHeader, Pagination, RejectReasonModal, SearchInput, Tabs } from '../../components/molecules';
import { ApprovalHistoryModal, ConfirmDialog, LocationPreviewModal, Modal, ResponsiveFilterBar, type LocationPreviewData } from '../../components/organisms';
import { useMobileFilterDraft } from '../../lib/use-mobile-filter-draft';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import {
  clockInApi,
  clockOutApi,
  createManualLogApi,
  createWfaRequestApi,
  deleteAttendanceLogApi,
  deleteWfaRequestApi,
  getMyApprovalPermissionsApi,
  getTodayAttendanceApi,
  listAttendanceLogsApi,
  listShiftsApi,
  listWfaRequestsApi,
  reviewWfaRequestApi,
  updateAttendanceLogApi,
} from '../../features/attendance/attendance.api';
import type {
  ApprovalStatus,
  AttendanceLogDto,
  AttendanceStatus,
  AttendanceWorkMode,
  ListLogsStatus,
  ShiftDto,
  TodayAttendanceStatus,
  WfaRequestDto,
  WfaType,
} from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { listUsersApi } from '../../features/users/users.api';
import type { PaginationMeta, UserDto } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasModuleAccess, hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { notify, useFeedback } from '../../lib/toast';

import { formatDuration, formatTime, formatTimeWithSeconds, toLocalDateString, toTimeInputValue } from '../../utils';

const PAGE_LIMIT = 5;

function getBrowserPosition(): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export function AttendanceLogPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'logs' | 'wfa-request' | 'wfa-approval' | 'wfa-history'>('logs');
  const [nowStr, setNowStr] = useState(() => formatTimeWithSeconds());
  const [todayStatus, setTodayStatus] = useState<TodayAttendanceStatus | null>(null);
  const [workMode, setWorkMode] = useState<AttendanceWorkMode>('wfo');
  const [locationInput, setLocationInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [isClocking, setIsClocking] = useState(false);
  const canSelfAttend =
    hasModuleAccess(
      user,
      'selfAttendanceEnabled',
      PermissionSubMenuCode.MENU_ABSENSI_MANDIRI,
      PermissionActionCode.READ,
    ) && todayStatus?.selfAttendanceEnabled !== false;

  const [wfaItems, setWfaItems] = useState<WfaRequestDto[]>([]);
  const [wfaPagination, setWfaPagination] = useState<PaginationMeta>({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [wfaPage, setWfaPage] = useState(1);
  const [wfaStatusFilter, setWfaStatusFilter] = useState<'' | ApprovalStatus>('');
  const [isWfaLoading, setIsWfaLoading] = useState(false);
  const [isWfaModalOpen, setIsWfaModalOpen] = useState(false);
  const [wfaType, setWfaType] = useState<WfaType>('wfa');
  const [wfaDate, setWfaDate] = useState(() => toLocalDateString());
  const [wfaLocationName, setWfaLocationName] = useState('');
  const [wfaLat, setWfaLat] = useState<number | null>(null);
  const [wfaLng, setWfaLng] = useState<number | null>(null);
  const [wfaReason, setWfaReason] = useState('');
  const [wfaModalError, setWfaModalError] = useState<string | null>(null);
  const [isSavingWfa, setIsSavingWfa] = useState(false);
  const [deletingWfa, setDeletingWfa] = useState<WfaRequestDto | null>(null);

  const [items, setItems] = useState<AttendanceLogDto[]>([]);
  const [summary, setSummary] = useState({ present: 0, late: 0, excused: 0, sick: 0, leave: 0, absent: 0, notLogged: 0 });
  const [hasSubordinates, setHasSubordinates] = useState(false);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'' | ListLogsStatus>('');
  const [startDate, setStartDate] = useState(() => toLocalDateString());
  const [endDate, setEndDate] = useState(() => toLocalDateString());
  const todayStr = toLocalDateString();
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [users, setUsers] = useState<UserDto[]>([]);
  const [shifts, setShifts] = useState<ShiftDto[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<AttendanceLogDto | null>(null);
  const [lockedLogUserLabel, setLockedLogUserLabel] = useState<string | null>(null);
  const [formUserId, setFormUserId] = useState('');
  const [formUserLabel, setFormUserLabel] = useState('');
  const [formDate, setFormDate] = useState(() => toLocalDateString());
  const [formShiftId, setFormShiftId] = useState('');
  const [formClockIn, setFormClockIn] = useState('08:00');
  const [formClockOut, setFormClockOut] = useState('17:00');
  const [formStatus, setFormStatus] = useState<AttendanceStatus>('present');
  const [formNotes, setFormNotes] = useState('');
  const [isSavingLog, setIsSavingLog] = useState(false);

  const [deletingLog, setDeletingLog] = useState<AttendanceLogDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const actorIsAdminOrSuper = isAdminOrSuperAdmin(user);
  const [canApproveWfa, setCanApproveWfa] = useState(actorIsAdminOrSuper);
  const [approverPositionName, setApproverPositionName] = useState<string | null>(null);
  const [previewLocation, setPreviewLocation] = useState<LocationPreviewData | null>(null);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_LOG_ABSENSI, PermissionActionCode.CREATE);
  const canImportAttendance = hasPermission(user, PermissionSubMenuCode.MENU_LOG_ABSENSI, PermissionActionCode.IMPORT);
  const canManualAttendance = hasPermission(user, PermissionSubMenuCode.MENU_LOG_ABSENSI, PermissionActionCode.MANUAL);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_LOG_ABSENSI, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_LOG_ABSENSI, PermissionActionCode.DELETE);

  useEffect(() => {
    let active = true;
    getMyApprovalPermissionsApi()
      .then((caps) => {
        if (!active) return;
        setCanApproveWfa(caps.isAdminOrSuper || caps.canApprove.wfa);
        setApproverPositionName(caps.positionName);
      })
      .catch(() => {
        if (!active) return;
        setCanApproveWfa(actorIsAdminOrSuper);
      });
    return () => {
      active = false;
    };
  }, [actorIsAdminOrSuper]);

  useEffect(() => {
    document.title = t.attendance.logsPageTitle;
  }, [t.attendance.logsPageTitle]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowStr(formatTimeWithSeconds()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [todayRes, logsRes] = await Promise.all([
        getTodayAttendanceApi(),
        listAttendanceLogsApi({
          page,
          limit: PAGE_LIMIT,
          search: debouncedSearch,
          status: filterStatus,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        }),
      ]);
      setTodayStatus(todayRes);
      setItems(logsRes.items);
      setSummary(logsRes.summary);
      setHasSubordinates(Boolean(logsRes.hasSubordinates));
      setPagination(logsRes.pagination);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, filterStatus, startDate, endDate, t.errors.unexpected, t.errors.network]);

  const loadWfa = useCallback(async () => {
    setIsWfaLoading(true);
    try {
      const res = await listWfaRequestsApi({
        page: wfaPage,
        limit: PAGE_LIMIT,
        status: wfaStatusFilter,
      });
      setWfaItems(res.items);
      setWfaPagination(res.pagination);
    } catch {
      // non-blocking
    } finally {
      setIsWfaLoading(false);
    }
  }, [wfaPage, wfaStatusFilter]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    void loadWfa();
  }, [loadWfa]);

  const ensureFormDepsLoaded = useCallback(async () => {
    try {
      if (users.length === 0 && actorIsAdminOrSuper) {
        const res = await listUsersApi({ page: 1, limit: 10 });
        setUsers(res.items);
      }
      if (shifts.length === 0) {
        const shiftList = await listShiftsApi();
        setShifts(shiftList);
      }
    } catch {
      // ignore non-blocking
    }
  }, [users.length, shifts.length, actorIsAdminOrSuper]);

  const handleClockIn = async () => {
    setIsClocking(true);
    setFeedback(null);
    try {
      const coords = await getBrowserPosition();
      await clockInApi({
        workMode,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        location: locationInput.trim() || undefined,
        notes: notesInput.trim() || undefined,
      });
      setLocationInput('');
      setNotesInput('');
      setFeedback({ variant: 'success', message: t.attendance.clockInSuccess });
      await loadAll();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsClocking(false);
    }
  };

  const handleClockOut = async () => {
    setIsClocking(true);
    setFeedback(null);
    try {
      const coords = await getBrowserPosition();
      await clockOutApi({
        workMode,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        location: locationInput.trim() || undefined,
        notes: notesInput.trim() || undefined,
      });
      setLocationInput('');
      setNotesInput('');
      setFeedback({ variant: 'success', message: t.attendance.clockOutSuccess });
      await loadAll();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsClocking(false);
    }
  };

  const openWfaModal = (defaultType: WfaType = 'wfa') => {
    setWfaModalError(null);
    setWfaType(defaultType);
    setWfaDate(toLocalDateString());
    setWfaLocationName('');
    setWfaLat(null);
    setWfaLng(null);
    setWfaReason('');
    setIsWfaModalOpen(true);
  };

  const handleCreateWfa = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (wfaDate < toLocalDateString()) {
      const msg = 'Tanggal pengajuan WFA/WFH tidak boleh sebelum hari ini (backdate tidak diperbolehkan).';
      setWfaModalError(msg);
      notify.warning(msg);
      return;
    }
    if (wfaLat === null || wfaLng === null) {
      const msg = 'Silakan pilih titik lokasi WFA/WFH pada peta terlebih dahulu.';
      setWfaModalError(msg);
      notify.warning(msg);
      return;
    }
    setIsSavingWfa(true);
    setWfaModalError(null);
    try {
      await createWfaRequestApi({
        date: wfaDate,
        type: wfaType,
        locationName: wfaLocationName.trim(),
        latitude: wfaLat,
        longitude: wfaLng,
        reason: wfaReason.trim(),
      });
      setIsWfaModalOpen(false);
      setFeedback({ variant: 'success', message: 'Pengajuan WFA/WFH berhasil dikirim.' });
      await Promise.all([loadWfa(), loadAll()]);
    } catch (error) {
      const msg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
      setWfaModalError(msg);
      notify.error(msg);
    } finally {
      setIsSavingWfa(false);
    }
  };

  const [rejectingWfa, setRejectingWfa] = useState<WfaRequestDto | null>(null);
  const [isRejectingWfa, setIsRejectingWfa] = useState(false);
  const [detailWfa, setDetailWfa] = useState<WfaRequestDto | null>(null);

  const handleReviewWfa = async (id: string, status: 'approved' | 'rejected', reviewNotes?: string) => {
    setFeedback(null);
    try {
      await reviewWfaRequestApi(id, { status, ...(reviewNotes ? { reviewNotes } : {}) });
      setFeedback({
        variant: 'success',
        message: status === 'approved' ? 'Pengajuan WFA/WFH disetujui.' : 'Pengajuan WFA/WFH ditolak.',
      });
      await Promise.all([loadWfa(), loadAll()]);
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  const handleConfirmRejectWfa = async (reason?: string) => {
    if (!rejectingWfa) return;
    setIsRejectingWfa(true);
    try {
      await handleReviewWfa(rejectingWfa.id, 'rejected', reason);
      setRejectingWfa(null);
    } finally {
      setIsRejectingWfa(false);
    }
  };

  const handleDeleteWfa = async () => {
    if (!deletingWfa) return;
    setIsDeleting(true);
    try {
      await deleteWfaRequestApi(deletingWfa.id);
      setDeletingWfa(null);
      setFeedback({ variant: 'success', message: 'Pengajuan WFA/WFH berhasil dihapus.' });
      await Promise.all([loadWfa(), loadAll()]);
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const openLogModal = (log?: AttendanceLogDto) => {
    const rowUserLabel = log
      ? log.user?.fullName
        ? log.user.employeeNumber
          ? `${log.user.fullName} (${log.user.employeeNumber})`
          : log.user.fullName
        : log.user?.username
          ? `@${log.user.username}`
          : log.idUser
      : null;

    if (log && log.status !== 'not_logged') {
      setEditingLog(log);
      setLockedLogUserLabel(rowUserLabel);
      setFormUserId(log.idUser);
      setFormUserLabel(rowUserLabel ?? '');
      setFormDate(log.date);
      setFormShiftId(log.shiftId ?? '');
      setFormClockIn(toTimeInputValue(log.clockInAt));
      setFormClockOut(toTimeInputValue(log.clockOutAt));
      setFormStatus(log.status);
      setFormNotes(log.notes ?? '');
    } else if (log) {
      setEditingLog(null);
      setLockedLogUserLabel(rowUserLabel);
      setFormUserId(log.idUser);
      setFormUserLabel(rowUserLabel ?? '');
      setFormDate(log.date);
      setFormShiftId('');
      setFormClockIn('08:00');
      setFormClockOut('17:00');
      setFormStatus('present');
      setFormNotes('');
    } else {
      setEditingLog(null);
      setLockedLogUserLabel(null);
      setFormUserId('');
      setFormUserLabel('');
      setFormDate(toLocalDateString());
      setFormShiftId('');
      setFormClockIn('08:00');
      setFormClockOut('17:00');
      setFormStatus('present');
      setFormNotes('');
    }
    setIsModalOpen(true);
    void ensureFormDepsLoaded();
  };

  const handleSaveLog = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSavingLog(true);
    setFeedback(null);
    try {
      if (editingLog) {
        await updateAttendanceLogApi(editingLog.id, {
          shiftId: formShiftId || null,
          clockInTime: formClockIn || null,
          clockOutTime: formClockOut || null,
          status: formStatus,
          notes: formNotes.trim() || undefined,
        });
      } else {
        await createManualLogApi({
          idUser: formUserId,
          date: formDate,
          shiftId: formShiftId || null,
          clockInTime: formClockIn || null,
          clockOutTime: formClockOut || null,
          status: formStatus,
          notes: formNotes.trim() || undefined,
        });
      }
      setIsModalOpen(false);
      setFeedback({ variant: 'success', message: t.attendance.logSaved });
      await loadAll();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSavingLog(false);
    }
  };

  const handleDeleteLog = async () => {
    if (!deletingLog) return;
    setIsDeleting(true);
    try {
      await deleteAttendanceLogApi(deletingLog.id);
      setDeletingLog(null);
      setFeedback({ variant: 'success', message: t.attendance.logDeleted });
      await loadAll();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const statusMeta = (status: ListLogsStatus): { label: string; variant: 'primary' | 'secondary' | 'tertiary' | 'neutral'; extraClass?: string } => {
    switch (status) {
      case 'present':
        return { label: t.attendance.statusPresent, variant: 'tertiary' };
      case 'late':
        return { label: t.attendance.statusLate, variant: 'secondary' };
      case 'excused':
        return { label: t.attendance.statusExcused, variant: 'primary' };
      case 'sick':
        return { label: t.attendance.statusSick, variant: 'secondary' };
      case 'leave':
        return { label: t.attendance.statusLeave, variant: 'primary' };
      case 'absent':
        return {
          label: t.attendance.statusAbsent,
          variant: 'secondary',
          extraClass: '!bg-danger/10 !text-danger !border-danger/25',
        };
      case 'not_logged':
        return {
          label: 'Belum Absen',
          variant: 'neutral',
          extraClass: 'border border-dashed border-neutral/30 bg-surface text-neutral/70',
        };
    }
  };

  const canViewTeam = actorIsAdminOrSuper || hasSubordinates;

  const todayLog = todayStatus?.log;
  const hasClockedIn = Boolean(todayLog?.clockInAt);
  const hasClockedOut = Boolean(todayLog?.clockOutAt);
  const approvedWfaToday = todayStatus?.approvedWfaToday ?? null;
  const isWfaModeSelected = workMode === 'wfa' || workMode === 'wfh';
  const isWfaApprovedForSelected =
    Boolean(approvedWfaToday) && approvedWfaToday?.type === workMode;
  const pendingWfaApprovals = wfaItems.filter(
    (item) => item.status === 'pending' && item.idUser !== user?.id,
  );
  const pendingWfaCount = pendingWfaApprovals.length;
  const displayedWfaItems =
    activeTab === 'wfa-approval'
      ? pendingWfaApprovals
      : activeTab === 'wfa-history'
        ? wfaItems.filter((item) => item.status !== 'pending')
        : wfaItems.filter((item) => item.idUser === user?.id);

  const appliedLogFilters = useMemo(
    () => ({ startDate, endDate, filterStatus }),
    [startDate, endDate, filterStatus]
  );

  const {
    draft: draftLogFilters,
    setDraft: setDraftLogFilters,
    openMobileFilters,
    applyMobileFilters,
  } = useMobileFilterDraft(appliedLogFilters, (next) => {
    setStartDate(next.startDate);
    setEndDate(next.endDate);
    setFilterStatus(next.filterStatus);
    setPage(1);
  });

  const activeLogFilterCount =
    (startDate !== todayStr ? 1 : 0) +
    (actorIsAdminOrSuper && endDate !== todayStr ? 1 : 0) +
    (filterStatus ? 1 : 0);

  const resetLogFilters = () => {
    setSearch('');
    setStartDate(todayStr);
    setEndDate(todayStr);
    setFilterStatus('');
    setPage(1);
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.attendance.logsTitle}
          subtitle={t.attendance.logsSubtitle}
          action={
            <div className="flex flex-wrap items-center gap-2">
              {canCreate ? (
                <Button
                  variant="ghost"
                  onClick={() => openWfaModal('wfa')}
                  disabled={todayStatus?.canAttend === false}
                  className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Ajukan WFA / WFH</span>
                </Button>
              ) : null}
              {canImportAttendance ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate('/attendance/import')}
                  className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Import Excel</span>
                </Button>
              ) : null}
              {canManualAttendance ? (
                <Button onClick={() => openLogModal()} className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.attendance.addManualLog}</span>
                </Button>
              ) : null}
            </div>
          }
        />

        <Tabs
          variant="segmented"
          activeId={activeTab}
          onChange={(k) => {
            setActiveTab(k as 'logs' | 'wfa-request' | 'wfa-approval' | 'wfa-history');
            setWfaStatusFilter('');
            setWfaPage(1);
          }}
          items={[
            { id: 'logs', label: 'Log & Absen Hari Ini' },
            { id: 'wfa-request', label: 'Pengajuan WFA/WFH' },
            ...(canApproveWfa
              ? [
                  {
                    id: 'wfa-approval',
                    label: 'Approval WFA/WFH',
                    badge: pendingWfaCount > 0 ? pendingWfaCount : undefined,
                  },
                  {
                    id: 'wfa-history',
                    label: t.attendance.tabHistory,
                  },
                ]
              : []),
          ]}
        />

        {canSelfAttend && todayStatus && todayStatus.canAttend === false && !todayStatus.isAdminExempt ? (
          <AlertBanner
            variant="error"
            message={
              todayStatus.attendanceBlockReason ??
              'Akun Anda belum terdaftar sebagai pegawai aktif pada departemen mana pun sehingga tidak dapat melakukan absensi.'
            }
          />
        ) : null}

        {activeTab === 'logs' ? (
        <>
        {/* Hero Clock-In/Out Card */}
        {canSelfAttend ? (
        <Card className="animate-card-enter border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{nowStr}</span>
                </Badge>
                {todayStatus?.holiday ? (
                  <Badge variant="secondary">
                    {t.attendance.holidayNotice.replace('{name}', todayStatus.holiday.name)}
                  </Badge>
                ) : null}
                {approvedWfaToday ? (
                  <Badge variant="tertiary">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>{approvedWfaToday.type.toUpperCase()} Disetujui: {approvedWfaToday.locationName}</span>
                  </Badge>
                ) : null}
              </div>
              <p className="text-sm font-medium text-neutral/80">
                {t.attendance.todayShift}:{' '}
                <span className="font-semibold text-neutral">
                  {todayStatus?.shift
                    ? `${todayStatus.shift.name} (${todayStatus.shift.startTime} – ${todayStatus.shift.endTime})`
                    : t.attendance.noShiftAssigned}
                </span>
              </p>
              <p className="text-xs text-neutral/65 tabular-nums">
                {!hasClockedIn
                  ? t.attendance.notClockedIn
                  : hasClockedOut
                    ? `${t.attendance.completedToday} · ${t.attendance.clockedInAt.replace('{time}', formatTime(todayLog?.clockInAt))} · ${t.attendance.clockedOutAt.replace('{time}', formatTime(todayLog?.clockOutAt))}`
                    : t.attendance.clockedInAt.replace('{time}', formatTime(todayLog?.clockInAt))}
              </p>
            </div>

            {canCreate && !hasClockedOut && todayStatus?.canAttend !== false && !todayStatus?.isAdminExempt ? (
              <div className="space-y-2.5">
                {!hasClockedIn ? (
                  <div className="inline-flex rounded-xl border border-border bg-white p-1">
                    {(['wfo', 'wfa', 'wfh'] as AttendanceWorkMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setWorkMode(mode)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
                          workMode === mode
                            ? 'bg-primary text-white'
                            : 'text-neutral/70 hover:bg-surface'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                ) : null}

                {!hasClockedIn && isWfaModeSelected && !isWfaApprovedForSelected ? (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <AlertBanner
                      variant="info"
                      message={`Mode ${workMode.toUpperCase()} memerlukan pengajuan yang sudah disetujui untuk hari ini.`}
                    />
                    <Button
                      variant="secondary"
                      onClick={() => openWfaModal(workMode as WfaType)}
                      className="shrink-0"
                    >
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      <span>Ajukan {workMode.toUpperCase()}</span>
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <Input
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder={t.attendance.locationPlaceholder}
                      className="sm:w-56"
                      disabled={isClocking}
                    />
                    {!hasClockedIn ? (
                      <Button
                        onClick={handleClockIn}
                        isLoading={isClocking}
                        loadingText={t.common.saving}
                        className="w-full sm:w-auto"
                      >
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        <span>{t.attendance.clockIn} ({workMode.toUpperCase()})</span>
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        onClick={handleClockOut}
                        isLoading={isClocking}
                        loadingText={t.common.saving}
                        className="w-full sm:w-auto"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>{t.attendance.clockOut}</span>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </Card>
        ) : null}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral/55">{t.attendance.statusPresent}</p>
            <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">{summary.present}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral/55">{t.attendance.statusLate}</p>
            <p className="mt-1 font-display text-2xl font-bold text-secondary tabular-nums">{summary.late}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral/55">
              {t.attendance.statusExcused} / {t.attendance.statusLeave}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-neutral tabular-nums">
              {summary.excused + summary.sick + summary.leave}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral/55">
              {t.attendance.statusAbsent} / Belum Absen
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-danger tabular-nums">
              {summary.absent + summary.notLogged}
            </p>
          </Card>
        </div>

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}
        {errorMsg ? (
          <AlertBanner
            variant="error"
            message={errorMsg}
            action={
              <Button variant="ghost" onClick={() => void loadAll()} className="h-9 px-3 text-xs">
                {t.common.retry}
              </Button>
            }
          />
        ) : null}

        <Card padding="none" className="overflow-hidden">
          <ResponsiveFilterBar
            activeFilterCount={activeLogFilterCount}
            onOpenMobileFilters={openMobileFilters}
            onApplyMobileFilters={applyMobileFilters}
            onResetFilters={resetLogFilters}
            modalTitle="Filter Log Absensi"
            search={
              canViewTeam ? (
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder={t.users.searchPlaceholder}
                  clearLabel={t.common.clear}
                />
              ) : (
                <span className="text-xs font-semibold text-neutral/70">Filter Log Absensi</span>
              )
            }
            renderFilters={() => (
              <>
                {actorIsAdminOrSuper ? (
                  <>
                    <DatePicker
                      value={draftLogFilters.startDate}
                      max={todayStr}
                      onChange={(val) => {
                        const raw = val || todayStr;
                        const nextStart = raw > todayStr ? todayStr : raw;
                        setDraftLogFilters((prev) => ({
                          ...prev,
                          startDate: nextStart,
                          endDate: prev.endDate && nextStart > prev.endDate ? nextStart : prev.endDate,
                        }));
                      }}
                      isClearable={false}
                      placeholder="Dari tanggal"
                      ariaLabel="Start date"
                      className="w-full"
                    />
                    <DatePicker
                      value={draftLogFilters.endDate}
                      max={todayStr}
                      onChange={(val) => {
                        const raw = val || draftLogFilters.startDate || todayStr;
                        const nextEnd = raw > todayStr ? todayStr : raw;
                        setDraftLogFilters((prev) => ({
                          ...prev,
                          endDate: nextEnd,
                          startDate: prev.startDate && nextEnd < prev.startDate ? nextEnd : prev.startDate,
                        }));
                      }}
                      isClearable={false}
                      placeholder="Sampai tanggal"
                      ariaLabel="End date"
                      className="w-full"
                    />
                  </>
                ) : (
                  <DatePicker
                    value={draftLogFilters.startDate}
                    max={todayStr}
                    onChange={(val) => {
                      const raw = val || todayStr;
                      const nextDay = raw > todayStr ? todayStr : raw;
                      setDraftLogFilters((prev) => ({
                        ...prev,
                        startDate: nextDay,
                        endDate: nextDay,
                      }));
                    }}
                    isClearable={false}
                    placeholder="Tanggal"
                    ariaLabel="Date"
                    className="w-full"
                  />
                )}
                <Select
                  value={draftLogFilters.filterStatus}
                  onChange={(val) =>
                    setDraftLogFilters((prev) => ({
                      ...prev,
                      filterStatus: val as '' | ListLogsStatus,
                    }))
                  }
                  ariaLabel={t.attendance.colStatus}
                  options={[
                    { value: '', label: t.users.filterStatus },
                    { value: 'present', label: t.attendance.statusPresent },
                    { value: 'late', label: t.attendance.statusLate },
                    { value: 'excused', label: t.attendance.statusExcused },
                    { value: 'sick', label: t.attendance.statusSick },
                    { value: 'leave', label: t.attendance.statusLeave },
                    { value: 'absent', label: t.attendance.statusAbsent },
                    { value: 'not_logged', label: 'Belum Absen' },
                  ]}
                  className="w-full"
                />
              </>
            )}
          />

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Clock className="h-5 w-5" />}
                title={t.attendance.logsEmptyTitle}
                description={t.attendance.logsEmptyDesc}
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                    <tr>
                      {canViewTeam ? <th className="px-6 py-3.5">{t.users.colUser}</th> : null}
                      <th className="px-6 py-3.5">{t.attendance.colDate}</th>
                      <th className="px-6 py-3.5">{t.attendance.colShift}</th>
                      <th className="px-6 py-3.5">{t.attendance.colClockIn}</th>
                      <th className="px-6 py-3.5">{t.attendance.colClockOut}</th>
                      <th className="px-6 py-3.5">{t.attendance.colDuration}</th>
                      <th className="px-6 py-3.5">{t.attendance.colStatus}</th>
                      {actorIsAdminOrSuper && (canUpdate || canDelete) ? (
                        <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white">
                    {items.map((item) => {
                      const meta = statusMeta(item.status);
                      return (
                        <tr key={item.id} className="hover:bg-surface/40">
                          {canViewTeam ? (
                            <td className="px-6 py-4">
                              <p className="font-semibold text-neutral">
                                {item.user?.fullName ?? `@${item.user?.username ?? item.idUser}`}
                              </p>
                              <p className="text-xs text-neutral/60">
                                @{item.user?.username ?? item.idUser}
                                {item.user?.employeeNumber ? ` · ${item.user.employeeNumber}` : ''}
                              </p>
                            </td>
                          ) : null}
                          <td className="px-6 py-4 text-xs text-neutral/75 tabular-nums">{item.date}</td>
                          <td className="px-6 py-4 text-xs text-neutral/75">{item.shiftName ?? '—'}</td>
                          <td className="px-6 py-4 text-xs font-medium text-neutral tabular-nums">
                            {formatTime(item.clockInAt)}
                          </td>
                          <td className="px-6 py-4 text-xs font-medium text-neutral tabular-nums">
                            {formatTime(item.clockOutAt)}
                          </td>
                          <td className="px-6 py-4 text-xs text-neutral/75 tabular-nums">
                            {formatDuration(item.workDurationMinutes)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant={meta.variant} className={meta.extraClass}>
                                {meta.label}
                              </Badge>
                              {item.lateMinutes > 0 ? (
                                <span className="text-xs font-medium text-secondary tabular-nums">
                                  ({t.attendance.lateBadge.replace('{min}', String(item.lateMinutes))})
                                </span>
                              ) : null}
                            </div>
                          </td>
                          {actorIsAdminOrSuper && (canUpdate || canDelete) ? (
                            <td className="px-6 py-4 text-right">
                              {item.status !== 'not_logged' ? (
                                <div className="inline-flex items-center gap-1">
                                  {canUpdate ? (
                                    <Button variant="ghost" onClick={() => openLogModal(item)} className="h-9 w-9 p-0">
                                      <Pencil className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                  ) : null}
                                  {canDelete ? (
                                    <Button
                                      variant="ghost"
                                      onClick={() => setDeletingLog(item)}
                                      className="h-9 w-9 p-0 text-danger hover:bg-danger/10"
                                    >
                                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                  ) : null}
                                </div>
                              ) : canCreate ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openLogModal(item)}
                                  className="h-8 px-2.5 text-xs text-primary hover:bg-primary/10"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Catat</span>
                                </Button>
                              ) : null}
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                summaryText={t.users.paginationSummary
                  .replace('{from}', String(pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1))
                  .replace('{to}', String(Math.min(pagination.page * pagination.limit, pagination.total)))
                  .replace('{total}', String(pagination.total))}
                prevLabel={t.common.previous}
                nextLabel={t.common.next}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
        </>
        ) : (
          <div className="space-y-4">
            {activeTab === 'wfa-request' ? (
              <Card className="animate-card-enter border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-neutral">
                      Informasi Pengajuan WFA / WFH
                    </h2>
                    <p className="mt-1 text-xs text-neutral/70">
                      Ajukan permohonan Work From Anywhere / Work From Home beserta titik lokasi sebelum melakukan absen masuk. Berikut adalah daftar ajuan terakhir Anda.
                    </p>
                  </div>
                  {canCreate ? (
                    <Button onClick={() => openWfaModal('wfa')} size="sm" className="shrink-0">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Ajukan WFA / WFH</span>
                    </Button>
                  ) : null}
                </div>
              </Card>
            ) : approverPositionName ? (
              <AlertBanner
                variant="info"
                message={`Approver Aktif (${approverPositionName}): Anda dapat meninjau & menyetujui pengajuan WFA/WFH pegawai.`}
              />
            ) : null}

          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between lg:p-5">
              <div className="flex flex-wrap items-center gap-3">
                {activeTab === 'wfa-request' ? (
                  <h3 className="font-display text-sm font-bold text-neutral">
                    Daftar Ajuan Terakhir Anda
                  </h3>
                ) : null}
                {activeTab !== 'wfa-approval' ? (
                  <Select
                    value={wfaStatusFilter}
                    onChange={(val) => {
                      setWfaStatusFilter(val as '' | ApprovalStatus);
                      setWfaPage(1);
                    }}
                    options={
                      activeTab === 'wfa-history'
                        ? [
                            { value: '', label: 'Semua Status' },
                            { value: 'approved', label: t.attendance.statusApproved },
                            { value: 'rejected', label: t.attendance.statusRejected },
                          ]
                        : [
                            { value: '', label: 'Semua Status' },
                            { value: 'pending', label: t.attendance.statusPending },
                            { value: 'approved', label: t.attendance.statusApproved },
                            { value: 'rejected', label: t.attendance.statusRejected },
                          ]
                    }
                    className="w-44"
                  />
                ) : null}
              </div>
              {activeTab === 'wfa-request' && canCreate ? (
                <Button onClick={() => openWfaModal('wfa')} size="sm">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Ajukan WFA / WFH</span>
                </Button>
              ) : null}
            </div>

            {isWfaLoading ? (
              <div className="space-y-3 p-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : displayedWfaItems.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={<MapPin className="h-6 w-6" />}
                  title={
                    activeTab === 'wfa-approval'
                      ? t.attendance.noPendingApprovalsTitle
                      : 'Belum ada pengajuan WFA/WFH'
                  }
                  description={
                    activeTab === 'wfa-approval'
                      ? t.attendance.noPendingApprovalsDesc
                      : 'Ajukan WFA atau WFH dengan memilih lokasi di peta terlebih dahulu sebelum absen di luar kantor.'
                  }
                />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                      <tr>
                        {activeTab !== 'wfa-request' ? <th className="px-6 py-3.5">{t.users.colUser}</th> : null}
                        <th className="px-6 py-3.5">{t.attendance.colDate}</th>
                        <th className="px-6 py-3.5">Jenis</th>
                        <th className="px-6 py-3.5">Lokasi Dipilih</th>
                        <th className="px-6 py-3.5">Alasan</th>
                        <th className="px-6 py-3.5">{t.attendance.colStatus}</th>
                        <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-white">
                      {displayedWfaItems.map((item) => (
                        <tr key={item.id} className="hover:bg-surface/40">
                          {activeTab !== 'wfa-request' ? (
                            <td className="px-6 py-4">
                              <p className="font-semibold text-neutral">
                                {item.user?.fullName ?? `@${item.user?.username ?? item.idUser}`}
                              </p>
                              <p className="text-xs text-neutral/60">
                                @{item.user?.username ?? item.idUser}
                                {item.user?.employeeNumber ? ` · ${item.user.employeeNumber}` : ''}
                              </p>
                            </td>
                          ) : null}
                          <td className="px-6 py-4 tabular-nums">{item.date}</td>
                          <td className="px-6 py-4">
                            <Badge variant="primary">{item.type.toUpperCase()}</Badge>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-neutral">{item.locationName}</p>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewLocation({
                                  title: 'Pratinjau Lokasi WFA / WFH',
                                  locationName: item.locationName,
                                  latitude: item.latitude,
                                  longitude: item.longitude,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 tabular-nums"
                            >
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              <span>{item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</span>
                            </button>
                          </td>
                          <td className="max-w-xs px-6 py-4 text-xs text-neutral/75">
                            <p>{item.reason}</p>
                            {item.status === 'rejected' && item.reviewNotes ? (
                              <p className="mt-1 text-[11px] font-medium text-danger">
                                {t.attendance.rejectionReasonPrefix}: {item.reviewNotes}
                              </p>
                            ) : null}
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant={
                                item.status === 'approved'
                                  ? 'tertiary'
                                  : item.status === 'rejected'
                                    ? 'secondary'
                                    : 'neutral'
                              }
                            >
                              {item.status === 'approved'
                                ? t.attendance.statusApproved
                                : item.status === 'rejected'
                                  ? t.attendance.statusRejected
                                  : t.attendance.statusPending}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                variant="ghost"
                                onClick={() => setDetailWfa(item)}
                                aria-label="Detail & Riwayat Approval"
                                title="Detail & Riwayat Approval"
                                className="h-9 w-9 p-0 text-neutral/70 hover:bg-surface"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </Button>
                              {activeTab === 'wfa-approval' &&
                              canApproveWfa &&
                              item.status === 'pending' &&
                              item.idUser !== user?.id ? (
                                <>
                                  <Button
                                    variant="ghost"
                                    onClick={() => void handleReviewWfa(item.id, 'approved')}
                                    aria-label={t.attendance.approve}
                                    className="h-9 px-2.5 text-xs text-primary hover:bg-primary/10"
                                  >
                                    <Check className="h-4 w-4" aria-hidden="true" />
                                    <span>{t.attendance.approve}</span>
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    onClick={() => setRejectingWfa(item)}
                                    aria-label={t.attendance.reject}
                                    className="h-9 px-2.5 text-xs text-danger hover:bg-danger/10"
                                  >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                    <span>{t.attendance.reject}</span>
                                  </Button>
                                </>
                              ) : null}
                              {activeTab === 'wfa-request' &&
                              canDelete &&
                              item.status === 'pending' &&
                              item.idUser === user?.id ? (
                                <Button
                                  variant="ghost"
                                  onClick={() => setDeletingWfa(item)}
                                  aria-label={t.common.delete}
                                  className="h-9 w-9 p-0 text-danger hover:bg-danger/10"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </Button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  page={wfaPagination.page}
                  totalPages={wfaPagination.totalPages}
                  total={wfaPagination.total}
                  limit={wfaPagination.limit}
                  summaryText={t.users.paginationSummary
                    .replace('{from}', String(wfaPagination.total === 0 ? 0 : (wfaPagination.page - 1) * wfaPagination.limit + 1))
                    .replace('{to}', String(Math.min(wfaPagination.page * wfaPagination.limit, wfaPagination.total)))
                    .replace('{total}', String(wfaPagination.total))}
                  prevLabel={t.common.previous}
                  nextLabel={t.common.next}
                  onPageChange={setWfaPage}
                />
              </>
            )}
          </Card>
          </div>
        )}
      </div>

      <Modal
        isOpen={isWfaModalOpen}
        title="Ajukan WFA / WFH"
        size="lg"
        onClose={() => setIsWfaModalOpen(false)}
      >
        <form onSubmit={handleCreateWfa} className="space-y-4">
          {wfaModalError ? <AlertBanner variant="error" message={wfaModalError} /> : null}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="wfa-type" label="Jenis Pengajuan" required>
              <Select
                id="wfa-type"
                value={wfaType}
                onChange={(val) => setWfaType(val as WfaType)}
                options={[
                  { value: 'wfa', label: 'WFA (Work From Anywhere)' },
                  { value: 'wfh', label: 'WFH (Work From Home)' },
                ]}
              />
            </FormField>
            <FormField id="wfa-date" label={t.attendance.colDate} required>
              <DatePicker
                id="wfa-date"
                value={wfaDate}
                onChange={setWfaDate}
                min={todayStr}
                ariaLabel={t.attendance.colDate}
              />
            </FormField>
          </div>
          <FormField id="wfa-loc-name" label="Nama Lokasi" required>
            <Input
              id="wfa-loc-name"
              value={wfaLocationName}
              onChange={(e) => setWfaLocationName(e.target.value)}
              placeholder="Contoh: Rumah / Coworking Space Jakarta"
              required
            />
          </FormField>
          <MapLocationPicker
            latitude={wfaLat}
            longitude={wfaLng}
            onChange={(lat, lng) => {
              setWfaLat(lat);
              setWfaLng(lng);
            }}
          />
          <FormField id="wfa-reason" label="Alasan Pengajuan" required>
            <Input
              id="wfa-reason"
              value={wfaReason}
              onChange={(e) => setWfaReason(e.target.value)}
              placeholder="Jelaskan keperluan WFA/WFH"
              required
              minLength={3}
            />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsWfaModalOpen(false)} disabled={isSavingWfa}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isSavingWfa} loadingText={t.common.saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingWfa)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title="Hapus Pengajuan WFA/WFH"
        description={`${deletingWfa?.type.toUpperCase() ?? ''} · ${deletingWfa?.date ?? ''} · ${deletingWfa?.locationName ?? ''}`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDeleteWfa}
        onCancel={() => setDeletingWfa(null)}
      />

      <Modal
        isOpen={isModalOpen}
        title={editingLog ? t.attendance.editLog : t.attendance.addManualLog}
        size="md"
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSaveLog} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="log-user" label={t.hrMod.fullNameLabel} required>
              {lockedLogUserLabel ? (
                <Input
                  id="log-user"
                  value={lockedLogUserLabel}
                  readOnly
                  disabled
                />
              ) : (
                <AsyncSelect
                  id="log-user"
                  value={formUserId}
                  selectedOption={
                    formUserId
                      ? {
                          value: formUserId,
                          label:
                            formUserLabel ||
                            (users.find((u) => u.idUser === formUserId)
                              ? `@${users.find((u) => u.idUser === formUserId)!.username}`
                              : formUserId),
                        }
                      : null
                  }
                  onChange={(val, opt) => {
                    setFormUserId(val);
                    setFormUserLabel(opt?.label ?? '');
                  }}
                  loadOptions={(p) => loadEmployeeUserSelectOptions(p)}
                  placeholder="Cari nama pegawai..."
                />
              )}
            </FormField>
            <FormField id="log-date" label={t.attendance.colDate} required>
              <DatePicker
                id="log-date"
                value={formDate}
                onChange={setFormDate}
                disabled={Boolean(lockedLogUserLabel)}
                ariaLabel={t.attendance.colDate}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="log-shift" label={t.attendance.colShift}>
              <Select
                id="log-shift"
                value={formShiftId}
                onChange={setFormShiftId}
                options={[
                  { value: '', label: 'Default' },
                  ...shifts.map((s) => ({ value: s.id, label: `${s.name} (${s.startTime}–${s.endTime})` })),
                ]}
              />
            </FormField>
            <FormField id="log-status" label={t.attendance.colStatus} required>
              <Select
                id="log-status"
                value={formStatus}
                onChange={(val) => setFormStatus(val as AttendanceStatus)}
                options={[
                  { value: 'present', label: t.attendance.statusPresent },
                  { value: 'late', label: t.attendance.statusLate },
                  { value: 'excused', label: t.attendance.statusExcused },
                  { value: 'sick', label: t.attendance.statusSick },
                  { value: 'leave', label: t.attendance.statusLeave },
                  { value: 'absent', label: t.attendance.statusAbsent },
                ]}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="log-in" label={t.attendance.colClockIn}>
              <TimePicker id="log-in" value={formClockIn} onChange={setFormClockIn} isClearable ariaLabel={t.attendance.colClockIn} />
            </FormField>
            <FormField id="log-out" label={t.attendance.colClockOut}>
              <TimePicker id="log-out" value={formClockOut} onChange={setFormClockOut} isClearable ariaLabel={t.attendance.colClockOut} />
            </FormField>
          </div>

          <FormField id="log-notes" label={t.attendance.notesPlaceholder}>
            <Input id="log-notes" value={formNotes} onChange={(e) => setFormNotes(e.target.value)} />
          </FormField>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSavingLog}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isSavingLog} loadingText={t.common.saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingLog)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.attendance.deleteLogTitle}
        description={`${t.attendance.deleteLogDesc} (@${deletingLog?.user?.username ?? ''} · ${deletingLog?.date ?? ''})`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDeleteLog}
        onCancel={() => setDeletingLog(null)}
      />

      <LocationPreviewModal
        isOpen={Boolean(previewLocation)}
        location={previewLocation}
        onClose={() => setPreviewLocation(null)}
      />

      <RejectReasonModal
        isOpen={Boolean(rejectingWfa)}
        targetLabel={rejectingWfa ? `@${rejectingWfa.user?.username ?? rejectingWfa.idUser} — ${rejectingWfa.type.toUpperCase()} (${rejectingWfa.date})` : undefined}
        isSubmitting={isRejectingWfa}
        onCancel={() => setRejectingWfa(null)}
        onConfirm={handleConfirmRejectWfa}
      />

      <ApprovalHistoryModal
        isOpen={Boolean(detailWfa)}
        onClose={() => setDetailWfa(null)}
        title="Detail & Riwayat Persetujuan WFA / WFH"
        subtitle={
          detailWfa
            ? detailWfa.user?.fullName || `@${detailWfa.user?.username ?? detailWfa.idUser}`
            : undefined
        }
        status={detailWfa?.status ?? 'pending'}
        detailItems={
          detailWfa
            ? [
                {
                  label: 'Pegawai',
                  value:
                    detailWfa.user?.fullName ||
                    `@${detailWfa.user?.username ?? detailWfa.idUser}`,
                },
                { label: 'Jenis', value: detailWfa.type.toUpperCase() },
                { label: 'Tanggal', value: detailWfa.date },
                { label: 'Lokasi', value: detailWfa.locationName },
                { label: 'Alasan', value: detailWfa.reason },
              ]
            : []
        }
        approvalChain={detailWfa?.approvalChain}
        reviewedBy={detailWfa?.reviewedBy}
        reviewedAt={detailWfa?.reviewedAt}
        reviewNotes={detailWfa?.reviewNotes}
        createdAt={detailWfa?.createdAt}
      />
    </DashboardLayout>
  );
}
