// Single source of truth for identity and contact details.
export const site = {
  name: 'Cayl Blasingame',
  url: 'https://caylblasingame.tech',
  description:
    'Electrical engineering student at Texas State University, focused on micro and nano electronics. Looking for a summer 2027 internship.',
  school: 'Texas State University',
  contact: {
    email: 'caylblasingame@outlook.com',
    github: 'https://github.com/CBlasingameLLC',
    linkedin: 'https://www.linkedin.com/in/cayl-blasingame',
  },
} as const;

/** Size of the pictures under /og/, shown when a page is shared. */
export const shareSize = { w: 1200, h: 630 };
