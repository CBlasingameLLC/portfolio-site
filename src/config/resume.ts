// Resume content. Brackets are for Cayl to fill in; the page stays a draft in src/config/nav.ts until they are gone.
export interface Entry {
  what: string;
  where?: string;
  when?: string;
  points?: string[];
}

export const resume: { title: string; entries: Entry[] }[] = [
  {
    title: 'Education',
    entries: [
      {
        what: 'B.S. Electrical Engineering, Micro and Nano Devices and Systems',
        where: 'Texas State University, San Marcos, TX',
        when: 'Fall 2026 to Spring 2028 (expected)',
        points: ['[Relevant coursework: four to six courses. GPA, if you want it listed.]'],
      },
      { what: '[Major]', where: 'University of Texas at Tyler', when: '[Fall 2024] to Spring 2026', points: ['Full-ride scholarship. [Here, at Texas State, or both?]'] },
    ],
  },
  {
    title: 'Research',
    entries: [
      {
        what: 'Researcher for Dr. Yoichi Miyahara',
        where: 'Department of Physics, Texas State University',
        when: '[start] to now',
        points: ['[What you work on, and one measured result.]'],
      },
    ],
  },
  {
    title: 'Projects',
    entries: [
      {
        what: 'DRAM die fragment under SEM and EDS',
        when: '2026',
        points: [
          'Imaged a DRAM die fragment from 1,000× to 120,000× on a Thermo Scientific Axia ChemiSEM.',
          'Measured tungsten line width at 928 ± 60 nm (n = 5) and array pitch at 1.106 µm.',
          'Mapped composition by EDS and flagged a false beryllium reading as an artifact.',
        ],
      },
      { what: 'Raspberry Pi music server', when: '2026', points: ['[One line with a measured number.]'] },
      { what: 'Engineering Trainer', when: '2026', points: ['[One line with a measured number.]'] },
    ],
  },
  {
    title: 'Leadership',
    entries: [{ what: 'Eagle Scout', where: 'Troop 333', when: '[year]', points: ['[Eagle project: what, hours, people led.]'] }],
  },
  {
    title: 'Skills',
    entries: [
      { what: 'Lab', points: ['SEM backscatter imaging, EDS mapping, [others]'] },
      { what: 'Software', points: ['Python, TypeScript, [others]'] },
      { what: 'Languages', points: ['English, [Spanish level], [French level]'] },
    ],
  },
];
