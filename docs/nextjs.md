# Next.js Documentation

**Version**: 15.1.8 (Latest stable release)  
**Official Repository**: https://github.com/vercel/next.js  
**Documentation**: https://nextjs.org/

## Overview

Next.js is a React framework for building full-stack web applications. It extends the latest React features and integrates powerful Rust-based JavaScript tooling for fast builds. Next.js provides additional structure, features, and optimizations for applications.

## Key Features

- **App Router**: File-system based router with support for layouts, nested routing, loading states, error handling, and more
- **Rendering**: Server-side rendering (SSR), static site generation (SSG), and client-side rendering with Server and Client Components
- **Data Fetching**: Simplified data fetching with async/await support and automatic request deduplication
- **Styling**: Support for CSS Modules, Tailwind CSS, Sass, and CSS-in-JS
- **Optimizations**: Built-in optimizations for images, fonts, and scripts
- **TypeScript**: First-class TypeScript support
- **API Routes**: Build API endpoints as serverless functions

## Installation

### Quick Start with create-next-app
```bash
# Interactive setup
npx create-next-app@latest

# With specific options
npx create-next-app@latest my-app --yes
cd my-app
npm run dev
```

### Package Manager Options
```bash
# npm
npx create-next-app@latest my-app --yes
cd my-app
npm run dev

# yarn
yarn create next-app@latest my-app --yes
cd my-app
yarn dev

# pnpm
pnpm create next-app@latest my-app --yes
cd my-app
pnpm dev

# bun
bun create next-app@latest my-app --yes
cd my-app
bun dev
```

### Manual Installation
```bash
# Core packages
npm i next@latest react@latest react-dom@latest

# Alternative package managers
yarn add next@latest react@latest react-dom@latest
pnpm i next@latest react@latest react-dom@latest
bun add next@latest react@latest react-dom@latest
```

## Project Structure (App Router)

```
my-app/
├── app/                    # App router directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   ├── loading.tsx        # Loading component
│   ├── error.tsx          # Error component
│   ├── not-found.tsx      # 404 page
│   └── dashboard/         # Route directory
│       ├── layout.tsx     # Nested layout
│       └── page.tsx       # Dashboard page
├── components/            # Reusable components
├── lib/                   # Utility functions
├── public/                # Static assets
├── styles/                # Global styles
├── .env.local             # Environment variables
├── next.config.js         # Next.js configuration
└── package.json
```

## App Router

### File Conventions
- `layout.js` - Shared UI for a segment and its children
- `page.js` - Unique UI of a route and make routes publicly accessible
- `loading.js` - Loading UI for a segment and its children
- `not-found.js` - Not found UI for a segment and its children
- `error.js` - Error UI for a segment and its children
- `global-error.js` - Global error UI
- `route.js` - Server-side API endpoint
- `template.js` - Specialized re-rendered Layout UI
- `default.js` - Parallel route fallback page

### Basic Example
```tsx
// app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

// app/page.tsx
export default function HomePage() {
  return <h1>Hello, Next.js!</h1>
}

// app/dashboard/page.tsx
export default function DashboardPage() {
  return <h1>Dashboard</h1>
}
```

## Data Fetching

### Server Components (Default)
```tsx
async function getData() {
  const res = await fetch('https://api.example.com/data')
  
  if (!res.ok) {
    throw new Error('Failed to fetch data')
  }
 
  return res.json()
}
 
export default async function Page() {
  const data = await getData()
 
  return <main>{/* Render data */}</main>
}
```

### Client Components
```tsx
'use client'
 
import { useState, useEffect } from 'react'
 
export default function Page() {
  const [data, setData] = useState(null)
 
  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((data) => setData(data))
  }, [])
 
  return <p>Data: {data}</p>
}
```

## API Routes

### REST API
```tsx
// app/api/users/route.ts
export async function GET() {
  const res = await fetch('https://data.mongodb-api.com/...')
  const data = await res.json()
 
  return Response.json({ data })
}

export async function POST(request: Request) {
  const res = await request.json()
  return Response.json({ res })
}
```

### Dynamic API Routes
```tsx
// app/api/users/[id]/route.ts
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = params.id
  return Response.json({ id })
}
```

## Styling

### CSS Modules
```tsx
// styles/Home.module.css
.container {
  padding: 0 2rem;
}

// components/Home.tsx
import styles from '../styles/Home.module.css'

export default function Home() {
  return <div className={styles.container}>Home</div>
}
```

### Tailwind CSS
```tsx
// Install Tailwind during create-next-app
npx create-next-app@latest --tailwind

// Or add to existing project
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

// Usage
export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold text-blue-600">
        Hello, Tailwind!
      </h1>
    </div>
  )
}
```

### Global Styles
```css
/* app/globals.css */
html,
body {
  padding: 0;
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto,
    Oxygen, Ubuntu, Cantarell, Fira Sans, Droid Sans, Helvetica Neue,
    sans-serif;
}

* {
  box-sizing: border-box;
}
```

## Configuration

