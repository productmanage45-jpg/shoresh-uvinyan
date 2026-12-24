// The database rules: who may see and change which boy. These run against a
// real Postgres (on GitHub, a free one started for the check; on your own
// computer, set DATABASE_URL), with the two Supabase scripts loaded exactly
// as they would be in Supabase, plus tests/db/supabase-stub.sql in place of
// Supabase's own sign-in.
//
// The people in these tests:
//   admin@x  - an admin
//   t1@x     - teacher of class C1 (boys s1, s2)
//   t2@x     - teacher of class C2 (boy s3)
//   tu@x     - tutor of s3 only
//   nobody@x - signed in, but not on the staff
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { Client } = require('pg');

const URL = process.env.DATABASE_URL;
const ROOT = path.resolve(__dirname, '..');
const sql = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let db, C1, C2, CODE2;

const skip = !URL && 'set DATABASE_URL to run the database tests';

/* run fn as one signed-in visitor, then undo everything it did unless keep */
async function as(who, fn, keep) {
  const claims = who === null || who === 'anon' ? {} : who.includes('@') ? { email: who, sub: '00000000-0000-0000-0000-' + '0'.repeat(12) } : { sub: who };
  await db.query('begin');
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.query('set local role ' + (who === 'anon' ? 'anon' : 'authenticated'));
    const out = await fn({ q: async (t, v) => (await db.query(t, v)).rows,
      fails: async (t, v) => { await db.query('savepoint s'); try { await db.query(t, v); } catch (e) { await db.query('rollback to savepoint s'); return e.message; } await db.query('release savepoint s'); return null; } });
    await db.query(keep ? 'commit' : 'rollback');
    return out;
  } catch (e) { await db.query('rollback'); throw e; }
}
const ids = rows => rows.map(r => r.id || r.path).sort();
const saved = (q, p) => q('select path from shoresh_docs where coll in ($1,$2) order by path', ['progress', 'levels']).then(ids);

before(async () => {
  if (skip) return;
  db = new Client({ connectionString: URL });
  await db.connect();
  await db.query('drop schema if exists public cascade; create schema public; grant usage on schema public to public');
  await db.query(sql('tests/db/supabase-stub.sql'));
  await db.query(sql('supabase-schema.sql'));
  // what a live site has before the accounts script: two tutors, three boys
  // (one of them removed), and the one shared level sheet
  await db.query(`insert into shoresh_tutors (email, name) values ('Admin@x', 'Admin'), ('t1@x', 'T1');
    insert into shoresh_docs (path, coll, data) values
      ('progress/s1', 'progress', '{"name":"Moshe"}'), ('progress/s2', 'progress', '{"name":"Yossi"}'),
      ('progress/s3', 'progress', '{"name":"Levi"}'), ('progress/old', 'progress', '{"name":"Gone"}'),
      ('gone/list', 'gone', '{"ids":{"old":"2026-01-01"}}'),
      ('class/levels', 'class', '{"s1":{"vs":3},"s3":{"vs":5}}'), ('class/settings', 'class', '{"tpin":"1"}')`);
  await db.query(sql('supabase-accounts.sql'));
  await db.query(sql('supabase-accounts.sql'));   // running it twice must be harmless
});
after(async () => { if (db) await db.end(); });

test('what was there before is brought over', { skip }, async () => {
  const staff = (await db.query('select email, is_admin from shoresh_staff order by email')).rows;
  assert.deepEqual(staff, [{ email: 'admin@x', is_admin: true }, { email: 't1@x', is_admin: true }]);
  const cls = (await db.query('select id, name from shoresh_classes')).rows;
  assert.equal(cls.length, 1, 'one class, even after running the script twice');
  assert.equal(cls[0].name, 'Class 1');
  const st = (await db.query('select id, name, class_id from shoresh_students order by id')).rows;
  assert.deepEqual(st.map(s => s.id), ['s1', 's2', 's3'], 'the removed boy is not brought back');
  assert.ok(st.every(s => s.class_id === cls[0].id));
  const lv = (await db.query("select path, data from shoresh_docs where coll = 'levels' order by path")).rows;
  assert.deepEqual(lv, [{ path: 'levels/s1', data: { vs: 3 } }, { path: 'levels/s3', data: { vs: 5 } }]);
});

