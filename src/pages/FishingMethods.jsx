import { useState } from 'react';
import { X, Clock, Waves, Shield, Star } from 'lucide-react';
import { FISHING_METHODS } from '../data/mockFishingMethods.js';
import { Badge, DifficultyBadge } from '../components/ui/Badge.jsx';
import { useLang } from '../i18n/useLang.js';

function MethodCard({ method, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`glass-hover p-4 rounded-2xl text-left w-full border ${method.bg} transition-all duration-200`}
    >
      <div className="flex items-start gap-3">
        <span className="text-3xl">{method.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-white font-bold">{method.name}</p>
            <DifficultyBadge level={method.difficulty} />
          </div>
          <p className="text-slate-400 text-sm mt-1 line-clamp-2">{method.description}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Clock size={10} />{method.bestTide}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

function MethodDetail({ method, onClose, t }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className={`glass rounded-2xl border ${method.bg}`}>
          <div className="sticky top-0 px-5 py-4 flex items-center justify-between border-b border-white/8 bg-slate-900/80 backdrop-blur-md rounded-t-2xl z-10">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{method.emoji}</span>
              <div>
                <h2 className="text-white font-bold text-lg">{method.name}</h2>
                <DifficultyBadge level={method.difficulty} />
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="p-5 space-y-5">
            <p className="text-slate-300 text-sm leading-relaxed">{method.description}</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-slate-500 text-xs font-medium mb-1.5 flex items-center gap-1.5"><Clock size={11} />{t.methods.bestTime}</p>
                <p className="text-white text-sm">{method.bestTime}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <p className="text-slate-500 text-xs font-medium mb-1.5 flex items-center gap-1.5"><Waves size={11} />{t.methods.bestTide}</p>
                <p className="text-white text-sm">{method.bestTide}</p>
              </div>
            </div>

            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{t.methods.targetSpecies}</p>
              <div className="flex flex-wrap gap-1.5">
                {method.targetFish.map(f => <Badge key={f} color="cyan" size="sm">{f}</Badge>)}
              </div>
            </div>

            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{t.methods.gear}</p>
              <ul className="space-y-1.5">
                {method.gear.map((g, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-cyan-400 flex-shrink-0 mt-0.5">▸</span>{g}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{t.methods.baitLures}</p>
              <div className="flex flex-wrap gap-1.5">
                {[...method.bait, ...method.lures].map(b => (
                  <Badge key={b} color="blue" size="sm">{b}</Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Star size={11} />{t.methods.proTips}
              </p>
              <ul className="space-y-2">
                {method.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-amber-400 flex-shrink-0 mt-0.5">{i + 1}.</span>{tip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="warning-card">
              <Shield size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 text-xs font-medium uppercase tracking-wider mb-1">{t.methods.safety}</p>
                <p className="text-slate-400 text-sm">{method.safetyNotes}</p>
              </div>
            </div>

            <button onClick={onClose} className="btn-secondary w-full justify-center">{t.common.close}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FishingMethods() {
  const [selected, setSelected] = useState(null);
  const { t } = useLang();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-bold text-white">{t.methods.title}</h1>
        <p className="text-slate-400 text-sm mt-1">{t.methods.subtitle}</p>
      </div>

      <div className="page-content">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FISHING_METHODS.map((method) => (
            <MethodCard key={method.id} method={method} onClick={() => setSelected(method)} />
          ))}
        </div>
      </div>

      {selected && (
        <MethodDetail method={selected} onClose={() => setSelected(null)} t={t} />
      )}
    </div>
  );
}
