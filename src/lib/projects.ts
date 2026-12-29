import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORY_KEYS } from '../config/taxonomy';

export type Project = CollectionEntry<'projects'>;

const rank = (p: Project) => CATEGORY_KEYS.indexOf(p.data.category);

/** Published work, in category order (websites last), then by `order`. Draft projects show in `astro dev` only, not on previews. */
export async function publishedProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort(
    (a, b) =>
      rank(a) - rank(b) || a.data.order - b.data.order || b.data.started.valueOf() - a.data.started.valueOf()
  );
}

/** A project gets its own page once its MDX has a body. */
export const hasPage = (p: Project) => Boolean(p.body?.trim());

/** Where its row leads: its page, else its entry on Resources, else the live site or source. */
export function projectHref(p: Project): string | undefined {
  if (hasPage(p)) return `/work/${p.id}/`;
  if (p.data.resource) return `/resources/#${p.data.resource.id}`;
  return p.data.links.live ?? p.data.links.source;
}
