// Serves the app for the tests, plus a small in-memory stand-in for the
// Supabase table (see fake-supabase.js), so tests can play the role of a
// signed-in tutor and look at exactly what got saved.
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webp': 'image/webp' };

function start() {
  let docs = {};
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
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
    ok({ url: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close() });
  }));
}

module.exports = { start };
