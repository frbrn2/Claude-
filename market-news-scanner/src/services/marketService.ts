import axios from 'axios';
import type { MarketQuote } from '../types';

const FINNHUB_KEY = import.meta.env.VITE_FINNHUB_API_KEY || '';

// Major instruments to track
const STOCK_SYMBOLS = [
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'GOOGL', name: 'Alphabet' },
  { symbol: 'AMZN', name: 'Amazon' },
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'META', name: 'Meta' },
  { symbol: 'TSLA', name: 'Tesla' },
  { symbol: 'JPM', name: 'JPMorgan' },
  { symbol: 'XOM', name: 'ExxonMobil' },
  { symbol: 'UNH', name: 'UnitedHealth' },
];

const INDEX_SYMBOLS = [
  { symbol: 'SPY', name: 'S&P 500 ETF' },
  { symbol: 'QQQ', name: 'Nasdaq 100 ETF' },
  { symbol: 'DIA', name: 'Dow Jones ETF' },
];

const CRYPTO_IDS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
];

const COMMODITY_SYMBOLS = [
  { symbol: 'GC=F', name: 'Gold', finnhubSymbol: 'OANDA:XAU_USD' },
  { symbol: 'CL=F', name: 'Crude Oil', finnhubSymbol: 'OANDA:WTI_USD' },
  { symbol: 'SI=F', name: 'Silver', finnhubSymbol: 'OANDA:XAG_USD' },
];

const FOREX_SYMBOLS = [
  { symbol: 'EUR/USD', name: 'Euro/Dollar', finnhubSymbol: 'OANDA:EUR_USD' },
  { symbol: 'GBP/USD', name: 'Pound/Dollar', finnhubSymbol: 'OANDA:GBP_USD' },
  { symbol: 'USD/JPY', name: 'Dollar/Yen', finnhubSymbol: 'OANDA:USD_JPY' },
];

