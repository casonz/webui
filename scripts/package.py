"""Package a self-contained skill and offline HTML examples, with no network."""
import json
import re
import sys
import zipfile
from pathlib import Path

root = Path(sys.argv[1]).resolve()
version = sys.argv[2]
downloads = root / 'dist' / 'downloads'
downloads.mkdir(exist_ok=True)
skill = root / 'skills' / 'team-web-design'
skill_zip = downloads / f'team-web-design-skill-{version}.zip'
with zipfile.ZipFile(skill_zip, 'w', zipfile.ZIP_DEFLATED) as archive:
    for source in sorted(skill.rglob('*')):
        if source.is_file():
            archive.write(source, Path('team-web-design') / source.relative_to(skill))

def standalone(source):
    html = source.read_text()
    def stylesheet(match):
        href = match.group(1)
        target = root / 'dist' / 'examples' / href
        return '<style>\n' + target.resolve().read_text() + '\n</style>'
    def script(match):
        target = (root / 'dist' / 'examples' / match.group(1)).resolve()
        return '<script>\n' + target.read_text() + '\n</script>'
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', stylesheet, html)
    # Execute after markup, matching defer semantics.
    scripts = re.findall(r'<script src="([^"]+)" defer></script>', html)
    html = re.sub(r'<script src="([^"]+)" defer></script>', '', html)
    inlined = ''.join(script(re.match(r'(.*)', name)) for name in scripts)
    return html.replace('</body>', inlined + '</body>')

kit_zip = downloads / f'team-web-html-{version}.zip'
with zipfile.ZipFile(kit_zip, 'w', zipfile.ZIP_DEFLATED) as archive:
    prefix = Path('team-web-html')
    for source in sorted((skill / 'assets').rglob('*')):
        if source.is_file() and 'react' not in source.relative_to(skill / 'assets').parts:
            archive.write(source, prefix / 'system' / source.relative_to(skill / 'assets'))
    for source in sorted((root / 'examples').glob('*.html')):
        archive.writestr(str(prefix / 'examples' / source.name), standalone(source))
    archive.write(skill / 'references' / 'design.md', prefix / 'DESIGN.md')
    archive.write(root / 'design-system.lock.json', prefix / 'design-system.lock.json')
    archive.writestr(str(prefix / 'README.md'), f'# HTML 资产包 · {version}\n\nexamples 下三个 HTML 已内联 CSS 与 JavaScript，可离线打开；system 为可复用原始资产。使用你的真实内容替换演示数据。\n')
    archive.writestr(str(prefix / 'index.html'), '''<!doctype html><html lang="zh-CN" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>小组 HTML 资产包</title><link rel="stylesheet" href="./system/tokens.css"><link rel="stylesheet" href="./system/web.css"></head><body><main class="container section stack"><h1 class="page-title">小组 HTML 资产包</h1><section id="examples" class="stack"><h2>完整页面示例</h2><p>三个离线可用的示例，共用一套视觉基础。</p><a href="./examples/report.html">长文与汇报 →</a><a href="./examples/hub.html">信息与展示 →</a><a href="./examples/tool.html">工具与操作 →</a></section><section id="foundations" class="panel tint stack"><h2>设计基础</h2><p>浅青色、苹方、明暗主题与 Phosphor Regular 图标。system 目录包含可复用 Token、样式和组件片段，完整视觉规则见包内 DESIGN.md。</p></section></main></body></html>''')
print(f'Packaged Skill ZIP and offline HTML ZIP · {version}')
