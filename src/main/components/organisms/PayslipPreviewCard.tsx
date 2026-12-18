import type { PayslipCompanyInfo } from '../../features/payroll/payroll.api';
import type { PayrollSlipDto } from '../../features/payroll/payroll.schema';
import type { CompanyProfileDto } from '../../features/settings/settings.schema';

const MONTH_NAMES = [
  '',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const STATUS_LABELS: Record<string, string> = {
  permanent: 'Karyawan Tetap (PKWTT)',
  contract: 'Karyawan Kontrak (PKWT)',
  capeg: 'Calon Pegawai',
  honor: 'Tenaga Honorer',
  director: 'Direksi',
  intern: 'Magang',
  inactive: 'Nonaktif',
};

function terbilang(n: number): string {
  const v = Math.abs(Math.round(n));
  if (v === 0) return 'Nol';
  const satuan = [
    '',
    'Satu',
    'Dua',
    'Tiga',
    'Empat',
    'Lima',
    'Enam',
    'Tujuh',
    'Delapan',
    'Sembilan',
    'Sepuluh',
    'Sebelas',
  ];
  if (v < 12) return satuan[v] ?? '';
  if (v < 20) return `${terbilang(v - 10)} Belas`;
  if (v < 100) return `${terbilang(Math.floor(v / 10))} Puluh ${terbilang(v % 10)}`.trim();
  if (v < 200) return `Seratus ${terbilang(v - 100)}`.trim();
  if (v < 1000) return `${terbilang(Math.floor(v / 100))} Ratus ${terbilang(v % 100)}`.trim();
  if (v < 2000) return `Seribu ${terbilang(v - 1000)}`.trim();
  if (v < 1_000_000) return `${terbilang(Math.floor(v / 1000))} Ribu ${terbilang(v % 1000)}`.trim();
  if (v < 1_000_000_000) {
    return `${terbilang(Math.floor(v / 1_000_000))} Juta ${terbilang(v % 1_000_000)}`.trim();
  }
  return `${terbilang(Math.floor(v / 1_000_000_000))} Miliar ${terbilang(v % 1_000_000_000)}`.trim();
}

const formatRp = (val: number) => `Rp ${Math.round(val).toLocaleString('id-ID')}`;

interface PayslipPreviewCardProps {
  slip: PayrollSlipDto;
  company?: CompanyProfileDto | PayslipCompanyInfo | null;
  showTaxBpjs?: boolean;
}

export function PayslipPreviewCard({ slip, company, showTaxBpjs }: PayslipPreviewCardProps) {
  const effectiveShowTaxBpjs = showTaxBpjs ?? slip.payrollTaxBpjsEnabled !== false;
  const primaryLogo =
    company?.logos?.find((l) => l.isPrimary)?.url ?? company?.logos?.[0]?.url ?? null;
  const monthLabel = MONTH_NAMES[slip.periodMonth] ?? String(slip.periodMonth);
  const periodLabel = `${monthLabel} ${slip.periodYear}`;
  const issuedDateStr = slip.issuedAt
    ? new Date(slip.issuedAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : `${slip.cutoffEndDate}`;

  const bpjsKes = effectiveShowTaxBpjs ? (slip.bpjsKesEmployee ?? 0) : 0;
  const bpjsTk = effectiveShowTaxBpjs ? (slip.bpjsTkEmployee ?? 0) : 0;
  const bpjsLines = !effectiveShowTaxBpjs
    ? []
    : bpjsKes > 0 || bpjsTk > 0
      ? [
          ...(bpjsKes > 0 ? [{ label: 'BPJS Kesehatan', amount: bpjsKes }] : []),
          ...(bpjsTk > 0 ? [{ label: 'BPJS Ketenagakerjaan', amount: bpjsTk }] : []),
        ]
      : slip.bpjsEmployee > 0
        ? [{ label: 'BPJS Karyawan (Kes + TK)', amount: slip.bpjsEmployee }]
        : [];

  const deductionRows = [
    ...slip.deductions.map((d) => ({ label: d.label, amount: d.amount })),
    ...bpjsLines,
    ...(effectiveShowTaxBpjs && slip.pph21Amount > 0 ? [{ label: 'PPh 21 (Pajak Penghasilan)', amount: slip.pph21Amount }] : []),
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-white p-5 sm:p-6 text-neutral">
      {/* Header Perusahaan */}
      <div className="flex flex-col gap-3 border-b-2 border-neutral pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-start sm:gap-3">
          {primaryLogo ? (
            <img
              src={primaryLogo}
              alt={company?.companyName ?? 'Logo'}
              className="h-14 w-auto max-w-[180px] shrink-0 rounded-xl border border-border bg-white object-contain p-1.5 sm:h-16 sm:max-w-[220px]"
            />
          ) : null}
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold uppercase tracking-tight text-neutral sm:text-lg">
              {company?.companyName ?? 'PERUSAHAAN'}
            </h3>
            {company?.address ? (
              <p className="text-xs text-neutral/70">{company.address}</p>
            ) : null}
            <p className="text-xs text-neutral/65">
              {company?.taxId ? `NPWP: ${company.taxId}` : ''}
              {company?.taxId && company?.phone ? ' | ' : ''}
              {company?.phone ? `Telp: ${company.phone}` : ''}
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <span className="inline-block rounded-lg border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            SLIP GAJI KARYAWAN
          </span>
          <p className="mt-1.5 text-xs text-neutral/75">
            Periode: <strong className="text-neutral">{periodLabel}</strong>
          </p>
          <p className="text-[11px] text-neutral/55">
            ID Slip: SLP-{slip.employeeNumber}-{slip.periodYear}
            {String(slip.periodMonth).padStart(2, '0')}
          </p>
        </div>
      </div>

      {/* Info Pegawai */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-xl border border-border bg-surface/50 p-4 text-xs sm:grid-cols-2">
        <div className="flex justify-between sm:justify-start sm:gap-2">
          <span className="w-28 shrink-0 text-neutral/65">Nomor Induk</span>
          <span className="font-semibold text-neutral">: {slip.employeeNumber}</span>
        </div>
        <div className="flex justify-between sm:justify-start sm:gap-2">
          <span className="w-28 shrink-0 text-neutral/65">Departemen</span>
          <span className="font-semibold text-neutral">: {slip.departmentName ?? '—'}</span>
        </div>
        <div className="flex justify-between sm:justify-start sm:gap-2">
          <span className="w-28 shrink-0 text-neutral/65">Nama Pegawai</span>
          <span className="font-semibold text-neutral">: {slip.fullName}</span>
        </div>
        <div className="flex justify-between sm:justify-start sm:gap-2">
          <span className="w-28 shrink-0 text-neutral/65">Status Kerja</span>
          <span className="font-semibold text-neutral">
            : {STATUS_LABELS[slip.employmentStatus ?? ''] ?? slip.employmentStatus ?? '—'}
          </span>
        </div>
        <div className="flex justify-between sm:justify-start sm:gap-2">
          <span className="w-28 shrink-0 text-neutral/65">Jabatan</span>
          <span className="font-semibold text-neutral">: {slip.positionName ?? '—'}</span>
        </div>
        <div className="flex justify-between sm:justify-start sm:gap-2">
          <span className="w-28 shrink-0 text-neutral/65">Tanggal Terbit</span>
          <span className="font-semibold text-neutral">: {issuedDateStr}</span>
        </div>
      </div>

      {/* A. Komponen Pendapatan & B. Komponen Potongan */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-border p-4">
          <div>
            <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-primary">
              <span>A. Komponen Pendapatan</span>
              <span>Jumlah</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {slip.earnings.map((e, i) => {
                const displayLabel =
                  e.category === 'tax_allowance' ||
                  e.label === 'Tunjangan Pajak (Gross Up)'
                    ? 'Tunjangan Lainnya'
                    : e.label.replace(/\s*\(Gross Up\)/gi, '').trim();
                return (
                  <div key={i} className="flex justify-between gap-2">
                    <span className="text-neutral/80">{displayLabel}</span>
                    <span className="font-medium tabular-nums">{formatRp(e.amount)}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex justify-between border-t border-border pt-2.5 text-xs font-bold">
            <span>Total Pendapatan Kotor</span>
            <span className="tabular-nums text-primary">{formatRp(slip.totalEarnings)}</span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-border p-4">
          <div>
            <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2 text-xs font-bold uppercase tracking-wider text-danger">
              <span>B. Komponen Potongan</span>
              <span>Jumlah</span>
            </div>
            <div className="space-y-1.5 text-xs">
              {deductionRows.length === 0 ? (
                <p className="text-neutral/50">Tidak ada potongan</p>
              ) : (
                deductionRows.map((d, i) => (
                  <div key={i} className="flex justify-between gap-2">
                    <span className="text-neutral/80">{d.label}</span>
                    <span className="font-medium tabular-nums">{formatRp(d.amount)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="mt-3 flex justify-between border-t border-border pt-2.5 text-xs font-bold">
            <span>Total Potongan</span>
            <span className="tabular-nums text-danger">{formatRp(slip.totalDeductions)}</span>
          </div>
        </div>
      </div>

      {/* Penerimaan Bersih + Terbilang */}
      <div className="flex flex-col gap-2 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Penerimaan Bersih (Take Home Pay)
          </p>
          <p className="text-xs italic text-neutral/75">
            Terbilang: #{terbilang(slip.netTakeHomePay)} Rupiah#
          </p>
        </div>
        <p className="font-display text-xl font-bold tabular-nums text-primary sm:text-2xl">
          {formatRp(slip.netTakeHomePay)}
        </p>
      </div>

      {/* Tanda Tangan */}
      {(() => {
        const approvers = slip.signatures?.approvers ?? [
          { name: null, title: 'Pimpinan / Yang Menyetujui', nip: null },
        ];
        const creator = slip.signatures?.creator ?? {
          name: slip.supervisorName ?? null,
          title: slip.supervisorTitle ?? 'Supervisor Kepegawaian',
          nip: null,
        };
        const blocks = [
          ...approvers.map((ap) => ({ role: 'Menyetujui,', ...ap })),
          { role: 'Membuat,', ...creator },
        ];
        return (
          <div className="flex flex-wrap items-start justify-around gap-6 border-t border-border pt-5 text-center text-xs">
            {blocks.map((blk, idx) => (
              <div key={idx} className="min-w-[160px] flex-1 max-w-[220px]">
                <p className="text-neutral/70">
                  {blk.role}
                  <br />
                  {blk.title || '\u00A0'}
                </p>
                <div className="mt-2 flex h-20 items-center justify-center">
                  {'signatureImageUrl' in blk && blk.signatureImageUrl ? (
                    <img
                      src={blk.signatureImageUrl}
                      alt={`TTD ${blk.name || ''}`}
                      className="max-h-36 max-w-62.5 object-contain"
                    />
                  ) : null}
                </div>
                <div className="border-t border-neutral/50 pt-1.5 font-bold text-neutral">
                  {blk.name || '\u00A0'}
                </div>
                {blk.nip ? (
                  <p className="mt-0.5 text-[11px] text-neutral/70">NIP. {blk.nip}</p>
                ) : null}
              </div>
            ))}
          </div>
        );
      })()}
    </div>
  );
}