test('set up: two classes, two teachers and a tutor (made by an admin)', { skip }, async () => {
  await as('admin@x', async ({ q }) => {
    await q("update shoresh_staff set is_admin = false where email = 't1@x'");
    await q("insert into shoresh_staff (email, name) values ('t2@x', 'T2'), ('tu@x', 'Tutor')");
    C1 = (await q('select id from shoresh_classes'))[0].id;
    const c2 = (await q("insert into shoresh_classes (name) values ('Class 2') returning id, code"))[0];
    C2 = c2.id; CODE2 = c2.code;
    assert.match(CODE2, /^[A-HJ-NP-Z2-9]{6}$/);
    await q('insert into shoresh_class_teachers values ($1, $2), ($3, $4)', [C1, 't1@x', C2, 't2@x']);
    await q('update shoresh_students set class_id = $1 where id = $2', [C2, 's3']);
    await q("insert into shoresh_student_tutors values ('s3', 'tu@x')");
  }, true);
});

test('each person sees only his own boys', { skip }, async () => {
  const see = who => as(who, async ({ q }) => ({
    students: ids(await q('select id from shoresh_students')),
    docs: await saved(q),
    classes: (await q('select name from shoresh_classes order by name')).map(r => r.name) }));
  assert.deepEqual(await see('admin@x'), { students: ['s1', 's2', 's3'],
    docs: ['levels/s1', 'levels/s3', 'progress/s1', 'progress/s2', 'progress/s3'], classes: ['Class 1', 'Class 2'] });
  assert.deepEqual(await see('t1@x'), { students: ['s1', 's2'],
    docs: ['levels/s1', 'progress/s1', 'progress/s2'], classes: ['Class 1'] });
  assert.deepEqual(await see('t2@x'), { students: ['s3'], docs: ['levels/s3', 'progress/s3'], classes: ['Class 2'] });
  assert.deepEqual(await see('tu@x'), { students: ['s3'], docs: ['levels/s3', 'progress/s3'], classes: ['Class 2'] });
  assert.deepEqual(await see('nobody@x'), { students: [], docs: [], classes: [] });
  assert.deepEqual(await see('T1@X'), await see('t1@x'), 'capital letters in an email make no difference');
  const other = await as('nobody@x', ({ q }) => q("select path from shoresh_docs"));
  assert.deepEqual(other, [], 'someone not on the staff sees no class settings either');
});

test("a teacher cannot save or change another class's boy", { skip }, async () => {
  await as('t1@x', async ({ q, fails }) => {
    assert.ok(await fails("update shoresh_docs set data = '{}' where path = 'progress/s3' returning 1")
      || (await q("update shoresh_docs set data = '{}' where path = 'progress/s3' returning 1")).length === 0);
    assert.ok(await fails("insert into shoresh_docs (path, coll, data) values ('levels/s3', 'levels', '{}') on conflict (path) do update set data = excluded.data"));
    assert.ok(await fails("insert into shoresh_docs (path, coll, data) values ('progress/s9', 'progress', '{}')"),
      'nor make up a boy who is on no list');
    assert.ok(await fails('update shoresh_students set class_id = $1 where id = $2', [C2, 's1']),
      'nor move his own boy into a class that is not his');
    assert.ok(await fails('insert into shoresh_students (id, name, class_id) values ($1, $2, $3)', ['n1', 'New', C2]));
    assert.equal(await fails('insert into shoresh_students (id, name, class_id) values ($1, $2, $3)', ['n1', 'New', C1]), null,
      'but he can add a boy to his own class');
    assert.equal(await fails("insert into shoresh_docs (path, coll, data) values ('progress/n1', 'progress', '{\"name\":\"New\"}')"), null);
    assert.equal(await fails("update shoresh_docs set data = '{\"name\":\"Moshe\",\"pts\":5}' where path = 'progress/s1'"), null,
      'and save his own boys');
  });
});

test('a tutor can work with his boy, but not add, move or remove boys', { skip }, async () => {
  await as('tu@x', async ({ q, fails }) => {
    assert.equal((await q("update shoresh_docs set data = '{\"name\":\"Levi\",\"pts\":1}' where path = 'progress/s3' returning path")).length, 1);
    assert.ok(await fails('insert into shoresh_students (id, name, class_id) values ($1, $2, $3)', ['n2', 'New', C2]));
    assert.equal((await q("delete from shoresh_students where id = 's3' returning id")).length, 0);
    assert.equal((await q("update shoresh_students set name = 'X' where id = 's3' returning id")).length, 0);
  });
});

