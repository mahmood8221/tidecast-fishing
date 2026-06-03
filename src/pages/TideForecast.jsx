import { useState } from 'react';
import TideChart from '../components/tide/TideChart.jsx';
import { useTides } from '../context/TidesContext.jsx';
import { formatTideHeight } from '../services/tideUtils.js';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';

function TideEventTag({ type, time, height, unit }) {
  const isHigh = type === 'high';
  return (
    <div className={`flex flex-col items-center p-3 rounded-xl border ${
      isHigh ? 'bg-emerald-500/10 border-emerald-500/25' : 'bg-amber-500/10 border-amber-500/25'
    }`}>
      <span className="text-xs font-medium mb-1" style={{ color: isHigh ? '#10b981' : '#f59e0b' }}>
        {isHigh ? '▲ HIGH' : '▼ LOW'}
      </span>
      <span className="text-white font-bold text-lg leading-none">{time}</span>
      <span className="text-slate-500 text-xs mt-0.5">{formatTideHeight(height, unit)}</span>
    </div>
  );
}

function WeekRow({ tideDay, isSelected, onSelect }) {
  const isToday = tideDay.dayOffset === 0;
  return (
    <button
      onClick={() => onSelect(tideDay.dayOffset)}
      className={`flex items-center gap-3 px-3 py-3 rounded-xl w-full transition-all duration-200 text-left ${
        isSelected
          ? 'bg-cyan-500/15 border border-cyan-500/30'
          : 'hover:bg-white/5 border border-transparent'
      }`}
    >
      <div className="w-14 flex-shrink-0">
        <p className={`font-semibold text-sm ${isSelected ? 'text-cyan-400' : isToday ? 'text-white' : 'text-slate-400'}`}>
          {tideDay.dayName}
        </p>
        <p className="text-slate-600 text-xs">{tideDay.dateLabel}</p>
      </div>
      <div className="flex-1 flex flex-col gap-1">
        <div className="flex gap-1 h-5 items-end">
          {tideDay.chart.filter((_, i) => i % 4 === 0).map((d, i) => (
            <div
              key={i}
              className={`flex-1 rounded-sm transition-all ${isSelected ? 'bg-cyan-500/60' : 'bg-slate-700'}`}
              style={{ height: `${(d.height / 2.5) * 100}%` }}
            />
          ))}
        </div>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        {tideDay.highs.slice(0, 1).map((h, i) => (
          <div key={i} className="text-center">
            <p className="text-emerald-400 text-xs font-semibold">{h.height}m</p>
            <p className="text-slate-600 text-[10px]">{h.time}</p>
          </div>
        ))}
        {tideDay.lows.slice(0, 1).map((l, i) => (
          <div key={i} className="text-center">
            <p className="text-amber-400 text-xs font-semibold">{l.height}m</p>
            <p className="text-slate-600 text-[10px]">{l.time}</p>
          </div>
        ))}
      </div>
    </button>
  );
}

