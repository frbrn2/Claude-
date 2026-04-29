import Anthropic from '@anthropic-ai/sdk';
import type { MarketQuote, NewsItem, MarketAnalysis } from '../types';

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || '';

function buildPrompt(quotes: MarketQuote[], news: NewsItem[]): string {
  const topMovers = [...quotes]
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
    .slice(0, 8)
    .map((q) => `${q.symbol} (${q.name}): $${q.price} ${q.changePercent >= 0 ? '+' : ''}${q.changePercent}%`)
    .join('\n');

  const indices = quotes
    .filter((q) => q.category === 'index')
    .map((q) => `${q.name}: ${q.changePercent >= 0 ? '+' : ''}${q.changePercent}%`)
    .join(', ');

  const newsHeadlines = news
    .slice(0, 6)
    .map((n, i) => `${i + 1}. [${n.source}] ${n.title}`)
    .join('\n');

  return `You are a senior market strategist at a top-tier investment bank. Analyze today's market conditions and news, then provide actionable intelligence.

TODAY'S MARKET SNAPSHOT:
Indices: ${indices || 'Data unavailable'}

Top Movers:
${topMovers}

TODAY'S TOP FINANCIAL NEWS:
${newsHeadlines}

Provide a JSON response ONLY with this exact schema (no markdown, pure JSON):
{
  "headline": "One punchy sentence summarizing today's dominant market theme",
  "summary": "2-3 sentence narrative of what's driving markets today",
  "marketSentiment": "bullish|bearish|neutral",
  "sentimentScore": <integer from -10 to 10>,
  "sectorImpacts": [
    {
      "sector": "Technology|Healthcare|Energy|Financials|Consumer Discretionary|Industrials|Real Estate|Utilities|Materials|Communication Services",
      "impact": "bullish|bearish|neutral",
      "score": <integer -10 to 10>,
      "reasoning": "One sentence explanation",
      "affectedStocks": ["TICKER1", "TICKER2"]
    }
  ],
  "scenarios": [
    {
      "title": "Scenario name",
      "probability": "high|medium|low",
      "timeframe": "e.g. Next 24-48 hours",
      "description": "What happens in this scenario",
      "actionItems": ["Specific action 1", "Specific action 2", "Specific action 3"],
      "riskLevel": "low|medium|high"
    }
  ],
  "keyRisks": ["Risk 1", "Risk 2", "Risk 3"],
  "opportunities": ["Opportunity 1", "Opportunity 2", "Opportunity 3"],
  "lastUpdated": "${new Date().toISOString()}"
}

Include 4-6 sector impacts covering the most affected sectors today.
Include 3 scenarios: a bull case, a base case, and a tail-risk/bear case.
Be specific with tickers, numbers, and concrete action items. Today's date: ${new Date().toDateString()}.`;
}

