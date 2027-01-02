// Builds the React module shown in Studio's export dialog.

const RESERVED = new Set([
  'Array', 'Boolean', 'Date', 'Error', 'Function', 'JSON', 'Map', 'Math', 'Number', 'Object',
  'Promise', 'React', 'RegExp', 'Set', 'String', 'Symbol', 'WeakMap', 'WeakSet',
]);

// "primary button" -> "PrimaryButton". Always returns a valid, non-reserved identifier.
export function toComponentName(label, fallback = 'Component') {
  const words = String(label ?? '')
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  let name = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  if (!name) name = fallback;
  if (/^[0-9]/.test(name)) name = fallback + name;
  if (RESERVED.has(name)) name += 'Component';
  return name;
}

// Gives every layer its own name: Card, Card2, Card3...
export function uniqueComponentNames(items) {
  const used = new Set();
  return items.map((item) => {
    const base = toComponentName(item.name || item.type, toComponentName(item.type));
    let name = base;
    for (let n = 2; used.has(name.toLowerCase()); n += 1) name = base + n;
    used.add(name.toLowerCase());
    return name;
  });
}

const num = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};
const str = (value, fallback) => (typeof value === 'string' && value ? value : fallback);
const lit = (value) => JSON.stringify(String(value ?? ''));

export function styleFor(item) {
  return {
    ...layouts[item.type],
    ...(item.disabled ? { opacity: 0.55, cursor: 'not-allowed' } : {}),
    boxSizing: 'border-box',
    fontFamily: 'Inter, Manrope, system-ui, sans-serif',
    fontSize: num(item.size, 14),
    color: str(item.color, '#242420'),
    background: str(item.bg, '#FFFFFF'),
    border: num(item.borderWidth, 1) + 'px solid ' + str(item.border, '#E3E1DB'),
    borderRadius: num(item.radius, 8),
    padding: num(item.padding, 12) + 'px 16px',
  };
}

function styleBlock(style, indent) {
  const pad = ' '.repeat(indent);
  const rows = Object.entries(style).map(([k, v]) => `${pad}  ${k}: ${JSON.stringify(v)},`);
  return `{{\n${rows.join('\n')}\n${pad}}}`;
}

function markup(item, style) {
  const text = `{${lit(item.text)}}`;
  const s = (indent) => `style=${styleBlock(style, indent)}`;
  switch (item.type) {
    case 'Button':
      return `<button type="button" ${s(6)}>${text}</button>`;
    case 'Text field':
      return `<label style={{ display: "grid", gap: 7, width: 250 }}>\n      <span>{${lit(item.name)}}</span>\n      <input readOnly placeholder={${lit(item.text)}} ${s(8)} />\n    </label>`;
    case 'Checkbox':
      return `<label ${s(6)}>\n      <input type="checkbox" defaultChecked /> ${text}\n    </label>`;
    case 'Switch':
      return `<label ${s(6)}>\n      <input type="checkbox" role="switch" defaultChecked /> ${text}\n    </label>`;
    case 'Badge':
      return `<span ${s(6)}>${text}</span>`;
    case 'Alert':
      return `<div role="status" ${s(6)}>\n      <strong>{${lit(item.name)}}</strong>\n      <p>${text}</p>\n    </div>`;
    case 'Card':
      return `<article ${s(6)}>\n      <strong>${text}</strong>\n      <p style={{ fontSize: 12, lineHeight: 1.6, opacity: 0.7 }}>A reusable surface for grouping content and actions.</p>\n    </article>`;
    case 'Navbar':
      return `<nav ${s(6)}>\n      <strong>${text}</strong><span style={{ marginLeft: "auto", fontSize: 12 }}>Product   Resources   About</span>\n    </nav>`;
    case 'Avatar':
      return `<div ${s(6)}><span style={{ width: 28, height: 28, borderRadius: 99, background: "#D5D1C8", display: "grid", placeItems: "center" }}>SN</span>${text}</div>`;
    case 'Sidebar':
      return `<aside ${s(6)}>\n      <strong>${text}</strong>\n      <span>Overview</span><span>Projects</span><span>Components</span><span>Settings</span>\n    </aside>`;
    default:
      return `<div ${s(6)}>${text}</div>`;
  }
}

