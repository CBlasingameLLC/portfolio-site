// Writes src/data/chess.json from Chess.com's public API: the rating at the end of each week, and how many games.
// No username, opponent or game is stored. Usage: pnpm chess <username> [rapid|blitz|bullet] [output file]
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

const name = user.toLowerCase();
const { archives } = await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/games/archives`);
const weeks = new Map();
// One request at a time: the API asks for that.
for (const url of archives.slice(-9)) {
  const { games } = await get(url);
  for (const g of games) {
    if (g.time_class !== kind || !g.rated || g.rules !== 'chess') continue;
    const me = g.white.username.toLowerCase() === name ? g.white : g.black;
    const day = new Date(g.end_time * 1000);
    day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7)); // back to Monday
    const week = day.toISOString().slice(0, 10);
    const w = weeks.get(week) ?? { week, rating: 0, games: 0, last: 0 };
    w.games++;
    if (g.end_time >= w.last) Object.assign(w, { rating: me.rating, last: g.end_time });
    weeks.set(week, w);
  }
}
const list = [...weeks.values()].sort((a, b) => a.week.localeCompare(b.week)).slice(-36);
if (list.length < 12) console.warn(`Only ${list.length} weeks with rated ${kind} games: the chart needs 12.`);
const data = { updated: new Date().toISOString().slice(0, 10), weeks: list.map(({ week, rating, games }) => ({ week, rating, games })) };
await writeFile(out, `${JSON.stringify(data)}\n`);
console.log(`${out}: ${list.length} weeks`);
