#!/usr/bin/env python3
"""
Test script for the enhanced Twitter scraper with safety measures
"""

import time
import sqlite3
from datetime import datetime, timedelta
from scraper import TwitterScraper

def test_database_schema():
    """Test the enhanced database schema"""
    print("🔍 Testing database schema...")
    
    conn = sqlite3.connect("tweets.db")
    cursor = conn.cursor()
    
    # Check if new columns exist
    cursor.execute("PRAGMA table_info(tweets)")
    columns = [row[1] for row in cursor.fetchall()]
    
    required_columns = ['id', 'text', 'timestamp', 'url', 'sentiment', 'created_at', 'last_updated', 'scrape_count']
    
    for col in required_columns:
        if col in columns:
            print(f"✅ Column '{col}' exists")
        else:
            print(f"❌ Column '{col}' missing")
    
    # Check if index exists
    cursor.execute("PRAGMA index_list(tweets)")
    indexes = [row[1] for row in cursor.fetchall()]
    
    if 'idx_timestamp' in indexes:
        print("✅ Timestamp index exists")
    else:
        print("❌ Timestamp index missing")
    
    conn.close()

def test_tweet_validation():
    """Test tweet validation functions"""
    print("\n🔍 Testing tweet validation...")
    
    scraper = TwitterScraper()
    
    # Test valid tweet
    valid_tweet = {
        'id': 'test_123',
        'text': 'This is a valid tweet with reasonable content length',
        'timestamp': datetime.now().isoformat(),
        'url': 'https://x.com/test/status/123',
        'sentiment': 'neutral'
    }
    
    is_valid = scraper.validate_tweet_freshness(valid_tweet)
    print(f"✅ Valid tweet validation: {is_valid}")
    
    # Test stale tweet
    stale_tweet = {
        'id': 'test_456',
        'text': 'This is an old tweet',
        'timestamp': (datetime.now() - timedelta(days=2)).isoformat(),
        'url': 'https://x.com/test/status/456',
        'sentiment': 'neutral'
    }
    
    is_stale = scraper.validate_tweet_freshness(stale_tweet)
    print(f"✅ Stale tweet validation: {not is_stale}")
    
    # Test short tweet
    short_tweet = {
        'id': 'test_789',
        'text': 'Hi',
        'timestamp': datetime.now().isoformat(),
        'url': 'https://x.com/test/status/789',
        'sentiment': 'neutral'
    }
    
    is_short = scraper.validate_tweet_freshness(short_tweet)
    print(f"✅ Short tweet validation: {not is_short}")

def test_database_operations():
    """Test database operations"""
    print("\n🔍 Testing database operations...")
    
    scraper = TwitterScraper()
    
    # Test getting tweets from database
    tweets = scraper.get_latest_tweets_from_db()
    print(f"✅ Retrieved {len(tweets)} tweets from database")
    
    for i, tweet in enumerate(tweets):
        print(f"  Tweet {i+1}: {tweet['text'][:50]}...")
        print(f"    Timestamp: {tweet['timestamp']}")
        print(f"    Last Updated: {tweet['last_updated']}")

def test_single_scrape():
    """Test a single scrape operation"""
    print("\n🔍 Testing single scrape operation...")
    
    scraper = TwitterScraper()
    
    try:
        print("Starting single scrape...")
        tweets = scraper.scrape_tweets_with_selenium()
        
        if tweets:
            print(f"✅ Scraped {len(tweets)} tweets")
            for i, tweet in enumerate(tweets):
                print(f"  Tweet {i+1}: {tweet['text'][:50]}...")
                print(f"    ID: {tweet['id']}")
                print(f"    Timestamp: {tweet['timestamp']}")
                print(f"    Sentiment: {tweet['sentiment']}")
            
            # Test saving tweets
            scraper.save_tweets(tweets)
            print("✅ Tweets saved to database")
            
            # Verify database state
            db_tweets = scraper.get_latest_tweets_from_db()
            print(f"✅ Database now contains {len(db_tweets)} tweets")
            
        else:
            print("❌ No tweets scraped")
            
    except Exception as e:
        print(f"❌ Scrape failed: {e}")
    finally:
        scraper.close_browser()

def main():
    """Run all tests"""
    print("🚀 Testing Enhanced Twitter Scraper")
    print("=" * 50)
    
    test_database_schema()
    test_tweet_validation()
    test_database_operations()
    test_single_scrape()
    
    print("\n✅ All tests completed!")

if __name__ == "__main__":
    main() 