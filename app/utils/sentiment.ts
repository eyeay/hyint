export type Sentiment = {
  score: number;
  compound: number;
  positive: number;
  negative: number;
  neutral: number;
  label: 'bullish' | 'bearish' | 'neutral';
};

// Simple keyword-based sentiment analysis
const bullishKeywords = [
  'bullish', 'moon', 'pump', 'rally', 'surge', 'breakout', 'uptrend', 'bull run',
  'buy', 'buying', 'accumulate', 'hodl', 'diamond hands', 'to the moon', '🚀',
  'green', 'gains', 'profit', 'winning', 'strong', 'bullish', 'breakthrough',
  'adoption', 'institutional', 'mainstream', 'approved', 'launch', 'upgrade'
];

const bearishKeywords = [
  'bearish', 'dump', 'crash', 'sell', 'selling', 'dump', 'bear market', 'downtrend',
  'red', 'losses', 'losing', 'weak', 'bearish', 'correction', 'pullback', 'decline',
  'fear', 'panic', 'sell off', 'liquidate', 'paper hands', '📉', 'dumpster'
];

export function analyzeSentiment(text: string): Sentiment {
  const lowerText = text.toLowerCase();
  
  // Count bullish and bearish keywords
  let bullishCount = 0;
  let bearishCount = 0;
  
  bullishKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      bullishCount += matches.length;
    }
  });
  
  bearishKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      bearishCount += matches.length;
    }
  });
  
  // Calculate sentiment score (-1 to 1)
  const totalKeywords = bullishCount + bearishCount;
  let score = 0;
  
  if (totalKeywords > 0) {
    score = (bullishCount - bearishCount) / totalKeywords;
  }
  
  // Normalize score to -1 to 1 range
  score = Math.max(-1, Math.min(1, score));
  
  // Calculate compound score (0 to 1)
  const compound = (score + 1) / 2;
  
  // Calculate sentiment distribution
  const positive = Math.max(0, score);
  const negative = Math.abs(Math.min(0, score));
  const neutral = 1 - (positive + negative);
  
  // Determine sentiment label
  let label: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  if (score > 0.1) {
    label = 'bullish';
  } else if (score < -0.1) {
    label = 'bearish';
  }
  
  return {
    score,
    compound,
    positive,
    negative,
    neutral,
    label,
  };
}

export function getSentimentEmoji(sentiment: Sentiment): string {
  switch (sentiment.label) {
    case 'bullish':
      return '📈';
    case 'bearish':
      return '📉';
    default:
      return '➡️';
  }
}
