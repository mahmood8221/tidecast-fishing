import { X, TrendingUp, Wind, Waves, Moon, CloudRain } from 'lucide-react';
import ScoreRing from '../ui/ScoreRing.jsx';
import { getScoreColor } from '../../services/fishingScore.js';

export default function GoFishingModal({ scoreData, weather, tideStatus, onClose }) {
  if (!scoreData) return null;
  const { score, verdict, verdictMessage, explanation, warnings, factors } = scoreData;
  const color = getScoreColor(score);

  const verdictEmoji =
    score >= 85 ? '🎣' :
    score >= 70 ? '👍' :
    score >= 50 ? '🤔' : '⚠️';

  const verdictBg =
    score >= 85 ? 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30' :
    score >= 70 ? 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30' :
    score >= 50 ? 'from-amber-500/20 to-amber-500/5 border-amber-500/30' :
    'from-red-500/20 to-red-500/5 border-red-500/30';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md animate-slide-up">
        <div className="glass rounded-2xl overflow-hidden">
          {/* Header */}
          <div className={`bg-gradient-to-b ${verdictBg} border-b border-white/8 px-5 py-5`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">Go Fishing Now?</p>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{verdictEmoji}</span>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{verdict}</h2>
                    <p className="text-slate-300 text-sm mt-0.5">{verdictMessage}</p>
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors ml-3 flex-shrink-0">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="px-5 py-4 space-y-4">
            {/* Score ring + explanation */}
            <div className="flex items-center gap-4">
              <ScoreRing score={score} size={100} strokeWidth={8} />
              <div>
                <p className="text-slate-300 text-sm leading-relaxed">{explanation}</p>
              </div>
            </div>

            {/* Warnings */}
            {warnings.length > 0 && (
              <div className="space-y-2">
                {warnings.map((w, i) => (
                  <div key={i} className="warning-card">
                    <span className="text-red-400 text-sm mt-0.5">⚠️</span>
                    <p className="text-red-300 text-sm">{w}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Score factors */}
            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2.5">Score breakdown</p>
              <div className="space-y-2">
                {factors.map((f) => (
                  <div key={f.name} className="flex items-center gap-3">
                    <div className="w-20 text-slate-500 text-xs flex-shrink-0">{f.name}</div>
                    <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(f.points / f.max) * 100}%`,
                          background: f.positive ? '#22d3ee' : '#f59e0b',
                        }}
                      />
                    </div>
                    <div className="text-xs text-slate-400 w-14 text-right flex-shrink-0">
                      {f.points}/{f.max} pts
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current conditions quick summary */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <p className="text-slate-500 text-xs">Tide Status</p>
                <p className="text-white text-sm font-semibold mt-0.5">{tideStatus?.status ?? '—'}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 text-center">
                <p className="text-slate-500 text-xs">Wind</p>
                <p className="text-white text-sm font-semibold mt-0.5">{weather?.windSpeed ?? '—'} km/h {weather?.windDirection ?? ''}</p>
              </div>
            </div>

            <button onClick={onClose} className="btn-secondary w-full justify-center">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
