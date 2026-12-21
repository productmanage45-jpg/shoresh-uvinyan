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

/* ---------- step 2: a boy signs in on his own ---------- */
async function fresh() {     // a computer nobody has signed in on
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const p = await ctx.newPage();
  p.errors = [];
  await p.addInitScript(() => {
    if (!localStorage.getItem('sb_lang')) { localStorage.setItem('sb_lang', 'en'); localStorage.setItem('sb_guided', 'true'); }
  });
  await p.route(/cdn\.jsdelivr\.net.*supabase/, r => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
  await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  p.on('pageerror', e => p.errors.push(e.message));
  await p.goto(srv.url);
  return p;
}
// no code to type: he taps his class (these test classes have no grade, so
// there is one grade and the classes show straight away), then his name
const tapClass = async (p, name) => { await p.locator('.stucard .drbtn', { hasText: name }).click(); };
let boy;   // the boy's computer, kept across the next tests

test("the teacher sets his boy's PIN on the class page", { skip }, async () => {
  const p = await as('t1@x.org');
  await classPage(p);
  const row = p.locator('.trow').filter({ hasText: 'Moshe' });
  await row.getByLabel('PIN Moshe').fill('4321');
  await row.getByRole('button', { name: 'Set' }).click();
  await settle(p);
  assert.equal((await q("select has_pin from shoresh_students where name = 'Moshe'"))[0].has_pin, true);
  assert.match(await row.innerText(), /PIN ✓/);
  assert.deepEqual(p.errors, []);
});

test('a boy signs in by tapping his class, his name, and his PIN - no code', { skip }, async () => {
  boy = await fresh();
  await boy.getByText("I'm a student").waitFor();
  assert.equal(await boy.getByLabel('Class code').count(), 0, 'no code to remember');
  assert.equal(await boy.locator('.welcard input[type=email]').count(), 0, 'the staff sign-in waits behind its button');
  await tapClass(boy, 'Alef');
  await boy.locator('.stucard .welkid').first().waitFor();
  assert.deepEqual(await boy.locator('.stucard .welkid').allTextContents(), ['Moshe'], 'only the boys of that class');
  await boy.locator('.stucard .welkid', { hasText: 'Moshe' }).click();
  await boy.getByLabel('PIN').fill('1111');
  await boy.getByText('Not right - try again.').waitFor();
  await boy.getByLabel('PIN').fill('4321');
  await boy.locator('.tab').first().waitFor({ timeout: 15000 });
  await boy.waitForTimeout(800);
  assert.match(await boy.locator('.hname').innerText(), /Moshe/, 'straight to his own home screen');
  assert.equal(await boy.evaluate(() => learners.map(l => l.name).join()), 'Moshe', 'he has nobody else on this computer');
  // his work is saved to his account
  const before = Number((await q("select data->>'pts' p from shoresh_docs d join shoresh_students s on d.path = 'progress/' || s.id where s.name = 'Moshe'"))[0].p);
  await boy.evaluate(() => { mark(['w_kol'], true); flushSave(); });
  await boy.waitForTimeout(1500);
  const after = Number((await q("select data->>'pts' p from shoresh_docs d join shoresh_students s on d.path = 'progress/' || s.id where s.name = 'Moshe'"))[0].p);
  assert.equal(after, before + 10);
  assert.deepEqual(boy.errors, []);
});

test('he stays signed in, gets no teacher switch, and signing out takes him back to his class', { skip }, async () => {
  await boy.reload();
  await boy.locator('.tab').first().waitFor({ timeout: 15000 });
  await boy.waitForTimeout(500);
  assert.match(await boy.locator('.hname').innerText(), /Moshe/, 'still signed in after a reload');
  await boy.evaluate(() => openSettings());
  await boy.waitForTimeout(300);
  assert.doesNotMatch(await boy.locator('body').innerText(), new RegExp(await boy.evaluate(() => tr().mlmd)),
    'no teacher-mode row in his settings');
  await boy.keyboard.press('Escape');
  const reloaded = boy.waitForEvent('load', { timeout: 15000 });
  await boy.locator('#learnersel').selectOption('__out');
  await reloaded;
  await boy.getByText("I'm a student").waitFor({ timeout: 15000 });
  assert.equal(await boy.evaluate(() => localStorage.getItem('shoresh_stu_key')), null, 'this computer forgets his key');
  await boy.locator('.stucard .welkid').first().waitFor();
  assert.deepEqual(await boy.locator('.stucard .welkid').allTextContents(), ['Moshe'],
    'the computer remembers his class, but he needs his PIN again');
  assert.equal(await boy.locator('.tab').count() > 0 && await boy.locator('.hname').count(), 0);
  assert.deepEqual(boy.errors, []);
});

test('5 wrong PINs lock him out until his teacher unlocks him', { skip }, async () => {
  const p = await fresh();
  await tapClass(p, 'Alef');
  await p.locator('.stucard .welkid', { hasText: 'Moshe' }).click();
  for (const want of ['Not right - try again.', 'Not right - try again.', 'Not right. 2 tries left.', 'Not right. 1 try left.']) {
    await p.getByLabel('PIN').fill('0000');
    await p.getByText(want).waitFor();
    await p.locator('.stupin:not([disabled])').waitFor();
  }
  await p.getByLabel('PIN').fill('0000');
  await p.getByText('Too many wrong tries. Wait 15 minutes, or ask your teacher.').waitFor();
  await p.locator('.stupin:not([disabled])').waitFor();
  await p.getByLabel('PIN').fill('4321');
  await p.getByText('Too many wrong tries. Wait 15 minutes, or ask your teacher.').waitFor();
  assert.equal(await p.locator('.hname').count(), 0, 'even the right PIN waits');
  // his teacher unlocks him from the class page
  const t = await as('t1@x.org');
  await classPage(t);
  const row = t.locator('.trow').filter({ hasText: 'Moshe' });
  await row.getByText('Locked').waitFor();
  await row.getByRole('button', { name: 'Unlock' }).click();
  await settle(t);
  assert.equal(await row.getByText('Locked').count(), 0);
  await p.getByLabel('PIN').fill('4321');
  await p.locator('.hname').waitFor({ timeout: 15000 });
  assert.match(await p.locator('.hname').innerText(), /Moshe/);
  assert.deepEqual(p.errors, []); assert.deepEqual(t.errors, []);
});

test('a boy with no PIN yet is told to ask his teacher', { skip }, async () => {
  const p = await fresh();
  await tapClass(p, 'Beis');
  await p.locator('.stucard .welkid', { hasText: 'Levi' }).click();
  await p.getByLabel('PIN').fill('0000');
  await p.getByText("Your teacher hasn't made a PIN for you yet.").waitFor();
  // "That's not me" goes back to the names, and "‹" to the classes
  await p.getByRole('button', { name: "That's not me" }).click();
  await p.locator('.stucard .welkid', { hasText: 'Levi' }).waitFor();
  assert.deepEqual(p.errors, []);
});

test('the staff sign-in opens from its button on the first screen', { skip }, async () => {
  const p = await fresh();
  await p.getByRole('button', { name: "I'm a teacher or tutor" }).click();
  await p.getByPlaceholder('Email').waitFor();
  await p.getByPlaceholder('Password').waitFor();
  assert.deepEqual(p.errors, []);
});

test('a big school: the class page is grouped by class, and a boy can be found by name', { skip }, async () => {
  // 35 more boys in Beis, so the school is past the size where every class starts open
  await q(`insert into shoresh_students (id, name, class_id)
    select 'big' || g, 'Boy ' || g, (select id from shoresh_classes where name = 'Beis') from generate_series(1, 35) g`);
  await q(`insert into shoresh_docs (path, coll, data)
    select 'progress/big' || g, 'progress', jsonb_build_object('id', 'big' || g, 'name', 'Boy ' || g) from generate_series(1, 35) g`);
  const p = await as('admin@x.org');
  await classPage(p);
  const groups = p.locator('.tgrp');
  await groups.first().waitFor();
  assert.ok(await groups.count() >= 2, 'one heading per class');
  assert.equal(await p.locator('.tstu .welnm', { hasText: 'Boy 7' }).count(), 0, 'closed until it is opened');
  await groups.filter({ hasText: 'Beis' }).click();
  await p.locator('.tstu .welnm', { hasText: /^Boy 7$/ }).waitFor();
  await groups.filter({ hasText: 'Beis' }).click();
  assert.equal(await p.locator('.tstu .welnm', { hasText: 'Boy 7' }).count(), 0, 'and closes again');
  await p.locator('.tfind').pressSequentially('Boy 12');
  assert.equal(await p.locator('.tfind').inputValue(), 'Boy 12', 'nothing typed is lost');
  assert.deepEqual(await p.locator('.tstu .welnm').allTextContents(), ['Boy 12']);
  assert.deepEqual(p.errors, []);
});

test('a big school: "who is learning now?" asks for the class first', { skip }, async () => {
  const p = await as('admin@x.org');
  await p.locator('.drbtn').first().waitFor();
  assert.equal(await p.locator('.welkid').count(), 0, 'no wall of names before a class is picked');
  await p.locator('.drbtn', { hasText: 'Beis' }).click();
  await p.locator('.welkid', { hasText: /^Boy 7$/ }).waitFor();
  assert.equal(await p.locator('.welkid', { hasText: 'Moshe' }).count(), 0, 'only that class');
  await p.locator('.tfind').pressSequentially('Boy 12');
  assert.deepEqual(await p.locator('.welkid').allTextContents(), ['Boy 12'], 'or find him by name');
  assert.deepEqual(p.errors, []);
});
