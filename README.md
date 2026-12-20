# CampusKart

**Your Senior's Essentials, Your Junior's Savings.**

Akhil Gojami · BITS ID 202217B3497 · Mentor Dhana Raju · Artificial Intelligence

Students list pre-owned essentials, find nearby items and agree on a campus handoff by private message. The demo uses BITS Pilani and INR. Sales are settled in person. There is no payment processing or delivery tracking.

## Vercel deployment

The [live marketplace](https://campuskart-woad.vercel.app) serves the React bundle and FastAPI under the same origin. Vercel uses the repository root, vercel.json, api/index.py and the root requirements.txt. The deployed function forces production mode. It needs DATABASE_URL (MySQL via PyMySQL with TLS), JWT_SECRET and CLOUDINARY_URL as sensitive production variables. GEMINI_API_KEY is optional. Never add secrets to frontend variables. The demo uses TiDB Cloud's MySQL-compatible service. Claim the database and image storage before their trial deadlines and keep spending disabled.

Apply migrations from backend with the target DATABASE_URL set in a private terminal before releasing schema changes. Deploy from the repository root with `vercel deploy --prod`. GitHub pushes alone do not deploy until the repository is connected in Vercel. Verify /api/health and /api/ready, then check login, listing publication and photo delivery. Photos are capped at 4 MB. Sample cards only appear when the public catalog is empty and cannot receive messages.

## Run locally

Use Python 3.10 and Node 24. From the repository root in PowerShell, run the following in the first terminal.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
Set-Location backend
..\.venv\Scripts\python.exe -m alembic upgrade head
$env:SEED_DEMO = "true"
..\.venv\Scripts\python.exe -m uvicorn app.main:app
```

In a second terminal at the repository root, run the following.

```powershell
Set-Location frontend
npm ci
npm run dev
```

On this workstation, Node is available separately from npm. Dependencies are already installed. You can start the frontend from frontend with `node node_modules/vite/bin/vite.js`. For npm commands replace `npm` with `node ../.tools/package/bin/npm-cli.js` on this machine.

Open [the app](http://localhost:5173) or [FastAPI docs](http://127.0.0.1:8000/docs). Local mode uses SQLite and stores re-encoded photos in backend/uploads. Seeding only runs when there are no listings. Sample photos are generated and the fictional accounts cannot reply. Use two accounts for messaging.

## MySQL and Compose

Copy .env.example to .env. Set independent random hexadecimal values for MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD and JWT_SECRET. Generate each separately with `python -c "import secrets; print(secrets.token_hex(32))"`. Use URL-safe values because the database URL contains the application password. Enable SEED_DEMO only for a fresh demo database.

Run `docker compose up --build` and open [the Compose app](http://127.0.0.1:8080). Nginx serves the production React bundle and proxies the API. MySQL 8.4 and uploads use named volumes. Compose runs migrations before starting the API. For a separately hosted MySQL server, set DATABASE_URL in the root .env for the native backend, then migrate from backend. Use the form `mysql+pymysql://user:password@host/campuskart?charset=utf8mb4`.

## Integrations and release checklist

- Set GEMINI_API_KEY and optionally GEMINI_MODEL for description generation. Set CLOUDINARY_URL to the server credential URL from Cloudinary. Restart the API after changing environment settings. Keep all keys server-side.
- Set CAMPUS_DOMAIN to limit registration by email suffix. This does not verify email ownership or enrollment. Add university SSO or email verification before a campus-wide launch.
- For production set APP_ENV=production, disable SEED_DEMO, provision MySQL and Cloudinary, configure a persistent JWT_SECRET and terminate HTTPS at a trusted reverse proxy. Secure cookies require HTTPS.
- Before public traffic, verify proxy IP forwarding, add shared rate limiting, paginate catalog and message queries, schedule expired session and abandoned media cleanup, configure monitoring and test backup restoration. The included limiter is process-local. In Compose, requests can share the proxy's quota.
- To enable GitHub Actions, move docs/testing/checks.yml to .github/workflows/checks.yml and push with workflow permission. It checks migrations on MySQL, unit tests, the build and the browser journey. No remote repository or deployment is required to run locally.

## Project notes

[Architecture](docs/architecture/README.md) · [Database](docs/database/README.md) · [API](docs/api/README.md) · [AI methods](docs/ai/README.md) · [Testing and demonstration](docs/testing/README.md)
