/**
 * Calculates the Relative Strength Index (RSI)
 * @param prices Array of closing prices
 * @param period Number of periods to use for RSI calculation (default: 14)
 * @returns Array of RSI values
 */
export function calculateRSI(prices: number[], period: number = 14): (number | null)[] {
  console.log('[RSI] Starting RSI calculation with period:', period);
  
  if (!prices || prices.length < period + 1) {
    const msg = `[RSI] Not enough data points for RSI calculation. Need at least ${period + 1} points, got ${prices?.length || 0}`;
    console.warn(msg);
    return new Array(prices?.length || 0).fill(null);
  }

  console.log(`[RSI] Processing ${prices.length} price points`);
  console.log('[RSI] First 10 prices:', prices.slice(0, 10).map(p => p?.toFixed(2)));

  const changes: number[] = [0]; // First value has no change
  const gains: number[] = [0];
  const losses: number[] = [0];
  const rsiValues: (number | null)[] = new Array(prices.length).fill(null);

  // Calculate price changes
  for (let i = 1; i < prices.length; i++) {
    const prevPrice = prices[i - 1];
    const currentPrice = prices[i];
    
    if (prevPrice === undefined || currentPrice === undefined || isNaN(prevPrice) || isNaN(currentPrice)) {
      console.warn(`[RSI] Invalid price data at index ${i}: prev=${prevPrice}, current=${currentPrice}`);
      changes.push(0);
      gains.push(0);
      losses.push(0);
      continue;
    }
    
    const change = currentPrice - prevPrice;
    changes.push(change);
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? -change : 0); // Store losses as positive numbers
  }

  console.log('[RSI] First 10 changes:', changes.slice(0, 10).map(c => c?.toFixed(2)));
  console.log('[RSI] First 10 gains:', gains.slice(0, 10).map(g => g?.toFixed(2)));
  console.log('[RSI] First 10 losses:', losses.slice(0, 10).map(l => l?.toFixed(2)));

  // Calculate initial average gain and loss
  const initialGains = gains.slice(1, period + 1);
  const initialLosses = losses.slice(1, period + 1);
  
  console.log(`[RSI] Initial gains (${initialGains.length}):`, initialGains.map(g => g?.toFixed(2)));
  console.log(`[RSI] Initial losses (${initialLosses.length}):`, initialLosses.map(l => l?.toFixed(2)));

  let avgGain = initialGains.reduce((sum, gain) => sum + gain, 0) / period;
  let avgLoss = initialLosses.reduce((sum, loss) => sum + loss, 0) / period;

  console.log(`[RSI] Initial avgGain: ${avgGain.toFixed(2)}, avgLoss: ${avgLoss.toFixed(2)}`);

  // First RSI value
  let rs, rsi;
  if (avgLoss === 0) {
    console.log('[RSI] Initial avgLoss is 0, setting RSI to 100');
    rs = 100;
    rsi = 100;
  } else {
    rs = avgGain / avgLoss;
    rsi = 100 - (100 / (1 + rs));
    console.log(`[RSI] Initial RS: ${rs.toFixed(2)}, RSI: ${rsi.toFixed(2)}`);
  }
  
  rsiValues[period] = rsi;

  // Calculate subsequent RSI values
  for (let i = period + 1; i < prices.length; i++) {
    // Update average gain and loss using Wilder's smoothing
    const prevAvgGain = avgGain;
    const prevAvgLoss = avgLoss;
    
    avgGain = (prevAvgGain * (period - 1) + gains[i]) / period;
    avgLoss = (prevAvgLoss * (period - 1) + losses[i]) / period;

    // Calculate RS and RSI
    if (avgLoss === 0) {
      rsi = 100;
    } else {
      rs = avgGain / avgLoss;
      rsi = 100 - (100 / (1 + rs));
    }
    
    // Clamp between 0-100
    rsiValues[i] = Math.min(100, Math.max(0, rsi));
  }

  // Debug log first few RSI values
  const validRSIValues = rsiValues.filter(v => v !== null && v !== undefined);
  console.log(`[RSI] First 10 RSI values:`, rsiValues.slice(period, period + 10).map(v => v?.toFixed(2)));
  console.log(`[RSI] RSI stats - Total: ${rsiValues.length}, Valid: ${validRSIValues.length}, Null/Undefined: ${rsiValues.length - validRSIValues.length}`);
  
  return rsiValues;
}

/**
 * Calculates Simple Moving Average (SMA)
 * @param values Array of values
 * @param period Number of periods to use for SMA calculation
 * @returns Array of SMA values
 */
export function calculateSMA(values: number[], period: number): (number | null)[] {
  if (!values || values.length < period) {
    return new Array(values.length).fill(null);
  }

  const result: (number | null)[] = new Array(period - 1).fill(null);
  
  for (let i = period - 1; i < values.length; i++) {
    const sum = values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    result.push(sum / period);
  }
  
  return result;
}
