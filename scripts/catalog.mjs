import { readFile, writeFile, mkdir, cp, readdir, stat, lstat } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { marked } from 'marked';
import { readComponents, renderComponents } from './components.mjs';

const labels = {website:'网站', webpage:'单页', ppt:'PPT'};
const read = file => readFile(file,'utf8');
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fill = (html,values) => html.replace(/{{(\w+)}}/g, (_,key) => {
  if (!Object.hasOwn(values,key)) throw Error('未知模板变量 ' + key);
  return values[key];
});
const json = data => JSON.stringify(data,null,2)+'\n';
const aha = 'aha-web-design';

async function prepare(root,out,id) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 64) throw Error('无效 Skill 目录名 '+id);
  const source = path.join(root,'skills',id);
  const dir = path.join(out,'skills',id);
  const files = await readdir(source);
  await cp(source,dir,{recursive:true,filter:async file=>{
    if (path.basename(file).startsWith('.')) return false;
    if ((await lstat(file)).isSymbolicLink()) throw Error('规范包不能包含符号链接 '+file);
    return true;
  }});
  const raw = files.includes('spec.json') ? JSON.parse(await read(path.join(dir,'spec.json'))) : {};
  const spec = {version:'0.1.0',types:['webpage'],tags:[],examples:[],design:'DESIGN.md',
    cover:files.find(f=>/^cover\.(png|webp|jpg)$/.test(f)),...raw,id};
  if ((raw.id && raw.id !== id) || !Array.isArray(spec.types) || !spec.types.length ||
      !spec.types.every(t=>Object.hasOwn(labels,t)) || !/^\d+\.\d+\.\d+$/.test(spec.version) ||
      !Array.isArray(spec.tags) || !Array.isArray(spec.examples)) throw Error(id+' 的 spec.json 无效');
  if (spec.examples.some(e=>!e.name || typeof e.path !== 'string')) throw Error(id+' 缺少示例名称或路径');
  if (id === aha) {
    await cp(path.join(root,'examples'),path.join(dir,'examples'),{recursive:true});
    for(const {path:file} of spec.examples) {
      const target = path.join(dir,file);
      if (!target.startsWith(path.join(dir,'examples')+path.sep)) throw Error('非法路径 '+file);
      const html = (await read(target)).replaceAll('../system/','../assets/')
        .replace(/\.\.\/specs\/aha-web-design\/index.html#\w+/g,'../SKILL.md');
      await writeFile(target,html);
    }
  }
  for (const file of [spec.design,spec.cover,spec.tokens,spec.components,spec.template,...spec.examples.map(e=>e.path)]) {
    if (file === undefined) continue;
    if (!/^[\w\u4e00-\u9fff./-]+$/.test(file) || file.startsWith('/') || file.split('/').includes('..') ||
        !(await stat(path.join(dir,file))).isFile()) throw Error(id+' 资源路径无效 '+file);
  }
  const md = await read(path.join(dir,spec.design));
  spec.name ||= md.match(/^#\s+(.+)$/m)?.[1] || id;
  spec.description ||= spec.name+' 设计规范';
  if (!files.includes('SKILL.md')) {
    await writeFile(path.join(dir,'SKILL.md'),`---
name: ${id}
description: ${JSON.stringify(spec.description)}
---

# ${spec.name}

阅读 [设计规范](./${spec.design})，按其中的版式、视觉和交付要求完成任务。保留用户提供的内容，不照搬示例数据。

${spec.examples.map(e=>`- [${e.name}](./${e.path})`).join('\n')}
`);
  }
  if (!files.includes('spec.json')) await writeFile(path.join(dir,'spec.json'),json(spec));
  const archive = `downloads/${id}-${spec.version}.zip`;
  execFileSync('python3',['-m','zipfile','-c',path.join(out,archive),id],{cwd:path.join(out,'skills')});
  return {...spec,archive,detail:`specs/${id}/index.html`,guide:`specs/${id}/ai-guide.md`,skill:`skills/${id}/SKILL.md`};
}

function renderRules(md,base) {
  return marked.parse(md.replace(/^# .+$/m,''),{walkTokens(token){
    if (token.type === 'html') throw Error('规范正文请使用 Markdown，不能嵌入 HTML');
    if(token.type==='heading') token.depth=Math.max(token.depth,2);
    if(token.type==='link'||token.type==='image'){
      if (/^https?:\/\//.test(token.href)) return;
      if (/^[/\\]|:|\\/.test(token.href)) throw Error('无效链接 '+token.href);
      token.href = base + token.href;
    }
  }});
}

export async function buildCatalog(root,out) {
  const template = await read(path.join(root,'site/library.html'));
  const home = await read(path.join(root,'site/index.html'));
  const custom = await read(path.join(root,'site/aha.html'));
  const components = await readComponents(pathToFileURL(root+path.sep));
  const specs=[], cards=[], links=[];
  await mkdir(path.join(out,'downloads'));
  const folders = await readdir(path.join(root,'skills'),{withFileTypes:true});
  for (const folder of folders.filter(f=>f.isDirectory()&&!f.name.startsWith('.')).sort((a,b)=>a.name.localeCompare(b.name))) {
    const spec = await prepare(root,out,folder.name);
    specs.push(spec);
    const {id,detail,guide,archive,version,examples,design,cover,skill} = spec;
    const title = escape(spec.name), description = escape(spec.description);
    const meta = spec.types.map(t=>labels[t]).join(' · ')+ '　v'+version+(spec.sample?'　示例':'');
    const base = '../../skills/'+id+'/';
    const image = cover ? `<img src="./skills/${id}/${cover}" alt="" width="1200" height="675">` : `<span class="placeholder">${title}</span>`;
    cards.push(`<a class="cover" href="./${detail}" data-types="${spec.types.join(' ')}" data-search="${escape([id,...spec.tags,spec.description].join(' '))}">
      ${image}<h2>${title}</h2><p>${meta}</p></a>`);
    links.push(`- [${spec.name}](./${detail}) · [AI 使用说明](./${guide}) · [Skill](./${skill})`);
    const actions = `<div class="cluster actions">
      <button class="btn strong" data-copy-source="direct-prompt">复制给 AI</button>
      <a class="btn secondary" href="../../${archive}" download>下载 Skill</a>
      ${spec.template ? `<a class="btn secondary" href="${base}${spec.template}" download>下载模板</a>` : ''}
      <a class="small" href="./ai-guide.md">AI 使用说明</a>
      <span hidden id="direct-prompt" data-name="${title}"></span></div>`;
    let content, extra='';
    if (id===aha) {
      extra='<script src="../../app.js" defer></script>';
      content=renderComponents(fill(custom,{actions}),components);
    } else {
      const md=await read(path.join(out,'skills',id,design));
      content=`<main class="container library detail stack" id="main">
        <header class="stack-sm"><p class="small muted">${meta}</p><h1 class="page-title">${title}</h1>
        <p>${description}</p>${actions}</header>
        ${cover?`<img class="preview" src="${base}${cover}" alt="${title} 效果预览">`:''}
        <div class="cluster">${examples.map(e=>`<a class="btn secondary" href="${base}${e.path}">查看示例 · ${escape(e.name)}</a>`).join('')}
        <a href="${base}${design}">规范原文</a><a href="${base}SKILL.md">SKILL.md</a></div>
        <article class="rules">${renderRules(md,base)}</article></main>`;
    }
    await mkdir(path.dirname(path.join(out,detail)),{recursive:true});
    await writeFile(path.join(out,detail),fill(template,{title,description,content,extra,root:'../../'}));
    const resources = [['规范清单','spec.json'],['设计数值',spec.tokens],['组件模板',spec.components],['可编辑模板',spec.template],...examples.map(e=>[e.name,e.path])];
    await writeFile(path.join(out,guide),`# ${spec.name} · ${version}

先读 [SKILL.md](${base}SKILL.md) 和 [设计规范](${base}${design})。按任务读取下方资源。保留用户内容，示例仅用于理解样式。默认仅用于本次任务，不安装或修改项目配置。无法访问必要资源时明确说明。

${id===aha?'请继续阅读 [Aha 接入与交付说明](../../ai-guide.md)。':''}
${resources.filter(([,p])=>p).map(([n,p])=>`- [${n}](${base}${p})`).join('\n')}
`);
  }
  const authoring = (await read(path.join(root,'docs/maintenance.md'))).split('## 新增规范\n')[1]?.split('\n## ')[0];
  if (!authoring?.trim()) throw Error('缺少新增规范说明');
  const instructions = '<main id="main" class="container library stack"><h1 class="page-title">新增规范</h1><article class="rules">'+renderRules(authoring,'./')+'</article><a href="./maintenance.md">完整维护说明</a></main>';
  await writeFile(path.join(out,'authoring.html'),fill(template,{title:'新增规范',description:'如何编写与维护规范包',content:instructions,extra:'',root:'./'}));
  const filters=Object.entries({'':'全部',...labels}).map(([t,label])=>`<button class="btn ghost" data-type="${t}" aria-pressed="${!t}">${label}</button>`).join('');
  const content=fill(home,{filters,cards:cards.join('\n')});
  await writeFile(path.join(out,'index.html'),fill(template,{title:'设计规范库',description:'网站、单页与 PPT 的设计规范和 Skill 下载',content,extra:'',root:'./'}));
  await writeFile(path.join(out,'catalog.json'),json(specs));
  await writeFile(path.join(out,'llms.txt'),(await read(path.join(root,'site/llms.txt')))+links.join('\n')+'\n');
}
