// Work categories, in the order the Work page lists them: engineering and software first, websites last.
// Adding one here adds its group, its link and its /work/[category] route.
export const categories = {
  engineering: 'Engineering',
  software: 'Software',
  web: 'Websites',
} as const;

export type Category = keyof typeof categories;
export const CATEGORY_KEYS = Object.keys(categories) as [Category, ...Category[]];
