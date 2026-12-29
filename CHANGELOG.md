# Changelog

[Project](README.md) · [Documentation](docs/README.md) · [Commit history](https://github.com/AnandBinuArjun/NadaVerse/commits/main/)

## Unreleased

### Added

- [NadaScript](docs/NADASCRIPT.md) for multi-section scores, six swara scripts, section loops, microphone practice and exports.
- Device drafts, versioned account saves, classroom reading and independently reviewed public scores.
- A [documentation index](docs/README.md), setup guides for both services and a release checklist.

### Changed

- Updated Next.js to 16.5.0 and ESLint to 10. Reconciled the [web lockfile](https://github.com/AnandBinuArjun/NadaVerse/commit/6215f0ad35ad16a6e7c17023f46d4dc28ca37233) and [Python requirements](https://github.com/AnandBinuArjun/NadaVerse/commit/9c7ee543ac4c796c463df9b9ecc6eb16d69e30d2).
- Public registration now limits new accounts to student and teacher roles. Review pre-existing privileged accounts.

### Upgrade notes

Back up persistent data and follow the [migration instructions](docs/NADASCRIPT.md#deployment). The notation migration is `ba86cf1dd429`. Configure trusted reviewer IDs before opening approvals.

## [1.0.0-beta] - 2026-10-17

### Security & Code Quality Hardening
- **Role-Based Access Control (RBAC) Hardening:**
  - Added user roles (`student`, `teacher`, `editor`, `admin`) to `User` database model and auth schemas.
  - Added `get_current_editor_or_admin` security dependency enforcing HTTP 403 Forbidden on editorial moderation endpoints (`/api/v1/corrections/{id}/review`, `/api/v1/heritage/editorial/pending`, `/api/v1/heritage/{id}/review`).
  - Added regression test suites validating that regular students/teachers cannot approve corrections or heritage articles while authorized editors can.
- **Client Auth Consistency & API Base URL Unification:**
  - Unified local storage token retrieval across all components to check both `nadaverse_token` and `nadaverse_access_token`.
  - Fixed relative API path calls in `TeacherStudentWorkspace.tsx`, `HeritageArchive.tsx`, and `ExplainablePracticeCompanion.tsx` to prepend `API_BASE_URL`.
  - Added transparent Next.js API proxy rewrites in `web/next.config.ts` mapping `/api/v1/:path*` to `NEXT_PUBLIC_API_URL` or `http://localhost:8000`.
- **Musicological Just Intonation Ratio Consolidation:**
  - Created canonical microtonal module `web/src/lib/carnaticRatios.ts` defining `STANDARD_SWARA_RATIOS`, `SWARASTHANA_DEFINITIONS`, `getSwaraRatio`, and `getSwaraFrequency`.
  - Refactored `RagaCard.tsx`, `RagaComparisonModal.tsx`, `GradedExercises.tsx`, `TunerCompanion.tsx`, `ShrutiCompanion.tsx`, `SwarasthanaVisualizer.tsx`, and `listeningLibraryData.ts` to source ratios and swarasthana metadata from the canonical module, eliminating divergent tuning definitions.
  - Unified tonic note options in `AudioCalibrationWizard.tsx` with `audioEngine.ts` `TONIC_OPTIONS`.
- **Observability & Error Telemetry:**
  - Implemented React `<ErrorBoundary>` component with cultural Carnatic styling ("Nada Shanti") and recovery controls, wrapping the entire Next.js application tree.
  - Implemented client-side error telemetry beaconing (`web/src/lib/errorMonitoring.ts`) using non-blocking `navigator.sendBeacon` targeting `POST /api/v1/telemetry/errors`.
  - Added `POST /api/v1/telemetry/errors` endpoint in FastAPI backend with structured error logging and Pytest coverage.

### Added
- **Playable Carnatic Composition Library & Interactive Player (`InteractiveCompositionPlayer.tsx` & `CarnaticCompositionLibrary.tsx`):**
  - **Comprehensive Multi-Category Library:** Searchable, filterable catalog spanning all 6 primary repertoire forms: Tana Varnams (*Ninnukori* in Mohanam), Kritis/Keerthanams (*Vatapi Ganapatim* in Hamsadhwani), Geethams (*Sri Gananatha* Pillari Geetham in Malahari), Swarajathis (*Rara Venu Gopa Bala* in Bilahari), Varisais/Abhyasa Ganam (*Sarali Varisai 1* in Mayamalavagowla), and Carnatic Violin Practice Studies (String-Crossing & Bow Balance).
  - **Formal Versioned Data Model (`schemaVersion: 1.0.0`):** Structured specification representing microtonal Just Intonation harmonic ratios relative to Adhara Sa, akshara/matra durations mathematically verified against Tala cycle totals, full section breakdown (Pallavi, Anupallavi, Muktayi Swaram, Charanam, etc.), gamaka curves (Jaru glides, Kampita microtonal vibrato), bilingual Sahitya lyrics, and violin finger/bow annotations.
  - **Drift-Free Audio Hardware Clock Note Scheduler:** Notes are scheduled precisely against `audioContext.currentTime`, avoiding UI timer drift. Includes `stopAllSwaraNotes()` instant cancellation and continuous highlight synchronizer running in a `requestAnimationFrame` loop.
  - **Interactive Playback & Practice Controls:** Play, pause, resume, restart, tempo slider (36–140 BPM), 3 Kalam speed multipliers (0.5x Slow Practice, 1x 1st Kalam, 2x 2nd Kalam), loop section toggle, section tab navigation, integrated Tanpura drone accompaniment, and full keyboard accessibility (`Space`, `L`, `V`, `ArrowLeft`, `ArrowRight`).
  - **Carnatic Violin Practice Mode:** Dynamic overlay on notation sheet showing Carnatic string numbers (String 1 = Tara Sa, String 2 = Madhya Pa, String 3 = Madhya Sa, String 4 = Mandra Pa), finger numbers (0 to 3), and traditional bowing glyphs ($\sqcap$ Down-Bow, $\vee$ Up-Bow). Includes optional microphone pitch helper with explicit traditional aesthetic disclaimer.
  - **Cultural Provenance & 100% Free Status Guarantee:** Every composition references classical treatises (*Sangita Sampradaya Pradarsini*, *Sangita Saramrita*, *Purandara Dasa Kirtana Sangraha*), labeled as verified Public Domain with zero subscriptions, advertisements, or paywalls.
  - **Backend API & Schema Validation:** Added `GET /api/v1/compositions`, `GET /api/v1/compositions/{slug}`, and `POST /api/v1/compositions/validate` with automated Pytest coverage (`test_compositions_api`).
  - **System Integration:** First-class navigation tab in desktop/mobile `Navbar`, interactive Home page showcase banner, Explore tab pill, and universal spotlight search indexing in `CommandPalette` (`Ctrl+K`).
- **Carnatic Violin Practice Studio Slice (`ViolinPracticeStudio.tsx`):**
  - **Structured 3-Level Learning Curriculum:** 8 comprehensive lessons covering posture and instrument setup (Sukhasana sitting, scroll resting on right foot, relaxed thumb), Pa-Sa-Pa-Sa tuning, long-bow tone production (Uttana/Pratyuttana), string crossings across 3 speeds (Kalams), Sarali/Jantai varisais, introductory gamakas (Kampita, Jaru), and vocal accompaniment listening.
  - **Pa-Sa-Pa-Sa Tuning Assistant:** Visual tuner featuring real-time cents deviation meter, stability indicator, signal level, green in-tune lock, manual audio drone reference fallback, and peg safety guidelines.
  - **Long-Bow Timer & Reflection Checklist:** Animated visual progress bar with audio cue beeps, frog/tip tone self-checklist, and direct integration with the personal Sadhana Journal.
  - **Fretless Fingerboard Trainer:** Interactive visualizer displaying string and swarasthana positions with microtonal disclaimer (rejecting 12-TET frets).
  - **Integration:** First-class navigation tab in desktop/mobile navbar and Command Palette (`tool-violin-studio`).
  - **Automated Verification:** `test_violin_curriculum_progress_and_practice` (pytest), Next.js 16.4 production build, ESLint (0 errors, 0 warnings).
- **Formal Roadmap Deliverables:**
  - Added `docs/carnatic-feature-gap-matrix.md` with full breakdown of violin, multi-instrument, and cross-Carnatic features.
  - Added `docs/violin-learning-product-spec.md` with complete pedagogical, acoustic, and technical specifications.
  - Added `docs/carnatic-content-review-and-rights.md` establishing item-level treatise provenance and DMCA notice/takedown policies.
- **Raga Exploration & Side-by-Side Comparison Modal (`RagaComparisonModal.tsx`):**
  - Interactive comparative scale analyzer allowing any two ragas from the verified corpus to be compared side-by-side.
  - Microtonal Just Intonation swara audiation for both scales using mathematical frequency ratios.
  - Swara interval matrix automatically computing shared swaras, unique swaras to Raga A, and unique swaras to Raga B.
  - Prominent musicological disclaimer in English and Malayalam (`ml`): "A raga is an organic melodic entity defined by gamakas, prayogas (characteristic phrases), and traditional lineage—not merely an unadorned mathematical scale."
  - Direct integration with AI Tutor to query comparative prayogas and historical development.
  - Launchable from the Global Command Palette (`Ctrl+K` / `⌘K`), individual Raga Cards, and Raga Explorer quick bar.
- **Student Submission & Feedback Retrieval Endpoint (`teaching.py`):**
  - Added `@router.get("/assignments/{assignment_id}/my-submission")` allowing enrolled students to view their submitted practice reflections, acoustic scores, and teacher reviews with strict object ownership validation.
  - Added regression test `test_teacher_supported_learning_workflow` asserting student retrieval of reviewed feedback.
- **Service Worker Cross-Origin & Query-String Isolation (`web/public/sw.js`):**
  - Added same-origin check (`url.origin === self.location.origin`) disallowing external third-party requests from entering the application cache.
  - Enforced zero-query-string rule (`!url.search`) on public HTML allowlist caching, preventing authenticated token or tracking parameter leakages.
  - Expanded `web/scripts/test-sw-privacy.mjs` to 13 automated invariant tests.
- **Publication Readiness & Release Documentation Suite:**
  - Added `docs/publication-readiness-audit.md` detailing findings, severity, evidence, and deployment-only checks.
  - Added `docs/feature-gap-matrix.md` cataloging all 18 roadmap capabilities across `EXISTS`, `PARTIAL`, `MISSING`, and `NEEDS_VALIDATION`.
  - Added `docs/release-evidence.md` with commit SHA, command outputs, and database lifecycle notes.
  - Added `docs/content-rights-ledger.md` with item-level rights and edition evidence.
- **Curated Listening Library (`CuratedListeningLibrary.tsx` + `listeningLibraryData.ts`):**
  - Structured, evidence-based *Kelvi Gnanam* (കേൾവി ജ്ഞാനം) listening discovery space covering cornerstone forms (Geetham, Swarajathi, Varnam, Krithi, and Thillana).
  - Web Audio API melodic phrase audiation with real-time swara note visualizer synchronized to the user's selected Adhara Sa.
  - Multi-dimensional pedagogical analysis: Jeeva Swara identification, gamaka contours, laya/tala eduppu, and structural highlights.
  - Direct actions: "Practise in Studio" (auto-configures raga & tala), "Ask AI Tutor", and primary treatise evidence inspection.
  - 100% Free, zero paywalls, public domain / CC-BY-SA 4.0 classical heritage.
- **Global Spotlight Command Palette (`CommandPalette.tsx`):**
  - Universal keyboard listener triggering on `Ctrl+K`, `Cmd+K`, or `/`.
  - Instantaneous fuzzy search across all 72 Melakarta + Janya Ragas, Talas, Instruments, Composers, Curriculum Lessons, Compositions, and Glossary Terms.
  - Quick action launcher: Tanpura drone toggle, AI tutor queries, Practice Studio jump, Audio Calibration Wizard, Offline Pack Manager, and bilingual language toggle.
  - Keyboard arrow navigation, enter-to-select, escape-to-close, category chips (`#all`, `#ragas`, `#talas`, `#listening`, `#lessons`, `#tools`), and recent search memory via `localStorage`.
  - Desktop Navbar trigger pill with `⌘K` micro-badge and mobile drawer search integration.
- **Daily Sadhana Planner (`DailySadhanaPlanner.tsx`):**
  - Configurable daily practice routines for 15, 30, 45, and 60 minutes across Beginner, Student, and Practitioner levels.
  - Deterministic 5-step sequence: Shruti Alignment $\to$ Swaravali Drills $\to$ Tala/Alankaram $\to$ Raga Study $\to$ Reflection.
  - Drag-and-drop / up-down activity reordering, duration increments (+/- minutes), and direct integration with session logging.
- **Practice Playlist Runner (`PracticePlaylistRunner.tsx`):**
  - Sequenced practice playlists with loop repetitions, target Kalam lock, target BPM, and swara notation.
  - Preloaded with 15-minute fundamental warmups and Jantai sphuritam drills.
  - Documented JSON export and import for student practice routines.
- **Audio Calibration Wizard (`AudioCalibrationWizard.tsx`):**
  - Guided pre-practice microphone diagnostic measuring input gain level, ambient room noise floor, and clipping warnings.
  - User-configurable Adhara Shadjam (Tonic pitch) with sine tone reference generator.
  - Manual fallback mode when microphone access is denied.
- **Source & Provenance Inspector (`SourceProvenanceModal.tsx`):**
  - Transparent manuscript metadata modal for ragas, talas, instruments, and treatises.
  - Displays codifier, historical era, critical edition/page, sampradaya lineage variations, and verbatim treatise shlokas.
  - One-click integration with the peer-review edit submission queue (`SuggestCorrectionModal`).
- **Offline Learning Packs Manager (`OfflinePackManager.tsx`):**
  - Modular offline package downloader for Abhyasa Gana Foundations, Raga Mastery, Tala Studio, and Heritage Archive.
  - Browser StorageManager quota display and clean package uninstallation.
- **Peer-Reviewed Content Corrections Queue:**
  - Added `ContentCorrection` SQLAlchemy model and API endpoints (`POST /api/v1/corrections`, `GET /api/v1/corrections/pending`, `POST /api/v1/corrections/{id}/review`).
- **Synthetic Pitch Detection Test Suite (`web/scripts/test-pitch.mjs`):**
  - 10 automated test cases evaluating autocorrelation pitch detection across 8 Carnatic swaras in Just Intonation ($\le 0.1$ cents error), silence threshold rejection, and noise rejection.
- **Single Head Alembic Migration:**
  - Codified migration revision `95d82f7c0a11` covering all 6 feature tables (`learning_groups`, `group_members`, `group_invitations`, `assignments`, `assignment_submissions`, `assignment_feedback`, `heritage_entries`, `content_corrections`) and session lifecycle columns.

- **Mobile Browser Audio Resilience & Lifecycle Auto-Recovery (`audioEngine.ts` & `audioKeepAlive.ts`):**
  - Resolved mobile browser audio silence occurring when returning to un-refreshed tabs on iOS Safari and Android Chrome.
  - Implemented global one-time hardware bus touch unlocker playing an inaudible 1-sample buffer on first user gesture.
  - Added lifecycle listeners (`visibilitychange`, `pageshow`, `focus`) with automatic context recovery for `suspended` and WebKit `interrupted` states.
  - Clamped Tala scheduler lookahead on app foregrounding to eliminate drift spikes and main-thread freezes.
  - Awaited context un-suspension before scheduling gain ramps in Tanpura, Tala, and Swara note synthesis.
- **Visual Kriya Hand Gesture Indicators & Tala Screen-Reader Support (`TalaStudio.tsx`):**
  - Integrated dynamic visual kriya hand gesture indicators (👏 Thattu palm clap, 👋 Veechu upturned palm wave, ☝️ Finger count tap) across all akshara beat cards in the Tala progression grid.
  - Implemented polite `aria-live` real-time cycle position announcements and comprehensive `aria-label` descriptors for full screen-reader compliance (WCAG 2.2 AA).
- **Audio Consent Enforcement:**
  - `ExplainablePracticeCompanion.tsx` initializes consent to `false`. MediaStream and AudioContext instantiation strictly prevented until user opt-in.
  - `backend/app/schemas/audio_practice.py` enforces mandatory `user_consent_granted: bool`.
- **Acoustic Trust & Labels:**
  - Removed unqualified "Verified" claims; scoped to `"Treatise-Documented Organology"` and `"Canonical Learning Raga"`.
  - Surfaced local heuristic fallback provenance (`local_heuristic_estimate`) and separated measured vs inferred metrics.
- **Practice Session Lifecycle:**
  - Added `PATCH /api/v1/practice/sessions/{id}/abandon` to cancel abandoned sessions and zero duration.
  - Added `GET /api/v1/practice/summary` providing authoritative completed sessions, minutes, 7-day volume, and streaks with UTC timezone safety.
  - `SadhanaTracker.tsx` CSV/JSON exports now strictly filter out demo records (`!s.isDemo`).
- **Traceable AI Citations:**
  - AI Gateway responses now trace citations to Corpus Record IDs, primary edition, and verbatim quotes.
  - Collapsible Evidence Inspector drawer integrated into `TutorModal.tsx`.
- **API URL Sanitization:**
  - Updated `web/src/lib/api.ts` with `resolveApiBaseUrl()` to prevent trailing slash and `/api/v1` duplication, defaulting safely to window origin in production.
- **Service Worker Cache Security:**
  - Bumped cache to `nadaverse-cache-v2`, strictly ignore requests with `Authorization` headers, bypass all `/api/` endpoints with 503 offline JSON.
- **Account Deletion Cascade:**
  - Deletion cascades across all bookmarks, progress, sessions, assignments, and submissions, and anonymizes author identity in public heritage records and corrections.
- **Updated Contact Email:**
  - Updated community and accessibility email to `anandbinuarjun@zohomail.eu`.

### Security
- **Service Worker v3 Privacy Hardening (`web/public/sw.js`):**
  - Upgraded to `nadaverse-cache-v3` with explicit `PUBLIC_HTML_ALLOWLIST` restricting offline HTML caching strictly to public routes.
  - Added strict guards bypassing cache for `Cookie`, `Authorization`, and Next.js RSC navigation headers/queries.
  - Enforced `isCacheableResponse()` rejecting `Set-Cookie`, `no-store`, and `private` responses from entering CacheStorage.
  - Added automated test suite `web/scripts/test-sw-privacy.mjs` verifying all 11 privacy invariants.
- **AI Gateway Secret & Confidence Hardening (`backend/app/services/ai_gateway.py`):**
  - Removed API key query parameter from Gemini REST URL, transmitting key exclusively via `x-goog-api-key` HTTP header.
  - Calibrated confidence scoring: `confidence_level` is only set to `"high"` when verified primary treatise citations exist.
  - Codified explicit `"Unable to verify:"` refusal prefix when query cannot be grounded in reviewed corpus.
- **Production Proxy & Rate Limiter Observability (`backend/app/core/rate_limit.py` & `config.py`):**
  - Added `TRUSTED_PROXIES` environment variable configuration allowing reverse proxies (Vercel, Render) to be recognized.
  - Added `X-RateLimit-Scope` header (`distributed-cluster` vs `local-process-degraded`) to provide transparent observability into rate limit fallback state.
- **Item-Level Rights Ledger & Quarantine Protocol (`docs/content-provenance-and-licensing.md`):**
  - Codified Section 6 Item-Level Rights Ledger tracking creator, source, edition, license basis, offline caching rights, and verification review date for all assets.
  - Codified Section 7 Content Quarantine Protocol for 24-hour triage, exclusion, and audit of any contested or unverified material.
- **CI Pipeline Verification (`.github/workflows/ci.yml`):**
  - Added synthetic pitch tests, service worker privacy tests, and Alembic single-head verification to automated CI workflows.
- Unicode NFKC normalization and prompt injection guardrails active on AI gateway endpoints.
- Strict cross-user authorization tests on Gurukulam teacher/student classes.
