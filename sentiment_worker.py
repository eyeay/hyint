import sqlite3
from datetime import datetime
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch
import numpy as np
import time

DB_PATH = "tweets.db"

# Load FinBERT model and tokenizer once
finbert_tokenizer = AutoTokenizer.from_pretrained("ProsusAI/finbert")
finbert_model = AutoModelForSequenceClassification.from_pretrained("ProsusAI/finbert")

# Update label mapping for ProsusAI/finbert
finbert_id2label = {0: "negative", 1: "neutral", 2: "positive"}

def get_latest_tweets(limit=3):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        SELECT text FROM tweets
        ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC
        LIMIT ?
    ''', (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [row[0] for row in rows]

def analyze_sentiment(texts):
    results = []
    for text in texts:
        print(f"[DEBUG] Analyzing tweet: {repr(text)}")
        inputs = finbert_tokenizer(text, return_tensors="pt", truncation=True, max_length=128)
        with torch.no_grad():
            outputs = finbert_model(**inputs)
            logits = outputs.logits
            print(f"[DEBUG] Logits: {logits}")
            probs = torch.nn.functional.softmax(logits, dim=1).numpy()[0]
            print(f"[DEBUG] Probabilities: {probs}")
            # ProsusAI/finbert: 0=negative, 1=neutral, 2=positive
            positive = float(probs[2])
            negative = float(probs[0])
            sentiment_score = positive - negative
            if sentiment_score > 0:
                label = "bullish"
            elif sentiment_score < 0:
                label = "bearish"
            else:
                label = "neutral"
            print(f"[DEBUG] Sentiment score: {sentiment_score}, Label: {label}")
            results.append({
                "label": label,
                "score": sentiment_score
            })
    return results

def update_tweet_sentiment(tweet_id, label, score):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE tweets SET sentiment = ?, sentiment_score = ?, last_updated = ? WHERE id = ?
    ''', (label, score, datetime.now().isoformat(), tweet_id))
    conn.commit()
    conn.close()

def write_sentiment_summary(bullish, bearish, neutral):
    conn = sqlite3.connect(DB_PATH)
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
    timestamp = datetime.now().isoformat()
    cursor.execute('''
        INSERT INTO sentiment_summary (bullish, bearish, neutral, timestamp)
        VALUES (?, ?, ?, ?)
    ''', (bullish, bearish, neutral, timestamp))
    conn.commit()
    conn.close()
    print(f"[SentimentWorker] Wrote summary: {bullish}% bullish, {bearish}% bearish, {neutral}% neutral at {timestamp}")

def main():
    while True:
        print("[SentimentWorker] Fetching latest tweets...")
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, text FROM tweets ORDER BY datetime(timestamp) DESC, scrape_count DESC, datetime(created_at) DESC LIMIT 3
        ''')
        tweets = cursor.fetchall()
        conn.close()

        if not tweets:
            print("[SentimentWorker] No tweets found.")
            time.sleep(600)
            continue
        for tweet in tweets:
            tweet_id, text = tweet
            sentiment_result = analyze_sentiment([text])[0]
            label = sentiment_result["label"]
            score = sentiment_result["score"]
            update_tweet_sentiment(tweet_id, label, score)
            print(f"[SentimentWorker] Updated tweet sentiment: {label} (score: {score}) for tweet: {text}")
        # After updating tweet sentiments, calculate summary from database
        summary_counts = {'bullish': 0, 'bearish': 0, 'neutral': 0}
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('SELECT sentiment FROM tweets ORDER BY datetime(timestamp) DESC LIMIT 3')
        sentiments = cursor.fetchall()
        conn.close()
        
        for sentiment_row in sentiments:
            sentiment = sentiment_row[0]
            if sentiment in summary_counts:
                summary_counts[sentiment] += 1
        total = len(tweets)
        bullish = int((summary_counts['bullish'] / total) * 100) if total > 0 else 0
        bearish = int((summary_counts['bearish'] / total) * 100) if total > 0 else 0
        neutral = int((summary_counts['neutral'] / total) * 100) if total > 0 else 0
        write_sentiment_summary(bullish, bearish, neutral)
        print("[SentimentWorker] Sleeping for 10 minutes...")
        time.sleep(600)

if __name__ == "__main__":
    main() 