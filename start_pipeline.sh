#!/bin/bash

# Pipeline Startup Script
# This script starts all components of the sentiment analysis pipeline

echo "🚀 Starting Sentiment Analysis Pipeline..."

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $port is already in use"
        return 1
    else
        echo "✅ Port $port is available"
        return 0
    fi
}

# Function to wait for a service to be ready
wait_for_service() {
    local url=$1
    local service_name=$2
    local max_attempts=30
    local attempt=1
    
    echo "⏳ Waiting for $service_name to be ready..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo "✅ $service_name is ready!"
            return 0
        fi
        
        echo "   Attempt $attempt/$max_attempts - $service_name not ready yet..."
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo "❌ $service_name failed to start within $((max_attempts * 2)) seconds"
    return 1
}

# Kill any existing processes
echo "🧹 Cleaning up existing processes..."
pkill -f "main.py" 2>/dev/null
pkill -f "scraper.py" 2>/dev/null
pkill -f "sentiment_worker.py" 2>/dev/null
sleep 2

# Check ports
echo "🔍 Checking port availability..."
check_port 8000 || exit 1
check_port 3000 || echo "⚠️  Next.js might already be running on port 3000"

# Start FastAPI server
echo "🌐 Starting FastAPI server..."
python3 main.py &
FASTAPI_PID=$!
echo "   FastAPI PID: $FASTAPI_PID"

# Wait for FastAPI to be ready
if ! wait_for_service "http://localhost:8000/health" "FastAPI"; then
    echo "❌ Failed to start FastAPI server"
    kill $FASTAPI_PID 2>/dev/null
    exit 1
fi

# Start sentiment worker
echo "🧠 Starting sentiment worker..."
python3 sentiment_worker.py &
SENTIMENT_PID=$!
echo "   Sentiment Worker PID: $SENTIMENT_PID"

# Wait a moment for sentiment worker to initialize
sleep 5

# Start scraper
echo "📡 Starting Twitter scraper..."
python3 scraper.py &
SCRAPER_PID=$!
echo "   Scraper PID: $SCRAPER_PID"

# Wait for scraper to initialize
sleep 10

# Run initial health check
echo "🔍 Running initial health check..."
python3 monitor_pipeline.py --once

# Save PIDs to file for easy management
echo "💾 Saving process PIDs..."
cat > pipeline.pids << EOF
FASTAPI_PID=$FASTAPI_PID
SENTIMENT_PID=$SENTIMENT_PID
SCRAPER_PID=$SCRAPER_PID
EOF

echo ""
echo "🎉 Pipeline started successfully!"
echo "📊 Components:"
echo "   - FastAPI Server (PID: $FASTAPI_PID)"
echo "   - Sentiment Worker (PID: $SENTIMENT_PID)"
echo "   - Twitter Scraper (PID: $SCRAPER_PID)"
echo ""
echo "🔗 URLs:"
echo "   - FastAPI: http://localhost:8000"
echo "   - Frontend: http://localhost:3000"
echo ""
echo "📋 Management commands:"
echo "   - Check health: python3 monitor_pipeline.py --once"
echo "   - Monitor continuously: python3 monitor_pipeline.py"
echo "   - Stop pipeline: ./stop_pipeline.sh"
echo ""
echo "✅ Pipeline is ready! The sentiment analysis will begin automatically." 