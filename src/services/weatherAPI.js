/**
 * Live weather data — Open-Meteo (free, no API key)
 *
 * Weather:  https://api.open-meteo.com/v1/forecast
 * Marine:   https://marine-api.open-meteo.com/v1/marine
 * Moon phase is calculated locally — no extra API needed.
 *
 * To swap for Stormglass / OpenWeatherMap / WorldTides:
 *   replace fetchOpenMeteoWeather() / fetchOpenMeteoMarine() and keep
 *   buildDayRecord() + the return shape identical.
 */

// Bahrain coords
const LAT = 26.2235;
const LON = 50.5876;

// ─── WMO weather code → readable string ───────────────────────────────────────
const WMO = {
  0: 'Clear', 1: 'Mostly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
  45: 'Foggy', 48: 'Icy Fog',
  51: 'Light Drizzle', 53: 'Drizzle', 55: 'Heavy Drizzle',
  61: 'Light Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
  71: 'Light Snow', 73: 'Snowfall', 75: 'Heavy Snowfall', 77: 'Snow Grains',
  80: 'Light Showers', 81: 'Showers', 82: 'Heavy Showers',
  85: 'Snow Showers', 86: 'Heavy Snow Showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with Hail', 99: 'Thunderstorm with Hail',
};
const wmoLabel = (code) => WMO[code] ?? 'Partly Cloudy';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function degreesToCompass(deg) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round((deg ?? 0) / 22.5) % 16];
}

// "2026-05-25T05:12" → "05:12"
function isoToHHMM(iso) {
  if (!iso) return '05:12';
  return (iso.split('T')[1] ?? '05:12').substring(0, 5);
}

function hhmmToMinutes(hhmm) {
  const [h, m] = (hhmm ?? '05:12').split(':').map(Number);
  return h * 60 + m;
}

// ─── Moon phase (Jean Meeus, simplified Julian Day method) ────────────────────
const MOON_PHASES = [
  { name: 'New Moon',        icon: 'new',             fishingBonus: 12 },
  { name: 'Waxing Crescent', icon: 'waxing-crescent', fishingBonus: 7  },
  { name: 'First Quarter',   icon: 'first-quarter',   fishingBonus: 9  },
  { name: 'Waxing Gibbous',  icon: 'waxing-gibbous',  fishingBonus: 12 },
  { name: 'Full Moon',       icon: 'full',            fishingBonus: 15 },
  { name: 'Waning Gibbous',  icon: 'waning-gibbous',  fishingBonus: 12 },
  { name: 'Last Quarter',    icon: 'last-quarter',    fishingBonus: 9  },
  { name: 'Waning Crescent', icon: 'waning-crescent', fishingBonus: 7  },
];

export function computeMoonPhase(date = new Date()) {
  const SYNODIC = 29.53058853;
  let y = date.getFullYear();
  let m = date.getMonth() + 1;
  const d = date.getDate();
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const JD = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  let age = (JD - 2451549.5) % SYNODIC;
  if (age < 0) age += SYNODIC;
  const illumination = Math.round((1 - Math.cos((age / SYNODIC) * 2 * Math.PI)) / 2 * 100);
  const idx =
    age < 1.85  ? 0 :
    age < 7.38  ? 1 :
    age < 9.22  ? 2 :
    age < 14.77 ? 3 :
    age < 16.61 ? 4 :
    age < 23.50 ? 5 :
    age < 25.34 ? 6 : 7;
  return { ...MOON_PHASES[idx], illumination };
}