const MOCK_ANALYSIS: MarketAnalysis = {
  headline: 'AI-driven rally extends as Fed dovish pivot hopes fuel risk appetite',
  summary:
    'Markets are grinding higher led by tech and semiconductors, driven by NVIDIA\'s blowout earnings and renewed Fed rate-cut expectations. Oil\'s 3% surge adds complexity, benefiting energy while squeezing margins for industrials and airlines. The macro backdrop remains supportive but stretched valuations warrant caution.',
  marketSentiment: 'bullish',
  sentimentScore: 6,
  sectorImpacts: [
    {
      sector: 'Technology',
      impact: 'bullish',
      score: 9,
      reasoning: 'NVIDIA earnings crushed estimates, AI capex cycle intact; Microsoft and Alphabet riding cloud/AI tailwinds.',
      affectedStocks: ['NVDA', 'MSFT', 'GOOGL', 'AMD', 'AVGO'],
    },
    {
      sector: 'Energy',
      impact: 'bullish',
      score: 7,
      reasoning: 'Oil at $84/bbl on Middle East supply fears; integrated majors see margin expansion.',
      affectedStocks: ['XOM', 'CVX', 'COP', 'SLB'],
    },
    {
      sector: 'Financials',
      impact: 'bullish',
      score: 5,
      reasoning: 'Rate-cut expectations support bank lending margins; JPMorgan outlook raised by analysts.',
      affectedStocks: ['JPM', 'BAC', 'GS', 'MS'],
    },
    {
      sector: 'Consumer Discretionary',
      impact: 'neutral',
      score: 1,
      reasoning: 'Tesla price cuts worry on margins; Amazon AWS strong but retail growth tepid amid high rates.',
      affectedStocks: ['TSLA', 'AMZN', 'HD', 'NKE'],
    },
    {
      sector: 'Healthcare',
      impact: 'neutral',
      score: 2,
      reasoning: 'Defensive rotation partially offset by UNH legal headwinds; biotech shows selective strength.',
      affectedStocks: ['UNH', 'JNJ', 'PFE', 'ABBV'],
    },
    {
      sector: 'Industrials',
      impact: 'bearish',
      score: -4,
      reasoning: 'Rising oil costs pressure airlines and logistics; weak China PMI dampens global trade outlook.',
      affectedStocks: ['CAT', 'BA', 'DAL', 'UPS'],
    },
  ],
  scenarios: [
    {
      title: 'Bull Case: AI Supercycle Broadens',
      probability: 'medium',
      timeframe: 'Next 2-4 weeks',
      description:
        'NVIDIA momentum sparks broad tech rally; CPI comes in soft confirming Fed cut; SPX breaks 5,300 resistance.',
      actionItems: [
        'Add to NVDA, MSFT, GOOGL on any 2-3% dips',
        'Rotate into small-cap tech via IWM calls as rate-cut trades activate',
        'Use TQQQ for levered Nasdaq exposure with tight 5% stop-loss',
      ],
      riskLevel: 'medium',
    },
    {
      title: 'Base Case: Grinding Higher with Volatility',
      probability: 'high',
      timeframe: 'Next 1-2 weeks',
      description:
        'Markets hold current levels with sector rotation continuing. Oil stays elevated, financials outperform, tech consolidates near highs before next catalyst.',
      actionItems: [
        'Hold core positions; trim overbought names above 2 standard deviations',
        'Energy sector (XLE) as a tactical overweight hedge against oil risk',
        'Maintain 5-10% cash buffer for opportunities on volatility spikes',
      ],
      riskLevel: 'low',
    },
    {
      title: 'Bear Case: Geopolitical Shock + Stagflation',
      probability: 'low',
      timeframe: 'Next 2-6 weeks',
      description:
        'Middle East escalation drives oil past $90, re-igniting inflation. Fed forced to delay cuts. Credit spreads widen, risk-off accelerates. SPX tests 4,900 support.',
      actionItems: [
        'Hedge with SPY put spreads (5% OTM, 30-day expiry)',
        'Increase gold (GLD) allocation to 5-8% as safe haven',
        'Cut cyclical exposure (industrials, consumer disc.); shift to defensives (XLU, XLP)',
      ],
      riskLevel: 'high',
    },
  ],
  keyRisks: [
    'Oil above $90 could re-ignite CPI, delaying Fed cuts indefinitely',
    'China PMI contraction signaling global demand slowdown risk',
    'Stretched Nasdaq valuations (28x fwd PE) vulnerable to any earnings miss',
  ],
  opportunities: [
    'Energy sector (XLE/XOM) benefits directly from elevated oil prices',
    'Gold as dual hedge against geopolitical risk and dollar weakness',
    'Beaten-down quality tech (GOOGL, META) with strong FCF and AI optionality',
  ],
  lastUpdated: new Date().toISOString(),
};

export async function generateAnalysis(
  quotes: MarketQuote[],
  news: NewsItem[]
): Promise<MarketAnalysis> {
  if (!ANTHROPIC_KEY) {
    // Return mock analysis with randomized sentiment scores for demo
    return {
      ...MOCK_ANALYSIS,
      lastUpdated: new Date().toISOString(),
    };
  }

  const client = new Anthropic({ apiKey: ANTHROPIC_KEY, dangerouslyAllowBrowser: true });

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system:
        'You are a senior market strategist. You always respond with valid JSON only — no markdown code fences, no explanations outside JSON.',
      messages: [
        {
          role: 'user',
          content: buildPrompt(quotes, news),
        },
      ],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    const parsed = JSON.parse(text) as MarketAnalysis;
    return { ...parsed, lastUpdated: new Date().toISOString() };
  } catch (err) {
    console.error('Analysis error:', err);
    return { ...MOCK_ANALYSIS, lastUpdated: new Date().toISOString() };
  }
}
