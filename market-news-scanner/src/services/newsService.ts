import axios from 'axios';
import type { NewsItem } from '../types';

const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY || '';

const MOCK_NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'Fed Signals Potential Rate Cut Amid Cooling Inflation Data',
    description:
      'Federal Reserve officials hinted at possible rate reductions later this year as inflation continues its downward trajectory toward the 2% target. Markets rally on the news.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    category: 'monetary-policy',
    relevantSymbols: ['SPX', 'NDX', 'TLT', 'JPM'],
  },
  {
    id: '2',
    title: 'NVIDIA Posts Record Revenue Driven by AI Chip Demand',
    description:
      'NVIDIA reported quarterly revenue of $26 billion, smashing analyst estimates by 20%. Data center AI chip sales surged 427% year-over-year as hyperscalers ramp up AI infrastructure.',
    source: 'Bloomberg',
    url: '#',
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    category: 'earnings',
    relevantSymbols: ['NVDA', 'AMD', 'INTC', 'MSFT', 'GOOGL'],
  },
  {
    id: '3',
    title: 'Oil Prices Surge as Middle East Tensions Escalate',
    description:
      'Crude oil jumped 3.2% to $84/barrel after reports of escalating conflict in the Middle East, raising concerns over supply disruptions. Energy stocks outperform the broader market.',
    source: 'FT',
    url: '#',
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    category: 'commodities',
    relevantSymbols: ['OIL', 'XOM', 'CVX', 'COP'],
  },
  {
    id: '4',
    title: 'Bitcoin Breaks $65,000 as Institutional ETF Inflows Hit Monthly Record',
    description:
      'Bitcoin surpassed $65,000 for the first time in weeks, fueled by $2.1B in spot ETF inflows this month. BlackRock and Fidelity ETFs account for the bulk of new capital.',
    source: 'CoinDesk',
    url: '#',
    publishedAt: new Date(Date.now() - 14400000).toISOString(),
    category: 'crypto',
    relevantSymbols: ['BTC', 'ETH', 'COIN', 'MSTR'],
  },
  {
    id: '5',
    title: 'China Manufacturing PMI Contracts for Third Straight Month',
    description:
      'China\'s official manufacturing PMI fell to 49.1 in April, below the 50-point expansion threshold for the third consecutive month, raising concerns about global growth and commodity demand.',
    source: 'WSJ',
    url: '#',
    publishedAt: new Date(Date.now() - 18000000).toISOString(),
    category: 'macro',
    relevantSymbols: ['SPX', 'GOLD', 'OIL', 'FXI'],
  },
  {
    id: '6',
    title: 'Apple Announces $110B Buyback — Largest in Corporate History',
    description:
      'Apple approved a $110 billion share buyback program, surpassing its previous record. EPS accretion expected to be meaningful. Services revenue grew 14% YoY, offsetting hardware weakness.',
    source: 'CNBC',
    url: '#',
    publishedAt: new Date(Date.now() - 21600000).toISOString(),
    category: 'earnings',
    relevantSymbols: ['AAPL'],
  },
  {
    id: '7',
    title: 'Euro Zone GDP Growth Surprises to the Upside',
    description:
      'The Euro Area economy expanded 0.4% in Q1 2024, beating expectations of 0.1% growth. Germany and Spain led the recovery, easing recession fears and supporting EUR/USD.',
    source: 'Eurostat',
    url: '#',
    publishedAt: new Date(Date.now() - 25200000).toISOString(),
    category: 'macro',
    relevantSymbols: ['EUR/USD', 'EWG', 'EWP'],
  },
  {
    id: '8',
    title: 'Tesla Cuts Prices Again in Bid to Revive Demand',
    description:
      'Tesla reduced prices on Model 3 and Model Y vehicles in the US and Europe by up to 5%. The move pressures margins further but aims to defend market share against BYD and new entrants.',
    source: 'Electrek',
    url: '#',
    publishedAt: new Date(Date.now() - 28800000).toISOString(),
    category: 'autos',
    relevantSymbols: ['TSLA', 'GM', 'F', 'NIO'],
  },
];

export async function fetchFinancialNews(): Promise<NewsItem[]> {
  if (!NEWS_API_KEY) return MOCK_NEWS;

  try {
    const res = await axios.get('/api/newsapi/everything', {
      params: {
        q: 'stock market OR federal reserve OR inflation OR earnings OR bitcoin OR oil price',
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 20,
        apiKey: NEWS_API_KEY,
      },
      timeout: 8000,
    });

    return (res.data.articles || []).map(
      (a: { title: string; description: string; source: { name: string }; url: string; publishedAt: string; urlToImage?: string }, i: number) => ({
        id: String(i),
        title: a.title,
        description: a.description || '',
        source: a.source?.name || 'Unknown',
        url: a.url,
        publishedAt: a.publishedAt,
        imageUrl: a.urlToImage || undefined,
      })
    );
  } catch {
    return MOCK_NEWS;
  }
}

export { MOCK_NEWS };
