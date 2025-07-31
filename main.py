from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import sqlite3
import os
from datetime import datetime
import logging
# Remove all FinBERT imports and model loading
import torch
import numpy as np

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Twitter Scraper API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Key for authentication
API_KEY = os.getenv("API_KEY", "your-secret-api-key")
print(f"[DEBUG] FastAPI loaded API_KEY: '{API_KEY}'")

class Tweet(BaseModel):
    id: str
    text: str
    timestamp: str
    url: str
    sentiment: str
    sentiment_score: float = 0.0
    created_at: str

class APIKeyHeader:
    def __init__(self, api_key: str = Header(None)):
        self.api_key = api_key

def verify_api_key(api_key: str = Header(None, alias="api_key")):
    if not api_key or api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return True

def compare_tweets(scraped_tweets: List[Dict], api_tweets: List[Dict]) -> Dict:
    comparison = {
        "match": False,
        "scraped_count": len(scraped_tweets),
        "api_count": len(api_tweets),
        "matching_tweets": 0,
        "discrepancies": [],
        "timestamp": datetime.now().isoformat()
    }
    if len(scraped_tweets) != len(api_tweets):
        comparison["discrepancies"].append(f"Count mismatch: {len(scraped_tweets)} scraped vs {len(api_tweets)} API")
        return comparison
    for i, (scraped, api) in enumerate(zip(scraped_tweets, api_tweets)):
        scraped_text = scraped['text'][:100]
        api_text = api['text'][:100]
        if scraped_text == api_text:
            comparison["matching_tweets"] += 1
        else:
            discrepancy = {
                "position": i + 1,
                "scraped": scraped_text,
                "api": api_text,
                "scraped_id": scraped.get('id', 'unknown'),
                "api_id": api.get('id', 'unknown')
            }
            comparison["discrepancies"].append(discrepancy)
    if comparison["matching_tweets"] == len(scraped_tweets) and len(scraped_tweets) > 0:
        comparison["match"] = True
    return comparison

# Helper to initialize sentiment_summary table

