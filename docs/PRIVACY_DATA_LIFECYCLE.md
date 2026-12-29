# Privacy and storage

[Documentation](README.md) · [Security reporting](../SECURITY.md) · [Access tests](security-and-privacy-test-matrix.md)

Use this guide to identify which copy of a score or practice record you are working with, who can read it and how to remove it.

| Data | Where it lives | What you control |
| --- | --- | --- |
| Language, onboarding and musician preferences | Browser storage | Change preferences or clear site data |
| Device scores | IndexedDB in the current browser profile | Export JSON or remove a draft under My scripts |
| Account scores | API database, including up to ten earlier content snapshots | Edit, withdraw or delete the cloud document |
| Classroom sharing | A group reference on a cloud document | Remove the class and save, or revoke membership |
| Published scores | Public API and anyone who downloads a copy | Withdraw publication to stop new requests through the public route |
| Practice logs | Account records when saved | Choose whether to log a studio session |
| Downloaded files | The recipient's device | Manage copies independently of the app |

## Microphone use

[NadaScript practice](../web/src/components/ScorePractice.tsx) requests microphone access when you enable mic practice and start playback. The browser compares local audio with a straight-pitch reference. Stop ends capture. Allowing microphone access is independent of saving a practice session.

The separate [practice analysis endpoint](../backend/app/api/v1/endpoints/audio_practice.py) accepts measurement data and checks an explicit consent field. Tutor requests may involve a configured external provider. Avoid submitting private information in free text.

## Shared devices

Signing out does not erase a device draft or an exported file. Use separate browser profiles on shared computers. Save a JSON backup before clearing browser storage. The [service worker](../web/public/sw.js) applies separate cache rules to static resources and API traffic.

## Account removal

The [account handler](../backend/app/api/v1/endpoints/auth.py) deletes the owner's cloud scores and linked learning records, anonymises specified contributions and deactivates the account. An audit record remains. Local drafts and third-party downloads are separate. Export scores individually before deleting an account. The general account export does not include score contents.

Report unexpected access [privately](../SECURITY.md). Use test accounts and synthetic data when checking the access rules.
