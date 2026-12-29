# Access and privacy tests

[Documentation](README.md) · [Testing guide](TESTING.md) · [Data lifecycle](PRIVACY_DATA_LIFECYCLE.md)

Use a disposable deployment with a writer, a second user, a class teacher and a trusted reviewer. Use private browser profiles and synthetic records. The expected outcomes below are acceptance criteria.

| Scenario | Action | Expected outcome |
| --- | --- | --- |
| Registration | Request an editor or admin role through public signup | No privileged account is created |
| Private draft | A second account attempts to read, edit or delete it | Access denied and original data preserved |
| Public lookup | Request a private score anonymously | The public route returns 404 |
| Concurrent edit | Save a stale version from another tab | Conflict response, newer content preserved |
| Classroom | Share with one class, then revoke a member | Active members can read. Former members lose access on the next fetch. |
| Submission | Leave rights confirmation or credit empty | Submission rejected |
| Moderation | Have the author or an unlisted account approve a submission | Approval denied |
| Public response | Approve with an independent reviewer | Content is visible without private history, collection or owner ID |
| Withdrawal | Withdraw a public score or save a new revision | Public lookup no longer returns the previous edition |
| Microphone | Start, stop and leave the studio | Capture indicator clears and note highlighting stops |
| Cache isolation | Sign out, disconnect and inspect the offline shell | Private API responses are absent from service worker caches |
| Deletion | Delete a disposable account | Cloud scores disappear. Local files remain independent. |

Record the commit, test environment and observed outcome for each case. Attach redacted evidence only. See [API tests](../backend/tests/test_master_expansion.py) and [cache checks](../web/scripts/test-sw-privacy.mjs) for existing automation.