test('only an admin manages staff, classes and tutors', { skip }, async () => {
  await as('t1@x', async ({ q, fails }) => {
    assert.ok(await fails("insert into shoresh_staff (email) values ('friend@x')"));
    assert.equal((await q("update shoresh_staff set is_admin = true where email = 't1@x' returning email")).length, 0,
      'a teacher cannot make himself an admin');
    assert.ok(await fails("insert into shoresh_student_tutors values ('s1', 't1@x')"));
    assert.ok(await fails('insert into shoresh_class_teachers values ($1, $2)', [C2, 't1@x']));
    assert.ok(await fails("insert into shoresh_classes (name) values ('Mine')"));
    assert.equal((await q("delete from shoresh_staff where email = 'admin@x' returning email")).length, 0);
  });
  await as('admin@x', async ({ fails }) => {
    assert.match(await fails("update shoresh_staff set is_admin = false where email = 'admin@x'") || '', /at least one admin/,
      'the last admin cannot be taken off');
  });
});

test('a PIN is read only by admins and the boy\'s own teachers and tutors', { skip }, async () => {
  await as('admin@x', async ({ q, fails }) => {
    await q("select shoresh_set_pin('s3', '1234')");
    assert.ok(await fails('select pin_hash from shoresh_students'));
    assert.ok(await fails("update shoresh_students set pin_hash = 'x' where id = 's3'"));
    assert.equal((await q("select has_pin from shoresh_students where id = 's3'"))[0].has_pin, true);
  }, true);
  await as('t1@x', async ({ fails }) => {
    assert.match(await fails("select shoresh_set_pin('s3', '0000')") || '', /Not your student/);
  });
  const shown = who => as(who, async ({ q }) =>
    ((await q("select pin_shown from shoresh_students where id = 's3'"))[0] || {}).pin_shown);
  assert.equal(await shown('admin@x'), '1234', 'an admin reads it');
  assert.equal(await shown('t2@x'), '1234', 'so does his teacher');
  assert.equal(await shown('tu@x'), '1234', 'and his tutor');
  assert.equal(await shown('t1@x'), undefined, 'not another class\'s teacher');
  assert.equal(await shown('nobody@x'), undefined, 'nor someone who is not on the staff');
  await as('t2@x', async ({ fails }) =>
    assert.ok(await fails("update shoresh_students set pin_shown = '9' where id = 's3'"), 'changed only through the PIN functions'));
  await as('anon', async ({ fails }) => assert.ok(await fails('select pin_shown from shoresh_students')));
});

test('a principal has every boy in his grades, and nobody else', { skip }, async () => {
  // C2 is in grade ב for this test; pr@x is principal of ב, and t1@x of nothing
  await db.query("update shoresh_classes set name = 'ב-א' where id = $1", [C2]);
  await as('admin@x', async ({ q }) => {
    await q("insert into shoresh_staff (email, name) values ('pr@x', 'Principal')");
    await q("insert into shoresh_principals values ('pr@x', 'ב')");
  }, true);
  await as('pr@x', async ({ q, fails }) => {
    assert.deepEqual((await q('select id, pin_shown from shoresh_students')), [{ id: 's3', pin_shown: '1234' }], 'his boy, with the PIN');
    assert.deepEqual(await saved(q), ['levels/s3', 'progress/s3'], 'and his work');
    assert.deepEqual((await q('select name from shoresh_classes')).map(r => r.name), ['ב-א']);
    assert.equal((await q("update shoresh_students set name = 'Levi K' where id = 's3' returning id")).length, 1);
    assert.equal(await fails("select shoresh_set_pin('s3', '5555')"), null);
    assert.equal(await fails('insert into shoresh_students (id, name, class_id) values ($1, $2, $3)', ['n5', 'New', C2]), null);
    // another grade
    assert.equal((await q("update shoresh_students set name = 'X' where id = 's1' returning id")).length, 0);
    assert.match(await fails("select shoresh_set_pin('s1', '5555')") || '', /Not your student/);
    assert.ok(await fails('update shoresh_students set class_id = $1 where id = $2', [C1, 's3']), 'nor move a boy out to it');
    assert.ok(await fails('insert into shoresh_students (id, name, class_id) values ($1, $2, $3)', ['n6', 'New', C1]));
    // and nothing that only an admin does
    assert.ok(await fails("insert into shoresh_principals values ('pr@x', 'א')"), 'nor give himself a grade');
    assert.ok(await fails("update shoresh_principals set grade = 'א'"));
    assert.ok(await fails("insert into shoresh_staff (email) values ('friend@x')"));
    assert.equal((await q("update shoresh_classes set name = 'א-א' returning id")).length, 0);
    assert.ok(await fails('insert into shoresh_class_teachers (class_id, email) values ($1, $2)', [C2, 'pr@x']));
  });
  await as('t2@x', async ({ fails }) => assert.ok(await fails("insert into shoresh_principals values ('t2@x', 'ב')"), 'a teacher cannot make himself one'));
  await as('nobody@x', async ({ q }) => assert.deepEqual(await q('select * from shoresh_principals'), []));
  await as('anon', async ({ fails }) => assert.ok(await fails('select * from shoresh_principals')));
  // the grade taken away, or the person taken off the staff: he sees nothing
  await as('admin@x', ({ q }) => q("delete from shoresh_staff where email = 'pr@x'"), true);
  assert.equal((await db.query('select count(*)::int n from shoresh_principals')).rows[0].n, 0);
  await as('pr@x', async ({ q }) => assert.deepEqual(await q('select id from shoresh_students'), []));
  await db.query("update shoresh_classes set name = 'Class 2' where id = $1", [C2]);
});

