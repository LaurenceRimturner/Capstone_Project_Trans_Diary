## Title

BONUS: Group entries by day

## Value proposition

As a trans person
I want entries of the same day grouped under one date
So that I can scan my timeline faster

## Description

- Builds on the entries overview (story 03): the overview shows the entries as a plain list, newest first.
- Entries of the same day are grouped under one date heading (the date is shown once per day).
- The heading shows the date as day, month name and year, for example "01 Mar 26".
- Each day is a block with the heading and a list of its entries; each row shows title and the first 100 characters of the text.

## Acceptance criteria

- [ ] Given several entries have the same date, then the date is shown only once as a heading above them.
- [ ] Given entries on different days, then each day has its own heading and its own list, the newest day first.
- [ ] Given a date heading, then it is shown as day, month name and year, for example "01 Mar 26" or "05 Sep 26".

## Tasks

- [ ] Frontend: group the entries of `Overview` by day (`section` with `h2` heading and a `ul` per day), format the date with a fixed list of month names
- [ ] Tests: date shown once per day, one list per day, date format
