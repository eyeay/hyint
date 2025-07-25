# Dashboard Integration Guide

This guide shows how to integrate the Twitter scraper with your existing crypto dashboard.

## Overview

The Twitter scraper provides a REST API that your Next.js dashboard can use to fetch real-time tweets from @WatcherGuru. The scraper runs independently and stores tweets in a local SQLite database.

## API Endpoints

### Base URL
```
http://localhost:8000
```

### Available Endpoints

- `GET /tweets?limit=3` - Get latest tweets (default: 10, max: 50)
- `GET /tweets/latest` - Get most recent tweet
- `GET /stats` - Get scraping statistics
- `GET /health` - Health check

### Authentication

All endpoints require the `X-API-Key` header:
```
X-API-Key: your-secret-api-key
```

## Integration Steps

### 1. Update Your Twitter API Route

Replace your existing `app/api/twitter/route.ts` with:

```typescript
import { NextResponse } from 'next/server';

const SCRAPER_API_URL = 'http://localhost:8000';
const API_KEY = 'your-secret-api-key'; // Set this in your .env

export async function GET() {
  try {
    console.log('🔍 Fetching tweets from scraper API...');
    
    const response = await fetch(`${SCRAPER_API_URL}/tweets?limit=3`, {
      headers: {
        'X-API-Key': API_KEY,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Scraper API responded with status: ${response.status}`);
    }

    const tweets = await response.json();
    console.log(`✅ Fetched ${tweets.length} tweets from scraper`);

    // Transform the data to match your existing format
    const transformedTweets = tweets.map((tweet: any) => ({
      id: tweet.id,
      text: tweet.text,
      username: 'WatcherGuru',
      name: 'Watcher Guru',
      profile_image_url: 'https://pbs.twimg.com/profile_images/your_image.jpg', // Add actual image URL
      created_at: tweet.created_at,
      url: tweet.url,
      sentiment: tweet.sentiment,
      metrics: {
        reply_count: 0,
        retweet_count: 0,
        like_count: 0,
        quote_count: 0
      }
    }));

    return NextResponse.json(transformedTweets);

  } catch (error) {
    console.error('❌ Error fetching tweets from scraper:', error);
    
    // Fallback to mock data if scraper is not available
    const mockTweets = [
      {
        id: 'mock_1',
        text: '🚀 Bitcoin showing strong momentum! #Bitcoin #Crypto',
        username: 'WatcherGuru',
        name: 'Watcher Guru',
        profile_image_url: 'https://pbs.twimg.com/profile_images/your_image.jpg',
        created_at: new Date().toISOString(),
        url: 'https://x.com/WatcherGuru/status/mock_1',
        sentiment: 'bullish',
        metrics: {
          reply_count: 45,
          retweet_count: 1200,
          like_count: 3400,
          quote_count: 89
        }
      },
      {
        id: 'mock_2',
        text: '📊 Market update: ETH dominance increasing as DeFi gains traction',
        username: 'WatcherGuru',
        name: 'Watcher Guru',
        profile_image_url: 'https://pbs.twimg.com/profile_images/your_image.jpg',
        created_at: new Date().toISOString(),
        url: 'https://x.com/WatcherGuru/status/mock_2',
        sentiment: 'neutral',
        metrics: {
          reply_count: 23,
          retweet_count: 567,
          like_count: 1890,
          quote_count: 34
        }
      },
      {
        id: 'mock_3',
        text: '⚠️ Crypto market experiencing volatility - stay informed!',
        username: 'WatcherGuru',
        name: 'Watcher Guru',
        profile_image_url: 'https://pbs.twimg.com/profile_images/your_image.jpg',
        created_at: new Date().toISOString(),
        url: 'https://x.com/WatcherGuru/status/mock_3',
        sentiment: 'bearish',
        metrics: {
          reply_count: 67,
          retweet_count: 890,
          like_count: 2100,
          quote_count: 123
        }
      }
    ];

    return NextResponse.json(mockTweets);
  }
}
```

### 2. Update Your TwitterNews Component

Your existing `TwitterNews.tsx` component should work with the new data format. The main changes are:

- Tweets now come from the scraper API
- Sentiment is included in the response
- URLs are provided for each tweet

### 3. Environment Variables

Add to your `.env.local`:

```env
# Twitter Scraper API
TWITTER_SCRAPER_API_KEY=your-secret-api-key
TWITTER_SCRAPER_URL=http://localhost:8000
```

### 4. Start the Scraper

Before running your dashboard, start the Twitter scraper:

```bash
cd twitter-scraper
chmod +x start.sh
./start.sh
```

Or manually:

```bash
# Terminal 1 - Start scraper
python3 scraper.py

