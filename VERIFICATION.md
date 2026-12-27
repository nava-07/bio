# Bio 2.0 — verification, 2026-12-27

## Cosmic background — latest local results

* Production build, TypeScript, targeted ESLint and 4 backend tests passed. Existing documents inherit defaults; invalid ranges, types, color strings and unknown keys are rejected.
* Chrome at 1440 × 900 on Intel UHD Graphics, ~3.2 seconds per mode, measured WebGL render submissions: Balanced 60.0 FPS, Full Experience 59.9 FPS, Low Performance 30.3 FPS. Full mode drew 3,341 star and 6,800 orbital points in this viewport. These short local samples are not device guarantees.
* Mobile Lighthouse on the local production build: **89 performance, 100 accessibility, 100 best practices, 100 SEO**. FCP 0.8 s, LCP 1.6 s, TBT 440 ms, CLS 0.007. The animated version has more main-thread work than the previous static hero. Splitting module loading and GPU initialization across idle callbacks reduced measured TBT from 590 ms in the first animated run.
* Verified animated shader time and rotation, shooting-star fade, pointer response, scroll states, theme changes, quality persistence, reduced motion, hidden-page suspension, simulated WebGL loss and restoration, blocked-WebGL fallback, contact submission, gallery interaction, live appearance preview, private draft persistence and publish using an isolated MongoDB instance. Chrome touch emulation covered 360, 390 and 768 px; physical mobile devices and Safari were not tested.
* Across 20 animated/static switches, Chrome heap inspection after garbage collection showed no retained canvases in static mode and stable DOM node and listener counts. This is a lifecycle smoke test, not a long-duration memory guarantee.
* Added `frontend/src/components/cosmos{,Shaders}.ts`, `frontend/src/app/cosmos.css`, `frontend/public/{nebula.webp,star-map.png}`. Updated `Background3D.tsx`, `MainSite.tsx`, app layout, recruiter and dashboard pages, fallback data, backend content validation, portfolio routes and tests.

## Original Bio 2.0 baseline (before the cosmic background)

