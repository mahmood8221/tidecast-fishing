import { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { Navigation, Satellite, AlertTriangle, Anchor, MapPin, RefreshCw } from 'lucide-react';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { fetchSeaDepth, depthCategory, distanceKm, bearingTo, bearingLabel } from '../services/depthAPI.js';
import { useTides } from '../context/TidesContext.jsx';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';

// ─── Fish species depth/time preferences ─────────────────────────────────────
const SPECIES = [
  { name: 'Hamour', arabic: 'هامور', emoji: '🐟', depthMin: 5,  depthMax: 40,  bestHours: [5,6,7,17,18,19], bestTide: ['high','incoming'], color: '#10b981' },
  { name: 'Zubaidi', arabic: 'زبيدي', emoji: '🐠', depthMin: 2,  depthMax: 15,  bestHours: [5,6,7,16,17,18], bestTide: ['incoming','high'], color: '#f59e0b' },
  { name: 'Kanaad', arabic: 'كناد',  emoji: '🎣', depthMin: 8,  depthMax: 50,  bestHours: [6,7,8,15,16,17], bestTide: ['any'], color: '#3b82f6' },
  { name: 'Safi',   arabic: 'صافي',  emoji: '🐡', depthMin: 1,  depthMax: 8,   bestHours: [5,6,17,18,19],  bestTide: ['incoming','high'], color: '#8b5cf6' },
  { name: 'Shaari', arabic: 'شعري',  emoji: '🐠', depthMin: 8,  depthMax: 30,  bestHours: [6,7,17,18],      bestTide: ['high','incoming'], color: '#ec4899' },
  { name: 'Jash',   arabic: 'جاش',   emoji: '🐟', depthMin: 3,  depthMax: 25,  bestHours: [5,6,17,18,19],  bestTide: ['outgoing','any'],  color: '#06b6d4' },
  { name: 'Hamra',  arabic: 'حمراء', emoji: '🔴', depthMin: 20, depthMax: 80,  bestHours: [6,7,8,16,17],   bestTide: ['any'], color: '#ef4444' },
  { name: 'Nagroor',arabic: 'نقرور', emoji: '🐠', depthMin: 25, depthMax: 100, bestHours: [6,7,8,16],       bestTide: ['any'], color: '#f97316' },
];

function fishScore(species, depth, hour, tideDirection) {
  if (depth === null) return 0;

  // Depth score (0–40)
  let depthScore = 0;
  if (depth >= species.depthMin && depth <= species.depthMax) {
    depthScore = 40;
  } else {
    const miss = depth < species.depthMin
      ? species.depthMin - depth
      : depth - species.depthMax;
    depthScore = Math.max(0, 40 - miss * 3);
  }

  // Time score (0–35)
  const timeScore = species.bestHours.includes(hour) ? 35 : (
    species.bestHours.some(h => Math.abs(h - hour) === 1) ? 15 : 5
  );

  // Tide score (0–25)
  let tideScore = 10;
  if (species.bestTide.includes('any')) tideScore = 20;
  else if (tideDirection && species.bestTide.some(t => tideDirection.toLowerCase().includes(t))) tideScore = 25;

  return Math.min(100, Math.round(depthScore + timeScore + tideScore));
}

function scoreLabel(score, t) {
  if (score >= 75) return { label: t.gps.highChance,  color: '#10b981' };
  if (score >= 50) return { label: t.gps.goodChance,  color: '#22d3ee' };
  if (score >= 30) return { label: t.gps.possible,    color: '#f59e0b' };
  return               { label: t.gps.unlikely,      color: '#64748b' };
}

// ─── Leaflet map component (plain Leaflet + useEffect) ────────────────────────
function NauticalMap({ lat, lon, accuracy, savedSpots }) {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);
  const markerRef    = useRef(null);
  const circleRef    = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Fix Leaflet default marker icons broken by Vite
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const center = (lat && lon) ? [lat, lon] : [26.2235, 50.5876];
    const map = L.map(containerRef.current, {
      center,
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    // OpenStreetMap base
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    // OpenSeaMap nautical chart overlay (depth contours, buoys, etc.)
    L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
      attribution: '© OpenSeaMap',
      maxZoom: 18,
      opacity: 0.8,
    }).addTo(map);

    // Saved spot markers
    if (savedSpots) {
      for (const spot of savedSpots) {
        if (!spot.lat || !spot.lon) continue;
        L.marker([spot.lat, spot.lon])
          .bindPopup(`<b>${spot.name}</b><br>${spot.location}`)
          .addTo(map);
      }
    }

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mapRef.current || !lat || !lon) return;
    const map = mapRef.current;
    const pos = [lat, lon];

    // Pulsing cyan dot for user position
    const userIcon = L.divIcon({
      className: '',
      html: `<div style="width:18px;height:18px;border-radius:50%;background:#22d3ee;border:3px solid white;box-shadow:0 0 0 6px rgba(34,211,238,0.25);animation:pulse 2s infinite"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    if (!markerRef.current) {
      markerRef.current = L.marker(pos, { icon: userIcon }).addTo(map).bindPopup('You are here');
    } else {
      markerRef.current.setLatLng(pos);
    }

    if (accuracy) {
      if (!circleRef.current) {
        circleRef.current = L.circle(pos, { radius: accuracy, color: '#22d3ee', fillOpacity: 0.08, weight: 1 }).addTo(map);
      } else {
        circleRef.current.setLatLng(pos).setRadius(accuracy);
      }
    }

    map.setView(pos, map.getZoom(), { animate: true });
  }, [lat, lon, accuracy]);

  return (
    <div ref={containerRef} className="w-full rounded-2xl overflow-hidden" style={{ height: 280 }} />
  );
}

// ─── Fish finder bar ──────────────────────────────────────────────────────────
function FishBar({ species, score, t, isRTL }) {
  const { label, color } = scoreLabel(score, t);
  if (score < 15) return null;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xl w-8 text-center flex-shrink-0">{species.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-300 font-medium">{isRTL ? species.arabic : species.name}</span>
          <span style={{ color }}>{label}</span>
        </div>
        <div className="h-2 bg-white/8 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${score}%`, background: color }} />
        </div>
      </div>
      <span className="text-xs font-bold w-8 text-right flex-shrink-0" style={{ color }}>{score}%</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MarineGPS() {
  const { t, isRTL } = useLang();
  const { savedSpots } = useAppStore();
  const { lat, lon, accuracy, speed, heading, loading, error } = useGeolocation();
  const { todayTide } = useTides();

  const [depth, setDepth]           = useState(null);
  const [depthLoading, setDepthLoading] = useState(false);
  const [depthError, setDepthError] = useState(null);
  const [lastDepthPos, setLastDepthPos] = useState(null);

  const hour = new Date().getHours();
  const tideDirection = todayTide?.chart?.[hour]
    ? (todayTide.chart[Math.min(hour + 1, 23)]?.height > todayTide.chart[hour]?.height ? 'rising' : 'falling')
    : null;

  const loadDepth = useCallback(async (la, lo) => {
    if (!la || !lo) return;
    setDepthLoading(true);
    setDepthError(null);
    try {
      const d = await fetchSeaDepth(la, lo);
      setDepth(d);
      setLastDepthPos({ lat: la, lon: lo, ts: Date.now() });
    } catch (e) {
      setDepthError(e.message);
    } finally {
      setDepthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!lat || !lon) return;
    if (!lastDepthPos) { loadDepth(lat, lon); return; }
    const movedKm = distanceKm(lastDepthPos.lat, lastDepthPos.lon, lat, lon);
    const ageMs   = Date.now() - lastDepthPos.ts;
    // Refetch if moved >200m or >5 min since last fetch
    if (movedKm > 0.2 || ageMs > 5 * 60 * 1000) {
      loadDepth(lat, lon);
    }
  }, [lat, lon, loadDepth, lastDepthPos]);

  const depthCat = depthCategory(depth);
  const scores = SPECIES.map(s => ({ species: s, score: fishScore(s, depth, hour, tideDirection) }))
    .sort((a, b) => b.score - a.score);

  const nearbySpots = savedSpots
    .filter(s => s.lat && s.lon)
    .map(s => ({
      ...s,
      dist: lat && lon ? distanceKm(lat, lon, s.lat, s.lon) : null,
      bearing: lat && lon ? bearingTo(lat, lon, s.lat, s.lon) : null,
    }))
    .sort((a, b) => (a.dist ?? 999) - (b.dist ?? 999))
    .slice(0, 5);

  if (error) {
    return (
      <div className="animate-fade-in">
        <div className="page-header">
          <h1 className="text-2xl font-bold text-white">{t.gps.title}</h1>
        </div>
        <div className="page-content">
          <div className="glass p-8 rounded-2xl text-center space-y-4">
            <AlertTriangle size={44} className="text-amber-400 mx-auto" />
            <div>
              <p className="text-white font-bold text-lg">{t.gps.noGPS}</p>
              <p className="text-slate-400 text-sm mt-1">{error}</p>
            </div>
            <p className="text-slate-500 text-sm">{t.gps.noGPSDesc}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.gps.title}</h1>
            <p className="text-slate-400 text-sm mt-1">{t.gps.subtitle}</p>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium ${
            loading
              ? 'border-slate-600/40 bg-slate-800/50 text-slate-500'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-slate-500' : 'bg-emerald-400 animate-pulse'}`} />
            {loading ? t.gps.acquiring : t.gps.satellite}
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* Map */}
        <NauticalMap lat={lat} lon={lon} accuracy={accuracy} savedSpots={savedSpots} />

        {/* GPS Coordinates */}
        {lat && lon ? (
          <div className="glass p-4 rounded-2xl">
            <p className="label mb-3">{t.gps.coordinates}</p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-slate-500 text-xs mb-0.5">{t.gps.lat}</p>
                <p className="text-white font-mono font-bold">{lat.toFixed(6)}°</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-slate-500 text-xs mb-0.5">{t.gps.lon}</p>
                <p className="text-white font-mono font-bold">{lon.toFixed(6)}°</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-slate-500 text-[10px] mb-0.5">{t.gps.accuracy}</p>
                <p className="text-cyan-400 font-bold text-sm">{accuracy ? `±${Math.round(accuracy)}m` : '—'}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-slate-500 text-[10px] mb-0.5">{t.gps.speed}</p>
                <p className="text-white font-bold text-sm">
                  {speed !== null && speed !== undefined ? `${(speed * 1.944).toFixed(1)} kn` : '—'}
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-slate-500 text-[10px] mb-0.5">{t.gps.heading}</p>
                <p className="text-white font-bold text-sm">
                  {heading !== null && heading !== undefined ? `${Math.round(heading)}° ${bearingLabel(heading)}` : '—'}
                </p>
              </div>
            </div>
            <a
              href={`https://maps.google.com/?q=${lat},${lon}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-1.5 text-cyan-400 text-xs hover:text-cyan-300 transition-colors"
            >
              <MapPin size={11} />{t.gps.openMaps}
            </a>
          </div>
        ) : (
          <div className="glass p-6 rounded-2xl text-center">
            <Navigation size={32} className="text-cyan-400/50 mx-auto mb-2 animate-pulse" />
            <p className="text-slate-400 text-sm">{t.gps.acquiring}</p>
          </div>
        )}

        {/* Sea Depth */}
        <div className="glass p-4 rounded-2xl">
          <div className="flex items-center justify-between mb-3">
            <p className="label">{t.gps.depth}</p>
            {lat && lon && (
              <button
                onClick={() => loadDepth(lat, lon)}
                disabled={depthLoading}
                className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-white/8 transition-colors"
              >
                <RefreshCw size={13} className={depthLoading ? 'animate-spin' : ''} />
              </button>
            )}
          </div>

          {depthLoading ? (
            <div className="text-center py-4">
              <p className="text-slate-500 text-sm animate-pulse">{t.gps.depthFetching}</p>
            </div>
          ) : depthError ? (
            <p className="text-red-400 text-sm">{t.gps.depthError}</p>
          ) : depth === null ? (
            <p className="text-slate-500 text-sm">{lat && lon ? t.gps.notAtSea : t.gps.acquiring}</p>
          ) : depth !== null ? (
            <div className="space-y-3">
              <div className="flex items-end gap-3">
                <div>
                  <p className="text-5xl font-bold" style={{ color: depthCat?.color ?? '#22d3ee' }}>
                    {depth.toFixed(1)}
                    <span className="text-2xl ms-1 font-medium">m</span>
                  </p>
                  <p className="text-sm mt-1" style={{ color: depthCat?.color }}>
                    {depthCat?.icon} {t.gps[depthCat?.key] ?? depthCat?.key}
                  </p>
                </div>
                <div className="flex-1 flex items-end gap-1 h-16 pb-1 ms-4">
                  {[0,5,10,20,30,50,80,100].map((mark, i, arr) => {
                    const prev = arr[i - 1] ?? 0;
                    const isHere = depth >= prev && depth < mark;
                    return (
                      <div key={mark} className="flex-1 flex flex-col justify-end items-center gap-0.5">
                        <div
                          className={`w-full rounded-sm transition-all ${isHere ? 'opacity-100' : 'opacity-30'}`}
                          style={{ height: `${Math.min(100, (mark / 100) * 100)}%`, background: depthCat?.color ?? '#22d3ee' }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-2 text-[10px] text-slate-600 flex-wrap">
                <span>0–5m: Shallow</span>
                <span>·</span>
                <span>5–20m: Medium</span>
                <span>·</span>
                <span>20–50m: Deep</span>
                <span>·</span>
                <span>50m+: Very Deep</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Fish Finder */}
        <div className="glass p-4 rounded-2xl">
          <p className="label mb-0.5">{t.gps.fishFinder}</p>
          <p className="text-slate-500 text-xs mb-4">{t.gps.fishFinderSub}</p>
          {depth === null ? (
            <p className="text-slate-500 text-sm text-center py-2">{t.gps.acquiring}</p>
          ) : (
            <div className="space-y-3">
              {scores.map(({ species, score }) => (
                <FishBar key={species.name} species={species} score={score} t={t} isRTL={isRTL} />
              ))}
            </div>
          )}
          <div className="mt-4 tip-card">
            <span className="text-cyan-400 flex-shrink-0">💡</span>
            <p className="text-slate-400 text-xs">
              Fish finder is based on depth, time of day, and tide direction — not sonar. Use it as a guide, not a guarantee.
            </p>
          </div>
        </div>

        {/* Nearby Spots */}
        {nearbySpots.length > 0 && (
          <div>
            <p className="label mb-2.5">{t.gps.nearbySpots}</p>
            <div className="glass rounded-2xl overflow-hidden divide-y divide-white/5">
              {nearbySpots.map(spot => (
                <div key={spot.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
                    <Anchor size={13} className="text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{spot.name}</p>
                    <p className="text-slate-500 text-xs">{spot.location}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {spot.dist !== null ? (
                      <>
                        <p className="text-cyan-400 font-bold text-sm">{spot.dist.toFixed(1)} {t.gps.km}</p>
                        <p className="text-slate-600 text-[10px]">{bearingLabel(spot.bearing)} {Math.round(spot.bearing)}°</p>
                      </>
                    ) : (
                      <p className="text-slate-600 text-xs">—</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
