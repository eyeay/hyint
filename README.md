<<<<<<< HEAD
# 🚀 Hyper Intel - Crypto Dashboard

A real-time cryptocurrency dashboard with sentiment analysis, market data, and mobile-responsive design.

## ✨ Features

### 📊 **Real-time Data**
- **Bitcoin Price**: Live BTC/USDC price from Hyperliquid API
- **Hyperliquid Price**: Real-time HYPE token pricing
- **Market Overview**: Global crypto market statistics
- **Fear & Greed Index**: Market sentiment indicator
- **Bitcoin Dominance**: BTC market share tracking

### 📈 **Advanced Charts**
- **TradingView Integration**: Professional charting for both Bitcoin and Hyperliquid
- **Technical Indicators**: RSI, SMA, and other technical analysis tools
- **Historical Data**: OHLC charts with multiple timeframes

### 🧠 **Sentiment Analysis**
- **Twitter Integration**: Real-time tweet scraping from @WatcherGuru
- **AI Sentiment Analysis**: FinBERT model for crypto sentiment scoring
- **Sentiment Dashboard**: Bullish/Bearish/Neutral breakdown
- **Live Updates**: Automatic sentiment calculation every 10 minutes

### 📱 **Mobile Experience**
- **Mobile Detection**: Automatic mobile device detection
- **Responsive Design**: Optimized for all screen sizes
- **Mobile Message**: Professional overlay for mobile users

### 🎨 **Modern UI**
- **Dark Theme**: Sleek dark mode interface
- **Grid Lights**: Animated background effects
- **Real-time Updates**: Live data refresh
- **Smooth Animations**: Professional user experience

## 🛠️ Tech Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **TradingView**: Professional charting library

### Backend
- **Python FastAPI**: High-performance API server
- **SQLite**: Lightweight database
- **Selenium**: Web scraping for Twitter data
- **FinBERT**: AI sentiment analysis model

### APIs
- **Hyperliquid**: Real-time crypto pricing
- **CoinGecko**: Market data and 24h changes
- **TradingView**: Chart data and technical indicators

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.9+
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/crypto-dashboard.git
cd crypto-dashboard
```

2. **Install dependencies**
```bash
# Frontend dependencies
npm install

# Python dependencies
pip install -r requirements.txt
```

3. **Environment Setup**
```bash
# Create environment file
cp .env.example .env.local
# Edit .env.local with your API keys
```

4. **Start the development server**
```bash
# Start Next.js frontend
npm run dev

# Start Python backend (in separate terminal)
python main.py
```

## 📁 Project Structure

```
crypto-dashboard/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── components/        # React components
│   ├── utils/            # Utility functions
│   └── types/            # TypeScript definitions
├── public/               # Static assets
├── main.py              # FastAPI server
├── scraper.py           # Twitter scraper
├── sentiment_worker.py  # Sentiment analysis
└── requirements.txt     # Python dependencies
```

## 🔧 Configuration

### Environment Variables
```bash
# Twitter Scraper
TWITTER_SCRAPER_API_URL=http://localhost:8000
TWITTER_SCRAPER_API_KEY=your-secret-api-key

# Optional: Custom API keys
COINGECKO_API_KEY=your-coingecko-key
```

### API Endpoints
- `GET /api/bitcoin-price` - Bitcoin price data
- `GET /api/hyperliquid-price` - Hyperliquid price data
- `GET /api/twitter` - Latest tweets with sentiment
- `GET /api/global` - Global market statistics

## 🐳 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 📊 Pipeline Management

### Start Pipeline
```bash
./start_pipeline.sh
```

### Stop Pipeline
```bash
./stop_pipeline.sh
```

### Monitor Health
```bash
python monitor_pipeline.py --once
```

## 🔍 Monitoring

The dashboard includes comprehensive monitoring:
- **Process Health**: Automatic process monitoring
- **API Status**: Real-time API health checks
- **Database Monitoring**: Tweet and sentiment tracking
- **Frontend Connectivity**: End-to-end testing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **TradingView** for professional charting
- **Hyperliquid** for real-time crypto data
- **CoinGecko** for market statistics
- **FinBERT** for sentiment analysis

## 📞 Support

For support, email support@hyperintel.com or create an issue in this repository.

---

**Built with ❤️ by TRIFECTA**
=======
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
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
