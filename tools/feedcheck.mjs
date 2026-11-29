import { FEEDS, parseFeed, isTvNews } from '../worker/src/index.js';
for (const f of FEEDS) {
  try {
    const r = await fetch(f.url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CinemaPersonale/1.0)' }, signal: AbortSignal.timeout(15000) });
    const items = parseFeed(await r.text(), f);
    const kept = items.filter((i) => !isTvNews(i));
    console.log(`\n### ${f.name} status=${r.status} notizie=${items.length} tenute=${kept.length} conImmagine=${kept.filter((i) => i.image).length}`);
    items.slice(0, 8).forEach((i) => console.log(`${isTvNews(i) ? 'VIA' : ' ok'} ${i.date} ${i.title.slice(0, 80)} ${i.image ? '[img]' : ''}`));
  } catch (e) { console.log(`### ${f.name} ERRORE ${e.message}`); }
}
