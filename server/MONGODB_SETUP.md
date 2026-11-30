# MongoDB setup notes

## 1. Start MongoDB

Use a local MongoDB server or create a MongoDB Atlas cluster. The default local database address is already shown in `.env.example`:

```text
mongodb://127.0.0.1:27017/stylefit
```

For Atlas, replace `MONGODB_URI` in your private `.env` file with the connection string from your cluster. Do not commit `.env` or put database credentials into frontend code.

## 2. Configure the server

Copy `.env.example` to `.env`, then set `PORT`, `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CUSTOMER_NAME`, `CUSTOMER_EMAIL`, `CUSTOMER_PASSWORD`, and `JWT_SECRET`. The server loads `.env` from the `server/` folder and will not start listening until MongoDB connects.

```powershell
cd server
npm install
npm run dev
```

## 3. Import the existing JSON data

The JSON files in `data/` are retained as seed data. Once MongoDB is running and `.env` has a working URI, import or update those records with:

```powershell
npm run seed
```

The seed script uses MongoDB upserts keyed by collection/dress `id`, size `size`, and fitting-session `id`. It also creates or updates admin and customer accounts with bcrypt password hashes. Re-running it updates matching records and inserts missing records; it does not delete records that are only in MongoDB.


## Admin password and JWT

The admin password in `.env` is used only by the seed script. `npm run seed` hashes it with bcrypt (12 salt rounds) and stores the hash in the MongoDB `admins` collection. The plain password is not stored in MongoDB or returned by API responses. Re-running the seed script updates that admin record to match the values currently in `.env`.

Use the values you set in `server/.env` when signing in:

```text
Email: <ADMIN_EMAIL from server/.env>
Password: <ADMIN_PASSWORD from server/.env>
```

Set a unique admin email and strong password in the private `server/.env` file, and use a long, random `JWT_SECRET` before deployment. `POST /api/admin/login` returns an HS256 JWT that expires after eight hours. Send it as `Authorization: Bearer <token>` to protected `/api/admin/*` endpoints.
## MongoDB organization

- `src/config/database.js` owns connect/disconnect logic.
- `src/models/` defines Mongoose schemas and model collection access.
- `src/services/` runs queries through the models while keeping HTTP concerns out of storage code.
- `scripts/seedDatabase.js` imports the separate JSON module files into their matching MongoDB models.

Collections use explicit `id` values so existing API URLs such as `/api/dresses/slip` stay the same. Mongoose also maintains its internal `_id` field.
