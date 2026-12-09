---
name: create-issue
description: Turn an idea into a GitHub issue using the project's fixed template (title, value proposition, description, acceptance criteria, tasks), optionally as a sub-issue of an epic. Shows a draft and only creates the issue after the user agrees.
argument-hint: <your idea> [--epic <n>]
disable-model-invocation: true
---

# create-issue

Arguments: `$ARGUMENTS` is the user's idea, optionally followed by `--epic <n>` (issue number of the parent epic). If the idea is empty, ask for it.

## Template

The issue body always has exactly these sections in this order. The issue title is the **Title** (short, specific, no prefix).

```markdown
## Title

<same as the issue title>

## Value proposition

As a <actor>
I want a <feature>
So that <benefit>

## Description

- Scribble / design or text
- Precise, no unnecessary information

## Acceptance criteria

- [ ] <testable statement>

## Tasks

- [ ] <task for the dev team>
```

## Steps

1. Read the idea. If the actor, the feature or the scope is unclear, ask the user before drafting.
2. Draft the issue in the template above:
   - **Value proposition**: three lines as shown.
   - **Description**: short and precise; a sketch or a few bullets, nothing that is not needed.
   - **Acceptance criteria**: 3–7 testable checks, preferably Given/When/Then. Cover what happens when an entry is empty, how the feature behaves, error cases, and the **exact text of every alert or message**. Texts are English (see `CLAUDE.md`).
   - **Tasks**: concrete steps for the dev team (backend, frontend, tests). Keep tests first, as in `CLAUDE.md`.
   - Respect the privacy rules in `CLAUDE.md` (no mandatory name, pronoun or gender fields).
3. Check the draft: one story only, small enough for one branch and one PR; if it is too big, propose a split.
4. **Show the draft** to the user and wait for feedback. Revise as asked.
5. Only after the user explicitly agrees:
   1. Write the body to a temporary file in the scratchpad directory and run `gh issue create --title "<title>" --label <label> --body-file <file>`. The label is `MVP` (part of the MVP scope in the epic), or `bonus` (idea outside the MVP, e.g. an addition on top of the MVP entries). Propose one with the draft in step 4 and use the one the user confirms. Never add `enhancement`. MVP issues belong to epic #2, `bonus` issues belong to the epic #19; if `--epic` is missing or points to the wrong epic, say so with the draft.
   2. If `--epic <n>` was given: get the new issue's id with `gh api repos/{owner}/{repo}/issues/<new>  --jq .id` and link it with `gh api -X POST repos/{owner}/{repo}/issues/<n>/sub_issues -F sub_issue_id=<id>`. Then replace the matching checklist line in the epic's body with `- [ ] #<new> <title>` (or add it under **Tasks** if no line exists) using `gh issue edit <n> --body-file <file>`.
6. Report the issue URL and, if linked, the epic.

## Rules

- Never run `gh issue create` or edit the epic before the user has agreed to the shown draft.
- Do not change the section names or their order.
- Create exactly one issue per run.
