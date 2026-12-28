import { ArrowLeft, Briefcase, MapPin, Pencil, Save, UserCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, FormField, FormSection, PageHeader, RegionAddressFields } from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  getMyEmployeeProfileApi,
  updateMyEmployeeProfileApi,
} from '../../features/employees/employees.api';
import { formatWorkTenure, type EmployeeDto } from '../../features/employees/employees.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';

export function MyEmployeeProfilePage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_ESS_PROFIL, PermissionActionCode.UPDATE);

  const [employee, setEmployee] = useState<EmployeeDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmSaveOpen, setIsConfirmSaveOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isFormEditable = canUpdate && isEditing;

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nikKtp, setNikKtp] = useState('');
  const [gender, setGender] = useState<'' | 'male' | 'female'>('');
  const [birthPlace, setBirthPlace] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [educationMajor, setEducationMajor] = useState('');
  const [motherName, setMotherName] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [street, setStreet] = useState('');
  const [rt, setRt] = useState('');
  const [rw, setRw] = useState('');
  const [provinceCode, setProvinceCode] = useState('');
  const [provinceName, setProvinceName] = useState('');
  const [regencyCode, setRegencyCode] = useState('');
  const [regencyName, setRegencyName] = useState('');
  const [districtCode, setDistrictCode] = useState('');
  const [villageCode, setVillageCode] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [maritalTaxStatus, setMaritalTaxStatus] = useState('');

  const hydrateForm = (emp: EmployeeDto) => {
    setEmail(emp.email ?? '');
    setPhone(emp.phone ?? '');
    setNikKtp(emp.nikKtp ?? '');
    setGender(emp.gender ?? '');
    setBirthPlace(emp.birthPlace ?? '');
    setBirthDate(emp.birthDate ?? '');
    setEducationLevel(emp.educationLevel ?? '');
    setEducationMajor(emp.educationMajor ?? '');
    setMotherName(emp.motherName ?? '');
    setBloodType(emp.bloodType ?? '');
    setStreet(emp.addressDetail?.street ?? '');
    setRt(emp.addressDetail?.rt ?? '');
    setRw(emp.addressDetail?.rw ?? '');
    setProvinceCode(emp.addressDetail?.provinceCode ?? '');
    setProvinceName(emp.addressDetail?.provinceName ?? '');
    setRegencyCode(emp.addressDetail?.regencyCode ?? '');
    setRegencyName(emp.addressDetail?.regencyName ?? '');
    setDistrictCode(emp.addressDetail?.districtCode ?? '');
    setVillageCode(emp.addressDetail?.villageCode ?? '');
    setVillage(emp.addressDetail?.village ?? '');
    setDistrict(emp.addressDetail?.district ?? '');
    setPostalCode(emp.addressDetail?.postalCode ?? '');
    setBankAccountNumber(emp.bankAccountNumber ?? '');
    setMaritalTaxStatus(emp.maritalTaxStatus ?? '');
  };

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await getMyEmployeeProfileApi();
      setEmployee(data);
      if (data) hydrateForm(data);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    document.title = `Informasi Detail Saya | ${t.common.appName}`;
    void loadProfile();
  }, [loadProfile, t.common.appName]);

  const handleConfirmSave = async () => {
    if (!canUpdate || !employee) return;
    setIsSaving(true);
    try {
      const updated = await updateMyEmployeeProfileApi({
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        nikKtp: nikKtp.trim() || undefined,
        gender: gender || null,
        birthPlace: birthPlace.trim() || undefined,
        birthDate: birthDate || null,
        educationLevel: educationLevel.trim() || undefined,
        educationMajor: educationMajor.trim() || undefined,
        motherName: motherName.trim() || undefined,
        bloodType: bloodType.trim() || undefined,
        addressDetail: {
          street: street.trim() || undefined,
          rt: rt.trim() || undefined,
          rw: rw.trim() || undefined,
          provinceCode: provinceCode.trim() || undefined,
          provinceName: provinceName.trim() || undefined,
          regencyCode: regencyCode.trim() || undefined,
          regencyName: regencyName.trim() || undefined,
          districtCode: districtCode.trim() || undefined,
          villageCode: villageCode.trim() || undefined,
          village: village.trim() || undefined,
          district: district.trim() || undefined,
          postalCode: postalCode.trim() || undefined,
        },
        bankAccountNumber: bankAccountNumber.trim() || undefined,
        maritalTaxStatus: maritalTaxStatus.trim() || undefined,
      });
      setEmployee(updated);
      hydrateForm(updated);
      setIsEditing(false);
      setIsConfirmSaveOpen(false);
      notify.success('Informasi detail pribadi berhasil diperbarui.');
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title="Informasi Detail Saya"
          subtitle="Kelola data pribadi, kontak, alamat, dan rekening Anda sendiri sesuai hak akses dari Admin."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" onClick={() => navigate('/profile')}>
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Kembali
              </Button>
              {employee && canUpdate ? (
                isEditing ? (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        hydrateForm(employee);
                        setIsEditing(false);
                      }}
                    >
                      {t.common.cancel}
                    </Button>
                    <Button
                      variant="primary"
                      disabled={isSaving}
                      onClick={() => setIsConfirmSaveOpen(true)}
                    >
                      <Save className="mr-1.5 h-4 w-4" />
                      Simpan Perubahan
                    </Button>
                  </>
                ) : (
                  <ActionMenu
                    alwaysMenu
                    size="md"
                    triggerVariant="ghost"
                    items={[
                      {
                        key: 'edit',
                        label: 'Edit',
                        icon: <Pencil className="h-4 w-4" aria-hidden="true" />,
                        onClick: () => setIsEditing(true),
                      },
                    ]}
                  />
                )
              ) : null}
            </div>
          }
        />

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        {isLoading ? (
          <Card className="space-y-4 p-6">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-48 w-full" />
          </Card>
        ) : !employee ? (
          <Card className="p-8">
            <EmptyState
              icon={<Briefcase className="h-7 w-7" />}
              title="Akun Belum Terhubung ke Data Pegawai"
              description="Hubungi Admin HR untuk menautkan akun login Anda dengan profil data pegawai."
            />
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-base font-bold text-neutral">Ringkasan Kepegawaian</h2>
                </div>
                <Badge variant={employee.employmentStatus === 'inactive' ? 'neutral' : 'tertiary'}>
                  {employee.employmentStatus}
                </Badge>
              </div>
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-xs text-neutral/60">NIP / Nama Lengkap</p>
                  <p className="font-semibold text-neutral">{employee.fullName}</p>
                  <p className="font-mono text-xs text-neutral/70">{employee.employeeNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral/60">Departemen & Jabatan</p>
                  <p className="font-semibold text-neutral">{employee.department?.name ?? '—'}</p>
                  <p className="text-xs text-neutral/70">
                    {employee.position?.name ?? '—'}
                    {(employee.grade?.name || employee.rankGrade)
                      ? ` · Golongan ${employee.grade?.name ?? employee.rankGrade}`
                      : ''}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral/60">Tanggal Bergabung</p>
                  <p className="font-semibold tabular-nums text-neutral">{employee.joinDate}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral/60">Lama Masa Kerja</p>
                  <p className="font-semibold tabular-nums text-primary">
                    {formatWorkTenure(employee.workTenureMonths, employee.joinDate)}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <h2 className="font-display text-base font-bold text-neutral">Data Pribadi & Kontak</h2>
                {!canUpdate ? (
                  <Badge variant="neutral">Mode Baca Saja (Diatur Admin)</Badge>
                ) : !isEditing ? (
                  <Badge variant="neutral">Klik Edit untuk Mengubah</Badge>
                ) : (
                  <Badge variant="primary">Mode Edit Aktif</Badge>
                )}
              </div>

              {(() => {
                const renderProfileInput = (
                  id: string,
                  label: string,
                  value: string,
                  setter: (v: string) => void,
                  opts?: { type?: string; placeholder?: string },
                ) => (
                  <FormField key={id} id={id} label={label}>
                    <Input
                      id={id}
                      type={opts?.type}
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      disabled={!isFormEditable}
                      placeholder={opts?.placeholder}
                    />
                  </FormField>
                );
                return (
                  <div className="space-y-4">
                    <FormSection title="Kontak, Identitas & Rekening" icon={<UserCheck className="h-4 w-4" />} defaultOpen>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {renderProfileInput('my-emp-email', 'Email', email, setEmail, { type: 'email' })}
                        {renderProfileInput('my-emp-phone', 'No. HP / Telepon', phone, setPhone)}
                        {renderProfileInput('my-emp-nik', 'NIK KTP', nikKtp, setNikKtp)}
                        <FormField id="my-emp-gender" label="Jenis Kelamin">
                          <Select
                            id="my-emp-gender"
                            value={gender}
                            onChange={(v) => setGender(v as '' | 'male' | 'female')}
                            disabled={!isFormEditable}
                            options={[
                              { value: '', label: '— Pilih —' },
                              { value: 'male', label: 'Laki-laki' },
                              { value: 'female', label: 'Perempuan' },
                            ]}
                          />
                        </FormField>
                        {renderProfileInput('my-emp-bplace', 'Tempat Lahir', birthPlace, setBirthPlace)}
                        <FormField id="my-emp-bdate" label="Tanggal Lahir">
                          <DatePicker
                            id="my-emp-bdate"
                            value={birthDate}
                            onChange={setBirthDate}
                            disabled={!isFormEditable}
                            ariaLabel="Tanggal Lahir"
                          />
                        </FormField>
                        {renderProfileInput('my-emp-edu', 'Pendidikan Terakhir', educationLevel, setEducationLevel)}
                        {renderProfileInput('my-emp-major', 'Jurusan', educationMajor, setEducationMajor)}
                        {renderProfileInput('my-emp-mother', 'Nama Ibu Kandung', motherName, setMotherName)}
                        {renderProfileInput('my-emp-blood', 'Golongan Darah', bloodType, setBloodType)}
                        {renderProfileInput('my-emp-rek', 'No. Rekening', bankAccountNumber, setBankAccountNumber)}
                        {renderProfileInput('my-emp-ptkp', 'Status Pajak / PTKP', maritalTaxStatus, setMaritalTaxStatus, {
                          placeholder: 'mis. TK/0, K/1',
                        })}
                      </div>
                    </FormSection>

                    <FormSection title="Alamat Domisili / KTP" icon={<MapPin className="h-4 w-4" />} defaultOpen>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="sm:col-span-2 lg:col-span-3">
                          {renderProfileInput('my-emp-street', 'Jalan / Alamat', street, setStreet)}
                        </div>
                        {renderProfileInput('my-emp-rt', 'RT', rt, setRt)}
                        {renderProfileInput('my-emp-rw', 'RW', rw, setRw)}
                        <RegionAddressFields
                          idPrefix="my-emp"
                          disabled={!isEditing || !canUpdate}
                          value={{
                            provinceCode,
                            provinceName,
                            regencyCode,
                            regencyName,
                            districtCode,
                            district,
                            villageCode,
                            village,
                            postalCode,
                          }}
                          onChange={(reg) => {
                            setProvinceCode(reg.provinceCode);
                            setProvinceName(reg.provinceName);
                            setRegencyCode(reg.regencyCode);
                            setRegencyName(reg.regencyName);
                            setDistrictCode(reg.districtCode);
                            setDistrict(reg.district);
                            setVillageCode(reg.villageCode);
                            setVillage(reg.village);
                            setPostalCode(reg.postalCode);
                          }}
                        />
                      </div>
                    </FormSection>
                  </div>
                );
              })()}

            </Card>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={isConfirmSaveOpen}
        onCancel={() => setIsConfirmSaveOpen(false)}
        onConfirm={() => void handleConfirmSave()}
        title="Konfirmasi Simpan Perubahan"
        description="Simpan perubahan pada informasi detail pribadi Anda?"
        confirmLabel="Ya, Simpan"
        isLoading={isSaving}
      />
    </DashboardLayout>
  );
}
