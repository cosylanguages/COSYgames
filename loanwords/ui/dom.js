// Tiny DOM helpers. The views build HTML strings; this module keeps the
// escaping and event delegation in one place.

export function escapeHtml(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

export function setHTML(node, html) {
  if (node) node.innerHTML = html;
}

export function delegate(root, eventName, selector, handler) {
  const listener = (event) => {
    const target = event.target.closest(selector);
    if (!target || !root.contains(target)) return;
    handler(event, target);
  };
  root.addEventListener(eventName, listener);
  return () => root.removeEventListener(eventName, listener);
}

export function focusById(id) {
  const node = typeof document !== 'undefined' ? document.getElementById(id) : null;
  if (node) {
    node.focus({ preventScroll: false });
    return node;
  }
  return null;
}

export function scrollTop() {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function formatMs(ms) {
  if (!ms) return '—';
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatPercent(value) {
  return `${Math.round(value * 100)}%`;
}
