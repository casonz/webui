import { readFile, writeFile, mkdir, cp, rm, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const assetPath = path.join(root,'skills/team-web-design/assets');
const tokens = JSON.parse(await readFile(path.join(assetPath,'tokens.json'),'utf8'));
const groups = [['palette','color-'],['spacing','space-'],['radius','radius-'],['type','text-'],['layout',''],['fonts','font-']];
let css = `/* Generated from tokens.json · ${tokens.version}. Run npm run build; do not edit. */\n:root{\n`;
for (const [group,prefix] of groups) for(const [name,value] of Object.entries(tokens[group])) css+=`  --${prefix}${name}:${value};\n`;
css+='}\n';
function themeRules(theme) {
  let rules='';
  for(const [key,value] of Object.entries(theme)) rules+=`  --${key}:${value};\n`;
  return rules+`  --text-secondary:${theme.muted};\n  --theme-tint:${theme.tint};\n  --theme-accent:${theme.accent};\n`;
}
css+=`:root,[data-theme="light"]{\n  color-scheme:light;\n${themeRules(tokens.themes.light)}}\n`;
css+=`[data-theme="dark"]{\n  color-scheme:dark;\n${themeRules(tokens.themes.dark)}}\n`;
css+=`@media(prefers-color-scheme:dark){:root:not([data-theme]){\n  color-scheme:dark;\n${themeRules(tokens.themes.dark)}}}\n`;
await writeFile(path.join(assetPath,'tokens.css'),css);
const out = path.join(root,'dist');
await rm(out,{recursive:true,force:true}); await mkdir(out,{recursive:true});
for(const file of await readdir(path.join(root,'site'))) await cp(path.join(root,'site',file),path.join(out,file),{recursive:true});
await cp(assetPath,path.join(out,'system'),{recursive:true});
await cp(path.join(root,'examples'),path.join(out,'examples'),{recursive:true});
await cp(path.join(root,'design-system.lock.json'),path.join(out,'design-system.lock.json'));
const version=tokens.version;
const py = spawnSync('python3',[path.join(root,'scripts/package.py'),root,version],{encoding:'utf8'});
if(py.status!==0) throw new Error(py.stderr||'Packaging failed');
console.log(`Built dist/ · ${version}\n${py.stdout.trim()}`);
