import { NextResponse } from 'next/server';
import { calculateSMA, calculateRSI } from '@/app/utils/indicators';

// Types
interface OHLCData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

type Timeframe = '1d' | '7d' | '30d' | '90d';

interface ChartData {
  prices: [number, number, number, number, number][]; // [timestamp, open, high, low, close]
  timestamps: number[];
  ma20: (number | null)[];
  ma50: (number | null)[];
  ma200: (number | null)[];
  rsi: (number | null)[];
  error?: string;
}

// Constants
const COINGECKO_API_URL = 'https://api.coingecko.com/api/v3';
const CACHE_DURATION = 300; // 5 minutes
const TIMEFRAME_TO_DAYS: Record<Timeframe, number> = {
  '1d': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
} as const;

/**
 * Fetches OHLC data from CoinGecko API
 */
async function fetchOHLCData(timeframe: Timeframe): Promise<OHLCData[]> {
  const days = TIMEFRAME_TO_DAYS[timeframe];
  const url = `${COINGECKO_API_URL}/coins/hyperliquid/ohlc?vs_currency=usd&days=${days}`;
  
  const response = await fetch(url, {
    next: { revalidate: CACHE_DURATION },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('CoinGecko API error:', errorText);
    throw new Error(`Failed to fetch Hyperliquid OHLC data: ${response.status} ${response.statusText}`);
  }

  const ohlcData = await response.json();
  
  // Validate and transform the response
  if (!Array.isArray(ohlcData)) {
    throw new Error('Invalid response format from CoinGecko API');
  }

  return ohlcData.map(([timestamp, open, high, low, close]) => ({
    timestamp,
    open,
    high,
    low,
    close,
    volume: 0, // Volume not provided in OHLC endpoint
  }));
}

/**
 * Processes OHLC data into the required chart format
 */
function processChartData(data: OHLCData[]): ChartData {
  const prices: [number, number, number, number, number][] = [];
  const timestamps: number[] = [];
  const closePrices: number[] = [];

  // Process each data point
  data.forEach(({ timestamp, open, high, low, close }) => {
    prices.push([timestamp, open, high, low, close]);
    timestamps.push(timestamp);
    closePrices.push(close);
  });

  // Calculate technical indicators
  console.log('Calculating indicators...');
  console.log('Close prices:', closePrices.slice(0, 10), '...');
  
  const ma20 = calculateSMA(closePrices, 20);
  const ma50 = calculateSMA(closePrices, 50);
  const ma200 = calculateSMA(closePrices, 200);
  
  console.log('Calculating RSI...');
  const rsi = calculateRSI(closePrices, 14);
  console.log('RSI values:', {
    length: rsi.length,
    first10: rsi.slice(0, 10),
    nonNullCount: rsi.filter(v => v !== null && v !== undefined).length,
    allNull: rsi.every(v => v === null || v === undefined)
  });

  return {
    prices,
    timestamps,
    ma20: ma20.map(val => val ?? null),
    ma50: ma50.map(val => val ?? null),
    ma200: ma200.map(val => val ?? null),
    rsi: rsi.map(val => val !== null ? Math.min(100, Math.max(0, val)) : null), // Clamp RSI between 0-100
  };
}

// Prevent Next.js from trying to pre-render this route
export const dynamic = 'force-dynamic';

/**
 * GET handler for Hyperliquid chart data
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const timeframe = (searchParams.get('timeframe') as Timeframe) || '7d';
    
    // Validate timeframe
    if (!Object.keys(TIMEFRAME_TO_DAYS).includes(timeframe)) {
      return NextResponse.json(
        { 
          error: `Invalid timeframe parameter. Must be one of: ${Object.keys(TIMEFRAME_TO_DAYS).join(', ')}`,
prices: [],
          timestamps: [],
          ma20: [],
          ma50: [],
          ma200: [],
          rsi: []
        },
        { status: 400 }
      );
    }

    // Fetch and process data
    const ohlcData = await fetchOHLCData(timeframe);
    const chartData = processChartData(ohlcData);

    // Log the response data structure
    console.log('API Response Data Structure:', {
      hasPrices: Array.isArray(chartData.prices) && chartData.prices.length > 0,
      pricesLength: chartData.prices?.length || 0,
      hasRSI: Array.isArray(chartData.rsi) && chartData.rsi.length > 0,
      rsiLength: chartData.rsi?.length || 0,
      firstRSIValues: chartData.rsi?.slice(0, 5),
      lastRSIValues: chartData.rsi?.slice(-5),
      rsiStats: chartData.rsi ? {
        total: chartData.rsi.length,
        nullCount: chartData.rsi.filter(v => v === null || v === undefined).length,
        validCount: chartData.rsi.filter(v => v !== null && v !== undefined).length,
        min: Math.min(...chartData.rsi.filter(v => v !== null && v !== undefined) as number[]),
        max: Math.max(...chartData.rsi.filter(v => v !== null && v !== undefined) as number[]),
      } : null
    });

    return NextResponse.json(chartData, {
      headers: {
        'Cache-Control': `public, max-age=${CACHE_DURATION}, s-maxage=${CACHE_DURATION}`,
      },
    });
  } catch (error) {
    console.error('Error in hyperliquid-chart API route:', error);
    
    const status = error instanceof Error && error.message.includes('Failed to fetch') ? 504 : 500;
    const message = error instanceof Error ? error.message : 'Internal server error';
    
    return NextResponse.json(
      { 
        error: message,
        prices: [],
        timestamps: []
      },
      { status }
    );
  }
}

