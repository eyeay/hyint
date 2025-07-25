import { NextResponse } from 'next/server';

// This route will be revalidated every 5 minutes
export const revalidate = 300;

export async function GET() {
  const apiKey = process.env.COINMARKETCAP_API_KEY;
  
  if (!apiKey) {
    console.error('CoinMarketCap API key is not set');
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    console.log('Fetching Bitcoin dominance from CoinMarketCap');
    
    const url = new URL('https://pro-api.coinmarketcap.com/v1/global-metrics/quotes/latest');
    
    const response = await fetch(url.toString(), {
      headers: {
        'X-CMC_PRO_API_KEY': apiKey,
        'Accept': 'application/json',
      },
      next: { revalidate: 300 }, // 5 minutes
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response from CoinMarketCap:', {
        status: response.status,
        statusText: response.statusText,
        errorText
      });
      throw new Error(`CoinMarketCap API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data?.data?.btc_dominance) {
      console.error('Unexpected data format from CoinMarketCap:', data);
      throw new Error('Invalid data format from CoinMarketCap API');
    }

    const dominance = parseFloat(data.data.btc_dominance);
    
    console.log('Successfully fetched Bitcoin dominance:', dominance);
    
    return NextResponse.json({ 
      data: {
        market_cap_percentage: {
          btc: dominance
        }
      } 
    });
    
  } catch (error) {
    console.error('Error in CoinMarketCap dominance API:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch Bitcoin dominance from CoinMarketCap',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
