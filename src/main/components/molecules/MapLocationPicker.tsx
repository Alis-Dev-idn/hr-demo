import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { LocateFixed, MapPin, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Button, Input } from '../atoms';

const DEFAULT_CENTER: [number, number] = [-6.2088, 106.8456];

const pinIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#155E3B;border:3px solid #ffffff;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;transform:rotate(45deg);"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

interface MapLocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  radiusMeters?: number;
  showRadius?: boolean;
  onChange: (lat: number, lng: number) => void;
  heightClass?: string;
  useMyLocationLabel?: string;
  latLabel?: string;
  lngLabel?: string;
}

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

interface NominatimSearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

function MapSyncController({ center, hasCoords }: { center: [number, number]; hasCoords: boolean }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    const targetZoom = hasCoords ? Math.max(map.getZoom(), 16) : map.getZoom();
    map.setView(center, targetZoom);
  }, [center, hasCoords, map]);

  return null;
}

export function MapLocationPicker({
  latitude,
  longitude,
  radiusMeters = 100,
  showRadius = false,
  onChange,
  heightClass = 'h-60',
  useMyLocationLabel = 'Gunakan Lokasi Saya',
  latLabel = 'Latitude',
  lngLabel = 'Longitude',
}: MapLocationPickerProps) {
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<NominatimSearchResult[]>([]);
  const searchAbortRef = useRef<AbortController | null>(null);
  const suppressAutoSearchRef = useRef(false);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
    };
  }, []);

  const handleSearchLocation = useCallback(async (rawQuery = searchQuery) => {
    const q = rawQuery.trim();
    if (!q) {
      setSearchResults([]);
      setSearchError(null);
      setIsSearching(false);
      return;
    }
    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    setIsSearching(true);
    setSearchError(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=id,en&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        throw new Error('Gagal mencari lokasi.');
      }
      const data = (await res.json()) as NominatimSearchResult[];
      if (controller.signal.aborted) return;
      setSearchResults(data);
      if (data.length === 0) {
        setSearchError('Lokasi tidak ditemukan. Coba kata kunci alamat atau kota lain.');
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setSearchError('Gagal mencari lokasi. Periksa koneksi internet Anda.');
      setSearchResults([]);
    } finally {
      if (!controller.signal.aborted) {
        setIsSearching(false);
      }
    }
  }, [searchQuery]);

  useEffect(() => {
    if (suppressAutoSearchRef.current) {
      suppressAutoSearchRef.current = false;
      return;
    }
    const q = searchQuery.trim();
    if (q.length < 3) {
      searchAbortRef.current?.abort();
      setIsSearching(false);
      setSearchResults([]);
      setSearchError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      void handleSearchLocation(q);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [searchQuery, handleSearchLocation]);

  const handleSelectSearchResult = (item: NominatimSearchResult) => {
    const lat = Number(Number(item.lat).toFixed(6));
    const lng = Number(Number(item.lon).toFixed(6));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    suppressAutoSearchRef.current = true;
    setSearchQuery(item.display_name);
    onChange(lat, lng);
    setSearchResults([]);
    setSearchError(null);
  };

  const hasCoords =
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude);

  const center = useMemo<[number, number]>(
    () => (hasCoords ? [latitude, longitude] : DEFAULT_CENTER),
    [hasCoords, latitude, longitude]
  );

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGeoError('Browser tidak mendukung geolokasi.');
      return;
    }
    setGeoError(null);
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        onChange(Number(pos.coords.latitude.toFixed(6)), Number(pos.coords.longitude.toFixed(6)));
      },
      (err) => {
        setIsLocating(false);
        setGeoError(err.message || 'Gagal mengambil lokasi GPS.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-neutral/65">
          Klik pada peta untuk menandai titik lokasi{showRadius ? ` (radius ${radiusMeters} m)` : ''}.
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleLocateMe}
          isLoading={isLocating}
        >
          <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{useMyLocationLabel}</span>
        </Button>
      </div>

      {geoError ? <p className="text-xs text-danger">{geoError}</p> : null}

      <div className="relative space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral/45"
              aria-hidden="true"
            />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value.trim()) {
                  setSearchResults([]);
                  setSearchError(null);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  void handleSearchLocation();
                }
              }}
              placeholder="Cari alamat, gedung, atau nama lokasi..."
              className="pl-9 pr-8"
              aria-label="Cari lokasi pada peta"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  setSearchError(null);
                }}
                aria-label="Bersihkan pencarian lokasi"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-neutral/50 hover:bg-neutral/10 hover:text-neutral"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handleSearchLocation()}
            isLoading={isSearching}
            className="h-10 shrink-0 px-3"
          >
            Cari
          </Button>
        </div>

        {searchError ? <p className="text-xs text-danger">{searchError}</p> : null}

        {searchResults.length > 0 ? (
          <div className="max-h-44 overflow-y-auto rounded-xl border border-border bg-surface shadow-lg">
            {searchResults.map((item) => (
              <button
                key={item.place_id}
                type="button"
                onClick={() => handleSelectSearchResult(item)}
                className="flex w-full items-start gap-2 border-b border-border/60 px-3 py-2 text-left text-xs text-neutral transition hover:bg-primary/5 last:border-b-0"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="line-clamp-2">{item.display_name}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className={`w-full overflow-hidden rounded-2xl border border-border ${heightClass}`}>
        <MapContainer
          center={center}
          zoom={hasCoords ? 16 : 12}
          className="h-full w-full z-0"
          scrollWheelZoom
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapSyncController center={center} hasCoords={hasCoords} />
          <MapClickHandler onSelect={onChange} />
          {hasCoords ? (
            <>
              <Marker position={[latitude, longitude]} icon={pinIcon} />
              {showRadius ? (
                <Circle
                  center={[latitude, longitude]}
                  radius={Math.max(10, radiusMeters)}
                  pathOptions={{
                    color: '#155E3B',
                    fillColor: '#10B981',
                    fillOpacity: 0.16,
                    weight: 2,
                  }}
                />
              ) : null}
            </>
          ) : null}
        </MapContainer>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral/70">{latLabel}</label>
          <Input
            type="number"
            step="any"
            value={latitude ?? ''}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val)) onChange(val, longitude ?? DEFAULT_CENTER[1]);
            }}
            placeholder="-6.2088"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-neutral/70">{lngLabel}</label>
          <Input
            type="number"
            step="any"
            value={longitude ?? ''}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val)) onChange(latitude ?? DEFAULT_CENTER[0], val);
            }}
            placeholder="106.8456"
          />
        </div>
      </div>
    </div>
  );
}
