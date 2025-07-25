import { NextResponse } from 'next/server';
import { calculateRSI, calculateSMA } from '@/app/utils/indicators';

type Timeframe = '1d' | '7d' | '30d' | '90d';

const timeframeToDays: Record<Timeframe, number> = {
  '1d': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

// Helper function to get the appropriate interval based on the timeframe
const getInterval = (timeframe: Timeframe): string => {
  switch (timeframe) {
    case '1d': return 'hourly';
    case '7d': return 'hourly';
    case '30d': return 'daily';
    case '90d': return 'daily';
    default: return 'daily';
  }
};

// Helper for fetch with timeout
async function fetchWithTimeout(resource: RequestInfo, options: RequestInit = {}, timeout = 3000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(resource, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

export interface OHLCData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const timeframe = searchParams.get('timeframe') as Timeframe || '7d';
  const days = timeframeToDays[timeframe];
  const interval = getInterval(timeframe);

  try {
    // First, get the OHLC data
    const ohlcResponse = await fetchWithTimeout(
      `https://api.coingecko.com/api/v3/coins/bitcoin/ohlc?vs_currency=usd&days=${days}`,
      {
        next: { revalidate: 300 }, // Cache for 5 minutes
      }
    );

    if (!ohlcResponse.ok) {
      throw new Error('Failed to fetch Bitcoin OHLC data');
    }

    const ohlcData: number[][] = await ohlcResponse.json();
    
    // Format the OHLC data and extract close prices for indicators
    const formattedData: OHLCData[] = [];
    const closePrices: number[] = [];
    
    ohlcData.forEach(([timestamp, open, high, low, close]) => {
      formattedData.push({
        timestamp,
        open,
        high,
        low,
        close,
        volume: 0, // Volume not available in this API
      });
      closePrices.push(close);
    });
    
    // Calculate indicators
    const calculateIndicators = (prices: number[]) => {
      const rsi = calculateRSI(prices, 14);
      const ma20 = calculateSMA(prices, 20);
      const ma50 = calculateSMA(prices, 50);
      const ma200 = calculateSMA(prices, 200);
      
      return {
        rsi: rsi.map(val => val !== null ? Math.min(100, Math.max(0, val)) : null),
        ma20: ma20.map(val => val ?? null),
        ma50: ma50.map(val => val ?? null),
        ma200: ma200.map(val => val ?? null),
      };
    };
    
    // Prepare response data
    const prepareResponse = (data: OHLCData[], indicators: ReturnType<typeof calculateIndicators>) => {
      return {
        prices: data.map(d => [d.timestamp, d.open, d.high, d.low, d.close]),
        timestamps: data.map(d => d.timestamp),
        ...indicators,
      };
    };
    
    // Calculate indicators for the main dataset
    const indicators = calculateIndicators(closePrices);
    
    // If we don't need enhanced data, return the response now
    if (timeframe !== '1d' && timeframe !== '7d') {
      const responseData = prepareResponse(formattedData, indicators);
      
      // Log response data for debugging
      console.log('BTC Chart Response (Basic):', {
        pricesLength: responseData.prices.length,
        rsiLength: responseData.rsi.length,
        firstRSI: responseData.rsi.slice(0, 5),
        lastRSI: responseData.rsi.slice(-5),
        hasMA20: responseData.ma20.length > 0,
        hasMA50: responseData.ma50.length > 0,
        hasMA200: responseData.ma200.length > 0,
      });
      
      return NextResponse.json(responseData, {
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=300',
        },
      });
    }

    // If we need more granular data for short timeframes, fetch and merge with price data
    if (timeframe === '1d' || timeframe === '7d') {
      const priceResponse = await fetchWithTimeout(
        `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=${days}&interval=${interval}`,
        {
          next: { revalidate: 300 },
        }
      );

      if (priceResponse.ok) {
        const priceData = await priceResponse.json();
        const pricePoints = priceData.prices as [number, number][];
        
        // If we have price data, use it to enhance the OHLC data
        if (pricePoints.length > 0) {
          // Group price points by day for daily OHLC
          const dailyData = new Map<string, {
            timestamp: number;
            open: number;
            high: number;
            low: number;
            close: number;
            count: number;
          }>();

          pricePoints.forEach(([timestamp, price]) => {
            const date = new Date(timestamp);
            const dateKey = date.toISOString().split('T')[0]; // Group by day
            
            if (!dailyData.has(dateKey)) {
              dailyData.set(dateKey, {
                timestamp: date.setHours(0, 0, 0, 0),
                open: price,
                high: price,
                low: price,
                close: price,
                count: 1
              });
            } else {
              const dayData = dailyData.get(dateKey)!;
              dayData.high = Math.max(dayData.high, price);
              dayData.low = Math.min(dayData.low, price);
              dayData.close = price;
              dayData.count += 1;
            }
          });

          // Convert back to array and sort by timestamp
          const enhancedData = Array.from(dailyData.values())
            .sort((a, b) => a.timestamp - b.timestamp);

          // If we have enhanced data, use it instead of the original OHLC data
          if (enhancedData.length > 0) {
            // Convert enhanced data to OHLCData format with volume
            const enhancedOHLCData = enhancedData.map(d => ({
              timestamp: d.timestamp,
              open: d.open,
              high: d.high,
              low: d.low,
              close: d.close,
              volume: 0, // Volume not available
            }));
            
            const enhancedClosePrices = enhancedOHLCData.map(d => d.close);
            const enhancedIndicators = calculateIndicators(enhancedClosePrices);
            const responseData = prepareResponse(enhancedOHLCData, enhancedIndicators);
            
            // Log response data for debugging
            console.log('BTC Chart Response (Enhanced):', {
              pricesLength: responseData.prices.length,
              rsiLength: responseData.rsi.length,
              firstRSI: responseData.rsi.slice(0, 5),
              lastRSI: responseData.rsi.slice(-5),
              hasMA20: responseData.ma20.length > 0,
              hasMA50: responseData.ma50.length > 0,
              hasMA200: responseData.ma200.length > 0,
            });
            
            return NextResponse.json(responseData, {
              headers: {
                'Cache-Control': 'public, max-age=300, s-maxage=300',
              },
            });
          }
        }
      }
    }


    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('Error fetching Bitcoin chart data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch Bitcoin chart data' },
      { status: 500 }
    );
  }
}
