# Sentiment Analysis Pipeline

A complete sentiment analysis pipeline that scrapes tweets, analyzes sentiment using FinBERT, and serves the results via a web dashboard.

## 🏗️ Architecture

```
Twitter Scraper → SQLite Database → Sentiment Worker → FastAPI → Next.js Frontend
```

### Components

1. **Twitter Scraper** (`scraper.py`)
   - Scrapes tweets from @WatcherGuru using Selenium
   - Saves tweets to SQLite database
   - Runs every 10 minutes

2. **Sentiment Worker** (`sentiment_worker.py`)
   - Analyzes tweet sentiment using FinBERT model
   - Updates database with sentiment scores
   - Runs every 10 minutes

3. **FastAPI Server** (`main.py`)
   - REST API for serving tweet data
   - Health monitoring endpoints
   - Authentication with API key

4. **Next.js Frontend** (`app/`)
   - Web dashboard displaying tweets and sentiment
   - Real-time data updates
   - Multiple cryptocurrency price widgets

5. **Monitoring** (`monitor_pipeline.py`)
   - Health checks for all components
   - Continuous monitoring with alerts
   - Pipeline status reporting

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- Chrome browser (for Selenium)
- Required Python packages (see `requirements.txt`)

### Installation

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

3. **Start the pipeline:**
   ```bash
   ./start_pipeline.sh
   ```

4. **Start the frontend (in a separate terminal):**
   ```bash
   npm run dev
   ```

5. **Access the dashboard:**
   - Frontend: http://localhost:3000
   - API: http://localhost:8000

## 📊 Pipeline Flow

### 1. Tweet Scraping
- **Frequency**: Every 10 minutes
- **Source**: @WatcherGuru Twitter account
- **Process**: 
  - Navigate to Twitter profile
  - Extract latest tweets using Selenium
  - Save to SQLite database with empty sentiment fields

### 2. Sentiment Analysis
- **Frequency**: Every 10 minutes
- **Model**: FinBERT (ProsusAI/finbert)
- **Process**:
  - Fetch tweets without sentiment from database
  - Analyze each tweet using FinBERT
  - Update database with sentiment label and score
  - Generate sentiment summary

### 3. Data Serving
- **API**: FastAPI server on port 8000
- **Authentication**: API key required
- **Endpoints**:
  - `GET /tweets` - Latest tweets with sentiment
  - `GET /tweets/sentiment` - Sentiment summary
  - `GET /health` - Pipeline health status

### 4. Frontend Display
- **Framework**: Next.js
- **Updates**: Real-time via API polling
- **Features**: Tweet display, sentiment visualization, crypto prices

## 🔧 Management Commands

### Start Pipeline
```bash
./start_pipeline.sh
```

### Stop Pipeline
```bash
./stop_pipeline.sh
```

### Check Health
```bash
# Single health check
python3 monitor_pipeline.py --once

# Continuous monitoring
python3 monitor_pipeline.py
```

### Manual Component Control
```bash
# Start individual components
python3 main.py &              # FastAPI server
python3 sentiment_worker.py &  # Sentiment worker
python3 scraper.py &           # Twitter scraper

# Stop components
pkill -f "main.py"
pkill -f "sentiment_worker.py"
pkill -f "scraper.py"
```

## 📈 Monitoring

### Health Check Endpoints

**FastAPI Health:**
```bash
curl http://localhost:8000/health
```

**Pipeline Monitor:**
```bash
python3 monitor_pipeline.py --once
```

### Health Metrics

- **Process Status**: All components running
- **Database Health**: Tweets with sentiment data
- **API Health**: FastAPI responding correctly
- **Frontend Connectivity**: Next.js can access API
- **Data Freshness**: Recent updates within 30 minutes

### Log Files

- **Pipeline Monitor**: `pipeline_monitor.log`
- **Scraper**: Console output
- **Sentiment Worker**: Console output
- **FastAPI**: Console output

## 🗄️ Database Schema

