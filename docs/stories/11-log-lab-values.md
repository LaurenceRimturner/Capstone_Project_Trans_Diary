## Title

Log lab values

## Value proposition

As a trans person
I want to record my lab values with a date
So that I can keep track of my results from blood tests in one private place

## Description

- Page "Lab values" with a form "Add lab value" and a list below it. Separate from diary entries (own collection `labvalues`).
- Form "Add lab value":
  - Name (required, max. 100 characters, free text, e.g. a hormone level)
  - Value (required, number, decimal point or comma allowed, 0 or more)
  - Unit (optional, max. 20 characters, free text)
  - Date (required, default: today)
  - Note (optional, max. 500 characters)
- The list shows my lab values, newest date first.
- No reference ranges, no suggestions, no rating of values.
- Out of scope: editing and deleting, charts, statistics, import and export.
- Names, values and notes are medical data: never logged, only visible to their owner.

## Acceptance criteria

- [ ] Given name and value are filled in, when I click "Save", then the lab value is stored and appears in the list with the alert "Lab value saved."
- [ ] Given the name is empty or only whitespace, when I click "Save", then nothing is stored and I see "Please enter a name." under the name field.
- [ ] Given the value is empty or not a number, when I click "Save", then nothing is stored and I see "Please enter a number." under the value field.
- [ ] Given I do not change the date, then today's date is used.
- [ ] Given I have not added any lab value yet, then the list shows "No lab values logged yet."
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your lab value. Please try again." and my input is kept.
- [ ] Given another user has lab values, then I only see my own and a request for another user's lab value returns 403.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (save, empty name, invalid value, default date, empty list, server error, owner only)
- [ ] MongoDB: `labvalues` collection (ownerId, name, value, unit, date, note, createdAt)
- [ ] Backend: `POST /api/labvalues` with validation and `GET /api/labvalues` (owner only, newest date first); no names, values or notes in logs
- [ ] Frontend: route and page "Lab values" with form (validation, alerts) and list with empty state
