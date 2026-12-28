// Backscatter fields of the DRAM die fragment: Thermo Scientific Axia ChemiSEM, 20 kV, 18 Nov 2026.
// To add a field: put the 1536 × 1024 image (instrument bar cropped off) in the project folder and add a row here.
// The ring's scale, its detents and all measurements follow.
import x1000 from '../content/projects/dram-die/die-1000x.jpg';
import x1500 from '../content/projects/dram-die/die-1500x.jpg';
import x5000 from '../content/projects/dram-die/die-5000x.jpg';
import x20000 from '../content/projects/dram-die/die-20000x.jpg';
import x35000 from '../content/projects/dram-die/die-35000x.jpg';
import siteA from '../content/projects/dram-die/site-a.jpg';
import siteB from '../content/projects/dram-die/site-b.jpg';
import siteC from '../content/projects/dram-die/site-c.jpg';

export interface Field {
  src: ImageMetadata;
  mag: number;
  /** Horizontal field width in µm. */
  um: number;
  /** Measurement shown first, in image pixels. */
  a: [number, number];
  b: [number, number];
  caption: string;
  alt: string;
}

export const fields: Field[] = [
  {
    src: x1000, mag: 1000, um: 207.2, a: [372, 515], b: [1000, 790],
    caption: 'Overview. Bright tungsten on dark silicon and oxide.',
    alt: 'Backscatter electron image of a DRAM die fragment at 1,000 times: bright tungsten comb structures and lines cross a dark silicon field, with a torn edge at right',
  },
  {
    src: x1500, mag: 1500, um: 138.1, a: [205, 460], b: [80, 734],
    caption: 'Second site. Oxide-covered blocks beside bare tungsten lines.',
    alt: 'Backscatter electron image of a second site at 1,500 times: oxide-covered terraced blocks with rows of contact studs beside exposed tungsten lines, and a fracture void at lower right',
  },
  {
    src: x5000, mag: 5000, um: 41.44, a: [690, 700], b: [1062, 873],
    caption: 'Memory array. 53 ring centers circled; lines repeat every 1.106 µm.',
    alt: 'Backscatter electron image of the memory array at 5,000 times: straight lines with teardrop nodes cross a family of wavy lines at right angles, with 53 detected rings circled in orange',
  },
  {
    src: x20000, mag: 20000, um: 10.36, a: [1208, 525], b: [1109, 753],
    caption: 'Tungsten lines, with the readings taken on the instrument in red.',
    alt: 'Backscatter electron image at 20,000 times: three wide bright tungsten lines with instrument readings of 860.2, 1011 and 887.5 nanometers, and a gap of 769.8 nanometers',
  },
  {
    src: x35000, mag: 35000, um: 5.92, a: [753, 515], b: [1012, 636],
    caption: 'The array up close. From one line to the next is still about 1.1 µm.',
    alt: 'Backscatter electron image at 35,000 times: narrow lines widen into teardrop heads with round holes, with instrument readings from 284.5 to 760.8 nanometers',
  },
];

/**
 * Line-width challenge: three unmarked 240 px squares of the 20,000× frame, turned 23.5° so each line stands upright.
 * `nm` is the instrument's reading elsewhere on the same line, less than 5 µm away.
 */
export const sites = [
  { src: siteA, nm: 860.2 },
  { src: siteB, nm: 1011 },
  { src: siteC, nm: 887.5 },
];
export const SITE_NM = (240 * 10360) / 1536;

/** The 1,000× frame, in µm. */
export const FRAME = { w: 207.2, h: 138.13 };
/**
 * Where the EDS map lies on that frame, in µm: a separate scan, so it needed fitting. 41 patches matched one by one agree
 * to 0.10 µm (median). `sx` and `sy` are the leftover tilt, about 0.1°.
 */
export const EDS = { x: -15.5, y: 10.99, w: 137.48, h: 91.41, sx: -0.00246, sy: 0.00183 };

/** Phases of the EDS map. Compositions are averages over the whole phase, in at.%. */
export const phases = [
  { id: 'P1', name: 'Exposed silicon', area: 41.9, parts: [['Si', 56.0], ['O', 24.7], ['C', 18.4]] },
  { id: 'P2', name: 'Tungsten metal', area: 16.1, parts: [['O', 52.5], ['C', 30.4], ['W', 16.4], ['Ti', 0.7]] },
  { id: 'P3', name: 'Phosphorus-bearing oxide', note: 'Hypothesis', area: 42.0, parts: [['O', 53.1], ['Si', 33.7], ['C', 10.7], ['P', 0.8]] },
] satisfies { id: string; name: string; note?: string; area: number; parts: [string, number][] }[];
