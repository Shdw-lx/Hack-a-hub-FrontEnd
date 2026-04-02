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

export function listConversations(token, uid) {
  return request(`/api/conversations/${encodeURIComponent(uid)}`, { token });
}

export function startConversation(token, otherUid) {
  return request('/api/conversations/start', {
    method: 'POST',
    token,
    body: { otherUid },
  });
}

export function getMessages(token, chatId) {
  return request(`/api/messages/${encodeURIComponent(chatId)}`, { token });
}

export function sendMessage(token, chatId, text) {
  return request(`/api/messages/${encodeURIComponent(chatId)}`, {
    method: 'POST',
    token,
    body: { text },
  });
}

export function updateMessage(token, chatId, msgId, text) {
  return request(`/api/messages/${encodeURIComponent(chatId)}/${encodeURIComponent(msgId)}`, {
    method: 'PUT',
    token,
    body: { text },
  });
}

export function deleteMessage(token, chatId, msgId) {
  return request(`/api/messages/${encodeURIComponent(chatId)}/${encodeURIComponent(msgId)}`, {
    method: 'DELETE',
    token,
  });
}

export function markMessagesRead(token, chatId) {
  return request(`/api/messages/${encodeURIComponent(chatId)}/read`, {
    method: 'POST',
    token,
  });
}
