/**
 * Tide data — WorldTides API v3  (worldtides.info)
 *
 * Free tier: 1,000 API points/month. A 7-day request costs ~14 points,
 * giving ~70 refreshes/month. With a 24-hour cache that's plenty.
 *
 * GET https://www.worldtides.info/api/v3
 *   ?heights&extremes
 *   &lat=26.2235&lon=50.5876
 *   &date=YYYY-MM-DD          ← today's date
 *   &days=7
 *   &step=3600                ← hourly heights
 *   &datum=LAT                ← heights above Lowest Astronomical Tide
 *   &key=YOUR_KEY
 *
 * If no API key is stored, the app falls back to the mathematical
 * semi-diurnal model from mockTides.js (still realistic for Bahrain).
 */

import { generateDayTideChart } from '../data/mockTides.js';

const LAT   = 26.2235;
const LON   = 50.5876;
const TZ    = 'Asia/Bahrain'; // UTC+3, no DST

// ─── Helpers ──────────────────────────────────────────────────────────────────
function tsToLocalHHMM(unixSec) {
  return new Date(unixSec * 1000).toLocaleTimeString('en-GB', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function tsToLocalDate(unixSec) {
  return new Date(unixSec * 1000).toLocaleDateString('en-CA', {
    timeZone: TZ,
  }); // → "YYYY-MM-DD"
}

function tsToLocalHour(unixSec) {
  return parseInt(
    new Date(unixSec * 1000).toLocaleTimeString('en-US', {
      timeZone: TZ,
      hour: 'numeric',
      hour12: false,
    }),
    10,
  );
}

// ─── Transform WorldTides response → app format ───────────────────────────────
function buildWeeklyFromAPI(rawHeights, rawExtremes) {
  const today = new Date();
  const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  // Group hourly heights by local date
  const byDate = {};
  for (const point of rawHeights) {
    const d = tsToLocalDate(point.dt);
    if (!byDate[d]) byDate[d] = [];
    byDate[d].push(point);
  }

  // Group extremes by local date
  const extremesByDate = {};
  for (const ex of rawExtremes) {
    const d = tsToLocalDate(ex.dt);
    if (!extremesByDate[d]) extremesByDate[d] = [];
    extremesByDate[d].push(ex);
  }

  const result = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateStr = date.toLocaleDateString('en-CA', { timeZone: TZ });

    const points    = byDate[dateStr] ?? [];
    const extremes  = extremesByDate[dateStr] ?? [];

    // Build 24-slot chart array (fill gaps with linear interp)
    const chart = Array.from({ length: 24 }, (_, h) => {
      const match = points.find(p => tsToLocalHour(p.dt) === h);
      return {
        time:   `${String(h).padStart(2, '0')}:00`,
        hour:   h,
        height: match ? Math.round(match.height * 100) / 100 : null,
      };
    });

    // Fill any null slots with linear interpolation
    for (let h = 0; h < 24; h++) {
      if (chart[h].height !== null) continue;
      const prev = [...chart.slice(0, h)].reverse().find(c => c.height !== null);
      const next = chart.slice(h + 1).find(c => c.height !== null);
      if (prev && next) {
        const span = next.hour - prev.hour;
        const frac = (h - prev.hour) / span;
        chart[h].height = Math.round((prev.height + frac * (next.height - prev.height)) * 100) / 100;
      } else if (prev) {
        chart[h].height = prev.height;
      } else if (next) {
        chart[h].height = next.height;
      } else {
        chart[h].height = 1.0;
      }
    }

    const highs = extremes
      .filter(e => e.type === 'High')
      .map(e => ({ time: tsToLocalHHMM(e.dt), height: Math.round(e.height * 100) / 100 }));
    const lows = extremes
      .filter(e => e.type === 'Low')
      .map(e => ({ time: tsToLocalHHMM(e.dt), height: Math.round(e.height * 100) / 100 }));

    const heights = chart.map(c => c.height);

    result.push({
      dayOffset:  i,
      date:       dateStr,
      dayName:    i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY_NAMES[date.getDay()],
      dateLabel:  `${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`,
      chart,
      highs:      highs.length ? highs : fallbackHighs(i),
      lows:       lows.length  ? lows  : fallbackLows(i),
      maxHeight:  Math.max(...heights),
      minHeight:  Math.min(...heights),
      source:     'live',
    });
  }

  return result;
}

// Fallback in case a day has no extremes in the API response
function fallbackHighs(dayOffset) {
  const base = 6 + dayOffset;
  return [
    { time: `${String(base % 24).padStart(2,'0')}:20`, height: 1.8 },
    { time: `${String((base + 12) % 24).padStart(2,'0')}:45`, height: 2.0 },
  ];
}
function fallbackLows(dayOffset) {
  const base = 0 + dayOffset;
  return [
    { time: `${String(base % 24).padStart(2,'0')}:10`, height: 0.3 },
    { time: `${String((base + 12) % 24).padStart(2,'0')}:30`, height: 0.4 },
  ];
}

// ─── WorldTides API call ──────────────────────────────────────────────────────
async function fetchWorldTides(apiKey) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ });
  const params = new URLSearchParams({
    heights:  '',
    extremes: '',
    lat:      LAT,
    lon:      LON,
    date:     today,
    days:     7,
    step:     3600,
    datum:    'LAT',
    key:      apiKey,
  });
  // WorldTides uses params without values for flags like ?heights
  const url = `https://www.worldtides.info/api/v3?heights&extremes&lat=${LAT}&lon=${LON}&date=${today}&days=7&step=3600&datum=LAT&key=${apiKey}`;

  const res = await fetch(url);
  const json = await res.json();

  if (!res.ok || json.status >= 400) {
    throw new Error(json.error ?? `WorldTides API: HTTP ${res.status}`);
  }
  return json;
}

// ─── Mathematical fallback (from mockTides.js) ────────────────────────────────
function buildMathTides() {
  const today = new Date();
  const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const chart = generateDayTideChart(i);

    // Extract highs/lows from chart
    const highs = [], lows = [];
    for (let h = 1; h < chart.length - 1; h++) {
      const p = chart[h - 1].height, c = chart[h].height, n = chart[h + 1].height;
      if (c > p && c > n && c > 1.5) highs.push({ time: chart[h].time, height: c });
      if (c < p && c < n && c < 0.8) lows.push({ time: chart[h].time, height: c });
    }

    return {
      dayOffset:  i,
      date:       date.toLocaleDateString('en-CA', { timeZone: TZ }),
      dayName:    i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY_NAMES[date.getDay()],
      dateLabel:  `${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`,
      chart,
      highs:      highs.length ? highs : fallbackHighs(i),
      lows:       lows.length  ? lows  : fallbackLows(i),
      maxHeight:  Math.max(...chart.map(c => c.height)),
      minHeight:  Math.min(...chart.map(c => c.height)),
      source:     'math',
    };
  });
}

// ─── Public entry point ───────────────────────────────────────────────────────
export async function fetchTideData(apiKey) {
  if (!apiKey?.trim()) {
    return { tides: buildMathTides(), source: 'math' };
  }

  const raw = await fetchWorldTides(apiKey.trim());
  const tides = buildWeeklyFromAPI(raw.heights ?? [], raw.extremes ?? []);
  return { tides, source: 'live' };
}
