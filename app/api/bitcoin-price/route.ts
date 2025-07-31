import { NextResponse } from 'next/server';

export async function GET() {
  try {
<<<<<<< HEAD
    // Fetch current price from Hyperliquid
    const hyperliquidRes = await fetch(
      'https://api.hyperliquid.xyz/info',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'allMids' }),
        cache: 'no-store' // Disable caching
      }
    );
    let currentPrice: number | null = null;
    if (hyperliquidRes.ok) {
      const hyperliquidData = await hyperliquidRes.json();
      // Use BTC/USDC as the primary symbol
      const btcPrice = hyperliquidData['BTC/USDC'] || hyperliquidData['BTC-USD'] || hyperliquidData['BTC/USD'] || hyperliquidData.BTC || hyperliquidData.bitcoin;
      
      console.log('Raw BTC/USDC price from Hyperliquid:', btcPrice);
      
      if (btcPrice) {
        const parsed = parseFloat(btcPrice);
        if (!isNaN(parsed) && parsed > 0) {
          currentPrice = parsed;
          console.log(`Successfully fetched Bitcoin price from Hyperliquid (BTC/USDC): $${currentPrice}`);
        } else {
          console.log(`Invalid Bitcoin price from Hyperliquid: ${btcPrice}`);
        }
      } else {
        console.log('Bitcoin price not found in Hyperliquid data');
      }
    }

    // Fetch 24h change from CoinGecko
    const coingeckoRes = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true',
      { 
        next: { revalidate: 60 },
        cache: 'no-store' // Disable caching
      }
    );
    let change24h: number | null = null;
    if (coingeckoRes.ok) {
      const coingeckoData = await coingeckoRes.json();
      if (typeof coingeckoData.bitcoin?.usd_24h_change !== 'undefined') {
        change24h = coingeckoData.bitcoin.usd_24h_change;
      }
      // If Hyperliquid failed, fallback to CoinGecko price
      if (currentPrice === null && typeof coingeckoData.bitcoin?.usd !== 'undefined') {
        currentPrice = coingeckoData.bitcoin.usd;
        console.log(`Using CoinGecko fallback for Bitcoin price: $${currentPrice}`);
      }
    }

    // If both failed, return mock data
    if (currentPrice === null || change24h === null) {
      console.log('Using partial/mock data for Bitcoin');
      return NextResponse.json({
        usd: currentPrice ?? 50000,
        usd_24h_change: change24h ?? 2.5
      });
    }

    console.log('Final response - Price:', currentPrice, '24h Change:', change24h);
    
    return NextResponse.json({
      usd: currentPrice,
      usd_24h_change: change24h
    });
  } catch (error) {
    console.error('Error fetching Bitcoin price or 24h change:', error);
    // Return mock data if all APIs fail
=======
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true',
      { next: { revalidate: 60 } } // Cache for 60 seconds
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch Bitcoin price');
    }
    
    const data = await response.json();
    return NextResponse.json({
      usd: data.bitcoin.usd,
      usd_24h_change: data.bitcoin.usd_24h_change
    });
  } catch (error) {
    console.error('Error fetching Bitcoin price:', error);
    // Return mock data if API call fails
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
    return NextResponse.json({
      usd: 50000,
      usd_24h_change: 2.5
    });
  }
}
