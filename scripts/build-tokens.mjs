// Turns src/tokens/tokens.json into src/styles/tokens.css. Run with `npm run tokens`.
import { readFile, writeFile } from 'node:fs/promises';

const SRC = new URL('../src/tokens/tokens.json', import.meta.url);
const OUT = new URL('../src/styles/tokens.css', import.meta.url);
const t = JSON.parse(await readFile(SRC, 'utf8'));

const [primary, secondary] = t.color.themes.map((th) => th.id);
const px = (v) => parseFloat(v);
const decl = (name, value) => `  --${name}: ${value};`;

const colors = (theme) =>
  t.color.tokens.map((tok) => decl(tok.name, typeof tok.value === 'string' ? tok.value : tok.value[theme] ?? tok.value[primary]));

// Fluid sizes run linearly between a 390px phone and a 1440px desktop.
const fluid = (min, max) => {
  const [lo, hi] = [390, 1440];
  const slope = (px(max) - px(min)) / (hi - lo);
  const intercept = px(min) - slope * lo;
  return `clamp(${min}, ${intercept.toFixed(2)}px + ${(slope * 100).toFixed(3)}vw, ${max})`;
};

const type = [decl('font-sans', t.type.families.sans), decl('font-mono', t.type.families.mono)];
for (const group of t.type.groups) {
  for (const s of group.styles) {
    const size = s.fluidMin ? fluid(s.fluidMin, s.fontSize) : s.fontSize;
    const lh = s.fluidMin ? (px(s.lineHeight) / px(s.fontSize)).toFixed(4) : s.lineHeight;
    type.push(
      decl(`${s.name}-family`, `var(--font-${group.family})`),
      decl(`${s.name}-size`, size),
      decl(`${s.name}-line-height`, lh),
      decl(`${s.name}-weight`, s.fontWeight),
      decl(`${s.name}-tracking`, s.letterSpacing ?? '0em'),
    );
  }
}

const plain = (family) => (t[family]?.tokens ?? []).map((tok) => decl(tok.name, tok.value));
const mobile = (t.layout.tokens ?? []).filter((tok) => tok.mobile).map((tok) => decl(tok.name, tok.mobile));

const css = `/* Generated from src/tokens/tokens.json by scripts/build-tokens.mjs. Do not edit. */
:root {
  color-scheme: ${primary};
${colors(primary).join('\n')}

${type.join('\n')}

${['spacing', 'radius', 'stroke', 'shadow', 'layout', 'motion'].flatMap(plain).join('\n')}
}

@media (prefers-color-scheme: ${secondary}) {
  :root:not([data-theme="${primary}"]) {
    color-scheme: ${secondary};
  ${colors(secondary).join('\n  ')}
  }
}

:root[data-theme="${secondary}"] {
  color-scheme: ${secondary};
${colors(secondary).join('\n')}
}

@media (max-width: ${t.meta.breakpoint}) {
  :root {
  ${mobile.join('\n  ')}
  }
}
`;

await writeFile(OUT, css);
console.log(`tokens.css written: ${t.color.tokens.length} colours, ${t.type.groups.flatMap((g) => g.styles).length} type styles`);
