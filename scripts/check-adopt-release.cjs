// Read the official HTML even when the rendered countdown has no visible text.
// Timing is advisory. Check published notes independently of the countdown.
const origin = 'https://www.playadopt.me';
const eastern = time => new Date(time).toLocaleString('en-US', { timeZone: 'America/New_York', timeZoneName: 'short' });

function countdown(html) {
  const raw = html.replace(/\\"/g, '"');
  const date = raw.match(/"releaseDate"\s*:\s*"([^"]+)"/);
  if (!date || !Number.isFinite(Date.parse(date[1]))) return null;
  const details = raw.slice(date.index, date.index + 1200);
  return {
    utc: date[1], eastern: eastern(date[1]),
    message: details.match(/"releaseMessage"\s*:\s*"([^"]+)"/)?.[1],
    slug: details.match(/"slug":\{[^}]*"current":"([a-z0-9-]+)"/)?.[1]
  };
}

function post(html, url) {
  const title = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1].replace(/<[^>]+>/g, '').trim();
  const published = html.match(/Published:\s*<\/span>\s*<time datetime="([^"]+)"/i)?.[1];
  if (!title || !Number.isFinite(Date.parse(published))) return null;
  return { title, url, published, eastern: eastern(published) };
}

async function inspect(get) {
  const warnings = [];
  async function read(path) {
    try { return await get(origin + path); }
    catch (error) { warnings.push(path + ' ' + error.message); return ''; }
  }
  const news = await read('/news');
  const timing = countdown(await read('/countdown'));
  const links = new Set(Array.from(news.matchAll(/href="(?:https:\/\/www\.playadopt\.me)?(\/news\/[a-z0-9-]+)\/?"/g), m => m[1]).slice(0, 5));
  // A stale listing may omit the release. Only accept a real dated article.
  if (timing?.slug) links.add('/news/' + timing.slug.replace(/-notes$/, '') + '-notes');
  const articles = [];
  for (const path of links) {
    const article = post(await read(path), origin + path);
    if (article) articles.push(article);
    else warnings.push('Verify directly: ' + path);
  }
  articles.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
  if (!timing) warnings.push('Timing unknown. Continue published coverage and weekly maintenance.');
  if (!articles.length) warnings.push('Check official news manually. Continue independent maintenance.');
  return { timing, articles, warnings };
}

if (require.main === module) {
  inspect(async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'Cache-Control': 'no-cache' } });
    if (!response.ok) throw Error(String(response.status));
    return response.text();
  }).then(result => console.log(JSON.stringify(result, null, 2)));
}
module.exports = { inspect };
