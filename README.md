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
