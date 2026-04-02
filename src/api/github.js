const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';

async function request(path, { method = 'GET', token } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { method, headers });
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

export function getMyGithubSkills(token) {
  return request('/api/github/me/skills', { token });
}

export function getMyGithubRepos(token) {
  return request('/api/github/me/repos', { token });
}

