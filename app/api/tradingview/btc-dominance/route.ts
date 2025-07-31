import { NextResponse } from 'next/server';

// This route will be revalidated every 5 minutes
export const revalidate = 300;

// TradingView datafeed endpoint
const TRADINGVIEW_DATA_URL = 'https://scanner.tradingview.com/crypto/scan';

export async function GET() {
  try {
    console.log('Fetching Bitcoin dominance from TradingView BTC.D');
    
    console.log('Sending request to TradingView API...');
    const response = await fetch(TRADINGVIEW_DATA_URL, {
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
      const errorText = await response.text();
      console.error('TradingView API error response:', {
        status: response.status,
        statusText: response.statusText,
        errorText
      });
      throw new Error(`TradingView API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Raw response from TradingView:', JSON.stringify(data, null, 2));
    
    if (!data.data || !Array.isArray(data.data) || data.data.length === 0) {
      console.error('No data array in response:', data);
      throw new Error('No data array in TradingView API response');
    }
    
    if (!data.data[0]?.d?.[0]) {
      console.error('Unexpected data format from TradingView:', {
        dataStructure: Object.keys(data),
        firstItem: data.data[0] ? Object.keys(data.data[0]) : 'No items in data array'
      });
      throw new Error('Invalid data format from TradingView API');
    }

    const dominance = data.data[0].d[0];
    
    console.log('Successfully fetched Bitcoin dominance from TradingView:', dominance);
    
    return NextResponse.json({ 
      data: {
        market_cap_percentage: {
          btc: dominance
        }
      } 
    });
    
  } catch (error) {
    console.error('Error in TradingView BTC.D API:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch Bitcoin dominance from TradingView',
        details: error instanceof Error ? error.message : 'Unknown error',
        // Include a fallback value in the error response
        fallback: {
          data: {
            market_cap_percentage: {
              btc: 51.2 // Fallback value (average BTC dominance)
            }
          }
        }
      },
      { status: 500 }
    );
  }
}
