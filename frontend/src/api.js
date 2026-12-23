// All calls to the backend go through here.
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const TOKEN_KEY = 'lbm_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// AdminPage registers a callback so a 401 from any call logs the librarian out (FR-20).
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Please check your connection and try again.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (res.status === 401 && token) {
    clearToken();
    if (onUnauthorized) onUnauthorized();
  }
  if (!res.ok) {
    const err = new Error((data && data.message) || 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}

// `auth: false` lets the public page ask for the visitor view even if a token exists.
export const getBooks = (opts = {}) => request('/api/books', opts);
export const createBook = (b) => request('/api/books', { method: 'POST', body: b });
export const updateBook = (id, b) => request(`/api/books/${id}`, { method: 'PUT', body: b });
export const deleteBook = (id) => request(`/api/books/${id}`, { method: 'DELETE' });
export const issueBook = (id, b) => request(`/api/books/${id}/issue`, { method: 'PATCH', body: b });
export const extendBook = (id, days) =>
  request(`/api/books/${id}/extend`, { method: 'PATCH', body: { days } });
export const returnBook = (id) => request(`/api/books/${id}/return`, { method: 'PATCH' });
export const editBorrower = (id, b) =>
  request(`/api/books/${id}/borrower`, { method: 'PATCH', body: b });
export const login = (email, password) =>
  request('/api/auth/login', { method: 'POST', body: { email, password }, auth: false });
