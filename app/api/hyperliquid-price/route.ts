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
      const hlPrice = hyperliquidData.HYPE; // Use HYPE instead of HL
      if (hlPrice) {
        const parsed = parseFloat(hlPrice);
        if (!isNaN(parsed) && parsed > 0) {
          currentPrice = parsed;
          console.log(`Successfully fetched Hyperliquid price from Hyperliquid: $${currentPrice}`);
        } else {
          console.log(`Invalid Hyperliquid price from Hyperliquid: ${hlPrice}`);
        }
      } else {
        console.log('Hyperliquid price not found in Hyperliquid data');
      }
    }

    // Fetch 24h change from CoinGecko
    const coingeckoRes = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=hyperliquid&vs_currencies=usd&include_24hr_change=true',
      { 
        next: { revalidate: 60 },
        cache: 'no-store' // Disable caching
      }
    );
    let change24h: number | null = null;
    if (coingeckoRes.ok) {
      const coingeckoData = await coingeckoRes.json();
      if (typeof coingeckoData.hyperliquid?.usd_24h_change !== 'undefined') {
        change24h = coingeckoData.hyperliquid.usd_24h_change;
      }
      // If Hyperliquid failed, fallback to CoinGecko price
      if (currentPrice === null && typeof coingeckoData.hyperliquid?.usd !== 'undefined') {
        currentPrice = coingeckoData.hyperliquid.usd;
        console.log(`Using CoinGecko fallback for Hyperliquid price: $${currentPrice}`);
      }
    }

    // If both failed, return mock data
    if (currentPrice === null || change24h === null) {
      console.log('Using partial/mock data for Hyperliquid');
      return NextResponse.json({
        usd: currentPrice ?? 50,
        usd_24h_change: change24h ?? 2.5
      });
    }

    console.log('Final response - Price:', currentPrice, '24h Change:', change24h);
    
    return NextResponse.json({
      usd: currentPrice,
      usd_24h_change: change24h
    });
  } catch (error) {
    console.error('Error fetching Hyperliquid price or 24h change:', error);
    // Return mock data if all APIs fail
    return NextResponse.json({
      usd: 50,
      usd_24h_change: 2.5
=======
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=hyperliquid&vs_currencies=usd&include_24hr_change=true',
      { next: { revalidate: 60 } } // Cache for 60 seconds
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch Hyperliquid price');
    }
    
    const data = await response.json();
    return NextResponse.json({
      usd: data.hyperliquid.usd,
      usd_24h_change: data.hyperliquid.usd_24h_change
    });
  } catch (error) {
    console.error('Error fetching Hyperliquid price:', error);
    // Return mock data if API call fails
    return NextResponse.json({
      usd: 10.50,
      usd_24h_change: -1.2
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
    });
  }
}