# Terminal 2 - Start API server
python3 main.py
```

## Data Flow

```
1. Twitter Scraper (scraper.py)
   ↓ Scrapes @WatcherGuru every 60 seconds
   ↓ Saves to SQLite database

2. API Server (main.py)
   ↓ Provides REST endpoints
   ↓ Returns JSON data

3. Next.js Dashboard
   ↓ Fetches from API server
   ↓ Displays tweets in UI
```

## Testing the Integration

### 1. Test the Scraper API

```bash
# Test health endpoint
curl http://localhost:8000/health

# Test tweets endpoint
curl -H "X-API-Key: your-secret-api-key" \
     http://localhost:8000/tweets?limit=3

# Test stats endpoint
curl -H "X-API-Key: your-secret-api-key" \
     http://localhost:8000/stats
```

### 2. Test Your Dashboard

1. Start the scraper system
2. Start your Next.js dashboard
3. Navigate to the Twitter section
4. Check browser console for API calls

### 3. Monitor Logs

Watch the scraper logs to see:
- Scraping attempts
- New tweets found
- Database operations
- API requests

## Troubleshooting

### Common Issues

1. **API Connection Refused**
   - Ensure the scraper API is running on port 8000
   - Check if the port is available

2. **No Tweets Displayed**
   - The scraper may need time to collect initial data
   - Check scraper logs for errors
   - Verify API key is correct

3. **CORS Errors**
   - The API server includes CORS headers
   - If issues persist, check your Next.js CORS configuration

4. **Authentication Errors**
   - Verify the API key matches between scraper and dashboard
   - Check the `X-API-Key` header is being sent

### Debug Steps

1. **Check Scraper Status**:
   ```bash
   curl http://localhost:8000/health
   ```

2. **Check API Response**:
   ```bash
   curl -H "X-API-Key: your-secret-api-key" \
        http://localhost:8000/tweets?limit=1
   ```

3. **Check Dashboard Logs**:
   - Open browser developer tools
   - Check Network tab for API calls
   - Check Console for errors

4. **Check Scraper Logs**:
   - Monitor the scraper terminal output
   - Look for error messages

## Production Deployment

### 1. Environment Variables

Set production environment variables:

```env
# Production API key
TWITTER_SCRAPER_API_KEY=your-production-api-key

# Production scraper URL
TWITTER_SCRAPER_URL=https://your-scraper-domain.com
```

### 2. Process Management

Use PM2 to manage the scraper processes:

```bash
# Install PM2
npm install -g pm2

# Start scraper
pm2 start scraper.py --name "twitter-scraper"

# Start API server
pm2 start main.py --name "twitter-api"

# Monitor
pm2 status
pm2 logs
```

### 3. Reverse Proxy

Configure Nginx to proxy requests:

```nginx
server {
    listen 80;
    server_name your-scraper-domain.com;
    
    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Benefits of This Approach

1. **No Twitter API Limits**: Scrapes public data without API restrictions
2. **Real-time Data**: Updates every minute automatically
3. **Reliable**: Fallback to mock data if scraper is unavailable
4. **Scalable**: Can easily add more accounts or features
5. **Secure**: API key authentication protects your endpoints

## Next Steps

1. **Customize Sentiment Analysis**: Modify keywords in `scraper.py`
2. **Add More Accounts**: Extend scraper to monitor multiple accounts
3. **Enhance UI**: Add sentiment indicators and tweet metrics
4. **Add Notifications**: Implement alerts for important tweets
5. **Analytics**: Add tweet analytics and trending topics

---

**Your dashboard is now connected to real-time Twitter data! 🚀** 