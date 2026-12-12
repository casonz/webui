import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { buildCatalog } from './catalog.mjs';
import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { readComponents, renderComponents } from './components.mjs';
import { renderTokens } from './tokens.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const assets=path.join(root,'skills/aha-web-design/assets');
const tokens=JSON.parse(await readFile(path.join(assets,'tokens.json'),'utf8'));
const pkg=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const lock=JSON.parse(await readFile(path.join(root,'design-system.lock.json'),'utf8'));
const instructions = await readFile(path.join(root, 'AGENTS.md'), 'utf8');
assert.ok(instructions.includes('skills/aha-web-design/SKILL.md'), 'Missing default Skill entry point');
const components = await readComponents(new URL('../', import.meta.url));
const dist = path.join(root,'dist');
const output = file => readFile(path.join(dist,file),'utf8');
const catalog = JSON.parse(await output('catalog.json'));
const expected = await mkdtemp(path.join(tmpdir(),'catalog-check-'));
try {
  await buildCatalog(root,expected);
  for (const file of ['index.html','catalog.json','llms.txt','authoring.html',...catalog.flatMap(s=>[s.detail,s.guide,s.skill])]) {
    assert.equal(await output(file),await readFile(path.join(expected,file),'utf8'),'Stale generated file: '+file);
  }
} finally {
  await rm(expected,{recursive:true,force:true});
}
const home = await output('index.html');
const llms = await output('llms.txt');
const folders = (await readdir(path.join(root,'skills'),{withFileTypes:true})).filter(f=>f.isDirectory()&&!f.name.startsWith('.'));
assert.deepEqual(catalog.map(s=>s.id).sort(),folders.map(f=>f.name).sort());
for (const spec of catalog) {
  const {id,detail,archive,guide,skill} = spec;
  const page = await output(detail);
  assert.ok(home.includes('href="./'+detail+'"') && llms.includes('./'+guide),id+' missing from catalog');
  assert.ok(page.includes('href="../../'+archive+'"') && page.includes('data-copy-source="direct-prompt"'),id+' missing actions');
  assert.ok((await output(guide)).includes('../../'+skill) && (await output(skill)).includes('name: '+id),id+' missing AI entry');
  const zip = spawnSync('python3',['-c',`
import sys, zipfile, pathlib
base = pathlib.Path(sys.argv[1])
with zipfile.ZipFile(sys.argv[2]) as package:
    expected = {p.relative_to(base.parent).as_posix() for p in base.rglob('*') if p.is_file()}
    assert {p for p in package.namelist() if not p.endswith('/')} == expected
    for name in expected:
        assert package.read(name) == (base.parent / name).read_bytes()
`,path.join(dist,'skills',id),path.join(dist,archive)],{encoding:'utf8'});
  assert.equal(zip.status,0,zip.stderr);
}
const aha = catalog.find(s=>s.id==='aha-web-design');
assert.equal(aha.version,tokens.version);
const ahaPage = await output(aha.detail);
const source = await readFile(path.join(root,'site/aha.html'),'utf8');
const actions = ahaPage.match(/<div class="cluster actions">[\s\S]*?<\/div>/)[0];
assert.ok(ahaPage.includes(renderComponents(source.replace('{{actions}}',actions),components)), 'Stale component previews: run npm run build');
assert.equal(tokens.version,pkg.version);assert.equal(tokens.version,lock.version);
const css=await readFile(path.join(assets,'tokens.css'),'utf8');
assert.equal(css, renderTokens(tokens), 'Stale generated tokens.css: run npm run build');
for(const [name,value] of Object.entries(tokens.colors)) assert.ok(css.includes(`--${name}:${value};`),`Stale CSS: ${name}`);
function parseColor(value){
  if(/^#[0-9a-f]{6}$/i.test(value))return [...value.slice(1).match(/../g).map(v=>parseInt(v,16)),1];
  const match=value.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
  assert.ok(match,`Unsupported color: ${value}`);
  const rgba=match.slice(1).map(Number);
  assert.ok(rgba.slice(0,3).every(v=>v>=0&&v<=255)&&rgba[3]>=0&&rgba[3]<=1,`Invalid color: ${value}`);
  return rgba;
}
function composite(fg,bg){return fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3]));}
function luminance(color){const rgb=color.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
function contrast(a,b,canvasColor=tokens.colors.canvas){
  const canvas=parseColor(canvasColor).slice(0,3);
  const background=composite(parseColor(b),canvas);
  const aa=luminance(composite(parseColor(a),background)),bb=luminance(background);
  return (Math.max(aa,bb)+.05)/(Math.min(aa,bb)+.05);
}
let pairCount=0;
const contrastFailures=[];
for(const [mode,colors] of Object.entries(tokens.themes)) {
  for(const bg of ['canvas','surface','surface-soft','tint']) for(const fg of ['ink','muted','faint']){
    const ratio=contrast(colors[fg],colors[bg],colors.canvas);
    if(ratio<4.5) contrastFailures.push(`${mode}: ${fg}/${bg}: ${ratio.toFixed(2)}:1 < 4.5:1`);pairCount++;
  }
  for(const [fg,bg] of [['on-strong','strong'],['inverse-muted','strong'],['on-accent','accent'],['on-accent','accent-hover'],['on-action','action'],['on-action','action-hover'],['on-action','action-pressed'],['disabled-ink','disabled-bg'],['on-brand-soft','brand-soft'],['on-highlight-soft','highlight-soft'],['accent-ink','tint'],['info','info-soft'],['on-focus','focus'],['success','success-soft'],['warning','warning-soft'],['danger','danger-soft'],['on-danger','danger']]) {
    const ratio=contrast(colors[fg],colors[bg],colors.canvas);
    if(ratio<4.5) contrastFailures.push(`${mode}: ${fg}/${bg}: ${ratio.toFixed(2)}:1 < 4.5:1`);pairCount++;
  }
  for(const bg of ['canvas','surface','surface-soft']) for(const fg of ['link','link-hover']) {
    const ratio=contrast(colors[fg],colors[bg],colors.canvas);
    if(ratio<4.5) contrastFailures.push(`${mode}: ${fg}/${bg}: ${ratio.toFixed(2)}:1 < 4.5:1`);pairCount++;
  }
  for(const bg of ['canvas','surface','surface-soft']) {
    assert.ok(contrast(colors.focus,colors[bg],colors.canvas)>=3,`${mode}: focus/${bg}`);
  }
  for(const [name,value] of Object.entries(colors)) assert.ok(css.includes(`--${name}:${value};`),`Missing ${mode} token: ${name}`);
}
async function files(directory){const result=[];for(const entry of await readdir(directory,{withFileTypes:true})){const p=path.join(directory,entry.name);if(entry.isDirectory())result.push(...await files(p));else result.push(p);}return result;}
for (const [sourceDir, outputDir] of [['site',''], ['examples','examples'], ['skills/aha-web-design/assets','system'], ['skills','skills']]) {
  const base = path.join(root, sourceDir);
  for (const source of await files(base)) {
    const relative = path.relative(base, source);
    if (sourceDir === 'skills' && relative.split(path.sep).some(part=>part.startsWith('.'))) continue;
    if (sourceDir === 'site' && ['index.html','aha.html','library.html','llms.txt'].includes(relative)) continue;
    const output = path.join(root, 'dist', outputDir, relative);
    assert.deepEqual(await readFile(output), await readFile(source), `Stale generated file: ${output}`);
  }
}
const design = spawnSync('python3', [path.join(root, 'scripts/check_design.py'), root], {encoding:'utf8'});
assert.equal(design.status, 0, design.stderr || design.stdout);
const cssFiles=(await files(path.join(root,'dist'))).filter(p=>p.endsWith('.css'));
const allCSS=(await Promise.all(cssFiles.map(p=>readFile(p,'utf8')))).join('\n');
const defined=new Set([...allCSS.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m=>m[1]));
for(const match of allCSS.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(defined.has(match[1]),`Undefined CSS variable ${match[1]}`);
for(const file of (await files(path.join(root,'dist'))).filter(p=>p.endsWith('.js'))){const check=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(check.status,0,check.stderr);}
const py=spawnSync('python3',[path.join(root,'scripts/check_html.py'),root],{encoding:'utf8'});
assert.equal(py.status,0,py.stderr||py.stdout);
console.log(`CHECKED · ${pairCount} text contrast pairs (${contrastFailures.length} below AA) · version consistency · CSS variables · JavaScript syntax\nPASS · ${catalog.length} catalog entries and ZIP contents · default Skill entry · canonical component previews · generated asset freshness\n${design.stdout.trim()}\n${py.stdout.trim()}`);

if (contrastFailures.length) {
  console.warn(`WARN · Text contrast audit (advisory only):\n${contrastFailures.join("\n")}`);
}
