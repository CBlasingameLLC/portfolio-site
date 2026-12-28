// Site copy that is not tied to one project. Interim wording: Cayl rewrites all of it in the polishing phase.
export const headline = [
  {
    lang: 'en',
    label: 'English',
    text: 'Electrical engineering student at Texas State, focused on micro and nano electronics.',
    lead: 'Interested in semiconductors. Doing lab work at the university now. Open to work and internships.',
  },
  {
    lang: 'es',
    label: 'Español',
    text: 'Estudiante de ingeniería eléctrica en Texas State, con enfoque en micro y nanoelectrónica.',
    lead: 'Me interesan los semiconductores. Hago trabajo de laboratorio en la universidad. Disponible para prácticas y empleo.',
  },
  {
    lang: 'fr',
    label: 'Français',
    text: 'Études de génie électrique à Texas State, spécialité micro et nanoélectronique.',
    lead: 'Les semi-conducteurs m’intéressent. Je travaille en ce moment au laboratoire de l’université. Disponible pour un stage ou un emploi.',
  },
] as const;

/** Shown beside the contact links on every page. Set to null once it is no longer true. */
export const availability: string | null = 'Open to work and internships';

export const resourcesIntro = 'Free tools for learning engineering, languages and card games.';

export const facts: [string, string][] = [
  ['Studying', 'B.S. Electrical Engineering, Micro and Nano Devices and Systems, Texas State University'],
  ['Now', 'Lab work at the university'],
  ['Looking for', 'Work and internships in semiconductors'],
  ['Scholarship', 'Full ride'],
  ['Scouting', 'Eagle Scout, Troop 333'],
  ['High school', 'Salutatorian'],
];