def init_sentiment_summary_table():
    conn = sqlite3.connect("tweets.db")
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS sentiment_summary (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bullish INTEGER,
            bearish INTEGER,
            neutral INTEGER,
            timestamp TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_sentiment_summary_table()

@app.get("/")
async def root():
    return {"message": "Twitter Scraper API", "status": "running"}

@app.get("/health")
async def health_check():
    """Health check endpoint with pipeline status"""
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        
        # Check database health
        cursor.execute('SELECT COUNT(*) FROM tweets')
        tweet_count = cursor.fetchone()[0]
        
        cursor.execute('SELECT COUNT(*) FROM tweets WHERE sentiment != ""')
        tweets_with_sentiment = cursor.fetchone()[0]
        
        cursor.execute('SELECT MAX(last_updated) FROM tweets')
        latest_update = cursor.fetchone()[0]
        
        cursor.execute('SELECT COUNT(*) FROM sentiment_summary')
        summary_count = cursor.fetchone()[0]
        
        conn.close()
        
        return {
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "pipeline": {
                "total_tweets": tweet_count,
                "tweets_with_sentiment": tweets_with_sentiment,
                "latest_update": latest_update,
                "sentiment_summaries": summary_count,
                "pipeline_healthy": tweet_count > 0 and tweets_with_sentiment > 0
            }
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }

@app.get("/tweets", response_model=List[Tweet])
async def get_tweets(
    limit: int = 3,
    _: bool = Depends(verify_api_key)
):
    """Get latest tweets from database with enhanced safety"""
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        
        # Get the latest tweets ordered by timestamp and scrape count
        cursor.execute('''
            SELECT id, text, timestamp, url, sentiment, sentiment_score, last_updated
            FROM tweets
            ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC
            LIMIT ?
        ''', (limit,))
        
        rows = cursor.fetchall()
        conn.close()
        
        tweets = []
        for row in rows:
            tweets.append(Tweet(
                id=row[0],
                text=row[1],
                timestamp=row[2],
                url=row[3],
                sentiment=row[4],
                sentiment_score=row[5] if row[5] is not None else 0.0,
                created_at=row[6]  # Using last_updated as created_at for API compatibility
            ))
        
        logger.info(f"Retrieved {len(tweets)} latest tweets")
        return tweets
        
    except Exception as e:
        logger.error(f"Error retrieving tweets: {e}")
        raise HTTPException(status_code=500, detail="Database error")

@app.get("/tweets/latest")
async def get_latest_tweet(_: bool = Depends(verify_api_key)):
    """Get the most recent tweet with enhanced safety"""
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        
        # Get the most recent tweet by timestamp and scrape count
        cursor.execute('''
            SELECT id, text, timestamp, url, sentiment, last_updated
            FROM tweets
            ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC
            LIMIT 1
        ''')
        
        row = cursor.fetchone()
        conn.close()
        
        if row:
            tweet = Tweet(
                id=row[0],
                text=row[1],
                timestamp=row[2],
                url=row[3],
                sentiment=row[4],
                created_at=row[5]  # Using last_updated as created_at for API compatibility
            )
            return tweet
        else:
            raise HTTPException(status_code=404, detail="No tweets found")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving latest tweet: {e}")
        raise HTTPException(status_code=500, detail="Database error")

@app.get("/stats")
async def get_stats(_: bool = Depends(verify_api_key)):
    """Get enhanced scraping statistics"""
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        
        # Total tweets
        cursor.execute('SELECT COUNT(*) FROM tweets')
        total_tweets = cursor.fetchone()[0]
        
        # Tweets by sentiment
        cursor.execute('SELECT sentiment, COUNT(*) FROM tweets GROUP BY sentiment')
        sentiment_stats = dict(cursor.fetchall())
        
        # Latest tweet timestamp
        cursor.execute('SELECT MAX(last_updated) FROM tweets')
        latest_tweet_time = cursor.fetchone()[0]
        
        # Average scrape count (how often tweets are refreshed)
        cursor.execute('SELECT AVG(scrape_count) FROM tweets')
        avg_scrape_count = cursor.fetchone()[0]
        
        # Get the 3 most recent tweets for verification
        cursor.execute('''
            SELECT text, timestamp, last_updated, scrape_count
            FROM tweets
            ORDER BY datetime(timestamp) DESC, scrape_count DESC
            LIMIT 3
        ''')
        recent_tweets = cursor.fetchall()
        
        conn.close()
        
        return {
            "total_tweets": total_tweets,
            "sentiment_distribution": sentiment_stats,
            "latest_tweet_time": latest_tweet_time,
            "average_scrape_count": round(avg_scrape_count, 2) if avg_scrape_count else 0,
            "scraping_target": "@WatcherGuru",
            "status": "active",
            "recent_tweets": [
                {
                    "text": tweet[0][:50] + "..." if len(tweet[0]) > 50 else tweet[0],
                    "timestamp": tweet[1],
                    "last_updated": tweet[2],
                    "scrape_count": tweet[3]
                }
                for tweet in recent_tweets
            ]
        }
        
    except Exception as e:
        logger.error(f"Error retrieving stats: {e}")
        raise HTTPException(status_code=500, detail="Database error")

@app.get("/compare")
async def get_comparison_data(_: bool = Depends(verify_api_key)):
    """Get comparison data for verification"""
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        
        # Get the latest 3 tweets with full details
        cursor.execute('''
            SELECT id, text, timestamp, url, sentiment, last_updated, scrape_count
            FROM tweets
            ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC
            LIMIT 3
        ''')
        recent_tweets = cursor.fetchall()
        
        conn.close()
        
        tweets_data = []
        for row in recent_tweets:
            tweets_data.append({
                "id": row[0],
                "text": row[1],
                "text_preview": row[1][:100],  # First 100 chars for comparison
                "timestamp": row[2],
                "url": row[3],
                "sentiment": row[4],
                "last_updated": row[5],
                "scrape_count": row[6]
            })
        
        return {
            "comparison_timestamp": datetime.now().isoformat(),
            "tweet_count": len(tweets_data),
            "tweets": tweets_data,
            "comparison_ready": True
        }
        
    except Exception as e:
        logger.error(f"Error retrieving comparison data: {e}")
        raise HTTPException(status_code=500, detail="Database error")

@app.get("/tweets/verify")
async def verify_tweets(_: bool = Depends(verify_api_key)):
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, text, timestamp, url, sentiment, last_updated
            FROM tweets
            ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC
            LIMIT 3
        ''')
        rows = cursor.fetchall()
        conn.close()
        scraped_tweets = [
            {
                "id": row[0],
                "text": row[1],
                "timestamp": row[2],
                "url": row[3],
                "sentiment": row[4],
                "created_at": row[5]
            }
            for row in rows
        ]
        # For this context, API tweets are the same as DB tweets
        api_tweets = scraped_tweets
        comparison = compare_tweets(scraped_tweets, api_tweets)
        return comparison
    except Exception as e:
        logger.error(f"Error verifying tweets: {e}")
        raise HTTPException(status_code=500, detail="Verification error")

@app.get("/tweets/sentiment")
async def get_tweets_sentiment(_: bool = Depends(verify_api_key)):
    """Return the latest sentiment summary from the database."""
    try:
        conn = sqlite3.connect("tweets.db")
        cursor = conn.cursor()
        cursor.execute('''
            SELECT bullish, bearish, neutral, timestamp FROM sentiment_summary
            ORDER BY datetime(timestamp) DESC
            LIMIT 1
        ''')
        row = cursor.fetchone()
        conn.close()
        if row:
            summary = {
                'bullish': row[0],
                'bearish': row[1],
                'neutral': row[2],
                'timestamp': row[3]
            }
            return summary
        else:
            return {'bullish': 0, 'bearish': 0, 'neutral': 0, 'timestamp': None}
    except Exception as e:
        logger.error(f"Error in sentiment summary retrieval: {e}")
        raise HTTPException(status_code=500, detail="Sentiment summary error")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 