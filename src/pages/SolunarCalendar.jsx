import { useMemo } from 'react';
import { Moon } from 'lucide-react';
import { computeSolunar, solunarLabel } from '../services/solunarEngine.js';
import { useWeather } from '../context/WeatherContext.jsx';
import MoonPhaseDisplay from '../components/ui/MoonPhaseDisplay.jsx';
import { useLang } from '../i18n/useLang.js';

const DAY_LABELS    = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const DAY_LABELS_AR = ['أحد','اثن','ثلا','أرب','خمي','جمع','سبت'];

function ScoreBar({ score }) {
  const { color } = solunarLabel(score);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-white/8 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-xs font-bold w-8 text-right" style={{ color }}>{score}</span>
    </div>
  );
}

function HourlyChart({ hourly }) {
  const max = Math.max(...hourly);
  return (
    <div className="flex items-end gap-px h-16">
      {hourly.map((v, h) => {
        const pct  = (v / max) * 100;
        const isNow = h === new Date().getHours();
        let color = '#334155';
        if (v >= 80) color = '#10b981';
        else if (v >= 65) color = '#22d3ee';
        else if (v >= 50) color = '#f59e0b';
        return (
          <div key={h} className="flex-1 flex flex-col items-center gap-0.5 group relative">
            <div className="w-full rounded-t-sm transition-all"
              style={{ height: `${Math.max(pct, 5)}%`, background: isNow ? '#22d3ee' : color, opacity: isNow ? 1 : 0.7 }} />
            {(h % 6 === 0) && (
              <span className="text-[8px] text-slate-700">{String(h).padStart(2,'0')}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PeriodRow({ period, t }) {
  const isMajor = period.type === 'major';
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
      isMajor ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-cyan-500/8 border-cyan-500/15'
    }`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
        isMajor ? 'bg-emerald-500/20' : 'bg-cyan-500/15'
      }`}>
        {isMajor ? '🌙' : '🌕'}
      </div>
      <div className="flex-1">
        <p className={`text-sm font-bold ${isMajor ? 'text-emerald-400' : 'text-cyan-400'}`}>
          {isMajor ? t.solunar.major : t.solunar.minor}
        </p>
        <p className="text-slate-500 text-xs">{isMajor ? t.solunar.majorDesc : t.solunar.minorDesc}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-white font-bold text-sm">{period.start}</p>
        <p className="text-slate-600 text-xs">— {period.end}</p>
      </div>
    </div>
  );
}

export default function SolunarCalendar() {
  const { t, isRTL } = useLang();
  const { weeklyWeather } = useWeather();

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return computeSolunar(d);
  }, []);

  const week = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      d.setHours(12, 0, 0, 0);
      return { ...computeSolunar(d), date: new Date(d) };
    });
  }, []);

  const { label: todayLabel, color: todayColor } = solunarLabel(today.dailyScore);
  const currentHour = new Date().getHours();
  const currentIntensity = today.hourly[currentHour];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-bold text-white">{t.solunar.title}</h1>
        <p className="text-slate-400 text-sm mt-1">{t.solunar.subtitle}</p>
      </div>

      <div className="page-content">
        {/* Today score + moon */}
        <div className="glass p-5 rounded-2xl">
          <div className="flex items-center gap-5">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full flex items-center justify-center relative"
                style={{ background: `conic-gradient(${todayColor} ${today.dailyScore * 3.6}deg, rgba(255,255,255,0.05) 0deg)` }}>
                <div className="w-20 h-20 rounded-full bg-slate-900/90 flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold" style={{ color: todayColor }}>{today.dailyScore}</p>
                  <p className="text-slate-600 text-[10px]">/ 100</p>
                </div>
              </div>
              <p className="text-sm font-bold mt-2" style={{ color: todayColor }}>{todayLabel}</p>
            </div>
            <div className="flex-1 space-y-3">
              <p className="text-slate-400 text-xs uppercase tracking-wider">{t.solunar.todayScore}</p>
              {weeklyWeather[0] && (
                <MoonPhaseDisplay
                  phase={weeklyWeather[0].moonPhase}
                  icon={weeklyWeather[0].moonIcon}
                  illumination={weeklyWeather[0].moonIllumination}
                  size="sm"
                />
              )}
              <div className="text-sm text-slate-400">
                <p>Current intensity: <span className="font-bold" style={{ color: todayColor }}>{currentIntensity}%</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Best hours chart */}
        <div className="glass p-4 rounded-2xl">
          <p className="label mb-3">{t.solunar.bestHours}</p>
          <HourlyChart hourly={today.hourly} />
          <div className="flex gap-3 mt-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <div className="w-2 h-2 rounded-full bg-emerald-400" /> Excellent (80+)
            </div>
            <div className="flex items-center gap-1.5 text-xs text-cyan-400">
              <div className="w-2 h-2 rounded-full bg-cyan-400" /> Good (65+)
            </div>
            <div className="flex items-center gap-1.5 text-xs text-amber-400">
              <div className="w-2 h-2 rounded-full bg-amber-400" /> Average (50+)
            </div>
          </div>
        </div>

        {/* Today's periods */}
        <div>
          <p className="label mb-2.5">Today's Feeding Periods</p>
          <div className="space-y-2.5">
            {today.periods.map((p, i) => (
              <PeriodRow key={i} period={p} t={t} />
            ))}
          </div>
        </div>

        {/* 7-day calendar */}
        <div>
          <p className="label mb-2.5">{t.solunar.sevenDay}</p>
          <div className="glass rounded-2xl overflow-hidden divide-y divide-white/5">
            {week.map((day, i) => {
              const { label, color } = solunarLabel(day.dailyScore);
              const dayName = i === 0
                ? t.common.today
                : i === 1
                ? t.common.tomorrow
                : (isRTL ? DAY_LABELS_AR : DAY_LABELS)[day.date.getDay()];
              const wx = weeklyWeather[i];
              return (
                <div key={i} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-14 flex-shrink-0">
                    <p className={`font-semibold text-sm ${i === 0 ? 'text-cyan-400' : 'text-white'}`}>{dayName}</p>
                    <p className="text-slate-600 text-xs">{day.date.getDate()}/{day.date.getMonth() + 1}</p>
                  </div>
                  <div className="flex-1">
                    <ScoreBar score={day.dailyScore} />
                    <div className="flex gap-2 mt-1.5 text-[10px] text-slate-600">
                      {day.periods.filter(p => p.type === 'major').map((p, j) => (
                        <span key={j} className="text-emerald-600">🌙 {p.start}</span>
                      ))}
                      {day.periods.filter(p => p.type === 'minor').slice(0, 1).map((p, j) => (
                        <span key={j} className="text-cyan-700">🌕 {p.start}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {wx && <MoonPhaseDisplay phase={wx.moonPhase} icon={wx.moonIcon} illumination={wx.moonIllumination} size="xs" />}
                    <span className="text-xs font-bold w-10 text-right" style={{ color }}>{day.dailyScore}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tip */}
        <div className="tip-card">
          <Moon size={15} className="text-cyan-400 flex-shrink-0" />
          <p className="text-slate-300 text-sm">{t.solunar.tip}</p>
        </div>
      </div>
    </div>
  );
}
