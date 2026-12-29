// Site copy that is not tied to one project. Interim wording: Cayl rewrites all of it in the polishing phase.
export const headline = [
  {
    lang: 'en',
    label: 'English',
    text: 'Electrical engineering student at Texas State, focused on micro and nano electronics.',
    lead: 'Interested in semiconductors. Doing lab work at the university now. Open to work, and looking for a summer 2027 internship.',
  },
  {
    lang: 'es',
    label: 'Español',
    text: 'Estudiante de ingeniería eléctrica en Texas State, con enfoque en micro y nanoelectrónica.',
    lead: 'Me interesan los semiconductores. Hago trabajo de laboratorio en la universidad. Disponible para trabajar; busco prácticas para el verano de 2027.',
  },
  {
    lang: 'fr',
    label: 'Français',
    text: 'Études de génie électrique à Texas State, spécialité micro et nanoélectronique.',
    lead: 'Les semi-conducteurs m’intéressent. Je travaille en ce moment au laboratoire de l’université. Disponible pour un emploi, et à la recherche d’un stage pour l’été 2027.',
  },
] as const;

/** Shown beside the contact links on every page. Set to null once it is no longer true. */
export const availability: string | null = 'Looking for a summer 2027 internship';

export const resourcesIntro = 'Free tools for learning engineering, languages and card games.';

export const facts: [string, string][] = [
  ['Studying', 'B.S. Electrical Engineering, Micro and Nano Devices and Systems, Texas State University'],
  ['Graduating', 'Spring 2028'],
  ['Now', 'Researcher for Dr. Miyahara at Texas State'],
  ['Looking for', 'Summer 2027 internship in semiconductors'],
  ['Before', 'University of Texas at Tyler, Fall 2024 to Spring 2026, on a full-ride scholarship'],
  ['Scouting', 'Eagle Scout, Troop 333'],
  ['High school', 'Salutatorian'],
];
