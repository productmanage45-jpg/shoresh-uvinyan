// Serves the app for the tests, plus a small in-memory stand-in for the
// Supabase table (see fake-supabase.js), so tests can play the role of a
// signed-in tutor and look at exactly what got saved.
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };

// For the accounts tests: run one supabase-js style query on a real Postgres,
// as the signed-in person, so the database's own rules apply.
let pool = null;
const ID = x => { if (!/^[a-z_]+$/.test(x)) throw new Error('bad name ' + x); return x; };
async function pgRun(q) {
  if (!pool) { const { Pool } = require('pg'); pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 }); }
  const c = await pool.connect();
  try {
    await c.query('begin');
    const anon = String(q.who || '').startsWith('anon:');
    await c.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify(!q.who ? {} : anon ? { sub: q.who.slice(5), is_anonymous: true }
        : { email: q.who, sub: '00000000-0000-0000-0000-000000000001' })]);
    await c.query('set local role ' + (q.who ? 'authenticated' : 'anon'));
    const v = [], P = x => { v.push(x !== null && typeof x === 'object' ? JSON.stringify(x) : x); return '$' + v.length; };
    const where = () => (q.filters || []).length ? ' where ' + q.filters.map(([k, x]) => ID(k) + ' = ' + P(x)).join(' and ') : '';
    const t = q.table && ID(q.table);
    let sql;
    if (q.op === 'rpc') {
      const args = Object.keys(q.args).map(k => ID(k) + ' => ' + P(q.args[k])).join(', ');
      // functions that return rows come back as a list, as supabase-js gives them
      sql = q.name === 'shoresh_class_names'
        ? 'select coalesce(json_agg(x), \'[]\') as r from ' + ID(q.name) + '(' + args + ') x'
        : 'select ' + ID(q.name) + '(' + args + ') as r';
    } else if (q.op === 'select') {
      sql = 'select ' + String(q.cols || '*').split(',').map(x => x.trim() === '*' ? '*' : ID(x.trim())).join(', ') +
        ' from ' + t + where() + (q.order ? ' order by ' + ID(q.order) : '');
    } else if (q.op === 'insert' || q.op === 'upsert') {
      const k = Object.keys(q.row).map(ID);
      sql = 'insert into ' + t + ' (' + k.join(', ') + ') values (' + k.map(x => P(q.row[x])).join(', ') + ')';
      if (q.op === 'upsert') sql += ' on conflict (path) do update set ' + k.map(x => x + ' = excluded.' + x).join(', ');
    } else if (q.op === 'update') {
      sql = 'update ' + t + ' set ' + Object.keys(q.row).map(x => ID(x) + ' = ' + P(q.row[x])).join(', ') + where();
    } else if (q.op === 'delete') {
      sql = 'delete from ' + t + where();
    } else throw new Error('unknown op');
    const r = await c.query(sql, v);
    await c.query('commit');
    return q.op === 'rpc' ? (r.rows[0] || {}).r : (q.op === 'select' ? r.rows : null);
  } catch (e) { await c.query('rollback'); throw e; }
  finally { c.release(); }
}

function start() {
  let docs = {};
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/__pg') {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', async () => {
        let out;
        try { out = { data: await pgRun(JSON.parse(body)), error: null }; }
        catch (e) { out = { data: null, error: { message: e.message } }; }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(out));
      });
      return;
    }
    if (u.pathname.startsWith('/__db/')) {
      let body = '';
      req.on('data', c => body += c);
      req.on('end', () => {
        const q = body ? JSON.parse(body) : {};
        let out = {};
        switch (u.pathname) {
          case '/__db/reset': docs = {}; break;
          case '/__db/all': out = docs; break;
          case '/__db/get': out = docs[q.path] || null; break;
          case '/__db/coll': out = Object.values(docs).filter(d => d.coll === q.coll); break;
          case '/__db/put': docs[q.path] = q; break;
          case '/__db/del': delete docs[q.path]; break;
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(out));
      });
      return;
    }
    const file = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(ok => server.listen(0, '127.0.0.1', () => {
    ok({ url: 'http://127.0.0.1:' + server.address().port + '/', close: () => { server.close(); if (pool) pool.end(); } });
  }));
}

module.exports = { start };
