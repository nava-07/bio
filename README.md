# Bio 2.0 — Navaneeth P

Next.js App Router / TypeScript frontend, separate Express 5 API and MongoDB. Routes: `/`, `/projects/<repository-name>`, `/recruiter`, `/robots.txt`, `/sitemap.xml`. Ctrl/⌘ K opens navigation and the optional developer terminal. The FAQ assistant uses published data.

## Before deployment

Earlier commits tracked `.env`, uploads and administrator credentials. Removing these from the current Git index does **not** erase history or invalidate copies. Restrict the old deployment, rotate all database, signing, admin and Cloudinary credentials, review logs and backups, and coordinate history cleanup with collaborators. Use a clean database with a dedicated least-privilege account. Review imported documents and records before publication. Do not reuse the old `.env`.

## Local setup

Use Node 24, npm and MongoDB 7+. Copy the relevant blocks of `.env.example` to `backend/.env` and `frontend/.env.local` separately. Generate a new signing secret with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Never prefix secrets with `NEXT_PUBLIC_`.

1. In `backend`, run `npm ci`. Supply `ADMIN_EMAIL` and `ADMIN_PASSWORD` to `npm run admin` via a temporary private environment (16+ characters, maximum 72 UTF-8 bytes). This provisions or resets only that account and invalidates its session. Remove those variables after use. There is no public registration or reset.
2. Run `npm test`, then `npm start` in `backend`. `/health` returns 200 when ready. On first boot the API initializes `portfolios` with the profile and GitHub snapshot.
3. In `frontend`, run `npm ci`, `npm run dev` and open `http://localhost:3000`. Use exactly the origin in `FRONTEND_URL`. For a production test use `npm run build` then `npm start`.

## Portfolio assistant

Set `OPENROUTER_API_KEY` in the backend hosting service's secret settings. Locally, use `backend/.env.local` with `npm start` in `backend`. Keep the key out of Vercel's frontend environment and Git. Leave `OPENROUTER_MODEL` unset for free models or choose a model ID explicitly.

`POST /api/assistant` accepts a question and up to three previous questions, with eight requests per minute per client IP. It sends only public portfolio facts and those questions to OpenRouter. Admin previews, missing credentials and provider failures use local portfolio answers. Disable the assistant under **Profile** to turn off both the public button and endpoint. Verify the “AI response” label after deployment.

## Publication

Sign in at `/admin/login`. Sessions last two hours; signing in again revokes the previous session. Use one editor at a time. **Save draft** persists private edits, **Preview** renders editor state, **Publish** updates public content, and **Reset edits** restores the published version locally. `/admin/archive` keeps the old editor for review. Legacy records do not automatically publish. Inbox and sync actions take effect immediately. `audits` records successful authenticated changes without request bodies.

Profile includes social links, SEO, assistant, theme and notice settings. Add coding links under profiles. Upload plain PDFs, PNGs, JPEGs or WebP files up to 4 MiB. Media is stored in MongoDB. Removing entries detaches media; review orphaned files before cleanup. The first reviewed résumé is active. Move older versions up to restore them. Check CGPA, experience and private details manually before marking a PDF reviewed. Without a published PDF the site offers a résumé request by email.

## Cosmic background

Use **Bio Studio → Background appearance** to change the sky. The inline preview reacts to controls immediately. **Preview** shows the full page with the proposed defaults, **Save draft** stores a private version, and **Publish** updates the public profile. Appearance is validated by the Express API and stored alongside the other settings in MongoDB. Existing profiles inherit Balanced defaults. Deploy the API before the frontend.

On the homepage, open **Ctrl + K → Background settings** to choose Full Experience, Balanced, Low Performance, Static Background or Animation Off. **Use site default** clears the local override. Disabling the background in Studio takes priority over local preferences. The starfield spans the whole portfolio, project pages and recruiter view. Printouts omit it. Reduced motion and unavailable WebGL use a still sky unless the background is off.

The public page loads one Three.js scene after initial rendering. `frontend/src/components/Background3D.tsx` manages preferences, fallback and lifecycle; `cosmos.ts` and `cosmosShaders.ts` handle rendering, motion and quality scaling. No additional services or credentials are required.

## Synchronization

The API checks at startup and hourly for snapshots older than 24 hours. Keep the process running for daily sync. **Sync GitHub** triggers the same worker immediately. A MongoDB lease serializes imports; errors retain the last good snapshot. The worker pages through public repositories and reuses languages and root `README.md` when push metadata is unchanged. `GITHUB_TOKEN` is optional (public read-only). Overrides are keyed by repository ID. GitHub controls identity and source URL.

To refresh bootstrap data, run `node github.js --snapshot` then `node export-public.js` in `backend`. Review `snapshot.json` before committing. `frontend/src/lib/fallback.json` contains a public projection for standalone development. With an API configured, a cold worker that cannot load the current publication omits projects until visibility is known.

## Deployment

[Deploy the API to Render](https://render.com/deploy?repo=https://github.com/nava-07/bio)

1. The root `render.yaml` creates a free Node 24 backend in Singapore and generates `JWT_SECRET`. For an existing Render service, update its settings instead of creating a duplicate.
2. Enter `MONGO_URI` (Atlas connection string with database name), `FRONTEND_URL` (exact production frontend origin, e.g. `https://bio-khaki.vercel.app`) and a fresh `OPENROUTER_API_KEY` in Render. Allow the service's outbound IP ranges in Atlas Network Access. If the first deploy failed while waiting for database access, redeploy.
3. Check `https://<assigned-host>.onrender.com/health` for `OK`. Set the Vercel project's `API_URL` to that Render origin, without `/health` or `/api`, and redeploy the frontend.
4. For a new database, provision the admin once with `npm run admin` from `backend` on a trusted machine using that same Atlas `MONGO_URI` and temporary admin variables as described in Local setup. Allow that machine’s IP in Atlas during provisioning.

* Deploy `backend` as a long-running Node web service with `npm ci --omit=dev` and `npm start`. Set `NODE_ENV=production`, fresh secrets and `FRONTEND_URL=https://bio-khaki.vercel.app` (comma-separated exact additional origins if needed). Configure `TRUST_PROXY_HOPS` only after verifying the trusted proxy chain and forwarded client IP. Limits use process memory; share a limiter before scaling beyond one instance.
* Vercel project root: `frontend`, Next.js preset, Node 24. Set `API_URL` to the HTTPS backend origin **without** a trailing slash or `/api` at build and runtime. Redeploy when changing it. Next rewrites `/api/*` to that origin so cookies stay first-party. Preserve the origin header.
* Optional email: configure `RESEND_API_KEY`, verified `MAIL_FROM` and recipient `MAIL_TO`. Success means MongoDB saved the contact; delivery failures are logged separately. Without these variables only the inbox is used.
* After deployment verify `/health`, `/api/portfolio`, `/recruiter`, `/admin/login`, draft/preview/publish, sync status and an inbox submission. Test the active PDF in a signed-out browser. See [verification report](VERIFICATION.md).
