# Twitter Scraper for @WatcherGuru

A Python-based Twitter scraper that monitors @WatcherGuru's public profile and provides real-time tweet data via a REST API.

## Features

- **Public Profile Scraping**: Scrapes tweets from @WatcherGuru's public profile page
- **Real-time Updates**: Checks for new tweets every minute
- **Sentiment Analysis**: Automatically analyzes tweet sentiment (bullish/bearish/neutral)
- **REST API**: Provides clean API endpoints for accessing scraped data
- **SQLite Database**: Stores all tweets locally for persistence
- **API Key Authentication**: Secure access to the API endpoints

## How It Works

The scraper uses HTTP requests to fetch the public profile page of @WatcherGuru and extracts tweet data from the HTML content. It doesn't require any Twitter authentication or login credentials.

### Scraping Process

1. **HTTP Request**: Makes a request to `https://x.com/WatcherGuru`
2. **HTML Parsing**: Uses BeautifulSoup to parse the page content
3. **Data Extraction**: Extracts tweet text, IDs, timestamps, and URLs
4. **Sentiment Analysis**: Analyzes tweet content for bullish/bearish keywords
5. **Database Storage**: Saves new tweets to SQLite database
6. **API Access**: Provides REST endpoints to access the data

## Installation

### Prerequisites

- Python 3.7+
- pip3

### Setup

1. **Clone or download the project files**

2. **Install dependencies**:
   ```bash
   pip3 install -r requirements.txt
   ```

3. **Set environment variables** (optional):
   ```bash
   export API_KEY="your-custom-api-key"
   ```

## Usage

### Quick Start

Run the complete system with one command:

```bash
chmod +x start.sh
./start.sh
```

This will:
- Install dependencies
- Start the scraper (runs every 60 seconds)
- Start the API server (runs on port 8000)

### Manual Start

**Start the scraper**:
```bash
python3 scraper.py
```

**Start the API server** (in a separate terminal):
```bash
python3 main.py
```

## API Endpoints

All endpoints require API key authentication via the `X-API-Key` header.

### Base URL
```
http://localhost:8000
```

### Endpoints

- `GET /` - API status
- `GET /health` - Health check
- `GET /tweets?limit=10` - Get latest tweets (default: 10)
- `GET /tweets/latest` - Get most recent tweet
- `GET /stats` - Get scraping statistics

### Example Usage

```bash
# Get latest 5 tweets
curl -H "X-API-Key: your-secret-api-key" \
     http://localhost:8000/tweets?limit=5

# Get scraping statistics
curl -H "X-API-Key: your-secret-api-key" \
     http://localhost:8000/stats
```

### Response Format

```json
{
  "id": "tweet_id",
  "text": "Tweet content here...",
  "timestamp": "2024-01-01T12:00:00",
  "url": "https://x.com/WatcherGuru/status/tweet_id",
  "sentiment": "bullish",
  "created_at": "2024-01-01T12:00:00"
}
```

## Configuration

### Scraping Interval

Modify the scraping interval in `scraper.py`:

```python
scraper.run_scraper(interval=60)  # 60 seconds
```

### API Key

Set a custom API key via environment variable:

```bash
export API_KEY="your-custom-key"
```

Or modify the default in `main.py`:

```python
API_KEY = os.getenv("API_KEY", "your-custom-key")
```

## Database

The scraper uses SQLite to store tweets locally. The database file (`tweets.db`) contains:

- Tweet ID (primary key)
- Tweet text
- Timestamp
- URL
- Sentiment analysis
- Created timestamp

## Sentiment Analysis

The scraper performs simple keyword-based sentiment analysis:

- **Bullish**: bullish, moon, pump, rally, surge, breakout, uptrend, buy, long, green, positive
- **Bearish**: bearish, dump, crash, drop, sell, short, red, negative, bear, decline
- **Neutral**: Default when no clear sentiment is detected

## Integration with Dashboard

To integrate with your crypto dashboard, update the Twitter API route to fetch from this scraper:

```typescript
// In your Next.js API route
const response = await fetch('http://localhost:8000/tweets?limit=3', {
  headers: {
    'X-API-Key': 'your-secret-api-key'
  }
});
const tweets = await response.json();
```

## Troubleshooting

### Common Issues

1. **No tweets found**: The scraper may need time to collect initial data
2. **API connection refused**: Ensure the API server is running on port 8000
3. **Permission denied**: Make sure the start script is executable (`chmod +x start.sh`)

### Logs

The scraper provides detailed logging:
- Scraping attempts and results
- Database operations
- Error messages

Check the terminal output for debugging information.

## Security Notes

- The API key provides basic authentication
- In production, use HTTPS and implement proper security measures
- The scraper only accesses public profile data
- No Twitter credentials are required or stored

## Limitations

- Depends on Twitter's HTML structure (may break if Twitter changes their layout)
- Rate limiting may apply to frequent requests
- Only scrapes the most recent tweets visible on the profile page

## License

This project is for educational purposes. Please respect Twitter's terms of service and rate limits.
