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

export function listPosts(token) {
  return request('/api/posts', { token });
}

export function createPost(token, payload) {
  return request('/api/posts', { method: 'POST', token, body: payload });
}

export function getPostById(token, id) {
  return request(`/api/posts/${encodeURIComponent(id)}`, { token });
}

export function toggleLike(token, id) {
  return request(`/api/posts/${encodeURIComponent(id)}/like`, { method: 'PUT', token });
}

export function addComment(token, id, payload) {
  return request(`/api/posts/${encodeURIComponent(id)}/comments`, {
    method: 'POST',
    token,
    body: payload,
  });
}

export function updateComment(token, postId, commentId, payload) {
  return request(
    `/api/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
    {
      method: 'PUT',
      token,
      body: payload,
    }
  );
}

export function deleteComment(token, postId, commentId) {
  return request(
    `/api/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
    { method: 'DELETE', token }
  );
}

export function reportComment(token, postId, commentId, payload) {
  return request(
    `/api/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}/report`,
    { method: 'POST', token, body: payload }
  );
}
