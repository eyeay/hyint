import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

export async function GET(request: Request) {
  try {
    // Dynamically determine the base URL from the incoming request
    const { origin } = new URL(request.url);
    // Fetch global market data (from your own API)
    const globalRes = await fetch(`${origin}/api/global`);
    if (!globalRes.ok) throw new Error('Failed to fetch global market data');
    const globalData = await globalRes.json();
    const totalMarketCap = globalData.data.total_market_cap.usd;
    const btcDominance = globalData.data.market_cap_percentage.btc;
    // Fetch Hyperliquid market cap from CoinGecko (server-side, no CORS)
    const hypeRes = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=hyperliquid');
    if (!hypeRes.ok) throw new Error('Failed to fetch Hyperliquid market cap');
    const hypeData = await hypeRes.json();
    const hypeMarketCap = hypeData[0]?.market_cap;
    const hypeChange24h = hypeData[0]?.market_cap_change_percentage_24h;
    if (!hypeMarketCap || !totalMarketCap || !btcDominance) throw new Error('Missing data for calculation');
    // Calculate BTC market cap from dominance
    const btcMarketCapCalc = (btcDominance / 100) * totalMarketCap;
    // Calculate non-BTC market cap
    const nonBtcMarketCap = totalMarketCap - btcMarketCapCalc;
    // Calculate Hyperliquid dominance over non-BTC market cap
    const hypeDominance = (hypeMarketCap / nonBtcMarketCap) * 100;
    return NextResponse.json({
      dominance: hypeDominance,
      marketCap: hypeMarketCap,
      change24h: hypeChange24h ?? null,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed to load data' }, { status: 500 });
  }
} 