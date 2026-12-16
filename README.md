# Alzmam Store

Arabic ecommerce storefront with a Next.js frontend, Express and MongoDB API, product catalog management, customer accounts, and order administration.

## Local development

Requirements: Node.js 20 or newer, MongoDB, and a Resend API key used for account email.

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, the three independent secrets, and `RESEND_API_KEY`. Set `RESEND_FROM` to a sender address on a verified Resend domain for production; it defaults to `onboarding@resend.dev` for development.
2. In `backend`, run `npm ci` and `npm run dev`.
3. Copy `frontend/.env.example` to `frontend/.env` and set `NEXT_PUBLIC_API_URL` if the API is not at `http://localhost:4000/api`.
4. In `frontend`, run `npm ci` and `npm run dev`.

The API listens on port 4000 by default. The frontend listens on port 3000.

## Production deployment

Deploy the frontend and API as separate Node.js services, or use a host that supports both. Use HTTPS on both services and configure these values in the hosting provider's secret/environment settings:

Install only runtime dependencies for the API with `npm ci --omit=dev`, then start it with `npm start`.

### API service

- `NODE_ENV=production`
- `PORT` supplied by the host
- `MONGO_URI` for a production MongoDB database with network access restricted to the API host
- Unique, random values of at least 32 bytes for `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, and `COOKIE_SECRET`; the access and refresh token secrets must differ
- `FRONTEND_URL` set to the exact public frontend origin (comma-separated origins are supported)
- `PASSWORD_RESET_URL` set to the full frontend reset-password URL
- `RESEND_API_KEY` and, optionally, `RESEND_FROM` (a sender on a verified Resend domain)
- `TRUST_PROXY` set to the number of trusted reverse proxies in front of the API

Create a first admin with `npm run make-admin` in `backend`, using the production environment and only after the database is configured.

### Frontend service

- `NEXT_PUBLIC_API_URL` set to the public API URL ending in `/api` at build time
- Build with `npm ci && npm run build`, then start with `npm start`

### Before opening the store

- Configure a persistent shared volume for `backend/uploads` and back it up. Product images, section banners, and order attachments are stored on the API filesystem; ephemeral disks lose uploads on restart, and multiple API instances need shared storage. For horizontal scaling, migrate uploads to object storage.
- Confirm the production frontend origin is allowed by the API and that authentication cookies work over HTTPS.
- Configure MongoDB backups, alerts, and a restore procedure. Production disables automatic index creation; apply model index changes through a planned database migration.
- Submit a test order, verify email delivery and password recovery, and confirm the admin account and image uploads before accepting customers.
- Set up an external search index such as MongoDB Atlas Search before the catalog grows substantially. Current substring search is bounded and rate-limited, but MongoDB regex searches can scan catalog records.

## Catalog API

`GET /api/products` accepts `q`, `section`, `sort`, `page`, and `limit`. Results are filtered and sorted by the API, with a maximum page size of 48 and a `pagination` object containing the current page, page count, and total result count. Supported sort values are `recommended`, `price-asc`, `price-desc`, and `name`.

Do not commit `.env` files or production secrets.
