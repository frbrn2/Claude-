import axios from 'axios';
import type { MarketQuote } from '../types';

// Free CORS proxy — no key required. Falls back to second proxy on failure.
const PROXY = 'https://corsproxy.io/?url=';
const PROXY2 = 'https://api.allorigins.win/raw?url=';
const YF = 'https://query1.finance.yahoo.com/v8/finance/chart/';

// Yahoo Finance symbols — stocks use ticker, indices ^GSPC, forex EURUSD=X, futures GC=F
const INSTRUMENTS: {
  yfSymbol: string;
  display: string;
  name: string;
  category: MarketQuote['category'];
}[] = [
  // Indices
  { yfSymbol: '^GSPC', display: 'SPX', name: 'S&P 500', category: 'index' },
  { yfSymbol: '^IXIC', display: 'NDX', name: 'Nasdaq', category: 'index' },
  { yfSymbol: '^DJI',  display: 'DJI', name: 'Dow Jones', category: 'index' },
  { yfSymbol: '^VIX',  display: 'VIX', name: 'Volatility (VIX)', category: 'index' },
  // Stocks
  { yfSymbol: 'AAPL',  display: 'AAPL',  name: 'Apple',       category: 'stock' },
  { yfSymbol: 'MSFT',  display: 'MSFT',  name: 'Microsoft',   category: 'stock' },
  { yfSymbol: 'NVDA',  display: 'NVDA',  name: 'NVIDIA',      category: 'stock' },
  { yfSymbol: 'GOOGL', display: 'GOOGL', name: 'Alphabet',    category: 'stock' },
  { yfSymbol: 'AMZN',  display: 'AMZN',  name: 'Amazon',      category: 'stock' },
  { yfSymbol: 'META',  display: 'META',  name: 'Meta',        category: 'stock' },
  { yfSymbol: 'TSLA',  display: 'TSLA',  name: 'Tesla',       category: 'stock' },
  { yfSymbol: 'JPM',   display: 'JPM',   name: 'JPMorgan',    category: 'stock' },
  { yfSymbol: 'XOM',   display: 'XOM',   name: 'ExxonMobil',  category: 'stock' },
  // Commodities (futures)
  { yfSymbol: 'GC=F',  display: 'GOLD',   name: 'Gold',       category: 'commodity' },
  { yfSymbol: 'CL=F',  display: 'OIL',    name: 'Crude Oil',  category: 'commodity' },
  { yfSymbol: 'SI=F',  display: 'SILVER', name: 'Silver',     category: 'commodity' },
  { yfSymbol: 'NG=F',  display: 'NATGAS', name: 'Nat. Gas',   category: 'commodity' },
  // Forex
  { yfSymbol: 'EURUSD=X', display: 'EUR/USD', name: 'Euro / Dollar',    category: 'forex' },
  { yfSymbol: 'GBPUSD=X', display: 'GBP/USD', name: 'Pound / Dollar',   category: 'forex' },
  { yfSymbol: 'USDJPY=X', display: 'USD/JPY', name: 'Dollar / Yen',     category: 'forex' },
  { yfSymbol: 'USDCNH=X', display: 'USD/CNH', name: 'Dollar / Yuan',    category: 'forex' },
];

const CRYPTO_IDS = [
  { id: 'bitcoin',  symbol: 'BTC', name: 'Bitcoin'  },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana',   symbol: 'SOL', name: 'Solana'   },
  { id: 'ripple',   symbol: 'XRP', name: 'XRP'      },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' },
];

async function yfChartFetch(yfSymbol: string, proxyBase = PROXY) {
  const target = `${YF}${encodeURIComponent(yfSymbol)}?interval=1d&range=1d&includePrePost=false`;
  const res = await axios.get(`${proxyBase}${encodeURIComponent(target)}`, {
    timeout: 7000,
    headers: { Accept: 'application/json' },
  });
  return res.data?.chart?.result?.[0]?.meta ?? null;
}

async function fetchOneQuote(
  instr: (typeof INSTRUMENTS)[number]
): Promise<MarketQuote | null> {
  let meta = null;
  try {
    meta = await yfChartFetch(instr.yfSymbol, PROXY);
  } catch {
    try {
      meta = await yfChartFetch(instr.yfSymbol, PROXY2);
    } catch {
      return null;
    }
  }
  if (!meta?.regularMarketPrice) return null;

  const price: number = meta.regularMarketPrice;
  const prev: number = meta.previousClose ?? meta.chartPreviousClose ?? price;
  const change = parseFloat((price - prev).toFixed(4));
  const changePercent = parseFloat(((change / prev) * 100).toFixed(2));

  return {
    symbol: instr.display,
    name: instr.name,
    price,
    change,
    changePercent,
    category: instr.category,
    volume: meta.regularMarketVolume,
  };
}

