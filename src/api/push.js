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

export function registerPushToken(authToken, pushToken, platform) {
  return request('/api/push/register', {
    method: 'POST',
    token: authToken,
    body: {
      token: pushToken,
      platform,
    },
  });
}

export function sendPushToUser(authToken, payload) {
  return request('/api/push/send', {
    method: 'POST',
    token: authToken,
    body: payload,
  });
}
