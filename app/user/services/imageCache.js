import { Image } from 'react-native';

const prefetched = new Set();
const failed = new Set();

export function isRemoteImageUri(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}

export async function prefetchImage(uri) {
  if (!isRemoteImageUri(uri) || prefetched.has(uri) || failed.has(uri)) {
    return false;
  }

  try {
    const ok = await Image.prefetch(uri);
    if (ok) {
      prefetched.add(uri);
      return true;
    }
    failed.add(uri);
    return false;
  } catch {
    failed.add(uri);
    return false;
  }
}

export async function prefetchImages(uris = []) {
  const unique = Array.from(new Set(uris.filter(isRemoteImageUri)));
  await Promise.allSettled(unique.map((uri) => prefetchImage(uri)));
}

