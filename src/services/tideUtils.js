// Tide utility helpers — swap implementations when connecting real APIs

export function getTideDirection(chartData, currentHour) {
  if (!chartData || chartData.length < 2) return 'unknown';
  const cur = chartData[Math.min(currentHour, 23)]?.height ?? 1;
  const next = chartData[Math.min(currentHour + 1, 23)]?.height ?? 1;
  return next > cur ? 'rising' : next < cur ? 'falling' : 'steady';
}

export function formatTideHeight(meters, unit = 'meters') {
  if (unit === 'feet') return `${(meters * 3.28084).toFixed(1)} ft`;
  return `${meters.toFixed(1)} m`;
}

export function getNextTideEvent(highs, lows, currentTime = null) {
  const now = currentTime ?? new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  function timeToMin(hhmm) {
    const [h, m] = (hhmm ?? '00:00').split(':').map(Number);
    return h * 60 + (m || 0);
  }

  const allEvents = [
    ...highs.map(h => ({ ...h, type: 'high' })),
    ...lows.map(l => ({ ...l, type: 'low' })),
  ].sort((a, b) => timeToMin(a.time) - timeToMin(b.time));

  const next = allEvents.find(e => timeToMin(e.time) > nowMin);
  return next || allEvents[0];
}

export function getTimeUntilTide(tideTime) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const [h, m] = tideTime.split(':').map(Number);
  const tideMin = h * 60 + m;
  let diff = tideMin - nowMin;
  if (diff < 0) diff += 24 * 60;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function isFishingPrime(chartData, currentHour) {
  if (!chartData) return false;
  const { highs } = extractHighLow(chartData);
  return highs.some(h => {
    const highHour = parseInt(h.time.split(':')[0]);
    return Math.abs(highHour - currentHour) <= 2;
  });
}

function extractHighLow(chartData) {
  const highs = [];
  const lows = [];
  for (let i = 1; i < chartData.length - 1; i++) {
    const p = chartData[i - 1].height;
    const c = chartData[i].height;
    const n = chartData[i + 1].height;
    if (c > p && c > n && c > 1.5) highs.push({ time: chartData[i].time, height: c });
    if (c < p && c < n && c < 0.8) lows.push({ time: chartData[i].time, height: c });
  }
  return { highs, lows };
}

export function getTidePhaseDescription(status) {
  const map = {
    'High Tide': 'Water is at its highest — fish move into shallower areas',
    'Low Tide': 'Water is at its lowest — fish retreat to deeper channels',
    'Incoming Tide': 'Rising tide pushes baitfish onto flats — ideal for feeding',
    'Outgoing Tide': 'Tide pulling back — fish ambush bait in channels and gutters',
    'Mid Tide': 'Transitional phase — activity variable',
  };
  return map[status] || 'Tidal movement in progress';
}

export function getChartDomain(chartData) {
  if (!chartData?.length) return [0, 3];
  const heights = chartData.map(d => d.height);
  const min = Math.max(0, Math.min(...heights) - 0.2);
  const max = Math.max(...heights) + 0.2;
  return [Math.round(min * 10) / 10, Math.round(max * 10) / 10];
}
