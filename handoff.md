# X Triage System - Project Handoff

## Overview
A sophisticated X (Twitter) post filtering system that uses Claude AI to intelligently analyze and triage posts based on business value and professional relevance. The system fetches posts from an Apify dataset and uses Claude Code SDK for AI-powered analysis.

## Architecture

### Components
1. **Frontend** (React/Vite) - Port 5173
   - Four-column dashboard with dark theme
   - Real-time post filtering and analysis
   - Export capabilities (Markdown/JSON)

2. **Backend** (Python/aiohttp) - Port 8080  
   - Claude Code SDK integration for AI analysis
   - Apify dataset fetching (no new runs triggered)
   - Async request handling

3. **AI Engine** (Claude Code SDK)
   - Natural language understanding of filter prompts
   - Intelligent post ranking (1-5 importance scores)
   - Business-focused analysis and tagging

## Key Features

### Data Flow
1. **Fetch Posts**: Pulls from Apify endpoint (last run data)
2. **Filter with AI**: Claude analyzes posts based on user's natural language prompt
3. **Display Results**: Ranked cards with importance scores and explanations
4. **Export Brief**: Compile selected insights into bullets and notes

### UI Layout (Dark Theme)
- **Column 1 - Scraped Posts**: Raw feed with search and multi-select
- **Column 2 - Workspace**: Natural language filter prompt input
- **Column 3 - Important Picks**: AI-filtered results with evidence
- **Column 4 - Editor**: Bullet points and notes for export

## Technical Stack

### Dependencies
- **Frontend**: React, Vite, CSS (dark theme)
- **Backend**: Python 3.10+, aiohttp, aiohttp-cors
- **AI**: claude-code-sdk (uses Claude login, no API key needed)
- **Data**: Apify API endpoint

### File Structure
```
x-triage-system/
├── frontend/               # React app
│   ├── src/
│   │   ├── App.jsx        # Main application
│   │   └── App.css        # Dark theme styles
│   └── package.json
├── claude-backend/         # Python Claude SDK server
│   ├── server.py          # AI filtering logic
│   ├── requirements.txt   # Python deps
│   └── venv/              # Virtual environment
├── backend/                # Alternative Node.js backend
├── X-Triage-Claude.command # Double-click launcher (macOS)
└── launch-claude.sh        # Shell launcher
```

## Quick Start

### One-Click Launch
```bash
# Double-click in Finder:
X-Triage-Claude.command

# Or from terminal:
./launch-claude.sh
```

### Manual Setup
```bash
# Backend (Python with Claude SDK)
cd claude-backend
source venv/bin/activate
python server.py

# Frontend
cd frontend
npm install
npm run dev
```

## How It Works

### AI Filtering Process
1. User enters natural language filter (e.g., "AI use cases for businesses")
2. Backend sends posts + prompt to Claude via SDK
3. Claude analyzes for:
   - Relevance to filter criteria
   - Business value and actionability  
   - Specificity over hype
   - Concrete insights over speculation
4. Returns ranked results with explanations

### Example Filter Prompts
- "Find posts about AI automation that can save businesses money"
- "Show industry-specific AI implementations with measurable results"
- "Posts about future AI trends professionals should prepare for"
- "AI tools that integrate with existing business workflows"

## Key Improvements Made

### From Original Request
✅ **Real AI Analysis** - Uses Claude Code SDK, not keyword matching  
✅ **Business Focus** - Prioritizes actionable professional insights  
✅ **Dark Theme** - Modern UI with strategic blue accents  
✅ **No Manual Steps** - Automatic AI processing on button click  
✅ **Full Post Text** - Shows complete content with "Why This Matters" analysis  
✅ **Smart Data Source** - Uses last run data, doesn't trigger new scrapes  

### Technical Enhancements
- Async Python backend for better performance
- Proper error handling and fallbacks
- Virtual environment for Python dependencies
- CORS enabled for cross-origin requests
- Structured JSON responses from Claude

## Configuration

### Environment Variables
- `ANTHROPIC_API_KEY` - Optional, uses Claude Code login by default
- Port 8080 (backend), 5173 (frontend)

### Data Source
```
URL: https://api.apify.com/v2/acts/apidojo~twitter-scraper-lite/runs/last/dataset/items
Token: Set APIFY_TOKEN environment variable
```

## Troubleshooting

### Common Issues
1. **Ports in use**: Kill processes on 8080/5173
2. **Claude SDK not found**: Run `npm install -g @anthropic-ai/claude-code`
3. **Python deps**: Activate venv and run `pip install -r requirements.txt`
4. **No posts showing**: Check Apify endpoint has recent data

### Verify Installation
```bash
# Check Claude CLI
claude doctor

# Check Python environment
cd claude-backend
source venv/bin/activate
python -c "import claude_code_sdk; print('SDK OK')"
```

## Future Enhancements
- Real-time streaming of Claude responses
- Persistent filter history
- Custom MCP tools for enhanced analysis
- Batch processing for large datasets
- Webhook integration for automated briefs

## Contact
Built using Claude Code SDK for intelligent X post triage and analysis.

---
*Last updated: September 28, 2025*