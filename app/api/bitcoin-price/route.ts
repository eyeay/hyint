import { NextResponse } from 'next/server';

export async function GET() {
  try {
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
    return NextResponse.json({
      usd: 50000,
      usd_24h_change: 2.5
    });
  }
}
