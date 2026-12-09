## Title

Delete a logged intake

## Value proposition

As a trans person
I want to delete an intake I have logged by mistake
So that my intake history only contains what really happened

## Description

- Each item in the "Intake log" list has a "Delete" button.
- Clicking it asks for confirmation: "Delete this intake?" with the buttons "Delete" and "Cancel".
- Deleting is permanent (no trash bin).
- Builds on "Log medication and hormone intake" (#20).
- Out of scope: undo, bulk delete, trash bin.
- Names, doses and notes are never logged.

## Acceptance criteria

- [ ] Given an intake in the list, when I click "Delete", then I see the confirmation "Delete this intake?" and nothing is deleted yet.
- [ ] Given the confirmation is shown, when I click "Delete", then the intake disappears from the list and I see the alert "Intake deleted."
- [ ] Given the confirmation is shown, when I click "Cancel", then the intake stays in the list.
- [ ] Given I delete the last intake, then the list shows "No intakes logged yet."
- [ ] Given the server is unreachable, when I confirm the deletion, then I see "Could not delete your intake. Please try again." and the intake stays in the list.
- [ ] Given an intake that belongs to another user, when I try to delete it, then the request returns 403 and nothing is deleted.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (confirmation, delete, cancel, empty list, server error, owner only)
- [ ] Backend: `DELETE /api/intakes/:id` with owner check (403, 404 for unknown id); no names, doses or notes in logs
- [ ] Frontend: "Delete" button per item with confirmation dialog, alerts and empty state
