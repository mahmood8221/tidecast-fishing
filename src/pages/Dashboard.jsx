import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Wind, Waves, Droplets, Thermometer,
  Sun, Sunrise, Sunset, ArrowRight, Calendar,
  Lightbulb, RefreshCw, WifiOff,
} from 'lucide-react';
import ScoreRing from '../components/ui/ScoreRing.jsx';
import TideChart from '../components/tide/TideChart.jsx';
import GoFishingModal from '../components/dashboard/GoFishingModal.jsx';
import MoonPhaseDisplay from '../components/ui/MoonPhaseDisplay.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useWeather } from '../context/WeatherContext.jsx';
import { useTides } from '../context/TidesContext.jsx';
import { getCurrentTideStatus } from '../data/mockTides.js';
import { calculateFishingScore, getBestFishingWindows, getScoreColor } from '../services/fishingScore.js';
import { formatWindSpeed, formatTemperature, formatWaveHeight, getWindDescription, getConditionIcon, getWaveCategory, getSafetyLevel } from '../services/weatherUtils.js';
import { getTidePhaseDescription } from '../services/tideUtils.js';
import { getDailyTip, getRecommendedMethod, getGearChecklist, getBeginnerTip } from '../services/recommendationEngine.js';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';

function SourceBadge({ source, lastFetch, onRefresh, loading }) {
  const map = {
    live:    { label: 'Live',    dot: 'bg-emerald-400', text: 'text-emerald-400' },
    cache:   { label: 'Cached',  dot: 'bg-amber-400',   text: 'text-amber-400'   },
    mock:    { label: 'Offline', dot: 'bg-red-400',     text: 'text-red-400'     },
    math:    { label: 'Offline', dot: 'bg-red-400',     text: 'text-red-400'     },
  };
  const { label, dot, text } = map[source] ?? { label: 'Loading', dot: 'bg-slate-500', text: 'text-slate-500' };
  const age = lastFetch ? Math.round((Date.now() - lastFetch) / 60000) : null;

  return (
    <button
      onClick={onRefresh}
      disabled={loading}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/8 group"
    >
      <div className={`w-1.5 h-1.5 rounded-full ${dot} ${source === 'live' ? 'animate-pulse' : ''}`} />
      <span className={`text-xs font-medium ${text}`}>{label}</span>
      {age !== null && source === 'cache' && (
        <span className="text-slate-600 text-[10px]">{age}m ago</span>
      )}
      <RefreshCw size={11} className={`text-slate-600 group-hover:text-slate-400 transition-colors ${loading ? 'animate-spin' : ''}`} />
    </button>
  );
}

function ConditionCard({ icon: Icon, label, value, sub, color = 'text-white', accent }) {
  return (
    <div className="glass p-3.5 rounded-2xl flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${accent ?? 'bg-white/8'}`}>
          <Icon size={14} className={color} />
        </div>
        <span className="text-slate-500 text-xs font-medium">{label}</span>
      </div>
      <p className={`font-semibold text-base leading-none ${color}`}>{value}</p>
      {sub && <p className="text-slate-500 text-xs">{sub}</p>}
    </div>
  );
}

