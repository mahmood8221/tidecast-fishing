import { useState } from 'react';
import { Search, X, Fish } from 'lucide-react';
import { FISH_SPECIES } from '../data/mockFishSpecies.js';
import { Badge, DifficultyBadge } from '../components/ui/Badge.jsx';
import { useLang } from '../i18n/useLang.js';

function SpeciesCard({ fish, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`glass-hover p-4 rounded-2xl text-left w-full border ${fish.bgColor} transition-all duration-200`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${fish.color} flex items-center justify-center text-2xl flex-shrink-0`}>
          {fish.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-white font-bold">{fish.name}</p>
              <p className="text-slate-500 text-xs">{fish.localName}</p>
            </div>
            <DifficultyBadge level={fish.difficulty} />
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {fish.tags.map(tag => <Badge key={tag} color="slate" size="xs">{tag}</Badge>)}
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-2 text-xs text-slate-500">
            <span>⚓ {fish.preferredDepth}</span>
            <span>🎣 {fish.bestMethod.split(',')[0]}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

function SpeciesDetail({ fish, onClose, t }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className={`glass rounded-2xl border ${fish.bgColor}`}>
          <div className="sticky top-0 px-5 py-4 border-b border-white/8 bg-slate-900/80 backdrop-blur-md rounded-t-2xl z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${fish.color} flex items-center justify-center text-2xl`}>
                  {fish.emoji}
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">{fish.name}</h2>
                  <p className="text-slate-400 text-sm">{fish.localName}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="p-5 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {fish.tags.map(tag => <Badge key={tag} color="slate" size="sm">{tag}</Badge>)}
              <DifficultyBadge level={fish.difficulty} />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: t.species.bestTime, value: fish.bestTime, icon: '⏰' },
                { label: t.tide.label,       value: fish.bestTide,  icon: '🌊' },
                { label: t.species.depth,    value: fish.preferredDepth, icon: '⚓' },
                { label: t.species.season,   value: fish.season,    icon: '📅' },
                { label: t.species.avgWeight,value: fish.averageWeight, icon: '⚖️' },
                { label: t.species.habitat,  value: fish.habitat,   icon: '🪸' },
              ].map(({ label, value, icon }) => (
                <div key={label} className="bg-white/5 rounded-xl p-3">
                  <p className="text-slate-500 text-[10px] font-medium uppercase tracking-wider mb-1">{icon} {label}</p>
                  <p className="text-white text-sm font-medium leading-snug">{value}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{t.species.bait}</p>
              <div className="flex flex-wrap gap-1.5">
                {fish.bestBait.map(b => <Badge key={b} color="amber" size="sm">{b}</Badge>)}
              </div>
            </div>

            {fish.bestLure?.length > 0 && (
              <div>
                <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{t.species.lures}</p>
                <div className="flex flex-wrap gap-1.5">
                  {fish.bestLure.map(l => <Badge key={l} color="violet" size="sm">{l}</Badge>)}
                </div>
              </div>
            )}

            <div className="bg-white/5 rounded-xl p-3.5">
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-1.5">{t.species.method}</p>
              <p className="text-white font-medium">{fish.bestMethod}</p>
            </div>

            <div>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-2">{t.species.anglerNotes}</p>
              <p className="text-slate-300 text-sm leading-relaxed">{fish.notes}</p>
            </div>

            <button onClick={onClose} className="btn-secondary w-full justify-center">{t.common.close}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FishSpeciesGuide() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const { t } = useLang();

  const filtered = FISH_SPECIES.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.localName.toLowerCase().includes(search.toLowerCase()) ||
    f.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="text-2xl font-bold text-white">{t.species.title}</h1>
        <p className="text-slate-400 text-sm mt-1">{FISH_SPECIES.length} {t.species.title?.toLowerCase()}</p>

        <div className="mt-3 relative">
          <Search size={15} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder={t.species.searchPlaceholder}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/8 border border-white/15 rounded-xl ps-9 pe-4 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/12 transition-all"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="page-content">
        {filtered.length === 0 ? (
          <div className="glass p-10 rounded-2xl text-center">
            <Fish size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">{t.species.noResults} "{search}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map(fish => (
              <SpeciesCard key={fish.id} fish={fish} onClick={() => setSelected(fish)} />
            ))}
          </div>
        )}

        <div className="tip-card">
          <span className="text-cyan-400 text-base flex-shrink-0">💡</span>
          <p className="text-slate-300 text-sm">{t.species.regulationsNote}</p>
        </div>
      </div>

      {selected && (
        <SpeciesDetail fish={selected} onClose={() => setSelected(null)} t={t} />
      )}
    </div>
  );
}
