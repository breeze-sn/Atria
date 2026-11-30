// One source for a foundation resource's values, so the library and the detail page agree.
const RADIUS_NAMES = ['None', 'Small', 'Medium', 'Large', 'Pill'];

export const foundationStorageKey = (categoryId, resourceId) =>
  'atria:foundation-resource:' + categoryId + ':' + resourceId;

export function presetValues(categoryId, resource) {
  if (categoryId === 'colour') return resource.colors.map(([name, value]) => ({ name, value }));
  if (categoryId === 'typography') {
    return resource.items.map(([name, size, weight, lineHeight]) => ({ name, size, weight, lineHeight }));
  }
  return resource.items.map((value, i) => ({
    name: categoryId === 'spacing' ? 'Space ' + (i + 1) : RADIUS_NAMES[i],
    value,
  }));
}

// Edits saved in this browser, or the preset when there are none or they cannot be read.
export function loadValues(categoryId, resource) {
  try {
    const saved = JSON.parse(localStorage.getItem(foundationStorageKey(categoryId, resource.id)));
    if (Array.isArray(saved) && saved.every((v) => v && typeof v.name === 'string')) return saved;
  } catch {
    // unreadable storage falls through to the preset
  }
  return presetValues(categoryId, resource);
}

export function valuesToCss(categoryId, values) {
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const lines = values.map((v, i) => {
    if (categoryId === 'colour') return '  --color-' + slug(v.name) + ': ' + v.value + ';';
    if (categoryId === 'typography') {
      const name = v.name.toLowerCase();
      return '  --font-' + name + ': ' + v.size + 'px;\n  --font-weight-' + name + ': ' + v.weight +
        ';\n  --line-height-' + name + ': ' + v.lineHeight + ';';
    }
    const token = categoryId === 'spacing' ? 'space-' + (i + 1) : 'radius-' + v.name.toLowerCase();
    return '  --' + token + ': ' + v.value + 'px;';
  });
  return ':root {\n' + lines.join('\n') + '\n}';
}