test('supabase-principals.sql, for a live site, leaves exactly what a new site gets', { skip }, async () => {
  const look = async () => JSON.stringify([
    (await db.query("select proname, pg_get_functiondef(p.oid) d, proacl::text from pg_proc p where pronamespace = 'public'::regnamespace order by 1, 2")).rows,
    (await db.query("select tablename, policyname, cmd, roles::text, qual, with_check from pg_policies where schemaname = 'public' order by 1, 2")).rows,
    (await db.query("select relname, relrowsecurity, relacl::text from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by 1")).rows]);
  const fresh = await look();
  // back to how the live site is now: no principals anywhere
  await db.query('drop table shoresh_principals');
  await db.query(`create or replace function shoresh_teaches(cid uuid) returns boolean language sql stable security definer set search_path = public as 'select false';
    create or replace function shoresh_can_see(sid text) returns boolean language sql stable security definer set search_path = public as 'select false';
    create or replace function shoresh_can_manage(sid text) returns boolean language sql stable security definer set search_path = public as 'select false';
    drop function shoresh_heads(uuid)`);
  await db.query(sql('supabase-principals.sql'));
  await db.query(sql('supabase-principals.sql'));   // twice is harmless
  assert.equal(await look(), fresh);
});

// a boy's own device is not signed in to Supabase at all: it only holds the
// key his PIN got it
const boy = (fn, keep) => as('anon', fn, keep);
const login = (pin, code) => boy(async ({ q }) =>
  (await q('select shoresh_student_login($1, $2, $3) r', [code || CODE2, 's3', pin]))[0].r, true);
const call = (fn, ...a) => boy(async ({ q }) =>
  (await q('select ' + fn + '(' + a.map((_, i) => '$' + (i + 1)).join(', ') + ') r', a))[0].r, true);

test('the sign-in screen gets the whole school without a code, and a boy signs in without one', { skip }, async () => {
  // only a class whose name starts with a grade is on the list (Class 2 -> ב-א for this test)
  await db.query("update shoresh_classes set name = 'ב-א' where id = $1", [C2]);
  const school = await boy(async ({ q }) => (await q('select shoresh_school() r'))[0].r);
  await db.query("update shoresh_classes set name = 'Class 2' where id = $1", [C2]);
  assert.ok(!school.some(c => c.name === 'Class 1'), 'a class with no grade (the testers\') is never sent');
  const beis = school.find(c => c.boys.some(b => b.id === 's3'));
  assert.ok(beis, 'his class is on the list');
  assert.deepEqual(Object.keys(beis).sort(), ['boys', 'id', 'name', 'teachers'], 'no class code is given out');
  assert.ok(school.every(c => c.teachers.every(t => !t.includes('@'))), 'teachers by name only - never an email');
  assert.deepEqual(Object.keys(beis.boys[0]).sort(), ['id', 'name'], 'only names - nothing about PINs');
  assert.ok(school.every(c => c.boys.length), 'empty classes are left off');
  const r = await boy(async ({ q }) =>
    (await q('select shoresh_student_login(null, $1, $2) r', ['s3', '1234']))[0].r, true);
  assert.equal(r.ok, true, 'his name and PIN are enough');
  assert.deepEqual(await boy(async ({ q }) =>
    (await q('select shoresh_student_login(null, $1, $2) r', ['s3', '9999']))[0].r, true),
    { ok: false, why: 'wrong', left: 4 }, 'and the wrong PIN still counts toward the lock');
  await boy(async ({ q }) => q('select shoresh_student_login(null, $1, $2) r', ['s3', '1234']), true);
});