### Tweets Table
```sql
CREATE TABLE tweets (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    url TEXT NOT NULL,
    sentiment TEXT NOT NULL,
    sentiment_score REAL DEFAULT 0.0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    last_updated TEXT DEFAULT CURRENT_TIMESTAMP,
    scrape_count INTEGER DEFAULT 1
);
```

### Sentiment Summary Table
```sql
CREATE TABLE sentiment_summary (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bullish INTEGER,
    bearish INTEGER,
    neutral INTEGER,
    timestamp TEXT
);
```

## 🔐 Authentication

### API Key
- **Default**: `your-secret-api-key`
- **Environment Variable**: `API_KEY`
- **Usage**: Include in request headers as `api_key`

### Example API Calls
```bash
# Get tweets
curl -H "api_key: your-secret-api-key" http://localhost:8000/tweets

# Get sentiment summary
curl -H "api_key: your-secret-api-key" http://localhost:8000/tweets/sentiment

# Health check
curl http://localhost:8000/health
```

## 🐛 Troubleshooting

### Common Issues

1. **Chrome/Selenium Issues**
   - Ensure Chrome browser is installed
   - Check ChromeDriver compatibility
   - Try running without headless mode

2. **Database Issues**
   - Check file permissions on `tweets.db`
   - Verify SQLite is installed
   - Check disk space

3. **API Issues**
   - Verify port 8000 is available
   - Check API key configuration
   - Review FastAPI logs

4. **Sentiment Analysis Issues**
   - Check FinBERT model download
   - Verify PyTorch installation
   - Monitor memory usage

### Debug Commands

```bash
# Check process status
ps aux | grep -E "(main|scraper|sentiment)"

# Check database
sqlite3 tweets.db "SELECT COUNT(*) FROM tweets;"

# Check API
curl http://localhost:8000/health

# Check frontend
curl http://localhost:3000/api/twitter
```

## 📝 Configuration

### Environment Variables

```bash
# API Key
export API_KEY="your-secret-api-key"

# Database path
export DB_PATH="tweets.db"

# Scraping interval (seconds)
export SCRAPE_INTERVAL=600

# Sentiment analysis interval (seconds)
export SENTIMENT_INTERVAL=600
```

### Customization

- **Twitter Account**: Modify `username` in `scraper.py`
- **Scraping Interval**: Change `time.sleep(600)` in scraper
- **Sentiment Interval**: Change `time.sleep(600)` in sentiment worker
- **API Port**: Modify port in `main.py`
- **Frontend Port**: Modify port in `next.config.js`

## 🔄 Data Flow Diagram

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Twitter   │───▶│   Scraper   │───▶│  Database   │
│   @Watcher  │    │  (Selenium) │    │  (SQLite)   │
└─────────────┘    └─────────────┘    └─────────────┘
                                              │
                                              ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Frontend   │◀───│   FastAPI   │◀───│ Sentiment   │
│  (Next.js)  │    │   Server    │    │  Worker     │
└─────────────┘    └─────────────┘    └─────────────┘
                                              │
                                              ▼
                                       ┌─────────────┐
                                       │   FinBERT   │
                                       │   Model     │
                                       └─────────────┘
```

## 📊 Performance

### Expected Performance
- **Tweet Scraping**: ~30 seconds per scrape
- **Sentiment Analysis**: ~5 seconds per tweet
- **API Response**: <100ms
- **Frontend Updates**: Real-time

### Resource Usage
- **Memory**: ~500MB (including FinBERT model)
- **CPU**: Low during idle, spikes during analysis
- **Storage**: ~10MB for database, ~500MB for model

## 🔮 Future Enhancements

- [ ] Multiple Twitter accounts
- [ ] Advanced sentiment metrics
- [ ] Historical data analysis
- [ ] Email/SMS alerts
- [ ] Webhook notifications
- [ ] Docker containerization
- [ ] Kubernetes deployment
- [ ] Redis caching
- [ ] PostgreSQL database
- [ ] Real-time WebSocket updates

## 📄 License

This project is for educational and research purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Last Updated**: July 26, 2025
**Pipeline Version**: 1.0.0 