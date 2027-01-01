import { makeProject, uniqueName } from './studioProjects.js';

export const MAX_BYTES = 1024 * 1024;
const types = ['Button', 'Text field', 'Checkbox', 'Switch', 'Badge', 'Alert', 'Card', 'Navbar', 'Sidebar', 'Avatar'];
const string = value => typeof value === 'string' && !value.includes('\0');
const fields = (value, names) => value && Object.keys(value).every(key => names.includes(key));
const identified = list => Array.isArray(list) && list.every(entry => string(entry?.id) && entry.id)
  && new Set(list.map(entry => entry.id)).size === list.length;

function validItem(item) {
  return fields(item, ['id','type','name','text','bg','border','color','radius','padding','size','x','y'])
    && types.includes(item.type) && string(item.name) && string(item.text)
    && [item.bg, item.border, item.color].every(color => /^#[\da-f]{6}$/i.test(color))
    && [item.radius, item.padding, item.size, item.x, item.y].every(Number.isFinite);
}

function validProject(project) {
  return fields(project, ['id','name','items','tokens']) && string(project.name) && project.name.trim()
    && identified(project.items) && project.items.every(validItem)
    && Array.isArray(project.tokens) && project.tokens.every(token =>
      fields(token, ['name','kind','value']) && [token.name, token.kind, token.value].every(string));
}

export function validateBackup(data) {
  if (data?.version !== 1 || !fields(data, ['version','activeId','projects'])
    || !identified(data.projects) || data.projects.length > 500
    || !data.projects.some(project => project.id === data.activeId)
    || !data.projects.every(validProject)
    || new TextEncoder().encode(JSON.stringify(data)).length > MAX_BYTES) {
    throw new Error('Invalid or unsupported Studio backup (maximum 1 MiB and 500 projects).');
  }
  return data;
}

export function restoreCopies(current, backup) {
  validateBackup(backup);
  const projects = [...current.projects];
  let activeId;
  for (const project of backup.projects) {
    const copy = makeProject(uniqueName(projects, project.name), project.items, project.tokens);
    projects.push(copy);
    if (project.id === backup.activeId) activeId = copy.id;
  }
  return { projects, activeId };
}