export default function TideForecast() {
  const { settings } = useAppStore();
  const { t } = useLang();
  const { weeklyTides, loading, source } = useTides();
  const [selectedOffset, setSelectedOffset] = useState(0);

  if (loading || !weeklyTides) {
    return (
      <div className="animate-fade-in">
        <div className="page-header">
          <h1 className="text-2xl font-bold text-white">{t.tideforecast?.title ?? 'Tide Forecast'}</h1>
        </div>
        <div className="page-content">
          <div className="glass p-8 rounded-2xl text-center text-slate-500">{t.common.loading}</div>
        </div>
      </div>
    );
  }

  const selected = weeklyTides[Math.min(selectedOffset, weeklyTides.length - 1)];
  const currentHour = selectedOffset === 0 ? new Date().getHours() : undefined;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.tideforecast?.title ?? 'Tide Forecast'}</h1>
            <p className="text-slate-400 text-sm mt-1">{t.tideforecast?.subtitle ?? '7-day tide chart and high/low predictions'}</p>
          </div>
          {source !== 'live' && (
            <span className={`text-xs px-2 py-1 rounded-lg border ${
              source === 'cache'
                ? 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                : 'text-slate-500 border-slate-600/30 bg-slate-800/50'
            }`}>
              {source === 'cache' ? t.common.cached : t.common.mockData}
            </span>
          )}
          {source === 'live' && (
            <span className="text-xs px-2 py-1 rounded-lg border text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
              {t.common.live}
            </span>
          )}
        </div>
      </div>

      <div className="page-content">
        <div className="glass p-4 rounded-2xl">
          <div className="flex items-baseline justify-between mb-1">
            <h2 className="text-white font-bold">{selected.dayName}</h2>
            <span className="text-slate-500 text-sm">{selected.dateLabel}</span>
          </div>
          <div className="flex gap-2 flex-wrap mb-4">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <div className="w-3 h-0.5 bg-emerald-400 opacity-50" />
              {t.tide.highTide}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-amber-400">
              <div className="w-3 h-0.5 bg-amber-400 opacity-50" />
              {t.tide.lowTide}
            </div>
            {currentHour !== undefined && (
              <div className="flex items-center gap-1.5 text-xs text-cyan-400">
                <div className="w-3 h-0.5 bg-cyan-400 opacity-50" />
                {t.tide.currentTide ?? 'Current time'}
              </div>
            )}
          </div>
          <TideChart
            data={selected.chart}
            highs={selected.highs}
            lows={selected.lows}
            currentHour={currentHour}
            height={220}
          />
        </div>

        <div>
          <p className="label mb-2.5">{t.tide.tideEvents ?? 'Tide Events'} — {selected.dayName}</p>
          <div className="grid grid-cols-2 gap-3">
            {selected.highs.map((h, i) => (
              <TideEventTag key={`h${i}`} type="high" time={h.time} height={h.height} unit={settings.tideUnit} />
            ))}
            {selected.lows.map((l, i) => (
              <TideEventTag key={`l${i}`} type="low" time={l.time} height={l.height} unit={settings.tideUnit} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="glass p-3.5 rounded-2xl text-center">
            <p className="label text-center mb-1">{t.tide.maxHeight ?? 'Max Height'}</p>
            <p className="text-emerald-400 font-bold text-lg">{formatTideHeight(selected.maxHeight, settings.tideUnit)}</p>
          </div>
          <div className="glass p-3.5 rounded-2xl text-center">
            <p className="label text-center mb-1">{t.tide.minHeight ?? 'Min Height'}</p>
            <p className="text-amber-400 font-bold text-lg">{formatTideHeight(selected.minHeight, settings.tideUnit)}</p>
          </div>
          <div className="glass p-3.5 rounded-2xl text-center">
            <p className="label text-center mb-1">{t.tide.tidalRange ?? 'Tidal Range'}</p>
            <p className="text-cyan-400 font-bold text-lg">{formatTideHeight(selected.maxHeight - selected.minHeight, settings.tideUnit)}</p>
          </div>
        </div>

        <div className="tip-card">
          <span className="text-cyan-400 text-base flex-shrink-0">💡</span>
          <p className="text-slate-300 text-sm">
            {t.tideforecast?.tip ?? 'Best fishing is typically within'} <strong className="text-cyan-400">2 {t.tideforecast?.tipHours ?? 'hours before and after high tide'}</strong>.
            {selected.highs.length > 0 && (
              <> {t.tideforecast?.tipWindows ?? "Prime windows around"} <strong className="text-white">{selected.highs.map(h => h.time).join(' and ')}</strong>.</>
            )}
          </p>
        </div>

        <div>
          <p className="label mb-2.5">{t.tide.fullForecast ?? '7-Day Forecast'}</p>
          <div className="glass rounded-2xl overflow-hidden divide-y divide-white/5">
            {weeklyTides.map((tideDay) => (
              <WeekRow
                key={tideDay.dayOffset}
                tideDay={tideDay}
                isSelected={tideDay.dayOffset === selectedOffset}
                onSelect={setSelectedOffset}
              />
            ))}
          </div>
        </div>

        <div className="glass p-4 rounded-2xl space-y-3">
          <p className="text-white font-semibold">{t.tide.understanding ?? 'Understanding Tides'}</p>
          <div className="space-y-2.5 text-sm text-slate-400">
            <p><span className="text-emerald-400 font-medium">{t.tide.highTide}</span> — {t.tideforecast?.highDesc ?? 'Water at its highest point. Fish move into shallower water to feed. Best window: 1–2 hrs either side.'}</p>
            <p><span className="text-cyan-400 font-medium">{t.tide.incoming ?? 'Incoming (Rising) Tide'}</span> — {t.tideforecast?.incomingDesc ?? 'Tide rising toward high. Baitfish pushed onto flats by current. Excellent for shore fishing.'}</p>
            <p><span className="text-amber-400 font-medium">{t.tide.lowTide}</span> — {t.tideforecast?.lowDesc ?? 'Water at its lowest. Fish retreat to channels and gutters. Bottom fishing for reef species can still work.'}</p>
            <p><span className="text-slate-400 font-medium">{t.tide.outgoing ?? 'Outgoing (Falling) Tide'}</span> — {t.tideforecast?.outgoingDesc ?? 'Tide pulling back. Fish ambush baitfish at channel exits. Good for structure fishing.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
