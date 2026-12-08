## Title

See all entries in a timeline overview

## Value proposition

As a trans person
I want to see all my entries in one chronological overview
So that I can quickly find events and keep track of my progress

## Description

- Overview is the start page after sign in.
- Entries are sorted by date, newest first.
- Entries of the same day are grouped under one date heading (the date is shown once per day).
- Each row shows: title and the first 100 characters of the text (the category label is added by the category story).
- Out of scope: opening a single entry (separate story "BONUS: See a single entry in full").
- The entry form (story 02) is on the same page, above the list. After saving, the list is reloaded.

## Acceptance criteria

- [ ] Given I have entries, then they are listed newest first by their date.
- [ ] Given several entries have the same date, then the date is shown only once above them.
- [ ] Given I have no entries, then I see "No entries yet. Write your first one."
- [ ] Given entries are loading, then I see "Loading entries…".
- [ ] Given loading fails, then I see "Could not load your entries." and a "Retry" button.
- [ ] Given I save a new entry, then it appears in the list without reloading the page.
- [ ] Given I only see my own entries, never those of other users.
- [ ] Given I am signed in as user A, when I request an entry of user B via the API, then the API responds with 403 and no data.
- [ ] Given I am signed out, when I open any diary route, then I am redirected to the sign-in page.

## Tasks

- [ ] Backend: `GET /api/entries`, `GET /api/entries/:id` (owner only)
- [ ] Frontend: overview page with SWR, routes in `src/App.tsx` (signed-out users are redirected to the sign-in page)
- [ ] Tests: sorting, empty state, loading, error and retry, 403 for foreign data, redirect when signed out
