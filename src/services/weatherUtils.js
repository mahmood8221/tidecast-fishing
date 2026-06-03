// Weather formatting helpers

export function formatWindSpeed(speed, unit = 'kmh') {
  if (unit === 'knots') return `${Math.round(speed * 0.539957)} kn`;
  return `${speed} km/h`;
}

export function formatTemperature(temp, unit = 'celsius') {
  if (unit === 'fahrenheit') return `${Math.round(temp * 9 / 5 + 32)}°F`;
  return `${temp}°C`;
}

export function formatWaveHeight(meters, unit = 'meters') {
  if (unit === 'feet') return `${(meters * 3.28084).toFixed(1)} ft`;
  return `${meters.toFixed(1)} m`;
}

export function getWindDescription(speed) {
  if (speed <= 5)  return 'Calm';
  if (speed <= 11) return 'Light Breeze';
  if (speed <= 19) return 'Gentle Breeze';
  if (speed <= 28) return 'Moderate Breeze';
  if (speed <= 38) return 'Fresh Breeze';
  if (speed <= 49) return 'Strong Breeze';
  if (speed <= 61) return 'Near Gale';
  return 'Gale+';
}

export function getConditionIcon(condition) {
  if (!condition) return '🌤️';
  const c = condition.toLowerCase();
  if (c.includes('thunder') || c.includes('storm')) return '⛈️';
  if (c.includes('heavy rain') || c.includes('downpour')) return '🌧️';
  if (c.includes('rain') || c.includes('shower')) return '🌦️';
  if (c.includes('fog') || c.includes('mist')) return '🌫️';
  if (c.includes('overcast') || c.includes('mostly cloudy')) return '☁️';
  if (c.includes('partly') || c.includes('few clouds')) return '⛅';
  if (c.includes('hazy') || c.includes('dust')) return '🌪️';
  if (c.includes('breezy') || c.includes('windy')) return '💨';
  if (c.includes('clear') || c.includes('sunny')) return '☀️';
  return '🌤️';
}

export function getMoonSymbol(phaseIcon) {
  const map = {
    'new':             '🌑',
    'waxing-crescent': '🌒',
    'first-quarter':   '🌓',
    'waxing-gibbous':  '🌔',
    'full':            '🌕',
    'waning-gibbous':  '🌖',
    'last-quarter':    '🌗',
    'waning-crescent': '🌘',
  };
  return map[phaseIcon] || '🌕';
}

export function getWindArrowStyle(degrees) {
  return { transform: `rotate(${degrees}deg)` };
}

export function getRainClass(chance) {
  if (chance <= 20) return 'text-emerald-400';
  if (chance <= 50) return 'text-amber-400';
  return 'text-red-400';
}

export function getUVLabel(uv) {
  if (uv <= 2)  return { label: 'Low',      color: 'text-green-400' };
  if (uv <= 5)  return { label: 'Moderate', color: 'text-yellow-400' };
  if (uv <= 7)  return { label: 'High',     color: 'text-orange-400' };
  if (uv <= 10) return { label: 'Very High',color: 'text-red-400' };
  return { label: 'Extreme', color: 'text-purple-400' };
}

export function getWaveCategory(height) {
  if (height < 0.3) return { label: 'Glassy',   safe: true,  color: 'text-emerald-400' };
  if (height < 0.8) return { label: 'Calm',     safe: true,  color: 'text-emerald-400' };
  if (height < 1.2) return { label: 'Light',    safe: true,  color: 'text-cyan-400' };
  if (height < 1.8) return { label: 'Moderate', safe: false, color: 'text-amber-400' };
  if (height < 2.5) return { label: 'Rough',    safe: false, color: 'text-red-400' };
  return { label: 'Dangerous', safe: false, color: 'text-red-500' };
}

export function getSafetyLevel(weather) {
  const { windSpeed, waveHeight, rainChance } = weather ?? {};
  let issues = [];
  if (windSpeed > 40) issues.push('Dangerous wind speed');
  else if (windSpeed > 30) issues.push('High wind — boat caution');
  if (waveHeight > 2.0) issues.push('Dangerous swell height');
  else if (waveHeight > 1.5) issues.push('Rough seas — small crafts avoid');
  if (rainChance > 70) issues.push('Heavy rain expected');

  if (issues.length === 0) return { level: 'Safe', color: 'text-emerald-400', issues: [] };
  if (issues.length === 1) return { level: 'Caution', color: 'text-amber-400', issues };
  return { level: 'Unsafe', color: 'text-red-400', issues };
}
