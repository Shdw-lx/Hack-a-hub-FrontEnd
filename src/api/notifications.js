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
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export function listMyNotifications(token, { limit = 30, cursor } = {}) {
  const params = new URLSearchParams();
  if (limit) params.set('limit', String(limit));
  if (cursor) params.set('cursor', String(cursor));
  const qs = params.toString();
  return request(`/api/notifications/me${qs ? `?${qs}` : ''}`, { token });
}

export function getUnreadNotificationsCount(token) {
  return request('/api/notifications/unread-count', { token });
}

export function markNotificationRead(token, id) {
  return request(`/api/notifications/${encodeURIComponent(id)}/read`, { token });
}

export function markAllNotificationsRead(token) {
  return request('/api/notifications/read-all', { token });
}

