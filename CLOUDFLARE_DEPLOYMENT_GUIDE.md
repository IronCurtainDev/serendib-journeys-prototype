# How to Deploy ("Plant") Serendib Journeys in Cloudflare

This guide walks you step-by-step through deploying this project to **Cloudflare Workers** with **Cloudflare D1 (Database)** and **Cloudflare R2 / S3 (Object Storage)**.

---

## 1. Prerequisites & Account Setup

1. **Cloudflare Account**: Sign up for free at [dash.cloudflare.com](https://dash.cloudflare.com/) if you haven't already.
2. **Node.js & pnpm**: Node.js `>=22.13.0` and `pnpm` installed on your machine.
3. **Log in to Wrangler CLI**:
   Run the following in your terminal to authenticate your local environment with Cloudflare:
   ```bash
   npx wrangler login
   ```
   A browser window will open asking you to authorize Wrangler. Click **Allow**.

4. **Locate your Cloudflare Account ID**:
   - Go to [dash.cloudflare.com](https://dash.cloudflare.com/).
   - Click on **Workers & Pages** in the left sidebar.
   - On the right sidebar, you will see **Account ID**. Copy this value for reference.

---

## 2. Step 1: Create Your Cloudflare D1 Database & R2 Bucket

Before deploying the code, you need to create the database and bucket instances in your Cloudflare account.

### A. Create the D1 Database
In your terminal, run:
```bash
npx wrangler d1 create serendib-d1
```
You will see output resembling:
```text
✅ Successfully created DB 'serendib-d1'!

[[d1_databases]]
binding = "DB"
database_name = "serendib-d1"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### B. Update `wrangler.json` with your real `database_id`
Open [`wrangler.json`](./wrangler.json) and replace `00000000-0000-4000-8000-000000000000` with the actual `database_id` from step A:
```json
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "serendib-journeys-prototype",
  "compatibility_date": "2026-05-15",
  "compatibility_flags": ["nodejs_compat"],
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "serendib-d1",
      "database_id": "YOUR_ACTUAL_D1_DATABASE_ID_HERE",
      "migrations_dir": "./drizzle"
    }
  ],
  "r2_buckets": [
    {
      "binding": "BUCKET",
      "bucket_name": "serendib-bucket"
    }
  ],
  "observability": {
    "enabled": true
  }
}
```

### C. Create the Cloudflare R2 Bucket
Run:
```bash
npx wrangler r2 bucket create serendib-bucket
```
*(If you used a different bucket name, update `"bucket_name"` in `wrangler.json` accordingly).*

---

## 3. Step 2: Apply Database Migrations to Remote D1

Now create the required tables (`bookings`, `inquiries`, `media_files`) in your production Cloudflare D1 database:

```bash
pnpm run db:migrate:remote
```

*(Optional)* If you want to populate initial sample bookings into the live database, run:
```bash
node scripts/seed-db.mjs --remote
```

---

## 4. Step 3: Choose Your Deployment Method

You can deploy ("plant") this project in Cloudflare using either **Direct CLI** or automated **GitHub Actions CI/CD**.

---

### Option A: Direct CLI Deployment (Fastest, Recommended)

With your database and bucket created and `wrangler.json` updated, simply run:

```bash
pnpm run deploy
```

This script:
1. Builds the Next.js / Vinext application for the Cloudflare Workers edge runtime.
2. Packages client assets into Cloudflare Workers with Assets.
3. Automatically attaches your `DB` (D1 Database) and `BUCKET` (R2 Bucket) bindings.
4. Uploads and deploys the Worker to Cloudflare's global edge network.

Upon completion, Wrangler outputs your live URL:
```text
Uploaded serendib-journeys-prototype (X.XX sec)
Deployed serendib-journeys-prototype triggers (X.XX sec)
  https://serendib-journeys-prototype.<your-subdomain>.workers.dev
Current Version ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

---

### Option B: Automated GitHub Actions CI/CD (Deploy on Git Push)

This repository includes a ready-to-use GitHub Actions workflow in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Every time you push to `main`, GitHub will build and deploy your project automatically.

#### 1. Create a Cloudflare API Token
1. Go to [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens).
2. Click **Create Token**.
3. Use the **Edit Cloudflare Workers** template (or create custom with **Account -> Workers Scripts: Edit**, **Account -> D1: Edit**, and **Account -> R2 Storage: Edit**).
4. Click **Continue to summary** -> **Create Token**.
5. Copy the generated API Token.

