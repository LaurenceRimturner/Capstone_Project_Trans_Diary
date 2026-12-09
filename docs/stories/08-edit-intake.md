## Title

Edit a logged intake

## Value proposition

As a trans person
I want to correct an intake I have logged
So that my intake history stays accurate when I made a typo or picked the wrong time

## Description

- Each item in the "Intake log" list has an "Edit" button.
- It opens the form "Edit intake", prefilled with name, dose, date and time and note (same fields and limits as "Log intake", see #20).
- "Save" updates the intake; "Cancel" discards the changes.
- The list keeps its order (newest first by date and time); a changed date and time moves the item.
- Builds on "Log medication and hormone intake" (#20).
- Out of scope: deleting an intake (separate story), edit history.
- Names, doses and notes are never logged.

## Acceptance criteria

- [ ] Given an intake in the list, when I click "Edit", then the form "Edit intake" opens with its current values.
- [ ] Given I change a field, when I click "Save", then the intake is updated in the list and I see the alert "Intake updated."
- [ ] Given I clear the name or enter only whitespace, when I click "Save", then nothing is changed and I see "Please enter a name." under the name field.
- [ ] Given I click "Cancel" with unsaved changes, then the intake stays unchanged.
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not update your intake. Please try again." and my input is kept.
- [ ] Given an intake that belongs to another user, when I try to update it, then the request returns 403 and nothing is changed.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (open form, update, empty name, cancel, server error, owner only)
- [ ] MongoDB: add `updatedAt` to `intakes`
- [ ] Backend: `PUT /api/intakes/:id` with validation and owner check (403, 404 for unknown id); no names, doses or notes in logs
- [ ] Frontend: "Edit" button per item and edit form (reuse the form from #20) with validation and alerts
