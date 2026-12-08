## Title

BONUS: See a single entry in full

## Value proposition

As a trans person
I want to open an entry from the overview
So that I can read everything I wrote

## Description

- Clicking a row in the overview opens the full entry.
- The detail view shows the full title, text and date. Category and mood are added by the category story.
- A button "Back to overview" returns to the overview.
- Uses the existing `GET /api/entries/:id` (owner only, 403 for foreign entries).

## Acceptance criteria

- [ ] Given I click an entry in the overview, then I see its full title, text and date.
- [ ] Given the entry is loading, then I see "Loading entry…".
- [ ] Given loading fails, then I see "Could not load your entry." and a "Retry" button.
- [ ] Given I click "Back to overview", then I see the overview again.
- [ ] Given I only see my own entries, never those of other users.

## Tasks

- [ ] Frontend: detail view with SWR (`getEntry(id)`), rows in the overview become clickable
- [ ] Tests: detail view, loading, error and retry, back to overview
