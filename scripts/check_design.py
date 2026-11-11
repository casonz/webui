"""Check authored UI styles; generated tokens are the only color literal source."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path


def style_errors(css):
    css = re.sub(r'/\*[\s\S]*?\*/', '', css)
    errors = []
    for match in re.finditer(r'(?:^|[;{}])\s*([\w-]+)\s*:\s*([^;{}]+)', css):
        prop, value = match.group(1).lower(), match.group(2).strip()
        clean = re.sub(r'\s*!important\s*$', '', value, flags=re.I).strip()
        if re.search(r'#[\da-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\s*\(', value, re.I):
            errors.append(f'{prop}: color literals must live in tokens.json')
        if prop in ('color', 'background', 'background-color', 'fill', 'stroke', 'caret-color', 'accent-color'):
            # Bare CSS color names also bypass the token system.
            if re.fullmatch(r'[a-z]+', clean, re.I) and clean.lower() not in ('none', 'transparent', 'currentcolor', 'inherit', 'initial', 'unset', 'revert', 'revertlayer'):
                errors.append(f'{prop}: use a semantic color token')
        if (prop.startswith('border') and prop not in ('border-radius', 'border-collapse', 'border-spacing') and not prop.endswith('-radius')) or prop.startswith('outline'):
            if clean not in ('0', '0px', 'none'):
                errors.append(f'{prop}: borders and outlines are not allowed')
        if prop in ('box-shadow', 'filter') and (re.search(r'\binset\b', value) or re.search(r'\b0(?:px)?\s+0(?:px)?\s+0(?:px)?\s+(?!0\b)', value)):
            errors.append(f'{prop}: simulated outlines are not allowed')
        if 'gradient(' in value:
            colors = set(re.findall(r'var\(\s*(--[\w-]+)\s*\)', value))
            geometry = re.sub(r'var\([^)]*\)', '', value)
            words = set(re.findall(r'[a-zA-Z][a-zA-Z-]*', geometry))
            allowed = {'linear-gradient', 'radial-gradient', 'conic-gradient', 'repeating-linear-gradient', 'repeating-radial-gradient', 'at', 'to', 'left', 'right', 'top', 'bottom', 'center', 'ellipse', 'circle', 'closest-side', 'closest-corner', 'farthest-side', 'farthest-corner', 'deg', 'turn', 'rad', 'px', 'em', 'rem'}
            if colors != {'--theme-accent', '--color-white'} or words - allowed or re.search(r'var\([^)]*,', value):
                errors.append(f'{prop}: gradients must use only --theme-accent and --color-white')
        if prop == 'background-image' and clean == 'none':
            continue
    return errors


def utility_errors(text):
    errors = []
    for value in re.findall(r'class(?:Name)?=["\x27]([^"\x27]*)["\x27]', text):
        for token in value.split():
            utility = token.split(':')[-1]
            if re.match(r'(?:border|ring|outline)(?:-|$)', utility) and utility not in ('border-0', 'ring-0', 'outline-0', 'outline-none') and not utility.startswith(('border-collapse', 'border-separate', 'border-spacing-')):
                errors.append(f'{token}: use filled surfaces instead of borders or rings')
            if re.match(r'(?:bg|text|fill|stroke|from|via|to|decoration|shadow)-(?:\[|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(?:-|$))', utility):
                errors.append(f'{token}: use semantic theme utilities')
    return errors


class Styles(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_style = False
        self.errors = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.in_style = tag == 'style' or self.in_style
        if 'style' in attrs:
            self.errors.extend(style_errors(attrs['style']))
        if tag in ('svg', 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse'):
            for name in ('fill', 'stroke'):
                if name in attrs and attrs[name] not in ('none', 'currentColor', 'inherit'):
                    self.errors.append(f'{tag} {name}: use currentColor')

    def handle_endtag(self, tag):
        if tag == 'style':
            self.in_style = False

    def handle_data(self, data):
        if self.in_style:
            self.errors.extend(style_errors(data))


def check_project(root):
    errors = []
    assets = root / 'skills/team-web-design/assets'
    tokens = json.loads((assets / 'tokens.json').read_text())
    neutral = ('canvas', 'surface', 'surface-soft', 'ink', 'muted', 'faint', 'strong', 'on-strong', 'inverse-muted', 'tint', 'accent-ink')
    for mode, colors in tokens['themes'].items():
        for name in neutral:
            value = colors[name]
            if not re.fullmatch(r'#[\da-fA-F]{6}', value) or len(set(re.findall(r'..', value[1:]))) != 1:
                errors.append(f'tokens.json {mode}/{name}: neutral colors must remain greyscale')
        for name in ('line', 'control-border'):
            if not re.fullmatch(r'rgb\([\d ]+ / 0(?:\.0+)?\)', colors[name]):
                errors.append(f'tokens.json {mode}/{name}: compatibility borders must stay transparent')
    if tokens['themes']['light']['accent'] != tokens['themes']['dark']['accent']:
        errors.append('tokens.json: gradient accent must be identical in light and dark modes')
    if tokens['palette']['white'] != '#ffffff':
        errors.append('tokens.json: gradient white must remain #ffffff')
    for directory in (root / 'site', root / 'examples', assets):
        for file in directory.rglob('*'):
            if not file.is_file() or file.suffix not in ('.css', '.html', '.tsx', '.svg', '.js') or file == assets / 'tokens.css':
                continue
            text = file.read_text()
            found = utility_errors(text)
            if file.suffix == '.css':
                found.extend(style_errors(text))
            elif file == root / 'site/favicon.svg':
                # The standalone favicon cannot inherit page CSS; tie its two fills to tokens.
                if set(re.findall(r'fill="([^"]+)"', text)) != {tokens['colors']['accent'], tokens['colors']['on-accent']}:
                    found.append('favicon fills must match accent and on-accent tokens')
            elif file.suffix in ('.html', '.svg'):
                parser = Styles()
                parser.feed(text)
                found.extend(parser.errors)
            if file.suffix in ('.js', '.tsx'):
                for prop, quote, value in re.findall(r'\b(color|background|backgroundColor|borderColor|fill|stroke)\s*[:=]\s*(["\x27`])([^"\x27`]+)["\x27`]', text):
                    found.extend(style_errors(f'{prop}:{value}'))
            errors.extend(f'{file.relative_to(root)}: {error}' for error in found)
    return errors


if __name__ == '__main__':
    failures = check_project(Path(sys.argv[1]).resolve())
    if failures:
        raise SystemExit('\n'.join(failures))
    print('PASS · semantic colors · greyscale surfaces · no borders · blue/white gradients')
