export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

/**
 * Mengambil koordinat GPS browser secara wajib.
 * Melempar Error berbahasa Indonesia jika browser tidak mendukung atau izin ditolak.
 */
export function getRequiredBrowserPosition(): Promise<GeoCoordinates> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Browser tidak mendukung akses lokasi GPS.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'Izin akses lokasi GPS wajib diaktifkan pada browser untuk melakukan absensi.'
            )
          );
          return;
        }
        if (err.code === err.TIMEOUT) {
          reject(
            new Error(
              'Waktu permintaan lokasi GPS habis. Pastikan GPS aktif lalu coba lagi.'
            )
          );
          return;
        }
        reject(
          new Error(
            'Gagal mengambil lokasi GPS saat ini. Pastikan layanan lokasi perangkat aktif.'
          )
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

interface NominatimReverseResponse {
  display_name?: string;
  address?: {
    amenity?: string;
    building?: string;
    road?: string;
    pedestrian?: string;
    neighbourhood?: string;
    suburb?: string;
    village?: string;
    city_district?: string;
    city?: string;
    town?: string;
    county?: string;
    state?: string;
  };
}

/**
 * Mengubah koordinat GPS menjadi nama lokasi ringkas via Nominatim OpenStreetMap.
 * Fallback ke string koordinat jika jaringan gagal atau timeout.
 */
export async function reverseGeocodePosition(
  latitude: number,
  longitude: number
): Promise<string> {
  const fallback = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3500);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
      latitude
    )}&lon=${encodeURIComponent(longitude)}&zoom=18&addressdetails=1&accept-language=id,en`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return fallback;

    const data = (await res.json()) as NominatimReverseResponse;
    const addr = data.address;
    if (addr) {
      const parts = [
        addr.amenity || addr.building || addr.road || addr.pedestrian,
        addr.neighbourhood || addr.suburb || addr.village || addr.city_district,
        addr.city || addr.town || addr.county || addr.state,
      ].filter((part): part is string => Boolean(part && part.trim()));

      const uniqueParts = Array.from(new Set(parts));
      if (uniqueParts.length > 0) {
        return uniqueParts.slice(0, 3).join(', ').slice(0, 180);
      }
    }

    if (data.display_name && data.display_name.trim()) {
      return data.display_name.trim().slice(0, 180);
    }

    return fallback;
  } catch {
    return fallback;
  } finally {
    window.clearTimeout(timer);
  }
}
