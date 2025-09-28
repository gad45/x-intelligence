#!/bin/bash

# X Triage System Launcher with Claude Code SDK

# Get the directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "🚀 Starting X Triage System with Claude Code SDK..."
echo ""

# Check if Claude Code CLI is installed
if ! command -v claude &> /dev/null; then
    echo "⚠️  Claude Code CLI not found. Installing..."
    npm install -g @anthropic-ai/claude-code
fi

# Kill any existing processes on ports
echo "🧹 Cleaning up existing processes..."
lsof -ti:5173 | xargs kill -9 2>/dev/null || true
lsof -ti:8080 | xargs kill -9 2>/dev/null || true

# Start Python backend with Claude SDK
echo "🤖 Starting Claude SDK backend on port 8080..."
cd claude-backend
source venv/bin/activate 2>/dev/null || {
    echo "📦 Setting up Python environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
}
python server.py &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 2

# Start frontend
echo "🎨 Starting frontend on port 5173..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Wait for frontend to start
sleep 3

echo ""
echo "✅ X Triage System is running with Claude Code SDK!"
echo ""
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend:  http://localhost:8080 (Claude SDK)"
echo ""
echo "🤖 Using Claude AI for intelligent post filtering"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down X Triage System..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    lsof -ti:5173 | xargs kill -9 2>/dev/null || true
    lsof -ti:8080 | xargs kill -9 2>/dev/null || true
    echo "👋 Goodbye!"
    exit 0
}

# Set trap to cleanup on Ctrl+C
trap cleanup INT

# Keep script running
wait