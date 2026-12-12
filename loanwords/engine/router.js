// Hash router. Hash routing keeps the game a single static page, works on
// GitHub Pages without rewrite rules, and makes every view linkable.

export function parseHash(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(queryPart || ''));
  const name = segments[0] || 'home';
  return { name, segments, params };
}

export function buildHash(name, params = {}, segments = []) {
  const path = [name === 'home' ? '' : name, ...segments].filter(Boolean).join('/');
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  });
  const suffix = query.toString();
  return `#/${path}${suffix ? `?${suffix}` : ''}`;
}

export function navigate(hash, { replace = false } = {}) {
  if (typeof location === 'undefined') return;
  if (replace) {
    history.replaceState(null, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = hash;
  }
}

export function currentHash() {
  if (typeof location === 'undefined') return '#/';
  return location.hash || '#/';
}
