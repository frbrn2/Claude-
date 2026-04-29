import axios from 'axios';
import type { NewsItem } from '../types';

// CORS proxies — no key required
const PROXY  = 'https://corsproxy.io/?url=';
const PROXY2 = 'https://api.allorigins.win/raw?url=';

// Free RSS feeds — no API key, no scraping, no ToS issues
const RSS_FEEDS: { url: string; source: string; category?: string }[] = [
  {
    url: 'https://finance.yahoo.com/rss/topstories',
    source: 'Yahoo Finance',
    category: 'markets',
  },
  {
    url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories',
    source: 'MarketWatch',
    category: 'markets',
  },
  {
    url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',
    source: 'CNBC',
    category: 'markets',
  },
  {
    url: 'https://feeds.reuters.com/reuters/businessNews',
    source: 'Reuters',
    category: 'macro',
  },
  {
    url: 'https://www.investing.com/rss/news_14.rss',
    source: 'Investing.com',
    category: 'markets',
  },
  {
    url: 'https://www.forexfactory.com/feed',
    source: 'Forex Factory',
    category: 'forex',
  },
];

function parseRSS(xmlText: string, source: string, defaultCategory?: string): NewsItem[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    const items = doc.querySelectorAll('item');

    return Array.from(items)
      .slice(0, 8) // max 8 per feed
      .map((item, i) => {
        const getText = (tag: string) =>
          item.querySelector(tag)?.textContent?.trim() ?? '';

        const rawDesc = getText('description');
        // Strip HTML tags from description
        const description = rawDesc.replace(/<[^>]+>/g, '').trim();

        // Try to extract an image from enclosure or media:content
        const enclosure = item.querySelector('enclosure');
        const mediaContent = item.querySelector('content');
        const imageUrl =
          enclosure?.getAttribute('url') ||
          mediaContent?.getAttribute('url') ||
          undefined;

        const pubDate = getText('pubDate');
        let publishedAt = new Date().toISOString();
        try {
          if (pubDate) publishedAt = new Date(pubDate).toISOString();
        } catch {
          // keep default
        }

        return {
          id: `${source}-${i}-${Date.now()}`,
          title: getText('title').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'),
          description: description.slice(0, 300),
          source,
          url: getText('link') || getText('guid') || '#',
          publishedAt,
          imageUrl,
          category: guessCategory(getText('title') + ' ' + description) || defaultCategory,
        };
      })
      .filter((n) => n.title.length > 5);
  } catch {
    return [];
  }
}

// Heuristic category tagging from headline text
function guessCategory(text: string): string | undefined {
  const t = text.toLowerCase();
  if (/fed|federal reserve|rate|inflation|cpi|fomc|pivot|monetary/.test(t)) return 'monetary-policy';
  if (/earn|revenue|eps|profit|sales|q[1-4] |guidance|beat|miss/.test(t)) return 'earnings';
  if (/bitcoin|btc|crypto|ethereum|eth|blockchain|defi|nft/.test(t)) return 'crypto';
  if (/oil|crude|opec|gas|energy|brent|wti/.test(t)) return 'energy';
  if (/gold|silver|commodity|wheat|copper|metal/.test(t)) return 'commodities';
  if (/forex|currency|dollar|euro|yen|sterling|yuan|fx/.test(t)) return 'forex';
  if (/gdp|pmi|unemployment|jobs|payroll|recession|growth/.test(t)) return 'macro';
  if (/bank|jpmorgan|goldman|morgan|credit|bonds|treasury|yield/.test(t)) return 'financials';
  if (/tech|ai|chip|nvidia|microsoft|apple|google|amazon|semiconductor/.test(t)) return 'technology';
  return undefined;
}

