## Title

Photo diary

## Value proposition

As a trans person
I want to save photos with a date and a short note
So that I can look back at my journey in pictures, in one private place

## Description

- Page "Photo diary" with a form "Add photo" and a gallery below it. Separate from diary entries (own collection `photos`).
- Form "Add photo":
  - Photo (required, JPG, PNG or WebP, max. 5 MB)
  - Date (required, default: today)
  - Note (optional, max. 500 characters)
- The gallery shows my photos, newest date first.
- Photos are stored in our own MongoDB only and are served only to their owner through the signed-in API; there are no public image URLs.
- Metadata such as location and camera data (EXIF) is removed before storing.
- No third-party storage, CDN or image service.
- Out of scope: editing, deleting, linking photos to entries, albums, sharing.
- Photos and notes are highly sensitive: never logged, only visible to their owner.

## Acceptance criteria

- [ ] Given I choose a valid photo and do not change the date, when I click "Save", then the photo is stored with today's date, appears in the gallery with the alert "Photo saved." and the stored file contains no EXIF metadata.
- [ ] Given I have not chosen a photo, when I click "Save", then nothing is stored and I see "Please choose a photo."
- [ ] Given I choose a file that is not a JPG, PNG or WebP photo, then nothing is stored and I see "Only JPG, PNG or WebP photos are allowed."
- [ ] Given I choose a photo larger than 5 MB, then nothing is stored and I see "The photo is too large. Maximum size is 5 MB."
- [ ] Given I have not added any photo yet, then the gallery shows "No photos yet."
- [ ] Given the server is unreachable, when I click "Save", then I see "Could not save your photo. Please try again." and my input is kept.
- [ ] Given another user has photos, then I only see my own, and a request for another user's photo, or without being signed in, returns 403 and no image data.

## Tasks

- [ ] Tests first: one failing test per acceptance criterion (save with default date and no EXIF, no file, wrong type, too large, empty gallery, server error, owner only)
- [ ] MongoDB: `photos` collection (ownerId, contentType, data, date, note, createdAt); size limit enforced
- [ ] Backend: `POST /api/photos` (upload with type and size validation, EXIF removal), `GET /api/photos` (owner only, newest date first, without image data) and `GET /api/photos/:id/file` (owner only); no notes or file names in logs
- [ ] Frontend: route and page "Photo diary" with form (validation, alerts) and gallery with empty state
