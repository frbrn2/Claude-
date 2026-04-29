import type { NewsItem } from '../types';
import { Clock, ExternalLink } from 'lucide-react';

interface Props {
  news: NewsItem[];
  loading: boolean;
}

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const CATEGORY_COLORS: Record<string, string> = {
  earnings: 'bg-violet-500/20 text-violet-300',
  'monetary-policy': 'bg-blue-500/20 text-blue-300',
  commodities: 'bg-amber-500/20 text-amber-300',
  crypto: 'bg-orange-500/20 text-orange-300',
  macro: 'bg-cyan-500/20 text-cyan-300',
  autos: 'bg-pink-500/20 text-pink-300',
};

function NewsCard({ item }: { item: NewsItem }) {
  const tagStyle = item.category ? CATEGORY_COLORS[item.category] || 'bg-slate-600/30 text-slate-400' : '';

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-slate-800/60 rounded-xl border border-slate-700/40 hover:border-slate-600/60 transition-colors overflow-hidden active:scale-[0.99]"
    >
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-400 text-xs font-medium">{item.source}</span>
            {item.category && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tagStyle}`}>
                {item.category.replace('-', ' ')}
              </span>
            )}
          </div>
          <ExternalLink size={13} className="text-slate-500 flex-shrink-0 mt-0.5" />
        </div>

        <h3 className="text-white font-semibold text-sm leading-snug mb-2 line-clamp-3">
          {item.title}
        </h3>

        {item.description && (
          <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 mb-3">{item.description}</p>
        )}

        <div className="flex items-center gap-1 text-slate-500 text-xs">
          <Clock size={11} />
          <span>{timeAgo(item.publishedAt)}</span>
          {item.relevantSymbols && item.relevantSymbols.length > 0 && (
            <>
              <span className="mx-1">·</span>
              <span className="text-slate-400 font-mono">{item.relevantSymbols.slice(0, 4).join(' · ')}</span>
            </>
          )}
        </div>
      </div>
    </a>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-slate-800/40 rounded-xl border border-slate-700/30 p-4 space-y-2 animate-pulse">
      <div className="h-2.5 w-24 bg-slate-700/50 rounded" />
      <div className="h-4 w-full bg-slate-700/50 rounded" />
      <div className="h-4 w-3/4 bg-slate-700/40 rounded" />
      <div className="h-3 w-full bg-slate-700/30 rounded" />
      <div className="h-2.5 w-20 bg-slate-700/30 rounded mt-2" />
    </div>
  );
}

export default function NewsFeed({ news, loading }: Props) {
  return (
    <div className="space-y-3 pb-6">
      {loading &&
        Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}

      {!loading && news.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <p className="text-sm">No news available</p>
          <p className="text-xs mt-1">Add a NewsAPI key to fetch live headlines</p>
        </div>
      )}

      {!loading && news.map((item) => <NewsCard key={item.id} item={item} />)}
    </div>
  );
}
