## Title

Quickly add a milestone

## Value proposition

As a trans person
I want to add a milestone with a dedicated shortcut, separate from the regular entry form
So that I can quickly record important moments on my journey

## Description

- Button "Add milestone" in the entries overview, next to "New entry".
- It opens a short form "New milestone":
  - Date (required, default: today)
  - Title (required, max. 100 characters)
  - Text (optional, max. 5000 characters)
- Category is fixed to Milestone and is not shown as a field.
- Saved milestones are regular entries (category Milestone) and show up in the timeline like all others.
- Builds on "Create a diary entry" (#4): same `POST /api/entries`, same `entries` collection; no new fields.
- No fields for legal name, pronouns or gender.

## Acceptance criteria

- [ ] Given I am signed in and on the overview, when I click "Add milestone", then the form "New milestone" opens without a category field.
- [ ] Given a title is filled in, when I click "Save", then an entry with category Milestone is stored and I see it in the overview with the alert "Milestone saved."
- [ ] Given the title is empty or only whitespace, when I click "Save", then nothing is stored and I see "Please fill in a title." under the title field.
- [ ] Given I leave the text empty, when I click "Save", then the milestone is stored without text.
- [ ] Given I do not change the date, then today's date is used.
- [ ] Given I enter more than 100 characters in the title, then the input stops accepting characters and a counter shows "100/100".
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your milestone. Please try again." and my input is kept.
- [ ] Given I click "Cancel" with unsaved input, then nothing is stored.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (open form, save, empty title, empty text allowed, default date, max length, server error, cancel)
- [ ] Backend: allow `POST /api/entries` with category Milestone and empty text (text optional only for this category); owner taken from the session
- [ ] Frontend: "Add milestone" button in the overview
- [ ] Frontend: milestone form component (reuse the entry form parts from #4) with validation and alerts

