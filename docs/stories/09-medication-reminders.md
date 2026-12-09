## Title

Medication reminders in the app

## Value proposition

As a trans person
I want to be reminded in the app when it is time to take a medication or hormone
So that I do not forget an intake and can log it with one click

## Description

- Page "Reminders" with a form "New reminder" and a list of my reminders:
  - Name (required, max. 100 characters, free text)
  - Time of day (required, daily, local time)
- A reminder is due when its time has passed today and no intake with the same name has been logged today (see #20).
- While the app is open, a banner "Time to take <name>." appears for each due reminder with the buttons "Log intake" and "Dismiss".
  - "Log intake" opens the form from #20, prefilled with the name and the current date and time.
  - "Dismiss" hides the banner until the next scheduled time.
- Each reminder in the list has a "Remove" button.
- Reminders only work while the app is open: no push notifications, no e-mail, no third-party services.
- Builds on "Log medication and hormone intake" (#20).
- Out of scope: snooze, weekly or custom schedules, editing a reminder, statistics.
- Names are medical data: never logged, only visible to their owner.

## Acceptance criteria

- [ ] Given a name and a time are filled in, when I click "Save", then the reminder is stored and appears in the list with the alert "Reminder saved."
- [ ] Given the name is empty or only whitespace, when I click "Save", then nothing is stored and I see "Please enter a name." under the name field.
- [ ] Given a reminder is due and the app is open, then I see the banner "Time to take <name>." and after clicking "Dismiss" it is hidden until the next scheduled time.
- [ ] Given the banner is shown, when I click "Log intake", then the form from #20 opens with the name filled in and the current date and time.
- [ ] Given a reminder in the list, when I click "Remove", then it disappears and I see "Reminder removed."
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your reminder. Please try again." and my input is kept.
- [ ] Given another user has reminders, then I only see my own and a request for another user's reminder returns 403.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (save, empty name, due banner and dismiss, log intake prefilled, remove, server error, owner only)
- [ ] MongoDB: `reminders` collection (ownerId, name, time, createdAt)
- [ ] Backend: `POST /api/reminders`, `GET /api/reminders`, `DELETE /api/reminders/:id` with validation and owner check; no names in logs
- [ ] Frontend: page "Reminders" with form and list; due check in the browser while the app is open; banner with "Log intake" and "Dismiss"
