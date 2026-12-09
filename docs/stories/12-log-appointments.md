## Title

Log appointments

## Value proposition

As a trans person
I want to note doctor and other appointments with date and time
So that I keep all my appointments in one private place and do not miss one

## Description

- Page "Appointments" with a form "Add appointment" and a list below it. Separate from diary entries (own collection `appointments`).
- Form "Add appointment":
  - Title (required, max. 100 characters, free text, e.g. "Check-up")
  - Type (required): Doctor, Other (default: Doctor)
  - Date and time (required, default: today, current time)
  - Place (optional, max. 100 characters)
  - Note (optional, max. 500 characters)
- The list has two parts: "Upcoming" (soonest first) and "Past" (newest first).
- Reminders, editing and deleting are out of scope (separate stories).
- Titles, places and notes are medical data: never logged, only visible to their owner.

## Acceptance criteria

- [ ] Given a title is filled in, when I click "Save", then the appointment is stored and appears in the list with the alert "Appointment saved."
- [ ] Given the title is empty or only whitespace, when I click "Save", then nothing is stored and I see "Please enter a title." under the title field.
- [ ] Given I do not change the date and time, then today's date and the current time are used and the type is Doctor.
- [ ] Given upcoming and past appointments, then upcoming ones are listed first under "Upcoming", soonest first, and past ones under "Past", newest first.
- [ ] Given I have not added any appointment yet, then the list shows "No appointments yet."
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your appointment. Please try again." and my input is kept.
- [ ] Given another user has appointments, then I only see my own and a request for another user's appointment returns 403.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (save, empty title, defaults, upcoming and past order, empty list, server error, owner only)
- [ ] MongoDB: `appointments` collection (ownerId, title, type, startsAt, place, note, createdAt)
- [ ] Backend: `POST /api/appointments` with validation and `GET /api/appointments` (owner only); no titles, places or notes in logs
- [ ] Frontend: route and page "Appointments" with form (validation, alerts) and the lists "Upcoming" / "Past" with empty state
