// Drafts and sample data show in `astro dev`, on Vercel preview deployments and with SHOW_DRAFTS=1. Never in production.
export const showDrafts =
  import.meta.env.DEV || process.env.VERCEL_ENV === 'preview' || process.env.SHOW_DRAFTS === '1';
