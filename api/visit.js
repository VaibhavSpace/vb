// Count one visit per tab session within a 24-hour window. Redis executes this
// update atomically so concurrent visits see a consistent count and country.
const recordVisit = `
  local previous = redis.call('GET', KEYS[3]) or ''
  if redis.call('SET', KEYS[1], previous, 'EX', 86400, 'NX') then
    local total = redis.call('INCR', KEYS[2])
    if ARGV[1] ~= '' then redis.call('SET', KEYS[3], ARGV[1]) end
    return {total, previous}
  end
  return {tonumber(redis.call('GET', KEYS[2]) or '0'), redis.call('GET', KEYS[1]) or ''}
`;

module.exports = async function visit(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  const session = req.body?.session;
  if (typeof session !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(session)) {
    return res.status(400).end();
  }
  const code = req.headers['x-vercel-ip-country'];
  const country = /^[A-Z]{2}$/.test(code) ? code : '';
  let city = '';
  try { city = decodeURIComponent(req.headers['x-vercel-ip-city'] || ''); } catch {}
  const stats = { country, city, count: null, lastCountry: null };
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(['EVAL', recordVisit, 3, 'vb:visit:' + session, 'vb:total', 'vb:country', country]),
        signal: AbortSignal.timeout(3000)
      });
      if (response.ok) {
        const { result } = await response.json();
        if (Array.isArray(result) && Number.isSafeInteger(result[0])) {
          [stats.count, stats.lastCountry] = result;
        }
      }
    } catch { /* Location can still be shown if the counter is unavailable. */ }
  }
  return res.status(200).json(stats);
};
