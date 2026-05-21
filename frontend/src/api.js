// Thin wrapper around the Flask backend at /api.
// Same-origin in prod; in dev, vite.config.js proxies /api to 127.0.0.1:5003.

const BASE = '/api';

export async function fetchLogs() {
  const r = await fetch(`${BASE}/logs`, { credentials: 'include' });
  if (!r.ok) throw new Error(`fetchLogs ${r.status}`);
  return r.json();
}

export async function addLog(key, entry) {
  const r = await fetch(`${BASE}/logs/${encodeURIComponent(key)}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  if (!r.ok) throw new Error(`addLog ${r.status}`);
  return r.json();
}

export async function updateLog(key, index, entry) {
  const r = await fetch(`${BASE}/logs/${encodeURIComponent(key)}/${index}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
  if (!r.ok) throw new Error(`updateLog ${r.status}`);
  return r.json();
}

export async function deleteLog(key, index) {
  const r = await fetch(`${BASE}/logs/${encodeURIComponent(key)}/${index}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!r.ok) throw new Error(`deleteLog ${r.status}`);
  return r.json();
}
