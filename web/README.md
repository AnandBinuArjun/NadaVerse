# NadaVerse web client

[Project overview](../README.md) · [Backend](../backend/README.md) · [Studio guide](../docs/NADASCRIPT.md) · [Testing](../docs/TESTING.md)

The web application uses Next.js App Router, React, TypeScript and Tailwind CSS. Browser audio powers reference playback and local pitch measurements.

## Development

Run these commands from `web/` with Node.js 22 or 24 and npm.

```sh
npm ci
npm run dev
```

Open [the app](http://localhost:3000) or [NadaScript](http://localhost:3000/nadascript). Read [AGENTS.md](AGENTS.md) for version-specific framework guidance.

## Configuration

For a local API, start the [backend](../backend/README.md) on port 8000. Set these public values in `web/.env.local` only when overriding defaults. Restart the dev server after changes.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use the origin without an API path. Never place secrets in a `NEXT_PUBLIC_` variable. Changes to public values require a rebuild in production.

## Code map

| Area | Entry point |
| --- | --- |
| Main application and section navigation | [page.tsx](src/app/page.tsx) |
| Standalone studio | [Studio route](src/app/nadascript/page.tsx) · [Editor](src/components/SwaraNotationEditor.tsx) |
| Score model and interchange | [Parsing](src/lib/score.ts) · [Storage](src/lib/scoreStore.ts) · [Exports](src/lib/scoreOutput.ts) |
| Audio and analysis | [Audio engine](src/lib/audioEngine.ts) · [Pitch detector](src/lib/pitchDetector.ts) · [MIR](src/lib/mirEngine.ts) |
| Language and content | [Interface strings](src/lib/translations.ts) · [Music data](src/data/carnaticData.ts) |
| Offline support | [Service worker](public/sw.js) |

## Production preview

Run `npm run build` followed by `npm start`. Use a fresh browser profile to distinguish saved drafts and cached routes from first-visit behaviour. Follow the [deployment guide](../docs/vercel_deployment.md) before exposing account features.
