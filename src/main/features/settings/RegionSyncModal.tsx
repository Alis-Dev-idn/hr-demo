import { useEffect, useState, type FormEvent } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, Input } from '../../components/atoms';
import { FormField } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { notify } from '../../lib/toast';
import { pollAsyncJobUntilDone } from '../jobs/jobs.api';
import { syncRegionsApi } from './settings.api';
import type { RegionsStatusDto } from './settings.schema';

const FALLBACK_WILAYAH_URL =
  'https://raw.githubusercontent.com/cahyadsn/wilayah/master/db/wilayah.sql';
const FALLBACK_KODEPOS_URL =
  'https://raw.githubusercontent.com/cahyadsn/wilayah_kodepos/master/db/wilayah_kodepos.sql';

interface RegionSyncModalProps {
  isOpen: boolean;
  defaultWilayahUrl?: string;
  defaultKodeposUrl?: string;
  onClose: () => void;
  onSynced: (status: RegionsStatusDto | null) => Promise<void> | void;
  onError?: (message: string) => void;
}

export function RegionSyncModal({
  isOpen,
  defaultWilayahUrl,
  defaultKodeposUrl,
  onClose,
  onSynced,
  onError,
}: RegionSyncModalProps) {
  const [wilayahSqlUrl, setWilayahSqlUrl] = useState(defaultWilayahUrl || FALLBACK_WILAYAH_URL);
  const [kodeposSqlUrl, setKodeposSqlUrl] = useState(defaultKodeposUrl || FALLBACK_KODEPOS_URL);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setWilayahSqlUrl(defaultWilayahUrl || FALLBACK_WILAYAH_URL);
      setKodeposSqlUrl(defaultKodeposUrl || FALLBACK_KODEPOS_URL);
    }
  }, [isOpen, defaultWilayahUrl, defaultKodeposUrl]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const wUrl = wilayahSqlUrl.trim() || FALLBACK_WILAYAH_URL;
    const kUrl = kodeposSqlUrl.trim() || FALLBACK_KODEPOS_URL;

    setIsSubmitting(true);
    const toastId = notify.loading('Mengirim tugas sinkronisasi wilayah ke worker...');
    onClose();

    try {
      const res = await syncRegionsApi({
        wilayahSqlUrl: wUrl,
        kodeposSqlUrl: kUrl,
      });

      let finalStatus: RegionsStatusDto | null = null;
      if ('mode' in res && res.mode === 'async') {
        const job = await pollAsyncJobUntilDone(res.jobId, (state) => {
          notify.progress(toastId, state.message || 'Menyinkronkan wilayah...', state.progress);
        });
        finalStatus = (job.result as RegionsStatusDto | undefined) ?? null;
      } else {
        finalStatus = res as RegionsStatusDto;
      }

      notify.update(
        toastId,
        'success',
        finalStatus
          ? `Sinkronisasi selesai (${finalStatus.totalRegions.toLocaleString('id-ID')} wilayah).`
          : 'Sinkronisasi wilayah selesai.'
      );
      await onSynced(finalStatus);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyinkronkan data wilayah.';
      notify.update(toastId, 'error', msg);
      onError?.(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Konfirmasi & Sumber Repositori Wilayah"
      size="md"
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-neutral/75">
          Proses sinkronisasi dijalankan oleh <strong>hr-worker</strong> menggunakan sumber URL SQL di bawah ini. Anda dapat mengubah URL sebelum menekan konfirmasi.
        </p>

        <FormField id="sync-wilayah-url" label="URL SQL Wilayah (Provinsi - Desa)" required>
          <Input
            id="sync-wilayah-url"
            type="url"
            value={wilayahSqlUrl}
            onChange={(e) => setWilayahSqlUrl(e.target.value)}
            required
            disabled={isSubmitting}
          />
        </FormField>

        <FormField id="sync-kodepos-url" label="URL SQL Kode Pos" required>
          <Input
            id="sync-kodepos-url"
            type="url"
            value={kodeposSqlUrl}
            onChange={(e) => setKodeposSqlUrl(e.target.value)}
            required
            disabled={isSubmitting}
          />
        </FormField>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Konfirmasi & Sinkronkan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
