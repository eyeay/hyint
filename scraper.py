import time
import sqlite3
import requests
from bs4 import BeautifulSoup
import json
from datetime import datetime, timedelta
import logging
from typing import List, Dict, Optional
import re
import random
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.wait import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class TwitterScraper:
    def __init__(self, db_path: str = "tweets.db"):
        self.db_path = db_path
        self.username = "WatcherGuru"
        self.driver = None
        self.last_scrape_time = None
        self.consecutive_failures = 0
        self.max_failures = 3
        self.api_url = "http://localhost:8000"  # FastAPI server URL
        self.api_key = "your-secret-api-key"  # API key for authentication
        self.init_database()
        self.init_browser()
    
    def init_database(self):
        """Initialize SQLite database with enhanced schema"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS tweets (
                id TEXT PRIMARY KEY,
                text TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                url TEXT NOT NULL,
                sentiment TEXT NOT NULL,
                sentiment_score REAL DEFAULT 0.0,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                last_updated TEXT DEFAULT CURRENT_TIMESTAMP,
                scrape_count INTEGER DEFAULT 1
            )
        ''')
        
        # Add index for better performance
        cursor.execute('''
            CREATE INDEX IF NOT EXISTS idx_timestamp ON tweets(timestamp)
        ''')
        
        conn.commit()
        conn.close()
        logger.info("Database initialized successfully")
    
    def init_browser(self):
        """Initialize Chrome browser with Selenium"""
        try:
            chrome_options = Options()
            # Uncomment the line below if you want to run headless (no browser window)
            # chrome_options.add_argument("--headless")
            chrome_options.add_argument("--no-sandbox")
            chrome_options.add_argument("--disable-dev-shm-usage")
            chrome_options.add_argument("--disable-blink-features=AutomationControlled")
            chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
            chrome_options.add_experimental_option('useAutomationExtension', False)
            
            # Set user agent to look more like a real browser
            chrome_options.add_argument("--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
            
            self.driver = webdriver.Chrome(options=chrome_options)
            self.driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
            
            logger.info("Browser initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize browser: {e}")
            logger.info("Please make sure Chrome and ChromeDriver are installed")
            raise
    
    def get_tweets_from_api(self) -> List[Dict]:
        """Get tweets from the FastAPI server"""
        try:
            headers = {"api_key": self.api_key}
            response = requests.get(f"{self.api_url}/tweets", headers=headers, timeout=10)
            
            if response.status_code == 200:
                tweets = response.json()
                logger.info(f"Retrieved {len(tweets)} tweets from API")
                return tweets
            else:
                logger.warning(f"API request failed with status {response.status_code}")
                return []
                
        except Exception as e:
            logger.error(f"Error fetching tweets from API: {e}")
            return []
    
    def compare_tweets(self, scraped_tweets: List[Dict], api_tweets: List[Dict]) -> Dict:
        """Compare scraped tweets with API tweets"""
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
        
        # Compare each tweet
        for i, (scraped, api) in enumerate(zip(scraped_tweets, api_tweets)):
            scraped_text = scraped['text'][:100]  # Compare first 100 chars
            api_text = api['text'][:100]
            
            if scraped_text == api_text:
                comparison["matching_tweets"] += 1
                logger.info(f"Tweet {i+1} matches: {scraped_text[:50]}...")
            else:
                discrepancy = {
                    "position": i + 1,
                    "scraped": scraped_text,
                    "api": api_text,
                    "scraped_id": scraped.get('id', 'unknown'),
                    "api_id": api.get('id', 'unknown')
                }
                comparison["discrepancies"].append(discrepancy)
                logger.warning(f"Tweet {i+1} mismatch: Scraped='{scraped_text[:50]}...' vs API='{api_text[:50]}...'")
        
        # Check if all tweets match
        if comparison["matching_tweets"] == len(scraped_tweets) and len(scraped_tweets) > 0:
            comparison["match"] = True
            logger.info("✅ ALL TWEETS MATCH - Scraper and API are in sync!")
        else:
            logger.error(f"❌ TWEET MISMATCH - Only {comparison['matching_tweets']}/{len(scraped_tweets)} tweets match")
        
        return comparison
    
    def log_comparison_summary(self, comparison: Dict):
        """Log a detailed comparison summary"""
        logger.info("=" * 60)
        logger.info("TWEET COMPARISON SUMMARY")
        logger.info("=" * 60)
        logger.info(f"Timestamp: {comparison['timestamp']}")
        logger.info(f"Scraped tweets: {comparison['scraped_count']}")
        logger.info(f"API tweets: {comparison['api_count']}")
        logger.info(f"Matching tweets: {comparison['matching_tweets']}")
        logger.info(f"Status: {'✅ SYNCED' if comparison['match'] else '❌ OUT OF SYNC'}")
        
        if comparison['discrepancies']:
            logger.info("Discrepancies found:")
            for disc in comparison['discrepancies']:
                if isinstance(disc, dict):
                    logger.info(f"  Tweet {disc['position']}:")
                    logger.info(f"    Scraped: {disc['scraped'][:50]}...")
                    logger.info(f"    API:     {disc['api'][:50]}...")
                else:
                    logger.info(f"  {disc}")
        
        logger.info("=" * 60)
    
    def validate_tweet_freshness(self, tweet: Dict) -> bool:
        """Validate that a tweet is recent and not stale"""
        try:
            if isinstance(tweet['timestamp'], str):
                if 'T' in tweet['timestamp']:
                    # ISO format
                    try:
                        tweet_time = datetime.fromisoformat(tweet['timestamp'].replace('Z', '+00:00'))
                    except Exception as e:
                        logger.warning(f"Error parsing ISO timestamp: {e}. Treating tweet as fresh.")
                        return True
                else:
                    # Fallback: treat as fresh
                    return True
            else:
                tweet_time = tweet['timestamp']
            now = datetime.now(tweet_time.tzinfo) if tweet_time.tzinfo else datetime.now()
            # If tweet is within 24 hours, it's fresh
            return (now - tweet_time).total_seconds() < 60 * 60 * 24
        except Exception as e:
            logger.warning(f"Error validating tweet freshness: {e}. Treating tweet as fresh.")
            return True
    
    def is_duplicate_tweet(self, tweet: Dict) -> bool:
        """Check if tweet is already in database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            cursor.execute('SELECT id FROM tweets WHERE id = ? OR text = ?', 
                         (tweet['id'], tweet['text'][:100]))  # Check first 100 chars
            result = cursor.fetchone()
            return result is not None
        except Exception as e:
            logger.warning(f"Error checking duplicate: {e}")
            return False
        finally:
            conn.close()
    
    def get_latest_tweets_from_db(self) -> List[Dict]:
        """Get the latest 3 tweets from database"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                SELECT id, text, timestamp, url, sentiment, last_updated
                FROM tweets 
                ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC 
                LIMIT 3
            ''')
            
            rows = cursor.fetchall()
            tweets = []
            for row in rows:
                tweets.append({
                    'id': row[0],
                    'text': row[1],
                    'timestamp': row[2],
                    'url': row[3],
                    'sentiment': row[4],
                    'last_updated': row[5]
                })
            
            return tweets
            
        except Exception as e:
            logger.error(f"Error getting tweets from database: {e}")
            return []
        finally:
            conn.close()

    def scrape_tweets_with_selenium(self) -> List[Dict]:
        """Scrape tweets using Selenium browser automation with enhanced safety"""
        tweets = []
        try:
            # Navigate to @WatcherGuru's profile
            profile_url = f"https://x.com/{self.username}"
            logger.info(f"Navigating to {profile_url}")
            
            if not self.driver:
                logger.error("Browser driver not initialized")
                return []
            
            self.driver.get(profile_url)
            
            # Wait for the page to load
            WebDriverWait(self.driver, 15).until(
                EC.presence_of_element_located((By.TAG_NAME, "body"))
            )
            
            # Wait a bit more for tweets to load
            time.sleep(8)
            
            # Try to find tweet containers
            tweets = []
            
            # Method 1: Look for tweet articles and filter out pinned tweets
            try:
                tweet_articles = self.driver.find_elements(By.CSS_SELECTOR, 'article[data-testid="tweet"]')
                logger.info(f"Found {len(tweet_articles)} tweet articles")
                
                latest_valid_tweets = []
                for i, article in enumerate(tweet_articles):
                    if len(latest_valid_tweets) >= 4:
                        break
                    try:
                        # Check for pinned tweet
                        pinned_elem = article.find_elements(By.XPATH, ".//*[contains(text(), 'pinned') or contains(text(), 'Pinned')]")
                        if pinned_elem:
                            logger.info("Found pinned indicator: pinned")
                            logger.info("Skipping pinned tweet")
                            continue
                        tweet_text_elem = article.find_element(By.XPATH, ".//div[@data-testid='tweetText']")
                        tweet_text = tweet_text_elem.text.strip()
                        if tweet_text and len(tweet_text) > 10:
                            # No filtering for promo/news, just save
                            tweet = {
                                'text': tweet_text,
                                'timestamp': datetime.now().isoformat(),
                                'id': article.get_attribute('data-tweet-id') or f'selenium_{i}_{int(time.time())}',
                                'url': self.driver.current_url,
                            }
                            tweet['sentiment'] = ''
                            tweet['sentiment_score'] = 0.0
                            latest_valid_tweets.append(tweet)
                            logger.info(f"Appended tweet to latest_valid_tweets: {tweet['text'][:60]}...")
                        else:
                            logger.warning(f"Skipping tweet {i+1} due to short text or no text.")
                    except Exception as e:
                        logger.warning(f"Error extracting tweet {i}: {e}")
                tweets = latest_valid_tweets
                logger.info(f"Total latest tweets extracted: {len(tweets)}")
                return tweets
            
            except Exception as e:
                logger.warning(f"Method 1 failed: {e}")
            
            # If fewer than 3 tweets found, try Method 2 to fill up
            if len(tweets) < 3:
                try:
                    text_elements = self.driver.find_elements(By.CSS_SELECTOR, 'div[lang]')
                    logger.info(f"[Fallback] Found {len(text_elements)} text elements")
                    filtered_elements = []
                    for elem in text_elements:
                        try:
                            parent_article = elem.find_element(By.XPATH, "./ancestor::article[data-testid='tweet']")
                            if not self._is_pinned_tweet(parent_article):
                                filtered_elements.append(elem)
                        except:
                            filtered_elements.append(elem)
                    logger.info(f"[Fallback] Found {len(filtered_elements)} non-pinned text elements")
                    for i, elem in enumerate(filtered_elements):
                        if len(tweets) >= 3:
                            break
                        try:
                            tweet_text = elem.text.strip()
                            if tweet_text and len(tweet_text) > 20 and not tweet_text.startswith('@'):
                                if tweet_text.strip().lower() == "we're on telegram, follow us for 24/7 news alerts.".lower():
                                    logger.info("Skipping exact Telegram promo tweet (alt method).")
                                    continue
                                if (
                                    'telegram' in tweet_text.lower() or
                                    'follow us' in tweet_text.lower() or
                                    'news alerts' in tweet_text.lower() or
                                    '24/7' in tweet_text.lower()
                                ):
                                    logger.info("Skipping Telegram or promo tweet (alt method).")
                                    continue
                                tweet_id = f"selenium_alt_{i}_{int(time.time())}"
                                tweet_data = {
                                    'id': tweet_id,
                                    'text': tweet_text,
                                    'timestamp': datetime.now().isoformat(),
                                    'url': f"https://x.com/{self.username}/status/{tweet_id}",
                                    'sentiment': self._analyze_sentiment(tweet_text)
                                }
                                tweet_data['sentiment'] = ''
                                tweet_data['sentiment_score'] = 0.0
                                # Validate tweet freshness
                                if self.validate_tweet_freshness(tweet_data):
                                    # Check for duplicates by text
                                    if not any(t['text'][:100] == tweet_text[:100] for t in tweets):
                                        tweets.append(tweet_data)
                                        logger.info(f"[Fallback] Added tweet: {tweet_text[:50]}...")
                                else:
                                    logger.warning(f"[Fallback] Skipping stale tweet: {tweet_text[:50]}...")
                        except Exception as e:
                            logger.warning(f"[Fallback] Error extracting alternative tweet {i+1}: {e}")
                            continue
                except Exception as e:
                    logger.warning(f"[Fallback] Method 2 failed: {e}")
            
            # Filter out duplicates and take only the latest 3
            unique_tweets = []
            seen_texts = set()
            
            for tweet in tweets:
                text_hash = tweet['text'][:100]  # Use first 100 chars as hash
                if text_hash not in seen_texts and not self.is_duplicate_tweet(tweet):
                    unique_tweets.append(tweet)
                    seen_texts.add(text_hash)
            
            # Remove sort by timestamp and just use the order as scraped
            final_tweets = unique_tweets[:3]
            
            # After extraction loop and appending to latest_valid_tweets
            tweets = latest_valid_tweets
            logger.info(f"Total latest tweets extracted: {len(tweets)}")
            return final_tweets
            
        except Exception as e:
            logger.error(f"Selenium scraping failed: {e}")
            self.consecutive_failures += 1
            return []
    
    def _is_pinned_tweet(self, article_element) -> bool:
        """Check if a tweet article is pinned or should be filtered out"""
        try:
            article_text = article_element.text.lower()
            
            # Method 1: Check for pinned tweet indicators
            pinned_indicators = [
                "pinned",
                "📌",
                "pin",
                "highlighted"
            ]
            
            for indicator in pinned_indicators:
                if indicator in article_text:
                    logger.info(f"Found pinned indicator: {indicator}")
                    return True
            
            # Method 2: Check for promotional/self-promotion content
            promotional_indicators = [
                "follow us",
                "telegram",
                "join us",
                "subscribe",
                "newsletter",
                "discord",
                "whatsapp",
                "instagram",
                "youtube",
                "tiktok",
                "check out our",
                "visit our",
                "download our",
                "get our",
                "sign up",
                "register",
                "news alerts",
                "24/7 news"
            ]
            
            for indicator in promotional_indicators:
                if indicator in article_text:
                    logger.info(f"Found promotional content: {indicator}")
                    return True
            
            # Method 3: Check for pinned icon or badge
            try:
                pinned_icon = article_element.find_element(By.CSS_SELECTOR, '[data-testid="icon-pin"]')
                if pinned_icon:
                    logger.info("Found pinned icon")
                    return True
            except NoSuchElementException:
                pass
            
            # Method 4: Check for pinned badge in the tweet header
            try:
                pinned_badge = article_element.find_element(By.CSS_SELECTOR, '[data-testid="socialContext"]')
                if pinned_badge and "pinned" in pinned_badge.text.lower():
                    logger.info("Found pinned badge")
                    return True
            except NoSuchElementException:
                pass
            
            # Method 5: Check if this is the first tweet and has special styling
            try:
                if not self.driver:
                    return False
                    
                # Look for the first tweet in the timeline
                first_tweet = self.driver.find_element(By.CSS_SELECTOR, 'article[data-testid="tweet"]:first-of-type')
                if article_element == first_tweet:
                    # Check if it has pinned styling or context
                    try:
                        parent_context = article_element.find_element(By.XPATH, "./ancestor::div[contains(@class, 'pinned') or contains(@class, 'highlight')]")
                        if parent_context:
                            logger.info("Found pinned styling")
                            return True
                    except NoSuchElementException:
                        pass
            except NoSuchElementException:
                pass
            
            return False
            
        except Exception as e:
            logger.warning(f"Error checking if tweet is pinned: {e}")
            return False
    
    def _extract_tweet_timestamp(self, article_element) -> Optional[str]:
        """Extract timestamp from tweet article"""
        try:
            # Look for time element
            time_elem = article_element.find_element(By.TAG_NAME, "time")
            if time_elem:
                datetime_attr = time_elem.get_attribute("datetime")
                if datetime_attr:
                    return datetime_attr
            
            # Look for timestamp in text
            timestamp_patterns = [
                r'(\d{1,2}h|\d{1,2}m|\d{1,2}s)',
                r'(\d{1,2}:\d{2})',
                r'(\d{1,2}/\d{1,2}/\d{4})'
            ]
            
            article_text = article_element.text
            for pattern in timestamp_patterns:
                match = re.search(pattern, article_text)
                if match:
                    # Convert relative time to ISO format
                    relative_time = match.group(1)
                    if 'h' in relative_time:
                        hours = int(relative_time.replace('h', ''))
                        timestamp = datetime.now() - timedelta(hours=hours)
                        return timestamp.isoformat()
                    elif 'm' in relative_time:
                        minutes = int(relative_time.replace('m', ''))
                        timestamp = datetime.now() - timedelta(minutes=minutes)
                        return timestamp.isoformat()
                    elif 's' in relative_time:
                        seconds = int(relative_time.replace('s', ''))
                        timestamp = datetime.now() - timedelta(seconds=seconds)
                        return timestamp.isoformat()
            
            return None
            
        except Exception as e:
            logger.warning(f"Error extracting tweet timestamp: {e}")
            return None
    
    def _extract_tweet_id_from_element(self, element) -> Optional[str]:
        """Extract tweet ID from a Selenium element"""
        try:
            # Try to find a link that contains the tweet ID
            links = element.find_elements(By.TAG_NAME, "a")
            for link in links:
                href = link.get_attribute("href")
                if href and "/status/" in href:
                    match = re.search(r'/status/(\d+)', href)
                    if match:
                        return match.group(1)
            
            # Try to get ID from data attributes
            tweet_id = element.get_attribute("data-tweet-id")
            if tweet_id:
                return tweet_id
            
            return None
            
        except Exception as e:
            logger.warning(f"Error extracting tweet ID: {e}")
            return None
    
    def _analyze_sentiment(self, text: str) -> str:
        """Analyze sentiment of tweet text"""
        text_lower = text.lower()
        
        # Bullish indicators
        bullish_words = ['bullish', 'moon', '🚀', 'pump', 'surge', 'rally', 'breakout', 'ath', 'all time high', 'buy', 'long', 'hodl', 'diamond hands', 'green', 'positive', 'uptrend']
        # Bearish indicators  
        bearish_words = ['bearish', 'dump', 'crash', 'sell', 'short', 'bear market', 'correction', 'dip', 'fud', 'panic', '📉', 'red', 'negative', 'downtrend']
        
        bullish_count = sum(1 for word in bullish_words if word in text_lower)
        bearish_count = sum(1 for word in bearish_words if word in text_lower)
        
        if bullish_count > bearish_count:
            return 'bullish'
        elif bearish_count > bullish_count:
            return 'bearish'
        else:
            return 'neutral'
    
    def save_tweets(self, tweets: List[Dict]):
        """Save tweets to database, always clearing old tweets first and ensuring valid timestamps"""
        if not tweets:
            return
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()

        # Use UPSERT instead of DELETE + INSERT to avoid race conditions
        # This ensures tweets are always available during updates
        
        saved_count = 0
        for tweet in tweets:
            try:
                # Ensure required fields for DB
                if 'sentiment' not in tweet:
                    tweet['sentiment'] = ''
                if 'sentiment_score' not in tweet:
                    tweet['sentiment_score'] = 0.0
                # Ensure timestamp is valid
                if 'timestamp' not in tweet or not tweet['timestamp']:
                    tweet['timestamp'] = datetime.now().isoformat()
                # If timestamp is not ISO, fallback to now
                try:
                    _ = datetime.fromisoformat(tweet['timestamp'].replace('Z', '+00:00'))
                except Exception:
                    tweet['timestamp'] = datetime.now().isoformat()
                
                # Use UPSERT to avoid race conditions
                cursor.execute('''
                INSERT OR REPLACE INTO tweets (id, text, timestamp, url, sentiment, sentiment_score, last_updated, scrape_count)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    tweet['id'],
                    tweet['text'],
                    tweet['timestamp'],
                    tweet['url'],
                    tweet['sentiment'],
                    tweet['sentiment_score'],
                    datetime.now().isoformat(),
                    tweet.get('scrape_count', 1)
                ))
                saved_count += 1
            except Exception as e:
                logger.error(f"Error saving tweet {tweet.get('id', '?')}: {e}")
        conn.commit()
        conn.close()
        logger.info(f"Saved {saved_count} tweets to database. Total tweets in DB: {saved_count}")
    
    def run_scraper(self):
        """Run the scraper continuously with enhanced monitoring"""
        logger.info(f"Starting Twitter scraper for @{self.username} (interval: 10 minutes)")
        
        try:
            while True:
                try:
                    logger.info(f"Scraping tweets from @{self.username}...")
                    self.last_scrape_time = datetime.now()
                    
                    # Step 1: Scrape new tweets
                    scraped_tweets = self.scrape_tweets_with_selenium()
                    
                    # Step 2: Get current tweets from API
                    api_tweets = self.get_tweets_from_api()
                    
                    # Step 3: Compare scraped vs API tweets
                    comparison = self.compare_tweets(scraped_tweets, api_tweets)
                    self.log_comparison_summary(comparison)
                    
                    # Step 4: Save scraped tweets if they're valid
                    if scraped_tweets:
                        self.save_tweets(scraped_tweets)
                        logger.info(f"Found and saved {len(scraped_tweets)} tweets")
                        
                        # Step 5: Verify database state after saving
                        db_tweets = self.get_latest_tweets_from_db()
                        logger.info(f"Current database has {len(db_tweets)} tweets")
                        for i, tweet in enumerate(db_tweets):
                            logger.info(f"DB Tweet {i+1}: {tweet['text'][:50]}... (updated: {tweet['last_updated']})")
                        
                        # Step 6: Final comparison after saving
                        final_api_tweets = self.get_tweets_from_api()
                        final_comparison = self.compare_tweets(db_tweets, final_api_tweets)
                        logger.info("FINAL COMPARISON AFTER SAVING:")
                        self.log_comparison_summary(final_comparison)
                        
                    else:
                        logger.warning("No tweets found in this scrape")
                        self.consecutive_failures += 1
                        
                        # If too many consecutive failures, try to restart browser
                        if self.consecutive_failures >= self.max_failures:
                            logger.error(f"Too many consecutive failures ({self.consecutive_failures}). Restarting browser...")
                            self.close_browser()
                            time.sleep(10)
                            self.init_browser()
                            self.consecutive_failures = 0
                
                except Exception as e:
                    logger.error(f"Error during scraping: {e}")
                    self.consecutive_failures += 1
                    
                    # If too many consecutive failures, try to restart browser
                    if self.consecutive_failures >= self.max_failures:
                        logger.error(f"Too many consecutive failures ({self.consecutive_failures}). Restarting browser...")
                        self.close_browser()
                        time.sleep(10)
                        self.init_browser()
                        self.consecutive_failures = 0
                
                logger.info("Waiting 10 minutes until next scrape...")
                time.sleep(600)  # 10 minutes
        
        except KeyboardInterrupt:
            logger.info("Scraper stopped by user")
        finally:
            if self.driver:
                self.driver.quit()
                logger.info("Browser closed")
    
    def close_browser(self):
        """Close the browser"""
        if self.driver:
            self.driver.quit()
            logger.info("Browser closed")

if __name__ == "__main__":
    scraper = TwitterScraper()
    
    try:
        # Immediately fetch and save the latest 3 tweets on startup
        logger.info("Fetching latest 3 tweets on startup...")
        tweets = scraper.scrape_tweets_with_selenium()
        
        if tweets:
            scraper.save_tweets(tweets)
            logger.info(f"Saved {len(tweets)} tweets to database on startup.")
            
            # Log what we have in the database
            db_tweets = scraper.get_latest_tweets_from_db()
            logger.info(f"Database now contains {len(db_tweets)} tweets:")
            for i, tweet in enumerate(db_tweets):
                logger.info(f"  {i+1}. {tweet['text'][:50]}... (timestamp: {tweet['timestamp']})")
        else:
            logger.warning("No tweets found on initial scrape.")
        
        # Now enter the periodic scraping loop (every 10 minutes)
        scraper.run_scraper()
    
    except KeyboardInterrupt:
        logger.info("Scraper stopped by user")
    finally:
        scraper.close_browser() 