import { getMoonSymbol } from '../../services/weatherUtils.js';

export default function MoonPhaseDisplay({ phase, icon, illumination, size = 'md' }) {
  const symbol = getMoonSymbol(icon);
  const sizes = {
    sm: { emoji: 'text-xl', name: 'text-xs', pct: 'text-[10px]' },
    md: { emoji: 'text-3xl', name: 'text-sm', pct: 'text-xs' },
    lg: { emoji: 'text-5xl', name: 'text-base', pct: 'text-sm' },
  };
  const s = sizes[size] ?? sizes.md;

  return (
    <div className="flex flex-col items-center gap-1">
      <span className={s.emoji} role="img" aria-label={phase}>{symbol}</span>
      <div className="text-center">
        <p className={`font-medium text-white ${s.name}`}>{phase}</p>
        <p className={`text-slate-500 ${s.pct}`}>{illumination}% lit</p>
      </div>
    </div>
  );
}