function FishingWindowCard({ window: w }) {
  const color = getScoreColor(w.score);
  const icons = { tide: '🌊', sunrise: '🌅', sunset: '🌇' };
  return (
    <div className="glass p-3.5 rounded-2xl flex items-center gap-3">
      <span className="text-xl">{icons[w.icon] ?? '⏰'}</span>
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm">{w.start} – {w.end}</p>
        <p className="text-slate-500 text-xs truncate mt-0.5">{w.reason}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="font-bold text-sm" style={{ color }}>{w.score}</p>
        <p className="text-slate-600 text-[10px]">{w.label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { settings, location } = useAppStore();
  const { t } = useLang();
  const { currentWeather: weather, loading: wxLoading, error: wxError, source: wxSource, lastFetch, refresh } = useWeather();
  const { todayTide, weeklyTides, source: tideSource } = useTides();
  const [showModal, setShowModal] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});

  const now = new Date();
  const currentHour = now.getHours();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const tideDay = todayTide ?? weeklyTides?.[0];
  const tideStatus  = useMemo(() => tideDay ? getCurrentTideStatus(tideDay.chart, currentHour) : null, [tideDay, currentHour]);
  const scoreData   = useMemo(() => tideDay ? calculateFishingScore({ tideData: tideDay, weather, currentHour }) : null, [tideDay, weather, currentHour]);
  const fishingWindows = useMemo(() => tideDay ? getBestFishingWindows(tideDay, weather) : [], [tideDay, weather]);

  const safetyLevel       = getSafetyLevel(weather);
  const waveCategory      = getWaveCategory(weather.waveHeight);
  const tip               = getDailyTip();
  const beginnerTip       = settings.beginnerMode && scoreData ? getBeginnerTip(scoreData.score) : null;
  const recommendedMethod = tideStatus ? getRecommendedMethod(weather, tideStatus) : null;
  const checklist         = getGearChecklist();
  const scoreColor        = scoreData ? getScoreColor(scoreData.score) : '#64748b';

  function toggleCheck(id) {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-slate-400 text-sm mb-1">
              <MapPin size={13} />
              <span className="truncate">{location.name}</span>
            </div>
            <h1 className="text-2xl font-bold text-white">{dateStr}</h1>
            <p className="text-slate-500 text-sm mt-0.5">{timeStr} · Bahrain Time</p>
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <SourceBadge source={wxSource} lastFetch={lastFetch} onRefresh={refresh} loading={wxLoading} />
            <Link
              to="/fishing-times"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-slate-400 hover:text-white transition-all text-sm"
            >
              <Calendar size={14} />
              <span>{t.common.pickDay}</span>
            </Link>
          </div>
        </div>

        {wxError && wxSource === 'mock' && (
          <div className="mt-3 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2.5 flex items-start gap-2">
            <WifiOff size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-amber-300 text-xs font-medium">{t.common.apiError}</p>
              <p className="text-amber-500/70 text-[10px] mt-0.5">{wxError}</p>
            </div>
          </div>
        )}

        {safetyLevel.level !== 'Safe' && (
          <div className="mt-3 warning-card">
            <span className="text-red-400 mt-0.5 flex-shrink-0">⚠️</span>
            <div>
              <p className="text-red-300 text-sm font-medium">{safetyLevel.level} Conditions</p>
              {safetyLevel.issues.map((issue, i) => (
                <p key={i} className="text-red-400/70 text-xs mt-0.5">{issue}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="page-content">
        {beginnerTip && (
          <div className="tip-card">
            <span className="text-cyan-400 mt-0.5 flex-shrink-0">🎓</span>
            <p className="text-cyan-300 text-sm">{beginnerTip}</p>
          </div>
        )}

        {scoreData && (
          <div className="glass p-5 rounded-2xl">
            <div className="flex items-center gap-5">
              <ScoreRing score={scoreData.score} size={130} />
              <div className="flex-1 space-y-2">
                <div>
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">{t.score.label}</p>
                  <p className="text-white font-bold text-lg mt-0.5" style={{ color: scoreColor }}>
                    {scoreData.verdict}
                  </p>
                  <p className="text-slate-400 text-sm mt-1 leading-relaxed">{scoreData.explanation}</p>
                </div>
                <button
                  onClick={() => setShowModal(true)}
                  className="btn-primary w-full text-sm py-2.5 flex items-center justify-center gap-2"
                >
                  {t.dashboard?.goFishingNow ?? '🎣 Go Fishing Now?'}
                </button>
              </div>
            </div>
          </div>
        )}

        {tideDay && tideStatus && (
          <div className="glass p-4 rounded-2xl">
            <div className="flex items-center justify-between mb-3">
              <p className="label">{t.tide.currentTide}</p>
              <div className="flex items-center gap-2">
                {tideSource !== 'live' && (
                  <span className="text-[10px] text-slate-600 uppercase">
                    {tideSource === 'cache' ? t.common.cached : t.common.mockData}
                  </span>
                )}
                <Badge color={tideStatus.direction === 'rising' ? 'cyan' : 'slate'}>
                  {tideStatus.direction === 'rising' ? `↑ ${t.tide.rising}` : `↓ ${t.tide.falling}`}
                </Badge>
              </div>
            </div>
            <div className="flex items-end gap-4 mb-3">
              <div>
                <p className="text-3xl font-bold text-cyan-400">{tideStatus.height?.toFixed(1)}m</p>
                <p className="text-white font-semibold mt-0.5">{tideStatus.status}</p>
                <p className="text-slate-500 text-xs mt-0.5">{getTidePhaseDescription(tideStatus.status)}</p>
              </div>
              <div className="flex-1 grid grid-cols-2 gap-2 text-center">
                {tideStatus.nextHigh && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5">
                    <p className="text-slate-500 text-[10px] font-medium">{t.tide.nextHigh?.toUpperCase() ?? 'NEXT HIGH'}</p>
                    <p className="text-emerald-400 font-bold text-sm">{tideStatus.nextHigh.time}</p>
                    <p className="text-slate-500 text-[10px]">{tideStatus.nextHigh.height}m</p>
                  </div>
                )}
                {tideStatus.nextLow && (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                    <p className="text-slate-500 text-[10px] font-medium">{t.tide.nextLow?.toUpperCase() ?? 'NEXT LOW'}</p>
                    <p className="text-amber-400 font-bold text-sm">{tideStatus.nextLow.time}</p>
                    <p className="text-slate-500 text-[10px]">{tideStatus.nextLow.height}m</p>
                  </div>
                )}
              </div>
            </div>
            <TideChart
              data={tideDay.chart}
              highs={tideDay.highs}
              lows={tideDay.lows}
              currentHour={currentHour}
              height={140}
              compact
            />
            <Link to="/tide" className="flex items-center gap-1 text-cyan-400 text-xs mt-2 hover:text-cyan-300 transition-colors">
              {t.tide.fullForecast ?? 'Full 7-day tide forecast'} <ArrowRight size={12} />
            </Link>
          </div>
        )}

        <div>
          <p className="label mb-2.5">
            {t.dashboard?.conditions ?? 'Current Conditions'}
            {wxSource === 'live' && (
              <span className="text-emerald-500 text-[10px] ml-2 normal-case tracking-normal font-normal">● {t.common.live}</span>
            )}
            {wxSource === 'cache' && (
              <span className="text-amber-500 text-[10px] ml-2 normal-case tracking-normal font-normal">● {t.common.cached}</span>
            )}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            <ConditionCard
              icon={Wind}
              label={t.weather.wind}
              value={formatWindSpeed(weather.windSpeed, settings.windUnit)}
              sub={`${getWindDescription(weather.windSpeed)} · ${weather.windDirection}`}
              color="text-blue-300"
              accent="bg-blue-500/15"
            />
            <ConditionCard
              icon={Waves}
              label={t.weather.waves}
              value={formatWaveHeight(weather.waveHeight, settings.tideUnit)}
              sub={waveCategory.label}
              color={waveCategory.color}
              accent="bg-cyan-500/10"
            />
            <ConditionCard
              icon={Droplets}
              label={t.weather.rain}
              value={`${weather.rainChance}%`}
              sub={weather.condition}
              color={weather.rainChance > 50 ? 'text-blue-400' : weather.rainChance > 25 ? 'text-amber-400' : 'text-emerald-400'}
              accent="bg-blue-500/10"
            />
            <ConditionCard
              icon={Thermometer}
              label={t.weather.temp}
              value={formatTemperature(weather.temperature, settings.tempUnit)}
              sub={`${t.weather.feelsLike ?? 'Feels'} ${formatTemperature(weather.feelsLike, settings.tempUnit)}`}
              color="text-orange-300"
              accent="bg-orange-500/10"
            />
            <div className="glass p-3.5 rounded-2xl flex flex-col items-center justify-center gap-1.5">
              <MoonPhaseDisplay
                phase={weather.moonPhase}
                icon={weather.moonIcon}
                illumination={weather.moonIllumination}
                size="sm"
              />
            </div>
            <ConditionCard
              icon={Sun}
              label={t.weather.uvIndex ?? 'UV Index'}
              value={`UV ${weather.uvIndex}`}
              sub={weather.uvIndex >= 6 ? 'High — wear sunscreen' : 'Moderate'}
              color={weather.uvIndex >= 8 ? 'text-red-400' : weather.uvIndex >= 6 ? 'text-orange-400' : 'text-yellow-400'}
              accent="bg-yellow-500/10"
            />
            <ConditionCard
              icon={Sunrise}
              label={t.weather.sunrise}
              value={weather.sunrise}
              sub={t.dashboard?.firstFeed ?? 'First feeding window'}
              color="text-amber-300"
              accent="bg-amber-500/10"
            />
            <ConditionCard
              icon={Sunset}
              label={t.weather.sunset}
              value={weather.sunset}
              sub={t.dashboard?.secondFeed ?? 'Second feeding window'}
              color="text-orange-300"
              accent="bg-orange-500/10"
            />
          </div>
        </div>

        {fishingWindows.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <p className="label">{t.dashboard?.bestWindows ?? 'Best Windows Today'}</p>
              <Link to="/fishing-times" className="text-cyan-400 text-xs hover:text-cyan-300 flex items-center gap-1">
                {t.common.all} <ArrowRight size={11} />
              </Link>
            </div>
            <div className="space-y-2">
              {fishingWindows.slice(0, 3).map((w, i) => (
                <FishingWindowCard key={i} window={w} />
              ))}
            </div>
          </div>
        )}

        {recommendedMethod && (
          <div className={`glass p-4 rounded-2xl border ${recommendedMethod.bg}`}>
            <p className="label mb-2">{t.dashboard?.recommended ?? 'Recommended Method Today'}</p>
            <div className="flex items-center gap-3">
              <span className="text-3xl">{recommendedMethod.emoji}</span>
              <div className="flex-1">
                <p className="text-white font-bold">{recommendedMethod.name}</p>
                <p className="text-slate-400 text-sm mt-0.5">{recommendedMethod.bestTime}</p>
              </div>
              <Link to="/methods" className="btn-ghost text-xs flex items-center gap-1">
                {t.common.details} <ArrowRight size={11} />
              </Link>
            </div>
          </div>
        )}

        <div className="tip-card">
          <Lightbulb size={15} className="text-cyan-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-cyan-300 text-xs font-medium uppercase tracking-wider mb-1">{t.dashboard?.dailyTip ?? 'Daily Tip'}</p>
            <p className="text-slate-300 text-sm">{tip}</p>
          </div>
        </div>

        <div>
          <p className="label mb-2.5">{t.dashboard?.gearCheck ?? 'Quick Gear Check'}</p>
          <div className="glass rounded-2xl overflow-hidden divide-y divide-white/5">
            {checklist.slice(0, 6).map((item) => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
              >
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                  checkedItems[item.id] ? 'bg-cyan-500 border-cyan-500' : 'border-slate-600'
                }`}>
                  {checkedItems[item.id] && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
                <span className={`text-sm transition-colors ${checkedItems[item.id] ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                  {item.label}
                </span>
                <Badge color="slate" size="xs">{item.category}</Badge>
              </button>
            ))}
            <div className="px-4 py-2.5 flex justify-between items-center">
              <span className="text-slate-600 text-xs">
                {Object.values(checkedItems).filter(Boolean).length} / {checklist.slice(0, 6).length} checked
              </span>
              <Link to="/settings" className="text-cyan-400 text-xs hover:text-cyan-300">{t.common.all} →</Link>
            </div>
          </div>
        </div>
      </div>

      {showModal && scoreData && (
        <GoFishingModal
          scoreData={scoreData}
          weather={weather}
          tideStatus={tideStatus}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
