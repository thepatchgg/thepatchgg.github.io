const assert = require('node:assert/strict');
const { cycle, audit, routes, live } = require('./monitor-weekly-release.cjs');
const { missingEntries } = require('./run-weekly-check.cjs');
const pets = [{name:'Test Pet'}], eggs = [{name:'Test Egg'}];
const directory = JSON.stringify([
  {category:'pets',name:'Test Pet',is_egg:'No'},
  {category:'pets',name:'Test Egg',is_egg:'Yes'},
  {category:'pets',name:'Missing Pet',is_egg:'No'},
  {category:'pets',name:'Missing Egg',is_egg:'Yes'}
]);
assert.deepEqual(missingEntries(directory,pets,eggs), ['Missing Pet','Missing Egg']);
assert.throws(() => missingEntries('',pets,eggs), /incomplete/);
const time = Date.parse;
const friday = '2026-12-18';
const post = { published: friday + 'T16:00:00Z', url: 'https://www.playadopt.me/news/test-notes' };
const when = { utc: '2026-12-19T17:00:00Z' };
assert.equal(cycle(time('2026-12-18T22:59Z')), '2026-12-11');
assert.equal(cycle(time('2026-12-18T20:04Z'), null, post, true), friday);
assert.equal(cycle(time('2026-12-18T20:04Z'), when, null, true), '2026-12-11');
assert.equal(cycle(time('2026-12-18T23:00Z')), friday);
assert.equal(cycle(time('2026-07-10T22:01Z')), '2026-07-10');
assert.equal(cycle(time('2026-12-19T16:00Z'), when), '2026-12-11');
assert.equal(cycle(time('2026-12-19T16:00Z'), when, post), friday);
assert.equal(cycle(time('2026-12-19T20:01Z'), when), friday);
assert.equal(cycle(time('2026-12-19T16:00Z'), { utc:'2026-12-25T16:00Z' }), friday);
const files = {
  'data/weekly-market-review.json': JSON.stringify({checkedAt: '2026-12-19T01:30Z', sourceStatus:'fresh', promoted:[], deferred:[]}),
  'data/value-sync-staging/VALUE_AUDIT_SUMMARY.candidate.md': '- Date: 2026-12-18\n- Source refresh: fresh',
  'data/new-egg-coverage-audit.md': '- Date: 2026-12-18\nNo egg coverage gaps detected',
  'articles/current.html': '<a href="' + post.url + '">News</a>',
  'sitemap.xml': '<loc>https://thepatchgg.github.io/articles/current.html</loc>',
  'assets/js/adopt-featured-content.js': '{"href":"/articles/current.html"}'
};
for (const [name, id] of [['index','home'],['adopt-me','hub']]) {
  files[name + '.html'] = '<a id="' + id + '-hero-primary-cta" href="/articles/current.html"></a><a href="/articles/current.html" class="article-card"></a>';
}
const read = file => files[file];
const now = time('2026-12-20T14:00Z');
assert.deepEqual(audit(read, friday, now), []);
assert.equal(audit(read, friday, now, true).length, 1);
assert.equal(audit(f => read(f).replaceAll('fresh','cached'), friday, now).length, 2);
assert.equal(audit(read, '2026-12-25', time('2026-12-26T15:00Z')).length, 3);
const check = rows => routes(rows, friday, read, ['articles/current.html']).problems;
assert.deepEqual(check([post]), []);
const christmas = { ...post, published: '2026-12-24T16:00:00Z' };
const christmasFriday = cycle(time('2026-12-26T00:17Z'), null, christmas);
assert.equal(christmasFriday, '2026-12-25');
assert.deepEqual(routes([christmas], christmasFriday, read, ['articles/current.html']).problems, []);
assert.equal(routes([post], christmasFriday, read, ['articles/current.html']).problems.length, 1);
assert.equal(audit(read, christmasFriday, time('2026-12-26T00:17Z')).length, 3);
assert.equal(check([]).length, 1);
assert.equal(check([post, {...post, url:post.url + '-missed'}]).length, 1);
files['index.html'] = files['index.html'].replace('current','old');
assert.equal(check([post]).length, 1);
(async () => {
  const paths = ['index.html'];
  assert.deepEqual(await live(paths, read, async () => files['index.html']), []);
  assert.equal((await live(paths, read, async () => 'old page')).length, 1);
  assert.equal((await live(paths, read, async () => { throw Error('offline'); })).length, 1);
  console.log('Monitor tests passed for timing, stale data, missing coverage and deployment failures.');
})().catch(error => { console.error(error); process.exitCode = 1; });