test('a PIN made before PINs were shown is filled in when he signs in, and follows every change', { skip }, async () => {
  const shown = async () => (await db.query("select pin_shown p from shoresh_students where id = 's3'")).rows[0].p;
  await db.query("update shoresh_students set pin_shown = null where id = 's3'");
  await login('9999');
  assert.equal(await shown(), null, 'a wrong try is never shown');
  const k = (await login('1234')).key;
  assert.equal(await shown(), '1234');
  assert.equal((await call('shoresh_stu_set_pin', k, '1234', '5678')).ok, true);
  assert.equal(await shown(), '5678', 'his own change shows too');
  await as('tu@x', ({ q }) => q("select shoresh_set_pin('s3', null)"), true);
  assert.equal(await shown(), null, 'and a cleared one is gone');
  await as('tu@x', ({ q }) => q("select shoresh_set_pin('s3', '1234')"), true);
});

test('a boy signs in with his class code and PIN, and then sees only himself', { skip }, async () => {
  const names = await boy(({ q }) => q('select * from shoresh_class_names($1)', [CODE2.toLowerCase()]));
  assert.deepEqual(names, [{ id: 's3', name: 'Levi' }]);
  assert.deepEqual(await login('9999'), { ok: false, why: 'wrong', left: 4 });
  assert.deepEqual(await login('1234', 'WRONG1'), { ok: false, why: 'nostudent' },
    'nor does the right PIN with the wrong class code');
  const r = await login('1234');
  assert.equal(r.ok, true); assert.equal(r.student, 's3'); assert.ok(r.key.length >= 32);
  const k = r.key;
  assert.deepEqual(await call('shoresh_stu_whoami', k), { student: 's3', name: 'Levi' });
  assert.deepEqual(await call('shoresh_stu_get', k, 'progress/s3'), { name: 'Levi' });
  assert.ok(await call('shoresh_stu_get', k, 'levels/s3'));
  assert.deepEqual((await call('shoresh_stu_list', k, 'progress')).map(d => d.path), ['progress/s3']);
  assert.equal(await call('shoresh_stu_get', k, 'progress/s2'), null, 'not another boy');
  assert.equal(await call('shoresh_stu_get', k, 'class/settings'), null, 'not the class settings');
  await call('shoresh_stu_set', k, 'progress/s3', { name: 'Levi', pts: 2 });
  assert.equal((await db.query("select data->>'pts' p from shoresh_docs where path = 'progress/s3'")).rows[0].p, '2',
    'he can save his own work');
  await assert.rejects(call('shoresh_stu_set', k, 'progress/s2', { name: 'X' }), /not allowed/);
  await assert.rejects(call('shoresh_stu_set', k, 'class/settings', {}), /not allowed/);
  await assert.rejects(call('shoresh_stu_get', 'made-up-key-made-up-key-made-up-key', 'progress/s3'), /not signed in/);
  // the key alone opens no table directly
  await boy(async ({ fails }) => {
    assert.ok(await fails('select * from shoresh_student_keys'));
    assert.ok(await fails('select id from shoresh_students'));
  });
  assert.deepEqual(await boy(({ q }) => saved(q)), [], 'and without the functions he sees nothing');
  // a second device has its own key; signing out on one leaves the other
  const k2 = (await login('1234')).key;
  await call('shoresh_student_logout', k);
  assert.equal(await call('shoresh_stu_whoami', k), null, 'after signing out, his key opens nothing');
  await assert.rejects(call('shoresh_stu_get', k, 'progress/s3'), /not signed in/);
  assert.deepEqual(await call('shoresh_stu_whoami', k2), { student: 's3', name: 'Levi' });
  // only a fingerprint of the key is stored
  assert.equal((await db.query('select count(*)::int n from shoresh_student_keys where key_hash = $1', [k2])).rows[0].n, 0);
});

