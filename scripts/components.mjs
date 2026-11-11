import { readFile } from 'node:fs/promises';

export async function readComponents(root) {
  const source = await readFile(new URL('skills/team-web-design/assets/components.html', root), 'utf8');
  const entries = [...source.matchAll(/<template data-component="([a-z-]+)">\s*([\s\S]*?)\s*<\/template>/g)];
  const components = new Map(entries.map(([, id, html]) => [id, html.trim()]));
  if (components.size !== entries.length || components.size !== 3) throw new Error('Expected three unique component templates');
  return components;
}

export function renderComponents(html, components) {
  const used = new Set();
  const rendered = html.replace(/<!-- component:([a-z-]+) -->/g, (_, id) => {
    if (!components.has(id) || used.has(id)) throw new Error(`Unknown or repeated component slot: ${id}`);
    used.add(id);
    return components.get(id);
  });
  if (used.size !== components.size) throw new Error('Every component template needs a preview slot');
  return rendered;
}
