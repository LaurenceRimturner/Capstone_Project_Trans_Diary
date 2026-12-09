# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Diary app for trans people (bootcamp capstone): one private place for moods, medical / HRT info, legal steps and milestones. Users sign in with Google or Discord (OAuth) and manage diary entries. Categories (Mood, Medical / HRT, Legal / Authorities, Milestone) are a bonus story.

- Work is planned in GitHub: epic #2 ("MVP – Trans Diary") with one sub-issue per story. The story text is the source of truth: acceptance criteria and alert texts are in the issue (drafts in `docs/stories/`).
- UI language and alert texts: German (changed from English by the developer); keep texts consistent across the UI.

## Structure

Monorepo with two independent npm projects (no root `package.json`); run commands inside the folder.

- `frontend/` – React 19, TypeScript, Vite. Entry `src/main.tsx`, root component `src/App.tsx`.
- `backend/` – Node.js 22, Express, TypeScript, MongoDB, Google and Discord OAuth with a server-side session in an httpOnly cookie.
- `.github/workflows/` – CI (`ci.yml`) and Sonar.
- `docs/stories/` – story drafts.

## Stack

Currently installed: React 19, TypeScript, Vite, ESLint, better-auth, Tailwind CSS v4 (tokens in `src/styles/variables.css`), GSAP and bundled Fontsource fonts in `frontend/`; Express, dotenv, TypeScript (tsx, `tsc`), Mongoose, better-auth, Vitest, Supertest and `mongodb-memory-server` in `backend/`.

Target stack, **not set up yet** – each part is added by its own issue, do not assume it exists:

- Frontend: React Router, SWR, Vitest + React Testing Library (jsdom, `test` block in `frontend/vite.config.ts`), Prettier.
- Backend: ESLint.

Node.js 22.22+.

## Commands

Frontend (`cd frontend`):

- `npm run dev` – dev server on port 5173, proxies `/api` to the backend on port 3001
- `npm run build` – type-check and production build
- `npm run lint` – ESLint
- `npm run check` – type-check (`tsc -b`)
- Planned: `test:run`, `coverage`, `format`, `format:check`

Backend (`cd backend`):

- `npm run dev` – API on port 3001 (`PORT` overrides)
- `npm start` – runs `src/index.ts` with tsx
- `npm run check` – type-check (`tsc --noEmit`)
- `npm run test:run` – tests (Vitest, node environment, `backend/vitest.config.ts`)
- Planned: `lint`

Single test file (once Vitest exists): `npx vitest run path/to/file.test.tsx` from the respective folder.

Checks before every PR: everything that exists for the folders you touched (currently `check` + `lint` + `build` in `frontend/`, `check` in `backend/`; CI runs `check` in `backend/` and `lint` + `build` in `frontend/`). Add the planned scripts to this list as they are created.

## Conventions

- One feature branch (`feature/<n>-<slug>`) and one PR per issue; `<n>` is the issue number, e.g. `feature/3-oauth-login`.
- Test-first: write a failing test per acceptance criterion, then the minimal code.
- Frontend components and tests are `.tsx`; Vitest patterns must cover both, e.g. `src/**/*.{ts,tsx}`.
- Vitest globals are enabled (no imports of `test`, `expect`, `vi`).
- Frontend coverage settings go in `frontend/vite.config.ts`; never create a `vitest.config.ts` in `frontend/` (it would override the jsdom setup). The backend has no jsdom setup, so it may use its own Vitest config with the node environment.
- Frontend routes live in `frontend/src/App.tsx`; `BrowserRouter` is set up in `frontend/src/main.tsx`.
- API routes are prefixed `/api`. Every route that touches entries requires a signed-in user and only returns or changes the owner's data (otherwise 403).
- Alert texts, labels and empty states are in German and kept consistent.

## Working style

- The developer is a beginner and tries each issue on their own first; Claude helps when asked: small steps, explain, guide and review; build directly only when asked.
- Tests: one test per behaviour (test-first stays).
- Accessibility (ARIA, focus) gets its own sub-issue, not the feature tickets.
- Commit, push and change GitHub issues only when asked.

## Privacy rules

The data is highly sensitive; these apply to all code, tests and logs.

- Never require or store legal name, pronouns or gender in the app. From OAuth the provider's subject ID, name, email and avatar are stored (better-auth default); do not ask for anything else and never show them to other users.
- No third parties: no analytics, trackers, external fonts or embeds, and no sharing of data.
- Never log entry titles or texts, tokens or session IDs.
- Test data and fixtures must be invented, never real personal data.

## Environment and secrets

- Never read `.env*` or `secrets/`. Configuration is documented in `backend/.env.example` (variable names only, no values); keep it in sync when adding a variable.
- Variables (names only): `PORT`, MongoDB connection string, session secret, Google and Discord OAuth client ID and secret.
- Tests must not connect to a real MongoDB; use `mongodb-memory-server` or mocks.

## Off limits

- Never use `npm test` (watch mode); use `npm run test:run`.
- Never change a test to make it pass.
- Never lower a threshold or disable a rule to make a check green.
- Only do what the current issue asks for.
- Never work on `main`; never read `.env*` or `secrets/`.
