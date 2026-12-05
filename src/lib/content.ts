import { parse } from 'yaml';
import siteRaw from '../content/site.yaml?raw';
import homeRaw from '../content/home.yaml?raw';

export interface Site {
  name: string;
  role: string;
  nav: { label: string; href: string }[];
  email: string;
  linkedin: string;
  resume: string;
  substack: string;
  city: string;
  timezone: string;
}
export interface Home { heroLine: string; proofLine: string; outsideLine: string }

export const site = parse(siteRaw) as Site;
export const home = parse(homeRaw) as Home;

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Escapes copy and turns [text](https://…) into an inline link. Nothing else is interpreted.
export function inline(text: string): string {
  return escape(text).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (_, label, href) =>
    `<a class="link" href="${href}" target="_blank" rel="noopener">${label}</a>`);
}
