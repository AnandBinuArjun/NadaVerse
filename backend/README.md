# NadaVerse API

[Architecture](../docs/architecture.md) · [Web client](../web/README.md) · [Deployment](../docs/vercel_deployment.md)

FastAPI serves the versioned API under `/api/v1`. The app uses async SQLAlchemy sessions. Development defaults to local SQLite. Production supports PostgreSQL through asyncpg.

## Start locally

Run the following from `backend/` using Python 3.12.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

On Windows, use `py -3.12 -m venv .venv` and `.\.venv\Scripts\Activate.ps1`. See [configuration](app/core/config.py) and the [example environment](.env.example). Keep local values out of source control.

| Check | Meaning |
| --- | --- |
| [OpenAPI](http://localhost:8000/docs) | Explore the running API |
| [Liveness](http://localhost:8000/api/v1/health/liveness) | The API process responds |
| [Readiness](http://localhost:8000/api/v1/health/readiness) | A database query succeeds |

## Storage

Development startup creates missing tables. Existing tables still need migrations when columns change. Check the migration state and back up persistent data before upgrading. A schema created with `create_all` may lack an Alembic revision. Reconcile it before applying a migration chain.

The [studio guide](../docs/NADASCRIPT.md#storage-and-api) lists notation routes and access rules. Configure `NOTATION_REVIEWER_IDS` with trusted account UUIDs to enable moderation.

## Tests

From the repository root, with this environment active, run `python -m pytest backend/tests -q`. The fixture selects a separate SQLite database. See [testing](../docs/TESTING.md) for migration and deployment checks.
