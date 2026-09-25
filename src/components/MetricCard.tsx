import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  trendText?: string;
  accentColor?: 'cyan' | 'emerald' | 'rose' | 'amber' | 'indigo';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subValue,
  icon: Icon,
  trend,
  trendText,
  accentColor = 'cyan',
}) => {
  const colorMap = {
    cyan: 'text-cyan-400 border-cyan-500/20 bg-cyan-950/10 hover:border-cyan-500/40',
    emerald: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/10 hover:border-emerald-500/40',
    rose: 'text-rose-400 border-rose-500/20 bg-rose-950/10 hover:border-rose-500/40',
    amber: 'text-amber-400 border-amber-500/20 bg-amber-950/10 hover:border-amber-500/40',
    indigo: 'text-indigo-400 border-indigo-500/20 bg-indigo-950/10 hover:border-indigo-500/40',
  };

  const iconBgMap = {
    cyan: 'bg-cyan-500/10 text-cyan-400',
    emerald: 'bg-emerald-500/10 text-emerald-400',
    rose: 'bg-rose-500/10 text-rose-400',
    amber: 'bg-amber-500/10 text-amber-400',
    indigo: 'bg-indigo-500/10 text-indigo-400',
  };

  return (
    <div className={`p-4 rounded-xl border bg-slate-900/60 transition-all duration-200 ${colorMap[accentColor]}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <div className={`p-2 rounded-lg ${iconBgMap[accentColor]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-2.5">
        <div className="text-xl font-bold font-mono tracking-tight text-white tabular-nums">
          {value}
        </div>
        {subValue && (
          <div className="mt-0.5 text-xs text-slate-400">
            {subValue}
          </div>
        )}
      </div>

      {trendText && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          {trend === 'up' && <span className="font-mono text-emerald-400">▲</span>}
          {trend === 'down' && <span className="font-mono text-rose-400">▼</span>}
          <span className="text-slate-400">{trendText}</span>
        </div>
      )}
    </div>
  );
};
