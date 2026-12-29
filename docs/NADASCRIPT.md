# NadaScript

[Documentation](README.md) · [Project overview](../README.md) · [Contributing](../CONTRIBUTING.md)

Open **Notation → Full studio** or visit `/nadascript`. Select a template, enter a title, choose the raga and tala, then add swaras. The blank templates provide section headings. They contain no repertoire.

## Editing

- Type compact or spaced swaras and press Enter. A bare letter uses the selected raga when there is a single match. Type a numbered variant if the scale is ambiguous or you want an exception. Changing the raga preserves existing notes.
- Use one or two apostrophes above the middle octave and one or two periods below it. Capitals use the current octave unless **Capitals in upper octave** is enabled. A comma holds the previous note, a semicolon extends it by two default units and a dash rests.
- Set duration in aksharas with a suffix such as `R1:1/3`. The editor and API share a 10,080-tick grid with durations from 1/36 to 16. Choose a nadai and tap a speed to set entry duration or retime selected cells. Changing nadai alone preserves written durations. Kalam changes playback speed.
- Use Shift-click for ranges and Multi-select for separate cells. Keys insert before the selection. Clipboard actions stay within the studio. With a cell focused, use arrows to navigate, Escape to clear and Ctrl or Command with Z to undo.
- Expand **Align sahitya and jathi** and enter one space-separated syllable per cell. An underscore clears a cell. Alignment starts at the earliest selected cell or the first cell.
- Each section resets the tala unless **Continue previous cycle** is enabled. Choose **Eduppu** to delay a fresh section. Independent incomplete sections remain incomplete even when their combined lengths equal a cycle. The grid splits long notes at cycle boundaries without retriggering them.
- For repetition, select two endpoints and choose **Loop selection**. Playback includes every cell between them. Enable count-in and tala clicks for rhythmic cues. The print view keeps cycles of up to 20 segments together and marks dense continuations.
- Raga suggestions are scale checks. They cannot judge a characteristic phrase, gamaka or stylistic exception. Select a different raga per section for a ragamalika.
- The script selector changes swara labels. Lyrics and jathi remain as typed. Font support depends on the device. Check previews for long text before printing.
- Mic practice requests permission on demand, silences the guide and compares pitch to the straight swara in cents. Audio stays in the browser. Stop releases the microphone. Logging elapsed time to a signed-in account is optional. Use headphones for other background audio.

## Documents and publishing

Device drafts autosave in IndexedDB in the current browser profile. The first successful migration removes the old single-draft localStorage entry. Do not use device drafts for confidential work on shared devices. Export JSON before clearing site data.

Account saves are explicit. The first save creates a cloud document and leaves the device draft independent. Later saves update the open cloud document. Reopen the cloud version from **My scripts → Account**. If two clients edit the same version, the second save returns HTTP 409. Save a device copy to keep both versions. History contains up to ten previous content snapshots. Opening a snapshot makes a new local draft. Each cloud section requires 1–256 notes, with at most 12 sections per document.

Teachers can load their classes, choose a class, and save. Active members can open shared scores under **Class**. Clear the class selection and save to revoke group access. Publishing is a separate action. Submit an account score with credit and confirmation of rights. A different trusted reviewer must approve it. Anyone with the resulting public URL can read and export it. Saving changes withdraws the current publication until a new review. Withdrawal cannot recall downloaded copies.

JSON is the editable interchange format. Browser print supports Save as PDF. SVG and PNG export one page at a time. MIDI rounds to semitones. WAV uses straight tones and has a ten-minute limit. Neither reference export reproduces performed gamakas.

## Deployment

1. Back up the configured database. Use Python 3.12 and install `backend/requirements.txt`. On an Alembic-managed database run `cd backend && python -m alembic upgrade head` before serving the new API. Verify `python -m alembic current` reports `ba86cf1dd429`. For a database created directly with create_all, reconcile the existing schema with the migration chain before applying it. Do not stamp an unverified schema.
2. Configure `NOTATION_REVIEWER_IDS` on the API as comma-separated trusted account UUIDs. An empty list disables approvals. Public registration can create only student and teacher roles. Audit existing editor and administrator accounts before launch, since earlier versions allowed users to self-assign those roles.
3. Configure the web API origin using `NEXT_PUBLIC_API_URL` and allow the actual web origin on the API. Serve over HTTPS for microphone, clipboard and offline use. Build with `cd web && npm ci && npm run build`.
4. Verify a private draft with two separate accounts, test a classroom share, confirm anonymous access fails before approval, approve with a separate reviewer and withdraw. Verify member removal and account deletion. Check print fonts on target devices.
5. A code rollback should retain the additive columns. Downgrading the migration discards studio metadata and revision history. Restore the backup if data recovery is needed.

### Storage and API

The migration creates notation_documents when absent and extends existing tables with bpm, tala_aksharas, collection, history_json and credit. Old cloud scores did not reliably record the intended tala. Confirm it manually on reopening. Section and note IDs, jathi and raga overrides live in sections_json. Cloud updates use optimistic row versioning. New clients send version_number. Older clients can still omit it.

All paths below use the `/api/v1` prefix.

| Method and path | Scope |
| --- | --- |
| GET /notations/capabilities | Signed-in check before saving eduppu or continuation to an account |
| GET, POST /notations | Owner list and creation |
| GET /notations/{id} | Owner with history, or authorised reader with score only |
| PUT, DELETE /notations/{id} | Owner update or deletion |
| GET /class-scores | Active group members |
| POST /notations/{id}/review | Submit, withdraw, approve or reject a specific version |
| GET /score-review | Trusted reviewer queue |
| GET /score-library and /score-library/{id} | Published scores only, list pages of 24 with offset |
| POST /practice/sessions | Optional elapsed practice log |

### Verification

Run `python -m pytest backend/tests -q` from the repository root. In web, run `npm run test:studio`, `npm test`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. The release evidence generator runs the studio suite. Use the GitHub Actions artifact for the commit being deployed. Historical evidence files in this repository refer to earlier commits.

### Boundaries

The studio uses existing audio and pitch services. The violin voice is a synthesiser. Dedicated fingerboard overlays, live co-editing, in-score teacher comments, score transcription from audio or scans, direct batch book export, and full interface translation remain future work.
