import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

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

export async function GET() {
  try {
    console.log(`[${new Date().toISOString()}] Fetching global market data...`);
    
    // First, get the global data
    const globalUrl = 'https://api.coingecko.com/api/v3/global';
    const response = await fetchWithTimeout(globalUrl, {
      next: { revalidate: 60 },
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json'
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('CoinGecko API error:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        errorText
      });
      throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
    }

    const globalData = await response.json();
    console.log('Successfully fetched global market data');
    
    let volumeChange24h = 0;
    
    try {
      // Try to get more accurate volume change data from the chart endpoint
      const volumeChartUrl = 'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=2&interval=daily';
      const volumeResponse = await fetchWithTimeout(volumeChartUrl, {
        next: { revalidate: 60 },
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'application/json'
        },
      });
      
      if (volumeResponse.ok) {
        const volumeData = await volumeResponse.json();
        const volumes = volumeData.total_volumes;
        
        if (volumes && volumes.length >= 2) {
          const yesterdayVolume = volumes[0][1]; // Today's volume
          const dayBeforeVolume = volumes[1][1]; // Yesterday's volume
          
          if (dayBeforeVolume > 0) {
            volumeChange24h = ((yesterdayVolume - dayBeforeVolume) / dayBeforeVolume) * 100;
          }
          
          console.log('Volume change calculation from chart data:', {
            yesterdayVolume,
            dayBeforeVolume,
            volumeChange24h
          });
        }
      } else {
        console.warn('Failed to fetch volume chart data, using market cap change as fallback');
        volumeChange24h = globalData.data.market_cap_change_percentage_24h_usd || 0;
      }
    } catch (error) {
      console.error('Error fetching volume chart data:', error);
      // Fall back to market cap change if there's an error
      volumeChange24h = globalData.data.market_cap_change_percentage_24h_usd || 0;
    }
    
    if (!globalData?.data?.market_cap_percentage?.btc) {
      console.error('Unexpected data format from CoinGecko:', globalData);
      throw new Error('Unexpected data format from CoinGecko API');
    }
    
    // Prepare the response with all data
    const responseData = {
      data: {
        total_market_cap: globalData.data.total_market_cap,
        total_volume: {
          ...globalData.data.total_volume,
          usd_24h_change: volumeChange24h
        },
        market_cap_change_percentage_24h_usd: globalData.data.market_cap_change_percentage_24h_usd,
        market_cap_percentage: globalData.data.market_cap_percentage
      },
      btcDominance: globalData.data.market_cap_percentage.btc,
      change24h: globalData.data.market_cap_change_percentage_24h_usd || 0,
      source: 'coingecko',
      timestamp: new Date().toISOString()
    };
    
    console.log('Returning market data:', JSON.stringify(responseData, null, 2));
    
    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error in /api/global:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch global market data',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
