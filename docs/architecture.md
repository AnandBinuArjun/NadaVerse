# How NadaVerse works

[Documentation](README.md) · [Web client](../web/README.md) · [API](../backend/README.md) · [Deployment](vercel_deployment.md)

The web client handles notation, synthesis and live pitch feedback. The API handles identity, accounts, classes and publication. A learner can try the local studio before setting up a server.

```mermaid
flowchart TD
  User["Learner or teacher"] --> Web["Next.js web client"]
  Web --> Audio["Web Audio and pitch detection"]
  Web --> Local["IndexedDB and browser preferences"]
  Web -->|Account actions| API["FastAPI"]
  API -->|Async SQLAlchemy| Data["SQLite or PostgreSQL"]
  API -->|Optional requests| Tutor["Tutor provider"]
```

## Following a score

| Stage | Responsibility | Implementation |
| --- | --- | --- |
| Entry | Convert tokens to cells and track section edits | [Editor](../web/src/components/SwaraNotationEditor.tsx) |
| Timing | Split visual spans at cycle boundaries and preserve held notes | [Score model](../web/src/lib/score.ts) |
| Playback | Schedule notes, highlight the current cell and release microphone tracks | [Practice](../web/src/components/ScorePractice.tsx) |
| Device save | Write the score to IndexedDB and migrate the old single draft | [Storage](../web/src/lib/scoreStore.ts) |
| Account save | Authenticate the owner, check versions and record revisions | [Endpoints](../backend/app/api/v1/endpoints/expansion.py) |
| Publication | Check reuse confirmation and independent reviewer access | [Studio guide](NADASCRIPT.md) |

## Storage boundaries

The database model lives in [entities.py](../backend/app/models/entities.py). A notation document stores metadata and a JSON representation of sections. An owner can keep a cloud version and a separate local draft. The editor sends the cloud version on update. A stale version returns HTTP 409 so the writer can keep a copy before reopening.

Browser storage belongs to the browser profile. The service worker has its own cache rules for public pages and static assets. Review [data handling](PRIVACY_DATA_LIFECYCLE.md) before changing storage or offline behaviour.

## Deployment boundaries

The browser resolves the API origin through [api.ts](../web/src/lib/api.ts). The [Next.js configuration](../web/next.config.ts) also defines a rewrite for same-origin requests. The API reads [server settings](../backend/app/core/config.py) and registers routers in [main.py](../backend/app/main.py). Production startup leaves database migrations to the operator.

[Earlier architecture proposal](architecture-proposal.md) · [Audio design notes](NADAVERSE_V2_ARCHITECTURE.md) · [Threat model](threat_model.md)
