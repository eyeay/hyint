#!/bin/bash

# Stop production services script for Mac Mini

echo "🛑 Stopping Crypto Dashboard Backend..."

# Kill processes by PID if files exist
if [ -f server.pid ]; then
    SERVER_PID=$(cat server.pid)
    if kill -0 $SERVER_PID 2>/dev/null; then
        echo "🛑 Stopping FastAPI server (PID: $SERVER_PID)..."
        kill $SERVER_PID
    else
        echo "⚠️  FastAPI server not running"
    fi
    rm server.pid
fi

if [ -f scraper.pid ]; then
    SCRAPER_PID=$(cat scraper.pid)
    if kill -0 $SCRAPER_PID 2>/dev/null; then
        echo "🛑 Stopping Twitter scraper (PID: $SCRAPER_PID)..."
        kill $SCRAPER_PID
    else
        echo "⚠️  Twitter scraper not running"
    fi
    rm scraper.pid
fi

# Also kill by process name as backup
echo "🧹 Cleaning up any remaining processes..."
pkill -f main.py
pkill -f scraper.py

echo "✅ All services stopped successfully!" 