// Generates realistic mock data seeded by symbol for consistent demo values
function mockQuote(
  symbol: string,
  name: string,
  basePrice: number,
  category: MarketQuote['category'],
  currency = 'USD'
): MarketQuote {
  const seed = symbol.charCodeAt(0) + (symbol.charCodeAt(1) || 0);
  const changePercent = ((seed % 20) - 10) / 10; // -1% to +1%
  const change = basePrice * (changePercent / 100);
  return {
    symbol,
    name,
    price: parseFloat((basePrice + (Math.random() * basePrice * 0.002 - basePrice * 0.001)).toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(changePercent.toFixed(2)),
    category,
    currency,
  };
}

const MOCK_QUOTES: MarketQuote[] = [
  // Indices
  mockQuote('SPX', 'S&P 500', 5234.18, 'index'),
  mockQuote('NDX', 'Nasdaq 100', 18342.5, 'index'),
  mockQuote('DJI', 'Dow Jones', 38765.32, 'index'),
  // Stocks
  mockQuote('AAPL', 'Apple', 189.84, 'stock'),
  mockQuote('MSFT', 'Microsoft', 414.67, 'stock'),
  mockQuote('GOOGL', 'Alphabet', 175.09, 'stock'),
  mockQuote('NVDA', 'NVIDIA', 878.36, 'stock'),
  mockQuote('TSLA', 'Tesla', 176.75, 'stock'),
  mockQuote('META', 'Meta', 505.22, 'stock'),
  mockQuote('AMZN', 'Amazon', 185.02, 'stock'),
  mockQuote('JPM', 'JPMorgan', 198.47, 'stock'),
  // Crypto
  mockQuote('BTC', 'Bitcoin', 63450.0, 'crypto'),
  mockQuote('ETH', 'Ethereum', 3120.5, 'crypto'),
  mockQuote('SOL', 'Solana', 147.8, 'crypto'),
  // Commodities
  mockQuote('GOLD', 'Gold', 2342.3, 'commodity', 'USD/oz'),
  mockQuote('OIL', 'Crude Oil', 81.45, 'commodity', 'USD/bbl'),
  mockQuote('SILVER', 'Silver', 27.82, 'commodity', 'USD/oz'),
  // Forex
  mockQuote('EUR/USD', 'Euro / Dollar', 1.0876, 'forex'),
  mockQuote('GBP/USD', 'Pound / Dollar', 1.2654, 'forex'),
  mockQuote('USD/JPY', 'Dollar / Yen', 154.32, 'forex'),
];

async function fetchFinnhubQuote(symbol: string): Promise<{ c: number; d: number; dp: number } | null> {
  if (!FINNHUB_KEY) return null;
  try {
    const res = await axios.get(`/api/finnhub/quote`, {
      params: { symbol, token: FINNHUB_KEY },
      timeout: 5000,
    });
    return res.data;
  } catch {
    return null;
  }
}

async function fetchCryptoQuotes(): Promise<MarketQuote[]> {
  try {
    const ids = CRYPTO_IDS.map((c) => c.id).join(',');
    const res = await axios.get(`/api/coingecko/simple/price`, {
      params: {
        ids,
        vs_currencies: 'usd',
        include_24hr_change: true,
        include_market_cap: true,
        include_24hr_vol: true,
      },
      timeout: 6000,
    });
    return CRYPTO_IDS.map(({ id, symbol, name }) => {
      const data = res.data[id];
      return {
        symbol,
        name,
        price: data.usd,
        change: parseFloat(((data.usd * data.usd_24h_change) / 100).toFixed(2)),
        changePercent: parseFloat((data.usd_24h_change || 0).toFixed(2)),
        category: 'crypto' as const,
        volume: data.usd_24h_vol,
        marketCap: data.usd_market_cap,
      };
    });
  } catch {
    return MOCK_QUOTES.filter((q) => q.category === 'crypto');
  }
}

async function fetchStockQuotes(): Promise<MarketQuote[]> {
  if (!FINNHUB_KEY) return MOCK_QUOTES.filter((q) => q.category === 'stock' || q.category === 'index');

  const results: MarketQuote[] = [];
  const all = [...INDEX_SYMBOLS, ...STOCK_SYMBOLS];

  await Promise.allSettled(
    all.map(async ({ symbol, name }) => {
      const data = await fetchFinnhubQuote(symbol);
      if (data && data.c > 0) {
        results.push({
          symbol,
          name,
          price: data.c,
          change: parseFloat(data.d.toFixed(2)),
          changePercent: parseFloat(data.dp.toFixed(2)),
          category: INDEX_SYMBOLS.some((i) => i.symbol === symbol) ? 'index' : 'stock',
        });
      }
    })
  );

  return results.length > 0 ? results : MOCK_QUOTES.filter((q) => q.category === 'stock' || q.category === 'index');
}

async function fetchForexCommodityQuotes(): Promise<MarketQuote[]> {
  if (!FINNHUB_KEY) {
    return MOCK_QUOTES.filter((q) => q.category === 'forex' || q.category === 'commodity');
  }

  const results: MarketQuote[] = [];
  const all = [
    ...COMMODITY_SYMBOLS.map((c) => ({ ...c, category: 'commodity' as const })),
    ...FOREX_SYMBOLS.map((f) => ({ ...f, category: 'forex' as const })),
  ];

  await Promise.allSettled(
    all.map(async ({ symbol, name, finnhubSymbol, category }) => {
      const data = await fetchFinnhubQuote(finnhubSymbol);
      if (data && data.c > 0) {
        results.push({
          symbol,
          name,
          price: data.c,
          change: parseFloat(data.d.toFixed(2)),
          changePercent: parseFloat(data.dp.toFixed(2)),
          category,
        });
      }
    })
  );

  return results.length > 0
    ? results
    : MOCK_QUOTES.filter((q) => q.category === 'forex' || q.category === 'commodity');
}

export async function fetchAllQuotes(): Promise<MarketQuote[]> {
  const [stocks, crypto, forexComm] = await Promise.all([
    fetchStockQuotes(),
    fetchCryptoQuotes(),
    fetchForexCommodityQuotes(),
  ]);
  // Sort: indices first, then by category
  const order: MarketQuote['category'][] = ['index', 'stock', 'crypto', 'commodity', 'forex'];
  return [...stocks, ...crypto, ...forexComm].sort(
    (a, b) => order.indexOf(a.category) - order.indexOf(b.category)
  );
}

export { MOCK_QUOTES };
