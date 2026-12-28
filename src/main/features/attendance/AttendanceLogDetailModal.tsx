import { Clock, MapPin } from 'lucide-react';
import { Badge, Button } from '../../components/atoms';
import { Modal, type LocationPreviewData } from '../../components/organisms';
import { formatDuration, formatTime } from '../../utils';
import type { AttendanceLogDto } from './attendance.schema';

interface AttendanceLogDetailModalProps {
  isOpen: boolean;
  log: AttendanceLogDto | null;
  onClose: () => void;
  onPreviewLocation: (loc: LocationPreviewData) => void;
}

function LocationDetailBlock({
  title,
  timeMs,
  locationName,
  address,
  lat,
  lng,
  onPreview,
}: {
  title: string;
  timeMs?: number | null;
  locationName?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  onPreview: (loc: LocationPreviewData) => void;
}) {
  const hasCoords = typeof lat === 'number' && typeof lng === 'number';

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-surface/50 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
          {title}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral tabular-nums">
          <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>{timeMs ? formatTime(timeMs) : '—'}</span>
        </span>
      </div>

      <div className="space-y-1 text-xs">
        <p className="font-semibold text-neutral">{locationName || '—'}</p>
        {address && address !== locationName ? (
          <p className="leading-relaxed text-neutral/75">{address}</p>
        ) : null}
        {hasCoords ? (
          <div className="pt-1">
            <button
              type="button"
              onClick={() =>
                onPreview({
                  title: `Pratinjau Lokasi ${title}`,
                  locationName: address || locationName || undefined,
                  latitude: lat,
                  longitude: lng,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-primary/5"
            >
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span>
                Lihat Peta ({lat.toFixed(5)}, {lng.toFixed(5)})
              </span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Modal detail log absensi yang menampilkan jam, mode kerja, lokasi, dan alamat lengkap.
 */
export function AttendanceLogDetailModal({
  isOpen,
  log,
  onClose,
  onPreviewLocation,
}: AttendanceLogDetailModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      title="Detail Log Absensi"
      subtitle={
        log
          ? `${log.user?.fullName || `@${log.user?.username ?? log.idUser}`} · ${log.date}`
          : undefined
      }
      size="lg"
      onClose={onClose}
    >
      {log ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs">
            <Badge variant="neutral">{(log.workMode ?? 'wfo').toUpperCase()}</Badge>
            <span className="text-neutral/70">
              Shift: <strong className="text-neutral">{log.shiftName || '—'}</strong>
            </span>
            <span className="text-neutral/35">&middot;</span>
            <span className="text-neutral/70">
              Durasi:{' '}
              <strong className="text-neutral">
                {log.workDurationMinutes > 0 ? formatDuration(log.workDurationMinutes) : '—'}
              </strong>
            </span>
            {log.lateMinutes > 0 ? (
              <>
                <span className="text-neutral/35">&middot;</span>
                <span className="font-medium text-warning">
                  Terlambat {log.lateMinutes} menit
                </span>
              </>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <LocationDetailBlock
              title="Clock In"
              timeMs={log.clockInAt}
              locationName={log.clockInLocation}
              address={log.clockInAddress}
              lat={log.clockInLat}
              lng={log.clockInLng}
              onPreview={onPreviewLocation}
            />
            <LocationDetailBlock
              title="Clock Out"
              timeMs={log.clockOutAt}
              locationName={log.clockOutLocation}
              address={log.clockOutAddress}
              lat={log.clockOutLat}
              lng={log.clockOutLng}
              onPreview={onPreviewLocation}
            />
          </div>

          {log.notes ? (
            <div className="rounded-xl border border-border bg-surface/40 px-3.5 py-2.5 text-xs">
              <p className="mb-0.5 font-semibold text-neutral/70">Catatan</p>
              <p className="text-neutral">{log.notes}</p>
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
