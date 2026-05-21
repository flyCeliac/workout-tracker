# Workout Tracker

A personal workout tracker. React + Vite frontend, small Flask backend that
stores logs in a single JSON file.

The Stats page includes a weekly cardio chart (with a 150-min target line) and
a per-week anatomical body heatmap that shades muscle groups by how much work
they got that week.

## Stack

- **Frontend**: React 18, Vite, [recharts](https://recharts.org/), [react-body-highlighter](https://www.npmjs.com/package/react-body-highlighter)
- **Backend**: Flask, single JSON file for storage (no database)
- **Fonts**: Bebas Neue + DM Mono from Google Fonts

## Quick start

You need Node 18+ and Python 3.10+.

### Backend

```bash
cd server
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python workout_server.py
```

This serves the API at `http://127.0.0.1:5003` and writes logs to
`./workout-logs.json` (override with the `WORKOUT_DATA_PATH` env var).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to the Flask backend.

## Production deploy

Build the frontend:

```bash
cd frontend && npm run build
```

Serve `frontend/dist/` as static files and reverse-proxy `/api/` to the Flask
backend. Examples in `server/deploy/`:

- `nginx-workout.conf.example` — nginx config to serve the static bundle and
  proxy the API
- `workout.service.example` — systemd unit running the backend via gunicorn

The backend has no built-in authentication. Add it at the proxy layer (basic
auth, an auth_request subrequest, or whatever you use) if the site is
internet-exposed.

## Data shape

`workout-logs.json` is a flat object keyed by exercise name. Cardio entries use
a `cardio:` prefix:

```json
{
  "Bench Press": [
    { "date": "2026-05-20", "weight": 135, "unit": "lb", "note": "" }
  ],
  "cardio:Run": [
    { "date": "2026-05-20", "duration": 30, "note": "easy" }
  ]
}
```

Each key keeps its 30 most recent entries (newest first); older entries are
dropped on insert.

## Customizing the exercise list

Exercises and their muscle mappings live in `frontend/src/data.js`. When you
add a new exercise, set its `muscle` field to a label that
`frontend/src/BodyHeatmap.jsx`'s `MUSCLE_TO_REGIONS` knows about, or add a new
mapping there. The library has a fixed muscle list, so some labels are
approximate (e.g. "Lats" maps to `upper-back`, "Serratus" to `obliques`).

## License

[Unlicense](LICENSE). Public domain. Do whatever you want.