**Navaneeth P** · [source](https://github.com/nava-07/bio) · [existing deployment](https://bio-khaki.vercel.app). Local HEAD matched `bio/main` at `c4c684c254b0cf27e9d7d14e451441fcca76ca91`. The local `origin` points to a different project (`biopic`); use the `bio` remote for this project. Local implementation tested, not pushed or deployed. Production database was inspected read-only, not migrated.

## Repository and link checks

GitHub returned 15 public repositories, including one fork (`first-contributions`) and the `nava-07` profile README. All **13** eligible repository URLs below are GitHub API `html_url` values. Each returned HTTP 200; all 13 corresponding local case-study pages also returned 200 with their own repository link. HTTP status verifies reachability, not functional correctness of other applications. Stacks describe repository evidence and published documentation. Public source does not imply completion.

| Project | Verified GitHub URL | Deployment check | Main technologies | Status |
|---|---|---|---|---|
| ResQ 360 | https://github.com/nava-07/ResQ | None listed | TypeScript, Socket.IO | Prototype, synthetic data |
| FutureForge | https://github.com/nava-07/futureforge | None listed | React, Express, MongoDB, Gemini | Public source |
| Pact AI | https://github.com/nava-07/pact-ai | None listed | TypeScript, React, Node.js, PayPal | Public source |
| LifeOS AI | https://github.com/nava-07/LifeOS | None listed | TypeScript, Python, React, FastAPI | Public source |
| Scanalyze | https://github.com/nava-07/Scanalyze | None listed | JavaScript, Express, Node.js | Public source |
| FarmWise AI | https://github.com/nava-07/FarmWise | None listed | Flutter, Dart, Java, Spring Boot | Public source |
| RepoPilot AI | https://github.com/nava-07/RepoPilot-Ai | None listed | Python, FastAPI, React, Ollama | Public source |
| Bio | https://github.com/nava-07/bio | https://bio-khaki.vercel.app — 200, prior release | Next.js, React, TypeScript, Express, MongoDB | Local 2.0 build passed |
| MyVault | https://github.com/nava-07/MyVault | None listed | React, Vite, Supabase | Public source |
| POWERGRID AI Helpdesk | https://github.com/nava-07/helpdesk | None listed | JavaScript, Express, MongoDB | Public source |
| ApnoAI | https://github.com/nava-07/apnoai-task-2-navaneeth | https://apnoai-task-1-navaneeth.vercel.app — 200, Task 1 portfolio | HTML, CSS, React | Task 2 card documented; confirm matching demo |
| Todo | https://github.com/nava-07/Todo-app | https://todo-app-chi-red-56.vercel.app — 404, omitted | HTML, JavaScript | Public source |
| Traveler | https://github.com/nava-07/nt-bookings7 | https://nt-bookings7.vercel.app — 404, omitted | HTML | Early site |

## Checks performed

* Node 24, local MongoDB 7.0.24, Express and Next.js 16.5.3. `npm test` in backend: 3/3 passed (pagination, exclusions, cache reuse, ID matching, overrides, validation, visibility). Live manual import and startup catch-up with an overdue local snapshot advanced the persisted synchronization timestamp. The hourly timer was not observed for 24 hours.
* Browser/API integration against a disposable database: origin rejection, anonymous studio and inbox denial, missing public seed route, sign-in, revocation after logout, contact validation, storage, read/delete, draft isolation, preview, publish, reviewed PDF upload, private draft access, attachment download, public file access and custom title preservation through sync passed. PDF test used a temporary blank document, never a public résumé.
* Production build and TypeScript passed. Targeted ESLint on new interactive pages/components and library code passed with no errors. `npm audit` reported zero known vulnerabilities for both updated dependency trees at check time. No exhaustive penetration test or whole-repository lint certification.
* Chrome at 360, 390, 768, 1024, 1440 and 1920 px: document width checks passed on home, recruiter and studio profile. Checked mobile navigation, theme, Ctrl K, assistant CGPA, project search/category/technology/sort controls, detail navigation, sign-in, studio preview and logout. No browser errors in this run. Axe reported zero violations on the tested home and studio profile states. Unknown project returned 404 and noindex; sitemap, robots and sharing image returned 200.
* Final local Chrome production run, reduced motion, no network throttling: FCP and LCP 660 ms, 266,621 bytes in observed resource entries. Verified the smaller mobile portrait, skill category expansion and skill search.
* Lighthouse 13.9.1 mobile, local production server: **96 performance, 100 accessibility, 100 best practices, 100 SEO**. FCP 0.8 s, LCP 1.5 s, total blocking time 240 ms, CLS 0, speed index 1.6 s. The earlier run before portrait resizing and deferring collapsed skills scored 94 for performance. These are individual lab runs, not field performance or live Vercel results.

## Evidence and remaining confirmation

* School, grade, 7.87 CGPA, hackathon results, Kaggle badges and internship certification are owner-supplied. The [ApnoAI README](https://github.com/nava-07/apnoai-task-2-navaneeth#readme) corroborates Sri Shakthi Institute of Engineering and Technology and the web development task. Portrait derived from that repository's `profile.jpg`. The database résumé path was missing locally and the tracked JPGs were unrelated. Upload an updated public résumé, credentials and any approved screenshots. Verify skill groupings, ApnoAI dates and demo, Ascentz role/dates/evidence and other coding profile URLs.
* ResQ and LifeOS documentation mention AWS Winter Hacks and Meta AI Developer Hackathon respectively. This alone does not prove registration, submission or placement. Confirm these and PayPal, AMD AI League, HackerRank Orchestrate, GeekStreak and Night Shift results before adding them.
* No matching eligible public repository found for Smart Citizen/UrbanNest, LifeHub, ZeroWaste Connect, Visual Code Studio, AISL, WebPulse, Outfit Analyzer, Food Recognition/Calorie Manager, Bus/Student Management, Past Project Explorer, Assignment Submit Registry, Job Finder, Tailor E-Commerce, House Price Prediction, Student Certificate Request, Music Player or Local Service Finder. Todo was not labeled MERN. Missing evidence for individual project challenges, future work and completion status is intentionally omitted.
* Old data included a defaced achievement, multiple settings records and no experience, education, project or skill records. Treat old accounts and Git history as compromised. Follow the [deployment instructions](README.md). Live Vercel/backend rollout, credential rotation, real email delivery, real résumé consistency, third-party account ownership and device-specific PDF behavior remain unverified.

## Changed files

* Root: `.gitignore`, `.env.example`, `README.md`, `VERIFICATION.md`. Removed `backend/.env`, `backend/node_modules/**` and `backend/uploads/**` from Git tracking while retaining local files.
* `backend/`: `package*.json`, `server.js`, `seeder.js`, `content.js`, `github.js`, `snapshot.json`, `export-public.js`, `controllers/contactController.js`, `middleware/authMiddleware.js`, `models/{Contact,User}.js`, `routes/{authRoutes,portfolio,uploadRoutes}.js`, `test/portfolio.test.js`. Removed obsolete `controllers/authController.js`.
* `frontend/`: `package*.json`, `next.config.ts`, Next-generated `AGENTS.md`, `public/{apnoai.webp,portrait.webp,portrait-small.webp,navaneeth.webp,share.jpg,geist.woff2,geist-license.txt,np.svg}`.
* `frontend/src/app/`: `layout.tsx`, `page.tsx`, `globals.css`, `favicon.ico`, `error.tsx`, `not-found.tsx`, `robots.ts`, `sitemap.ts`, `projects/[id]/page.tsx`, `achievements/[id]/page.tsx`, `recruiter/{page,print}.tsx`, `admin/{layout,loading}.tsx`, `admin/{login,dashboard,archive}/page.tsx`.
* `frontend/src/`: `components/{MainSite,Showcase,Connect,HackerTerminal}.tsx`, `lib/{load.ts,portfolio.ts,fallback.json}`. Pre-existing unrelated working-tree changes are excluded from this inventory.
