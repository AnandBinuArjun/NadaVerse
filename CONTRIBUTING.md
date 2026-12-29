# Contributing to NadaVerse

[Run locally](README.md#run-locally) · [Find an issue](https://github.com/AnandBinuArjun/NadaVerse/issues) · [Testing](docs/TESTING.md) · [Code of conduct](CODE_OF_CONDUCT.md)

You can contribute without writing code. A clear correction from a teacher, a Malayalam translation or a reproducible report from a learner can improve the next practice session.

## Choose a contribution

| Contribution | Include |
| --- | --- |
| [Music correction](https://github.com/AnandBinuArjun/NadaVerse/issues/new?template=musicological_correction.md) | Record name, current wording, proposed change and a source with page or section |
| [Bug report](https://github.com/AnandBinuArjun/NadaVerse/issues/new?template=bug_report.md) | Device, browser, steps, expected result and actual result |
| [Feature request](https://github.com/AnandBinuArjun/NadaVerse/issues/new?template=feature_request.md) | The practice task, who needs it and how to tell it works |
| Translation | Interface location, existing text, new wording and script |
| Accessibility | Input method, assistive technology, affected control and the blocked task |
| Security | Follow the [private reporting process](SECURITY.md) |

For a new feature, [start a discussion](https://github.com/AnandBinuArjun/NadaVerse/discussions) before spending time on a large implementation. Keep learning and practice free of ads and paywalls.

## Music and language review

A school may teach a different phrase, fingering or gamaka. Identify the tradition when it matters and explain whether the change corrects an error or documents a variant. Include the edition, author, page or stable link and reuse terms. A citation alone does not establish permission to redistribute a score.

Check [the rights ledger](docs/content-rights-ledger.md) and [contribution rules](docs/content-provenance-and-licensing.md). Submit only material you have permission to share. Keep student names, recordings and private class work out of public issues.

For interface translations, start with [translations.ts](web/src/lib/translations.ts) and [the Malayalam data](web/src/data/malayalamTranslations.ts). Check both languages at phone width. For notation, test octave marks and subscripts on screen and in print.

## Send a pull request

1. Fork the repository and create a topic branch from the latest `main`.
2. Follow [local setup](README.md#run-locally). Check the [web instructions](web/AGENTS.md) before editing Next.js code.
3. Keep the change focused. Add a regression test for a bug and a reversible migration for schema changes. Include the npm lockfile with dependency changes.
4. Run the [relevant checks](docs/TESTING.md). Review `git diff --check` and remove secrets, generated databases, recordings and build output.
5. Open a PR against `main`. Describe the user impact, tests and any limitations. Include screenshots for visible changes and a rollout plan for data changes.

Use descriptive commits such as `fix(studio): preserve tala after reopening a draft`. Avoid unrelated formatting changes. Follow the [code of conduct](CODE_OF_CONDUCT.md) in reviews.

## Other ways to help

[Support the project](https://buymeacoffee.com/anandbinuarjun) or [contact the maintainer](mailto:anandbinuarjun@zohomail.eu) about teaching material and partnerships. Sponsorship is optional and does not influence editorial review.
