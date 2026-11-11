"""Check resource resolution and semantic references in actual distributable HTML."""
import re
import sys
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(sys.argv[1]).resolve()
version = sys.argv[2]
dist = root / 'dist'

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = set()
        self.links = []
        self.references = []
        self.headings = 0
        self.structure = []
        self.feed(text)
        assert not self.structure, f'Unclosed layout containers: {self.structure}'
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('main', 'aside', 'nav', 'header', 'footer', 'section', 'div'):
            self.structure.append((tag, attrs.get('id') or attrs.get('class', '')))
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f'Duplicate id: {attrs["id"]}'
            self.ids.add(attrs['id'])
        for key in ('href', 'src'):
            if key in attrs:
                self.links.append(attrs[key])
        if tag == 'h1':
            self.headings += 1
        for key in ('for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'data-dialog-open'):
            if key in attrs:
                self.references.extend(attrs[key].split())

    def handle_endtag(self, tag):
        if tag in ('main', 'aside', 'nav', 'header', 'footer', 'section', 'div'):
            assert self.structure and self.structure[-1][0] == tag, (
                f'Mismatched </{tag}> near line {self.getpos()[0]}: {self.structure[-3:]}'
            )
            self.structure.pop()

pages = {file: Page(file.read_text()) for file in dist.rglob('*.html') if file.name != 'components.html'}
for file, page in pages.items():
    assert page.headings == 1, f'{file}: expected one h1'
    for ref in page.references:
        assert ref in page.ids, f'{file}: missing reference {ref}'
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        target = (file.parent / unquote(url.path)).resolve() if url.path else file
        assert target.is_file(), f'{file}: missing {link}'
        if url.fragment and target in pages:
            assert unquote(url.fragment) in pages[target].ids, f'{file}: missing anchor {link}'

skill = root / 'skills/team-web-design'
for doc in skill.rglob('*.md'):
    for link in re.findall(r'\]\(([^)]+)\)', doc.read_text()):
        if not urlsplit(link).scheme:
            assert (doc.parent / link).exists(), f'{doc}: missing {link}'
with zipfile.ZipFile(dist / 'downloads' / f'team-web-design-skill-{version}.zip') as archive:
    names = archive.namelist()
    assert 'team-web-design/SKILL.md' in names
    assert 'team-web-design/assets/tokens.css' in names
    for source in skill.rglob('*'):
        if source.is_file():
            name = 'team-web-design/' + source.relative_to(skill).as_posix()
            assert archive.read(name) == source.read_bytes(), f'Stale skill archive: {name}'
with zipfile.ZipFile(dist / 'downloads' / f'team-web-html-{version}.zip') as archive:
    archive_pages = {Path(name): Page(archive.read(name).decode()) for name in archive.namelist() if name.endswith('.html') and not name.endswith('components.html')}
    for file, page in archive_pages.items():
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            import posixpath
            target = Path(posixpath.normpath(str(file.parent / url.path))) if url.path else file
            assert str(target) in archive.namelist(), f'Offline missing link: {link}'
            if url.fragment and target in archive_pages:
                assert url.fragment in archive_pages[target].ids, f'Offline missing anchor: {link}'
    for name in ('report', 'hub', 'tool'):
        text = archive.read(f'team-web-html/examples/{name}.html').decode()
        assert not re.search(r'<link[^>]+rel="stylesheet"', text), f'{name}: external stylesheet'
        assert not re.search(r'<script[^>]+src=', text), f'{name}: external script'
        assert '--canvas:' in text, f'{name}: missing tokens'
        assert Page(text).headings == 1
print(f'PASS · {len(pages)} HTML pages · local links / labels / tabs · self-contained Skill ZIP · 3 inlined offline examples')
