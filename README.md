# Aim the Gold

Aim the Gold is an archery training app prototype focused on fast photo-assisted target recording.

## Current Prototype

The first runnable prototype supports:

- Creating a local training session.
- Simulating photo-based target recognition.
- Reviewing detected arrow hit points on a standard 10-ring target.
- Adding or deleting hit points manually.
- Saving ends to local browser storage.
- Viewing score, arrow count, end count, grouping, and center offset analytics.
- Switching between recent local sessions.

## Run Locally

```bash
npm install
npm run dev
```

The dev server runs on `http://127.0.0.1:5173/` by default.

## Verify

```bash
npm test
npm run build
```

## Notes

Photo recognition is currently mocked so the workflow can be tested before adding a real computer-vision service.