### next.config.js
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable experimental features
  experimental: {
    appDir: true,
  },
  
  // Image domains
  images: {
    domains: ['example.com'],
  },
  
  // Environment variables
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  
  // Redirects
  async redirects() {
    return [
      {
        source: '/old-path',
        destination: '/new-path',
        permanent: true,
      },
    ]
  },
  
  // Headers
  async headers() {
    return [
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
```

## Environment Variables

### .env.local
```bash
# Database
DATABASE_URL="postgresql://..."
REDIS_URL="redis://..."

# API Keys
NEXT_PUBLIC_API_URL="https://api.example.com"
API_KEY="secret-key"

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret"
```

### Usage
```tsx
// Server-side (can access all env vars)
const apiKey = process.env.API_KEY

// Client-side (only NEXT_PUBLIC_ vars)
const apiUrl = process.env.NEXT_PUBLIC_API_URL
```

## Middleware

### Basic Middleware
```tsx
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Add a new header x-current-path
  const headers = new Headers(request.headers)
  headers.set('x-current-path', request.nextUrl.pathname)

  return NextResponse.next({ headers })
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|favicon.ico).*)',
  ],
}
```

## Authentication (NextAuth.js)

### Installation
```bash
npm install next-auth
```

### Configuration
```tsx
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import GithubProvider from 'next-auth/providers/github'

const handler = NextAuth({
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
  ],
})

export { handler as GET, handler as POST }
```

### Usage
```tsx
'use client'
import { useSession, signIn, signOut } from 'next-auth/react'

export default function Component() {
  const { data: session } = useSession()
  
  if (session) {
    return (
      <>
        Signed in as {session.user.email} <br />
        <button onClick={() => signOut()}>Sign out</button>
      </>
    )
  }
  return (
    <>
      Not signed in <br />
      <button onClick={() => signIn()}>Sign in</button>
    </>
  )
}
```

## Performance Optimization

### Image Optimization
```tsx
import Image from 'next/image'

export default function Page() {
  return (
    <Image
      src="/profile.png"
      width={500}
      height={500}
      alt="Profile picture"
      priority // Load image with high priority
    />
  )
}
```

### Font Optimization
```tsx
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export default function Layout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}
```

### Script Optimization
```tsx
import Script from 'next/script'

export default function Page() {
  return (
    <>
      <Script src="https://example.com/script.js" />
      <Script
        id="analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            gtag('config', 'GA_MEASUREMENT_ID');
          `,
        }}
      />
    </>
  )
}
```

## Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

### Static Export
```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
}

module.exports = nextConfig
```

```bash
# Build and export
npm run build
```

### Docker
```dockerfile
FROM node:18-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

## Testing

### Jest Setup
```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom
```

```javascript
// jest.config.js
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleDirectories: ['node_modules', '<rootDir>/'],
  testEnvironment: 'jest-environment-jsdom',
}

module.exports = createJestConfig(customJestConfig)
```

### Example Tests
```tsx
// __tests__/page.test.tsx
import { render, screen } from '@testing-library/react'
import Home from '../app/page'
 
describe('Home', () => {
  it('renders a heading', () => {
    render(<Home />)
 
    const heading = screen.getByRole('heading', {
      name: /hello, next\.js!/i,
    })
 
    expect(heading).toBeInTheDocument()
  })
})
```

## Swing Trading Agent Integration

For the swing trading agent, Next.js provides:

### Three-Panel Layout
```tsx
// app/page.tsx
export default function TradingDashboard() {
  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Left Panel - Ticker Management */}
      <div className="w-1/5 p-4 bg-gray-800">
        <h2 className="text-lg font-semibold mb-4">Tickers</h2>
        {/* Ticker input and list */}
      </div>
      
      {/* Center Panel - Analysis */}
      <div className="w-3/5 p-4">
        <div className="space-y-6">
          {/* Weekly Analysis */}
          <div className="bg-gray-800 p-4 rounded">
            <h3>Weekly Analysis</h3>
            {/* Analysis content */}
          </div>
          
          {/* Daily Analysis */}
          <div className="bg-gray-800 p-4 rounded">
            <h3>Daily Analysis</h3>
            {/* Analysis content */}
          </div>
          
          {/* Intraday Analysis */}
          <div className="bg-gray-800 p-4 rounded">
            <h3>Intraday Analysis</h3>
            {/* Analysis content */}
          </div>
        </div>
      </div>
      
      {/* Right Panel - Reports */}
      <div className="w-1/5 p-4 bg-gray-800">
        <h2 className="text-lg font-semibold mb-4">Reports</h2>
        {/* Reports list */}
      </div>
    </div>
  )
}
```

### API Integration
```tsx
// lib/api.ts
export async function analyzeStock(request: AnalysisRequest) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })
  
  if (!response.ok) {
    throw new Error('Analysis failed')
  }
  
  return response.json()
}
```

### State Management
```tsx
'use client'
import { useState, useEffect } from 'react'

export default function TradingApp() {
  const [loadedTickers, setLoadedTickers] = useState(new Map())
  const [reports, setReports] = useState([])
  const [activeAnalyses, setActiveAnalyses] = useState(new Map())
  
  // State management functions
  const loadTickerData = async (ticker: string) => {
    // Implementation
  }
  
  const generateReport = async (ticker: string, timeframe: string) => {
    // Implementation
  }
  
  return (
    // UI components
  )
}
```

## Examples and Templates

Next.js provides many examples for different use cases:

```bash
# Trading/Finance related examples
npx create-next-app --example with-mongodb
npx create-next-app --example with-redis  
npx create-next-app --example api-routes-apollo-server-and-client
npx create-next-app --example with-tailwindcss
```

## Resources

- **Official Documentation**: https://nextjs.org/docs
- **GitHub Repository**: https://github.com/vercel/next.js
- **Learn Next.js**: https://nextjs.org/learn
- **Examples**: https://github.com/vercel/next.js/tree/canary/examples
- **Community**: https://github.com/vercel/next.js/discussions

Next.js is perfectly suited for building the swing trading agent frontend with its App Router, built-in API routes, and excellent integration with Tailwind CSS for styling.