async function fetchCryptoQuotes(): Promise<MarketQuote[]> {
  // CoinGecko has no key and no CORS issues
  const ids = CRYPTO_IDS.map((c) => c.id).join(',');
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`;
  const res = await axios.get(url, { timeout: 8000 });
  return CRYPTO_IDS.map(({ id, symbol, name }) => {
    const d = res.data[id];
    const pct: number = d?.usd_24h_change ?? 0;
    const usd: number = d?.usd ?? 0;
    return {
      symbol,
      name,
      price: usd,
      change: parseFloat(((usd * pct) / 100).toFixed(4)),
      changePercent: parseFloat(pct.toFixed(2)),
      category: 'crypto' as const,
      volume: d?.usd_24h_vol,
      marketCap: d?.usd_market_cap,
    };
  }).filter((q) => q.price > 0);
}

// Stable mock fallback — used only if both proxies and CoinGecko all fail
const MOCK_QUOTES: MarketQuote[] = [
  { symbol: 'SPX',     name: 'S&P 500',       price: 5234.18,  change: 23.4,    changePercent: 0.45,  category: 'index' },
  { symbol: 'NDX',     name: 'Nasdaq',         price: 18342.5,  change: -45.2,   changePercent: -0.25, category: 'index' },
  { symbol: 'DJI',     name: 'Dow Jones',      price: 38765.32, change: 112.3,   changePercent: 0.29,  category: 'index' },
  { symbol: 'VIX',     name: 'Volatility (VIX)', price: 16.82,  change: -0.43,   changePercent: -2.49, category: 'index' },
  { symbol: 'AAPL',    name: 'Apple',          price: 189.84,   change: 1.23,    changePercent: 0.65,  category: 'stock' },
  { symbol: 'MSFT',    name: 'Microsoft',      price: 414.67,   change: -2.1,    changePercent: -0.5,  category: 'stock' },
  { symbol: 'NVDA',    name: 'NVIDIA',         price: 878.36,   change: 15.4,    changePercent: 1.78,  category: 'stock' },
  { symbol: 'GOOGL',   name: 'Alphabet',       price: 175.09,   change: 0.89,    changePercent: 0.51,  category: 'stock' },
  { symbol: 'META',    name: 'Meta',           price: 505.22,   change: -4.3,    changePercent: -0.84, category: 'stock' },
  { symbol: 'TSLA',    name: 'Tesla',          price: 176.75,   change: -3.12,   changePercent: -1.73, category: 'stock' },
  { symbol: 'BTC',     name: 'Bitcoin',        price: 63450.0,  change: 850.0,   changePercent: 1.36,  category: 'crypto' },
  { symbol: 'ETH',     name: 'Ethereum',       price: 3120.5,   change: -42.3,   changePercent: -1.34, category: 'crypto' },
  { symbol: 'SOL',     name: 'Solana',         price: 147.8,    change: 3.2,     changePercent: 2.21,  category: 'crypto' },
  { symbol: 'GOLD',    name: 'Gold',           price: 2342.3,   change: 12.1,    changePercent: 0.52,  category: 'commodity' },
  { symbol: 'OIL',     name: 'Crude Oil',      price: 81.45,    change: 2.63,    changePercent: 3.34,  category: 'commodity' },
  { symbol: 'EUR/USD', name: 'Euro / Dollar',  price: 1.0876,   change: 0.0021,  changePercent: 0.19,  category: 'forex' },
  { symbol: 'GBP/USD', name: 'Pound / Dollar', price: 1.2654,   change: -0.0034, changePercent: -0.27, category: 'forex' },
  { symbol: 'USD/JPY', name: 'Dollar / Yen',   price: 154.32,   change: 0.45,    changePercent: 0.29,  category: 'forex' },
];

export async function fetchAllQuotes(): Promise<MarketQuote[]> {
  // Fetch all instruments in parallel — individual failures fall back to null
  const [yfResults, cryptoResult] = await Promise.allSettled([
    Promise.allSettled(INSTRUMENTS.map(fetchOneQuote)),
    fetchCryptoQuotes(),
  ]);

  const yfQuotes: MarketQuote[] =
    yfResults.status === 'fulfilled'
      ? (yfResults.value
          .map((r) => (r.status === 'fulfilled' ? r.value : null))
          .filter(Boolean) as MarketQuote[])
      : [];

  const cryptoQuotes: MarketQuote[] =
    cryptoResult.status === 'fulfilled' ? cryptoResult.value : [];

  // If we got at least some live data, use it; otherwise fall back entirely to mock
  const allLive = [...yfQuotes, ...cryptoQuotes];
  if (allLive.length < 4) return MOCK_QUOTES;

  const order: MarketQuote['category'][] = ['index', 'stock', 'crypto', 'commodity', 'forex'];
  return allLive.sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
}

export { MOCK_QUOTES };
