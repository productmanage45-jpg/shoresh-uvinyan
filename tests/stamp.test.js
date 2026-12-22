// Every local file index.html loads carries ?v=<hash of that file>, so a
// browser never mixes a new page with old saved copies. If this fails, run
// python3 tools/stamp.py.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const R=path.join(__dirname,'..');
test('index.html file stamps match the files',()=>{
  const s=fs.readFileSync(path.join(R,'index.html'),'utf8');
  const refs=[...s.matchAll(/\b(?:src|href)="((?!https?:|\/\/|#)[^"?]+\.(?:js|css|png|webp))(\?v=([0-9a-f]+))?"/g)];
  assert.ok(refs.length>30);
  const bad=refs.filter(m=>!m[3]||crypto.createHash('sha1').update(fs.readFileSync(path.join(R,m[1]))).digest('hex').slice(0,8)!==m[3]).map(m=>m[1]);
  assert.deepStrictEqual(bad,[],'run python3 tools/stamp.py');
});
