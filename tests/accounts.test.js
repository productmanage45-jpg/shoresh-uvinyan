// Classes, teachers and tutors, end to end: the real app in a browser, talking
// to a real Postgres with the real rules (see fake-supabase-pg.js). An admin
// sets up a school through the class page; then each teacher and tutor opens
// the app and must see exactly his own boys, and nobody else's.
// Needs DATABASE_URL, like db.test.js.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { Client } = require('pg');
const { start } = require('./server');

const URL = process.env.DATABASE_URL;
const skip = !URL && 'set DATABASE_URL to run the accounts tests';
const ROOT = path.resolve(__dirname, '..');
const sql = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const FAKE = fs.readFileSync(path.join(__dirname, 'fake-supabase-pg.js'), 'utf8');
let browser, srv, db;

before(async () => {
  if (skip) return;
  db = new Client({ connectionString: URL });
  await db.connect();
  await db.query('drop schema if exists public cascade; create schema public; grant usage on schema public to public');
  await db.query(sql('tests/db/supabase-stub.sql'));
  await db.query(sql('supabase-schema.sql'));
  await db.query("insert into shoresh_tutors (email, name) values ('admin@x.org', 'Rabbi Admin')");
  await db.query(sql('supabase-accounts.sql'));
  srv = await start();
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
});
after(async () => { if (browser) await browser.close(); if (srv) srv.close(); if (db) await db.end(); });

