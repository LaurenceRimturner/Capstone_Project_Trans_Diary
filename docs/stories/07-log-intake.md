## Title

Log medication and hormone intake

## Value proposition

As a trans person
I want to log when I take a medication or hormone
So that I can see my intake history at a glance and do not have to remember it

## Description

- Page "Intake log" with a form and a list below it. Separate from diary entries (own collection `intakes`).
- Form "Log intake":
  - Name (required, max. 100 characters, free text, e.g. a medication or hormone)
  - Dose (optional, max. 50 characters, free text)
  - Date and time (required, default: now)
  - Note (optional, max. 500 characters)
- The list shows the signed-in user's intakes, newest first.
- Out of scope: reminders, statistics, editing and deleting intakes, suggestions or a medication database.
- Names, doses and notes are medical data: never logged, only visible to their owner.
- Builds on sign-in (#3); independent of the entry stories.

## Acceptance criteria

- [ ] Given a name is filled in, when I click "Save", then the intake is stored and appears at the top of the list with the alert "Intake logged."
- [ ] Given the name is empty or only whitespace, when I click "Save", then nothing is stored and I see "Please enter a name." under the name field.
- [ ] Given I do not change the date and time, then the current date and time are used.
- [ ] Given I enter more than 100 characters in the name, then the input stops accepting characters and a counter shows "100/100".
- [ ] Given I have not logged any intake yet, then the list shows "No intakes logged yet."
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your intake. Please try again." and my input is kept.
- [ ] Given another user has logged intakes, then I only see my own and a request for another user's intake returns 403.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (save, empty name, default date and time, max length, empty list, server error, owner only)
- [ ] MongoDB: `intakes` collection (ownerId, name, dose, takenAt, note, createdAt)
- [ ] Backend: `POST /api/intakes` with validation and `GET /api/intakes` (owner only, newest first); no names, doses or notes in logs
- [ ] Frontend: route and page "Intake log" with form (validation, counter, alerts) and list with empty state
