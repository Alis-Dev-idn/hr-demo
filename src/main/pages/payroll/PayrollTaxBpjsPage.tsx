import { formatRp } from '../../utils';
import { ArrowLeft, Calculator, Save, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Checkbox, CurrencyInput, Input, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, CardToolbar, FormField, PageHeader, Tabs } from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  getTaxBpjsSettingsApi,
  simulateTaxBpjsApi,
  upsertTaxBpjsSettingsApi,
} from '../../features/payroll/payroll.api';
import type {
  BpjsConfigDto,
  BpjsScheme,
  Pph21ConfigDto,
  PtkpStatus,
  TaxBpjsSimulationDto,
  TaxScheme,
} from '../../features/payroll/payroll.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';

const PTKP_KEYS: PtkpStatus[] = ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'];
export function PayrollTaxBpjsPage({ embedded = false }: { embedded?: boolean }) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_PAJAK_BPJS, PermissionActionCode.UPDATE);

  const [activeTab, setActiveTab] = useState<'bpjs' | 'pph21'>('bpjs');
  const [bpjs, setBpjs] = useState<BpjsConfigDto | null>(null);
  const [pph21, setPph21] = useState<Pph21ConfigDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfirmSaveOpen, setIsConfirmSaveOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Simulasi Cepat (dipisah antara BPJS & Pajak)
  const [simMode, setSimMode] = useState<'bpjs' | 'pph21'>('bpjs');
  const [simGross, setSimGross] = useState('10000000');
  const [simPtkp, setSimPtkp] = useState<PtkpStatus>('TK/0');
  const [simBpjsScheme, setSimBpjsScheme] = useState<BpjsScheme>('gross');
  const [simTaxScheme, setSimTaxScheme] = useState<TaxScheme>('gross');
  const [simGrossUpPct, setSimGrossUpPct] = useState('50');
  const [simKes, setSimKes] = useState(true);
  const [simTk, setSimTk] = useState(true);
  const [simResult, setSimResult] = useState<TaxBpjsSimulationDto | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (!embedded) {
      document.title = `${t.nav.payrollTaxBpjs} | ${t.common.appName}`;
    }
  }, [embedded, t.nav.payrollTaxBpjs, t.common.appName]);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await getTaxBpjsSettingsApi();
      setBpjs(data.bpjs);
      setPph21(data.pph21);
      setSimBpjsScheme(data.bpjs.bpjsScheme ?? 'gross');
      setSimTaxScheme(data.pph21.taxScheme ?? 'gross');
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    if (!bpjs || !pph21) return;
    setIsSaving(true);
    try {
      const saved = await upsertTaxBpjsSettingsApi({ bpjs, pph21 });
      setBpjs(saved.bpjs);
      setPph21(saved.pph21);
      setIsConfirmSaveOpen(false);
      notify.success('Pengaturan Pajak PPh 21 & BPJS berhasil disimpan');
    } catch (err) {
      setIsConfirmSaveOpen(false);
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSimulate = async () => {
    if (!bpjs || !pph21) return;
    setIsSimulating(true);
    try {
      const res = await simulateTaxBpjsApi({
        grossMonthly: Math.max(0, Number(simGross) || 0),
        ptkpStatus: simPtkp,
        participateBpjsKes: simMode === 'bpjs' ? simKes : false,
        participateBpjsTk: simMode === 'bpjs' ? simTk : false,
        bpjsScheme: simBpjsScheme,
        taxScheme: simTaxScheme,
        taxGrossUpPct: Math.max(0, Math.min(100, Number(simGrossUpPct) || 0)),
        bpjs,
        pph21,
      });
      setSimResult(res);
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSimulating(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const content = (
      <div className="w-full space-y-6">
        {!embedded ? (
          <PageHeader
            title={t.nav.payrollTaxBpjs}
            subtitle="Konfigurasi tarif BPJS Kesehatan/Ketenagakerjaan dan aturan PPh 21 (TER 2024+ / Progresif Pasal 17)."
            action={
              canUpdate ? (
                <ActionMenu
                  alwaysMenu
                  size="md"
                  triggerVariant="ghost"
                  items={[
                    {
                      key: 'save',
                      label: isSaving ? 'Menyimpan...' : 'Simpan Pengaturan',
                      icon: <Save className="h-4 w-4" aria-hidden="true" />,
                      isLoading: isSaving,
                      disabled: isSaving || isLoading,
                      onClick: () => setIsConfirmSaveOpen(true),
                    },
                  ]}
                />
              ) : undefined
            }
          />
        ) : null}

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        {!embedded ? (
          <Tabs
            items={[
              { id: 'bpjs', label: 'Tarif BPJS' },
              { id: 'pph21', label: 'PPh 21 & PTKP' },
            ]}
              activeId={activeTab}
              onChange={(id) => {
                const next = id as 'bpjs' | 'pph21';
                setActiveTab(next);
                setSimMode(next);
                setSimResult(null);
              }}
          />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <CardToolbar
              left={
                <Tabs
                  variant="segmented"
                  mobilePlacement="inline"
                  items={[
                    { id: 'bpjs', label: 'Tarif BPJS' },
                    { id: 'pph21', label: 'PPh 21 & PTKP' },
                  ]}
                  activeId={activeTab}
                  onChange={(id) => {
                    const next = id as 'bpjs' | 'pph21';
                    setActiveTab(next);
                    setSimMode(next);
                    setSimResult(null);
                  }}
                />
              }
              right={
                canUpdate ? (
                  <Button
                    variant="primary"
                    disabled={isSaving || isLoading}
                    onClick={() => setIsConfirmSaveOpen(true)}
                  >
                    <Save className="mr-1.5 h-4 w-4" />
                    {isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                  </Button>
                ) : undefined
              }
            />
          </Card>
        )}

        {isLoading || !bpjs || !pph21 ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Skeleton className="h-80 lg:col-span-2" />
            <Skeleton className="h-80" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="p-5 sm:p-6 lg:col-span-2">
              {activeTab === 'bpjs' ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      <h2 className="font-display text-base font-bold text-neutral">
                        Tarif Iuran BPJS Kesehatan & Ketenagakerjaan
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="bpjs-scheme" label="Skema BPJS Default">
                      <Select
                        id="bpjs-scheme"
                        value={bpjs.bpjsScheme ?? 'gross'}
                        disabled={!canUpdate}
                        onChange={(v) => setBpjs({ ...bpjs, bpjsScheme: v as BpjsScheme })}
                        options={BPJS_SCHEME_OPTIONS}
                      />
                    </FormField>
                  </div>

                  {(() => {
                    const renderPctField = (
                      id: string,
                      label: string,
                      key:
                        | 'kesEmployeePct'
                        | 'kesCompanyPct'
                        | 'jhtEmployeePct'
                        | 'jhtCompanyPct'
                        | 'jpEmployeePct'
                        | 'jpCompanyPct'
                        | 'jkkCompanyPct'
                        | 'jkmCompanyPct',
                    ) => (
                      <FormField key={id} id={id} label={label}>
                        <Input
                          id={id}
                          type="number"
                          step="0.01"
                          min={0}
                          disabled={!canUpdate}
                          value={String(bpjs[key])}
                          onChange={(e) => setBpjs({ ...bpjs, [key]: Number(e.target.value) || 0 })}
                        />
                      </FormField>
                    );
                    return (
                      <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {renderPctField('bpjs-kes-emp', 'BPJS Kes. Karyawan (%)', 'kesEmployeePct')}
                          {renderPctField('bpjs-kes-cmp', 'BPJS Kes. Perusahaan (%)', 'kesCompanyPct')}
                          <FormField id="bpjs-kes-cap" label="Batas Upah BPJS Kes. (Rp)">
                            <CurrencyInput
                              id="bpjs-kes-cap"
                              mode="currency"
                              disabled={!canUpdate}
                              value={bpjs.kesSalaryCap}
                              onChange={(v) => setBpjs({ ...bpjs, kesSalaryCap: Number(v) || 0 })}
                            />
                          </FormField>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {renderPctField('bpjs-jht-emp', 'JHT Karyawan (%)', 'jhtEmployeePct')}
                          {renderPctField('bpjs-jht-cmp', 'JHT Perusahaan (%)', 'jhtCompanyPct')}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {renderPctField('bpjs-jp-emp', 'JP Karyawan (%)', 'jpEmployeePct')}
                          {renderPctField('bpjs-jp-cmp', 'JP Perusahaan (%)', 'jpCompanyPct')}
                          <FormField id="bpjs-jp-cap" label="Batas Upah JP (Rp)">
                            <CurrencyInput
                              id="bpjs-jp-cap"
                              mode="currency"
                              disabled={!canUpdate}
                              value={bpjs.jpSalaryCap}
                              onChange={(v) => setBpjs({ ...bpjs, jpSalaryCap: Number(v) || 0 })}
                            />
                          </FormField>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {renderPctField('bpjs-jkk', 'JKK Perusahaan (%)', 'jkkCompanyPct')}
                          {renderPctField('bpjs-jkm', 'JKM Perusahaan (%)', 'jkmCompanyPct')}
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="pph-method" label="Metode Perhitungan PPh 21">
                      <Select
                        id="pph-method"
                        value={pph21.method}
                        disabled={!canUpdate}
                        onChange={(v) => setPph21({ ...pph21, method: v as 'ter' | 'progressive' })}
                        options={[
                          { value: 'ter', label: 'TER Bulanan (PP 58/2023)' },
                          { value: 'progressive', label: 'Progresif Pasal 17' },
                        ]}
                      />
                    </FormField>
                    <FormField id="pph-scheme" label="Skema Pajak Default">
                      <Select
                        id="pph-scheme"
                        value={pph21.taxScheme ?? 'gross'}
                        disabled={!canUpdate}
                        onChange={(v) => setPph21({ ...pph21, taxScheme: v as TaxScheme })}
                        options={TAX_SCHEME_OPTIONS}
                      />
                    </FormField>
                    <FormField id="pph-bj-pct" label="Biaya Jabatan (%)">
                      <Input
                        id="pph-bj-pct"
                        type="number"
                        step="0.1"
                        min={0}
                        disabled={!canUpdate}
                        value={String(pph21.biayaJabatanPct)}
                        onChange={(e) =>
                          setPph21({ ...pph21, biayaJabatanPct: Number(e.target.value) || 0 })
                        }
                      />
                    </FormField>
                    <FormField id="pph-bj-max" label="Maks. Biaya Jabatan / Bln (Rp)">
                      <CurrencyInput
                        id="pph-bj-max"
                        mode="currency"
                        disabled={!canUpdate}
                        value={pph21.biayaJabatanMaxMonthly}
                        onChange={(v) =>
                          setPph21({
                            ...pph21,
                            biayaJabatanMaxMonthly: Number(v) || 0,
                          })
                        }
                      />
                    </FormField>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral/70">
                      Tabel Nilai PTKP Tahunan (Rp)
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {PTKP_KEYS.map((key) => (
                        <FormField key={key} id={`ptkp-${key}`} label={key}>
                          <CurrencyInput
                            id={`ptkp-${key}`}
                            mode="currency"
                            disabled={!canUpdate}
                            value={pph21.ptkpValues[key] ?? 0}
                            onChange={(v) =>
                              setPph21({
                                ...pph21,
                                ptkpValues: {
                                  ...pph21.ptkpValues,
                                  [key]: Number(v) || 0,
                                },
                              })
                            }
                          />
                        </FormField>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Panel Simulasi Cepat */}
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-base font-bold text-neutral">Simulasi Cepat</h2>
                </div>
                <Badge variant="neutral">
                  {simMode === 'bpjs' ? 'BPJS' : 'Pajak (PPh 21)'}
                </Badge>
              </div>

              {!simResult ? (
                <div className="space-y-4">
                  <Tabs
                    variant="segmented"
                    mobilePlacement="inline"
                    activeId={simMode}
                    onChange={(id) => {
                      setSimMode(id as 'bpjs' | 'pph21');
                      setSimResult(null);
                    }}
                    className="w-full sm:w-full"
                    items={[
                      { id: 'bpjs', label: 'Simulasi BPJS' },
                      { id: 'pph21', label: 'Simulasi Pajak' },
                    ]}
                  />

                  <FormField id="sim-gross" label="Gaji Bruto Bulanan (Rp)">
                    <CurrencyInput
                      id="sim-gross"
                      mode="currency"
                      value={simGross}
                      onChange={setSimGross}
                    />
                  </FormField>

                  {simMode === 'bpjs' ? (
                    <>
                      <FormField id="sim-bpjs-scheme" label="Skema BPJS">
                        <Select
                          id="sim-bpjs-scheme"
                          value={simBpjsScheme}
                          onChange={(v) => setSimBpjsScheme(v as BpjsScheme)}
                          options={BPJS_SCHEME_OPTIONS}
                        />
                      </FormField>
                      <div className="flex flex-col gap-2 pt-1">
                        <Checkbox
                          id="sim-kes"
                          checked={simKes}
                          onChange={(e) => setSimKes(e.target.checked)}
                          label="Ikut BPJS Kesehatan"
                        />
                        <Checkbox
                          id="sim-tk"
                          checked={simTk}
                          onChange={(e) => setSimTk(e.target.checked)}
                          label="Ikut BPJS Ketenagakerjaan"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <FormField id="sim-ptkp" label="Status PTKP">
                        <Select
                          id="sim-ptkp"
                          value={simPtkp}
                          onChange={(v) => setSimPtkp(v as PtkpStatus)}
                          options={PTKP_OPTIONS_SHORT}
                        />
                      </FormField>
                      <FormField id="sim-tax-scheme" label="Skema Pajak (PPh 21)">
                        <Select
                          id="sim-tax-scheme"
                          value={simTaxScheme}
                          onChange={(v) => setSimTaxScheme(v as TaxScheme)}
                          options={TAX_SCHEME_OPTIONS}
                        />
                      </FormField>
                      {simTaxScheme === 'mixed' ? (
                        <FormField id="sim-grossup-pct" label="Subsidi Gross Up (%)">
                          <Input
                            id="sim-grossup-pct"
                            type="number"
                            min={0}
                            max={100}
                            step="1"
                            value={simGrossUpPct}
                            onChange={(e) => setSimGrossUpPct(e.target.value)}
                          />
                        </FormField>
                      ) : null}
                    </>
                  )}

                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={isSimulating}
                    onClick={() => void handleSimulate()}
                  >
                    {isSimulating
                      ? 'Menghitung...'
                      : simMode === 'bpjs'
                        ? 'Hitung Simulasi BPJS'
                        : 'Hitung Simulasi Pajak'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2.5 rounded-xl border border-border bg-surface/60 p-4 text-sm">
                    <div className="flex justify-between text-xs text-neutral/65">
                      <span>Gaji Bruto</span>
                      <span className="font-semibold tabular-nums">
                        {formatRp(Math.max(0, Number(simGross) || 0))}
                      </span>
                    </div>

                    {simMode === 'bpjs' ? (
                      <>
                        {(simResult.bpjs.employeeAllowance ?? 0) > 0 ? (
                          <div className="flex justify-between">
                            <span className="text-neutral/70">Tunjangan BPJS (Gross Up)</span>
                            <span className="font-semibold tabular-nums text-primary">
                              +{formatRp(simResult.bpjs.employeeAllowance ?? 0)}
                            </span>
                          </div>
                        ) : null}
                        <div className="flex justify-between">
                          <span className="text-neutral/70">BPJS Kesehatan (Karyawan)</span>
                          <span className="font-semibold tabular-nums text-danger">
                            {simResult.bpjs.bpjsScheme === 'net'
                              ? 'Rp 0 (Nett)'
                              : `-${formatRp(simResult.bpjs.kesEmployee)}`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral/70">BPJS Ketenagakerjaan (JHT + JP)</span>
                          <span className="font-semibold tabular-nums text-danger">
                            {simResult.bpjs.bpjsScheme === 'net'
                              ? 'Rp 0 (Nett)'
                              : `-${formatRp(simResult.bpjs.jhtEmployee + simResult.bpjs.jpEmployee)}`}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-border pt-2">
                          <span className="font-semibold text-neutral">Total Potongan Karyawan</span>
                          <span className="font-bold tabular-nums text-danger">
                            {simResult.bpjs.bpjsScheme === 'net'
                              ? 'Rp 0 (Nett)'
                              : `-${formatRp(simResult.bpjs.kesEmployee + simResult.bpjs.jhtEmployee + simResult.bpjs.jpEmployee)}`}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs text-neutral/60">
                          <span>Tanggungan Perusahaan (BPJS)</span>
                          <span className="tabular-nums">
                            {formatRp(simResult.bpjs.totalCompanyCost ?? simResult.bpjs.totalCompany)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        {(simResult.pph21.taxAllowance ?? 0) > 0 ? (
                          <div className="flex justify-between">
                            <span className="text-neutral/70">Tunjangan Pajak</span>
                            <span className="font-semibold tabular-nums text-primary">
                              +{formatRp(simResult.pph21.taxAllowance ?? 0)}
                            </span>
                          </div>
                        ) : null}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-neutral/70">
                            PPh 21{' '}
                            <Badge variant="tertiary">
                              {simResult.pph21.method === 'ter'
                                ? `TER ${simResult.pph21.terCategory} (${simResult.pph21.effectiveRatePct}%)`
                                : 'Pasal 17'}
                            </Badge>
                          </span>
                          <span className="font-semibold tabular-nums text-danger">
                            {(simResult.pph21.taxEmployeeDeducted ?? simResult.pph21.taxMonthly) > 0
                              ? `-${formatRp(simResult.pph21.taxEmployeeDeducted ?? simResult.pph21.taxMonthly)}`
                              : 'Rp 0 (Nett)'}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-border pt-2">
                          <span className="font-semibold text-neutral">Gaji Bersih (Setelah PPh 21)</span>
                          <span className="font-bold tabular-nums text-primary">
                            {formatRp(simResult.netTakeHomePay)}
                          </span>
                        </div>
                        {(simResult.pph21.taxCompanyBorne ?? 0) > 0 ? (
                          <div className="flex justify-between text-xs text-neutral/60">
                            <span>PPh 21 Ditanggung Perusahaan (Nett)</span>
                            <span className="tabular-nums">
                              {formatRp(simResult.pph21.taxCompanyBorne ?? 0)}
                            </span>
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full border border-border"
                    onClick={() => setSimResult(null)}
                  >
                    <ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Kembali
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}

        <ConfirmDialog
          isOpen={isConfirmSaveOpen}
          title="Konfirmasi Simpan Pengaturan"
          description="Simpan perubahan konfigurasi tarif BPJS dan aturan Pajak PPh 21?"
          confirmLabel="Ya, Simpan"
          cancelLabel={t.common.cancel}
          isLoading={isSaving}
          onConfirm={() => void handleSave()}
          onCancel={() => setIsConfirmSaveOpen(false)}
        />
      </div>
  );

  if (embedded) return content;

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      {content}
    </DashboardLayout>
  );
}

const PTKP_OPTIONS_SHORT = PTKP_KEYS.map((k) => ({ value: k, label: k }));

const TAX_SCHEME_OPTIONS = [
  { value: 'gross', label: 'Gross (Ditanggung Karyawan)' },
  { value: 'net', label: 'Nett (Ditanggung Perusahaan)' },
  { value: 'gross_up', label: 'Gross Up (Tunjangan Pajak 100%)' },
  { value: 'mixed', label: 'Kombinasi (Subsidi Parsial)' },
];

const BPJS_SCHEME_OPTIONS = [
  { value: 'gross', label: 'Gross (Dipotong dari Gaji Karyawan)' },
  { value: 'net', label: 'Nett (Ditanggung Perusahaan)' },
  { value: 'gross_up', label: 'Gross Up (Tunjangan BPJS 100%)' },
];
