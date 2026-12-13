# BloodLife

BloodLife is a blood-donation community app built with React, Vite, Express, and MongoDB. Donors can register, people can search donors by blood group and city, and visitors can submit blood requests or appointment requests.

## Requirements

- Node.js 20 or newer
- MongoDB (local or hosted)

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`, then set `MONGODB_URI` and replace `JWT_SECRET` with a long, random value.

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

The Express server serves the production build and the API from the same origin. Set `PORT`, `MONGODB_URI`, and `JWT_SECRET` in the deployment environment.

## API

- `POST /api/auth/register` — create a donor account
- `POST /api/auth/login` — authenticate and return a signed session token
- `GET /api/auth/me` — get the current account (`Authorization: Bearer <token>`)
- `GET /api/donors?bloodType=O%2B&city=Kochi` — search donor profiles
- `POST /api/blood-requests` — submit a blood request
- `POST /api/appointments` — submit an appointment request
- `GET /api/health` — API health check

Donor search intentionally returns only a donor's name, blood group, and city; account email addresses and password hashes are not included.
