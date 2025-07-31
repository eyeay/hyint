import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Simple in-memory cache with 5 minute expiry
interface CacheData {
  value: number | null;
  timestamp: number;
  expiresIn: number;
  change24h?: number;
}

let cache: CacheData = {
  value: null,
  timestamp: 0,
  expiresIn: 5 * 60 * 1000, // 5 minutes
  change24h: 0
};

export async function GET() {
  try {
    // Check cache first
    const now = Date.now();
    if (cache.value && (now - cache.timestamp) < cache.expiresIn) {
      console.log('Returning cached BTC dominance value');
      return NextResponse.json({
        btcDominance: cache.value,
        source: 'cache',
        timestamp: new Date().toISOString()
      });
    }

    console.log('Fetching Bitcoin dominance from CoinGecko...');
    
    // Using CoinGecko's global endpoint which includes market cap percentages
    const response = await fetch('https://api.coingecko.com/api/v3/global', {
      next: { revalidate: 300 }, // 5 minutes
      headers: {
        'Accept': 'application/json',
        'Cache-Control': 'no-cache'
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('CoinGecko API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      throw new Error(`CoinGecko API error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Raw response from CoinGecko:', JSON.stringify(data, null, 2));
    
    // Log the exact structure we're working with
    console.log('Market cap percentage structure:', {
      hasData: !!data?.data,
      hasMarketCapPercentage: !!data?.data?.market_cap_percentage,
      btcDominance: data?.data?.market_cap_percentage?.btc,
      has24hChange: !!data?.data?.market_cap_change_percentage_24h_usd,
      btc24hChange: data?.data?.market_cap_change_percentage_24h_usd?.btc
    });
    
    // Extract the BTC dominance data
    const btcDominance = data?.data?.market_cap_percentage?.btc;
    const btcDominance24hChange = data?.data?.market_cap_change_percentage_24h_usd?.btc;
    
    console.log('Extracted values:', {
      btcDominance,
      btcDominance24hChange,
      hasMarketCapPercent: !!data?.data?.market_cap_percentage,
      has24hChange: !!data?.data?.market_cap_change_percentage_24h_usd
    });
    
    if (btcDominance === undefined || btcDominance === null) {
      throw new Error('No BTC dominance data found in CoinGecko response');
    }
    
    console.log('Current BTC dominance:', btcDominance, '24h change:', btcDominance24hChange);
    
    // Update cache
    cache = {
      value: btcDominance,
      timestamp: now,
      expiresIn: 5 * 60 * 1000, // 5 minutes
      change24h: btcDominance24hChange || 0
    };
    
    return NextResponse.json({
      btcDominance: parseFloat(btcDominance.toFixed(2)), // Round to 2 decimal places
      change24h: btcDominance24hChange ? parseFloat(btcDominance24hChange.toFixed(2)) : 0,
      source: 'coingecko',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error in BTC Dominance API:', error);
    
    // If we have a cached value, return it even if there's an error
    if (cache.value !== null) {
      console.log('Using cached value due to error:', {
        cachedValue: cache.value,
        cachedChange24h: cache.change24h,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return NextResponse.json({
        btcDominance: cache.value,
        change24h: cache.change24h || 0,
        source: 'cache',
        timestamp: new Date().toISOString(),
        warning: 'Using cached value due to API error: ' + (error instanceof Error ? error.message : 'Unknown error')
      });
    }
    
    // If no cache is available, return an error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { 
        btcDominance: null,
        error: `Failed to fetch BTC dominance: ${errorMessage}`,
        source: 'error',
        timestamp: new Date().toISOString(),
        success: false
      },
      { status: 500 }
    );
  }
}