// ─── API fetches ──────────────────────────────────────────────────────────────
async function fetchOpenMeteoWeather() {
  const params = new URLSearchParams({
    latitude: LAT,
    longitude: LON,
    current: [
      'temperature_2m', 'relative_humidity_2m', 'apparent_temperature',
      'precipitation_probability', 'weather_code', 'cloud_cover',
      'pressure_msl', 'wind_speed_10m', 'wind_direction_10m',
      'wind_gusts_10m', 'uv_index', 'visibility',
    ].join(','),
    daily: [
      'weather_code', 'temperature_2m_max', 'temperature_2m_min',
      'apparent_temperature_max', 'sunrise', 'sunset',
      'precipitation_probability_max', 'uv_index_max',
      'wind_speed_10m_max', 'wind_gusts_10m_max', 'wind_direction_10m_dominant',
    ].join(','),
    timezone: 'Asia/Bahrain',
    forecast_days: 7,
    wind_speed_unit: 'kmh',
    temperature_unit: 'celsius',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo weather: HTTP ${res.status}`);
  return res.json();
}

async function fetchOpenMeteoMarine() {
  const params = new URLSearchParams({
    latitude: LAT,
    longitude: LON,
    current: ['wave_height', 'wave_direction', 'wave_period'].join(','),
    daily: ['wave_height_max'].join(','),
    timezone: 'Asia/Bahrain',
    forecast_days: 7,
  });
  const res = await fetch(`https://marine-api.open-meteo.com/v1/marine?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo marine: HTTP ${res.status}`);
  return res.json();
}

// ─── Transform raw API response → app data format ─────────────────────────────
function buildDayRecord(i, wx, marine) {
  const today = new Date();
  const date = new Date(today);
  date.setDate(today.getDate() + i);

  const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const d = wx.daily;
  const c = wx.current;

  const sunrise = isoToHHMM(d.sunrise?.[i]);
  const sunset  = isoToHHMM(d.sunset?.[i]);

  // Marine: Arabian Gulf daily max wave, or current if i=0, else 0.5m default
  const waveHeight =
    i === 0 && marine?.current?.wave_height != null
      ? marine.current.wave_height
      : marine?.daily?.wave_height_max?.[i] ?? 0.5;

  const wavePeriod =
    i === 0 && marine?.current?.wave_period != null
      ? marine.current.wave_period
      : 7;

  const windSpeed   = Math.round(i === 0 ? (c?.wind_speed_10m  ?? d.wind_speed_10m_max?.[i]  ?? 15) : (d.wind_speed_10m_max?.[i]  ?? 15));
  const windGust    = Math.round(i === 0 ? (c?.wind_gusts_10m  ?? d.wind_gusts_10m_max?.[i]  ?? 20) : (d.wind_gusts_10m_max?.[i]  ?? 20));
  const windDegrees = Math.round(i === 0 ? (c?.wind_direction_10m ?? d.wind_direction_10m_dominant?.[i] ?? 22) : (d.wind_direction_10m_dominant?.[i] ?? 22));

  const temperature = Math.round(i === 0 ? (c?.temperature_2m ?? d.temperature_2m_max?.[i] ?? 34) : (d.temperature_2m_max?.[i] ?? 34));
  const feelsLike   = Math.round(i === 0 ? (c?.apparent_temperature ?? temperature + 2) : (d.apparent_temperature_max?.[i] ?? temperature + 2));
  const rainChance  = Math.round(i === 0 ? (c?.precipitation_probability ?? d.precipitation_probability_max?.[i] ?? 5) : (d.precipitation_probability_max?.[i] ?? 5));
  const uvIndex     = Math.round(i === 0 ? (c?.uv_index ?? d.uv_index_max?.[i] ?? 8) : (d.uv_index_max?.[i] ?? 8));
  const humidity    = Math.round(i === 0 ? (c?.relative_humidity_2m ?? 65) : 65);
  const visibility  = Math.round((i === 0 ? (c?.visibility ?? 10000) : 10000) / 1000);
  const pressure    = Math.round(i === 0 ? (c?.pressure_msl ?? 1010) : 1010);
  const wmoCode     = i === 0 ? (c?.weather_code ?? d.weather_code?.[i]) : d.weather_code?.[i];

  const moon = computeMoonPhase(date);

  return {
    dayOffset: i,
    date: date.toISOString().split('T')[0],
    dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAYS[date.getDay()],
    dateLabel: `${date.getDate()} ${MONTHS[date.getMonth()]}`,
    condition: wmoLabel(wmoCode),
    temperature,
    feelsLike,
    humidity,
    windSpeed,
    windGust,
    windDirection: degreesToCompass(windDegrees),
    windDegrees,
    waveHeight: Math.round(waveHeight * 10) / 10,
    wavePeriod: Math.round(wavePeriod),
    rainChance,
    uvIndex,
    visibility,
    pressure,
    moonPhase: moon.name,
    moonIllumination: moon.illumination,
    moonFishingBonus: moon.fishingBonus,
    moonIcon: moon.icon,
    sunrise,
    sunset,
    sunriseMinutes: hhmmToMinutes(sunrise),
    sunsetMinutes:  hhmmToMinutes(sunset),
  };
}

// ─── Public entry point ───────────────────────────────────────────────────────
export async function fetchAllConditions() {
  // Marine is allowed to fail — Arabian Gulf coverage is good but not guaranteed
  const [wxResult, marineResult] = await Promise.allSettled([
    fetchOpenMeteoWeather(),
    fetchOpenMeteoMarine(),
  ]);

  if (wxResult.status === 'rejected') {
    throw new Error(wxResult.reason?.message ?? 'Weather fetch failed');
  }

  const wx     = wxResult.value;
  const marine = marineResult.status === 'fulfilled' ? marineResult.value : null;

  const weekly  = Array.from({ length: 7 }, (_, i) => buildDayRecord(i, wx, marine));
  const current = weekly[0];

  return { current, weekly, marineAvailable: marineResult.status === 'fulfilled' };
}
