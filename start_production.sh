#!/bin/bash

# Production startup script for Mac Mini
# This script starts the FastAPI server and Twitter scraper

echo "🚀 Starting Crypto Dashboard Backend on Mac Mini..."

# Set environment variables
export API_KEY=trifecta-secret-key
export PYTHONPATH=/Users/$(whoami)/Downloads/crypto-dashboard

# Navigate to the project directory
cd /Users/$(whoami)/Downloads/crypto-dashboard

# Kill any existing processes
echo "🔄 Stopping existing processes..."
pkill -f main.py
pkill -f scraper.py
sleep 2

# Start the FastAPI server in the background
echo "🌐 Starting FastAPI server..."
python3 main.py &
SERVER_PID=$!

# Wait a moment for server to start
sleep 3

# Start the Twitter scraper in the background
echo "🤖 Starting Twitter scraper..."
python3 scraper.py &
SCRAPER_PID=$!

# Save PIDs to file for easy management
echo $SERVER_PID > server.pid
echo $SCRAPER_PID > scraper.pid

echo "✅ Services started successfully!"
echo "📊 FastAPI Server PID: $SERVER_PID"
echo "🤖 Scraper PID: $SCRAPER_PID"
echo "🌐 API available at: http://0.0.0.0:8000"
echo ""
echo "📝 To stop services: ./stop_production.sh"
echo "📝 To view logs: tail -f scraper.log"
echo ""
echo "🔄 Services will restart automatically if they crash..."

# Keep script running and monitor processes
while true; do
    if ! kill -0 $SERVER_PID 2>/dev/null; then
        echo "⚠️  FastAPI server crashed, restarting..."
        python3 main.py &
        SERVER_PID=$!
        echo $SERVER_PID > server.pid
    fi
    
    if ! kill -0 $SCRAPER_PID 2>/dev/null; then
        echo "⚠️  Scraper crashed, restarting..."
        python3 scraper.py &
        SCRAPER_PID=$!
        echo $SCRAPER_PID > scraper.pid
    fi
    
    sleep 30
done 