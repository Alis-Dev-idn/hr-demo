import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin } from 'lucide-react';
import { useEffect } from 'react';
import { Circle, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { Button } from '../atoms';
import { Modal } from './Modal';

const previewPinIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#155E3B;border:3px solid #ffffff;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;transform:rotate(45deg);"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function MapInvalidateController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.setView(center, 16);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [map, center]);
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

          <div className="h-80 w-full overflow-hidden rounded-2xl border border-border">
            <MapContainer
              center={[location.latitude, location.longitude]}
              zoom={16}
              scrollWheelZoom
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapInvalidateController center={[location.latitude, location.longitude]} />
              <Marker position={[location.latitude, location.longitude]} icon={previewPinIcon} />
              {location.radiusMeters && location.radiusMeters > 0 ? (
                <Circle
                  center={[location.latitude, location.longitude]}
                  radius={location.radiusMeters}
                  pathOptions={{ color: '#155E3B', fillColor: '#10B981', fillOpacity: 0.16 }}
                />
              ) : null}
            </MapContainer>
          </div>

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
