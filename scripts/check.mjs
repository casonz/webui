import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
const assets=path.join(root,'skills/team-web-design/assets');
const tokens=JSON.parse(await readFile(path.join(assets,'tokens.json'),'utf8'));
const pkg=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const lock=JSON.parse(await readFile(path.join(root,'design-system.lock.json'),'utf8'));
assert.equal(tokens.version,pkg.version);assert.equal(tokens.version,lock.version);
const css=await readFile(path.join(assets,'tokens.css'),'utf8');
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
for(const [mode,colors] of Object.entries(tokens.themes)) {
  for(const bg of ['canvas','surface','surface-soft','tint']) for(const fg of ['ink','muted','faint']){
    const ratio=contrast(colors[fg],colors[bg],colors.canvas);
    assert.ok(ratio>=4.5,`${mode}: ${fg}/${bg}: ${ratio.toFixed(2)}`);pairCount++;
  }
  for(const [fg,bg] of [['on-strong','strong'],['inverse-muted','strong'],['on-accent','accent'],['on-accent','accent-hover'],['accent-ink','tint'],['info','info-soft'],['on-focus','focus'],['success','success-soft'],['warning','warning-soft'],['danger','danger-soft'],['on-danger','danger']]) {
    const ratio=contrast(colors[fg],colors[bg],colors.canvas);
    assert.ok(ratio>=4.5,`${mode}: ${fg}/${bg}: ${ratio.toFixed(2)}`);pairCount++;
  }
  for(const bg of ['canvas','surface','surface-soft']) {
    assert.ok(contrast(colors.focus,colors[bg],colors.canvas)>=3,`${mode}: focus/${bg}`);
  }
  for(const [name,value] of Object.entries(colors)) assert.ok(css.includes(`--${name}:${value};`),`Missing ${mode} token: ${name}`);
}
async function files(directory){const result=[];for(const entry of await readdir(directory,{withFileTypes:true})){const p=path.join(directory,entry.name);if(entry.isDirectory())result.push(...await files(p));else result.push(p);}return result;}
const cssFiles=(await files(path.join(root,'dist'))).filter(p=>p.endsWith('.css'));
const allCSS=(await Promise.all(cssFiles.map(p=>readFile(p,'utf8')))).join('\n');
const defined=new Set([...allCSS.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m=>m[1]));
for(const match of allCSS.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(defined.has(match[1]),`Undefined CSS variable ${match[1]}`);
for(const file of (await files(path.join(root,'dist'))).filter(p=>p.endsWith('.js'))){const check=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});assert.equal(check.status,0,check.stderr);}
const py=spawnSync('python3',[path.join(root,'scripts/check_html.py'),root,tokens.version],{encoding:'utf8'});
assert.equal(py.status,0,py.stderr||py.stdout);
console.log(`PASS · ${pairCount} text contrast pairs · version consistency · CSS variables · JavaScript syntax\n${py.stdout.trim()}`);
