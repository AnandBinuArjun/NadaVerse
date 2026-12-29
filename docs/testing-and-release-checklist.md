# Release checklist

[Documentation](README.md) · [Test commands](TESTING.md) · [Deployment](vercel_deployment.md)

Record the source commit, target environment, reviewer and links to evidence in the release record. Leave unchecked items visible.

## Before merging

- [ ] Inspect the combined dependency graph and lockfile. Record any peer dependency warnings.
- [ ] Run the web and backend checks. Confirm the CI and CodeQL results refer to the proposed revision.
- [ ] Review changed educational items against the [rights ledger](content-rights-ledger.md).
- [ ] Check navigation, keyboard focus, small screens, English and Malayalam.
- [ ] Test a draft across reload, JSON import, playback stop and print preview.
- [ ] Run relevant [privacy and access cases](security-and-privacy-test-matrix.md).

## Before deployment

- [ ] Back up persistent data and rehearse recovery on a disposable copy.
- [ ] Compare the installed migrations with the repository head. Check existing tables before applying migrations.
- [ ] Confirm allowed origins, signing key, reviewer IDs and frontend API origin.
- [ ] Identify the last compatible client and API versions for rollback.

## After deployment

- [ ] Match the deployed source revision to the intended release.
- [ ] Confirm health and database readiness. Create, reopen and delete a disposable private score.
- [ ] Verify class access, independent review and public withdrawal.
- [ ] Confirm the service worker refreshes without exposing another account's data.
- [ ] Link the CI evidence artifact and document any known limitations in the [changelog](../CHANGELOG.md).
