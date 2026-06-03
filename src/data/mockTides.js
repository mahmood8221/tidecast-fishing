// Tide data service — replace with WorldTides / NOAA / Stormglass API
// Semi-diurnal tide model: ~2 highs and 2 lows per day

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Generates 24 hourly tide heights for a day offset from today
export function generateDayTideChart(dayOffset = 0) {
  const data = [];
  // Period ~12.42 hours; shift phase by day
  const phaseShift = 3.2 + dayOffset * 0.83;
  for (let hour = 0; hour < 24; hour++) {
    const period = 12.42;
    const height1 = 1.15 + 1.05 * Math.sin((2 * Math.PI * (hour - phaseShift)) / period);
    const height2 = 0.15 * Math.sin((2 * Math.PI * (hour - phaseShift)) / (period / 2));
    const height = Math.max(0.05, height1 + height2);
    data.push({
      time: `${String(hour).padStart(2, '0')}:00`,
      hour,
      height: Math.round(height * 100) / 100,
      label: `${String(hour).padStart(2, '0')}:00`,
    });
  }
  return data;
}

// Find high and low tide events in a day's chart data
function extractTideEvents(chartData) {
  const highs = [];
  const lows = [];
  for (let i = 1; i < chartData.length - 1; i++) {
    const prev = chartData[i - 1].height;
    const cur = chartData[i].height;
    const next = chartData[i + 1].height;
    if (cur > prev && cur > next && cur > 1.5) {
      highs.push({ time: chartData[i].time, height: cur });
    }
    if (cur < prev && cur < next && cur < 0.8) {
      lows.push({ time: chartData[i].time, height: cur });
    }
  }
  return { highs, lows };
}

export function getWeeklyTideData() {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const chart = generateDayTideChart(i);
    const { highs, lows } = extractTideEvents(chart);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return {
      dayOffset: i,
      date: date.toISOString().split('T')[0],
      dayName: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayNames[date.getDay()],
      dateLabel: `${date.getDate()} ${monthNames[date.getMonth()]}`,
      chart,
      highs: highs.length > 0 ? highs : [{ time: '06:12', height: 2.1 }, { time: '18:30', height: 2.3 }],
      lows: lows.length > 0 ? lows : [{ time: '00:24', height: 0.3 }, { time: '12:42', height: 0.4 }],
      maxHeight: Math.max(...chart.map(d => d.height)),
      minHeight: Math.min(...chart.map(d => d.height)),
    };
  });
}

// Get current tide status based on time
export function getCurrentTideStatus(chartData, currentHour) {
  if (!chartData || chartData.length === 0) return { status: 'Unknown', height: 1.0, direction: 'rising' };
  const current = chartData[Math.min(currentHour, 23)];
  const next = chartData[Math.min(currentHour + 1, 23)];
  const direction = next && next.height > current.height ? 'rising' : 'falling';
  const { highs, lows } = extractTideEvents(chartData);

  // Find next high/low
  const nowMin = currentHour * 60;
  const nextHigh = highs.find(h => timeToMinutes(h.time) > nowMin) || highs[0];
  const nextLow = lows.find(l => timeToMinutes(l.time) > nowMin) || lows[0];

  // Determine status
  let status = 'Mid Tide';
  if (current.height > 1.8) status = 'High Tide';
  else if (current.height < 0.5) status = 'Low Tide';
  else if (direction === 'rising') status = 'Incoming Tide';
  else status = 'Outgoing Tide';

  return {
    status,
    height: current?.height ?? 1.0,
    direction,
    nextHigh,
    nextLow,
  };
}

export const TIDE_DATA = getWeeklyTideData();
export const TODAY_TIDE = TIDE_DATA[0];
