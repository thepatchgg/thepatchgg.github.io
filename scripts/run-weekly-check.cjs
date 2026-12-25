// First command for local Friday and Saturday jobs. This is a read-only check
// of the worktree. No fetched page is executed, and no change is published.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { monitor } = require('./monitor-weekly-release.cjs');
const repository = 'thepatchgg/thepatchgg.github.io';
const read = name => JSON.parse(fs.readFileSync('data/' + name + '.json', 'utf8').replace(/^\uFEFF/, ''));
const git = (...args) => execFileSync('git', args, {encoding:'utf8',timeout:30000}).trim();

function releaseHead() {
  const root = fs.realpathSync(path.resolve(__dirname, '..'));
  process.chdir(root);
  if (path.basename(root) !== '_weekly_release' || !fs.statSync('.git').isDirectory() ||
      git('remote','get-url','origin') !== 'https://github.com/' + repository + '.git' ||
      git('branch','--show-current') !== 'main' || git('status','--porcelain')) {
    throw Error('STOP. Expected clean main in the independent _weekly_release clone.');
  }
  git('fetch','origin','main');
  const sha = git('rev-parse','HEAD');
  if (sha !== git('rev-parse','origin/main')) throw Error('STOP. Local main differs from origin/main.');
  return sha;
}

async function request(url) {
  const response = await fetch(url, {signal:AbortSignal.timeout(18000),headers:{'Cache-Control':'no-cache'}});
  if (!response.ok) throw Error(url + ' HTTP ' + response.status);
  return response;
}

async function deployment(sha) {
  const response = await request('https://api.github.com/repos/' + repository + '/actions/runs?head_sha=' + sha + '&per_page=30');
  const {workflow_runs} = await response.json();
  for (const name of ['Site QA','pages build and deployment']) {
    const run = workflow_runs.find(r => r.head_sha === sha && r.name === name);
    if (run?.conclusion !== 'success') throw Error(name + ' unconfirmed for ' + sha);
    console.log(name, run.html_url, run.conclusion);
  }
}

function missingEntries(html, catalog, eggs) {
  const records = Array.from(html.replace(/\\"/g,'"').matchAll(/\{[^{}]*"category":"pets"[^{}]*\}/g), m => {
    try { return JSON.parse(m[0]); } catch { return null; }
  }).filter(p => p?.name);
  if (records.length < catalog.length * 0.8 || records.filter(p => p.is_egg === 'Yes').length < eggs.length * 0.8)
    throw Error('Official catalog incomplete. Check directory and recent release notes manually.');
  const key = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-pet$/,'').replace(/-$/,'');
  const keys = rows => new Set(rows.map(p => key(p.name)));
  const petNames = keys(catalog), eggNames = keys(eggs);
  return records.filter(p => !(p.is_egg === 'Yes' ? eggNames : petNames).has(key(p.name))).map(p => p.name);
}

async function directory() {
  const response = await request('https://www.playadopt.me/discover/pets');
  const catalog = read('adopt-me-pet-catalog').entries;
  const eggs = read('adopt-me-eggs').eggs;
  const missing = missingEntries(await response.text(), catalog, eggs);
  console.log('Latest market review', read('weekly-market-review').checkedAt);
  console.log('Awaiting market evidence', catalog.filter(p => p.marketStatus === 'official-pending').map(p => p.name));
  if (missing.length) throw Error('Review missing directory entries: ' + missing.join(', '));
  console.log('Directory checked against', catalog.length, 'entries and', eggs.length, 'eggs');
}

async function run() {
  const sha = releaseHead();
  console.log('Release main', sha);
  const checks = [
    ['News, weekly evidence and live deployment', () => monitor({publisher:true})],
    ['Official directory', directory],
    ['GitHub checks', () => deployment(sha)],
    ...['test-adopt-release','test-weekly-release','test-egg-data','test-calculator-catalog'].map(name =>
      [name, () => execFileSync(process.execPath,['scripts/' + name + '.cjs'],{stdio:'inherit',timeout:45000})])
  ];
  const results = await Promise.allSettled(checks.map(async ([, check]) => check()));
  const failures = results.flatMap((r,i) => r.status === 'rejected' ? [checks[i][0] + ': ' + r.reason.message] : []);
  if (failures.length) {
    console.error(failures.join('\n'));
    console.error('WORK REQUIRED. Continue the publisher workflow for each gap, then verify again.');
    process.exitCode = 1;
  } else {
    console.log('VERIFIED', sha, 'Check any outstanding price follow-ups before recording completion.');
  }
}

if (require.main === module) run().catch(error => {console.error(error.message); process.exitCode = 2;});
module.exports = { missingEntries, directory, deployment };
