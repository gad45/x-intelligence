# TwelveData API Documentation

**Base URL**: https://api.twelvedata.com/  
**Official Documentation**: https://twelvedata.com/docs/  
**API Version**: Latest  
**Supported Formats**: JSON, CSV

## Overview

TwelveData provides comprehensive financial market data API covering stocks, forex, cryptocurrencies, and ETFs. The API offers real-time and historical data with extensive technical indicators and fundamental data.

## Authentication

All API requests require an API key parameter:

```http
https://api.twelvedata.com/time_series?symbol=AAPL&interval=1min&apikey=YOUR_API_KEY
```

### Getting API Key
1. Sign up at https://twelvedata.com/
2. Choose appropriate plan (Free, Basic, Pro, etc.)
3. Get your API key from the dashboard

## Core Endpoints

### Time Series Data

#### Basic Time Series
```http
GET https://api.twelvedata.com/time_series?symbol=AAPL&interval=1day&outputsize=30&apikey=demo
```

**Parameters:**
- `symbol` (required): Stock symbol (e.g., AAPL, MSFT, TSLA)
- `interval` (required): Time interval
  - Intraday: 1min, 5min, 15min, 30min, 45min, 1h, 2h, 4h
  - Daily+: 1day, 1week, 1month
- `outputsize` (optional): Number of data points (default: 5000, max: 5000)
- `start_date` (optional): Start date in YYYY-MM-DD format
- `end_date` (optional): End date in YYYY-MM-DD format
- `timezone` (optional): Timezone for data (e.g., "America/New_York")
- `format` (optional): Response format (JSON, CSV)

#### Response Format
```json
{
  "meta": {
    "symbol": "AAPL",
    "interval": "1day",
    "currency": "USD",
    "exchange_timezone": "America/New_York",
    "exchange": "NASDAQ",
    "mic_code": "XNAS",
    "type": "Common Stock"
  },
  "values": [
    {
      "datetime": "2023-12-01",
      "open": "189.84000",
      "high": "190.32000",
      "low": "188.19000",
      "close": "189.37000",
      "volume": "40714051"
    }
  ],
  "status": "ok"
}
```

### Real-time Price Data

#### Current Quote
```http
GET https://api.twelvedata.com/quote?symbol=AAPL&apikey=demo
```

#### Multiple Symbols
```http
GET https://api.twelvedata.com/quote?symbol=AAPL,MSFT,GOOGL&apikey=demo
```

## Technical Indicators

### Moving Averages

#### Simple Moving Average (SMA)
```http
GET https://api.twelvedata.com/sma?symbol=AAPL&interval=1min&time_period=20&apikey=demo
```

#### Exponential Moving Average (EMA)
```http
GET https://api.twelvedata.com/ema?symbol=AAPL&interval=1min&time_period=20&apikey=demo
```

#### Weighted Moving Average (WMA)
```http
GET https://api.twelvedata.com/wma?symbol=AAPL&interval=1min&time_period=20&apikey=demo
```

#### Bollinger Bands
```http
GET https://api.twelvedata.com/bbands?symbol=AAPL&interval=1min&time_period=20&apikey=demo
```

### Momentum Indicators

#### RSI (Relative Strength Index)
```http
GET https://api.twelvedata.com/rsi?symbol=AAPL&interval=1min&time_period=14&apikey=demo
```

#### MACD (Moving Average Convergence Divergence)
```http
GET https://api.twelvedata.com/macd?symbol=AAPL&interval=1min&apikey=demo
```

#### Stochastic Oscillator
```http
GET https://api.twelvedata.com/stoch?symbol=AAPL&interval=1min&apikey=demo
```

#### Williams %R
```http
GET https://api.twelvedata.com/willr?symbol=AAPL&interval=1min&time_period=14&apikey=demo
```

#### CCI (Commodity Channel Index)
```http
GET https://api.twelvedata.com/cci?symbol=AAPL&interval=1min&time_period=20&apikey=demo
```

### Volume Indicators

#### On Balance Volume (OBV)
```http
GET https://api.twelvedata.com/obv?symbol=AAPL&interval=1min&apikey=demo
```

#### Volume Weighted Average Price (VWAP)
```http
GET https://api.twelvedata.com/vwap?symbol=AAPL&interval=1min&apikey=demo
```

#### Money Flow Index (MFI)
```http
GET https://api.twelvedata.com/mfi?symbol=AAPL&interval=1min&time_period=14&apikey=demo
```

### Trend Indicators

#### ADX (Average Directional Index)
```http
GET https://api.twelvedata.com/adx?symbol=AAPL&interval=1min&time_period=14&apikey=demo
```

#### Aroon
```http
GET https://api.twelvedata.com/aroon?symbol=AAPL&interval=1min&time_period=14&apikey=demo
```

#### Parabolic SAR
```http
GET https://api.twelvedata.com/sar?symbol=AAPL&interval=1min&apikey=demo
```

### Volatility Indicators

#### Average True Range (ATR)
```http
GET https://api.twelvedata.com/atr?symbol=AAPL&interval=1min&time_period=14&apikey=demo
```

