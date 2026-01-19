const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';

function parseErrorPayload(payload) {
  if (!payload) return null;
  if (typeof payload === 'string') return payload;
  return payload.message || payload.error || payload.errors || null;
}

export function uploadImage(token, image, options = {}) {
  const url = `${API_BASE_URL}/api/upload/image`;

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open('POST', url);
    request.setRequestHeader('Accept', 'application/json');
    request.setRequestHeader('Content-Type', 'application/json');
    if (token) {
      request.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    if (typeof options.onProgress === 'function' && request.upload) {
      request.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.max(0, Math.min(100, Math.round((event.loaded / event.total) * 100)));
          options.onProgress(percent);
        }
      };
    }

    request.onload = () => {
      const isJson = (request.getResponseHeader('content-type') || '').includes('application/json');
      const payload = isJson ? safeJsonParse(request.responseText) : request.responseText;

      if (request.status >= 200 && request.status < 300) {
        resolve(payload);
        return;
      }

      const message = parseErrorPayload(payload) || 'Request failed. Please try again.';
      reject(new Error(message));
    };

    request.onerror = () => {
      reject(new Error('Network request failed.'));
    };

    request.send(JSON.stringify({ image }));
  });
}

function safeJsonParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
