# BloodLife

BloodLife is a blood-donation community app built with React, Vite, Express, and MongoDB. Donors can register and maintain a private profile, search available donors by blood group and location, and authenticated users can submit and view blood requests.

## Live deployment

[Open BloodLife on Vercel](https://bloodlife-delta.vercel.app/)

## Requirements

- Node.js 20 or newer
- MongoDB (local or hosted)

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`, set `MONGODB_URI`, and replace `JWT_SECRET` with a long, random value. To enable email, configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, and `EMAIL_PASS`. For Gmail, use an app password, not your account password. Set `APP_BASE_URL` to the public frontend URL used in email links.

3. Start the API server in one terminal:

   ```sh
   npm run server
   ```

4. Start the Vite app in another terminal:

   ```sh
   npm run dev
   ```

   Open the local URL printed by Vite. Its development server proxies `/api` requests to Express on port 4000.

## Production

Build the React app and run the Express server:

```sh
npm run build
npm start
```

The Express server serves the production build and the API from the same origin. Set `PORT`, `MONGODB_URI`, and `JWT_SECRET` in the deployment environment. If the server is behind a trusted reverse proxy, set `TRUST_PROXY_HOPS` to the exact number of proxy hops so IP-based limits use the client IP safely; leave it at `0` when directly exposed.

### Deploying to Vercel

The Vercel function in `api/[...path].js` routes `/api/*` requests to the Express API. Configure `MONGODB_URI` with a reachable MongoDB connection string and `JWT_SECRET` with a long random value in the Vercel project's environment variables, then redeploy. `MONGODB_DB` and `TRUST_PROXY_HOPS` are optional. The health endpoint is available at `/api/health`; data-backed endpoints require the database configuration.

## API

- `POST /api/auth/register` — create a donor account
- `POST /api/auth/login` — authenticate and return a signed session token
- `GET /api/auth/me` — get the current account (`Authorization: Bearer <token>`)
- `GET /api/donors?bloodGroup=O%2B&district=Kollam` — search available donors (never returns donor contact details)
- `GET /api/donors/me` — view your own donor profile (`Authorization: Bearer <token>`)
- `PATCH /api/donors/me` — update your own donor profile
- `GET /api/blood-requests` — list active requests (authenticated)
- `GET /api/blood-requests/:requestId` — view a request (authenticated)
- `POST /api/blood-requests` — submit a blood request (authenticated)
- `POST /api/appointments` — submit an appointment request
- `GET /api/health` — API health check

The `User` collection holds authentication data; each donor profile is stored in the linked `Donor` collection. Existing accounts without donor profiles can sign in and complete their profile from **My Profile**. Donor contact numbers and email addresses are visible only to the authenticated donor, not in public search results.

Welcome emails and blood-request notifications run asynchronously and are recorded in the `EmailNotification` collection. A match is sent only for an active request in Kollam, to available Kollam donors with the same blood group who opted in to email notifications. A unique index prevents duplicate request notifications. Missing or failing SMTP configuration is recorded as a failed delivery and does not undo account or request creation. Notification delivery is best-effort; review server logs and `EmailNotification` status for delivery failures.

## Abuse protections

Registration is limited to 5 attempts per IP per hour, login to 10 attempts per IP per 15 minutes, and blood-request/appointment submissions to 5 per IP per hour. Those public forms also include a hidden honeypot field; filled honeypots are rejected. Request bodies are limited to 20 KB, and Helmet adds standard HTTP security headers.

Rate limits use an in-memory store, so they reset when the server restarts and are not shared across multiple server instances. For a scaled deployment, configure a shared rate-limit store. These checks reduce common automated abuse but cannot stop distributed bots; stronger CAPTCHA verification requires a provider and server-side secret.