#### Standard Deviation
```http
GET https://api.twelvedata.com/stddev?symbol=AAPL&interval=1min&time_period=20&apikey=demo
```

## Swing Trading Specific Usage

### Weekly Data (30 periods)
```http
GET https://api.twelvedata.com/time_series?symbol=AAPL&interval=1week&outputsize=30&apikey=YOUR_API_KEY
```

### Daily Data (30 periods)
```http
GET https://api.twelvedata.com/time_series?symbol=AAPL&interval=1day&outputsize=30&apikey=YOUR_API_KEY
```

### Intraday Data (100 periods)
```http
GET https://api.twelvedata.com/time_series?symbol=AAPL&interval=1h&outputsize=100&apikey=YOUR_API_KEY
```

### Python Integration Example

```python
import httpx
import json
from datetime import datetime, timedelta

class TwelveDataService:
    BASE_URL = "https://api.twelvedata.com/time_series"
    
    def __init__(self, api_key: str):
        self.api_key = api_key
    
    async def fetch_data(self, ticker: str, interval: str, outputsize: int):
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.BASE_URL,
                params={
                    "symbol": ticker,
                    "interval": interval,
                    "outputsize": outputsize,
                    "format": "JSON",
                    "timezone": "utc",
                    "apikey": self.api_key
                }
            )
            return response.json()
    
    async def fetch_weekly_data(self, ticker: str):
        return await self.fetch_data(ticker, "1week", 30)
    
    async def fetch_daily_data(self, ticker: str):
        return await self.fetch_data(ticker, "1day", 30)
    
    async def fetch_intraday_data(self, ticker: str):
        return await self.fetch_data(ticker, "1h", 100)

# Usage with caching
import redis
from functools import lru_cache

class CachedTwelveDataService:
    BASE_URL = "https://api.twelvedata.com/time_series"
    
    def __init__(self, api_key: str, redis_client=None):
        self.api_key = api_key
        self.cache = redis_client
    
    async def fetch_data(self, ticker: str, interval: str, outputsize: int):
        # Check cache first (5 minute TTL)
        cache_key = f"stock_data:{ticker}:{interval}"
        if self.cache:
            cached = self.cache.get(cache_key)
            if cached:
                return json.loads(cached)
        
        # Fetch from API
        async with httpx.AsyncClient() as client:
            response = await client.get(
                self.BASE_URL,
                params={
                    "symbol": ticker,
                    "interval": interval,
                    "outputsize": outputsize,
                    "format": "JSON",
                    "timezone": "utc",
                    "apikey": self.api_key
                }
            )
            data = response.json()
            
            # Cache for 5 minutes
            if self.cache and "values" in data:
                self.cache.setex(cache_key, 300, json.dumps(data))
            
            return data
```

## Fundamental Data

### Company Profile
```http
GET https://api.twelvedata.com/profile?symbol=AAPL&apikey=demo
```

### Income Statement
```http
GET https://api.twelvedata.com/income_statement?symbol=AAPL&apikey=demo
```

### Balance Sheet
```http
GET https://api.twelvedata.com/balance_sheet?symbol=AAPL&apikey=demo
```

### Cash Flow
```http
GET https://api.twelvedata.com/cash_flow?symbol=AAPL&apikey=demo
```

### Earnings
```http
GET https://api.twelvedata.com/earnings?symbol=AAPL&apikey=demo
```

### Dividends
```http
GET https://api.twelvedata.com/dividends?symbol=AAPL&apikey=demo
```

## Market Data

### Market Cap
```http
GET https://api.twelvedata.com/market_cap?symbol=AAPL&apikey=demo
```

### Analyst Ratings
```http
GET https://api.twelvedata.com/analyst_ratings/us_equities?symbol=AAPL&apikey=demo
```

### Recommendations
```http
GET https://api.twelvedata.com/recommendations?symbol=AAPL&apikey=demo
```

### Insider Transactions
```http
GET https://api.twelvedata.com/insider_transactions?symbol=AAPL&apikey=demo
```

### Institutional Holders
```http
GET https://api.twelvedata.com/institutional_holders?symbol=AAPL&apikey=demo
```

## ETF Data

### ETF List
```http
GET https://api.twelvedata.com/etfs?apikey=demo
```

### ETF Details
```http
GET https://api.twelvedata.com/etfs/world?symbol=IVV&apikey=demo
```

### ETF Composition
```http
GET https://api.twelvedata.com/etfs/world/composition?symbol=IVV&apikey=demo
```

### ETF Performance
```http
GET https://api.twelvedata.com/etfs/world/performance?symbol=IVV&apikey=demo
```

## Mutual Funds

### Mutual Fund Data
```http
GET https://api.twelvedata.com/mutual_funds/world?symbol=FUND_SYMBOL&apikey=demo
```

### Fund Summary
```http
GET https://api.twelvedata.com/mutual_funds/world/summary?symbol=FUND_SYMBOL&apikey=demo
```

