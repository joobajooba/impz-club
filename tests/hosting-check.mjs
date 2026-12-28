// Checks the parts of the live site that aren't pages: the NFT details, the 3D avatars, the game's
// server files and the hosting rules in vercel.json. Needs no network and no secret keys.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { BUILD_CSP, PREVIEW_HEADERS } from '../vite.config.js';
import { PAGES } from '../src/siteMap.js';

let failures = 0;
const check = async (name, fn) => {
  try { await fn(); console.log(`  ok   ${name}`); }
  catch (e) { failures++; console.log(`  FAIL ${name}\n       ${e.message.split('\n')[0]}`); }
};
const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const vercel = JSON.parse(read('vercel.json'));
const matches = (rule, path) => new RegExp(`^${rule.source}$`).test(path);
const call = async (handler, req) => {
  const res = { headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(body) { this.body = body; } };
  await handler({ method: 'GET', headers: {}, query: {}, ...req }, res);
  return { status: res.statusCode, headers: res.headers, data: JSON.parse(res.body) };
};

const { default: metadata } = await import('../api/metadata/[id].js');
const { default: profile } = await import('../api/profile.js');
const { default: imps } = await import('../api/imps.js');

await check('every Impling has its name, picture and seven traits', async () => {
  for (let id = 1; id <= 2222; id++) {
    const { status, data } = await call(metadata, { query: { id: String(id) } });
    assert.equal(status, 200);
    assert.equal(data.name, `IMPLINGZ #${id}`);
    assert.match(data.image, new RegExp(`^ipfs://\\w+/${id}$`));
    assert.equal(data.attributes.length, 7);
    assert.ok(data.attributes.every(a => a.value), `#${id} has an empty trait`);
  }
});
await check('made-up Implingz are refused, and any site may read the details', async () => {
  for (const id of ['0', '2223', 'x', '1.5']) assert.equal((await call(metadata, { query: { id } })).status, 404);
  assert.equal((await call(metadata, { query: { id: '1' } })).headers['access-control-allow-origin'], '*');
});
await check('the 3D avatars are published at /avatars/', () => {
  for (const file of ['0.glb', '0.mml', '1.glb', '1.mml']) assert.ok(existsSync(new URL(`static/avatars/${file}`, root)), file);
});
await check("the game's server files load and refuse a missing wallet", async () => {
  assert.equal((await call(profile, { url: '/api/profile' })).status, 400);
  assert.equal((await call(imps, { url: '/api/imps' })).status, 400);
});
await check("the game's server files never read the website's database settings", () => {
  const files = readdirSync(new URL('api/', root), { recursive: true }).filter(f => f.endsWith('.js'));
  assert.ok(files.length >= 4);
  for (const file of files) assert.doesNotMatch(read(`api/${file}`), /env\.VITE_/, file);
});
await check('vercel.json sends the same security headers as the local preview', () => {
  const page = vercel.headers.find(h => h.headers.some(x => x.key === 'Content-Security-Policy'));
  const sent = Object.fromEntries(page.headers.map(h => [h.key, h.value]));
  assert.equal(sent['Content-Security-Policy'], BUILD_CSP);
  for (const [name, value] of Object.entries(PREVIEW_HEADERS)) if (name !== 'Cache-Control') assert.equal(sent[name], value, name);
  assert.ok(matches(page, '/') && matches(page, '/community/members'));
  assert.ok(!matches(page, '/api/metadata/1') && !matches(page, '/avatars/0.glb'));
});
await check('pages open directly; missing api, avatar and picture addresses do not turn into the home page', () => {
  const fallback = vercel.rewrites.at(-1);
  for (const { path } of PAGES) assert.ok(matches(fallback, path), path);
  for (const path of ['/api/nope', '/avatars/9.glb', '/assets/old.js', '/imps/9999.png']) assert.ok(!matches(fallback, path), path);
});
await check('old addresses lead to pages that exist, and hide no new page', () => {
  const pages = new Set(['/', ...PAGES.map(p => p.path)]);
  for (const r of vercel.redirects) {
    assert.ok(pages.has(r.destination), r.destination);
    assert.ok(!pages.has(r.source), r.source);
    assert.equal(r.permanent, false);
  }
});

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
