import { AlertTriangle, Award } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { DepartmentStatDto } from '../../features/reports/reports.api';
import { Badge, Card, Skeleton } from '../atoms';

interface DepartmentPerformanceChartsProps {
  topDiligent: DepartmentStatDto[];
  leastDiligent: DepartmentStatDto[];
  isLoading?: boolean;
}

const DILIGENT_COLORS = ['#155e3b', '#10b981', '#059669', '#0d9488', '#047857'];
const ATTENTION_COLORS = ['#dc2626', '#ea580c', '#d97706', '#f59e0b', '#b91c1c'];

interface ChartSliceItem {
  name: string;
  code: string;
  value: number;
  presentRate: number;
  attentionRate: number;
  totalLogs: number;
  present: number;
  late: number;
  absent: number;
  leaveTotal: number;
  lateOrAbsent: number;
}

function DeptTooltip({
  active,
  payload,
  isAttention,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartSliceItem }>;
  isAttention?: boolean;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0]?.payload;
  if (!p) return null;

  return (
    <div className="relative z-40 min-w-[245px] rounded-2xl border border-border bg-white p-3.5 text-xs shadow-xl">
      <div className="mb-2 flex items-center justify-between gap-3 border-b border-border/70 pb-1.5">
        <span className="font-display font-bold text-neutral">{p.name}</span>
      </div>

      {isAttention ? (
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between gap-4 font-semibold text-danger">
            <span>Total Kendala</span>
            <span className="whitespace-nowrap tabular-nums">
              {p.lateOrAbsent} dari {p.totalLogs} log ({p.attentionRate}%)
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-neutral/80">
            <span>Terlambat</span>
            <span className="whitespace-nowrap font-semibold tabular-nums">{p.late} log</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-neutral/80">
            <span>Alpha</span>
            <span className="whitespace-nowrap font-semibold tabular-nums">{p.absent} log</span>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-1.5 text-primary">
            <span>Hadir Tepat Waktu</span>
            <span className="whitespace-nowrap font-semibold tabular-nums">
              {p.present} ({p.presentRate}%)
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between gap-4 font-semibold text-primary">
            <span>Hadir Tepat Waktu</span>
            <span className="whitespace-nowrap tabular-nums">
              {p.present} dari {p.totalLogs} log ({p.presentRate}%)
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-neutral/80">
            <span>Terlambat</span>
            <span className="whitespace-nowrap font-semibold tabular-nums">{p.late} log</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-neutral/80">
            <span>Izin / Sakit / Cuti</span>
            <span className="whitespace-nowrap font-semibold tabular-nums">{p.leaveTotal} log</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-neutral/80">
            <span>Alpha</span>
            <span className="whitespace-nowrap font-semibold tabular-nums">{p.absent} log</span>
          </div>
        </div>
      )}
    </div>
  );
}

function DeptPieCard({
  title,
  subtitle,
  icon,
  items,
  colors,
  isAttention,
  isLoading,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: DepartmentStatDto[];
  colors: string[];
  isAttention?: boolean;
  isLoading?: boolean;
}) {
  const chartData: ChartSliceItem[] = items.map((d) => {
    const lateOrAbsent = d.late + d.absent;
    const leaveTotal = d.excused + d.sick + d.leave;
    const attentionRate =
      d.totalLogs > 0 ? Math.round((lateOrAbsent / d.totalLogs) * 1000) / 10 : 0;
    return {
      name: d.departmentName,
      code: d.departmentCode,
      value: isAttention ? Math.max(lateOrAbsent, 1) : Math.max(d.present, 1),
      presentRate: d.presentRate,
      attentionRate,
      totalLogs: d.totalLogs,
      present: d.present,
      late: d.late,
      absent: d.absent,
      leaveTotal,
      lateOrAbsent,
    };
  });

  const centerTotal = chartData.reduce(
    (sum, d) => sum + (isAttention ? d.lateOrAbsent : d.present),
    0
  );

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isAttention ? 'bg-secondary/15 text-secondary' : 'bg-primary/10 text-primary'
            }`}
          >
            {icon}
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-neutral">{title}</h3>
            <p className="text-xs text-neutral/60">{subtitle}</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-56 w-full" />
      ) : items.length === 0 ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-4 text-center text-xs text-neutral/60">
          {isAttention
            ? 'Semua departemen memiliki kedisiplinan baik tanpa kendala keterlambatan/alpha.'
            : 'Belum ada data absensi per departemen pada periode ini.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
          <div className="relative h-56 w-full sm:col-span-5">
            <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center">
              <span
                className={`font-display text-lg font-bold tabular-nums ${
                  isAttention ? 'text-danger' : 'text-primary'
                }`}
              >
                {centerTotal}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral/55">
                {isAttention ? 'Kendala' : 'Tepat Waktu'}
              </span>
            </div>
            <ResponsiveContainer width="100%" height="100%" className="relative z-10">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {chartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={colors[idx % colors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  wrapperStyle={{ zIndex: 50, pointerEvents: 'none' }}
                  content={<DeptTooltip isAttention={isAttention} />}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="space-y-2 sm:col-span-7">
            {items.map((dept, idx) => {
              const lateOrAbsent = dept.late + dept.absent;
              const attentionRate =
                dept.totalLogs > 0 ? Math.round((lateOrAbsent / dept.totalLogs) * 1000) / 10 : 0;
              return (
                <li
                  key={dept.departmentId}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-surface/40 px-3 py-2.5 text-xs transition-colors hover:bg-surface/70"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full shadow-xs"
                      style={{ backgroundColor: colors[idx % colors.length] }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-neutral">{dept.departmentName}</p>
                      <p className="text-[11px] text-neutral/65 tabular-nums">
                        {isAttention
                          ? `${dept.late} terlambat • ${dept.absent} alpha (dari ${dept.totalLogs} log)`
                          : `${dept.present}/${dept.totalLogs} tepat waktu • ${dept.late} terlambat`}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <Badge
                      variant={isAttention ? 'secondary' : 'tertiary'}
                      className="tabular-nums"
                    >
                      {isAttention ? `${lateOrAbsent} kendala` : `${dept.presentRate}%`}
                    </Badge>
                    {isAttention ? (
                      <span className="text-[10px] font-medium text-neutral/55 tabular-nums">
                        {attentionRate}% dari log
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}

export function DepartmentPerformanceCharts({
  topDiligent,
  leastDiligent,
  isLoading,
}: DepartmentPerformanceChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <DeptPieCard
        title="Top Departemen Terajin"
        subtitle="Peringkat jumlah & persentase kehadiran tepat waktu tertinggi"
        icon={<Award className="h-5 w-5" aria-hidden="true" />}
        items={topDiligent}
        colors={DILIGENT_COLORS}
        isLoading={isLoading}
      />
      <DeptPieCard
        title="Departemen Perlu Perhatian"
        subtitle="Berdasarkan jumlah keterlambatan & alpha terbanyak"
        icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
        items={leastDiligent}
        colors={ATTENTION_COLORS}
        isAttention
        isLoading={isLoading}
      />
    </div>
  );
}
