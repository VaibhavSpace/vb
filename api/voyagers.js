// Daily geometric positions in heliocentric J2000 ecliptic coordinates, in AU.
const endpoint = 'https://ssd.jpl.nasa.gov/api/horizons.api';

async function position(command, date, signal) {
  const next = new Date(Date.parse(date + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  const query = new URLSearchParams({
    format: 'json', COMMAND: "'" + command + "'", CENTER: "'500@10'", OBJ_DATA: 'NO',
    MAKE_EPHEM: 'YES', EPHEM_TYPE: 'VECTORS', REF_PLANE: 'ECLIPTIC', REF_SYSTEM: 'ICRF',
    VEC_CORR: 'NONE', OUT_UNITS: 'AU-D', CSV_FORMAT: 'YES', VEC_TABLE: '1',
    START_TIME: "'" + date + "'", STOP_TIME: "'" + next + "'", STEP_SIZE: "'1 d'"
  });
  const response = await fetch(endpoint + '?' + query, {signal});
  if (!response.ok) throw new Error('Horizons unavailable');
  const {result, error} = await response.json();
  const row = !error && result?.match(/\$\$SOE\s*\n\s*([^\r\n]+)/)?.[1].split(',');
  const fields = Array.isArray(row) ? row.slice(2,5) : [];
  const coords = fields.map(value => value.trim() ? Number(value) : NaN);
  if (coords.length !== 3 || !coords.every(Number.isFinite) || Math.hypot(...coords)<100) {
    throw new Error('Missing spacecraft vector');
  }
  return coords;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow','GET');
    return res.status(405).end();
  }
  const date = new Date().toISOString().slice(0,10);
  const timer = new AbortController();
  const timeout = setTimeout(() => timer.abort(), 8000);
  try {
    // JPL asks API clients to issue requests serially.
    const first = await position(-31, date, timer.signal);
    const second = await position(-32, date, timer.signal);
    res.setHeader('Cache-Control','public, max-age=900, s-maxage=21600, stale-while-revalidate=86400');
    return res.status(200).json({date, vectors:[first,second]});
  } catch {
    res.setHeader('Cache-Control','public, max-age=0, s-maxage=120');
    return res.status(503).json({error:'Ephemeris temporarily unavailable'});
  } finally { clearTimeout(timeout); }
};