// Returns a complete module that can be saved as a .jsx file.
export function buildReactExport(items) {
  const list = Array.isArray(items) ? items : [];
  const header = "import React from 'react';\n";
  if (list.length === 0) return header + '\n// No components on the canvas yet.\nexport {};\n';

  const names = uniqueComponentNames(list);
  const body = list.map((item, i) => {
    const content = markup(item, styleFor(item));
    const jsx = item.disabled ? content.replace(/<(button|input) /, '<$1 disabled ') : content;
    return `export function ${names[i]}() {\n  return (\n    ${jsx}\n  );\n}\n`;
  });
  return header + '\n' + body.join('\n');
}

const layouts = {
  Shape: { display: 'block', width: 120, minHeight: 80 },
  Button: { fontWeight: 650 },
  Badge: { display: 'inline-flex', fontWeight: 650 },
  Checkbox: { display: 'flex', gap: 9, alignItems: 'center' },
  Switch: { display: 'flex', gap: 10, alignItems: 'center' },
  'Text field': { width: '100%' },
  Alert: { width: 290 },
  Card: { width: 270, minHeight: 125 },
  Navbar: { width: 410, display: 'flex', gap: 18, alignItems: 'center' },
  Sidebar: { width: 185, display: 'grid', gap: 9 },
  Avatar: { display: 'inline-flex', gap: 9, alignItems: 'center' },
};

export function buildCSS(items, tokens) {
  const variables = tokens.map(t => '  --' + t.name.replaceAll('.', '-') + ': ' + t.value + ';');
  const names = uniqueComponentNames(items);
  const rules = items.map((item, i) => {
    const lines = Object.entries(styleFor(item)).map(([key, value]) => {
      const prop = key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
      const unit = typeof value === 'number' && key !== 'fontWeight' ? 'px' : '';
      return '  ' + prop + ': ' + value + unit + ';';
    });
    return '.atria-' + names[i] + ' {\n' + lines.join('\n') + '\n}';
  });
  return [':root {\n' + variables.join('\n') + '\n}', ...rules].join('\n\n');
}

export function buildHTML(items) {
  const names = uniqueComponentNames(items);
  const escape = value => String(value ?? '').replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  return items.map((item, i) => {
    const cls = 'class="atria-' + names[i] + '"';
    const text = escape(item.text);
    const name = escape(item.name);
    const disabled = item.disabled ? ' disabled' : '';
    switch (item.type) {
      case 'Text field': return `<label style="display:grid;gap:7px;width:250px">${name}<input${disabled} ${cls} placeholder="${text}"></label>`;
      case 'Button': return `<button${disabled} type="button" ${cls}>${text}</button>`;
      case 'Switch':
      case 'Checkbox': return `<label ${cls}><input${disabled} type="checkbox"${item.type === 'Switch' ? ' role="switch"' : ''} checked>${text}</label>`;
      case 'Navbar': return `<nav ${cls}><strong>${text}</strong><span style="margin-left:auto;font-size:12px">Product &ensp; Resources &ensp; About</span></nav>`;
      case 'Sidebar': return `<aside ${cls}><strong>${text}</strong><span>Overview</span><span>Projects</span><span>Components</span><span>Settings</span></aside>`;
      case 'Alert': return `<div role="status" ${cls}><strong>${name}</strong><p>${text}</p></div>`;
      case 'Card': return `<article ${cls}><strong>${text}</strong><p>A reusable surface for grouping content and actions.</p></article>`;
      case 'Avatar': return `<span ${cls}><span>SN</span>${text}</span>`;
      default: return `<span ${cls}>${text}</span>`;
    }
  }).join('\n');
}
