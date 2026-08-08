/**
 * في التطوير: الطلبات عبر Vite proxy (نفس المنفذ 5173) — أسهل للوصول من الهاتف.
 * في الإنتاج: الخادم على المنفذ 5000 أو VITE_API_ORIGIN.
 */
export function getServerOrigin() {
  const envOrigin = import.meta.env.VITE_API_ORIGIN;
  if (envOrigin) {
    return String(envOrigin).replace(/\/$/, '');
  }
  if (import.meta.env.DEV) {
    return '';
  }
  return `http://${window.location.hostname}:5000`;
}

export function getApiBaseUrl() {
  const origin = getServerOrigin();
  return origin ? `${origin}/api` : '/api';
}

export function resolveAssetUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const origin = getServerOrigin();
  return origin ? `${origin}${path}` : path;
}

export function isLocalDevHost() {
  return ['localhost', '127.0.0.1'].includes(window.location.hostname);
}
