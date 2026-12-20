const TOKEN_KEY = 'sr-jwt-token';
const TABLE_TOKEN_KEY = 'sr-table-token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function getTableToken() {
  return localStorage.getItem(TABLE_TOKEN_KEY) || '';
}

export function setTableToken(token) {
  if (token) {
    localStorage.setItem(TABLE_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TABLE_TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, tableToken } = options;
  const authToken = getAuthToken();
  const activeTableToken = tableToken || getTableToken();

  const mergedHeaders = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(activeTableToken ? { 'X-Table-Token': activeTableToken } : {}),
    ...headers,
  };

  const response = await fetch(`/api/v1${path}`, {
    method,
    headers: mergedHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

