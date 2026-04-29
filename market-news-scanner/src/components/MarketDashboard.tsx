import type { MarketQuote } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  quotes: MarketQuote[];
  loading: boolean;
}

const CATEGORY_LABELS: Record<MarketQuote['category'], string> = {
  index: 'Indices',
  stock: 'Stocks',
  crypto: 'Crypto',
  commodity: 'Commodities',
  forex: 'Forex',
};

const CATEGORY_ORDER: MarketQuote['category'][] = ['index', 'stock', 'crypto', 'commodity', 'forex'];

function PricePill({ quote }: { quote: MarketQuote }) {
  const isUp = quote.changePercent > 0;
  const isDown = quote.changePercent < 0;

  return (
    <div className="flex items-center justify-between py-3 px-4 bg-slate-800/60 rounded-xl border border-slate-700/40 hover:border-slate-600/60 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={clsx(
            'w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0',
            isUp ? 'bg-emerald-500/20 text-emerald-400' : isDown ? 'bg-red-500/20 text-red-400' : 'bg-slate-600/30 text-slate-400'
          )}
        >
          {isUp ? <TrendingUp size={16} /> : isDown ? <TrendingDown size={16} /> : <Minus size={16} />}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-white text-sm leading-tight truncate">{quote.symbol}</div>
          <div className="text-slate-400 text-xs truncate">{quote.name}</div>
        </div>
      </div>
      <div className="text-right flex-shrink-0 ml-2">
        <div className="text-white font-mono text-sm font-semibold">
          {quote.category === 'forex'
            ? quote.price.toFixed(4)
            : quote.price >= 1000
            ? quote.price.toLocaleString('en-US', { maximumFractionDigits: 0 })
            : quote.price.toFixed(2)}
        </div>
        <div
          className={clsx(
            'text-xs font-mono font-medium',
            isUp ? 'text-emerald-400' : isDown ? 'text-red-400' : 'text-slate-400'
          )}
        >
          {isUp ? '+' : ''}
          {quote.changePercent.toFixed(2)}%
        </div>
      </div>
    </div>
  );
}

function SkeletonPill() {
  return (
    <div className="flex items-center justify-between py-3 px-4 bg-slate-800/40 rounded-xl border border-slate-700/30 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-slate-700/50" />
        <div className="space-y-1.5">
          <div className="h-3 w-12 bg-slate-700/50 rounded" />
          <div className="h-2.5 w-20 bg-slate-700/30 rounded" />
        </div>
      </div>
      <div className="space-y-1.5 text-right">
        <div className="h-3 w-16 bg-slate-700/50 rounded ml-auto" />
        <div className="h-2.5 w-10 bg-slate-700/30 rounded ml-auto" />
      </div>
    </div>
  );
}

export default function MarketDashboard({ quotes, loading }: Props) {
  const grouped = CATEGORY_ORDER.reduce(
    (acc, cat) => {
      const items = quotes.filter((q) => q.category === cat);
      if (items.length > 0) acc[cat] = items;
      return acc;
    },
    {} as Partial<Record<MarketQuote['category'], MarketQuote[]>>
  );

  // Summary bar
  const indices = quotes.filter((q) => q.category === 'index');
  const bulls = quotes.filter((q) => q.changePercent > 0).length;
  const bears = quotes.filter((q) => q.changePercent < 0).length;

  return (
    <div className="space-y-4 pb-6">
      {/* Summary strip */}
      {!loading && indices.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {indices.map((idx) => (
            <div
              key={idx.symbol}
              className={clsx(
                'flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold border',
                idx.changePercent > 0
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : idx.changePercent < 0
                  ? 'bg-red-500/10 text-red-400 border-red-500/20'
                  : 'bg-slate-700/30 text-slate-400 border-slate-600/20'
              )}
            >
              {idx.name} &nbsp;
              <span className="font-mono">
                {idx.changePercent > 0 ? '+' : ''}
                {idx.changePercent.toFixed(2)}%
              </span>
            </div>
          ))}
          <div className="flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold border bg-slate-700/20 text-slate-400 border-slate-600/20">
            {bulls} ▲ &nbsp; {bears} ▼
          </div>
        </div>
      )}

      {/* Skeleton while loading */}
      {loading && (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonPill key={i} />
          ))}
        </div>
      )}

      {/* Grouped quotes */}
      {!loading &&
        (CATEGORY_ORDER as MarketQuote['category'][])
          .filter((cat) => grouped[cat])
          .map((cat) => (
            <div key={cat}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 px-1">
                {CATEGORY_LABELS[cat]}
              </h3>
              <div className="space-y-2">
                {grouped[cat]!.map((q) => (
                  <PricePill key={q.symbol} quote={q} />
                ))}
              </div>
            </div>
          ))}
    </div>
  );
}
