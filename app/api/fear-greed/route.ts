import { NextResponse } from 'next/server';

// Helper function to get mock data
function getMockData() {
  return {
    value: '50',
    value_classification: 'Neutral',
    timestamp: Math.floor(Date.now() / 1000).toString(),
    time_until_update: '3600',
  };
}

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

export async function GET(request: Request) {
  console.log('=== Fear & Greed API Route Called ===');
  console.log('Request URL:', request.url);
  console.log('Request Method:', request.method);
  console.log('Headers:', Object.fromEntries(request.headers.entries()));
  
  try {
    // Add CORS headers
    const headers = new Headers();
    headers.set('Content-Type', 'application/json');
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Handle OPTIONS request for CORS preflight
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { headers });
    }

    // Try alternative.me API first
    try {
      const response = await fetchWithTimeout('https://api.alternative.me/fng/?limit=1', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API Response:', JSON.stringify(data, null, 2));
      
      if (!data || !data.data || !data.data[0]) {
        throw new Error('Invalid data format from API');
      }
      
      const [latest] = data.data;
      
      return new NextResponse(JSON.stringify({
        value: latest.value,
        value_classification: latest.value_classification,
        timestamp: latest.timestamp,
        time_until_update: latest.time_until_update,
      }), { 
        status: 200,
        headers 
      });
    } catch (apiError) {
      console.error('Error fetching from alternative.me:', apiError);
      
      // Try a different endpoint as fallback
      try {
        console.log('Trying alternative endpoint...');
        const fallbackResponse = await fetchWithTimeout('https://api.alternative.me/fng/?limit=1&date_format=world');
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData && fallbackData.data && fallbackData.data[0]) {
          const [latest] = fallbackData.data;
          return new NextResponse(JSON.stringify({
            value: latest.value,
            value_classification: latest.value_classification,
            timestamp: latest.timestamp,
            time_until_update: latest.time_until_update,
          }), { 
            status: 200,
            headers 
          });
        }
      } catch (fallbackError) {
        console.error('Fallback endpoint also failed:', fallbackError);
      }
      
      // If all else fails, return mock data
      console.log('Using mock data as fallback');
      return new NextResponse(JSON.stringify(getMockData()), { 
        status: 200,
        headers 
      });
    }
  } catch (error) {
    console.error('Error in Fear & Greed API route:', error);
    
    // Return mock data if everything fails
    return new NextResponse(JSON.stringify(getMockData()), { 
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      }
    });
  }
}
