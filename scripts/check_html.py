"""Check resource resolution and semantic references in actual distributable HTML."""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(sys.argv[1]).resolve()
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

# Check published navigation too: document links must resolve inside the deployment.
for doc in [*dist.rglob('*.md'), dist / 'llms.txt']:
    for link in re.findall(r'\]\(([^)]+)\)', doc.read_text()):
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        assert not url.path.startswith('/'), f'{doc}: link loses deployment prefix: {link}'
        target = (doc.parent / unquote(url.path)).resolve() if url.path else doc
        assert target.is_relative_to(dist), f'{doc}: link escapes deployment: {link}'
        assert target.is_file(), f'{doc}: missing {link}'
        if url.fragment and target in pages:
            assert unquote(url.fragment) in pages[target].ids, f'{doc}: missing anchor {link}'
print(f'PASS · {len(pages)} HTML pages · local links / labels / tabs · published Markdown links / deployment prefix')
