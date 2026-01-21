#!/bin/bash

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_DIR="$PROJECT_DIR/.pids"
BACKEND_PID="$PID_DIR/backend.pid"
FRONTEND_PID="$PID_DIR/frontend.pid"
LOG_DIR="$PROJECT_DIR/.logs"

mkdir -p "$PID_DIR" "$LOG_DIR"

start_backend() {
    if [ -f "$BACKEND_PID" ] && kill -0 "$(cat "$BACKEND_PID")" 2>/dev/null; then
        echo "Backend already running (PID: $(cat "$BACKEND_PID"))"
        return
    fi
    
    echo "Starting backend..."
    cd "$PROJECT_DIR"
    python3 -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 > "$LOG_DIR/backend.log" 2>&1 &
    echo $! > "$BACKEND_PID"
    sleep 2
    
    if curl -s http://127.0.0.1:8000/health > /dev/null 2>&1; then
        echo "Backend started (PID: $(cat "$BACKEND_PID"))"
    else
        echo "Backend failed to start. Check $LOG_DIR/backend.log"
    fi
}

start_frontend() {
    if [ -f "$FRONTEND_PID" ] && kill -0 "$(cat "$FRONTEND_PID")" 2>/dev/null; then
        echo "Frontend already running (PID: $(cat "$FRONTEND_PID"))"
        return
    fi
    
    echo "Starting frontend (Tauri)..."
    cd "$PROJECT_DIR"
    source "$HOME/.cargo/env" 2>/dev/null
    npm run tauri dev > "$LOG_DIR/frontend.log" 2>&1 &
    echo $! > "$FRONTEND_PID"
    echo "Frontend started (PID: $(cat "$FRONTEND_PID"))"
}

stop_backend() {
    if [ -f "$BACKEND_PID" ]; then
        PID=$(cat "$BACKEND_PID")
        if kill -0 "$PID" 2>/dev/null; then
            kill "$PID" 2>/dev/null
            echo "Backend stopped (PID: $PID)"
        fi
        rm -f "$BACKEND_PID"
    fi
    pkill -f "uvicorn backend.main" 2>/dev/null
}

stop_frontend() {
    if [ -f "$FRONTEND_PID" ]; then
        PID=$(cat "$FRONTEND_PID")
        if kill -0 "$PID" 2>/dev/null; then
            kill "$PID" 2>/dev/null
            echo "Frontend stopped (PID: $PID)"
        fi
        rm -f "$FRONTEND_PID"
    fi
    pkill -f "tauri dev" 2>/dev/null
    pkill -f "novel-reader" 2>/dev/null
}

status() {
    echo "=== NovelReader Status ==="
    
    if [ -f "$BACKEND_PID" ] && kill -0 "$(cat "$BACKEND_PID")" 2>/dev/null; then
        echo "Backend:  RUNNING (PID: $(cat "$BACKEND_PID"))"
    else
        echo "Backend:  STOPPED"
    fi
    
    if [ -f "$FRONTEND_PID" ] && kill -0 "$(cat "$FRONTEND_PID")" 2>/dev/null; then
        echo "Frontend: RUNNING (PID: $(cat "$FRONTEND_PID"))"
    else
        echo "Frontend: STOPPED"
    fi
}

case "$1" in
    start)
        start_backend
        start_frontend
        echo ""
        status
        ;;
    stop)
        stop_frontend
        stop_backend
        echo "All services stopped."
        ;;
    restart)
        stop_frontend
        stop_backend
        sleep 1
        start_backend
        start_frontend
        echo ""
        status
        ;;
    status)
        status
        ;;
    logs)
        echo "=== Backend Log (last 20 lines) ==="
        tail -20 "$LOG_DIR/backend.log" 2>/dev/null || echo "No logs"
        echo ""
        echo "=== Frontend Log (last 20 lines) ==="
        tail -20 "$LOG_DIR/frontend.log" 2>/dev/null || echo "No logs"
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|status|logs}"
        echo ""
        echo "Commands:"
        echo "  start   - Start backend and frontend"
        echo "  stop    - Stop all services"
        echo "  restart - Restart all services"
        echo "  status  - Show service status"
        echo "  logs    - Show recent logs"
        exit 1
        ;;
esac
