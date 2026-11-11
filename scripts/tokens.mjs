// Generated CSS has one authoritative input: assets/tokens.json.
export function renderTokens(tokens) {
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
css+=`@media print{:root,:root[data-theme]{\n${themeRules(tokens.themes.light)}}}\n`;
return css;
}
