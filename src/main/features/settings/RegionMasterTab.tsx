import { useCallback, useEffect, useState } from 'react';
import { MapPin, RefreshCw } from 'lucide-react';
import { Badge, Button, Card, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, Pagination, SearchInput, Tabs } from '../../components/molecules';
import { RegionSyncModal } from './RegionSyncModal';
import {
  browseRegionsApi,
  getRegionsStatusApi,
  listRegionsApi,
} from './settings.api';
import type { MasterRegionDto, RegionsStatusDto } from './settings.schema';

type ClusterLevel = 'province' | 'regency' | 'district' | 'village' | 'postal_code';

interface RegionMasterTabProps {
  canUpdate: boolean;
}

export function RegionMasterTab({ canUpdate }: RegionMasterTabProps) {
  const [cluster, setCluster] = useState<ClusterLevel>('province');
  const [status, setStatus] = useState<RegionsStatusDto | null>(null);
  const [items, setItems] = useState<MasterRegionDto[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  const [provinces, setProvinces] = useState<MasterRegionDto[]>([]);
  const [regencies, setRegencies] = useState<MasterRegionDto[]>([]);
  const [districts, setDistricts] = useState<MasterRegionDto[]>([]);
  const [filterProv, setFilterProv] = useState('');
  const [filterReg, setFilterReg] = useState('');
  const [filterDist, setFilterDist] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ variant: 'success' | 'error'; message: string } | null>(null);

  const loadBase = useCallback(async () => {
    const [st, provs] = await Promise.all([
      getRegionsStatusApi().catch(() => null),
      listRegionsApi({ level: 'province' }).catch(() => []),
    ]);
    if (st) setStatus(st);
    setProvinces(provs);
  }, []);

  useEffect(() => {
    void loadBase();
  }, [loadBase]);

  const activeParentCode =
    cluster === 'regency'
      ? filterProv || undefined
      : cluster === 'district'
        ? filterReg || undefined
        : cluster === 'village' || cluster === 'postal_code'
          ? filterDist || undefined
          : undefined;

  const loadRows = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await browseRegionsApi({
        level: cluster,
        parentCode: activeParentCode,
        q: search.trim() || undefined,
        page,
        limit: 20,
      });
      setItems(res.items);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err instanceof Error ? err.message : 'Gagal memuat data cluster wilayah.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [cluster, activeParentCode, search, page]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  const handleClusterChange = (next: string) => {
    setCluster(next as ClusterLevel);
    setPage(1);
    setSearch('');
  };

  const handleProvChange = (code: string) => {
    setFilterProv(code);
    setFilterReg('');
    setFilterDist('');
    setRegencies([]);
    setDistricts([]);
    setPage(1);
    if (code) {
      void listRegionsApi({ level: 'regency', parentCode: code }).then(setRegencies).catch(() => {});
    }
  };

  const handleRegChange = (code: string) => {
    setFilterReg(code);
    setFilterDist('');
    setDistricts([]);
    setPage(1);
    if (code) {
      void listRegionsApi({ level: 'district', parentCode: code }).then(setDistricts).catch(() => {});
    }
  };

  return (
    <div className="space-y-4">
      {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Provinsi: {status?.provinces ?? '—'}</Badge>
            <Badge variant="primary">Kab/Kota: {status?.regencies ?? '—'}</Badge>
            <Badge variant="primary">Kecamatan: {status?.districts?.toLocaleString('id-ID') ?? '—'}</Badge>
            <Badge variant="primary">Desa/Kelurahan: {status?.villages?.toLocaleString('id-ID') ?? '—'}</Badge>
            <Badge variant="tertiary">Kode Pos: {status?.withPostalCode?.toLocaleString('id-ID') ?? '—'}</Badge>
          </div>
          {canUpdate ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsSyncModalOpen(true)}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Sinkronkan Wilayah
            </Button>
          ) : null}
        </div>
      </Card>

      <Tabs
        items={[
          { id: 'province', label: 'Provinsi', badge: status?.provinces },
          { id: 'regency', label: 'Kabupaten / Kota', badge: status?.regencies },
          { id: 'district', label: 'Kecamatan', badge: status?.districts },
          { id: 'village', label: 'Desa / Kelurahan', badge: status?.villages },
          { id: 'postal_code', label: 'Kode Pos', badge: status?.withPostalCode },
        ]}
        activeId={cluster}
        onChange={handleClusterChange}
      />

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="min-w-[220px] flex-1">
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder={
                cluster === 'postal_code' ? 'Cari kode pos atau nama desa...' : 'Cari nama atau kode wilayah...'
              }
            />
          </div>
          {cluster !== 'province' ? (
            <div className="w-52">
              <Select
                value={filterProv}
                onChange={handleProvChange}
                options={[
                  { value: '', label: 'Semua Provinsi' },
                  ...provinces.map((p) => ({ value: p.code, label: p.name })),
                ]}
              />
            </div>
          ) : null}
          {cluster === 'district' || cluster === 'village' || cluster === 'postal_code' ? (
            <div className="w-52">
              <Select
                value={filterReg}
                onChange={handleRegChange}
                disabled={!filterProv}
                options={[
                  { value: '', label: 'Semua Kab / Kota' },
                  ...regencies.map((r) => ({ value: r.code, label: r.name })),
                ]}
              />
            </div>
          ) : null}
          {cluster === 'village' || cluster === 'postal_code' ? (
            <div className="w-52">
              <Select
                value={filterDist}
                onChange={(val) => {
                  setFilterDist(val);
                  setPage(1);
                }}
                disabled={!filterReg}
                options={[
                  { value: '', label: 'Semua Kecamatan' },
                  ...districts.map((d) => ({ value: d.code, label: d.name })),
                ]}
              />
            </div>
          ) : null}
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<MapPin className="h-5 w-5" />}
              title="Tidak ada data wilayah"
              description="Coba ubah filter atau lakukan Sinkronkan Wilayah."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-6 py-3">Kode</th>
                    <th className="px-6 py-3">
                      {cluster === 'postal_code' ? 'Desa / Kelurahan' : 'Nama Wilayah'}
                    </th>
                    {cluster !== 'province' ? <th className="px-6 py-3">Induk</th> : null}
                    {cluster === 'village' || cluster === 'postal_code' ? (
                      <th className="px-6 py-3">Kode Pos</th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {items.map((item) => (
                    <tr key={`${item.code}-${item.postalCode ?? ''}`} className="hover:bg-surface/40">
                      <td className="px-6 py-3 font-mono text-xs text-neutral/80">{item.code}</td>
                      <td className="px-6 py-3 font-medium text-neutral">{item.name}</td>
                      {cluster !== 'province' ? (
                        <td className="px-6 py-3 font-mono text-xs text-neutral/70">{item.parentCode || '—'}</td>
                      ) : null}
                      {cluster === 'village' || cluster === 'postal_code' ? (
                        <td className="px-6 py-3">
                          {item.postalCode ? (
                            <Badge variant="tertiary">{item.postalCode}</Badge>
                          ) : (
                            '—'
                          )}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              limit={20}
              summaryText={`Halaman ${page} dari ${totalPages} (${total.toLocaleString('id-ID')} data)`}
              prevLabel="Sebelumnya"
              nextLabel="Berikutnya"
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <RegionSyncModal
        isOpen={isSyncModalOpen}
        defaultWilayahUrl={status?.defaultWilayahSqlUrl}
        defaultKodeposUrl={status?.defaultKodeposSqlUrl}
        onClose={() => setIsSyncModalOpen(false)}
        onSynced={async (st) => {
          if (st) setStatus(st);
          await loadBase();
          await loadRows();
          if (st) {
            setFeedback({
              variant: 'success',
              message: `Sinkronisasi cluster wilayah selesai (${st.provinces} provinsi, ${st.regencies} kab/kota, ${st.districts} kecamatan, ${st.villages.toLocaleString('id-ID')} desa, ${st.withPostalCode.toLocaleString('id-ID')} kode pos).`,
            });
          }
        }}
        onError={(msg) => setFeedback({ variant: 'error', message: msg })}
      />
    </div>
  );
}
