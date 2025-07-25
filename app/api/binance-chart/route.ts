import { NextResponse } from 'next/server';

// Binance API endpoint
const BINANCE_API = 'https://api.binance.com/api/v3/klines';

// Map our timeframe to Binance's interval parameter
const getBinanceInterval = (timeframe: string): string => {
  switch (timeframe) {
    case '1m': return '1m';
    case '3m': return '3m';
    case '5m': return '5m';
    case '15m': return '15m';
    case '30m': return '30m';
    case '1h': return '1h';
    case '2h': return '2h';
    case '4h': return '4h';
    case '6h': return '6h';
    case '8h': return '8h';
    case '12h': return '12h';
    case '1d': return '1d';
    default: return '1h';
  }
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let symbol = (searchParams.get('symbol') || 'BTCUSDT').toUpperCase();
  const timeframe = searchParams.get('timeframe') || '1h';
  const interval = getBinanceInterval(timeframe);
  const limit = Math.min(1000, Math.max(1, parseInt(searchParams.get('limit') || '500')));
  
  // Ensure symbol is in the correct format (no slashes, all uppercase)
  symbol = symbol.replace('/', '').toUpperCase();

  console.log('Binance chart API request:', {
    symbol,
    timeframe,
    interval,
    limit,
    timestamp: new Date().toISOString()
  });

  try {
    // Fetch data from Binance API
    const params = new URLSearchParams({
      symbol: symbol.toUpperCase(),
      interval,
      limit: limit.toString()
    });
    const url = `${BINANCE_API}?${params.toString()}`;
    console.log('Fetching from Binance API:', url);
    
    const response = await fetch(url, {
      next: { revalidate: 60 } // Cache for 60 seconds
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Binance API error:', {
        status: response.status,
        statusText: response.statusText,
        url,
        error: errorText
      });
      throw new Error(`Binance API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!Array.isArray(data)) {
      console.error('Unexpected response format from Binance API:', data);
      throw new Error('Unexpected response format from Binance API');
    }

    // Transform Binance data to our format with proper timestamp handling
    const now = Date.now();
    const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000); // 7 days ago
    
    // First, map and filter the data
    const mappedData = data.map((item: any[]) => {
      try {
        const timestamp = Number(item[0]);
        // Ensure timestamp is within a reasonable range (not too far in the past or future)
        if (timestamp < oneWeekAgo || timestamp > now + (24 * 60 * 60 * 1000)) {
          console.warn('Skipping out-of-range timestamp:', new Date(timestamp).toISOString());
          return null;
        }
        
        return {
          timestamp,
          open: parseFloat(item[1]) || 0,
          high: parseFloat(item[2]) || 0,
          low: parseFloat(item[3]) || 0,
          close: parseFloat(item[4]) || 0,
          volume: parseFloat(item[5]) || 0,
        };
      } catch (parseError) {
        console.error('Error parsing Binance data item:', {
          item,
          error: parseError
        });
        return null;
      }
    });

    // Filter out null values with proper type assertion
    const filteredData = mappedData.filter((item): item is NonNullable<typeof item> => item !== null);
    
    // Sort the data by timestamp
    const transformedData = filteredData.sort((a, b) => a.timestamp - b.timestamp);

    console.log(`Successfully transformed ${transformedData.length} data points`);
    
    return NextResponse.json(transformedData);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in Binance chart API:', {
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined,
      symbol,
      timeframe,
      interval,
      timestamp: new Date().toISOString()
    });
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch data from Binance',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    );
  }
}
