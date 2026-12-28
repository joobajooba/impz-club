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

process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only'; // read when the files load; no request leaves this test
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
await check('the game\'s accounts: no full wallet address leaves the server, and only its owner sees an account', async () => {
  const { privateKeyToAccount } = await import('viem/accounts');
  const player = privateKeyToAccount(`0x${'11'.repeat(32)}`); // a made-up key for this test
  const wallet = player.address.toLowerCase();
  const short = `0x${wallet.slice(2, 6)}…${wallet.slice(-5)}`;
  const other = `0x${'ab'.repeat(20)}`;
  const row = { wallet, username: 'Tester', pfp_id: '7', total_impz: 3, imp_coins: '50', imp_coin_claimed: true };
  const realFetch = globalThis.fetch;
  let writes = 0;
  // Stands in for the database: one account, Tester, in the wallet above.
  globalThis.fetch = async (address, { method = 'GET' } = {}) => {
    const { pathname, searchParams: q } = new URL(address);
    if (method !== 'GET') writes++;
    const table = pathname.split('/').pop();
    let rows = [];
    if (table === 'profiles') rows = q.get('wallet') === `neq.${wallet}` ? [] : [row];
    if (table === 'imp_coin_balances') rows = [{ portable_imp_coin: 50 }];
    if (table === 'profile_private') rows = [{ email: 'tester@example.com' }];
    return new Response(JSON.stringify(rows), { status: 200 });
  };
  const send = (body, headers = {}) => call(profile, {
    method: 'POST', url: '/api/profile', headers,
    on(event, fn) { if (event === 'data') fn(Buffer.from(JSON.stringify(body))); if (event === 'end') fn(); },
  });
  const get = (query, headers = {}) => call(profile, { url: `/api/profile?${query}`, headers });
  const hidden = answer => assert.doesNotMatch(JSON.stringify(answer.data), /0x[0-9a-f]{40}/i);
  try {
    // Anyone: the lists show short addresses, and nothing can be looked up or changed by address.
    for (const query of ['club=1', 'board=1']) {
      const answer = await get(query);
      hidden(answer);
      assert.equal(answer.data[0].address, short, query);
    }
    for (const query of [`wallet=${wallet}`, `me=1&wallet=${wallet}`, `coins=1&wallet=${wallet}`]) {
      const answer = await get(query);
      assert.equal(answer.status, 401, query);
      assert.doesNotMatch(JSON.stringify(answer.data), /Tester/);
    }
    assert.equal((await get(`username_free=Tester&wallet=${wallet}`)).data.free, false, 'a name must not give away its wallet');
    for (const body of [{ wallet }, { wallet, total_impz: 9 }, { wallet, username: 'Tester' }, { wallet, action: 'claim-imp-coins' }]) {
      assert.equal((await send(body)).status, 401, JSON.stringify(body));
    }
    assert.equal(writes, 0, 'nothing is written without a sign-in');

    // The owner: signs in, then sees and saves the account, still without the full address.
    const { message } = (await get(`challenge=1&wallet=${wallet}`)).data;
    const { session } = (await send({ wallet, action: 'sign-in', message, signature: await player.signMessage({ message }) })).data;
    const mine = { 'x-impz-session': session };
    for (const answer of [await get(`wallet=${wallet}`, mine), await get(`coins=1&wallet=${wallet}`, mine),
      await get(`me=1&wallet=${wallet}`, mine), await send({ wallet, username: 'Tester' }, mine),
      await send({ wallet, action: 'claim-imp-coins' }, mine)]) {
      assert.equal(answer.status, 200, JSON.stringify(answer.data));
      hidden(answer);
    }
    assert.equal((await get(`me=1&wallet=${wallet}`, mine)).data.profile.username, 'Tester');
    assert.equal((await get(`username_free=Tester&wallet=${wallet}`, mine)).data.free, true, 'your own name stays yours');
    // A sign-in only opens its own wallet.
    assert.equal((await get(`wallet=${other}`, mine)).status, 401);
    assert.equal((await send({ wallet: other, bio: 'x' }, mine)).status, 401);
  } finally {
    globalThis.fetch = realFetch;
  }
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