#### 2. Add Secrets in GitHub
1. Open your GitHub repository in your browser.
2. Go to **Settings** -> **Secrets and variables** -> **Actions**.
3. Click **New repository secret**:
   - Name: `CLOUDFLARE_API_TOKEN`
   - Secret: *(Paste the token from Step 1)*
4. Click **New repository secret**:
   - Name: `CLOUDFLARE_ACCOUNT_ID`
   - Secret: *(Paste your Account ID from Cloudflare dashboard)*

#### 3. Push to GitHub
Now commit your changes and push:
```bash
git add .
git commit -m "chore: configure production database and deployment"
git push -u origin main
```
GitHub Actions will automatically trigger, build the project, apply any pending D1 migrations, and deploy the Worker to Cloudflare!

---

### Option C: Cloudflare Dashboard Git Integration

If you prefer connecting via the Cloudflare web dashboard:
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com/) -> **Workers & Pages**.
2. Click **Create** -> **Workers** -> **Import from Git**.
3. Connect your GitHub account and select this repository.
4. Set the build settings:
   - **Build command**: `pnpm run build`
   - **Deploy command**: `npx wrangler deploy --config dist/server/wrangler.json`
5. Click **Save and Deploy**.

---

## 5. Step 4: Verify Your Live Deployment

Once deployed, visit your live `https://serendib-journeys-prototype.<your-subdomain>.workers.dev` URL to verify everything is working:

### 1. Check System Health & Diagnostics
Visit `/api/status`:
```text
https://<your-worker-subdomain>.workers.dev/api/status
```
You should see:
```json
{
  "status": "ok",
  "cloudflare": {
    "d1": {
      "available": true,
      "tables": ["bookings", "inquiries", "media_files", "_cf_METADATA"],
      "status": "connected"
    },
    "storage": {
      "backend": "cloudflare-r2",
      "isNativeR2": true
    }
  }
}
```

### 2. Test Booking Form
1. Open `https://<your-worker-subdomain>.workers.dev/booking`.
2. Select a journey, enter your details, and click **Send request**.
3. You will receive an enquiry reference (e.g. `SJ-4821`) with confirmation: `✓ Stored in Cloudflare D1`.

### 3. Test Admin Dashboard & Bucket Storage
1. Open `https://<your-worker-subdomain>.workers.dev/admin`.
2. Notice the top badges: **Cloudflare D1: Connected** and **Storage: cloudflare-r2**.
3. Your newly submitted booking appears in the **Recent booking requests** table.
4. Click on the **Storage & S3** tab in the sidebar.
5. Click **Upload to Bucket** and select any file or image.
6. The file is uploaded directly to your Cloudflare R2 bucket, displayed in the table, and can be viewed or downloaded via `/api/files/<key>`.

---

## 6. (Optional) Custom Domain Setup

To point your custom domain (e.g. `journeys.yourdomain.com` or `yourdomain.com`) to this Worker:
1. Go to **Cloudflare Dashboard** -> **Workers & Pages**.
2. Click on `serendib-journeys-prototype`.
3. Go to **Settings** -> **Domains & Routes**.
4. Click **Add** -> **Custom Domain**.
5. Enter your domain name (e.g. `journeys.yourdomain.com`).
6. Cloudflare automatically generates the SSL certificate and points DNS records to your Worker.

---

## 7. Troubleshooting & FAQ

- **Error: `Compatibility flag specified multiple times: nodejs_compat`**:
  Ensure `wrangler.json` has `"compatibility_flags": ["nodejs_compat"]` and that `localBindingConfig` in `vite.config.ts` does not duplicate it. (Already resolved in this repository).
- **Error: `no such table: bookings`**:
  Run `pnpm run db:migrate:remote` to apply the initial schema to your production D1 instance.
- **Error: `D1 binding DB is unavailable`**:
  Verify that your `wrangler.json` has the correct `database_id` and that the binding name is exactly `"DB"`.
- **Using External AWS S3 instead of Cloudflare R2**:
  Set your AWS secrets using Wrangler:
  ```bash
  npx wrangler secret put S3_ACCESS_KEY_ID
  npx wrangler secret put S3_SECRET_ACCESS_KEY
  npx wrangler secret put S3_BUCKET
  npx wrangler secret put S3_REGION
  ```
  [`lib/storage.ts`](./lib/storage.ts) will automatically detect these credentials and route object storage requests to AWS S3.
