import { showDrafts } from './stage';

// Page order drives the index ring and the DWG numbers.
export interface NavPage {
  key: string;
  label: string;
  href: string;
  /** `ring` pages are detents on the index ring; `footer` pages are linked from the footer only. */
  place: 'ring' | 'footer';
  /** Draft pages show in dev and on previews only: no detent, no route and no sitemap entry in production. */
  draft?: boolean;
}

const all: NavPage[] = [
  { key: 'index', label: 'Index', href: '/', place: 'ring' },
  { key: 'work', label: 'Work', href: '/work/', place: 'ring' },
  { key: 'resources', label: 'Resources', href: '/resources/', place: 'ring' },
  { key: 'about', label: 'About', href: '/about/', place: 'ring' },
  // Remove `draft` once public/resume.pdf and the page content exist.
  { key: 'resume', label: 'Resume', href: '/resume/', place: 'ring', draft: true },
  { key: 'colophon', label: 'Colophon', href: '/colophon/', place: 'footer' },
];

export const pages = all.filter((p) => showDrafts || !p.draft);
export const ring = pages.filter((p) => p.place === 'ring');
export const isPublished = (key: string) => pages.some((p) => p.key === key);

export function dwgOf(key: string): string {
  const i = pages.findIndex((p) => p.key === key);
  if (i < 0) throw new Error(`Unknown or unpublished nav key: ${key}`);
  return `CB-${String(i + 1).padStart(3, '0')}`;
}
