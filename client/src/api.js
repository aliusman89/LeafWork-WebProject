// api.js: one place that talks to the Express API (fetch + JWT header + error handling).
const BASE = import.meta.env.VITE_API_URL || '/api';

export const tokenStore = {
  get: () => localStorage.getItem('lw_token'),
  set: (t) => localStorage.setItem('lw_token', t),
  clear: () => localStorage.removeItem('lw_token'),
};

export class ApiError extends Error {
  constructor(message, status, errors = {}) { super(message); this.status = status; this.errors = errors; }
}

export async function api(path, { method = 'GET', body, params } = {}) {
  const query = params ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)) : '';
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(BASE + path + query, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) throw new ApiError(data?.error || 'Request failed.', res.status, data?.errors || {});
  return data;
}
