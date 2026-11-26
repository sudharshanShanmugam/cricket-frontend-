// With no VITE_API_URL we talk to port 5080 on whatever host served the page,
// so a phone on the same Wi-Fi works during local testing.
export const API_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? `${location.protocol}//${location.hostname}:5080` : '')
).replace(/\/$/, '');

const TOKEN_KEY = 'trident-cricket-token';

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return this.memory ?? null;
    }
  },
  set(token) {
    this.memory = token;
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* private mode: keep it in memory only */
    }
  },
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

export async function api(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      // Generous, because free hosting can take a while to wake up.
      signal: AbortSignal.timeout(method === 'GET' ? 60000 : 20000),
    });
  } catch {
    throw Object.assign(new Error('Cannot reach the server. Check your internet connection.'), { status: 0 });
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login') onUnauthorized();
    throw Object.assign(new Error(data?.error || `Request failed (${res.status})`), { status: res.status });
  }
  return data;
}
