# Testing NadaVerse

[Docs](README.md) · [CI workflow](../.github/workflows/ci.yml) · [Release checklist](testing-and-release-checklist.md)

Run checks against the same revision you intend to publish. Open [GitHub Actions](https://github.com/AnandBinuArjun/NadaVerse/actions/workflows/ci.yml) and match the commit SHA before relying on a report.

## Web client

From `web/`, use the committed lockfile.

```sh
npm ci
npm run lint
npx tsc --noEmit
npm test
npx tsx scripts/test-pitch-benchmark.mjs
npm run build
```

| Command | Coverage |
| --- | --- |
| `npm run test:studio` | Score parsing, migration, fractional durations, script labels and file signatures |
| `npm run test:compositions` | Composition data and rhythmic invariants |
| `npm run test:pitch` | Synthetic signals and pitch measurements |
| `npm run test:sw` | Service-worker cache exclusions |
| `npm run test:e2e` | Source and data smoke checks |

The smoke command inspects files and invariants. Browser interactions, sound quality and printed glyphs require separate checks. The pitch benchmark runs separately from `npm test`.

## API and migrations

With the [Python environment](../backend/README.md) active, run these commands from the repository root.

```sh
python -m pytest backend/tests -q
cd backend
python -m alembic heads
```

Tests use a dedicated SQLite database. An Alembic head check only inspects migration history. On a disposable database, test an upgrade from the previous version, confirm a saved score still opens, then test downgrade and re-upgrade. Do not use a live database for rollback tests.

## Browser acceptance

1. Visit `/nadascript` with an empty profile. Enter a title, select Misra Chapu, add four two-akshara cells and reload. Expect one complete cycle plus one akshara and a split final cell.
2. Undo and redo an edit. Start a loop, stop midway and confirm later cells stay inactive. Deny microphone permission and verify manual entry still works.
3. Change the script to Malayalam, export JSON and import it as a new draft. Compare timing and lyrics. Inspect both a narrow screen and an A4 preview.
4. With two test accounts, check private access, stale saves, class membership and publication withdrawal. See the [privacy matrix](security-and-privacy-test-matrix.md).

## Release evidence

From the root, with both environments installed, run `node scripts/generate-release-evidence.mjs`. The generator writes Markdown and JSON reports. Review changes before committing generated output. CI also uploads the reports under **release-evidence**. The [checked-in report](release-evidence.md) describes the commit identified inside it.
