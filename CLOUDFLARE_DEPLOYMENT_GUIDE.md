# Cloudflare Workers, Cloudflare D1 & S3 / R2 Deployment Guide

This guide explains how to run **Serendib Journeys** locally on Cloudflare Workers and deploy it to Cloudflare's edge network using **Cloudflare D1 (Database)** and **S3 / Cloudflare R2 (Object Storage)**.

---

## 1. Architecture Overview

- **Framework**: [vinext](https://github.com/cloudflare/vinext) (Next.js App Router on Vite + Cloudflare Workers runtime).
- **Edge Database**: **Cloudflare D1** (Serverless SQLite database distributed across Cloudflare's edge locations) managed with [Drizzle ORM](https://orm.drizzle.team/docs/get-started/d1-new).
- **Object Storage**:
  - **Cloudflare R2** (Native S3-compatible bucket, zero egress fees, bound to Worker as `env.BUCKET`).
  - **AWS S3 / S3-compatible API** (Optional external storage supported via AWS SigV4 credentials).
- **Deployment Tool**: Cloudflare Wrangler CLI (`wrangler.json`).

---

## 2. Quick Start: Local Development

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Generate and Apply Local Database Migrations
Generate SQL schema migrations using Drizzle Kit:
```bash
pnpm run db:generate
```

Apply migrations to your local Cloudflare D1 database:
```bash
pnpm run db:migrate:local
```

Seed initial sample bookings:
```bash
pnpm run db:seed
```

### 3. Build & Preview on Cloudflare Workers Locally
Build the application and start the local Worker preview:
```bash
pnpm run build
pnpm start
```
The Worker runs locally on `http://127.0.0.1:8787` with simulated D1 database and R2 bucket storage in `.wrangler/state`.

---

## 3. Production Cloudflare Deployment (Step-by-Step)

### Step 1: Log in to Cloudflare CLI
Authenticate Wrangler with your Cloudflare account:
```bash
npx wrangler login
```

### Step 2: Create a Cloudflare D1 Database
Create your production D1 database:
```bash
npx wrangler d1 create serendib-d1
```
The command will print output similar to:
```text
[[d1_databases]]
binding = "DB"
database_name = "serendib-d1"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

Copy the generated `database_id` into your `wrangler.json`:
```json
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "serendib-d1",
    "database_id": "YOUR_ACTUAL_D1_DATABASE_ID_HERE",
    "migrations_dir": "./drizzle"
  }
]
```

### Step 3: Create a Cloudflare R2 Bucket
Create your production object storage bucket:
```bash
npx wrangler r2 bucket create serendib-bucket
```
In `wrangler.json`, ensure your R2 bucket name matches:
```json
"r2_buckets": [
  {
    "binding": "BUCKET",
    "bucket_name": "serendib-bucket"
  }
]
```

### Step 4: Apply Database Migrations to Remote D1
Run your schema migrations against the remote Cloudflare D1 database:
```bash
pnpm run db:migrate:remote
```

*(Optional)* Seed sample bookings to the remote database:
```bash
node scripts/seed-db.mjs --remote
```

### Step 5: Deploy to Cloudflare Workers
Deploy the application with a single command:
```bash
pnpm run deploy
```
Wrangler will build your Next.js application, bundle edge assets into Cloudflare Workers with Assets, bind your D1 database and R2 bucket, and print the live URL (e.g., `https://serendib-journeys-prototype.<your-subdomain>.workers.dev`).

---

## 4. Object Storage: Cloudflare R2 vs AWS S3

The application includes a unified storage service in [`lib/storage.ts`](file:///home/aloka/Downloads/serendib-journeys-prototype-source/serendib-journeys-prototype/lib/storage.ts) that supports **both** Cloudflare R2 and AWS S3.

### Option A: Cloudflare R2 (Recommended)
- **Zero configuration**: Automatically bound via `"binding": "BUCKET"` in `wrangler.json`.
- **Zero egress bandwidth fees**.
- Sub-millisecond latency within Cloudflare Workers.

### Option B: AWS S3 or R2 via S3 API
If you prefer using an external AWS S3 bucket, set the following environment secrets in Cloudflare Workers:
```bash
npx wrangler secret put S3_ACCESS_KEY_ID
npx wrangler secret put S3_SECRET_ACCESS_KEY
npx wrangler secret put S3_BUCKET
npx wrangler secret put S3_REGION
# Optional: custom endpoint (for MinIO, Wasabi, or Cloudflare R2 S3 API)
npx wrangler secret put S3_ENDPOINT
```

---

## 5. API Endpoints

| Method | Route | Description | Storage / DB |
|---|---|---|---|
| `GET` | `/api/status` | Reports connectivity of Cloudflare D1, table row counts, and active storage backend. | D1 & R2/S3 |
| `GET` | `/api/bookings` | Returns all journey bookings (ordered newest first). | Cloudflare D1 |
| `POST` | `/api/bookings` | Creates a new booking, generates reference `SJ-XXXX`, and stores it in D1. | Cloudflare D1 |
| `POST` | `/api/upload` | Uploads a file (`multipart/form-data`) to the bucket and logs metadata. | S3 / R2 & D1 |
| `GET` | `/api/upload` | Lists files stored in the bucket. | S3 / R2 |
| `GET` | `/api/files/:key+` | Downloads or serves an object from S3 / R2 with proper `Content-Type`. | S3 / R2 |
| `DELETE` | `/api/files/:key+` | Deletes an object from storage and removes metadata from D1. | S3 / R2 & D1 |

---

## 6. Admin & Testing Features

1. **Live Booking Form (`/booking`)**:
   - Submitting Step 3 posts to `/api/bookings`.
   - Records the enquiry directly into Cloudflare D1.
   - Shows the generated booking reference code and confirmation state.

2. **Admin Dashboard (`/admin`)**:
   - Displays real-time bookings loaded from Cloudflare D1.
   - Shows **Cloudflare D1: Connected** and **Storage: cloudflare-r2** status badges.
   - Includes a **Storage & S3** management tab where you can upload documents/images to the bucket, view/download them, and delete them.

---

## 7. Useful Diagnostic Commands

```bash
# Check status of local or remote D1 database
npx wrangler d1 info serendib-d1

# Run SQL query on local D1 database
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --command "SELECT count(*) FROM bookings;"

# Run SQL query on remote production D1 database
npx wrangler d1 execute serendib-d1 --command "SELECT count(*) FROM bookings;"

# List files in remote Cloudflare R2 bucket
npx wrangler r2 object list serendib-bucket
```
