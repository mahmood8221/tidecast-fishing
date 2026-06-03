import { useState, useMemo } from 'react';
import { Wind, Waves, CloudRain, Calendar, MapPin, ArrowRight } from 'lucide-react';
import DatePicker from '../components/common/DatePicker.jsx';
import ScoreRing from '../components/ui/ScoreRing.jsx';
import TideChart from '../components/tide/TideChart.jsx';
import MoonPhaseDisplay from '../components/ui/MoonPhaseDisplay.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { getCurrentTideStatus } from '../data/mockTides.js';
import { useWeather } from '../context/WeatherContext.jsx';
import { useTides } from '../context/TidesContext.jsx';
import { calculateFishingScore, getBestFishingWindows, getScoreColor, getScoreTextClass } from '../services/fishingScore.js';
import { formatWindSpeed, formatTemperature, formatWaveHeight, getConditionIcon, getWaveCategory, getSafetyLevel } from '../services/weatherUtils.js';
import { getDailyTip, getRecommendedMethod } from '../services/recommendationEngine.js';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';

function getDateOffset(date) {
  if (!date) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / (1000 * 60 * 60 * 24));
}

function WindowCard({ window: w }) {
  const color = getScoreColor(w.score);
  const icons = { tide: '🌊', sunrise: '🌅', sunset: '🌇' };
  return (
    <div className="glass p-4 rounded-2xl flex gap-3 items-center">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        {icons[w.icon] ?? '⏰'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-bold text-sm">{w.start} – {w.end}</p>
        <p className="text-slate-400 text-xs mt-0.5 truncate">{w.reason}</p>
      </div>
      <div className="text-right">
        <p className="font-bold text-base" style={{ color }}>{w.score}</p>
        <p className="text-slate-600 text-[10px]">{w.label}</p>
      </div>
    </div>
  );
}

export default function BestFishingTimes() {
  const { settings, location } = useAppStore();
  const { t } = useLang();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  const { weeklyWeather, source } = useWeather();
  const { weeklyTides } = useTides();
  const offset = useMemo(() => Math.max(0, Math.min(6, getDateOffset(selectedDate))), [selectedDate]);
  const tideDay = (weeklyTides ?? [])[Math.min(offset, (weeklyTides?.length ?? 1) - 1)];
  const weather = weeklyWeather[Math.min(offset, weeklyWeather.length - 1)];
  const currentHour = offset === 0 ? new Date().getHours() : 9;

  const scoreData = useMemo(() =>
    tideDay ? calculateFishingScore({ tideData: tideDay, weather, currentHour }) : null,
    [tideDay, weather, currentHour]
  );

  const windows = useMemo(() => tideDay ? getBestFishingWindows(tideDay, weather) : [], [tideDay, weather]);
  const tideStatus = useMemo(() => tideDay ? getCurrentTideStatus(tideDay.chart, currentHour) : null, [tideDay, currentHour]);
  const safetyLevel = getSafetyLevel(weather);
  const waveCategory = getWaveCategory(weather.waveHeight);
  const method = tideStatus ? getRecommendedMethod(weather, tideStatus) : null;
  const tip = getDailyTip(offset);
  const scoreColor = scoreData ? getScoreColor(scoreData.score) : '#64748b';

  const dateLabel = selectedDate
    ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : 'Today';

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-bold text-white">{t.besttimes.title}</h1>
        <p className="text-slate-400 text-sm mt-1">{t.besttimes.subtitle}</p>
      </div>

      <div className="page-content">
        {/* Date selector toggle */}
        <button
          onClick={() => setShowCalendar(v => !v)}
          className="glass p-3.5 rounded-2xl w-full flex items-center justify-between hover:bg-white/8 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Calendar size={18} className="text-cyan-400" />
            <div className="text-left">
              <p className="text-slate-500 text-xs">{t.besttimes.selectedDate}</p>
              <p className="text-white font-semibold text-sm">{dateLabel}</p>
            </div>
          </div>
          <Badge color={offset === 0 ? 'cyan' : 'slate'} size="sm">
            {offset === 0 ? t.common.today : offset === 1 ? t.common.tomorrow : `+${offset}d`}
          </Badge>
        </button>

        {/* Calendar */}
        {showCalendar && (
          <div className="animate-slide-up">
            <DatePicker
              selectedDate={selectedDate}
              onSelect={(date) => { setSelectedDate(date); setShowCalendar(false); }}
            />
          </div>
        )}

        {/* Location */}
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <MapPin size={13} />
          <span>{location.name}</span>
        </div>

        {/* Safety */}
        {safetyLevel.level !== 'Safe' && (
          <div className="warning-card">
            <span className="text-red-400 text-base flex-shrink-0">⚠️</span>
            <div>
              <p className="text-red-300 font-medium text-sm">{safetyLevel.level} Conditions</p>
              {safetyLevel.issues.map((issue, i) => (
                <p key={i} className="text-red-400/70 text-xs mt-0.5">{issue}</p>
              ))}
            </div>
          </div>
        )}

        {/* Score card */}
        {scoreData && (
          <div className="glass p-5 rounded-2xl">
            <div className="flex items-center gap-6">
              <ScoreRing score={scoreData.score} size={120} />
              <div className="flex-1 space-y-2">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider">Fishing Score</p>
                  <p className="text-xl font-bold mt-0.5" style={{ color: scoreColor }}>{scoreData.verdict}</p>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">{scoreData.explanation}</p>
                {scoreData.warnings.length > 0 && (
                  <div className="space-y-1 mt-2">
                    {scoreData.warnings.map((w, i) => (
                      <p key={i} className="text-amber-400 text-xs flex items-start gap-1.5">
                        <span>⚠️</span>{w}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Score factors breakdown */}
        {scoreData && (
          <div className="glass p-4 rounded-2xl">
            <p className="label mb-3">Score Breakdown</p>
            <div className="space-y-3">
              {scoreData.factors.map((f) => (
                <div key={f.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={f.positive ? 'text-slate-300' : 'text-slate-500'}>{f.name}</span>
                    <span className={f.positive ? 'text-cyan-400' : 'text-amber-500'}>
                      {f.points}/{f.max}
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(f.points / f.max) * 100}%`,
                        background: f.positive ? '#22d3ee' : '#f59e0b',
                      }}
                    />
                  </div>
                  <p className="text-slate-600 text-[10px] mt-0.5">{f.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Best fishing windows */}
        {windows.length > 0 && (
          <div>
            <p className="label mb-2.5">Best Fishing Windows</p>
            <div className="space-y-2.5">
              {windows.map((w, i) => (
                <WindowCard key={i} window={w} />
              ))}
            </div>
          </div>
        )}

        {/* Tide preview */}
        {tideDay && (
          <div className="glass p-4 rounded-2xl">
            <p className="label mb-2">Tide Forecast — {tideDay.dayName}</p>
            <div className="flex gap-3 mb-3 flex-wrap">
              {tideDay.highs.map((h, i) => (
                <div key={i} className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2 text-center">
                  <p className="text-emerald-400 text-xs font-medium">High {i + 1}</p>
                  <p className="text-white font-bold text-sm">{h.time}</p>
                  <p className="text-slate-500 text-[10px]">{h.height}m</p>
                </div>
              ))}
              {tideDay.lows.map((l, i) => (
                <div key={i} className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-center">
                  <p className="text-amber-400 text-xs font-medium">Low {i + 1}</p>
                  <p className="text-white font-bold text-sm">{l.time}</p>
                  <p className="text-slate-500 text-[10px]">{l.height}m</p>
                </div>
              ))}
            </div>
            <TideChart data={tideDay.chart} highs={tideDay.highs} lows={tideDay.lows} height={160} compact />
          </div>
        )}

        {/* Conditions for day */}
        <div className="glass p-4 rounded-2xl">
          <p className="label mb-3">Day Conditions</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <p className="text-slate-500 text-xs">Weather</p>
              <p className="text-white font-medium text-sm">{getConditionIcon(weather.condition)} {weather.condition}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-xs">Temperature</p>
              <p className="text-white font-medium text-sm">{formatTemperature(weather.temperature, settings.tempUnit)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-xs flex items-center gap-1"><Wind size={11} /> Wind</p>
              <p className={`font-medium text-sm ${weather.windSpeed > 30 ? 'text-red-400' : weather.windSpeed > 20 ? 'text-amber-400' : 'text-white'}`}>
                {formatWindSpeed(weather.windSpeed, settings.windUnit)} {weather.windDirection}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-xs flex items-center gap-1"><Waves size={11} /> Waves</p>
              <p className={`font-medium text-sm ${waveCategory.color}`}>
                {formatWaveHeight(weather.waveHeight, settings.tideUnit)} — {waveCategory.label}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 text-xs flex items-center gap-1"><CloudRain size={11} /> Rain</p>
              <p className={`font-medium text-sm ${weather.rainChance > 50 ? 'text-red-400' : weather.rainChance > 25 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {weather.rainChance}% chance
              </p>
            </div>
            <div className="flex items-center">
              <MoonPhaseDisplay phase={weather.moonPhase} icon={weather.moonIcon} illumination={weather.moonIllumination} size="sm" />
            </div>
          </div>
          <div className="mt-3 flex gap-2.5 text-xs text-slate-500 border-t border-white/8 pt-3">
            <span>🌅 Sunrise {weather.sunrise}</span>
            <span>·</span>
            <span>🌇 Sunset {weather.sunset}</span>
          </div>
        </div>

        {/* Recommended method + bait */}
        {method && (
          <div className={`glass p-4 rounded-2xl border ${method.bg}`}>
            <p className="label mb-3">Recommended Approach</p>
            <div className="flex items-start gap-3 mb-3">
              <span className="text-3xl">{method.emoji}</span>
              <div>
                <p className="text-white font-bold">{method.name}</p>
                <p className="text-slate-400 text-sm mt-0.5">{method.bestTime}</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-slate-500 text-xs font-medium">Best bait for today:</p>
              <div className="flex flex-wrap gap-1.5">
                {method.bait.slice(0, 4).map(b => (
                  <Badge key={b} color="cyan" size="sm">{b}</Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Daily tip */}
        <div className="tip-card">
          <span className="text-cyan-400 text-base flex-shrink-0">💡</span>
          <p className="text-slate-300 text-sm">{tip}</p>
        </div>
      </div>
    </div>
  );
}