### Fund Performance
```http
GET https://api.twelvedata.com/mutual_funds/world/performance?symbol=FUND_SYMBOL&apikey=demo
```

## Reference Data

### Symbol Search
```http
GET https://api.twelvedata.com/symbol_search?symbol=apple&apikey=demo
```

### Stocks List
```http
GET https://api.twelvedata.com/stocks?apikey=demo
```

### Forex Pairs
```http
GET https://api.twelvedata.com/forex_pairs?apikey=demo
```

### Cryptocurrencies
```http
GET https://api.twelvedata.com/cryptocurrencies?apikey=demo
```

### Technical Indicators List
```http
GET https://api.twelvedata.com/technical_indicators?apikey=demo
```

## Error Handling

### Common Error Responses

#### Invalid API Key (401)
```json
{
  "code": 401,
  "message": "Invalid API key. Please check your API key and try again.",
  "status": "error"
}
```

#### Rate Limit Exceeded (429)
```json
{
  "code": 429,
  "message": "API rate limit exceeded. Please wait and try again.",
  "status": "error"
}
```

#### Symbol Not Found (400)
```json
{
  "code": 400,
  "message": "Symbol not found. Please check the symbol and try again.",
  "status": "error"
}
```

#### No Data Available (400)
```json
{
  "code": 400,
  "message": "No data available for the requested parameters.",
  "status": "error"
}
```

### Python Error Handling

```python
async def safe_fetch_data(self, ticker: str, interval: str, outputsize: int):
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(
                self.BASE_URL,
                params={
                    "symbol": ticker,
                    "interval": interval,
                    "outputsize": outputsize,
                    "format": "JSON",
                    "timezone": "utc",
                    "apikey": self.api_key
                }
            )
            response.raise_for_status()
            data = response.json()
            
            # Check for API errors
            if data.get("status") == "error":
                raise Exception(f"API Error: {data.get('message', 'Unknown error')}")
            
            # Check for data availability
            if "values" not in data or not data["values"]:
                raise Exception(f"No data available for {ticker}")
            
            return data
            
    except httpx.TimeoutException:
        raise Exception(f"Request timeout for {ticker}")
    except httpx.HTTPStatusError as e:
        raise Exception(f"HTTP {e.response.status_code}: {e.response.text}")
    except json.JSONDecodeError:
        raise Exception("Invalid JSON response from API")
    except Exception as e:
        raise Exception(f"Error fetching data for {ticker}: {str(e)}")
```

## Rate Limits

### Free Tier
- 800 API calls/day
- 8 API calls/minute
- No real-time data

### Basic Plan
- 5,000 API calls/day
- 5 API calls/minute
- Real-time data included

### Pro Plan
- 50,000 API calls/day
- 60 API calls/minute
- Real-time data included

### Enterprise
- Custom limits
- Dedicated support

## Best Practices

### 1. Caching
- Cache responses for 5 minutes to reduce API calls
- Use Redis or in-memory cache
- Cache based on symbol and interval

### 2. Rate Limiting
- Implement exponential backoff for rate limit errors
- Monitor API usage
- Use batch requests when possible

### 3. Error Handling
- Always check response status
- Handle network timeouts gracefully
- Validate data before processing

### 4. Data Validation
- Check for missing or incomplete data
- Validate timestamp formats
- Handle market closure periods

### 5. Symbol Management
- Use proper symbol formats (e.g., AAPL, not Apple)
- Handle different asset classes appropriately
- Validate symbols before making requests

## WebSocket Support

TwelveData also provides WebSocket connections for real-time data streaming:

```javascript
const ws = new WebSocket('wss://ws.twelvedata.com/v1/quotes/price?apikey=YOUR_API_KEY');

ws.onopen = function(event) {
    ws.send(JSON.stringify({
        action: 'subscribe',
        params: {
            symbols: 'AAPL,MSFT,GOOGL'
        }
    }));
};

ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    console.log(data);
};
```

## Pricing Tiers

### Free
- $0/month
- 800 calls/day
- End-of-day data only

### Basic
- $8/month
- 5,000 calls/day
- Real-time data

### Pro
- $29/month
- 50,000 calls/day
- Real-time data
- Extended history

### Enterprise
- Custom pricing
- Unlimited calls
- Dedicated support
- Custom endpoints

## Support and Resources

- **Documentation**: https://twelvedata.com/docs/
- **Support**: support@twelvedata.com
- **Status Page**: https://status.twelvedata.com/
- **Community**: GitHub discussions and Stack Overflow

## Integration with Swing Trading Agent

The TwelveData API is perfectly suited for swing trading analysis with its comprehensive technical indicators and multi-timeframe support. The API provides all the necessary data points for the three timeframes used in the swing trading agent:

1. **Weekly data** (1week interval, 30 periods)
2. **Daily data** (1day interval, 30 periods)  
3. **Intraday data** (1h interval, 100 periods)

The extensive technical indicator support allows for sophisticated analysis without requiring additional calculations, making it ideal for feeding data to the Claude Code SDK for trading analysis.