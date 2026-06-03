/**
 * Solunar engine — approximates major/minor feeding periods from moon phase.
 *
 * Major periods: moon directly overhead or underfoot (±1 h window each).
 * Minor periods: moonrise and moonset (±30 min window each).
 * Transit offset from sun noon: (phase_angle / 360) * 24 h
 */

function phaseAngle(date) {
  // Jean Meeus Julian Day method (same as weatherAPI.js)
  const JD = date.getTime() / 86400000 + 2440587.5;
  const T  = (JD - 2451545.0) / 36525;
  const D  = 297.85 + 445267.1115 * T;
  const M  = 357.53 + 35999.0503 * T;
  const Mp = 134.96 + 477198.8676 * T;
  const angle =
    180 -
    D -
    6.289 * Math.sin((Mp * Math.PI) / 180) +
    2.1   * Math.sin((M  * Math.PI) / 180) -
    1.274 * Math.sin(((2 * D - Mp) * Math.PI) / 180) -
    0.658 * Math.sin(((2 * D)      * Math.PI) / 180) -
    0.214 * Math.sin(((2 * Mp)     * Math.PI) / 180) -
    0.11  * Math.sin((D  * Math.PI) / 180);
  return ((angle % 360) + 360) % 360;
}

// Convert fractional hours to HH:MM string (handles wrap past midnight)
function hToTime(h) {
  const wrapped = ((h % 24) + 24) % 24;
  const hh = Math.floor(wrapped);
  const mm = Math.round((wrapped - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
}

function hToMinutes(h) {
  return Math.round(((h % 24) + 24) % 24 * 60);
}

export function computeSolunar(date) {
  const angle = phaseAngle(date);
  // Moon transit hour: at new moon (0°) moon transits at solar noon (~12:00);
  // at full moon (180°) it transits at midnight (0:00/24:00).
  const transitH = ((12 + (angle / 360) * 24) % 24);
  const antiH    = (transitH + 12) % 24;
  const riseH    = (transitH + 18) % 24; // rises ~6 h before transit
  const setH     = (transitH +  6) % 24; // sets  ~6 h after transit

  // Phase bonus: full/new moon max, quarters lower
  const phaseBonusMap = [
    { range: [0, 15],    bonus: 20 },  // new moon
    { range: [15, 75],   bonus: 10 },
    { range: [75, 105],  bonus: 5  },  // first quarter
    { range: [105, 165], bonus: 10 },
    { range: [165, 195], bonus: 20 },  // full moon
    { range: [195, 255], bonus: 10 },
    { range: [255, 285], bonus: 5  },  // last quarter
    { range: [285, 345], bonus: 10 },
    { range: [345, 360], bonus: 20 },  // new moon again
  ];
  const phaseBonus = (phaseBonusMap.find(p => angle >= p.range[0] && angle < p.range[1]) ?? { bonus: 10 }).bonus;

  // Build hourly solunar intensity (0–100)
  const hourly = Array.from({ length: 24 }, (_, h) => {
    const periods = [
      { center: transitH, width: 2, strength: 80 },
      { center: antiH,    width: 2, strength: 80 },
      { center: riseH,    width: 1, strength: 55 },
      { center: setH,     width: 1, strength: 55 },
    ];

    let base = 20;
    for (const p of periods) {
      let diff = Math.abs(h - p.center);
      if (diff > 12) diff = 24 - diff; // wrap around midnight
      const half = p.width / 2;
      if (diff <= half) {
        const frac = 1 - diff / half;
        base = Math.max(base, Math.round(p.strength * frac));
      } else if (diff <= half + 1) {
        const frac = 1 - (diff - half);
        base = Math.max(base, Math.round(p.strength * 0.35 * frac));
      }
    }
    return Math.min(100, base + phaseBonus);
  });

  // Named periods for display
  const periods = [
    { type: 'major', start: hToTime(transitH - 1), end: hToTime(transitH + 1), centerMin: hToMinutes(transitH) },
    { type: 'major', start: hToTime(antiH    - 1), end: hToTime(antiH    + 1), centerMin: hToMinutes(antiH)    },
    { type: 'minor', start: hToTime(riseH - 0.5),  end: hToTime(riseH + 0.5),  centerMin: hToMinutes(riseH)    },
    { type: 'minor', start: hToTime(setH  - 0.5),  end: hToTime(setH  + 0.5),  centerMin: hToMinutes(setH)     },
  ].sort((a, b) => a.centerMin - b.centerMin);

  // Daily score = average of top-4 hours
  const sorted = [...hourly].sort((a, b) => b - a);
  const dailyScore = Math.round(sorted.slice(0, 4).reduce((s, v) => s + v, 0) / 4);

  return { hourly, periods, dailyScore, phaseBonus, transitH, antiH, riseH, setH };
}

export function solunarLabel(score) {
  if (score >= 80) return { label: 'Excellent', color: '#10b981' };
  if (score >= 65) return { label: 'Good',      color: '#22d3ee' };
  if (score >= 50) return { label: 'Average',   color: '#f59e0b' };
  return               { label: 'Poor',      color: '#64748b' };
}
