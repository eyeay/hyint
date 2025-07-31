import { NextRequest, NextResponse } from 'next/server';
import { analyzeSentiment, getSentimentEmoji } from '@/app/utils/sentiment';

// Configuration for different environments
const SCRAPER_API_URL = process.env.SCRAPER_API_URL || 'http://localhost:8000';
<<<<<<< HEAD
const API_KEY = process.env.TWITTER_SCRAPER_API_KEY || 'your-secret-api-key';

// Helper for fetch with timeout
async function fetchWithTimeout(resource: RequestInfo, options: RequestInit = {}, timeout = 10000): Promise<Response> {
=======
const API_KEY = process.env.TWITTER_SCRAPER_API_KEY || 'trifecta-secret-key';

// Helper for fetch with timeout
async function fetchWithTimeout(resource: RequestInfo, options: RequestInit = {}, timeout = 3000): Promise<Response> {
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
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

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Fetching tweets from scraper API...');
    
    // Try to fetch from the Python scraper API
<<<<<<< HEAD
    const response = await fetch(`${SCRAPER_API_URL}/tweets?limit=3`, {
=======
    const response = await fetchWithTimeout(`${SCRAPER_API_URL}/tweets?limit=3`, {
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
      headers: {
        'api_key': API_KEY,
        'Content-Type': 'application/json',
      },
<<<<<<< HEAD
      cache: 'no-store' // Disable caching
=======
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
    });

    if (response.ok) {
      const tweets = await response.json();
      // Verify tweets match backend
      const verifyResponse = await fetchWithTimeout(`${SCRAPER_API_URL}/tweets/verify`, {
        headers: {
          'api_key': API_KEY,
          'Content-Type': 'application/json',
        },
      });
      if (verifyResponse.ok) {
        const verify = await verifyResponse.json();
        if (!verify.match) {
          return NextResponse.json({ error: 'Tweets out of sync with backend', verify }, { status: 403 });
        }
      }
      console.log(`✅ Fetched ${tweets.length} tweets from scraper`);
      // Transform tweets to match frontend expectations
      const transformedTweets = tweets.map((tweet: any) => ({
        id: tweet.id,
        text: tweet.text,
        username: 'WatcherGuru',
        name: 'Watcher Guru',
        profile_image_url: 'https://pbs.twimg.com/profile_images/1721952197/wglogo_400x400.jpg',
        created_at: tweet.created_at || tweet.timestamp,
        url: tweet.url,
        sentiment: tweet.sentiment,
        sentiment_score: tweet.sentiment_score,
        metrics: {
          reply_count: 0,
          retweet_count: 0,
          like_count: 0,
          quote_count: 0
        }
      }));
      return NextResponse.json(transformedTweets);
    } else {
      console.log(`❌ Scraper API error: ${response.status} ${response.statusText}`);
      
      // Fallback to mock data if scraper is unavailable
      const fallbackTweets = [
        {
          id: 'fallback_1',
          text: '🚀 Bitcoin showing strong momentum! #Bitcoin #Crypto',
          timestamp: new Date().toISOString(),
          url: 'https://x.com/WatcherGuru/status/fallback_1',
          sentiment: 'bullish',
          created_at: new Date().toISOString()
        },
        {
          id: 'fallback_2',
          text: '📊 Market update: ETH dominance increasing as DeFi gains traction',
          timestamp: new Date().toISOString(),
          url: 'https://x.com/WatcherGuru/status/fallback_2',
          sentiment: 'neutral',
          created_at: new Date().toISOString()
        },
        {
          id: 'fallback_3',
          text: '⚠️ Crypto market experiencing volatility - stay informed!',
          timestamp: new Date().toISOString(),
          url: 'https://x.com/WatcherGuru/status/fallback_3',
          sentiment: 'bearish',
          created_at: new Date().toISOString()
        }
      ];
      
      console.log('📋 Using fallback mock data');
      return NextResponse.json(fallbackTweets);
    }
  } catch (error) {
    console.error('❌ Error fetching tweets:', error);
    
    // Return fallback data on any error
    const fallbackTweets = [
      {
        id: 'error_1',
        text: '🚀 Bitcoin showing strong momentum! #Bitcoin #Crypto',
        timestamp: new Date().toISOString(),
        url: 'https://x.com/WatcherGuru/status/error_1',
        sentiment: 'bullish',
        created_at: new Date().toISOString()
      },
      {
        id: 'error_2',
        text: '📊 Market update: ETH dominance increasing as DeFi gains traction',
        timestamp: new Date().toISOString(),
        url: 'https://x.com/WatcherGuru/status/error_2',
        sentiment: 'neutral',
        created_at: new Date().toISOString()
      },
      {
        id: 'error_3',
        text: '⚠️ Crypto market experiencing volatility - stay informed!',
        timestamp: new Date().toISOString(),
        url: 'https://x.com/WatcherGuru/status/error_3',
        sentiment: 'bearish',
        created_at: new Date().toISOString()
      }
    ];
    
    return NextResponse.json(fallbackTweets);
  }
}
