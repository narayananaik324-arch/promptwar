import React from 'react';
import { MatchLabel, MatchFactorBreakdown } from '../../types';

interface ConfidenceMeterProps {
  score: number;
  label?: MatchLabel;
  size?: 'sm' | 'md' | 'lg';
  showBreakdown?: boolean;
  factorBreakdown?: MatchFactorBreakdown;
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({
  score,
  label,
  size = 'md',
  showBreakdown = false,
  factorBreakdown,
}) => {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  let colorClass = 'text-rose-400 stroke-rose-500';
  let bgGradient = 'from-rose-500/20 to-rose-600/10 border-rose-500/30';
  let badgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/40';

  if (clampedScore >= 80) {
    colorClass = 'text-emerald-400 stroke-emerald-500';
    bgGradient = 'from-emerald-500/20 to-teal-600/10 border-emerald-500/30';
    badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  } else if (clampedScore >= 65) {
    colorClass = 'text-amber-400 stroke-amber-500';
    bgGradient = 'from-amber-500/20 to-orange-600/10 border-amber-500/30';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
  }

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center">
        <svg className={`${size === 'lg' ? 'w-32 h-32' : size === 'sm' ? 'w-16 h-16' : 'w-24 h-24'} transform -rotate-90`}>
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            className="stroke-slate-800"
            strokeWidth={size === 'lg' ? '8' : '6'}
            fill="transparent"
          />
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            className={`${colorClass} transition-all duration-1000 ease-out`}
            strokeWidth={size === 'lg' ? '8' : '6'}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`font-bold font-display ${size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-base' : 'text-xl'} ${colorClass}`}>
            {clampedScore}%
          </span>
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
            Match
          </span>
        </div>
      </div>

      {label && (
        <span className={`mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeColor}`}>
          {label}
        </span>
      )}

      {showBreakdown && factorBreakdown && (
        <div className="w-full mt-4 space-y-2 bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
          <div className="text-slate-400 font-semibold mb-1 flex items-center justify-between">
            <span>AI Factor Breakdown</span>
            <span className="text-[10px] text-campus-400">Weighted Engine</span>
          </div>

          <div className="space-y-1.5">
            <div>
              <div className="flex justify-between text-slate-300 text-[11px] mb-0.5">
                <span>Visual / Image (35%)</span>
                <span className="font-mono">{factorBreakdown.visualScore}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-campus-500 rounded-full" style={{ width: `${factorBreakdown.visualScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 text-[11px] mb-0.5">
                <span>Semantic & Description (25%)</span>
                <span className="font-mono">{factorBreakdown.semanticScore}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${factorBreakdown.semanticScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 text-[11px] mb-0.5">
                <span>Distinctive Details (15%)</span>
                <span className="font-mono">{factorBreakdown.characteristicsScore}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${factorBreakdown.characteristicsScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 text-[11px] mb-0.5">
                <span>Campus Location (15%)</span>
                <span className="font-mono">{factorBreakdown.locationScore}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${factorBreakdown.locationScore}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 text-[11px] mb-0.5">
                <span>Time Delta (10%)</span>
                <span className="font-mono">{factorBreakdown.timeScore}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${factorBreakdown.timeScore}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
