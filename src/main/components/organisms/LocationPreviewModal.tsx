import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Maximize2, Minimize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Circle, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { Button } from '../atoms';
import { MapAttributionControl } from '../molecules/MapAttributionControl';
import { Modal } from './Modal';

const previewPinIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#155E3B;border:3px solid #ffffff;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;transform:rotate(45deg);"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function MapInvalidateController({
  center,
  isFullscreen,
}: {
  center: [number, number];
  isFullscreen: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.setView(center, 16);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [map, center, isFullscreen]);
  return null;
}

export interface LocationPreviewData {
  title?: string;
  locationName?: string;
  latitude: number;
  longitude: number;
  radiusMeters?: number;
}

interface LocationPreviewModalProps {
  isOpen: boolean;
  location: LocationPreviewData | null;
  onClose: () => void;
}

export function LocationPreviewModal({
  isOpen,
  location,
  onClose,
}: LocationPreviewModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsFullscreen(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isFullscreen]);

  const hasValidCoords =
    location !== null &&
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude);

  return (
    <Modal
      isOpen={isOpen}
      title={location?.title ?? 'Pratinjau Lokasi'}
      subtitle={location?.locationName}
      size="lg"
      onClose={onClose}
    >
      {hasValidCoords && location ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface/50 px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-neutral">
              <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{location.locationName ?? 'Titik Koordinat'}</span>
            </span>
            <span className="font-mono text-neutral/75 tabular-nums">
              {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </span>
          </div>

          {(() => {
            const mapElement = (
              <div
                className={`relative w-full overflow-hidden rounded-2xl border border-border ${
                  isFullscreen ? 'flex-1' : 'h-80'
                }`}
              >
                <MapContainer
                  center={[location.latitude, location.longitude]}
                  zoom={16}
                  attributionControl={false}
                  scrollWheelZoom
                  className="z-0 h-full w-full"
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <MapInvalidateController
                    center={[location.latitude, location.longitude]}
                    isFullscreen={isFullscreen}
                  />
                  <Marker position={[location.latitude, location.longitude]} icon={previewPinIcon} />
                  {location.radiusMeters && location.radiusMeters > 0 ? (
                    <Circle
                      center={[location.latitude, location.longitude]}
                      radius={location.radiusMeters}
                      pathOptions={{ color: '#155E3B', fillColor: '#10B981', fillOpacity: 0.16 }}
                    />
                  ) : null}
                </MapContainer>

                <button
                  type="button"
                  onClick={() => setIsFullscreen((prev) => !prev)}
                  aria-label={isFullscreen ? 'Keluar dari peta layar penuh' : 'Lihat peta layar penuh'}
                  title={isFullscreen ? 'Keluar dari layar penuh' : 'Lihat peta layar penuh'}
                  className="pointer-events-auto absolute right-2.5 top-2.5 z-[450] inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-neutral shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-primary"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Perkecil</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Layar Penuh</span>
                    </>
                  )}
                </button>

                <MapAttributionControl />
              </div>
            );

            if (isFullscreen && typeof document !== 'undefined') {
              return createPortal(
                <div className="fixed inset-0 z-[90] flex flex-col gap-3 bg-white p-3 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral">
                      <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{location.locationName ?? location.title ?? 'Pratinjau Lokasi'}</span>
                    </span>
                  </div>
                  {mapElement}
                </div>,
                document.body
              );
            }

            return mapElement;
          })()}

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-neutral/60">
          Koordinat lokasi tidak tersedia.
        </p>
      )}
    </Modal>
  );
}
