import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Fetch real open interest data from CoinGecko
    const [openInterestResponse, btcPriceResponse] = await Promise.all([
      fetch('https://api.coingecko.com/api/v3/derivatives/exchanges/hyperliquid', {
        next: { revalidate: 60 } // Cache for 60 seconds
      }),
      fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd', {
        next: { revalidate: 60 } // Cache for 60 seconds
      })
    ]);
    
    if (!openInterestResponse.ok || !btcPriceResponse.ok) {
      throw new Error(`Failed to fetch data: ${openInterestResponse.status} ${btcPriceResponse.status}`);
    }
    
    const [openInterestData, btcPriceData] = await Promise.all([
      openInterestResponse.json(),
      btcPriceResponse.json()
    ]);
    
    // Extract open interest in BTC and current BTC price
    const openInterestBTC = openInterestData.open_interest_btc || 0;
    const btcPriceUSD = btcPriceData.bitcoin?.usd || 0;
    
    // Calculate total open interest in USD
    const totalOpenInterest = openInterestBTC * btcPriceUSD;
    
    // Get asset count from Hyperliquid API for additional context
    let assetCount = 0;
    try {
      const hyperliquidResponse = await fetch('https://api.hyperliquid.xyz/info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'meta'
        }),
        next: { revalidate: 300 } // Cache for 5 minutes
      });
      
      if (hyperliquidResponse.ok) {
        const hyperliquidData = await hyperliquidResponse.json();
        if (hyperliquidData && hyperliquidData.universe && Array.isArray(hyperliquidData.universe)) {
          const activeAssets = hyperliquidData.universe.filter((asset: any) => !asset.isDelisted);
          assetCount = activeAssets.length;
        }
      }
    } catch (error) {
      console.warn('Failed to fetch asset count from Hyperliquid API:', error);
      assetCount = 200; // Fallback estimate
    }
    
    return NextResponse.json({
      totalOpenInterest,
      assetCount,
      openInterestBTC,
      btcPriceUSD,
      timestamp: new Date().toISOString(),
      source: 'coingecko-api'
    });
  } catch (error) {
    console.error('Error fetching Hyperliquid open interest:', error);
    
    // Return fallback data if API call fails
    return NextResponse.json({
      totalOpenInterest: 14281737870, // Fallback to known value
      assetCount: 200,
      openInterestBTC: 121515.68,
      btcPriceUSD: 117530,
      timestamp: new Date().toISOString(),
      source: 'fallback',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
} 