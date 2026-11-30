# StyleFit API

This folder contains the Express API. The first version reads and writes JSON files so the request flow is easy to follow. Each service uses `src/utils/jsonFileStore.js` to read module data from `data/`.

## Start the API

```powershell
cd server
npm install
npm run dev
```

The default address is `http://localhost:5000`. Copy `.env.example` to `.env`, set private admin and customer credentials, and keep `.env` private. Run `npm run seed` after MongoDB is available to create the accounts; passwords are stored as bcrypt hashes. Customer sign-in uses `POST /api/auth/login`, and the client checks sessions with `GET /api/auth/session`.

## Folder guide

- `server.js` loads environment settings and starts listening for requests.
- `src/app.js` creates the Express app, registers middleware, and mounts the API modules.
- `src/routes/` maps HTTP methods and URL paths to controller functions.
- `src/controllers/` checks request input and returns HTTP responses.
- `src/services/` contains the data and fitting logic. Services are the place to replace JSON storage with MongoDB later.
- `src/utils/jsonFileStore.js` is the small JSON storage layer used by services.
- `src/middleware/` handles admin authorization, unknown routes, and unexpected errors.
- `data/` stores each module's data in its own JSON file.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check whether the API is running |
| GET | `/api/collections` | List boutique collections |
| GET | `/api/collections/:collectionId` | Get one collection |
| GET | `/api/dresses` | List fitting-room dresses |
| GET | `/api/dresses/:dressId` | Get one dress |
| GET | `/api/sizes` | List the body size chart |
| POST | `/api/sizes/recommend` | Recommend a size for a dress and measurements |
| POST | `/api/sizes/fit-check` | Compare a selected size with body measurements |
| POST | `/api/fitting-sessions` | Save a fitting session to JSON |
| POST | `/api/auth/login` | Sign in and receive a customer bearer token |
| GET | `/api/auth/session` | Validate the signed-in customer session |
| POST | `/api/admin/login` | Sign in and receive an admin bearer token |
| GET | `/api/admin/overview` | Protected summary counts |
| GET | `/api/admin/fitting-sessions` | Protected list of fitting sessions |
| GET | `/api/admin/fitting-sessions/:sessionId` | Protected details for one session |
| PATCH | `/api/admin/fitting-sessions/:sessionId` | Protected session update |
| DELETE | `/api/admin/fitting-sessions/:sessionId` | Protected session delete |
### Recommend a size

Send JSON to `POST /api/sizes/recommend`:

```json
{
  "dressId": "slip",
  "measurements": { "bust": 88, "waist": 70, "hips": 94 }
}
```

### Check fit

Send JSON to `POST /api/sizes/fit-check`:

```json
{
  "dressId": "slip",
  "size": "M",
  "measurements": { "bust": 88, "waist": 70, "hips": 94 }
}
```

### Save a fitting session

Send JSON to `POST /api/fitting-sessions`:

```json
{
  "dressId": "slip",
  "size": "M",
  "color": "Champagne",
  "measurements": { "height": 165, "bust": 88, "waist": 70, "hips": 94 }
}
```

Most successful responses wrap returned data in a `data` property. Errors include a readable `message`.


## Admin sign-in and protected routes

Admin credentials are configured only in the server environment. Copy `.env.example` to `.env`, set a unique `ADMIN_EMAIL` and strong `ADMIN_PASSWORD`, and keep `.env` private. The seed script hashes the password before storing it in MongoDB.

Sign in with `POST /api/admin/login` and JSON:

```json
{
  "email": "<ADMIN_EMAIL from server/.env>",
  "password": "<ADMIN_PASSWORD from server/.env>"
}
```

The response contains a signed bearer token. Send it with protected requests in the `Authorization` header:

```text
Authorization: Bearer YOUR_TOKEN
```

`src/routes/adminRoutes.js` registers the public login route first, then calls `router.use(requireAdmin)`. That middleware checks the token signature and expiration before any admin route below it can run. Fitting session records include body measurements, so reading and changing saved sessions is available only under `/api/admin`. Creating a fitting session through `POST /api/fitting-sessions` remains available to the fitting-room client.
## Replacing JSON storage with MongoDB later

Keep the routes and controllers as they are. Replace the read/write implementation in `src/services/` with MongoDB model calls. The controllers already call services, so the HTTP layer does not need to know where the data is stored.
