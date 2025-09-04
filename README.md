# BrainCloud Backend

Personal life management and journaling application backend API.

## Setup

1. Create PostgreSQL database named `bc`
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and update with your values
4. Initialize database: `npm run db:reset`
5. Start development server: `npm run dev`

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `NEWS_API_KEY`: API key from https://newsapi.org
- `EXCHANGE_API_KEY`: API key from https://www.exchangerate-api.com
- `CRYPTO_API_KEY`: API key from https://docs.coingecko.com/reference/setting-up-your-api-key
- `MAPBOX_ACCESS_TOKEN`: Mapbox access token for map features
- `FINNHUB_API_KEY`: API key from https://finnhub.io for stock data
