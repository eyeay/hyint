#!/bin/bash

echo "🚀 Starting Twitter Scraper System..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3 first."
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip3 first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pip3 install -r requirements.txt

# Set API key if not already set
if [ -z "$API_KEY" ]; then
    export API_KEY="your-secret-api-key"
    echo "🔑 Using default API key: $API_KEY"
    echo "   Set API_KEY environment variable to customize"
fi

# Start the scraper in the background
echo "🔍 Starting Twitter scraper for @WatcherGuru..."
python3 scraper.py &
SCRAPER_PID=$!

# Wait a moment for scraper to initialize
sleep 2

# Start the API server
echo "🌐 Starting API server on http://localhost:8000..."
python3 main.py &
API_PID=$!

echo "✅ System started successfully!"
echo "📊 API available at: http://localhost:8000"
echo "🔍 Scraper running in background (PID: $SCRAPER_PID)"
echo "🌐 API server running in background (PID: $API_PID)"
echo ""
echo "📋 Available endpoints:"
echo "   GET / - API status"
echo "   GET /health - Health check"
echo "   GET /tweets?limit=10 - Get latest tweets"
echo "   GET /tweets/latest - Get most recent tweet"
echo "   GET /stats - Get scraping statistics"
echo ""
echo "🔑 Use API key in header: X-API-Key: $API_KEY"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $SCRAPER_PID 2>/dev/null
    kill $API_PID 2>/dev/null
    echo "✅ Services stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Keep script running
wait 