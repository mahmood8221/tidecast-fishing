import { Wind, Waves, Droplets, Thermometer, Sun, Sunrise, Sunset, Eye, Gauge } from 'lucide-react';
import { useWeather } from '../context/WeatherContext.jsx';
import MoonPhaseDisplay from '../components/ui/MoonPhaseDisplay.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useAppStore } from '../store/appStore.js';
import { useLang } from '../i18n/useLang.js';
import { formatWindSpeed, formatTemperature, formatWaveHeight, getConditionIcon, getWaveCategory, getWindDescription } from '../services/weatherUtils.js';
import { RefreshCw } from 'lucide-react';

const DAY_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const DAY_LABELS_AR = ['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'];

function SourceDot({ source, loading, onRefresh }) {
  const map = {
    live:  { color: 'bg-emerald-400', label: 'Live' },
    cache: { color: 'bg-amber-400',   label: 'Cached' },
    mock:  { color: 'bg-red-400',     label: 'Offline' },
  };
  const { color, label } = map[source] ?? map.mock;
  return (
    <button onClick={onRefresh} disabled={loading}
      className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/8 hover:bg-white/10 transition-colors">
      <div className={`w-1.5 h-1.5 rounded-full ${color} ${source === 'live' ? 'animate-pulse' : ''}`} />
      <span className="text-xs text-slate-400">{label}</span>
      <RefreshCw size={10} className={`text-slate-600 ${loading ? 'animate-spin' : ''}`} />
    </button>
  );
}

function StatChip({ icon: Icon, label, value, color = 'text-white' }) {
  return (
    <div className="bg-white/5 rounded-xl p-3 flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-slate-500 text-xs">
        <Icon size={11} />{label}
      </div>
      <p className={`font-semibold text-sm ${color}`}>{value}</p>
    </div>
  );
}

