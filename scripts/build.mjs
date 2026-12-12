import { readFile, writeFile, mkdir, cp, rm, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildCatalog } from './catalog.mjs';
import { renderTokens } from './tokens.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const assetPath = path.join(root,'skills/aha-web-design/assets');
const tokens = JSON.parse(await readFile(path.join(assetPath,'tokens.json'),'utf8'));
const css = renderTokens(tokens);
await writeFile(path.join(assetPath,'tokens.css'),css);
const out = path.join(root,'dist');
await rm(out,{recursive:true,force:true}); await mkdir(out,{recursive:true});
for(const file of await readdir(path.join(root,'site'))) {
  if (['index.html','library.html','aha.html','llms.txt'].includes(file)) continue;
  await cp(path.join(root,'site',file),path.join(out,file),{recursive:true});
}
await buildCatalog(root,out);
await cp(assetPath,path.join(out,'system'),{recursive:true});
await cp(path.join(root,'examples'),path.join(out,'examples'),{recursive:true});
await cp(path.join(root,'design-system.lock.json'),path.join(out,'design-system.lock.json'));
const maintenance = await readFile(path.join(root, 'docs/maintenance.md'), 'utf8');
await writeFile(path.join(out, 'maintenance.md'), maintenance.replace('[使用说明](../README.md)', '[使用方式](./specs/aha-web-design/index.html#use)'));
console.log(`Built dist/ · ${tokens.version}`);
