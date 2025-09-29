# Technology Stack Summary

This document provides a comprehensive overview of all the technologies used in the Swing Trading Agent project, with links to their detailed documentation.

## Core Technologies

### Backend Framework
- **[FastAPI](./fastapi.md)** v0.115.12 - High-performance Python web framework for building APIs
- **[Claude Code SDK](./claude-code-sdk.md)** v0.0.23 - Python SDK for programmatic interaction with Claude Code

### Data Sources
- **[TwelveData API](./twelvedata-api.md)** - Financial market data API for stocks, forex, and cryptocurrencies

### Frontend Framework
- **[Next.js](./nextjs.md)** v15.1.8 - React framework for full-stack web applications
- **[React](./react.md)** v19.1.1 - JavaScript library for building user interfaces

### Styling
- **[Tailwind CSS](./tailwind-css.md)** v4.0 - Utility-first CSS framework

### Data Validation & HTTP Client
- **[Pydantic](./pydantic.md)** v2.x - Data validation library using Python type hints
- **[HTTPX](./httpx.md)** - Next generation HTTP client for Python

### Caching & Database
- **[Redis](./redis.md)** - In-memory data structure store for caching

### Containerization
- **[Docker](./docker.md)** - Platform for containerizing applications

### Communication
- **[WebSocket](./websocket.md)** - Real-time bidirectional communication protocol

## Architecture Overview

```mermaid
graph TB
    UI[Next.js Frontend] --> API[FastAPI Backend]
    API --> Claude[Claude Code SDK]
    API --> Data[TwelveData API]
    API --> Cache[Redis Cache]
    API --> WS[WebSocket]
    WS --> UI
    
    subgraph "Frontend Stack"
        UI
        React[React Components]
        TW[Tailwind CSS]
        UI --> React
        React --> TW
    end
    
    subgraph "Backend Stack"
        API
        Pydantic[Pydantic Models]
        HTTPX[HTTPX Client]
        API --> Pydantic
        API --> HTTPX
    end
    
    subgraph "Data Layer"
        Data
        Cache
        Docker[Docker Container]
        Cache --> Docker
    end
```

## Key Features by Technology

### FastAPI Backend
- **POST /analyze** - Main analysis endpoint
- **WebSocket /ws/analyze** - Real-time streaming
- **CORS middleware** - Frontend integration
- **Pydantic models** - Request/response validation
- **Error handling** - Comprehensive error management

### Claude Code SDK Integration
- **Headless mode** - No user interaction required
- **Streaming responses** - Real-time analysis updates
- **Cost tracking** - Monitor API usage
- **JSON output** - Structured analysis results

### TwelveData Integration
- **Three timeframes**: Weekly (30 periods), Daily (30 periods), Hourly (100 periods)
- **Caching strategy** - 5-minute TTL to reduce API calls
- **Error handling** - Graceful degradation
- **Rate limiting** - Respect API limits

### Next.js Frontend
- **Three-panel layout** - Ticker management, analysis, reports
- **App Router** - Modern routing system
- **Server components** - Optimal performance
- **API integration** - Seamless backend communication

### Real-time Features
- **WebSocket streaming** - Live analysis updates
- **React state management** - Real-time UI updates
- **Progress indicators** - User feedback during analysis

## Data Flow

1. **User Input**: Ticker symbol entered in Next.js frontend
2. **Data Fetching**: TwelveData API provides market data for 3 timeframes
3. **Method Loading**: Trading analysis method loaded from .md files
4. **Analysis**: Claude Code SDK processes data with custom prompts
5. **Streaming**: Results streamed via WebSocket to frontend
6. **Caching**: Redis stores data and results for performance
7. **Display**: React components render analysis results

## Development Workflow

### Backend Development
```bash
# Install dependencies
pip install -r requirements.txt

# Start Redis (if using caching)
docker run -d -p 6379:6379 redis:latest

# Start FastAPI server
uvicorn main:app --reload
```

### Frontend Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables
```bash
# Backend (.env)
ANTHROPIC_API_KEY=your-claude-api-key
TWELVEDATA_API_KEY=your-twelve-data-key
REDIS_URL=redis://localhost:6379

# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Production Deployment

### Backend (Railway/Docker)
- **Docker container** with Node.js and Python
- **Environment variables** for API keys
- **Health checks** and logging
- **Redis integration** for caching

### Frontend (Vercel)
- **Static optimization** for better performance
- **API route proxying** to backend
- **Environment variable management**
- **CDN deployment** for global reach

## Performance Optimizations

### Backend
- **Redis caching** - 5-minute TTL for market data
- **Async processing** - Non-blocking operations
- **Connection pooling** - Efficient resource usage
- **Rate limiting** - Prevent API abuse

### Frontend
- **Static generation** - Pre-rendered pages where possible
- **Image optimization** - Next.js built-in optimization
- **Code splitting** - Load only necessary code
- **Caching strategies** - Browser and CDN caching

## Security Considerations

### API Security
- **CORS configuration** - Restrict origins in production
- **Rate limiting** - Prevent abuse
- **Input validation** - Pydantic model validation
- **Error handling** - No sensitive information leakage

### Frontend Security
- **Environment variables** - Proper secret management
- **Content Security Policy** - XSS prevention
- **HTTPS enforcement** - Secure communication

## Testing Strategy

### Backend Testing
- **Unit tests** - Individual component testing
- **Integration tests** - API endpoint testing
- **Mock services** - TwelveData and Claude API mocking
- **Error scenarios** - Failure case testing

### Frontend Testing
- **Component tests** - React component testing
- **Integration tests** - User workflow testing
- **E2E tests** - Full application testing
- **Performance tests** - Load and speed testing

## Monitoring and Observability

### Logging
- **Structured logging** - JSON formatted logs
- **Request tracking** - Unique request IDs
- **Error logging** - Comprehensive error capture
- **Performance metrics** - Response times and throughput

### Metrics
- **API usage** - Request counts and patterns
- **Error rates** - Monitor system health
- **Response times** - Performance tracking
- **Resource utilization** - CPU, memory, storage

## Version Management

All technologies are locked to specific versions to ensure compatibility and reproducibility:

- Dependencies managed via **package.json** (Node.js) and **requirements.txt** (Python)
- Docker images use specific tags
- Version updates tested in development environment first
- Rollback procedures documented

## Documentation Links

Each technology has detailed documentation:

1. **[FastAPI](./fastapi.md)** - Backend framework guide
2. **[Claude Code SDK](./claude-code-sdk.md)** - AI integration guide
3. **[TwelveData API](./twelvedata-api.md)** - Market data guide
4. **[Next.js](./nextjs.md)** - Frontend framework guide
5. **[React](./react.md)** - UI library guide
6. **[Tailwind CSS](./tailwind-css.md)** - Styling guide
7. **[Pydantic](./pydantic.md)** - Data validation guide
8. **[HTTPX](./httpx.md)** - HTTP client guide
9. **[Redis](./redis.md)** - Caching guide
10. **[Docker](./docker.md)** - Containerization guide
11. **[WebSocket](./websocket.md)** - Real-time communication guide

This technology stack provides a robust, scalable, and maintainable foundation for the Swing Trading Agent application.