function DayCard({ day, settings, t, isRTL, isToday }) {
  const date = new Date(day.date);
  const dayName = isToday
    ? (t.common.today)
    : (isRTL ? DAY_LABELS_AR : DAY_LABELS)[date.getDay()];
  const wavecat = getWaveCategory(day.waveHeight);

  return (
    <div className={`glass p-4 rounded-2xl space-y-3 ${isToday ? 'border border-cyan-500/30' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`font-bold text-sm ${isToday ? 'text-cyan-400' : 'text-white'}`}>{dayName}</p>
          <p className="text-slate-600 text-xs">{date.getDate()}/{date.getMonth() + 1}</p>
        </div>
        <div className="text-right">
          <p className="text-white text-lg">{getConditionIcon(day.condition)}</p>
          <p className="text-slate-500 text-[10px]">{day.condition}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-orange-300 font-bold text-xl">{formatTemperature(day.temperature, settings.tempUnit)}</p>
        <MoonPhaseDisplay phase={day.moonPhase} icon={day.moonIcon} illumination={day.moonIllumination} size="xs" />
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-xs">
        <div className="flex items-center gap-1 text-slate-400">
          <Wind size={10} className="flex-shrink-0" />
          <span>{formatWindSpeed(day.windSpeed, settings.windUnit)}</span>
          <span className="text-slate-600">{day.windDirection}</span>
        </div>
        <div className="flex items-center gap-1" style={{ color: wavecat.color }}>
          <Waves size={10} className="flex-shrink-0" />
          <span>{formatWaveHeight(day.waveHeight, settings.tideUnit)}</span>
        </div>
        <div className={`flex items-center gap-1 ${day.rainChance > 50 ? 'text-blue-400' : day.rainChance > 25 ? 'text-amber-400' : 'text-emerald-400'}`}>
          <Droplets size={10} className="flex-shrink-0" />
          <span>{day.rainChance}%</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <Sun size={10} className="flex-shrink-0" />
          <span>UV {day.uvIndex}</span>
        </div>
      </div>

      <div className="flex justify-between text-[10px] text-slate-600 border-t border-white/5 pt-2">
        <span>🌅 {day.sunrise}</span>
        <span>🌇 {day.sunset}</span>
      </div>
    </div>
  );
}

export default function WeatherForecast() {
  const { t, isRTL } = useLang();
  const { settings } = useAppStore();
  const { currentWeather: wx, weeklyWeather, loading, source, refresh } = useWeather();

  const wavecat = getWaveCategory(wx.waveHeight);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{t.weather.pageTitle}</h1>
            <p className="text-slate-400 text-sm mt-1">{t.weather.pageSubtitle}</p>
          </div>
          <SourceDot source={source} loading={loading} onRefresh={refresh} />
        </div>
      </div>

      <div className="page-content">
        {/* Today overview */}
        <div className="glass p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-5xl mb-1">{getConditionIcon(wx.condition)}</p>
              <p className="text-3xl font-bold text-white">{formatTemperature(wx.temperature, settings.tempUnit)}</p>
              <p className="text-slate-400 text-sm mt-0.5">{wx.condition} · {t.weather.today}</p>
            </div>
            <div className="text-right space-y-1">
              <div className="text-slate-400 text-sm">
                <span className="text-orange-300 font-medium">{t.weather.high} {formatTemperature(wx.temperature, settings.tempUnit)}</span>
              </div>
              <MoonPhaseDisplay phase={wx.moonPhase} icon={wx.moonIcon} illumination={wx.moonIllumination} size="sm" />
              <div className="flex items-center gap-2 text-xs text-slate-500 justify-end mt-2">
                <span>🌅 {wx.sunrise}</span>
                <span>🌇 {wx.sunset}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <StatChip icon={Wind} label={t.weather.wind}
              value={`${formatWindSpeed(wx.windSpeed, settings.windUnit)} ${wx.windDirection}`}
              color={wx.windSpeed > 30 ? 'text-red-400' : wx.windSpeed > 20 ? 'text-amber-400' : 'text-blue-300'} />
            <StatChip icon={Waves} label={t.weather.waves}
              value={`${formatWaveHeight(wx.waveHeight, settings.tideUnit)} — ${wavecat.label}`}
              color={wavecat.color} />
            <StatChip icon={Droplets} label={t.weather.rain}
              value={`${wx.rainChance}%`}
              color={wx.rainChance > 50 ? 'text-blue-400' : wx.rainChance > 25 ? 'text-amber-400' : 'text-emerald-400'} />
            <StatChip icon={Thermometer} label={t.weather.humidity}
              value={`${wx.humidity ?? '—'}%`} />
          </div>
        </div>

        {/* Marine conditions */}
        <div className="glass p-4 rounded-2xl">
          <p className="label mb-3">{t.weather.marineConditions}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <StatChip icon={Waves} label={t.weather.waveHeight}
              value={formatWaveHeight(wx.waveHeight, settings.tideUnit)} color={wavecat.color} />
            <StatChip icon={Wind} label={t.weather.windSpeed}
              value={`${formatWindSpeed(wx.windSpeed, settings.windUnit)}`}
              color="text-blue-300" />
            <StatChip icon={Eye} label={t.weather.visibility}
              value={wx.visibility ? `${(wx.visibility / 1000).toFixed(0)} km` : '—'}
              color="text-slate-300" />
            <StatChip icon={Gauge} label={t.weather.pressure}
              value={wx.pressure ? `${wx.pressure} hPa` : '—'}
              color="text-slate-300" />
          </div>
        </div>

        {/* Wind trend bar */}
        <div className="glass p-4 rounded-2xl">
          <p className="label mb-3">{t.weather.windForecast}</p>
          <div className="flex items-end gap-1 h-24">
            {weeklyWeather.map((day, i) => {
              const maxW = Math.max(...weeklyWeather.map(d => d.windSpeed), 1);
              const pct  = (day.windSpeed / maxW) * 100;
              const color = day.windSpeed > 30 ? '#ef4444' : day.windSpeed > 20 ? '#f59e0b' : '#22d3ee';
              const date  = new Date(day.date);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-[10px] text-slate-600 font-medium">
                    {formatWindSpeed(day.windSpeed, settings.windUnit).split(' ')[0]}
                  </p>
                  <div className="w-full flex items-end" style={{ height: 60 }}>
                    <div className="w-full rounded-t-sm" style={{ height: `${pct}%`, background: color, opacity: i === 0 ? 1 : 0.55 }} />
                  </div>
                  <p className="text-[10px] text-slate-500">{(isRTL ? DAY_LABELS_AR : DAY_LABELS)[date.getDay()]}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Wave trend bar */}
        <div className="glass p-4 rounded-2xl">
          <p className="label mb-3">{t.weather.waveForecast}</p>
          <div className="flex items-end gap-1 h-24">
            {weeklyWeather.map((day, i) => {
              const maxW = Math.max(...weeklyWeather.map(d => d.waveHeight), 0.5);
              const pct  = (day.waveHeight / maxW) * 100;
              const cat  = getWaveCategory(day.waveHeight);
              const date  = new Date(day.date);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <p className="text-[10px] text-slate-600 font-medium">
                    {formatWaveHeight(day.waveHeight, settings.tideUnit)}
                  </p>
                  <div className="w-full flex items-end" style={{ height: 60 }}>
                    <div className="w-full rounded-t-sm transition-all"
                      style={{ height: `${pct}%`, background: cat.color, opacity: i === 0 ? 1 : 0.55 }} />
                  </div>
                  <p className="text-[10px] text-slate-500">{(isRTL ? DAY_LABELS_AR : DAY_LABELS)[date.getDay()]}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-day cards */}
        <div>
          <p className="label mb-2.5">{t.weather.sevenDay}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {weeklyWeather.map((day, i) => (
              <DayCard key={i} day={day} settings={settings} t={t} isRTL={isRTL} isToday={i === 0} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
