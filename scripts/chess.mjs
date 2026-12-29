// Writes src/data/chess.json from Chess.com's public API: the rating after each rated game, latest run only.
// A break of more than 90 days starts a new run. No username, opponent or result is stored.
// Usage: pnpm chess <username> [rapid|blitz|bullet] [output file]
import { writeFile } from 'node:fs/promises';

const [user, kind = 'rapid', out = 'src/data/chess.json'] = process.argv.slice(2);
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
if (!user) fail('Usage: pnpm chess <username> [rapid|blitz|bullet] [output file]');
const get = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'portfolio-control-chart' } });
  if (res.status === 404) fail(`Chess.com has no player named "${user}". The name is the last part of your profile address: chess.com/member/<name>.`);
  if (!res.ok) fail(`Chess.com answered ${res.status} for ${url}. Try again later.`);
  return res.json();
};

const MOST = 40; // points on the chart
const BREAK = 90 * 86400; // seconds
const name = user.toLowerCase();
const { archives } = await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/games/archives`);
let run = [];
// Newest month first, one request at a time: the API asks for that.
for (const url of archives.reverse()) {
  const { games } = await get(url);
  const month = games
    .filter((g) => g.time_class === kind && g.rated && g.rules === 'chess')
    .map((g) => ({ end: g.end_time, rating: (g.white.username.toLowerCase() === name ? g.white : g.black).rating }))
    .sort((a, b) => a.end - b.end);
  run = [...month, ...run];
  let cut = 0;
  run.forEach((g, i) => i && g.end - run[i - 1].end > BREAK && (cut = i));
  run = run.slice(cut);
  if (cut || run.length >= MOST) break;
}
run = run.slice(-MOST);
if (run.length < 12) console.warn(`Only ${run.length} rated ${kind} games in the latest run: the chart needs 12.`);
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' });
const data = { updated: day.format(new Date()), kind, games: run.map((g) => ({ date: day.format(g.end * 1000), rating: g.rating })) };
await writeFile(out, `${JSON.stringify(data)}\n`);
console.log(`${out}: ${run.length} games`);
