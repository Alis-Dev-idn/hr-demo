import { CheckCircle2, Clock, Eye, FileSignature, Lock, PenTool, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AsyncSelect, Badge, Button, Card, Checkbox, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, FileUploadField, FormField, PageHeader } from '../../components/molecules';
import { ConfirmDialog, FilePreviewModal, Modal, OrgDateFilterBar, SignaturePadModal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  createContractApi,
  deleteContractApi,
  getMyEmployeeProfileApi,
  listContractsApi,
  listEmployeesApi,
  signContractApi,
  uploadEmployeeFileApi,
} from '../../features/employees/employees.api';
import type {
  ContractActionType,
  EmployeeContractDto,
  EmployeeDto,
} from '../../features/employees/employees.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { notify, useFeedback } from '../../lib/toast';
import { useOrgDateFilters } from '../../lib/use-org-date-filters';

export function ContractsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [items, setItems] = useState<EmployeeContractDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const isAdmin = isAdminOrSuperAdmin(user);
  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_KONTRAK_MUTASI, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_KONTRAK_MUTASI, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_KONTRAK_MUTASI, PermissionActionCode.DELETE);
  const canFilterOrg = canCreate || canUpdate;
  const filters = useOrgDateFilters(canFilterOrg);
  const {
    search,
    filterDeptId,
    filterPosId,
    dateFrom,
    dateTo,
    departments,
    positions,
    isLoadingDepts,
    isLoadingPositions,
    ensureDepartments,
    ensurePositions,
    hasActiveFilter,
    resetFilters,
  } = filters;
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDeptId, setModalDeptId] = useState('');
  const [modalPosId, setModalPosId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [type, setType] = useState<ContractActionType>('new_contract');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [positionName, setPositionName] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [allowEmployeeModify, setAllowEmployeeModify] = useState(false);
  const [myEmployee, setMyEmployee] = useState<EmployeeDto | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [previewFile, setPreviewFile] = useState<{ url: string; title: string } | null>(null);

  const [signingContract, setSigningContract] = useState<EmployeeContractDto | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [previewSignature, setPreviewSignature] = useState<EmployeeContractDto | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    document.title = `${t.hrMod.contractsTitle} | ${t.common.appName}`;
  }, [t.hrMod.contractsTitle, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [contracts, me] = await Promise.all([
        listContractsApi(),
        isAdmin ? Promise.resolve(null) : getMyEmployeeProfileApi().catch(() => null),
      ]);
      setItems(contracts);
      if (me) {
        setMyEmployee(me);
        setEmployees((prev) => (prev.some((e) => e.id === me.id) ? prev : [me, ...prev]));
      }
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const applyEmployeeMasterDefaults = (empId: string, empList: EmployeeDto[]) => {
    const emp = empList.find((e) => e.id === empId);
    if (!emp) return;
    if (emp.position?.name) setPositionName(emp.position.name);
    if (emp.department?.name) setDepartmentName(emp.department.name);
  };

  const openModal = async () => {
    setSelectedFile(null);
    setAllowEmployeeModify(false);
    setModalDeptId('');
    setModalPosId('');
    setIsModalOpen(true);
    if (!isAdmin) {
      if (myEmployee) {
        setEmployeeId(myEmployee.id);
        applyEmployeeMasterDefaults(myEmployee.id, [myEmployee]);
      } else {
        try {
          const me = await getMyEmployeeProfileApi();
          if (me) {
            setMyEmployee(me);
            setEmployeeId(me.id);
            setEmployees((prev) => (prev.some((e) => e.id === me.id) ? prev : [me, ...prev]));
            applyEmployeeMasterDefaults(me.id, [me]);
          }
        } catch {
          // non-blocking
        }
      }
      return;
    }
    if (employees.length === 0) {
      try {
        const empRes = await listEmployeesApi({ page: 1, limit: 10 });
        setEmployees(empRes.items);
        const targetEmpId = employeeId || empRes.items[0]?.id || '';
        if (targetEmpId) {
          setEmployeeId(targetEmpId);
          applyEmployeeMasterDefaults(targetEmpId, empRes.items);
        }
      } catch {
        // non-blocking
      }
    }
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!employeeId) return;
    setIsSaving(true);
    setFeedback(null);
    let uploadedFileId: string | null = null;
    const toastId = selectedFile ? notify.loading('Mengunggah file kontrak...') : null;
    try {
      if (selectedFile) {
        const up = await uploadEmployeeFileApi(selectedFile);
        uploadedFileId = up.fileId;
      }
      await createContractApi({
        employeeId,
        type,
        startDate,
        endDate: endDate || null,
        positionName: positionName.trim() || undefined,
        departmentName: departmentName.trim() || undefined,
        notes: notes.trim() || undefined,
        fileId: uploadedFileId,
        ...(isAdmin ? { allowEmployeeModify } : {}),
      });
      if (toastId) {
        notify.update(toastId, 'success', t.hrMod.contractSaved);
      } else {
        setFeedback({ variant: 'success', message: t.hrMod.contractSaved });
      }
      setIsModalOpen(false);
      setNotes('');
      setSelectedFile(null);
      await loadData();
    } catch (error) {
      const msg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
      if (toastId) {
        notify.update(toastId, 'error', msg);
      } else {
        setFeedback({ variant: 'error', message: msg });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignContract = async (signatureDataUrl: string) => {
    if (!signingContract) return;
    setIsSigning(true);
    try {
      await signContractApi(signingContract.id, signatureDataUrl);
      setSigningContract(null);
      setFeedback({ variant: 'success', message: 'Kontrak berhasil ditandatangani secara digital.' });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsSigning(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await deleteContractApi(deletingId);
      setDeletingId(null);
      setFeedback({ variant: 'success', message: t.hrMod.contractDeleted });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const typeLabel = useCallback(
    (ct: ContractActionType) =>
      ct === 'new_contract'
        ? t.hrMod.typeNewContract
        : ct === 'renewal'
          ? t.hrMod.typeRenewal
          : ct === 'promotion'
            ? t.hrMod.typePromotion
            : t.hrMod.typeMutation,
    [t.hrMod.typeNewContract, t.hrMod.typeRenewal, t.hrMod.typePromotion, t.hrMod.typeMutation]
  );

  const selectedDeptName = useMemo(
    () => (filterDeptId ? departments.find((d) => d._id === filterDeptId)?.name?.toLowerCase() ?? '' : ''),
    [filterDeptId, departments]
  );
  const selectedPosName = useMemo(
    () => (filterPosId ? positions.find((p) => p._id === filterPosId)?.name?.toLowerCase() ?? '' : ''),
    [filterPosId, positions]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (canFilterOrg && filterDeptId) {
        const empDeptMatch = item.employee?.departmentId === filterDeptId;
        const nameMatch =
          selectedDeptName && item.departmentName?.trim().toLowerCase() === selectedDeptName;
        if (!empDeptMatch && !nameMatch) return false;
      }
      if (canFilterOrg && filterPosId) {
        const empPosMatch = item.employee?.positionId === filterPosId;
        const nameMatch =
          selectedPosName && item.positionName?.trim().toLowerCase() === selectedPosName;
        if (!empPosMatch && !nameMatch) return false;
      }
      if (dateFrom && item.startDate < dateFrom) return false;
      if (dateTo && item.startDate > dateTo) return false;
      if (q) {
        const haystack = [
          item.employee?.fullName,
          item.employee?.employeeNumber,
          item.employee?.departmentName,
          item.employee?.positionName,
          item.departmentName,
          item.positionName,
          item.notes,
          typeLabel(item.type),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    items,
    search,
    canFilterOrg,
    filterDeptId,
    filterPosId,
    selectedDeptName,
    selectedPosName,
    dateFrom,
    dateTo,
    typeLabel,
  ]);

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.contractsTitle}
          subtitle={t.hrMod.contractsSubtitle}
          action={
            canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-contract',
                    label: t.hrMod.addContract,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => void openModal(),
                  },
                ]}
              />
            ) : null
          }
        />

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

        <Card padding="none" className="overflow-hidden">
          <OrgDateFilterBar
            filters={filters}
            canFilterOrg={canFilterOrg}
            modalTitle="Filter Kontrak"
            searchPlaceholder="Cari nama, NIP, jabatan, catatan..."
            clearLabel={t.common.clear}
            departmentLabel={t.hrMod.departmentLabel}
            positionLabel={t.hrMod.positionLabel}
          />

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<FileSignature className="h-5 w-5" />}
                title={hasActiveFilter ? 'Tidak ada kontrak yang sesuai filter' : t.hrMod.contractsEmpty}
                description={
                  hasActiveFilter
                    ? 'Ubah atau reset filter pencarian, departemen, jabatan, atau tanggal.'
                    : t.hrMod.contractsSubtitle
                }
                action={
                  hasActiveFilter ? (
                    <Button type="button" variant="secondary" size="sm" onClick={resetFilters}>
                      Reset Filter
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-6 py-3.5">{t.hrMod.fullNameLabel}</th>
                    <th className="px-6 py-3.5">{t.hrMod.contractType}</th>
                    <th className="px-6 py-3.5">{t.attendance.colDate}</th>
                    <th className="px-6 py-3.5">{t.hrMod.positionLabel}</th>
                    <th className="px-6 py-3.5">Dokumen</th>
                    <th className="px-6 py-3.5">Status TTD</th>
                    <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {filteredItems.map((item) => {
                    const isSigned = Boolean(item.signedAt && item.signatureDataUrl);
                    return (
                      <tr key={item.id} className="hover:bg-surface/40">
                        <td className="px-6 py-4 font-semibold text-neutral">
                          {item.employee ? `${item.employee.fullName} (${item.employee.employeeNumber})` : item.employeeId}
                        </td>
                        <td className="px-6 py-4"><Badge variant="primary">{typeLabel(item.type)}</Badge></td>
                        <td className="px-6 py-4 text-xs text-neutral/75 tabular-nums">
                          {item.startDate} {item.endDate ? `– ${item.endDate}` : ''}
                        </td>
                        <td className="px-6 py-4 text-xs text-neutral/75">
                          <p>{[item.positionName, item.departmentName].filter(Boolean).join(' · ') || '—'}</p>
                          {item.notes ? <p className="mt-0.5 text-[11px] text-neutral/55">{item.notes}</p> : null}
                        </td>
                        <td className="px-6 py-4 text-xs">
                          {item.fileUrl ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setPreviewFile({
                                  url: item.fileUrl!,
                                  title: `Kontrak — ${item.employee?.fullName ?? item.employeeId}`,
                                })
                              }
                              title="Lihat File"
                              aria-label={`Lihat File ${item.employee?.fullName ?? item.employeeId}`}
                              className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          ) : (
                            <span className="text-neutral/45">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {isSigned ? (
                            <button
                              type="button"
                              onClick={() => setPreviewSignature(item)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-tertiary/30 bg-tertiary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-tertiary/20"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Sudah Ditandatangani</span>
                            </button>
                          ) : (
                            <Badge variant="secondary">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              <span>Belum Ditandatangani</span>
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {(() => {
                            const canModifyContract =
                              isAdmin ||
                              (Boolean(myEmployee?.id) &&
                                item.employeeId === myEmployee?.id &&
                                ((item.source ?? 'admin') === 'employee' || Boolean(item.allowEmployeeModify)));

                            return (
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {!canModifyContract && !isAdmin ? (
                                  <Badge variant="secondary">
                                    <Lock className="mr-1 inline h-3 w-3" aria-hidden="true" />
                                    Admin
                                  </Badge>
                                ) : null}
                                <ActionMenu
                                  items={[
                                    {
                                      key: 'sign',
                                      label: 'Tandatangani',
                                      icon: <PenTool className="h-4 w-4" aria-hidden="true" />,
                                      onClick: () => setSigningContract(item),
                                      hidden: isSigned,
                                    },
                                    {
                                      key: 'delete',
                                      label: t.common.delete,
                                      icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                                      variant: 'danger',
                                      onClick: () => setDeletingId(item.id),
                                      hidden: !(canDelete && canModifyContract),
                                    },
                                  ]}
                                />
                              </div>
                            );
                          })()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} title={t.hrMod.addContract} size="md" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {isAdmin ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="c-filter-dept" label={t.hrMod.departmentLabel}>
                <Select
                  id="c-filter-dept"
                  value={modalDeptId}
                  onChange={(val) => {
                    setModalDeptId(val);
                    if (val && modalPosId) {
                      const matched = positions.find((p) => p._id === modalPosId);
                      if (matched && matched.departmentId !== val) {
                        setModalPosId('');
                      }
                    }
                  }}
                  isSearchable
                  isLoading={isLoadingDepts}
                  onMenuOpen={() => void ensureDepartments()}
                  options={[
                    { value: '', label: 'Semua Departemen' },
                    ...departments.filter((d) => d.isActive).map((d) => ({ value: d._id, label: d.name })),
                  ]}
                />
              </FormField>
              <FormField id="c-filter-pos" label={t.hrMod.positionLabel}>
                <Select
                  id="c-filter-pos"
                  value={modalPosId}
                  onChange={setModalPosId}
                  isSearchable
                  isLoading={isLoadingPositions}
                  onMenuOpen={() => void ensurePositions()}
                  options={[
                    { value: '', label: 'Semua Jabatan' },
                    ...(modalDeptId
                      ? positions.filter((p) => p.isActive && p.departmentId === modalDeptId)
                      : positions.filter((p) => p.isActive)
                    ).map((p) => ({ value: p._id, label: p.name })),
                  ]}
                />
              </FormField>
            </div>
          ) : null}
          <FormField id="c-emp" label={t.hrMod.fullNameLabel} required>
            <AsyncSelect
              id="c-emp"
              value={employeeId}
              selectedOption={employees.find((e) => e.id === employeeId) ? { value: employeeId, label: `${employees.find((e) => e.id === employeeId)!.fullName} (${employees.find((e) => e.id === employeeId)!.employeeNumber})` } : null}
              reloadKey={`${modalDeptId}-${modalPosId}`}
              onChange={(val) => {
                if (!isAdmin) return;
                setEmployeeId(val);
                applyEmployeeMasterDefaults(val, employees);
              }}
              loadOptions={async ({ search: q, page: p, limit: l }) => {
                const res = await listEmployeesApi({
                  page: p,
                  limit: l,
                  search: q || undefined,
                  departmentId: modalDeptId || undefined,
                  positionId: modalPosId || undefined,
                });
                setEmployees((prev) => {
                  const map = new Map(prev.map((e) => [e.id, e]));
                  for (const item of res.items) map.set(item.id, item);
                  return Array.from(map.values());
                });
                return {
                  options: res.items.map((e) => ({
                    value: e.id,
                    label: `${e.fullName} (${e.employeeNumber})`,
                  })),
                  hasMore: res.pagination.page < res.pagination.totalPages,
                };
              }}
              placeholder="Cari pegawai..."
              disabled={!isAdmin}
              isClearable={isAdmin}
            />
          </FormField>
          <FormField id="c-type" label={t.hrMod.contractType} required>
            <Select
              id="c-type"
              value={type}
              onChange={(val) => setType(val as ContractActionType)}
              options={[
                { value: 'new_contract', label: t.hrMod.typeNewContract },
                { value: 'renewal', label: t.hrMod.typeRenewal },
                { value: 'promotion', label: t.hrMod.typePromotion },
                { value: 'mutation', label: t.hrMod.typeMutation },
              ]}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="c-start" label={t.attendance.startDate} required>
              <DatePicker id="c-start" value={startDate} onChange={setStartDate} ariaLabel={t.attendance.startDate} />
            </FormField>
            <FormField id="c-end" label={t.attendance.endDate}>
              <DatePicker id="c-end" value={endDate} onChange={setEndDate} isClearable min={startDate} ariaLabel={t.attendance.endDate} />
            </FormField>
          </div>
          <FormField id="c-notes" label={t.hrMod.descLabel}>
            <Input id="c-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </FormField>
          <FormField id="c-file" label="Lampiran Kontrak (PDF / Gambar, maks 10 MB)">
            <FileUploadField
              selectedFile={selectedFile}
              onSelectFile={setSelectedFile}
              disabled={isSaving}
              label="Pilih File Kontrak (PDF / Gambar)"
            />
          </FormField>
          {isAdmin ? (
            <Checkbox
              id="c-allow-mod"
              checked={allowEmployeeModify}
              onChange={(e) => setAllowEmployeeModify(e.target.checked)}
              label="Izinkan pegawai mengubah/menghapus"
            />
          ) : null}
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSaving}>{t.common.cancel}</Button>
            <Button type="submit" isLoading={isSaving} loadingText={t.common.saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>

      <FilePreviewModal
        isOpen={Boolean(previewFile)}
        fileUrl={previewFile?.url ?? null}
        title={previewFile?.title}
        onClose={() => setPreviewFile(null)}
      />

      <SignaturePadModal
        isOpen={Boolean(signingContract)}
        isSubmitting={isSigning}
        onClose={() => setSigningContract(null)}
        onSubmit={handleSignContract}
      />

      <Modal
        isOpen={Boolean(previewSignature)}
        title="Bukti Tanda Tangan Digital"
        size="sm"
        onClose={() => setPreviewSignature(null)}
      >
        {previewSignature ? (
          <div className="space-y-3">
            <p className="text-xs text-neutral/70">
              Ditandatangani oleh{' '}
              <span className="font-semibold text-neutral">
                {previewSignature.employee?.fullName ?? previewSignature.employeeId}
              </span>{' '}
              pada{' '}
              <span className="tabular-nums">
                {previewSignature.signedAt
                  ? new Date(previewSignature.signedAt).toLocaleString('id-ID')
                  : '—'}
              </span>
            </p>
            {previewSignature.signatureDataUrl ? (
              <div className="rounded-xl border border-border bg-white p-3">
                <img
                  src={previewSignature.signatureDataUrl}
                  alt="Tanda tangan digital pegawai"
                  className="mx-auto max-h-44 object-contain"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.common.delete}
        description={t.hrMod.contractsSubtitle}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </DashboardLayout>
  );
}
