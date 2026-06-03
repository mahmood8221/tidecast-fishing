import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getScoreColor, getScoreLabel } from '../../services/fishingScore.js';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Deterministic score for a given date (mock)
function getDayScore(date) {
  const d = date.getDate();
  const m = date.getMonth();
  const base = ((d * 7 + m * 13) % 50) + 40;
  return Math.min(100, base + ((d % 3 === 0) ? 15 : (d % 5 === 0) ? 10 : 0));
}

function ScoreDot({ score }) {
  const color = getScoreColor(score);
  return (
    <div
      className="w-1.5 h-1.5 rounded-full mx-auto mt-0.5"
      style={{ background: color, opacity: 0.8 }}
    />
  );
}

export default function DatePicker({ selectedDate, onSelect }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  function isSame(a, b) {
    if (!a || !b) return false;
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }

  function isPast(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const t = new Date(today);
    t.setHours(0, 0, 0, 0);
    return d < t;
  }

  return (
    <div className="glass p-4 rounded-2xl">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="btn-ghost p-1.5 rounded-lg">
          <ChevronLeft size={16} />
        </button>
        <span className="text-white font-semibold text-sm">
          {MONTH_NAMES[month]} {year}
        </span>
        <button onClick={nextMonth} className="btn-ghost p-1.5 rounded-lg">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map(d => (
          <div key={d} className="text-center text-slate-600 text-[10px] font-medium py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} />;
          const isToday = isSame(date, today);
          const isSelected = isSame(date, selectedDate);
          const past = isPast(date);
          const score = !past ? getDayScore(date) : null;
          const scoreColor = score ? getScoreColor(score) : null;

          return (
            <button
              key={date.toISOString()}
              onClick={() => !past && onSelect(date)}
              disabled={past}
              className={`
                relative flex flex-col items-center py-1.5 px-0.5 rounded-xl transition-all duration-200
                ${isSelected
                  ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-400'
                  : isToday
                  ? 'bg-white/8 border border-white/20 text-white'
                  : past
                  ? 'text-slate-700 cursor-not-allowed'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white cursor-pointer'
                }
              `}
            >
              <span className="text-xs font-medium leading-none">{date.getDate()}</span>
              {score !== null && (
                <div
                  className="w-1.5 h-1.5 rounded-full mt-0.5"
                  style={{ background: scoreColor, opacity: isSelected ? 1 : 0.7 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/8 justify-center">
        {[
          { color: '#10b981', label: 'Excellent' },
          { color: '#22d3ee', label: 'Good' },
          { color: '#f59e0b', label: 'Average' },
          { color: '#ef4444', label: 'Poor' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: color }} />
            <span className="text-slate-500 text-[10px]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
