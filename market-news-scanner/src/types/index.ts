export interface MarketQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  category: 'stock' | 'crypto' | 'commodity' | 'forex' | 'index';
  currency?: string;
  volume?: number;
  marketCap?: number;
}

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  imageUrl?: string;
  category?: string;
  relevantSymbols?: string[];
}

export interface SectorImpact {
  sector: string;
  impact: 'bullish' | 'bearish' | 'neutral';
  score: number; // -10 to +10
  reasoning: string;
  affectedStocks: string[];
}

export interface Scenario {
  title: string;
  probability: 'high' | 'medium' | 'low';
  timeframe: string;
  description: string;
  actionItems: string[];
  riskLevel: 'low' | 'medium' | 'high';
}

export interface MarketAnalysis {
  headline: string;
  summary: string;
  marketSentiment: 'bullish' | 'bearish' | 'neutral';
  sentimentScore: number; // -10 to +10
  sectorImpacts: SectorImpact[];
  scenarios: Scenario[];
  keyRisks: string[];
  opportunities: string[];
  lastUpdated: string;
}

export interface AppState {
  quotes: MarketQuote[];
  news: NewsItem[];
  analysis: MarketAnalysis | null;
  loading: {
    quotes: boolean;
    news: boolean;
    analysis: boolean;
  };
  errors: {
    quotes: string | null;
    news: string | null;
    analysis: string | null;
  };
  lastRefresh: Date | null;
}

export type TabId = 'market' | 'news' | 'analysis' | 'scenarios';
