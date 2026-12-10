const placementSizes = new Map([['placement',118], ['placement-88',88]]);
const boards = new Set([...placementSizes.keys(), 'fill', 'symbols']);
const sites = new Set(['https://onlyfag.no', 'https://www.onlyfag.no']);
const ranking = 'score DESC, time_ms ASC, created_at ASC, id ASC';
const rowsQuery = 'SELECT id, nickname, score, answered, time_ms AS elapsed FROM periodic_scores WHERE board = ? ORDER BY ' + ranking + ' LIMIT 5';
const schema = `CREATE TABLE IF NOT EXISTS periodic_scores (
  id TEXT PRIMARY KEY,
  board TEXT NOT NULL,
  nickname TEXT NOT NULL,
  score REAL NOT NULL,
  answered INTEGER NOT NULL,
  time_ms INTEGER NOT NULL,
  created_at INTEGER NOT NULL
)`;
const seedQuery = `INSERT OR IGNORE INTO periodic_scores (id, board, nickname, score, answered, time_ms, created_at)
  VALUES ('owner-placement-jb', 'placement', 'JB', 81.8, 118, 347000, 0)`;
let ready;

function initialize(db) {
  ready ??= db.prepare(schema).run().then(() => db.prepare(seedQuery).run()).catch(error => {
    ready = undefined;
    throw error;
  });
  return ready;
}

function json(body, status, headers) {
  return Response.json(body, {status, headers: {...headers, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'}});
}

function normalizeResult(board, raw) {
  if (!raw || typeof raw.nickname !== 'string') return null;
  const nickname = raw.nickname.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ._'-]{0,23}$/u.test(nickname)) return null;
  const {id, score, answered, elapsed} = raw;
  if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) return null;
  const placementSize = placementSizes.get(board);
  if (!Number.isInteger(answered) || answered < 1 || answered > (placementSize ?? 118)) return null;
  if (!Number.isInteger(elapsed) || elapsed < 0 || elapsed > 604800000) return null;
  if (placementSize) {
    if (!Number.isFinite(score) || score < 0 || score > answered || Math.abs(score * 10 - Math.round(score * 10)) > 1e-8) return null;
  } else if (score !== answered || (board === 'symbols' && elapsed !== 0)) {
    return null;
  }
  return {id, nickname, score, answered, elapsed};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const board = url.pathname.split('/')[2];
    if (url.pathname !== '/scores/' + board || !boards.has(board)) return json({error:'not_found'}, 404);
    const origin = request.headers.get('Origin');
    const headers = {
      'Access-Control-Allow-Origin': sites.has(origin) ? origin : '*',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers':'Content-Type',
      'Vary':'Origin'
    };
    if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
    if (request.method !== 'GET' && request.method !== 'POST') return json({error:'method_not_allowed'}, 405, headers);
    if (request.method === 'POST' && !sites.has(origin)) return json({error:'origin_not_allowed'}, 403, headers);

    try {
      let result;
      if (request.method === 'POST') {
        const raw = await request.text();
        if (raw.length > 1024) return json({error:'invalid_result'}, 400, headers);
        try { result = normalizeResult(board, JSON.parse(raw)); } catch { result = null; }
        if (!result) return json({error:'invalid_result'}, 400, headers);
      }

      await initialize(env.DB);
      const list = env.DB.prepare(rowsQuery).bind(board);
      if (!result) return json({rows:(await list.all()).results}, 200, headers);

      const {id, nickname, score, answered, elapsed} = result;
      const [, , scores] = await env.DB.batch([
        env.DB.prepare(`INSERT OR IGNORE INTO periodic_scores
          (id, board, nickname, score, answered, time_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
          .bind(id, board, nickname, score, answered, elapsed, Date.now()),
        env.DB.prepare(`DELETE FROM periodic_scores WHERE board = ? AND id != 'owner-placement-jb' AND id NOT IN
          (SELECT id FROM periodic_scores WHERE board = ? ORDER BY ${ranking} LIMIT 5)`).bind(board, board),
        list
      ]);
      return json({rows:scores.results, placed:scores.results.some(row => row.id === id)}, 200, headers);
    } catch {
      return json({error:'unavailable'}, 503, headers);
    }
  }
};
