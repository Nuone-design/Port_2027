// Copies the Geist variable fonts and their licence from the geist package into public/fonts.
import { copyFile, mkdir } from 'node:fs/promises';

const from = new URL('../node_modules/geist/', import.meta.url);
const to = new URL('../public/fonts/', import.meta.url);
await mkdir(to, { recursive: true });

const files = [
  ['dist/fonts/geist-sans/Geist-Variable.woff2', 'Geist-Variable.woff2'],
  ['dist/fonts/geist-mono/GeistMono-Variable.woff2', 'GeistMono-Variable.woff2'],
  ['LICENSE.txt', 'OFL.txt'],
];
for (const [src, dest] of files) await copyFile(new URL(src, from), new URL(dest, to));
console.log('fonts copied to public/fonts');
