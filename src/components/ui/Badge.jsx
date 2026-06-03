export function Badge({ children, color = 'cyan', size = 'sm' }) {
  const colors = {
    cyan:    'bg-cyan-500/15 border-cyan-500/30 text-cyan-400',
    blue:    'bg-blue-500/15 border-blue-500/30 text-blue-400',
    emerald: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
    amber:   'bg-amber-500/15 border-amber-500/30 text-amber-400',
    red:     'bg-red-500/15 border-red-500/30 text-red-400',
    slate:   'bg-slate-500/15 border-slate-500/30 text-slate-400',
    violet:  'bg-violet-500/15 border-violet-500/30 text-violet-400',
    orange:  'bg-orange-500/15 border-orange-500/30 text-orange-400',
  };
  const sizes = {
    xs: 'text-[10px] px-1.5 py-0.5',
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${colors[color] ?? colors.cyan} ${sizes[size] ?? sizes.sm}`}>
      {children}
    </span>
  );
}

export function DifficultyBadge({ level }) {
  const map = {
    'Beginner':     { color: 'emerald', dots: 1 },
    'Intermediate': { color: 'amber',   dots: 2 },
    'Advanced':     { color: 'red',     dots: 3 },
  };
  const { color, dots } = map[level] ?? { color: 'slate', dots: 1 };
  return (
    <Badge color={color} size="sm">
      {'●'.repeat(dots)}{'○'.repeat(3 - dots)} {level}
    </Badge>
  );
}