async function as(email) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.errors = [];
  await page.addInitScript(e => {
    localStorage.setItem('sb_lang', 'en'); localStorage.setItem('sb_guided', 'true');
    localStorage.setItem('test_who', e);
  }, email);
  await page.route(/cdn\.jsdelivr\.net.*supabase/, r => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => page.errors.push(e.message));
  await page.goto(srv.url);
  await page.getByText('The class').first().waitFor();
  return page;
}
async function classPage(page) {
  await page.getByRole('button', { name: 'The class', exact: true }).click();
  await page.getByText('Add a student').first().waitFor({ timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(400);
}
const q = async (t, v) => (await db.query(t, v)).rows;
const settle = p => p.waitForTimeout(600);

test('an admin sets up two classes, a teacher and a tutor from the class page', { skip }, async () => {
  const p = await as('admin@x.org');
  await classPage(p);
  // two classes
  for (const n of ['Alef', 'Beis']) {
    await p.getByPlaceholder('New class name').fill(n);
    await p.getByRole('button', { name: 'Make' }).click();
    await settle(p);
  }
  assert.deepEqual((await q('select name from shoresh_classes order by name')).map(r => r.name), ['Alef', 'Beis', 'Class 1']);
  // two staff
  for (const [e, n] of [['t1@x.org', 'Rabbi Teacher'], ['tu@x.org', 'Reb Tutor']]) {
    await p.getByPlaceholder('email@school.org').fill(e);
    await p.locator('.welrow').filter({ has: p.getByPlaceholder('email@school.org') }).getByPlaceholder('Name').fill(n);
    await p.locator('.welrow').filter({ has: p.getByPlaceholder('email@school.org') }).getByRole('button', { name: 'Add' }).click();
    await settle(p);
  }
  assert.deepEqual((await q('select email, is_admin from shoresh_staff order by email')).map(r => r.email + ':' + r.is_admin),
    ['admin@x.org:true', 't1@x.org:false', 'tu@x.org:false']);
  // Rabbi Teacher teaches Alef
  const alef = p.locator('.trow').filter({ hasText: 'Alef' });
  await alef.locator('select').selectOption('t1@x.org');
  await settle(p);
  assert.equal((await q("select count(*)::int n from shoresh_class_teachers ct join shoresh_classes c on c.id = ct.class_id where c.name = 'Alef' and ct.email = 't1@x.org'"))[0].n, 1);
  // Moshe into Alef, Levi into Beis
  for (const [n, c] of [['Moshe', 'Alef'], ['Levi', 'Beis']]) {
    const add = p.locator('.welcard').filter({ hasText: 'Add a student' });
    await add.locator('select').selectOption({ label: c });
    await add.getByPlaceholder('Name').fill(n);
    await add.getByRole('button', { name: 'Add' }).click();
    await settle(p);
  }
  const st = await q('select s.name, c.name cls from shoresh_students s join shoresh_classes c on c.id = s.class_id order by s.name');
  assert.deepEqual(st, [{ name: 'Levi', cls: 'Beis' }, { name: 'Moshe', cls: 'Alef' }]);
  assert.equal((await q("select count(*)::int n from shoresh_docs where coll = 'progress'"))[0].n, 2, 'and their records were saved');
  // Reb Tutor tutors Levi
  const levi = p.locator('.trow').filter({ hasText: 'Levi' });
  await levi.locator('.tchips select').selectOption('tu@x.org');
  await settle(p);
  assert.equal((await q("select count(*)::int n from shoresh_student_tutors where email = 'tu@x.org'"))[0].n, 1);
  assert.deepEqual(p.errors, []);
});

test('the teacher sees only his class, and his boy\'s work is saved', { skip }, async () => {
  const p = await as('t1@x.org');
  const names = await p.locator('.welkid').allTextContents();
  assert.deepEqual(names, ['Moshe']);
  await p.locator('.welkid', { hasText: 'Moshe' }).click();
  await p.locator('.tab').first().waitFor();
  await p.evaluate(() => { mark(['w_kol'], true); flushSave(); });
  await p.waitForTimeout(1500);
  const pts = (await q("select data->>'pts' pts from shoresh_docs d join shoresh_students s on d.path = 'progress/' || s.id where s.name = 'Moshe'"))[0].pts;
  assert.equal(pts, '10');
  // his class page: his class and its code, no staff list, no tutor buttons
  await p.evaluate(() => signOut());
  await classPage(p);
  const txt = await p.locator('main, body').first().innerText();
  assert.match(txt, /My classes/);
  assert.match(txt, /Alef/);
  assert.doesNotMatch(txt, /Levi/);
  assert.doesNotMatch(txt, /Teachers, tutors and admins/);
  assert.equal(await p.locator('.tchips select').count(), 0, 'only an admin assigns tutors and teachers');
  assert.deepEqual(p.errors, []);
});

test('the tutor sees only the boy assigned to him, and cannot remove him', { skip }, async () => {
  const p = await as('tu@x.org');
  assert.deepEqual(await p.locator('.welkid').allTextContents(), ['Levi']);
  await classPage(p);
  const txt = await p.locator('body').innerText();
  assert.match(txt, /no class yet/i, 'he has no class to add boys to');
  assert.equal(await p.locator('.trow', { hasText: 'Levi' }).getByRole('button', { name: 'Remove' }).count(), 0);
  assert.deepEqual(p.errors, []);
});

test('someone signed in but not on the staff sees nothing', { skip }, async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.addInitScript(() => { localStorage.setItem('sb_lang', 'en'); localStorage.setItem('test_who', 'stranger@x.org'); });
  await p.route(/cdn\.jsdelivr\.net.*supabase/, r => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto(srv.url);
  await p.getByText('not on the tutor list').waitFor();
  assert.equal(await p.locator('.welkid').count(), 0);
});

test('a boy from before stays hidden from a teacher on a shared computer', { skip }, async () => {
  // this computer once had Levi (another class) saved on it, from before
  const leviId = (await q("select id from shoresh_students where name = 'Levi'"))[0].id;
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.addInitScript(id => {
    localStorage.setItem('sb_lang', 'en'); localStorage.setItem('sb_guided', 'true'); localStorage.setItem('test_who', 't1@x.org');
    localStorage.setItem('sb_learners', JSON.stringify({ [id]: { id, name: 'Levi', skills: {}, pts: 999, updated: '2099-01-01' } }));
  }, leviId);
  await p.route(/cdn\.jsdelivr\.net.*supabase/, r => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.goto(srv.url);
  await p.getByText('The class').first().waitFor();
  await p.waitForTimeout(1200);
  assert.deepEqual(await p.locator('.welkid').allTextContents(), ['Moshe']);
  const pts = (await q("select data->>'pts' pts from shoresh_docs where path = 'progress/' || $1", [leviId]))[0].pts;
  assert.notEqual(pts, '999', 'and his old copy is not written over the real one');
});
