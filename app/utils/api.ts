import axios from 'axios';

export type CryptoTicker = 'bitcoin' | 'hyperliquid';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Map of CoinGecko IDs to their display names and symbols
const CRYPTO_INFO: Record<CryptoTicker, { name: string; symbol: string }> = {
  bitcoin: { name: 'Bitcoin', symbol: 'BTC' },
  hyperliquid: { name: 'Hyperliquid', symbol: 'HYPR' },
};

export async function getCryptoPrice(ticker: CryptoTicker) {
  console.log(`[${new Date().toISOString()}] Fetching ${ticker} price...`);
  
  try {
    const apiUrl = `/api/${ticker}-price`;
    console.log(`Making request to: ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`${ticker} response status:`, response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Error response (${response.status}):`, errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log(`${ticker} API response data:`, data);
    
    // Ensure we have the expected data structure
    if (typeof data.usd === 'undefined' || typeof data.usd_24h_change === 'undefined') {
      console.error(`Invalid data format for ${ticker}:`, data);
      throw new Error(`Invalid data format for ${ticker}`);
    }
    
    const result = {
      price: Number(data.usd),
      change24h: Number(data.usd_24h_change),
      ...CRYPTO_INFO[ticker],
    };
    
    console.log(`Successfully processed ${ticker} data:`, result);
    return result;
    
  } catch (error) {
    console.error(`Error in getCryptoPrice for ${ticker}:`, error);
    
    // Return mock data if API call fails
    const mockData = {
      bitcoin: { price: 108102, change24h: 1.43 },
      hyperliquid: { price: 10.50, change24h: -1.2 }
    };
    
    console.warn(`Using mock data for ${ticker}`);
    return {
      price: mockData[ticker].price,
      change24h: mockData[ticker].change24h,
      ...CRYPTO_INFO[ticker],
    };
  }
}

// For backward compatibility
export const getBitcoinPrice = () => getCryptoPrice('bitcoin');
