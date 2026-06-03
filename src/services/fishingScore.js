// Fishing score engine — structured for easy real-API integration later
// Max points: tide(30) + wind(25) + moon(15) + rain(15) + waves(10) + timeOfDay(5) = 100

function timeToMinutes(hhmm) {
  if (!hhmm) return 0;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function scoreTide(tideData, currentHour) {
  if (!tideData || !tideData.highs) {
    return { points: 15, label: 'Tide data unavailable', positive: true };
  }

  const nowMin = currentHour * 60;
  let closestHighMin = Infinity;
  let closestHighTime = null;

  tideData.highs.forEach(h => {
    const diff = Math.abs(timeToMinutes(h.time) - nowMin);
    if (diff < closestHighMin) {
      closestHighMin = diff;
      closestHighTime = h.time;
    }
  });

  // Current height from chart
  const chartPoint = tideData.chart?.[Math.min(currentHour, 23)];
  const nextPoint = tideData.chart?.[Math.min(currentHour + 1, 23)];
  const isRising = nextPoint && nextPoint.height > (chartPoint?.height ?? 0);

  let points = 0;
  let label = '';

  if (closestHighMin <= 90) {
    points = 30;
    label = `Prime window — near high tide (${closestHighTime})`;
  } else if (closestHighMin <= 180) {
    points = 24;
    label = `Good tide window — approaching high tide`;
  } else if (closestHighMin <= 360) {
    points = 16;
    label = isRising ? 'Tide rising — improving' : 'Tide falling — average';
  } else {
    points = 8;
    label = 'Far from high tide — slow period';
  }

  if (isRising && points < 30) {
    points = Math.min(30, points + 4);
    label += ', incoming tide';
  }

  return { points, label, positive: points >= 16 };
}

function scoreWind(windSpeed) {
  let points = 0;
  let label = '';
  let warning = null;

  if (windSpeed <= 10) {
    points = 25;
    label = 'Calm winds — ideal conditions';
  } else if (windSpeed <= 20) {
    points = 20;
    label = 'Light breeze — still comfortable';
  } else if (windSpeed <= 30) {
    points = 12;
    label = 'Moderate wind — manageable on shore';
    warning = 'Wind may make casting harder. Heavier sinkers recommended.';
  } else if (windSpeed <= 40) {
    points = 5;
    label = 'Strong wind — challenging conditions';
    warning = `Strong winds (${windSpeed} km/h) — boat fishing not advised.`;
  } else {
    points = 0;
    label = 'Very strong wind — dangerous';
    warning = `Dangerous wind speed (${windSpeed} km/h). Avoid fishing.`;
  }

  return { points, label, warning, positive: points >= 16 };
}

function scoreMoon(moonPhase, moonBonus) {
  const bonus = moonBonus ?? 8;
  const label =
    moonPhase === 'Full Moon' ? 'Full moon — fish are highly active'
    : moonPhase === 'New Moon' ? 'New moon — excellent for night fishing'
    : moonPhase?.includes('Gibbous') ? `${moonPhase} — good moon influence`
    : `${moonPhase} — moderate influence`;

  return { points: bonus, label, positive: bonus >= 10 };
}

function scoreRain(rainChance) {
  let points = 0;
  let label = '';
  let warning = null;

  if (rainChance <= 10) {
    points = 15;
    label = 'Clear skies — great visibility';
  } else if (rainChance <= 25) {
    points = 12;
    label = 'Mostly clear — light chance of showers';
  } else if (rainChance <= 50) {
    points = 7;
    label = `${rainChance}% rain chance — bring rain gear`;
    warning = 'Rain likely — waterproof clothing recommended.';
  } else if (rainChance <= 75) {
    points = 3;
    label = `${rainChance}% rain chance — poor conditions`;
    warning = `Heavy rain expected (${rainChance}% chance). Shore fishing difficult.`;
  } else {
    points = 0;
    label = 'Heavy rain expected — avoid outdoor fishing';
    warning = `Very high rain chance (${rainChance}%). Not recommended for fishing.`;
  }

  return { points, label, warning, positive: points >= 10 };
}

function scoreWaves(waveHeight) {
  let points = 0;
  let label = '';
  let warning = null;

  if (!waveHeight) return { points: 8, label: 'Wave data unavailable', warning: null, positive: true };

  if (waveHeight <= 0.4) {
    points = 10;
    label = 'Glassy conditions — calm seas';
  } else if (waveHeight <= 0.8) {
    points = 9;
    label = `${waveHeight}m swell — comfortable on boats`;
  } else if (waveHeight <= 1.2) {
    points = 6;
    label = `${waveHeight}m swell — manageable`;
  } else if (waveHeight <= 1.8) {
    points = 3;
    label = `${waveHeight}m swell — rough conditions`;
    warning = `Rough seas (${waveHeight}m). Small boat and kayak fishing not recommended.`;
  } else {
    points = 0;
    label = `${waveHeight}m swell — dangerous`;
    warning = `Dangerous swell (${waveHeight}m). No boat fishing. Shore only with caution.`;
  }

  return { points, label, warning, positive: points >= 6 };
}

function scoreTimeOfDay(currentHour, sunriseMinutes = 374, sunsetMinutes = 1123) {
  const nowMin = currentHour * 60;
  let points = 0;
  let label = '';

  const distFromSunrise = Math.abs(nowMin - sunriseMinutes);
  const distFromSunset = Math.abs(nowMin - sunsetMinutes);

  if (distFromSunrise <= 60) {
    points = 5;
    label = 'Golden hour at sunrise — peak feeding time';
  } else if (distFromSunset <= 60) {
    points = 5;
    label = 'Golden hour at sunset — peak feeding time';
  } else if (nowMin >= sunriseMinutes && nowMin <= sunsetMinutes) {
    const midDay = (sunriseMinutes + sunsetMinutes) / 2;
    points = Math.abs(nowMin - midDay) > 180 ? 4 : 2;
    label = points >= 4 ? 'Active daytime period' : 'Midday — slowest feeding window';
  } else {
    points = 3;
    label = 'Night fishing — predators more active near structure';
  }

  return { points, label, positive: points >= 4 };
}

export function calculateFishingScore({ tideData, weather, currentHour }) {
  const hour = currentHour ?? new Date().getHours();

  const tide = scoreTide(tideData, hour);
  const wind = scoreWind(weather?.windSpeed ?? 15);
  const moon = scoreMoon(weather?.moonPhase, weather?.moonFishingBonus);
  const rain = scoreRain(weather?.rainChance ?? 10);
  const waves = scoreWaves(weather?.waveHeight);
  const time = scoreTimeOfDay(hour, weather?.sunriseMinutes, weather?.sunsetMinutes);

  const raw = tide.points + wind.points + moon.points + rain.points + waves.points + time.points;
  const score = Math.min(100, Math.max(0, raw));

  const warnings = [wind.warning, rain.warning, waves.warning].filter(Boolean);
  const positives = [tide, wind, moon, rain, waves, time].filter(f => f.positive);
  const negatives = [tide, wind, moon, rain, waves, time].filter(f => !f.positive);

  return {
    score,
    label: getScoreLabel(score),
    verdict: getVerdict(score),
    verdictMessage: getVerdictMessage(score),
    explanation: generateExplanation(score, tide, wind, moon, rain, waves, time, weather),
    warnings,
    factors: [
      { name: 'Tide',       points: tide.points,  max: 30, label: tide.label,  positive: tide.positive },
      { name: 'Wind',       points: wind.points,  max: 25, label: wind.label,  positive: wind.positive },
      { name: 'Moon',       points: moon.points,  max: 15, label: moon.label,  positive: moon.positive },
      { name: 'Rain',       points: rain.points,  max: 15, label: rain.label,  positive: rain.positive },
      { name: 'Waves',      points: waves.points, max: 10, label: waves.label, positive: waves.positive },
      { name: 'Time of Day',points: time.points,  max: 5,  label: time.label,  positive: time.positive },
    ],
  };
}

export function getScoreLabel(score) {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Average';
  return 'Poor';
}

export function getScoreColor(score) {
  if (score >= 85) return '#10b981';
  if (score >= 70) return '#22d3ee';
  if (score >= 50) return '#f59e0b';
  return '#ef4444';
}

export function getScoreTextClass(score) {
  if (score >= 85) return 'text-emerald-400';
  if (score >= 70) return 'text-cyan-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-red-400';
}

export function getScoreBgClass(score) {
  if (score >= 85) return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400';
  if (score >= 70) return 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400';
  if (score >= 50) return 'bg-amber-500/15 border-amber-500/30 text-amber-400';
  return 'bg-red-500/15 border-red-500/30 text-red-400';
}

export function getVerdict(score) {
  if (score >= 85) return 'Go for it';
  if (score >= 70) return 'Could be decent';
  if (score >= 50) return 'Not the best time';
  return 'Avoid fishing';
}

export function getVerdictMessage(score) {
  if (score >= 85) return "Conditions are excellent. Get your gear and go — fish are active.";
  if (score >= 70) return "Decent chance of a good session. Worth heading out with realistic expectations.";
  if (score >= 50) return "Conditions are marginal. You may catch something but don't expect peak action.";
  return "Conditions are against you right now. Better to wait for a better window.";
}

function generateExplanation(score, tide, wind, moon, rain, waves, time, weather) {
  const parts = [];

  if (tide.positive) {
    parts.push(`Tide is working in your favour — ${tide.label.toLowerCase()}.`);
  } else {
    parts.push(`Tide timing is not ideal right now — ${tide.label.toLowerCase()}.`);
  }

  if (wind.positive) {
    parts.push(`Wind is calm at ${weather?.windSpeed ?? '—'} km/h, making conditions comfortable.`);
  } else {
    parts.push(`Wind at ${weather?.windSpeed ?? '—'} km/h may be challenging — ${wind.label.toLowerCase()}.`);
  }

  if (time.positive) {
    parts.push(`${time.label} — fish tend to feed more actively.`);
  }

  if (moon.positive) {
    parts.push(`${moon.label}.`);
  }

  if (!rain.positive) {
    parts.push(`Rain chance is ${weather?.rainChance ?? '—'}% — plan accordingly.`);
  }

  return parts.join(' ');
}

// Generate best fishing time windows for a given day
export function getBestFishingWindows(tideData, weather) {
  const windows = [];
  const chart = tideData?.chart ?? [];

  // Find tide high points and define windows around them
  tideData?.highs?.forEach(high => {
    const highMin = high.time ? parseInt(high.time.split(':')[0]) : 6;
    const startH = Math.max(0, highMin - 2);
    const endH = Math.min(23, highMin + 2);
    const score = calculateFishingScore({ tideData, weather, currentHour: highMin });

    windows.push({
      start: `${String(startH).padStart(2, '0')}:00`,
      end: `${String(endH).padStart(2, '0')}:00`,
      score: score.score,
      label: score.label,
      reason: `High tide at ${high.time} (${high.height}m) — prime feeding window`,
      icon: 'tide',
    });
  });

  // Add sunrise window
  windows.push({
    start: '05:45',
    end: '07:30',
    score: 72,
    label: 'Good',
    reason: 'Sunrise golden hour — fish move into shallows to feed',
    icon: 'sunrise',
  });

  // Add sunset window
  windows.push({
    start: '17:00',
    end: '18:45',
    score: 68,
    label: 'Good',
    reason: 'Sunset golden hour — second daily feeding peak',
    icon: 'sunset',
  });

  // Sort by score
  return windows.sort((a, b) => b.score - a.score).slice(0, 4);
}
