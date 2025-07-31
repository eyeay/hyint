#!/usr/bin/env python3
"""
Pipeline Monitor - Monitors the health of the sentiment analysis pipeline
"""

import requests
import sqlite3
import time
import logging
from datetime import datetime, timedelta
import subprocess
import sys

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('pipeline_monitor.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

class PipelineMonitor:
    def __init__(self):
        self.api_url = "http://localhost:8000"
        self.api_key = "your-secret-api-key"
        self.db_path = "tweets.db"
        self.check_interval = 60  # seconds
        
    def check_processes(self):
        """Check if all required processes are running"""
        processes = {
            'main.py': 'FastAPI Server',
            'scraper.py': 'Twitter Scraper', 
            'sentiment_worker.py': 'Sentiment Worker'
        }
        
        running_processes = []
        for process_name, description in processes.items():
            try:
                result = subprocess.run(
                    ['pgrep', '-f', process_name], 
                    capture_output=True, 
                    text=True
                )
                if result.returncode == 0:
                    running_processes.append(description)
                    logger.info(f"✅ {description} is running")
                else:
                    logger.error(f"❌ {description} is NOT running")
            except Exception as e:
                logger.error(f"❌ Error checking {description}: {e}")
                
        return len(running_processes) == len(processes)
    
    def check_api_health(self):
        """Check FastAPI health endpoint"""
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            if response.status_code == 200:
                data = response.json()
                logger.info(f"✅ API Health: {data['status']}")
                
                if 'pipeline' in data:
                    pipeline = data['pipeline']
                    logger.info(f"📊 Pipeline Status:")
                    logger.info(f"   - Total tweets: {pipeline['total_tweets']}")
                    logger.info(f"   - Tweets with sentiment: {pipeline['tweets_with_sentiment']}")
                    logger.info(f"   - Latest update: {pipeline['latest_update']}")
                    logger.info(f"   - Pipeline healthy: {pipeline['pipeline_healthy']}")
                    
                    return pipeline['pipeline_healthy']
                return True
            else:
                logger.error(f"❌ API Health check failed: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"❌ API Health check error: {e}")
            return False
    
    def check_database_health(self):
        """Check database health directly"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Check if tweets table exists and has data
            cursor.execute("SELECT COUNT(*) FROM tweets")
            tweet_count = cursor.fetchone()[0]
            
            # Check for tweets with sentiment
            cursor.execute("SELECT COUNT(*) FROM tweets WHERE sentiment != ''")
            tweets_with_sentiment = cursor.fetchone()[0]
            
            # Check for recent updates (within last 30 minutes)
            cursor.execute("""
                SELECT COUNT(*) FROM tweets 
                WHERE datetime(last_updated) > datetime('now', '-30 minutes')
            """)
            recent_updates = cursor.fetchone()[0]
            
            # Check sentiment summary table
            cursor.execute("SELECT COUNT(*) FROM sentiment_summary")
            summary_count = cursor.fetchone()[0]
            
            conn.close()
            
            logger.info(f"📊 Database Health:")
            logger.info(f"   - Total tweets: {tweet_count}")
            logger.info(f"   - Tweets with sentiment: {tweets_with_sentiment}")
            logger.info(f"   - Recent updates (30min): {recent_updates}")
            logger.info(f"   - Sentiment summaries: {summary_count}")
            
            # Health criteria
            is_healthy = (
                tweet_count > 0 and 
                tweets_with_sentiment > 0 and 
                recent_updates > 0
            )
            
            if is_healthy:
                logger.info("✅ Database is healthy")
            else:
                logger.warning("⚠️ Database health issues detected")
                
            return is_healthy
            
        except Exception as e:
            logger.error(f"❌ Database health check error: {e}")
            return False
    
    def check_frontend_connectivity(self):
        """Check if frontend can access the API"""
        try:
            # Test Next.js API endpoint
            response = requests.get("http://localhost:3000/api/twitter", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if data and len(data) > 0:
                    first_tweet = data[0]
                    has_sentiment = (
                        first_tweet.get('sentiment') and 
                        first_tweet.get('sentiment_score') is not None
                    )
                    
                    if has_sentiment:
                        logger.info("✅ Frontend connectivity: Working with sentiment data")
                        return True
                    else:
                        logger.warning("⚠️ Frontend connectivity: Working but no sentiment data")
                        return False
                else:
                    logger.warning("⚠️ Frontend connectivity: No tweets returned")
                    return False
            else:
                logger.error(f"❌ Frontend connectivity failed: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"❌ Frontend connectivity error: {e}")
            return False
    
    def run_health_check(self):
        """Run complete health check"""
        logger.info("🔍 Starting pipeline health check...")
        
        checks = {
            "Processes": self.check_processes(),
            "API Health": self.check_api_health(),
            "Database Health": self.check_database_health(),
            "Frontend Connectivity": self.check_frontend_connectivity()
        }
        
        # Summary
        logger.info("📋 Health Check Summary:")
        all_healthy = True
        for check_name, is_healthy in checks.items():
            status = "✅ PASS" if is_healthy else "❌ FAIL"
            logger.info(f"   {check_name}: {status}")
            if not is_healthy:
                all_healthy = False
        
        if all_healthy:
            logger.info("🎉 All health checks passed! Pipeline is healthy.")
        else:
            logger.error("🚨 Some health checks failed! Pipeline needs attention.")
            
        return all_healthy
    
    def monitor_continuously(self):
        """Monitor pipeline continuously"""
        logger.info("🚀 Starting continuous pipeline monitoring...")
        logger.info(f"📅 Check interval: {self.check_interval} seconds")
        
        consecutive_failures = 0
        max_failures = 3
        
        while True:
            try:
                is_healthy = self.run_health_check()
                
                if is_healthy:
                    consecutive_failures = 0
                    logger.info(f"✅ Pipeline healthy. Next check in {self.check_interval} seconds...")
                else:
                    consecutive_failures += 1
                    logger.error(f"❌ Pipeline unhealthy. Failure #{consecutive_failures}")
                    
                    if consecutive_failures >= max_failures:
                        logger.critical(f"🚨 CRITICAL: {consecutive_failures} consecutive failures!")
                        logger.critical("Pipeline requires immediate attention!")
                
                time.sleep(self.check_interval)
                
            except KeyboardInterrupt:
                logger.info("🛑 Monitoring stopped by user")
                break
            except Exception as e:
                logger.error(f"❌ Monitoring error: {e}")
                time.sleep(self.check_interval)

def main():
    monitor = PipelineMonitor()
    
    if len(sys.argv) > 1 and sys.argv[1] == "--once":
        # Run health check once
        monitor.run_health_check()
    else:
        # Run continuous monitoring
        monitor.monitor_continuously()

if __name__ == "__main__":
    main() 