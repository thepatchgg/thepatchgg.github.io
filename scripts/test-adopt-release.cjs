const assert = require('node:assert/strict');
const { inspect } = require('./check-adopt-release.cjs');

async function test() {
  const notes = '<h1>Current Notes!</h1><span>Published: </span><time dateTime="2026-12-18T16:00:00Z">';
  const list = '<a href="/news/current-notes">Read</a>';
  const raw = JSON.stringify(JSON.stringify({
    campaignEndDate: '2026-12-21T12:00:00Z', releaseDate: '2026-12-18T16:00:00Z',
    releaseMessage: 'Current is out now!', slug: {current:'current'}
  }));
  const run = (feed, countdown) => inspect(url => {
    if (url.endsWith('/news')) return feed;
    if (url.endsWith('/countdown')) return countdown;
    if (url.endsWith('/news/current-notes')) return notes;
    throw Error('Missing page');
  });
  const blank = await run(list, '');
  assert.equal(blank.timing, null);
  assert.equal(blank.articles[0].title, 'Current Notes!');
  const stale = await run('<a href="/news/older-notes">Old</a>', raw);
  assert.equal(stale.timing.utc, '2026-12-18T16:00:00Z');
  assert.equal(stale.articles[0].published, stale.timing.utc);
  assert.equal(stale.articles.length, 1);
  assert.equal((await run(list, raw)).articles.length, 1);
  assert.equal((await run('', '')).articles.length, 0);
  console.log('Official release lookup tests passed.');
}
test().catch(error => { console.error(error); process.exitCode = 1; });
