// Scheduled from GitHub Actions. No Codex state, local services or credentials.
const fs = require('node:fs');
const path = require('node:path');
const { inspect } = require('./check-adopt-release.cjs');
const root = path.resolve(__dirname, '..');
const site = 'https://thepatchgg.github.io';
const day = 86400000;
const eastern = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
});
const dateET = ms => eastern.format(ms).slice(0, 10);
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const normalize = text => text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const read = file => normalize(fs.readFileSync(path.join(root, file), 'utf8'));
const auditDate = text => text.match(/^- Date: (\d{4}-\d{2}-\d{2})\s*$/m)?.[1];

// Require a refresh from this Friday after the publisher has had time to work.
// A confirmed delay can extend this cycle's deadline, never erase a missed prior week.
function cycle(now, timing, latest, publisher = false) {
  const today = Date.parse(dateET(now));
  const friday = today - ((new Date(today).getUTCDay() + 2) % 7) * day;
  const release = Date.parse(timing?.utc);
  const announced = Number.isFinite(release) && dateET(release) >= iso(friday) &&
    dateET(release) < iso(friday + 7 * day);
  const delayed = announced && now < release + 3 * 3600000 &&
    (!latest || dateET(Date.parse(latest.published)) < iso(friday - day));
  const waiting = (!publisher && today === friday && Number(eastern.format(now).slice(-2)) < 18) || delayed;
  return iso(friday - (waiting ? 7 * day : 0));
}

function audit(readFile, since, now, drill = false) {
  const failures = [];
  function check(label, date, fresh) {
    if (!fresh || !date || date < since || date > dateET(now)) {
      failures.push(label + ' missing or stale (required since ' + since + ', found ' + (date || 'unknown') + ')');
    }
  }
  const review = JSON.parse(readFile('data/weekly-market-review.json'));
  const checked = Date.parse(review.checkedAt);
  check('Weekly market review', drill ? '2000-01-01' : Number.isFinite(checked) && dateET(checked),
    review.sourceStatus === 'fresh' && checked <= now && Array.isArray(review.promoted) && Array.isArray(review.deferred));
  const summary = readFile('data/value-sync-staging/VALUE_AUDIT_SUMMARY.candidate.md');
  check('Fresh market download', auditDate(summary), /^- Source refresh: fresh\s*$/m.test(summary));
  const eggs = readFile('data/new-egg-coverage-audit.md');
  check('Egg coverage audit', auditDate(eggs), eggs.includes('No egg coverage gaps detected'));
  return failures;
}

function routes(articles, since, readFile, guides) {
  const problems = [];
  const newest = articles[0];
  if (!newest) return { problems: ['No dated official news available'], paths: [] };
  // Holiday updates can arrive on Thursday. Keep Friday's review deadline independent.
  const earliestPost = iso(Date.parse(since) - day);
  if (dateET(Date.parse(newest.published)) < earliestPost) problems.push('No current official release confirmed since ' + earliestPost);
  const paths = [];
  const recent = articles.filter(a => a === newest || Date.parse(a.published) >= Date.parse(since) - 7 * day);
  const sources = guides.map(file => [file, readFile(file)]);
  const sitemap = readFile('sitemap.xml');
  for (const article of recent) {
    const match = sources.find(([, body]) => body.includes('"' + article.url + '"'));
    if (!match) {
      problems.push('Missing guide or direct official citation for ' + article.url);
      continue;
    }
    const file = match[0];
    paths.push(file);
    const href = '/' + file;
    if (!sitemap.includes('<loc>' + site + href + '</loc>')) problems.push('Missing in sitemap ' + href);
    if (article !== newest) continue;
    for (const [page, id] of [['index.html','home'], ['adopt-me.html','hub']]) {
      const anchors = readFile(page).match(/<a\b[^>]+>/gi) || [];
      const linked = anchors.filter(a => a.includes('href="' + href + '"'));
      if (!linked.some(a => a.includes('id="' + id + '-hero-primary-cta"')) ||
          !linked.some(a => a.includes('article-card'))) problems.push('Outdated hero or card on ' + page);
    }
    const featured = readFile('assets/js/adopt-featured-content.js');
    if (featured.match(/"href"\s*:\s*"([^"]+)"/)?.[1] !== href) problems.push('Featured routing is stale');
  }
  return { problems, paths };
}

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'Cache-Control': 'no-cache' } });
  if (!response.ok) throw Error('HTTP ' + response.status);
  return normalize(await response.text());
}

async function live(files, readFile, download = get) {
  const problems = [];
  const queue = [...new Set(files)];
  async function worker() {
    while (queue.length) {
      const file = queue.shift();
      const url = site + '/' + (file === 'index.html' ? '' : file);
      try {
        if (await download(url) !== readFile(file)) problems.push('Deployment differs from main at ' + url);
      } catch (error) { problems.push('Cannot verify ' + url + ' (' + error.message + ')'); }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return problems;
}

async function monitor({ publisher = false } = {}) {
  const now = Date.now();
  const news = await inspect(get);
  console.log(JSON.stringify(news, null, 2));
  const published = news.articles.filter(a => Date.parse(a.published) <= now);
  const since = cycle(now, news.timing, published[0], publisher);
  const problems = [];
  // Countdown alone is optional. An unreadable news index needs investigation.
  if (news.warnings.some(w => w.startsWith('/news '))) problems.push('Official news index unavailable');
  if (news.timing && Date.parse(news.timing.utc) + 3 * 3600000 <= now &&
      (!published.length || Date.parse(news.timing.utc) > Date.parse(published[0].published) + 86400000))
    problems.push('Release announced but latest official notes could not be verified');
  const guides = fs.readdirSync(path.join(root, 'articles')).filter(f => f.endsWith('.html')).map(f => 'articles/' + f);
  const coverage = routes(published, since, read, guides);
  problems.push(...coverage.problems, ...audit(read, since, now));
  const files = [
    'index.html', 'adopt-me.html', 'assets/js/adopt-featured-content.js', 'sitemap.xml',
    'pet-value-calculator.html', 'egg-value-calculator.html', 'articles/adopt-me-egg-guide.html',
    'assets/js/adopt-eggs.js', 'assets/js/adopt-egg-guide-data.js', 'data/adopt-me-eggs.json',
    'data/adopt-me-verified-eggs.json', 'data/adopt-me-audited-eggs.json', 'data/adopt-me-values.json',
    'data/adopt-me-calculator-overrides.json', 'data/adopt-me-pet-pages.json', 'data/adopt-me-pet-catalog.json',
    ...coverage.paths
  ];
  for (const guide of coverage.paths) {
    for (const match of read(guide).matchAll(/(?:href|src)="\/((?:pets|assets\/pets)\/[\w.-]+)"/g)) files.push(match[1]);
  }
  problems.push(...await live(files, read));
  console.log('Required review since', since, 'ET. Public artifacts checked', new Set(files).size);
  if (problems.length) throw Error(problems.join('\n'));
  console.log('Weekly evidence, news coverage and live deployment verified.');
}

if (require.main === module) {
  if (process.argv.includes('--drill')) {
    const errors = audit(read, cycle(Date.now()), Date.now(), true);
    if (!errors.some(e => e.startsWith('Weekly market review'))) throw Error('Drill failed to detect stale data');
    console.error('TEST ONLY. Simulated stale review detected. No files changed.');
    process.exitCode = 1;
  } else monitor().catch(error => { console.error(error); process.exitCode = 1; });
}
module.exports = { cycle, audit, routes, live, monitor };
