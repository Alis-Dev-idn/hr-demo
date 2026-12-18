import { CheckCircle2, Eye, FileText, Lock, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AsyncSelect, Badge, Button, Card, Checkbox, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { AlertBanner, EmptyState, FileUploadField, FormField, PageHeader, Tabs, type TabItem } from '../../components/molecules';
import { ConfirmDialog, FilePreviewModal, Modal, OrgDateFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  activateSignatureDocumentApi,
  createDocumentApi,
  deleteDocumentApi,
  getMyEmployeeProfileApi,
  listDocumentsApi,
  listEmployeesApi,
  uploadEmployeeFileApi,
} from '../../features/employees/employees.api';
import type {
  DocumentCategory,
  EmployeeDocumentDto,
  EmployeeDto,
} from '../../features/employees/employees.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { notify, useFeedback } from '../../lib/toast';
import { useOrgDateFilters } from '../../lib/use-org-date-filters';

export function EmployeeDocumentsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [items, setItems] = useState<EmployeeDocumentDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalDeptId, setModalDeptId] = useState('');
  const [modalPosId, setModalPosId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('contract');
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [expiresAt, setExpiresAt] = useState('');
  const [allowEmployeeModify, setAllowEmployeeModify] = useState(false);
  const [myEmployee, setMyEmployee] = useState<EmployeeDto | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [previewFile, setPreviewFile] = useState<{ url: string; title: string } | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState<'all' | DocumentCategory>('all');
  const [activatingId, setActivatingId] = useState<string | null>(null);

  const isAdmin = isAdminOrSuperAdmin(user);
  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_DOKUMEN_PEGAWAI, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_DOKUMEN_PEGAWAI, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_DOKUMEN_PEGAWAI, PermissionActionCode.DELETE);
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

  useEffect(() => {
    document.title = `${t.hrMod.documentsTitle} | ${t.common.appName}`;
  }, [t.hrMod.documentsTitle, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [docs, me] = await Promise.all([
        listDocumentsApi(),
        isAdmin ? Promise.resolve(null) : getMyEmployeeProfileApi().catch(() => null),
      ]);
      setItems(docs);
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

  const openModal = async () => {
    setSelectedFile(null);
    setAllowEmployeeModify(false);
    setModalDeptId('');
    setModalPosId('');
    setIsModalOpen(true);
    if (!isAdmin) {
      if (myEmployee) {
        setEmployeeId(myEmployee.id);
      } else {
        try {
          const me = await getMyEmployeeProfileApi();
          if (me) {
            setMyEmployee(me);
            setEmployeeId(me.id);
            setEmployees((prev) => (prev.some((e) => e.id === me.id) ? prev : [me, ...prev]));
          }
        } catch {
          // non-blocking
        }
      }
      return;
    }
    if (employees.length === 0) {
      try {
        const res = await listEmployeesApi({ page: 1, limit: 10 });
        setEmployees(res.items);
        if (res.items[0]) setEmployeeId(res.items[0].id);
      } catch {
        // non-blocking
      }
    } else if (!employeeId && employees[0]) {
      setEmployeeId(employees[0].id);
    }
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!employeeId) return;
    if (!selectedFile) {
      setFeedback({ variant: 'error', message: 'Silakan pilih file dokumen terlebih dahulu (maks 10 MB, PDF/Gambar).' });
      return;
    }
    if (
      category === 'signature' &&
      !['image/png', 'image/jpeg', 'image/jpg'].includes((selectedFile.type || '').toLowerCase())
    ) {
      setFeedback({ variant: 'error', message: 'Paraf & Tanda Tangan wajib berformat PNG atau JPEG.' });
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    const toastId = notify.loading('Mengunggah file dokumen...');
    try {
      const up = await uploadEmployeeFileApi(selectedFile);
      await createDocumentApi({
        employeeId,
        category,
        title: title.trim(),
        fileId: up.fileId,
        mimeType: selectedFile.type || null,
        expiresAt: expiresAt || null,
        ...(isAdmin ? { allowEmployeeModify } : {}),
      });
      notify.update(toastId, 'success', t.hrMod.docSaved);
      setIsModalOpen(false);
      setTitle('');
      setSelectedFile(null);
      await loadData();
    } catch (error) {
      const msg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
      notify.update(toastId, 'error', msg);
      setFeedback({ variant: 'error', message: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    try {
      await deleteDocumentApi(deletingId);
      setDeletingId(null);
      setFeedback({ variant: 'success', message: t.hrMod.docDeleted });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleActivateSignature = async (id: string) => {
    setActivatingId(id);
    try {
      await activateSignatureDocumentApi(id);
      setFeedback({ variant: 'success', message: 'Paraf / Tanda Tangan aktif berhasil diperbarui.' });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setActivatingId(null);
    }
  };

  const categoryTabs: TabItem[] = useMemo(() => {
    const countOf = (cat: DocumentCategory) => items.filter((d) => d.category === cat).length;
    return [
      { id: 'all', label: 'Semua', badge: items.length },
      { id: 'contract', label: 'Kontrak', badge: countOf('contract') },
      { id: 'id_card', label: 'KTP', badge: countOf('id_card') },
      { id: 'tax_id', label: 'NPWP', badge: countOf('tax_id') },
      { id: 'certificate', label: 'Sertifikat', badge: countOf('certificate') },
      { id: 'signature', label: 'Paraf & TTD', badge: countOf('signature') },
      { id: 'other', label: 'Lainnya', badge: countOf('other') },
    ];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategoryTab !== 'all' && item.category !== activeCategoryTab) {
        return false;
      }
      if (canFilterOrg && filterDeptId && item.employee?.departmentId !== filterDeptId) {
        return false;
      }
      if (canFilterOrg && filterPosId && item.employee?.positionId !== filterPosId) {
        return false;
      }
      if (dateFrom || dateTo) {
        const docDate =
          item.createdAt != null
            ? new Date(item.createdAt).toISOString().slice(0, 10)
            : item.expiresAt ?? '';
        if (!docDate) return false;
        if (dateFrom && docDate < dateFrom) return false;
        if (dateTo && docDate > dateTo) return false;
      }
      if (q) {
        const haystack = [
          item.employee?.fullName,
          item.employee?.employeeNumber,
          item.employee?.departmentName,
          item.employee?.positionName,
          item.title,
          item.category,
          item.notes,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, activeCategoryTab, search, canFilterOrg, filterDeptId, filterPosId, dateFrom, dateTo]);

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.documentsTitle}
          subtitle={t.hrMod.documentsSubtitle}
          action={
            canCreate ? (
              <Button onClick={() => void openModal()} className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.hrMod.addDocument}</span>
              </Button>
            ) : null
          }
        />

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

        <Tabs
          items={categoryTabs}
          activeId={activeCategoryTab}
          onChange={(id) => setActiveCategoryTab(id as 'all' | DocumentCategory)}
        />

        <Card padding="none" className="overflow-hidden">
          <OrgDateFilterBar
            filters={filters}
            canFilterOrg={canFilterOrg}
            modalTitle="Filter Dokumen Pegawai"
            searchPlaceholder="Cari nama, NIP, judul dokumen..."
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
                icon={<FileText className="h-5 w-5" />}
                title={hasActiveFilter ? 'Tidak ada dokumen yang sesuai filter' : t.hrMod.docsEmpty}
                description={
                  hasActiveFilter
                    ? 'Ubah atau reset filter pencarian, departemen, jabatan, atau tanggal.'
                    : t.hrMod.documentsSubtitle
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
                    <th className="px-6 py-3.5">{t.hrMod.docCategory}</th>
                    <th className="px-6 py-3.5">{t.hrMod.docTitle}</th>
                    <th className="px-6 py-3.5">{t.hrMod.docExpires}</th>
                    <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {filteredItems.map((item) => {
                    const canModifyItem =
                      isAdmin ||
                      (Boolean(myEmployee?.id) &&
                        item.employeeId === myEmployee?.id &&
                        ((item.source ?? 'admin') === 'employee' || Boolean(item.allowEmployeeModify)));
                    const isLocked = !canModifyItem;
                    return (
                    <tr key={item.id} className="hover:bg-surface/40">
                      <td className="px-6 py-4 font-semibold text-neutral">
                        {item.employee ? `${item.employee.fullName} (${item.employee.employeeNumber})` : item.employeeId}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="neutral">
                            {item.category === 'signature' ? 'Paraf & TTD' : item.category}
                          </Badge>
                          {item.category === 'signature' && item.isActiveSignature ? (
                            <Badge variant="primary">Aktif</Badge>
                          ) : null}
                          {isLocked ? (
                            <Badge variant="secondary">
                              <Lock className="mr-1 inline h-3 w-3" aria-hidden="true" />
                              Admin
                            </Badge>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setPreviewFile({ url: item.fileUrl, title: item.title })}
                          className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.title}</span>
                        </button>
                      </td>
                      <td className="px-6 py-4 text-xs text-neutral/70 tabular-nums">{item.expiresAt || '—'}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {item.category === 'signature' && !item.isActiveSignature && !isLocked && canUpdate ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              isLoading={activatingId === item.id}
                              onClick={() => void handleActivateSignature(item.id)}
                              className="h-8 px-2.5 text-xs text-primary"
                            >
                              <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                              Jadikan Aktif
                            </Button>
                          ) : null}
                          {canDelete && !isLocked ? (
                            <Button variant="ghost" onClick={() => setDeletingId(item.id)} className="h-9 w-9 p-0 text-danger hover:bg-danger/10">
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          ) : null}
                        </div>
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

      <Modal isOpen={isModalOpen} title={t.hrMod.addDocument} size="md" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {isAdmin ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="d-filter-dept" label={t.hrMod.departmentLabel}>
                <Select
                  id="d-filter-dept"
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
              <FormField id="d-filter-pos" label={t.hrMod.positionLabel}>
                <Select
                  id="d-filter-pos"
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
          <FormField id="d-emp" label={t.hrMod.fullNameLabel} required>
            <AsyncSelect
              id="d-emp"
              value={employeeId}
              selectedOption={employees.find((e) => e.id === employeeId) ? { value: employeeId, label: `${employees.find((e) => e.id === employeeId)!.fullName} (${employees.find((e) => e.id === employeeId)!.employeeNumber})` } : null}
              reloadKey={`${modalDeptId}-${modalPosId}`}
              onChange={(val) => {
                if (!isAdmin) return;
                setEmployeeId(val);
              }}
              loadOptions={(p) =>
                loadEmployeeSelectOptions(p, {
                  departmentId: modalDeptId || undefined,
                  positionId: modalPosId || undefined,
                })
              }
              placeholder="Cari pegawai..."
              disabled={!isAdmin}
              isClearable={isAdmin}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="d-cat" label={t.hrMod.docCategory} required>
              <Select
                id="d-cat"
                value={category}
                onChange={(val) => setCategory(val as DocumentCategory)}
                options={[
                  { value: 'contract', label: 'Contract' },
                  { value: 'id_card', label: 'KTP / ID Card' },
                  { value: 'tax_id', label: 'NPWP / Tax ID' },
                  { value: 'certificate', label: 'Certificate' },
                  { value: 'signature', label: 'Paraf & Tanda Tangan (PNG/JPEG)' },
                  { value: 'other', label: 'Other' },
                ]}
              />
            </FormField>
            <FormField id="d-exp" label={t.hrMod.docExpires}>
              <DatePicker id="d-exp" value={expiresAt} onChange={setExpiresAt} isClearable ariaLabel={t.hrMod.docExpires} />
            </FormField>
          </div>
          <FormField id="d-title" label={t.hrMod.docTitle} required>
            <Input id="d-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </FormField>
          <FormField
            id="d-url"
            label={
              category === 'signature'
                ? 'File Paraf / Tanda Tangan (PNG atau JPEG, maks 10 MB)'
                : 'File Dokumen (PDF / Gambar, maks 10 MB)'
            }
            required
          >
            <FileUploadField
              selectedFile={selectedFile}
              onSelectFile={setSelectedFile}
              disabled={isSaving}
              label={
                category === 'signature'
                  ? 'Pilih Gambar PNG / JPEG'
                  : 'Pilih File Dokumen (PDF / Gambar)'
              }
            />
          </FormField>
          {isAdmin ? (
            <Checkbox
              id="d-allow-mod"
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

      <ConfirmDialog
        isOpen={Boolean(deletingId)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.common.delete}
        description={t.hrMod.documentsSubtitle}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </DashboardLayout>
  );
}
