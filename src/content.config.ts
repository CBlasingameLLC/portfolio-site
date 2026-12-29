import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_KEYS } from './config/taxonomy';

const projects = defineCollection({
  loader: glob({ pattern: '**/index.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().max(140),
      category: z.enum(CATEGORY_KEYS),
      // Only shipped or active work exists on the site. There is deliberately no "planned" status.
      status: z.enum(['shipped', 'active']),
      role: z.string(),
      stack: z.array(z.string()),
      started: z.coerce.date(),
      ended: z.coerce.date().optional(),
      featured: z.boolean().default(false),
      /** Position inside its category. */
      order: z.number().default(100),
      /** Id of the entry on Resources this project is also listed as. */
      resource: reference('resources').optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      links: z
        .object({ live: z.url().optional(), source: z.url().optional() })
        .default({}),
      revisions: z
        .array(z.object({ rev: z.string(), date: z.coerce.date(), note: z.string() }))
        .default([]),
      draft: z.boolean().default(false),
    }),
});

const log = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/log' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
  }),
});

// Free tools listed on /resources. One file per tool; the filename is the anchor.
const resources = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/resources' }),
  schema: z
    .object({
      title: z.string(),
      summary: z.string().max(220),
      runsOn: z.string(),
      /** Short label beside the title. Replaced by "App Store" once `links.appStore` is set. */
      tag: z.string(),
      order: z.number().default(100),
      links: z
        .object({
          appStore: z.url().optional(),
          web: z.url().optional(),
          download: z.url().optional(),
          source: z.url().optional(),
        })
        .default({}),
      /** One question a visitor can answer on the page. `answer` is the index of the right option. */
      sample: z
        .object({ question: z.string(), options: z.array(z.string()).min(2), answer: z.number().int(), why: z.string() })
        .refine((s) => s.answer >= 0 && s.answer < s.options.length, 'answer must be an index into options')
        .optional(),
      draft: z.boolean().default(false),
    })
    .refine((r) => r.draft || Object.values(r.links).some(Boolean), 'A published resource needs at least one link'),
});

export const collections = { projects, resources, log };
