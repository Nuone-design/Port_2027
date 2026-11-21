// Flags hard-coded colours, sizes, spacing and radii outside the generated tokens.css.
// Allowed literals: 0, percentages, unitless numbers, and the breakpoint inside @media lines.
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skip = new Set(['src/styles/tokens.css']);
const exts = ['.css', '.astro'];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (exts.some((x) => p.endsWith(x))) yield p;
  }
}

const rules = [
  [/#[0-9a-f]{3,8}\b/gi, 'hex colour'],
  [/\b(rgba?|hsla?|oklch|lab)\(/gi, 'colour function'],
  [/(?<![\w-])-?\d*\.?\d+(px|rem|em)\b/g, 'length'],
  [/\b\d+(ms|s)\b/g, 'duration'],
  [/cubic-bezier\(/g, 'easing'],
];

let problems = 0;
for await (const file of walk(join(root, 'src'))) {
  const rel = relative(root, file);
  if (skip.has(rel)) continue;
  const text = await readFile(file, 'utf8');
  // In .astro files only check <style> blocks and style attributes.
  const scoped = rel.endsWith('.astro') ? text.replace(/^---[\s\S]*?---/, (m) => m.replace(/[^\n]/g, ' ')).replace(/<script[\s\S]*?<\/script>/g, (m) => m.replace(/[^\n]/g, ' ')) : text;
  scoped.split('\n').forEach((line, i) => {
    if (/^\s*@media/.test(line) || /^\s*(\/\/|\/\*|\*)/.test(line)) return;
    for (const [re, what] of rules) {
      for (const m of line.matchAll(re)) {
        if (what === 'length' && parseFloat(m[0]) === 0) continue;
        problems++;
        console.log(`${rel}:${i + 1}  ${what}: ${m[0]}  →  ${line.trim()}`);
      }
    }
  });
}
console.log(problems ? `\n${problems} value(s) are not tokens.` : 'All values come from tokens.');
process.exitCode = problems ? 1 : 0;
