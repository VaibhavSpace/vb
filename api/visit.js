// Keep the count and previously observed country consistent across concurrent visits.
const recordVisit = `
  local previous = redis.call('GET', KEYS[3]) or ''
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
  // Use a matched URL and write-token pair. Never expose credentials to the browser.
  const config = ['UPSTASH_REDIS_REST', 'KV_REST_API'].map(prefix => ({
    url: process.env[prefix + '_URL'],
    token: process.env[prefix + '_TOKEN']
  })).find(pair => pair.url && pair.token);
  if (!config) {
    console.warn('visit: Redis REST URL and write token are missing. Check production environment variables.');
    return res.status(503).json({ ...stats, status: 'storage_unconfigured' });
  }
  try {
    const response = await fetch(config.url, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + config.token, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', recordVisit, 3, 'vb:visit:' + session, 'vb:total', 'vb:country', country]),
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const { result } = await response.json();
    const count = Array.isArray(result) ? Number(result[0]) : NaN;
    if (!Number.isSafeInteger(count) || count < 1 || typeof result[1] !== 'string') {
      throw new Error('Invalid Redis command result');
    }
    return res.status(200).json({ ...stats, status:'ok', count, lastCountry:result[1] || null });
  } catch (error) {
    console.warn('visit: Redis write failed:', error.message);
    return res.status(503).json({ ...stats, status: 'storage_unavailable' });
  }
};
