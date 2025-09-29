# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

X Intelligence is a research and development project focused on AI-first systems. The main project is the **X Triage System** - a minimal, AI-first application for triaging X (Twitter) posts using Claude Code SDK integration.

## Project Architecture

### Repository Structure
```
X INTELLIGENCE/
├── docs/                    # Technical documentation and guides
│   ├── claude-code-sdk.md  # Comprehensive Claude Code SDK documentation
│   ├── tech-stack-summary.md # Complete technology stack overview
│   └── [other docs]        # FastAPI, Next.js, TwelveData API documentation
└── x-triage-system/        # Main application
    ├── backend/             # Express.js API server
    ├── frontend/           # React + Vite frontend
    ├── launch.sh           # System launcher script
    └── process-filter.js   # Claude integration helper
```

### X Triage System Architecture

The X Triage System is a **unique Claude Code SDK integration** that enables real-time AI post filtering:

- **Frontend**: React + Vite (port 5173) with four-column interface
- **Backend**: Express.js API (port 8080) that stores filter requests globally
- **AI Integration**: Uses Claude Code SDK through browser session (no API keys needed)
- **Data Source**: Apify dataset for X post scraping

## Development Commands

### System Launch
```bash
# Launch entire system (backend + frontend)
./launch.sh

# Manual launch
cd backend && npm start    # Port 8080
cd frontend && npm run dev # Port 5173
```

### Frontend Development
```bash
cd frontend
npm install          # Install dependencies
npm run dev         # Development server (Vite)
npm run build       # Production build
npm run preview     # Preview production build
```

### Backend Development
```bash
cd backend
npm install         # Install dependencies
npm start          # Production server
npm run dev        # Development with --watch
```

## Core Technologies

### Frontend Stack
- **React 18.2.0** - UI components with hooks-based architecture
- **Vite** - Build tool and development server
- **@anthropic-ai/bedrock-sdk** - Claude integration (browser-based)

### Backend Stack
- **Express.js 4.18.2** - API server with CORS enabled
- **Node.js ES Modules** - Modern module system

### Key Dependencies
- No testing framework currently configured
- No linting/formatting tools configured
- No TypeScript (pure JavaScript project)

## AI Integration Pattern

This project uses a **unique Claude Code SDK integration pattern**:

1. **Browser-based Claude Session**: Uses user's logged-in Claude session
2. **Global Request Storage**: Filter requests stored in `global.triageRequest`
3. **Window-based Communication**: Results passed via `window.setFilterResults()`
4. **Real-time Processing**: Claude processes requests through browser console

### Claude Processing Workflow
```javascript
// Backend stores request
global.triageRequest = { posts, filterPrompt, timestamp }

// Frontend sets up callback
window.setFilterResults = (results) => {
  // Process and display filtered results
}

// Claude processes via browser console
// Access data: window.currentFilterRequest
// Return results: window.setFilterResults([...])
```

## API Endpoints

### Backend API (port 8080)
- `GET /api/posts` - Fetch posts from Apify dataset with normalized structure
- `POST /api/filter` - Store filter requests for Claude processing

### Data Flow
1. Apify scrapes X posts → Backend `/api/posts`
2. User selects posts + writes filter prompt → Frontend
3. Frontend sends to `/api/filter` → Backend stores globally
4. Claude accesses `global.triageRequest` → Processes → Returns results
5. Results displayed in "Important Picks" column

## Component Architecture

### Frontend Components
- **App.jsx** - Main four-column layout component
- **ClaudeCodeAgent.js** - Claude integration with browser session
- **ClaudeAgent.js** - Alternative Claude integration
- **claude-sdk-bridge.js** - SDK bridging utilities

### UI Structure
1. **Scraped Posts** - Post selection and search
2. **Workspace** - Filter prompt and working set preview  
3. **Important Picks** - AI-filtered results with evidence highlighting
4. **Editor** - Bullet collection and export (MD/JSON)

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
```javascript
const normalized = data.map(item => ({
  id: item.id || item.url || `post_${Date.now()}_${Math.random()}`,
  authorName: item.author?.name || item.userName || 'Unknown',
  // ... consistent field mapping
}))
```

### Claude Integration
Unique pattern using global storage and window callbacks:
```javascript
// Store for Claude access
global.triageRequest = { posts, filterPrompt, timestamp }
window.currentFilterRequest = { posts, filterPrompt, timestamp }

// Callback for results
window.setFilterResults = (results) => {
  setFilteredPosts(results.sort((a, b) => b.importance - a.importance))
}
```

## Development Guidelines

### File Organization
- Keep components in `frontend/src/`
- Backend logic in single `server.js` file
- Documentation in `docs/` directory
- No nested component directories (flat structure)

### Data Processing
- All post data flows through normalization in backend
- Frontend focuses on display and interaction
- AI processing happens externally via Claude Code SDK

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
This project demonstrates **browser-based Claude Code SDK usage**:
- No server-side API keys required
- Uses logged-in Claude session
- Real-time AI processing through browser console
- Suitable for prototypes and research tools

### Multi-Column Interface
Four-column layout optimized for AI-assisted workflow:
- Post selection → Filter definition → AI results → Content creation

### Evidence Highlighting
Advanced feature that highlights relevant text spans in filtered results with reason labels.

## Testing Strategy

Currently no testing framework configured. When adding tests:
- Frontend: Consider Vitest (Vite-native) or Jest + React Testing Library
- Backend: Jest or Node.js built-in test runner
- Integration: Consider Playwright for full workflow testing

## Deployment Considerations

### Development
- Requires Node.js 18+
- Uses `./launch.sh` for local development
- Frontend proxy configuration handles API routing

### Production
- Frontend: Static build via `npm run build`
- Backend: Standard Express.js deployment
- Environment: No external API keys needed (Claude browser integration)

## Security Notes

- Apify API token hardcoded in server.js (should be environment variable)
- CORS enabled for all origins (restrict in production)
- No authentication/authorization implemented
- Claude integration relies on user's browser session

## Future Enhancements

Based on codebase structure, potential improvements:
- Environment variable configuration
- TypeScript migration
- Testing framework setup
- Better error handling
- Authentication system
- Production deployment configuration