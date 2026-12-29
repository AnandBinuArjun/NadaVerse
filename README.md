<p align="center">
  <a href="https://nadaverse.abarjun.online/"><img src="web/public/android-chrome-192x192.png" width="108" alt="NadaVerse emblem"></a>
</p>

<h1 align="center">NadaVerse</h1>
<p align="center"><strong>Learn Carnatic music, practise in your shruti and write notation you can share.</strong></p>

<p align="center">
  <a href="https://github.com/AnandBinuArjun/NadaVerse/actions/workflows/ci.yml"><img alt="Continuous integration" src="https://github.com/AnandBinuArjun/NadaVerse/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/AnandBinuArjun/NadaVerse/actions/workflows/codeql.yml"><img alt="CodeQL" src="https://github.com/AnandBinuArjun/NadaVerse/actions/workflows/codeql.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="Code licensed under MIT" src="https://img.shields.io/badge/code-MIT-c7a45b"></a>
  <a href="LICENSE"><img alt="Educational content under CC BY-SA 4.0 unless otherwise noted" src="https://img.shields.io/badge/content-CC_BY--SA_4.0-31776b"></a>
</p>

<p align="center">
  <a href="https://nadaverse.abarjun.online/"><strong>Open NadaVerse</strong></a> ·
  <a href="https://nadaverse.abarjun.online/nadascript"><strong>Try NadaScript</strong></a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="https://buymeacoffee.com/anandbinuarjun">Sponsor</a>
</p>

NadaVerse is a free, open-source practice space for Carnatic musicians and teachers. Pick a comfortable tonic, listen to a drone, explore a raga and work through a phrase at your own tempo. You can start in the browser without an account.

[![The NadaVerse overview with navigation to learning, practice and notation tools](docs/images/home.jpg)](https://nadaverse.abarjun.online/)

## Your first practice session

1. Open **Start Here** to choose a lesson or **Explore** to look up a raga. Compare its ascending and descending forms.
2. In **Practice Studio**, set your tonic and start the tanpura. Add a tala when you are comfortable with the pitch.
3. Open [NadaScript](https://nadaverse.abarjun.online/nadascript). Choose **Practice phrases**, insert a study and play it back. Switch to **Loop** to repeat the selected section.
4. Export the score as JSON to continue on another device. Use **Print & export** to take a paper copy to class.

## Inside NadaVerse

### Write and rehearse with NadaScript

Enter swaras with the keyboard or touch controls. Add sahitya, jathi and gamaka markings, then check how the phrase fits the tala. An extended note can cross a cycle boundary without a second attack.

[![NadaScript showing a practice phrase, note durations, gamaka markings and touch controls](docs/images/studio.jpg)](docs/NADASCRIPT.md)

Switch swara labels between Latin, Malayalam, Tamil, Telugu, Kannada and Devanagari. Lyrics stay in the script you typed. [Read the notation guide](docs/NADASCRIPT.md) for keyboard syntax, account saves, classroom sharing and export limits.

### Practise pitch and rhythm

[![Practice Studio with the controls for a practice session](docs/images/practice.jpg)](https://nadaverse.abarjun.online/)

| Open | Try |
| --- | --- |
| Ear Training | Identify intervals and compare swaras against a tonic. |
| 72 Melakartas | Explore the parent scales and compare their swaras. |
| Gamaka Lab | Follow how pitch changes during an ornament. |
| Konnakol & Talas | Work through rhythmic groupings and cycle lengths. |
| Violin | Follow instrument-specific lessons and practice exercises. |
| Gurukulam | Organise a class and share work with students. |
| Perform & Kutcheri | Plan a concert sequence and use the stage view. |
| MIR & Spectrogram | Inspect a sound visually. Treat pitch and raga estimates as practice aids. |

### Choose where your work lives

Device drafts use browser storage. Anyone sharing that browser profile may see them. **Export a backup before clearing site data.** Account saves, version history and classroom sharing require the API. Community publication requires a separate submission and review.

NadaScript microphone practice measures pitch in the browser. A straight-pitch reference cannot judge the musical intent of a gamaka. See [audio analysis](docs/MUSIC_INFORMATION_RETRIEVAL.md) and [data handling](docs/PRIVACY_DATA_LIFECYCLE.md).

## Run locally

Use a recent Node.js 22 or 24 release, npm and Git. For account and classroom features, also install Python 3.12.

```sh
git clone https://github.com/AnandBinuArjun/NadaVerse.git
cd NadaVerse/web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) or go straight to the [local studio](http://localhost:3000/nadascript).

<details>
<summary><strong>Start the API in a second terminal</strong></summary>

From the repository root on macOS or Linux, run the following commands.

```sh
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

On Windows PowerShell, create the environment with `py -3.12 -m venv .venv` and activate it with `.\.venv\Scripts\Activate.ps1`. Development mode creates local SQLite tables. Visit [API docs](http://localhost:8000/docs) and [database readiness](http://localhost:8000/api/v1/health/readiness).

For existing databases, read the [migration notes](docs/NADASCRIPT.md#deployment) first. Local development settings are unsuitable for a public deployment.

</details>

## Documentation

| Goal | Start here |
| --- | --- |
| Understand the system | [Architecture](docs/architecture.md) · [Web client](web/README.md) · [Backend](backend/README.md) |
| Run checks | [Testing](docs/TESTING.md) · [GitHub Actions](https://github.com/AnandBinuArjun/NadaVerse/actions) |
| Host an installation | [Deployment](docs/vercel_deployment.md) · [Release checklist](docs/testing-and-release-checklist.md) |
| Improve the project | [Contributing](CONTRIBUTING.md) · [Accessibility](ACCESSIBILITY.md) · [Changelog](CHANGELOG.md) |

Browse the [full documentation index](docs/README.md) for design notes, content review and earlier project reports.

## Community and support

NadaVerse is maintained by [Anand Binu Arjun](https://github.com/AnandBinuArjun) and [contributors](https://github.com/AnandBinuArjun/NadaVerse/graphs/contributors). The project is free to use, with no ads, paywalls or subscriptions.

- **Musicians and teachers** can [suggest a correction](https://github.com/AnandBinuArjun/NadaVerse/issues/new?template=musicological_correction.md). Include the source and the tradition or edition you learned from.
- **Learners** can [share feedback](https://github.com/AnandBinuArjun/NadaVerse/discussions) or [report a bug](https://github.com/AnandBinuArjun/NadaVerse/issues/new?template=bug_report.md).
- **Developers and translators** can start with the [contribution guide](CONTRIBUTING.md). Please follow the [code of conduct](CODE_OF_CONDUCT.md).
- **Sponsors** can [support hosting and maintenance](https://buymeacoffee.com/anandbinuarjun). Contributions are voluntary.

Report vulnerabilities [privately](SECURITY.md). For content rights or removal requests, [email the maintainer](mailto:anandbinuarjun@zohomail.eu).

## Licence

The software and associated documentation use the **MIT licence**. Unless otherwise marked, the educational and cultural material described in [LICENSE](LICENSE) uses **CC BY-SA 4.0**. Check the [rights ledger](docs/content-rights-ledger.md) and individual credits before reusing material.
