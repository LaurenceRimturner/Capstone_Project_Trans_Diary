# spira

Tagebuch-App für trans Personen (Abschlussprojekt): ein privater Ort für Stimmungen, medizinische / HRT-Informationen, rechtliche Schritte und persönliche Meilensteine.

## Funktionen (MVP)

- Anmeldung per GitHub OAuth
- Einträge anlegen, ansehen, bearbeiten und löschen
- Vier Kategorien: Mood, Medical / HRT, Legal / Authorities, Milestone
- Jede Person sieht und ändert nur ihre eigenen Einträge

## Datenschutz

Die Daten sind sehr sensibel. Deshalb gilt:

- Es werden weder Klarname, Pronomen noch Geschlecht verlangt oder gespeichert. Von GitHub wird nur die Subject-ID übernommen (kein Name, kein Avatar).
- Keine Drittanbieter: kein Tracking, keine Analytics, keine externen Fonts oder Embeds.
- Keine Einträge, Tokens oder Session-IDs in Logs.

## Struktur

- `backend/` – API (Node.js 22, Express, MongoDB, Session-Cookie nach GitHub OAuth)
- `frontend/` – React 19, TypeScript, Vite
- `docs/stories/` – User Stories mit Akzeptanzkriterien
- `.github/workflows/` – CI und Sonar

Die Arbeit ist in GitHub geplant: Epic „MVP – spira“ mit einer Story pro Sub-Issue.

## Start

Voraussetzung: Node.js 22.22 oder neuer.

```bash
cd backend && cp .env.example .env && npm install && npm run dev
cd frontend && npm install && npm run dev
```

Das Backend läuft auf Port 3000, das Frontend auf Port 5173 (`/api` wird ans Backend weitergeleitet). Die benötigten Umgebungsvariablen stehen in `backend/.env.example`.

## Checks

```bash
cd frontend && npm run lint && npm run build
```
