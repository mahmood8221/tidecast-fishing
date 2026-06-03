// Weather + environmental data — replace with Open-Meteo Marine / Stormglass / OpenWeatherMap

const MOON_PHASES = [
  { name: 'New Moon',        illumination: 0,   fishingBonus: 12, icon: 'new' },
  { name: 'Waxing Crescent', illumination: 20,  fishingBonus: 7,  icon: 'waxing-crescent' },
  { name: 'First Quarter',   illumination: 50,  fishingBonus: 9,  icon: 'first-quarter' },
  { name: 'Waxing Gibbous',  illumination: 75,  fishingBonus: 12, icon: 'waxing-gibbous' },
  { name: 'Full Moon',       illumination: 100, fishingBonus: 15, icon: 'full' },
  { name: 'Waning Gibbous',  illumination: 75,  fishingBonus: 12, icon: 'waning-gibbous' },
  { name: 'Last Quarter',    illumination: 50,  fishingBonus: 9,  icon: 'last-quarter' },
  { name: 'Waning Crescent', illumination: 20,  fishingBonus: 7,  icon: 'waning-crescent' },
];

function getMoonPhase(dayOffset = 0) {
  const today = new Date();
  // Approximate: lunar cycle ~29.5 days; use day of month as proxy
  const dayOfCycle = (today.getDate() + dayOffset + 14) % 30;
  const phaseIndex = Math.floor(dayOfCycle / 30 * 8) % 8;
  return MOON_PHASES[phaseIndex];
}

const CONDITIONS = [
  'Clear', 'Partly Cloudy', 'Mostly Cloudy', 'Overcast', 'Hazy', 'Breezy & Clear',
];

const WIND_DIRECTIONS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

function generateDayWeather(dayOffset = 0, seed = 0) {
  // Deterministic pseudo-random based on day
  const r = (n) => {
    const x = Math.sin(seed + dayOffset * 17 + n) * 10000;
    return x - Math.floor(x);
  };

  const conditionIndex = Math.floor(r(1) * CONDITIONS.length);
  const windDirIndex = Math.floor(r(2) * WIND_DIRECTIONS.length);
  const baseWind = 8 + r(3) * 22;
  const gustMult = 1.2 + r(4) * 0.6;
  const waveH = 0.3 + r(5) * 1.4;
  const rainChance = Math.floor(r(6) * 50);
  const temp = Math.floor(27 + r(7) * 9);
  const humidity = Math.floor(55 + r(8) * 30);
  const moon = getMoonPhase(dayOffset);

  return {
    condition: CONDITIONS[conditionIndex],
    temperature: temp,
    feelsLike: temp + Math.floor(r(9) * 4 - 1),
    humidity,
    windSpeed: Math.round(baseWind),
    windGust: Math.round(baseWind * gustMult),
    windDirection: WIND_DIRECTIONS[windDirIndex],
    windDegrees: windDirIndex * 22.5,
    waveHeight: Math.round(waveH * 10) / 10,
    wavePeriod: Math.round(6 + r(10) * 5),
    rainChance,
    uvIndex: Math.floor(5 + r(11) * 6),
    visibility: Math.floor(8 + r(12) * 12),
    pressure: Math.floor(1008 + r(13) * 12),
    moonPhase: moon.name,
    moonIllumination: moon.illumination,
    moonFishingBonus: moon.fishingBonus,
    moonIcon: moon.icon,
    // Bahrain ~26°N — May/June approximate times
    sunrise: '05:12',
    sunset: '18:46',
    sunriseMinutes: 312,
    sunsetMinutes: 1126,
  };
}

export function getWeeklyWeather() {
  const today = new Date();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    return {
      dayOffset: i,
      date: date.toISOString().split('T')[0],
      dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayNames[date.getDay()],
      dateLabel: `${date.getDate()} ${monthNames[date.getMonth()]}`,
      ...generateDayWeather(i, 42),
    };
  });
}

export const WEEKLY_WEATHER = getWeeklyWeather();
export const CURRENT_WEATHER = WEEKLY_WEATHER[0];
