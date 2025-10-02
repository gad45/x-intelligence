# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

X Intelligence is a research and development project focused on AI-first systems. The main project is **X INTELLIGENCE** - a minimal, AI-first application for triaging X (Twitter) posts using Claude Code SDK integration.

## Project Architecture

### Repository Structure
```
X INTELLIGENCE/
├── docs/                    # Technical documentation and guides
│   ├── claude-code-sdk.md  # Comprehensive Claude Code SDK documentation
│   ├── tech-stack-summary.md # Complete technology stack overview
│   └── [other docs]        # FastAPI, Next.js, TwelveData API documentation
└── x-triage-system/        # Main application
    ├── backend/             # Express.js backend (minimal, not fully configured)
    ├── claude-backend/      # Python backend with Claude SDK (PRIMARY)
    ├── frontend/            # React + Vite frontend
    ├── launch-claude.sh     # System launcher script
    ├── X-Intelligence-Claude.command # macOS double-click launcher
    └── handoff.md          # Project documentation
```

### X INTELLIGENCE System Architecture

The X INTELLIGENCE system uses **Claude Code SDK** (Python) for AI-powered post filtering:

- **Frontend**: React + Vite (port 5173) with four-column dark-themed interface
- **Backend**: Python/aiohttp server (port 8080) with Claude Code SDK integration
- **AI Integration**: Uses `claude-code-sdk` Python package (uses Claude login, no API key required)
- **Data Source**: Apify dataset for X post scraping (fetches last run, doesn't trigger new runs)

## Environment Configuration

### Required Environment Variables
```bash
# x-triage-system/.env
APIFY_TOKEN=your_apify_token_here
```

Get Apify token from: https://console.apify.com/account/integrations

### Optional Configuration
- Claude SDK uses your Claude login session (no API key needed)
- Ports: Backend 8080, Frontend 5173 (configurable in launch script)

## Development Commands

### System Launch
```bash
# Launch entire system (backend + frontend) - RECOMMENDED
./launch-claude.sh

# Or double-click in macOS Finder
X-Intelligence-Claude.command

# Manual launch - Python backend
cd claude-backend
source venv/bin/activate
python server.py &           # Port 8080

# Manual launch - Frontend
cd frontend
npm run dev                  # Port 5173
```

### Frontend Development
```bash
cd x-triage-system/frontend
npm install          # Install dependencies
npm run dev         # Development server (Vite)
npm run build       # Production build
npm run preview     # Preview production build
```

### Backend Development (Python)
```bash
cd x-triage-system/claude-backend

# First time setup
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run server
python server.py    # Port 8080
```

## Core Technologies

### Frontend Stack
- **React 18.2.0** - UI components with hooks-based architecture
- **Vite** - Build tool and development server
- **Dark theme** - Strategic blue accents on dark background

### Backend Stack
- **Python 3.10+** - Async server implementation
- **aiohttp 3.9.5** - Async HTTP server framework
- **aiohttp-cors 0.7.0** - CORS support for cross-origin requests
- **claude-code-sdk 0.1.0** - Claude AI integration (uses login, no API key)
- **python-dotenv 1.0.0** - Environment variable management

### Alternative Backend
- **Express.js** backend exists in `backend/` but is minimal and not fully configured
- Primary backend is Python in `claude-backend/`

### Key Dependencies
- No testing framework currently configured
- No linting/formatting tools configured
- No TypeScript (pure JavaScript/Python project)

## AI Integration Pattern

This project uses **Claude Code SDK (Python)** for AI-powered post analysis:

1. **Python SDK Integration**: Backend uses `claude-code-sdk` package
2. **Async Processing**: aiohttp server handles requests asynchronously
3. **Natural Language Filtering**: User provides filter prompt, Claude analyzes posts
4. **Structured Responses**: Returns ranked results with importance scores (1-5) and explanations

### Claude Processing Workflow
```python
# Backend receives filter request
POST /api/filter
{
  "posts": [...],
  "filter_prompt": "Find AI use cases for businesses"
}

# Claude SDK analyzes posts
response = await claude_sdk.analyze(posts, filter_prompt)

# Returns structured results
{
  "filtered_posts": [
    {
      "post": {...},
      "importance": 5,
      "why_matters": "Explanation...",
      "evidence": ["highlighted spans"]
    }
  ]
}
```

## API Endpoints

### Backend API (port 8080)
- `GET /api/posts` - Fetch posts from Apify dataset (last run data, normalized structure)
- `POST /api/filter` - Send posts + filter prompt to Claude for AI analysis

### Data Flow
1. Frontend fetches posts from `/api/posts` (Apify dataset)
2. User selects posts and writes natural language filter prompt
3. Frontend sends posts + prompt to `/api/filter`
4. Backend processes with Claude SDK (analyzes, ranks, explains)
5. Returns filtered results with importance scores and evidence
6. Frontend displays in "Important Picks" column with highlighting

## Component Architecture

### Frontend Components
- **App.jsx** - Main four-column layout component with dark theme
- **App.css** - Dark theme styles with strategic blue accents

### Backend Components
- **server.py** - Python/aiohttp server with Claude SDK integration
- **requirements.txt** - Python dependencies (aiohttp, claude-code-sdk, etc.)

### UI Structure (Four Columns)
1. **Scraped Posts** - Post selection with search functionality
2. **Workspace** - Natural language filter prompt input and working set preview
3. **Important Picks** - AI-filtered results with importance scores and evidence highlighting
4. **Editor** - Bullet collection and export (Markdown/JSON)

## Code Patterns

### State Management
Uses React hooks pattern with `useState` and `useEffect`:
```javascript
const [posts, setPosts] = useState([])
const [selectedPosts, setSelectedPosts] = useState(new Set())
const [filteredPosts, setFilteredPosts] = useState([])
```

### Data Normalization
Backend normalizes Apify data to consistent structure:
```python
# Python backend normalizes post data
normalized = {
    'id': item.get('id') or item.get('url') or f'post_{timestamp}',
    'authorName': item.get('author', {}).get('name') or item.get('userName') or 'Unknown',
    'text': item.get('text', ''),
    # ... consistent field mapping
}
```

### Claude Integration
Python SDK pattern for AI analysis:
```python
# Backend uses Claude SDK
from claude_code_sdk import ClaudeClient

async def filter_posts(posts, filter_prompt):
    client = ClaudeClient()
    response = await client.analyze(
        posts=posts,
        prompt=filter_prompt
    )
    return response.filtered_posts
```

## Development Guidelines

### File Organization
- Frontend components in `x-triage-system/frontend/src/`
- Primary backend in `x-triage-system/claude-backend/server.py`
- Alternative Express backend in `x-triage-system/backend/` (minimal)
- Documentation in `docs/` directory
- No nested component directories (flat structure)

### Data Processing
- All post data flows through Python backend normalization
- Frontend focuses on display and interaction
- AI processing happens in Python backend via Claude Code SDK
- Apify fetches last run data (doesn't trigger new scrapes)

### Error Handling
- Backend: Basic try/catch with 500 responses
- Frontend: Error state management with user feedback
- No comprehensive error boundaries currently

### Performance Considerations
- Uses `useMemo` for filtered data
- Evidence highlighting with regex replacement
- Large payload support (10mb JSON limit)

## Unique Characteristics

### Claude Code SDK Integration
This project demonstrates **Python Claude Code SDK usage**:
- No API keys required (uses Claude login session)
- Server-side AI processing with `claude-code-sdk` package
- Async request handling for performance
- Suitable for prototypes and research tools

### Multi-Column Interface
Four-column layout optimized for AI-assisted workflow:
- Post selection → Filter definition → AI results → Content creation

### Evidence Highlighting
Advanced feature that highlights relevant text spans in filtered results with reason labels.

## Testing Strategy

Currently no testing framework configured. When adding tests:
- Frontend: Consider Vitest (Vite-native) or Jest + React Testing Library
- Backend: pytest for Python testing, or built-in unittest
- Integration: Consider Playwright for full workflow testing
- API testing: Consider pytest-aiohttp for async endpoint testing

## Deployment Considerations

### Development
- Requires Node.js 18+ (frontend)
- Requires Python 3.10+ (backend)
- Uses `./launch-claude.sh` for local development
- Frontend dev server on 5173, Python backend on 8080

### Production
- Frontend: Static build via `npm run build` (Vite)
- Backend: Python/aiohttp deployment with Claude SDK
- Environment: Requires Apify token, Claude SDK uses login (no API key)

## Security Notes

- Apify API token in `.env` file (use environment variables in production)
- CORS enabled for all origins (restrict in production)
- No authentication/authorization implemented
- Claude SDK uses user's login session (no API keys in code)

## Future Enhancements

Based on codebase structure, potential improvements:
- Environment variable configuration
- TypeScript migration
- Testing framework setup
- Better error handling
- Authentication system
- Production deployment configuration