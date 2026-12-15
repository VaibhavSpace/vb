const { createHash } = require('node:crypto');
const { setTimeout: delay } = require('node:timers/promises');
const firstVisit = 8489;
const counterPath = 'vaibhavspace/visits-v1.json';

function blobCredentials() {
  // Let the SDK prefer Vercel's rotating identity over a static token.
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return {};
  const stores = Object.keys(process.env).filter(key => key.endsWith('_BLOB_STORE_ID'));
  if (stores.length === 1) return { storeId: process.env[stores[0]] };
  // Vercel also allows a custom prefix when connecting a store.
  const keys = Object.keys(process.env).filter(key =>
    key.endsWith('_READ_WRITE_TOKEN') && process.env[key]?.startsWith('vercel_blob_rw_')
  );
  if (keys.length === 1) return { token: process.env[keys[0]] };
  return null;
}

async function readCounter(blob, credentials) {
  let meta;
  try {
    meta = await blob.head(counterPath, credentials);
  } catch (error) {
    if (error instanceof blob.BlobNotFoundError) return null;
    throw error;
  }
  if (!meta.etag) throw new Error('Missing counter version');
  const url = new URL(meta.url);
  if (url.hostname.includes('.private.')) {
    const result = await blob.get(counterPath, { ...credentials, access: 'private', useCache: false });
    if (!result?.stream || !result.blob.etag) throw new Error('Missing private counter');
    return { access: 'private', etag: result.blob.etag, state: await new Response(result.stream).json() };
  }
  // Public Blob reads use the CDN. Read the specific revision and verify it before updating.
  url.searchParams.set('v', meta.etag);
  const response = await fetch(url, { cache: 'no-store', signal: credentials.abortSignal });
  if (!response.ok) throw new Error('Public counter read failed');
  const etag = response.headers.get('etag')?.replace(/^W\//, '');
  if (etag !== meta.etag && etag !== '"' + meta.etag + '"') throw new blob.BlobPreconditionFailedError();
  return { access: 'public', etag: meta.etag, state: await response.json() };
}

async function recordBlobVisit(credentials, session, country) {
  const blob = require('@vercel/blob');
  const key = createHash('sha256').update(session).digest('hex').slice(0, 32);
  const options = { ...credentials, abortSignal: AbortSignal.timeout(8000) };
  for (let attempt = 0; attempt < 6; attempt++) {
    if (attempt) await delay(30 * 2 ** attempt * (.5 + Math.random()));
    let current;
    try {
      current = await readCounter(blob, options);
    } catch (error) {
      if (error instanceof blob.BlobPreconditionFailedError && attempt < 5) continue;
      throw error;
    }
    const state = current ? current.state : { count: 0, country: '', sessions: {} };
    if (!Number.isSafeInteger(state.count) || state.count < 0 || !state.sessions) {
      throw new Error('Invalid visitor counter');
    }
    const now = Date.now();
    const saved = state.sessions[key];
    const repeat = saved && saved[0] > now;
    if (repeat && state.count >= firstVisit) return { count: state.count, lastCountry: saved[1] };

    // Only keep one day of opaque retry keys. Never store IP addresses, cities or raw session IDs.
    for (const [id, record] of Object.entries(state.sessions)) {
      if (record[0] <= now) delete state.sessions[id];
    }
    const lastCountry = (repeat && saved[1]) || state.country || country || null;
    if (!repeat) {
      state.sessions[key] = [now + 86400000, lastCountry];
      state.count++;
      if (country) state.country = country;
    }
    state.count = Math.max(firstVisit, state.count);
    const body = JSON.stringify(state);
    const write = { ...options, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 };
    try {
      if (current) {
        await blob.put(counterPath, body, {
          ...write, access: current.access, allowOverwrite: true, ifMatch: current.etag
        });
      } else {
        // A new store has no metadata to infer its access mode. Both attempts are create-only.
        try {
          await blob.put(counterPath, body, { ...write, access: 'private', allowOverwrite: false });
        } catch {
          await blob.put(counterPath, body, { ...write, access: 'public', allowOverwrite: false });
        }
      }
      return { count: state.count, lastCountry };
    } catch (error) {
      // If another visitor created the file or won the conditional write, reread before retrying.
      if (current && !(error instanceof blob.BlobPreconditionFailedError)) throw error;
      if (attempt === 5) throw error;
    }
  }
}

// Keep the count and previously observed country consistent across concurrent visits.
const recordVisit = `
  local previous = redis.call('GET', KEYS[3]) or ''
  local floor = tonumber(ARGV[2])
  local existing = tonumber(redis.call('GET', KEYS[2]) or '0')
  if existing < floor then
    redis.call('SET', KEYS[2], redis.call('EXISTS', KEYS[1]) == 1 and floor or floor - 1)
  end
  if redis.call('SET', KEYS[1], previous, 'EX', 86400, 'NX') then
    local total = redis.call('INCR', KEYS[2])
    if ARGV[1] ~= '' then redis.call('SET', KEYS[3], ARGV[1]) end
    return {total, previous}
  end
  return {tonumber(redis.call('GET', KEYS[2]) or '0'), redis.call('GET', KEYS[1]) or ''}
`;

function plainLocation(raw) {
  let value = String(raw || '');
  try { value = decodeURIComponent(value); } catch {}
  return value.normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').trim();
}

module.exports = async function visit(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return res.status(400).end(); }
  }
  const session = body?.session;
  if (typeof session !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(session)) {
    return res.status(400).end();
  }
  const code = req.headers['x-vercel-ip-country'];
  const country = /^[A-Z]{2}$/.test(code) ? code : '';
  const stats = { country, city: plainLocation(req.headers['x-vercel-ip-city']), count: null, lastCountry: null };
  const credentials = blobCredentials();
  if (credentials) {
    try {
      const result = await recordBlobVisit(credentials, session, country);
      return res.status(200).json({ ...stats, status: 'ok', ...result });
    } catch (error) {
      console.warn('visit: Blob update failed', error.name);
      return res.status(503).json({ ...stats, status: 'storage_unavailable' });
    }
  }
  // Use a matched URL and write-token pair. Never expose credentials to the browser.
  const config = ['UPSTASH_REDIS_REST', 'KV_REST_API'].map(prefix => ({
    url: process.env[prefix + '_URL'],
    token: process.env[prefix + '_TOKEN']
  })).find(pair => pair.url && pair.token);
  if (!config) {
    console.warn('visit: Missing Blob connection or Redis credentials. Check production environment variables.');
    return res.status(503).json({ ...stats, status: 'storage_unconfigured' });
  }
  try {
    const response = await fetch(config.url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + config.token, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', recordVisit, 3, 'vb:visit:' + session, 'vb:total', 'vb:country', country, firstVisit]),
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const { result } = await response.json();
    const count = Array.isArray(result) ? Number(result[0]) : NaN;
    if (!Number.isSafeInteger(count) || count < 1 || typeof result[1] !== 'string') {
      throw new Error('Invalid Redis command result');
    }
    return res.status(200).json({ ...stats, status:'ok', count, lastCountry:result[1] || country || null });
  } catch (error) {
    console.warn('visit: Redis write failed:', error.message);
    return res.status(503).json({ ...stats, status: 'storage_unavailable' });
  }
};
