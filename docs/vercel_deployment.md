# Deploy the web client and API

[Docs](README.md) · [Configuration](../backend/app/core/config.py) · [Release checklist](testing-and-release-checklist.md)

Deploy the Next.js client from **web**. Run FastAPI separately with persistent storage for accounts, classes and community publishing. The web build can succeed while the API is unavailable.

## 1. Prepare the API

Install [backend requirements](../backend/requirements.txt) under Python 3.12. Configure the following values on the server.

| Setting | Production value |
| --- | --- |
| `APP_ENV` and `DEBUG` | `production` and `false` |
| `DATABASE_URL` | Persistent database URL. Use an existing managed PostgreSQL instance if available. |
| `SECRET_KEY` | A unique signing secret generated for this environment. Keep it stable and private. |
| `CORS_ORIGINS` | Exact HTTPS origins for the web application, separated by commas |
| `NOTATION_REVIEWER_IDS` | Comma-separated trusted user UUIDs. An empty list leaves approvals disabled. |
| `DEPLOYED_COMMIT_SHA` | The API revision being deployed |

Optional tutor and monitoring settings are listed in [the environment example](../backend/.env.example). Keep private keys in the hosting provider's secret store.

Back up persistent data and inspect the schema before migration. If the database was initialised by development startup, read the [migration guidance](NADASCRIPT.md#deployment). For an Alembic-managed installation, run the following in `backend/` with the production database configured.

```sh
python -m alembic current
python -m alembic upgrade head
python -m alembic current
```

Start `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000` behind HTTPS. Adjust the port for your host. Check `/api/v1/health/readiness` and test an account save to verify the notation tables.

## 2. Configure Vercel

Import the repository and select Next.js with `web` as the root directory. Install with `npm ci` and build with `npm run build`. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin and `NEXT_PUBLIC_API_URL` to the API origin, without `/api/v1`. Rebuild after changing either value.

For a custom domain, add it to the web project and apply the DNS records displayed for that domain. Wait for HTTPS before testing microphone access. Keep preview environments separate from production data.

## 3. Verify and recover

Check the deployed commit, home page, standalone studio, private saves, classroom visibility, published links and withdrawal. Confirm unauthenticated clients cannot retrieve private scores. Review existing editor and admin accounts after upgrading from older versions.

If a rollout fails, return traffic to the last compatible application release. Keep additive columns in place while investigating. An older API may not understand newer fields. Test any database restore on a separate instance before replacing live data.