async function fetchFeed(feed: (typeof RSS_FEEDS)[number]): Promise<NewsItem[]> {
  const encoded = encodeURIComponent(feed.url);
  // Try primary proxy, then fallback proxy
  let xmlText: string | null = null;
  for (const proxy of [PROXY, PROXY2]) {
    try {
      const res = await axios.get(`${proxy}${encoded}`, {
        timeout: 7000,
        responseType: 'text',
        headers: { Accept: 'text/xml, application/rss+xml, application/xml' },
      });
      xmlText = typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
      break;
    } catch {
      // try next proxy
    }
  }
  if (!xmlText) return [];
  return parseRSS(xmlText, feed.source, feed.category);
}

// De-duplicate by headline (trim + lowercase comparison)
function dedup(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  return items.filter((n) => {
    const key = n.title.toLowerCase().slice(0, 60);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const MOCK_NEWS: NewsItem[] = [
  {
    id: 'm1',
    title: 'Fed Signals Potential Rate Cut Amid Cooling Inflation Data',
    description: 'Federal Reserve officials hinted at possible rate reductions later this year as inflation continues its downward trajectory toward the 2% target.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    category: 'monetary-policy',
    relevantSymbols: ['SPX', 'TLT', 'JPM'],
  },
  {
    id: 'm2',
    title: 'NVIDIA Posts Record Revenue Driven by AI Chip Demand',
    description: 'NVIDIA reported quarterly revenue of $26 billion, smashing analyst estimates by 20%. Data center AI chip sales surged 427% year-over-year.',
    source: 'Yahoo Finance',
    url: '#',
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    category: 'earnings',
    relevantSymbols: ['NVDA', 'AMD', 'MSFT'],
  },
  {
    id: 'm3',
    title: 'Oil Prices Surge as Middle East Tensions Escalate',
    description: 'Crude oil jumped 3.2% to $84/barrel after reports of escalating conflict in the Middle East, raising supply disruption concerns.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 10800000).toISOString(),
    category: 'energy',
    relevantSymbols: ['OIL', 'XOM', 'CVX'],
  },
  {
    id: 'm4',
    title: 'Bitcoin Breaks $65,000 as Institutional ETF Inflows Hit Monthly Record',
    description: 'Bitcoin surpassed $65,000 fueled by $2.1B in spot ETF inflows. BlackRock and Fidelity ETFs account for the bulk of new capital.',
    source: 'MarketWatch',
    url: '#',
    publishedAt: new Date(Date.now() - 14400000).toISOString(),
    category: 'crypto',
    relevantSymbols: ['BTC', 'ETH'],
  },
  {
    id: 'm5',
    title: 'China Manufacturing PMI Contracts for Third Straight Month',
    description: "China's official manufacturing PMI fell to 49.1 in April, below the 50-point threshold for the third consecutive month.",
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 18000000).toISOString(),
    category: 'macro',
  },
  {
    id: 'm6',
    title: 'EUR/USD Slips as ECB Signals Faster Rate Cuts Than Fed',
    description: 'The euro fell 0.4% against the dollar after ECB President Lagarde indicated the bank may ease more aggressively than the Federal Reserve.',
    source: 'Forex Factory',
    url: '#',
    publishedAt: new Date(Date.now() - 21600000).toISOString(),
    category: 'forex',
    relevantSymbols: ['EUR/USD'],
  },
];

export async function fetchFinancialNews(): Promise<NewsItem[]> {
  // Fetch up to 4 feeds in parallel (limit parallelism to avoid proxy rate limits)
  const firstBatch = RSS_FEEDS.slice(0, 4);
  const secondBatch = RSS_FEEDS.slice(4);

  const firstResults = await Promise.allSettled(firstBatch.map(fetchFeed));
  const firstItems = firstResults.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));

  // Only fetch second batch if first batch gave us fewer than 10 items
  let allItems = firstItems;
  if (firstItems.length < 10) {
    const secondResults = await Promise.allSettled(secondBatch.map(fetchFeed));
    const secondItems = secondResults.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
    allItems = [...firstItems, ...secondItems];
  }

  if (allItems.length < 3) return MOCK_NEWS;

  // Sort by date, de-duplicate, take top 30
  return dedup(allItems.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())).slice(0, 30);
}

export { MOCK_NEWS };
