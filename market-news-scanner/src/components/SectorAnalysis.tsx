import type { MarketAnalysis } from '../types';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, Zap } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  analysis: MarketAnalysis | null;
  loading: boolean;
}

const SECTOR_ICONS: Record<string, string> = {
  Technology: '💻',
  Healthcare: '🏥',
  Energy: '⛽',
  Financials: '🏦',
  'Consumer Discretionary': '🛍️',
  'Consumer Staples': '🛒',
  Industrials: '🏭',
  'Real Estate': '🏢',
  Utilities: '⚡',
  Materials: '⛏️',
  'Communication Services': '📡',
};

function SentimentBar({ score }: { score: number }) {
  const pct = ((score + 10) / 20) * 100;
  return (
    <div className="w-full h-2 bg-slate-700/60 rounded-full overflow-hidden">
      <div
        className={clsx(
          'h-full rounded-full transition-all duration-500',
          score > 3 ? 'bg-emerald-500' : score < -3 ? 'bg-red-500' : 'bg-amber-400'
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function SectorCard({ sector }: { sector: MarketAnalysis['sectorImpacts'][0] }) {
  const isUp = sector.impact === 'bullish';
  const isDown = sector.impact === 'bearish';
  const icon = SECTOR_ICONS[sector.sector] || '📊';

  return (
    <div className="bg-slate-800/60 rounded-xl border border-slate-700/40 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span className="text-white font-semibold text-sm">{sector.sector}</span>
        </div>
        <div
          className={clsx(
            'flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
            isUp ? 'bg-emerald-500/20 text-emerald-400' : isDown ? 'bg-red-500/20 text-red-400' : 'bg-slate-600/30 text-slate-400'
          )}
        >
          {isUp ? <TrendingUp size={12} /> : isDown ? <TrendingDown size={12} /> : <Minus size={12} />}
          <span>{sector.impact}</span>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>Bearish</span>
          <span className={clsx('font-semibold', isUp ? 'text-emerald-400' : isDown ? 'text-red-400' : 'text-amber-400')}>
            Score: {sector.score > 0 ? '+' : ''}{sector.score}
          </span>
          <span>Bullish</span>
        </div>
        <SentimentBar score={sector.score} />
      </div>

      <p className="text-slate-400 text-xs leading-relaxed mb-3">{sector.reasoning}</p>

      {sector.affectedStocks.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {sector.affectedStocks.map((ticker) => (
            <span
              key={ticker}
              className="px-2 py-0.5 bg-slate-700/50 text-slate-300 text-xs rounded font-mono border border-slate-600/30"
            >
              {ticker}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-slate-800/40 rounded-xl border border-slate-700/30 p-4 space-y-3 animate-pulse">
      <div className="flex justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-slate-700/50 rounded" />
          <div className="h-4 w-28 bg-slate-700/50 rounded" />
        </div>
        <div className="h-6 w-20 bg-slate-700/40 rounded-full" />
      </div>
      <div className="h-2 bg-slate-700/50 rounded-full" />
      <div className="h-3 w-full bg-slate-700/40 rounded" />
      <div className="h-3 w-2/3 bg-slate-700/30 rounded" />
    </div>
  );
}

export default function SectorAnalysis({ analysis, loading }: Props) {
  return (
    <div className="space-y-4 pb-6">
      {/* Overall sentiment */}
      {!loading && analysis && (
        <div
          className={clsx(
            'rounded-xl p-4 border',
            analysis.marketSentiment === 'bullish'
              ? 'bg-emerald-500/10 border-emerald-500/25'
              : analysis.marketSentiment === 'bearish'
              ? 'bg-red-500/10 border-red-500/25'
              : 'bg-amber-500/10 border-amber-500/25'
          )}
        >
          <div className="flex items-center gap-2 mb-2">
            {analysis.marketSentiment === 'bullish' ? (
              <TrendingUp size={18} className="text-emerald-400" />
            ) : analysis.marketSentiment === 'bearish' ? (
              <TrendingDown size={18} className="text-red-400" />
            ) : (
              <Minus size={18} className="text-amber-400" />
            )}
            <span
              className={clsx(
                'font-bold text-sm uppercase tracking-wide',
                analysis.marketSentiment === 'bullish'
                  ? 'text-emerald-400'
                  : analysis.marketSentiment === 'bearish'
                  ? 'text-red-400'
                  : 'text-amber-400'
              )}
            >
              {analysis.marketSentiment} sentiment · {analysis.sentimentScore > 0 ? '+' : ''}{analysis.sentimentScore}/10
            </span>
          </div>
          <p className="text-slate-200 font-semibold text-sm leading-snug mb-1">{analysis.headline}</p>
          <p className="text-slate-400 text-xs leading-relaxed">{analysis.summary}</p>
        </div>
      )}

      {/* Risks & Opportunities */}
      {!loading && analysis && (
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-red-500/8 rounded-xl border border-red-500/20 p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <AlertTriangle size={14} className="text-red-400" />
              <span className="text-red-400 font-semibold text-xs uppercase tracking-wide">Key Risks</span>
            </div>
            <ul className="space-y-1.5">
              {analysis.keyRisks.map((risk, i) => (
                <li key={i} className="text-slate-300 text-xs leading-snug flex gap-2">
                  <span className="text-red-500 mt-0.5 flex-shrink-0">•</span>
                  {risk}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-500/8 rounded-xl border border-emerald-500/20 p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <Zap size={14} className="text-emerald-400" />
              <span className="text-emerald-400 font-semibold text-xs uppercase tracking-wide">Opportunities</span>
            </div>
            <ul className="space-y-1.5">
              {analysis.opportunities.map((opp, i) => (
                <li key={i} className="text-slate-300 text-xs leading-snug flex gap-2">
                  <span className="text-emerald-500 mt-0.5 flex-shrink-0">•</span>
                  {opp}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Sector cards */}
      {loading && Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}

      {!loading && analysis && (
        <>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-1">
            Sector Breakdown
          </h3>
          <div className="space-y-3">
            {[...analysis.sectorImpacts]
              .sort((a, b) => Math.abs(b.score) - Math.abs(a.score))
              .map((sector) => (
                <SectorCard key={sector.sector} sector={sector} />
              ))}
          </div>
        </>
      )}

      {!loading && !analysis && (
        <div className="text-center py-12 text-slate-500">
          <p className="text-sm">No analysis available yet</p>
          <p className="text-xs mt-1">Tap refresh to generate AI analysis</p>
        </div>
      )}
    </div>
  );
}
