// Data stays plain text. Only the renderer emits HTML.
const entities = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
export const escape = value => String(value).replace(/[&<>"']/g, c => entities[c]);

export function expect(test, message) {
  if (!test) throw new Error(message);
}

export function text(value, field) {
  expect(typeof value === 'string' && value.trim(), field + ' must be nonempty text');
  return escape(value);
}

export function external(value) {
  expect(typeof value === 'string' && /^https?:\/\/[^/]/i.test(value) && !/[\s\\]/.test(value),
    'Expected an HTTP(S) URL, got ' + value);
  const url = new URL(value);
  expect(url.hostname && !url.username && !url.password, 'Invalid web URL: ' + value);
  return escape(value);
}

export function asset(path) {
  expect(typeof path === 'string' && path.startsWith('static/') && !/[\\:"<>?#%|\x00-\x1f]/.test(path)
    && path.split('/').every(p => p && p !== '.' && p !== '..' && p.trim() === p),
    'Expected a local path under static/: ' + path);
  return escape(path);
}

export function href(value) {
  if (typeof value === 'string' && /^#[A-Za-z][\w-]*$/.test(value)) return value;
  return value?.startsWith('static/') ? asset(value) : external(value);
}

// An optional link wraps only the emphasized text.
export function emphasis(value, link) {
  return text(value,'paragraph').replace(/\*\*([^*]+)\*\*/g, (_, label) =>
    link ? `<a href="${href(link)}">${label}</a>` : `<strong>${label}</strong>`);
}

export function dimensions({width, height}) {
  if (width == null && height == null) return '';
  expect([width,height].every(n=>Number.isSafeInteger(n) && n > 0), 'Provide two positive image dimensions');
  return ` width="${width}" height="${height}"`;
}

