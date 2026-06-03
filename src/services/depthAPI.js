const CACHE = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 min

function cacheKey(lat, lon) {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

export async function fetchSeaDepth(lat, lon) {
  const key = cacheKey(lat, lon);
  const cached = CACHE.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.depth;

  const url = `https://api.opentopodata.org/v1/gebco2020?locations=${lat},${lon}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Depth API: HTTP ${res.status}`);
  const json = await res.json();

  if (json.status !== 'OK' || !json.results?.[0]) throw new Error('No depth data');

  const elevation = json.results[0].elevation;
  // elevation < 0 = underwater (real depth); 0–15 = coastal/tidal flat; > 15 = inland
  const depth = elevation > 15 ? null : Math.abs(Math.min(elevation, 0));

  CACHE.set(key, { depth, ts: Date.now() });
  return depth;
}

export function depthCategory(meters) {
  if (meters === null || meters === undefined) return null;
  if (meters < 5)  return { key: 'shallow',  color: '#06b6d4', icon: '🏖️' };
  if (meters < 20) return { key: 'medium',   color: '#3b82f6', icon: '🐟' };
  if (meters < 50) return { key: 'deep',     color: '#6366f1', icon: '🦈' };
  return              { key: 'veryDeep',  color: '#7c3aed', icon: '🌊' };
}

// Haversine distance in km
export function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Bearing from point 1 → point 2 in compass degrees
export function bearingTo(lat1, lon1, lat2, lon2) {
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos((lat2 * Math.PI) / 180);
  const x =
    Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
    Math.sin((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.cos(dLon);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}

export function bearingLabel(deg) {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
}
