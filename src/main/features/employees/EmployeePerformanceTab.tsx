import { Clock, UserCheck } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Badge, Card, DatePicker, RollingNumber } from '../../components/atoms';
import { AlertBanner, EmptyState } from '../../components/molecules';
import { PromotionReminderCard } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import type { PromotionItemDto } from '../promotions/promotions.api';
import type { EmployeePerformanceData } from './employees.schema';

interface PieDatum {
  name: string;
  value: number;
  color: string;
}

interface EmployeePerformanceTabProps {
  perfData: EmployeePerformanceData;
  pieData: PieDatum[];
  empPromotions: PromotionItemDto[];
  startDate: string;
  endDate: string;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
}

export function EmployeePerformanceTab({
  perfData,
  pieData,
  empPromotions,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: Readonly<EmployeePerformanceTabProps>) {
  const { t } = useI18n();

  return (
    <div className="animate-card-enter space-y-4 sm:space-y-6">
      {!perfData.hasUserAccount ? (
        <AlertBanner
          variant="info"
          message="Pegawai ini belum ditautkan ke akun user login sehingga belum memiliki catatan absensi."
        />
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-neutral/55">Present Rate</p>
          <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
            <RollingNumber value={perfData.summary.presentRate} format={(v) => `${Math.round(v)}%`} />
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusPresent}</p>
          <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
            <RollingNumber value={perfData.summary.present} />
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusLate}</p>
          <p className="mt-1 font-display text-2xl font-bold text-secondary tabular-nums">
            <RollingNumber value={perfData.summary.late} />
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusLeave}</p>
          <p className="mt-1 font-display text-2xl font-bold text-neutral tabular-nums">
            <RollingNumber value={perfData.summary.excused + perfData.summary.sick + perfData.summary.leave} />
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusAbsent}</p>
          <p className="mt-1 font-display text-2xl font-bold text-danger tabular-nums">
            <RollingNumber value={perfData.summary.absent} />
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-neutral/55">{t.hrMod.totalWorkHours}</p>
          <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
            {(perfData.summary.totalWorkMinutes / 60).toFixed(1)}j
          </p>
        </Card>

        {empPromotions.length > 0 ? (
          <PromotionReminderCard
            title="Jadwal Kenaikan Jabatan"
            items={empPromotions}
            actionLink="/employees/promotions"
            actionLabel="Kelola Kenaikan Jabatan"
            showEmployeeName={false}
          />
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-neutral">Distribusi Kehadiran</h3>
          </div>
          {pieData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-neutral/55">
              Belum ada data absensi pada periode ini.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card padding="none" className="overflow-hidden lg:col-span-2">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-neutral">Riwayat Absensi Pegawai</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DatePicker value={startDate} onChange={onStartDateChange} isClearable placeholder="Dari" className="w-40" ariaLabel="Start date" />
              <DatePicker value={endDate} onChange={onEndDateChange} isClearable placeholder="Sampai" className="w-40" ariaLabel="End date" />
            </div>
          </div>

          {perfData.logs.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={<Clock className="h-5 w-5" />} title="Belum ada log absensi" description="Riwayat absensi pegawai akan tampil di sini." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Mode</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Telat</th>
                    <th className="px-4 py-3 text-right">Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {perfData.logs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3 font-medium tabular-nums">{log.date}</td>
                      <td className="px-4 py-3 uppercase text-xs text-neutral/70">{log.workMode ?? 'wfo'}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={log.status === 'present' ? 'tertiary' : log.status === 'late' || log.status === 'absent' ? 'secondary' : 'neutral'}
                          className={log.status === 'absent' ? '!bg-danger/10 !text-danger !border-danger/25' : undefined}
                        >
                          {log.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs">{log.lateMinutes}m</td>
                      <td className="px-4 py-3 text-right tabular-nums text-xs font-semibold text-primary">
                        {(log.workDurationMinutes / 60).toFixed(1)}j
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {empPromotions.length > 0 ? (
          <PromotionReminderCard
            title="Jadwal Kenaikan Jabatan"
            items={empPromotions}
            actionLink="/employees/promotions"
            actionLabel="Kelola Kenaikan Jabatan"
            showEmployeeName={false}
          />
        ) : null}
      </div>
    </div>
  );
}
