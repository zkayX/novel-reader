# NovelReader

A discrete novel reading application designed for reading text content line-by-line in a small, unobtrusive window.

## Features

- **Discrete Reading Mode**: Small transparent window showing only text, no visible frame
- **Line-by-Line Display**: Read content one line at a time (configurable 1-10 lines)
- **TXT File Support**: Import .txt files via drag-and-drop or file picker
- **Reading Progress Memory**: Automatically saves and restores reading position
- **Customizable Settings**:
  - Font size (10-24px)
  - Background opacity (10-100%)
  - Lines per view (1-10)
- **Keyboard Navigation**: Arrow keys to navigate, Escape to exit reader
- **Mouse Wheel Support**: Scroll to navigate between lines
- **Always-on-Top**: Reader window stays above other windows
- **Hover Controls**: Control buttons appear only when mouse hovers

## Tech Stack

| Layer | Technology |
|-------|------------|
| Desktop Shell | Tauri 2.0 (Rust) |
| Frontend | React + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| State Management | Zustand |
| Backend API | Python FastAPI |
| Database | SQLite |

## Project Structure

```
novel-reader/
├── backend/                    # Python FastAPI backend
│   ├── main.py                 # API entry point
│   ├── models.py               # SQLAlchemy models
│   ├── schemas.py              # Pydantic schemas
│   ├── database.py             # SQLite configuration
│   ├── routers/
│   │   ├── books.py            # Book CRUD API
│   │   ├── reading.py          # Reading content API
│   │   └── settings.py         # Settings API
│   ├── services/
│   │   └── file_service.py     # File storage service
│   └── storage/
│       └── books/              # Imported books storage
│
├── src/                        # React frontend
│   ├── components/
│   │   ├── Reader/             # Reader component
│   │   ├── Library/            # Book library component
│   │   └── Settings/           # Settings component
│   ├── stores/
│   │   └── appStore.ts         # Zustand state management
│   ├── api/
│   │   └── index.ts            # API client
│   └── App.tsx
│
├── src-tauri/                  # Tauri desktop configuration
│   ├── tauri.conf.json
│   └── src/
│
├── run.sh                      # Start/stop script
├── package.json
└── requirements.txt
```

## Prerequisites

- Node.js 18+
- Python 3.10+
- Rust (installed automatically if missing)

## Installation

```bash
# Clone the repository
cd novel-reader

# Install frontend dependencies
npm install

# Install backend dependencies
pip install -r backend/requirements.txt
```

## Usage

### Quick Start (Recommended)

```bash
# Start all services
./run.sh start

# Stop all services
./run.sh stop

# Restart
./run.sh restart

# Check status
./run.sh status

# View logs
./run.sh logs
```

### Manual Start

```bash
# Terminal 1: Start backend
python3 -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

# Terminal 2: Start Tauri app
npm run tauri dev
```

## How to Use

1. **Import Books**: In the Library view, drag & drop `.txt` files or click "Import Book"
2. **Start Reading**: Click on any book to enter reading mode
3. **Navigate**:
   - `Arrow Up/Down/Left/Right`: Previous/Next line
   - `Mouse Wheel`: Scroll through lines
   - `Escape`: Exit reader and return to library
4. **Adjust Settings**: Go to Settings tab to customize font size, opacity, and lines per view
5. **Hover for Controls**: Move mouse over reader window to show navigation buttons

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `↑` `←` | Previous line |
| `↓` `→` | Next line |
| `Escape` | Exit reader |
| `Mouse Wheel` | Navigate lines |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/books` | GET | List all books |
| `/books` | POST | Upload a new book |
| `/books/{id}` | GET | Get book details |
| `/books/{id}` | DELETE | Delete a book |
| `/reading/{id}/content` | GET | Get reading content |
| `/reading/{id}/progress` | GET/PUT | Get/Update reading progress |
| `/settings` | GET/PATCH | Get/Update settings |
| `/health` | GET | Health check |

## Build for Production

```bash
# Build the desktop application
npm run tauri build
```

The built application will be in `src-tauri/target/release/`.

## License

MIT