test('5 wrong PINs in a row lock him out for 15 minutes', { skip }, async () => {
  for (let left = 4; left >= 1; left--) assert.deepEqual(await login('0000'), { ok: false, why: 'wrong', left });
  assert.deepEqual(await login('0000'), { ok: false, why: 'locked', minutes: 15 }, 'the fifth wrong try locks it');
  assert.equal((await login('1234')).why, 'locked', 'while locked, even the right PIN waits');
  // after the 15 minutes, he may try again, with 5 fresh tries
  await db.query("update shoresh_students set pin_locked_until = now() - interval '1 second' where id = 's3'");
  assert.deepEqual(await login('0000'), { ok: false, why: 'wrong', left: 4 });
  assert.equal((await login('1234')).ok, true);
  assert.deepEqual(await login('0000'), { ok: false, why: 'wrong', left: 4 }, 'the right PIN starts the count again');
});

test('his teacher or tutor can unlock him, and nobody else', { skip }, async () => {
  for (let i = 0; i < 5; i++) await login('0000');
  assert.equal((await login('1234')).why, 'locked');
  await as('t2@x', async ({ q }) => {
    const r = (await q("select pin_locked_until from shoresh_students where id = 's3'"))[0];
    assert.ok(r.pin_locked_until > new Date(), 'his teacher sees that he is locked');
  });
  await as('t1@x', async ({ fails }) => assert.match(await fails("select shoresh_unlock_pin('s3')") || '', /Not your student/));
  await as('tu@x', ({ q }) => q("select shoresh_unlock_pin('s3')"), true);
  assert.equal((await login('1234')).ok, true, 'his tutor unlocked him');
  for (let i = 0; i < 5; i++) await login('0000');
  await as('t2@x', ({ q }) => q("select shoresh_set_pin('s3', '4321')"), true);
  assert.equal((await login('4321')).ok, true, 'a new PIN unlocks him too');
  assert.equal((await login('1234')).why, 'wrong', 'and the old one stops working');
});

test('renaming a boy keeps the list in step, and removing him removes his work', { skip }, async () => {
  await as('t1@x', async ({ q }) => {
    await q("update shoresh_docs set data = '{\"name\":\"Moshe K\"}' where path = 'progress/s1'");
    assert.equal((await q("select name from shoresh_students where id = 's1'"))[0].name, 'Moshe K');
    await q("delete from shoresh_students where id = 's1'");
  }, true);
  const left = (await db.query("select path from shoresh_docs where path like '%/s1'")).rows;
  assert.deepEqual(left, []);
  // and removing a boy ends his keys on every device
  const k = (await login('4321')).key;
  await as('t2@x', ({ q }) => q("delete from shoresh_students where id = 's3'"), true);
  assert.equal(await call('shoresh_stu_whoami', k), null);
});

test('a visitor who is not signed in at all sees nothing', { skip }, async () => {
  await db.query('begin');
  try {
    await db.query("select set_config('request.jwt.claims', '{}', true)");
    await db.query('set local role anon');
    assert.deepEqual((await db.query('select path from shoresh_docs')).rows, []);
    assert.deepEqual((await db.query('select email from shoresh_staff')).rows, []);
    await assert.rejects(db.query('select id from shoresh_students'));   // last: it ends the transaction
  } finally { await db.query('rollback'); }
});

test('a class name with teachers in it becomes a plain class with a list of teachers', { skip }, async () => {
  const id = (await db.query("insert into shoresh_classes (name) values ('Gimmel · Rabbi A, Rabbi B and Rabbi C') returning id")).rows[0].id;
  await db.query(sql('supabase-accounts.sql'));
  assert.equal((await db.query('select name from shoresh_classes where id = $1', [id])).rows[0].name, 'Gimmel');
  const t = (await db.query('select name, email from shoresh_class_teachers where class_id = $1 order by name', [id])).rows;
  assert.deepEqual(t, [{ name: 'Rabbi A', email: null }, { name: 'Rabbi B', email: null }, { name: 'Rabbi C', email: null }]);
  await db.query(sql('supabase-accounts.sql'));   // again: no doubles
  assert.equal((await db.query('select count(*)::int n from shoresh_class_teachers where class_id = $1', [id])).rows[0].n, 3);
  const sees = await as('nobody@x', ({ q }) => q('select id from shoresh_classes where id = $1', [id]));
  assert.deepEqual(sees, [], 'a teacher with no email gives nobody a way in');
  await db.query('delete from shoresh_classes where id = $1', [id]);
});
