const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';

function authHeader(basicToken) {
  if (!basicToken) return {};
  return { Authorization: `Basic ${basicToken}` };
}

async function request(path, { method = 'GET', basicToken, body } = {}) {
  const headers = {
    Accept: 'application/json',
    ...authHeader(basicToken),
  };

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

export function adminPing(basicToken) {
  return request('/api/admin/me', { basicToken });
}

export function adminListUsers(basicToken, query) {
  const params = query ? `?q=${encodeURIComponent(query)}` : '';
  return request(`/api/admin/users${params}`, { basicToken });
}

export function adminGetUser(basicToken, uid) {
  return request(`/api/admin/users/${encodeURIComponent(uid)}`, { basicToken });
}

export function adminListPosts(basicToken) {
  return request('/api/admin/posts', { basicToken });
}

export function adminListConversations(basicToken, uid) {
  return request(`/api/admin/conversations/${encodeURIComponent(uid)}`, { basicToken });
}

export function adminGetMessages(basicToken, chatId) {
  return request(`/api/admin/messages/${encodeURIComponent(chatId)}`, { basicToken });
}

