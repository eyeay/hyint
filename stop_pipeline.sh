#!/bin/bash

# Pipeline Stop Script
# This script stops all components of the sentiment analysis pipeline

echo "🛑 Stopping Sentiment Analysis Pipeline..."

# Function to stop process by name
stop_process() {
    local process_name=$1
    local description=$2
    
    echo "🔄 Stopping $description..."
    
    # Find and kill the process
    pids=$(pgrep -f "$process_name")
    
    if [ -n "$pids" ]; then
        echo "   Found PIDs: $pids"
        
        # Send SIGTERM first (graceful shutdown)
        kill $pids 2>/dev/null
        
        # Wait a moment for graceful shutdown
        sleep 3
        
        # Check if processes are still running
        remaining_pids=$(pgrep -f "$process_name")
        if [ -n "$remaining_pids" ]; then
            echo "   Force killing remaining processes..."
            kill -9 $remaining_pids 2>/dev/null
        fi
        
        echo "   ✅ $description stopped"
    else
        echo "   ℹ️  $description was not running"
    fi
}

# Stop all components
stop_process "main.py" "FastAPI Server"
stop_process "sentiment_worker.py" "Sentiment Worker"
stop_process "scraper.py" "Twitter Scraper"

# Remove PID file if it exists
if [ -f "pipeline.pids" ]; then
    rm pipeline.pids
    echo "🗑️  Removed PID file"
fi

# Wait a moment for all processes to fully stop
sleep 2

# Verify all processes are stopped
echo "🔍 Verifying all processes are stopped..."
remaining_processes=$(pgrep -f "main.py\|sentiment_worker.py\|scraper.py")

if [ -z "$remaining_processes" ]; then
    echo "✅ All pipeline processes have been stopped successfully!"
else
    echo "⚠️  Some processes may still be running:"
    echo "   PIDs: $remaining_processes"
    echo "   You may need to manually kill them with: kill -9 $remaining_processes"
fi

echo ""
echo "🎉 Pipeline shutdown complete!" 