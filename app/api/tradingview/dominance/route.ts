import { NextResponse } from 'next/server';

export const revalidate = 300; // 5 minutes

export async function GET() {
  try {
    console.log('Fetching Bitcoin dominance from TradingView');
    
    // This is the TradingView screener endpoint for crypto market data
    const response = await fetch('https://scanner.tradingview.com/crypto/scan', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        "filter": [
          {
            "left": "name",
            "operation": "equal",
            "right": "CRYPTOCAP:BTC.D"
          }
        ],
        "options": {
          "lang": "en"
        },
        "markets": ["crypto"],
        "symbols": {
          "query": {
            "types": []
          },
          "tickers": []
        },
        "columns": [
          "close"
        ],
        "sort": {
          "sortBy": "name",
          "sortOrder": "desc"
        },
        "range": [
          0,
          1
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`TradingView API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.data || !data.data[0]?.d?.[0]) {
      throw new Error('No data received from TradingView');
    }

    const dominance = data.data[0].d[0];
    
    console.log('Successfully fetched Bitcoin dominance:', dominance);
    
    return NextResponse.json({ 
      data: {
        market_cap_percentage: {
          btc: dominance
        }
      } 
    });
    
  } catch (error) {
    console.error('Error in TradingView dominance API:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch Bitcoin dominance from TradingView',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
