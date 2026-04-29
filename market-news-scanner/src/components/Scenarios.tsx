import type { MarketAnalysis, Scenario } from '../types';
import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  analysis: MarketAnalysis | null;
  loading: boolean;
}

const PROB_CONFIG = {
  high: { label: 'High probability', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', bar: 'bg-emerald-500', width: '75%' },
  medium: { label: 'Medium probability', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30', bar: 'bg-amber-400', width: '50%' },
  low: { label: 'Low probability', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', bar: 'bg-red-500', width: '20%' },
};

const RISK_CONFIG = {
  low: { label: 'Low risk', icon: <CheckCircle2 size={12} />, color: 'text-emerald-400 bg-emerald-500/15' },
  medium: { label: 'Medium risk', icon: <AlertTriangle size={12} />, color: 'text-amber-400 bg-amber-500/15' },
  high: { label: 'High risk', icon: <AlertTriangle size={12} />, color: 'text-red-400 bg-red-500/15' },
};

function ScenarioCard({ scenario, index }: { scenario: Scenario; index: number }) {
  const prob = PROB_CONFIG[scenario.probability];
  const risk = RISK_CONFIG[scenario.riskLevel];

  const SCENARIO_EMOJI = ['🟢', '🟡', '🔴'];

  return (
    <div className={clsx('rounded-xl border p-4', prob.bg)}>
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-lg">{SCENARIO_EMOJI[index] || '📊'}</span>
          <h3 className="text-white font-bold text-sm leading-tight">{scenario.title}</h3>
        </div>
        <span className={clsx('text-xs px-2 py-1 rounded-full font-semibold flex items-center gap-1 flex-shrink-0', risk.color)}>
          {risk.icon}
          {risk.label}
        </span>
      </div>

      {/* Probability bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className={clsx('text-xs font-semibold', prob.color)}>{prob.label}</span>
          <div className="flex items-center gap-1 text-slate-400 text-xs">
            <Clock size={11} />
            <span>{scenario.timeframe}</span>
          </div>
        </div>
        <div className="h-1.5 bg-slate-700/60 rounded-full overflow-hidden">
          <div className={clsx('h-full rounded-full', prob.bar)} style={{ width: prob.width }} />
        </div>
      </div>

      <p className="text-slate-300 text-xs leading-relaxed mb-4">{scenario.description}</p>

      <div>
        <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Action Items</div>
        <ul className="space-y-2">
          {scenario.actionItems.map((action, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-slate-500 text-xs mt-0.5 flex-shrink-0 font-mono">{i + 1}.</span>
              <span className="text-slate-200 text-xs leading-snug">{action}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-slate-800/40 rounded-xl border border-slate-700/30 p-4 space-y-3 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-slate-700/50 rounded" />
          <div className="h-4 w-40 bg-slate-700/50 rounded" />
        </div>
        <div className="h-6 w-20 bg-slate-700/40 rounded-full" />
      </div>
      <div className="h-1.5 bg-slate-700/50 rounded-full" />
      <div className="space-y-1.5">
        <div className="h-3 w-full bg-slate-700/40 rounded" />
        <div className="h-3 w-4/5 bg-slate-700/30 rounded" />
      </div>
      <div className="space-y-2 pt-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-3 bg-slate-700/30 rounded" style={{ width: `${70 + i * 8}%` }} />
        ))}
      </div>
    </div>
  );
}

export default function Scenarios({ analysis, loading }: Props) {
  return (
    <div className="space-y-4 pb-6">
      {!loading && analysis && (
        <div className="bg-slate-800/40 rounded-xl border border-slate-700/30 p-3 text-center">
          <p className="text-slate-400 text-xs leading-relaxed">
            AI-generated scenarios based on today's market data and news.{' '}
            <span className="text-slate-500">Not financial advice.</span>
          </p>
        </div>
      )}

      {loading && Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}

      {!loading && analysis && (
        <div className="space-y-3">
          {analysis.scenarios.map((scenario, i) => (
            <ScenarioCard key={i} scenario={scenario} index={i} />
          ))}
        </div>
      )}

      {!loading && !analysis && (
        <div className="text-center py-12 text-slate-500">
          <p className="text-sm">No scenarios available yet</p>
          <p className="text-xs mt-1">Tap refresh to generate AI analysis</p>
        </div>
      )}

      {/* Disclaimer */}
      {!loading && analysis && (
        <div className="text-center pt-2">
          <p className="text-slate-600 text-xs">
            ⚠️ For educational purposes only. Always do your own research.
          </p>
        </div>
      )}
    </div>
  );
}
