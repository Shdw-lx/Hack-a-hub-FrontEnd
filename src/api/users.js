const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (payload && (payload.message || payload.error)) ||
      payload ||
      'Request failed. Please try again.';
    throw new Error(message);
  }

  return payload;
}

export function bootstrapMe(token) {
  return request('/api/users/me/bootstrap', { method: 'POST', token });
}

export function getUser(uid, token) {
  return request(`/api/users/${encodeURIComponent(uid)}`, { token });
}

export function updateUser(uid, payload, token) {
  return request(`/api/users/${encodeURIComponent(uid)}`, {
    method: 'PUT',
    token,
    body: payload,
  });
}

export function searchUsers(token, query) {
  const params = new URLSearchParams({ q: query });
  return request(`/api/users?${params.toString()}`, { token });
}
