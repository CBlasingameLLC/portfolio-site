// Share pictures: /og/index.jpg, /og/work.jpg, /og/work/dram-die.jpg … SheetLayout links each page to its own.
import type { APIRoute, GetStaticPaths } from 'astro';
import { headline, resourcesIntro } from '../../config/copy';
import { pages } from '../../config/nav';
import { site } from '../../config/site';
import { fields } from '../../data/dram';
import { card, type Card } from '../../lib/card';
import { hasPage, publishedProjects } from '../../lib/projects';

const file = (image: ImageMetadata) => (image as ImageMetadata & { fsPath: string }).fsPath;

export const getStaticPaths = (async () => {
  const { src, a, b, um } = fields[0];
  const home: Card = {
    title: site.name,
    text: headline[0].text,
    nav: 'index',
    photo: {
      file: file(src),
      scale: 0.72,
      center: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      line: { a, b, text: `${((Math.hypot(b[0] - a[0], b[1] - a[1]) * um) / src.width).toFixed(1)} µm` },
    },
  };
  const cards = new Map<string, Card>([['index', home]]);
  for (const p of pages) if (p.key !== 'index') cards.set(p.key, { title: p.label, text: p.key === 'resources' ? resourcesIntro : headline[0].text, nav: p.place === 'ring' ? p.key : 'index' });
  for (const { id, data } of (await publishedProjects()).filter(hasPage))
    cards.set(`work/${id}`, {
      title: data.title,
      text: data.summary,
      nav: 'work',
      photo: data.cover && { file: file(data.cover), scale: 0.72, center: [data.cover.width / 2, data.cover.height / 2] },
    });
  return [...cards].map(([name, props]) => ({ params: { card: name }, props: { ...props } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => new Response(new Uint8Array(await card(props as Card)), { headers: { 'Content-Type': 'image/jpeg' } });
