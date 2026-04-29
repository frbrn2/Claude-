import { useState, useEffect, useCallback } from 'react';
import { BarChart2, Newspaper, PieChart, Layers, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import clsx from 'clsx';
import MarketDashboard from './components/MarketDashboard';
import NewsFeed from './components/NewsFeed';
import SectorAnalysis from './components/SectorAnalysis';
import Scenarios from './components/Scenarios';
import { fetchAllQuotes } from './services/marketService';
import { fetchFinancialNews } from './services/newsService';
import { generateAnalysis } from './services/analysisService';
import type { AppState, TabId } from './types';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'market', label: 'Market', icon: <BarChart2 size={20} /> },
  { id: 'news', label: 'News', icon: <Newspaper size={20} /> },
  { id: 'analysis', label: 'Sectors', icon: <PieChart size={20} /> },
  { id: 'scenarios', label: 'Scenarios', icon: <Layers size={20} /> },
];

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('market');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [state, setState] = useState<AppState>({
    quotes: [],
    news: [],
    analysis: null,
    loading: { quotes: true, news: true, analysis: true },
    errors: { quotes: null, news: null, analysis: null },
    lastRefresh: null,
  });

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    setState((s) => ({
      ...s,
      loading: { quotes: true, news: true, analysis: true },
      errors: { quotes: null, news: null, analysis: null },
    }));

    const [quotesResult, newsResult] = await Promise.allSettled([
      fetchAllQuotes(),
      fetchFinancialNews(),
    ]);

    const quotes = quotesResult.status === 'fulfilled' ? quotesResult.value : [];
    const news = newsResult.status === 'fulfilled' ? newsResult.value : [];

    setState((s) => ({
      ...s,
      quotes,
      news,
      loading: { ...s.loading, quotes: false, news: false },
      errors: {
        ...s.errors,
        quotes: quotesResult.status === 'rejected' ? 'Failed to load market data' : null,
        news: newsResult.status === 'rejected' ? 'Failed to load news' : null,
      },
    }));

    try {
      const analysis = await generateAnalysis(quotes, news);
      setState((s) => ({
        ...s,
        analysis,
        loading: { ...s.loading, analysis: false },
        lastRefresh: new Date(),
      }));
    } catch {
      setState((s) => ({
        ...s,
        loading: { ...s.loading, analysis: false },
        errors: { ...s.errors, analysis: 'Failed to generate analysis' },
        lastRefresh: new Date(),
      }));
    }

    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [loadData]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  function formatLastRefresh(d: Date | null): string {
    if (!d) return 'loading...';
    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const hasDemoNotice =
    !import.meta.env.VITE_ANTHROPIC_API_KEY &&
    !import.meta.env.VITE_FINNHUB_API_KEY;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col max-w-md mx-auto relative">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800/60">
        <div className="px-4">
          <div className="flex items-center justify-between py-3">
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Market<span className="text-blue-400">Pulse</span>
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                {isOnline ? (
                  <Wifi size={10} className="text-emerald-400" />
                ) : (
                  <WifiOff size={10} className="text-red-400" />
                )}
                <span className="text-slate-500 text-xs">
                  {isOnline ? 'Live' : 'Offline'} · {formatLastRefresh(state.lastRefresh)}
                </span>
              </div>
            </div>
            <button
              onClick={loadData}
              disabled={isRefreshing}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-800 border border-slate-700/50 active:bg-slate-700 transition-colors disabled:opacity-50"
              aria-label="Refresh"
            >
              <RefreshCw
                size={15}
                className={clsx('text-slate-300', isRefreshing && 'animate-spin')}
              />
            </button>
          </div>

          <div className="flex">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors',
                  activeTab === tab.id
                    ? 'text-blue-400 border-b-2 border-blue-400'
                    : 'text-slate-500 border-b-2 border-transparent hover:text-slate-300'
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto px-4 pt-4">
        {activeTab === 'market' && (
          <MarketDashboard quotes={state.quotes} loading={state.loading.quotes} />
        )}
        {activeTab === 'news' && (
          <NewsFeed news={state.news} loading={state.loading.news} />
        )}
        {activeTab === 'analysis' && (
          <SectorAnalysis analysis={state.analysis} loading={state.loading.analysis} />
        )}
        {activeTab === 'scenarios' && (
          <Scenarios analysis={state.analysis} loading={state.loading.analysis} />
        )}
      </main>

      {hasDemoNotice && (
        <div className="px-4 pb-3">
          <div className="px-3 py-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl">
            <p className="text-blue-300 text-xs text-center leading-relaxed">
              Demo mode — add API keys to <code className="text-blue-400 font-mono">.env</code> for live data &amp; AI analysis
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
