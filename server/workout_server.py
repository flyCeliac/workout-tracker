"""Flask backend for the workout app.

Storage: a single JSON file holding the same shape the React frontend uses —
{ "<exercise name>": [ {date, weight, unit, note}, ... ],
  "cardio:<name>":    [ {date, duration, note},    ... ] }

Newest entries are at the head of each list. Each list is capped at 30 entries
(matches the frontend behavior, plus prevents unbounded growth).

This service does not implement authentication. Run it behind a reverse proxy
(see server/deploy/nginx-workout.conf.example) if you need access control.
"""

import json
import os
import threading
from pathlib import Path

from flask import Flask, jsonify, request, abort

DATA_PATH = Path(os.environ.get("WORKOUT_DATA_PATH", "./workout-logs.json"))
MAX_ENTRIES_PER_KEY = 30

app = Flask(__name__)
_lock = threading.Lock()


def _load() -> dict:
    if not DATA_PATH.exists():
        return {}
    try:
        with DATA_PATH.open("r") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return {}


def _save(data: dict) -> None:
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp = DATA_PATH.with_suffix(".tmp")
    with tmp.open("w") as f:
        json.dump(data, f, indent=2)
    tmp.replace(DATA_PATH)


@app.get("/api/logs")
def get_logs():
    with _lock:
        return jsonify(_load())


@app.post("/api/logs/<path:key>")
def add_log(key: str):
    entry = request.get_json(silent=True)
    if not isinstance(entry, dict) or "date" not in entry:
        abort(400, "Invalid entry: expected JSON object with a 'date' field.")
    with _lock:
        data = _load()
        existing = data.get(key, [])
        existing.insert(0, entry)
        data[key] = existing[:MAX_ENTRIES_PER_KEY]
        _save(data)
        return jsonify({"ok": True, "count": len(data[key])})


@app.put("/api/logs/<path:key>/<int:index>")
def update_log(key: str, index: int):
    entry = request.get_json(silent=True)
    if not isinstance(entry, dict):
        abort(400, "Invalid entry: expected JSON object.")
    with _lock:
        data = _load()
        existing = data.get(key, [])
        if index < 0 or index >= len(existing):
            abort(404, "Log index out of range.")
        # Preserve original date unless the caller supplied a new one.
        if "date" not in entry:
            entry["date"] = existing[index].get("date")
        existing[index] = entry
        data[key] = existing
        _save(data)
        return jsonify({"ok": True})


@app.delete("/api/logs/<path:key>/<int:index>")
def delete_log(key: str, index: int):
    with _lock:
        data = _load()
        existing = data.get(key, [])
        if index < 0 or index >= len(existing):
            abort(404, "Log index out of range.")
        existing.pop(index)
        if existing:
            data[key] = existing
        else:
            data.pop(key, None)
        _save(data)
        return jsonify({"ok": True, "count": len(existing)})


@app.get("/api/health")
def health():
    return {"ok": True, "data_path": str(DATA_PATH), "exists": DATA_PATH.exists()}


if __name__ == "__main__":
    # Local dev. In production, run under a WSGI server like gunicorn.
    app.run(host="127.0.0.1", port=5003, debug=True)
