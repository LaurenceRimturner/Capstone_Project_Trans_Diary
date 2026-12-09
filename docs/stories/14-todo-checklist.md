## Title

To-do checklist

## Value proposition

As a trans person
I want a checklist of things I still have to do, including a ready-made list for a name change
So that I do not forget any step, for example informing my bank

## Description

- Page "To-do" with a form "Add task" and a list of tasks below it. Separate from diary entries (own collection `todos`).
- Form "Add task": Task (required, max. 200 characters, free text).
- Each task has a checkbox; checking it marks the task as done, unchecking it reopens it. The state is stored.
- The list shows open tasks first, then done tasks; within each group the oldest first.
- Button "Add name change tasks" adds these tasks (only those that are not in the list yet, matched by text):
  - Inform your bank
  - Inform your employer or school
  - Inform your health insurance
  - Update your ID card and passport
  - Inform your landlord and utility providers
  - Update your online accounts and subscriptions
- The app never asks for or stores a name; the list only contains these task texts.
- Out of scope: editing and removing tasks (separate story), due dates, reminders, country-specific advice.
- Tasks are sensitive: never logged, only visible to their owner.

## Acceptance criteria

- [ ] Given a task text is filled in, when I click "Save", then the task is stored as open, appears in the list and I see the alert "Task added."
- [ ] Given the task text is empty or only whitespace, when I click "Save", then nothing is stored and I see "Please enter a task." under the field.
- [ ] Given an open task, when I check its checkbox, then it moves to the done tasks and stays done after reloading the page; unchecking reopens it.
- [ ] Given I click "Add name change tasks", then the six tasks above are added as open tasks, tasks already in the list are not added twice, and I see the alert "Name change tasks added."
- [ ] Given I have no tasks yet, then the list shows "No tasks yet."
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your task. Please try again." and my input is kept.
- [ ] Given another user has tasks, then I only see my own and a request to change another user's task returns 403.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (add, empty text, check and uncheck, name change tasks without duplicates, empty list, server error, owner only)
- [ ] MongoDB: `todos` collection (ownerId, text, done, createdAt)
- [ ] Backend: `POST /api/todos`, `GET /api/todos`, `PATCH /api/todos/:id` (done) and `POST /api/todos/name-change` (without duplicates), all with owner check; no task texts in logs
- [ ] Frontend: route and page "To-do" with form (validation, alerts), checkbox list with open and done tasks, button "Add name change tasks" and empty state
