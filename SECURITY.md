# Security policy

**Keep vulnerability reports private.** Use [GitHub private reporting](https://github.com/AnandBinuArjun/NadaVerse/security/advisories/new) when enabled or email [security@abarjun.online](mailto:security@abarjun.online). Do not put sensitive findings in issues, discussions or pull requests.

## Supported code

The maintainers provide fixes on `main`. Include the affected commit or deployment URL in your report so the team can distinguish deployed behaviour from a local build.

## What to send

- Affected component and the impact on a learner, teacher or maintainer.
- A minimal reproduction using your own test account and synthetic data.
- Expected and observed behaviour, browser or API version, and approximate time with time zone.
- Redacted logs or screenshots if useful. Remove tokens, recordings and personal data.

Stop if you encounter someone else's data. Do not download it or attach it to a report. Use a local installation for testing that could affect service availability.

## Coordinated disclosure

The team aims to acknowledge reports within 48 hours and investigate within five business days. Allow time for a coordinated fix, typically 30 days, before publishing technical details. Let the maintainer know whether you want credit.

## Deployment review

- Keep API credentials and signing secrets out of the web bundle. Check the [deployment guide](docs/vercel_deployment.md) before publishing.
- Review existing privileged accounts created before the registration fix. Public registration now allows student and teacher roles. Set trusted notation reviewers independently.
- Check private scores, revoked class membership, publication withdrawal, microphone permissions and device storage after changes. See the [test matrix](docs/security-and-privacy-test-matrix.md).

For content removal and licensing requests, contact [the maintainer](mailto:anandbinuarjun@zohomail.eu).
