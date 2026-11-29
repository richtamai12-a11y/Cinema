const urls = process.argv.slice(2);
const tag = (b, n) => { const m = b.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i')); return m ? m[1].replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '').trim() : ''; };
for (const u of urls) {
  try {
    const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CinemaPersonale/1.0)' }, redirect: 'follow', signal: AbortSignal.timeout(15000) });
    const x = await r.text();
    const items = x.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const dates = items.map((b) => Date.parse(tag(b, 'pubDate'))).filter(Number.isFinite).sort((a, b) => b - a);
    const imgs = items.filter((b) => /<media:content|<enclosure|<img/i.test(b)).length;
    const cats = {};
    items.forEach((b) => (b.match(/<category[^>]*>([\s\S]*?)<\/category>/gi) || []).forEach((c) => { const k = c.replace(/<[^>]+>|<!\[CDATA\[|\]\]>/g, '').trim(); cats[k] = (cats[k] || 0) + 1; }));
    const top = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k}(${v})`).join(', ');
    console.log(`\n### ${u}\nstatus=${r.status} url=${r.url} items=${items.length} img=${imgs} ultima=${dates[0] ? new Date(dates[0]).toISOString() : '-'}\ncategorie: ${top}`);
    if (process.env.TITLES) items.slice(0, 25).forEach((b) => console.log(' - ' + tag(b, 'title').slice(0, 90) + '  [' + (b.match(/<category[^>]*>([\s\S]*?)<\/category>/gi) || []).map((c) => c.replace(/<[^>]+>|<!\[CDATA\[|\]\]>/g, '').trim()).join('|') + ']'));
  } catch (e) { console.log(`\n### ${u}\nERRORE ${e.message}`); }
}
