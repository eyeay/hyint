import { NextResponse } from 'next/server';

export async function GET() {
  try {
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
    });
  }
}
