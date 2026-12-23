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
  await page.getByText(/^(Classes and staff|My class|My boys)$/).first().waitFor();
  return page;
}
async function classPage(page) {
  await page.getByRole('button', { name: /^(Classes and staff|My class|My boys)$/ }).click();
  await page.getByText('Add a student').first().waitFor({ timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(400);
}
const q = async (t, v) => (await db.query(t, v)).rows;
const settle = p => p.waitForTimeout(600);

/* a boy who has never answered anything is met by the "where am I holding"
   test over the whole app; these tests are about other things, so he says
   "not now" - exactly what a boy who skips it does */
async function inApp(page, opts = {}) {
  const t = opts.timeout || 10000;
  await page.locator('#tabs .tab:visible, .plfirst .plskip').first().waitFor({ timeout: t });
  if (await page.locator('.plfirst .plskip').count()) {
    await page.locator('.plfirst .plskip').click();
    await page.locator('#tabs .tab:visible').first().waitFor({ timeout: t });
  }
}

test('an admin sets up two classes, a teacher and a tutor from the class page', { skip }, async () => {
  const p = await as('admin@x.org');
  assert.equal((await p.locator('.welfoot .welguest').first().textContent()), 'Classes and staff', 'the staff page is named for who opens it');
  await classPage(p);
  // two classes
  for (const n of ['א-Alef', 'א-Beis']) {
    await p.getByPlaceholder('New class name').fill(n);
    await p.getByRole('button', { name: 'Make' }).click();
    await settle(p);
  }
  assert.deepEqual((await q('select name from shoresh_classes')).map(r => r.name).sort(), ['Class 1', 'א-Alef', 'א-Beis']);
  // Rabbi Teacher teaches Alef: typed straight into the class
  const classes = p.locator('.welcard', { hasText: 'Classes and teachers' });
  const alef = classes.locator('.trow').filter({ hasText: 'א-Alef' });
  // first only his name - the email comes later
  await alef.getByRole('button', { name: '+ Teacher' }).click();
  await alef.locator('.tbox').getByPlaceholder('Name').fill('Rabbi Teacher');
  await alef.locator('.tbox').getByRole('button', { name: 'Save' }).click();
  await settle(p);
  assert.deepEqual(await q("select ct.name, ct.email from shoresh_class_teachers ct join shoresh_classes c on c.id = ct.class_id where c.name = 'א-Alef'"),
    [{ name: 'Rabbi Teacher', email: null }], 'a teacher with a name and no email yet');
  await alef.getByText('no email yet').waitFor();
  assert.equal((await q("select count(*)::int n from shoresh_staff where name = 'Rabbi Teacher'"))[0].n, 0, 'he cannot sign in yet');
  // then his email, from Edit
  await alef.getByRole('button', { name: 'Edit Rabbi Teacher' }).click();
  await alef.locator('.tbox').getByPlaceholder(/Email/).fill('T1@x.org');
  await alef.locator('.tbox').getByRole('button', { name: 'Save' }).click();
  await settle(p);
  assert.equal((await q("select count(*)::int n from shoresh_class_teachers ct join shoresh_classes c on c.id = ct.class_id where c.name = 'א-Alef' and ct.email = 't1@x.org'"))[0].n, 1);
  // Reb Tutor, in the Tutors card
  const tutors = p.locator('.welcard').filter({ has: p.locator('.tgrp', { hasText: 'Tutors' }) });
  await tutors.locator('.tgrp', { hasText: 'Tutors' }).click();
  await tutors.getByPlaceholder('email@school.org').fill('tu@x.org');
  await tutors.getByPlaceholder('Name').fill('Reb Tutor');
  await tutors.getByRole('button', { name: '+ Tutor' }).click();
  await settle(p);
  assert.deepEqual((await q('select email, name, is_admin, is_tutor from shoresh_staff order by email')).map(r => [r.email, r.name, r.is_admin, r.is_tutor].join()),
    ['admin@x.org,Rabbi Admin,true,false', 't1@x.org,Rabbi Teacher,false,false', 'tu@x.org,Reb Tutor,false,true']);
  // Moshe into Alef, Levi into Beis
  for (const [n, c] of [['Moshe', 'א-Alef'], ['Levi', 'א-Beis']]) {
    const add = p.locator('.welcard').filter({ hasText: 'Add a student' });
    await add.locator('select').selectOption({ label: c });
    await add.getByPlaceholder('Name').fill(n);
    await add.getByRole('button', { name: 'Add' }).click();
    await settle(p);
  }
  const st = await q('select s.name, c.name cls from shoresh_students s join shoresh_classes c on c.id = s.class_id order by s.name');
  assert.deepEqual(st, [{ name: 'Levi', cls: 'א-Beis' }, { name: 'Moshe', cls: 'א-Alef' }]);
  assert.equal((await q("select count(*)::int n from shoresh_docs where coll = 'progress'"))[0].n, 2, 'and their records were saved');
  // Reb Tutor tutors Levi: his class, then his name, under Reb Tutor
  await tutors.locator('.tgrp', { hasText: 'Reb Tutor' }).click();
  await tutors.locator('.tuadd select').first().selectOption({ label: 'א-Beis' });
  await tutors.locator('.tuadd select').nth(1).selectOption({ label: 'Levi' });
  await settle(p);
  await tutors.locator('.tchip', { hasText: 'Levi' }).waitFor();
  assert.equal((await q("select count(*)::int n from shoresh_student_tutors where email = 'tu@x.org'"))[0].n, 1);
  assert.deepEqual(p.errors, []);
});

test('the teacher sees only his class, and his boy\'s work is saved', { skip }, async () => {
  const p = await as('t1@x.org');
  assert.equal((await p.locator('.welfoot .welguest').first().textContent()), 'My class', 'the staff page is named for who opens it');
  const names = await p.locator('.welkid').allTextContents();
  assert.deepEqual(names, ['Moshe']);
  await p.locator('.welkid', { hasText: 'Moshe' }).click();
  await inApp(p);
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
  assert.equal(await p.getByRole('button', { name: '+ Teacher' }).count(), 0, 'only an admin assigns teachers');
  assert.doesNotMatch(txt, /Admins|Tutors/, 'and sees no Tutors or Admins card');
  assert.deepEqual(p.errors, []);
});

test('the tutor sees only the boy assigned to him, and cannot remove him', { skip }, async () => {
  const p = await as('tu@x.org');
  assert.equal((await p.locator('.welfoot .welguest').first().textContent()), 'My boys', 'the staff page is named for who opens it');
  assert.deepEqual(await p.locator('.welkid').allTextContents(), ['Levi']);
  await classPage(p);
  const txt = await p.locator('body').innerText();
  assert.match(txt, /no class yet/i, 'he has no class to add boys to');
  assert.equal(await p.locator('.trow', { hasText: 'Levi' }).getByRole('button', { name: 'Remove' }).count(), 0);
  assert.deepEqual(p.errors, []);
});

test('an admin fixes names: a boy, a teacher, an admin; a teacher taken off his last class is gone', { skip }, async () => {
  const p = await as('admin@x.org');
  await classPage(p);
  // the boy: pencil, new spelling, Save
  const row = p.locator('.tstu').filter({ hasText: 'Levi' });
  await row.getByRole('button', { name: /Edit the name/ }).click();
  await p.locator('.edbox input').fill('Levi Yitzchok');
  await p.locator('.edbox').getByRole('button', { name: 'Save' }).click();
  await settle(p);
  assert.equal((await q("select name from shoresh_students where id = (select student_id from shoresh_student_tutors where email = 'tu@x.org')"))[0].name, 'Levi Yitzchok');
  assert.equal((await q("select data->>'name' n from shoresh_docs where path = 'progress/' || (select student_id from shoresh_student_tutors where email = 'tu@x.org')"))[0].n,
    'Levi Yitzchok', 'his saved record too');
  // an admin's name
  const admins = p.locator('.welcard').filter({ has: p.locator('.tgrp', { hasText: 'Admins' }) });
  await admins.locator('.tgrp', { hasText: 'Admins' }).click();
  await admins.getByRole('button', { name: /Edit the name/ }).first().click();
  await p.locator('.edbox input').fill('Rabbi Admin Senior');
  await p.locator('.edbox').getByRole('button', { name: 'Save' }).click();
  await settle(p);
  assert.equal((await q("select name from shoresh_staff where email = 'admin@x.org'"))[0].name, 'Rabbi Admin Senior');
  await q("update shoresh_staff set name = 'Rabbi Admin' where email = 'admin@x.org'");
  // a second teacher on Beis, then off again: he is gone from the staff altogether
  const beis = p.locator('.welcard', { hasText: 'Classes and teachers' }).locator('.trow').filter({ hasText: 'א-Beis' });
  await beis.getByRole('button', { name: '+ Teacher' }).click();
  await beis.locator('.tbox').getByPlaceholder('Name').fill('Rabbi Two');
  await beis.locator('.tbox').getByPlaceholder(/Email/).fill('t2@x.org');
  await beis.locator('.tbox').getByRole('button', { name: 'Save' }).click();
  await settle(p);
  assert.equal((await q("select count(*)::int n from shoresh_staff where email = 't2@x.org' and name = 'Rabbi Two'"))[0].n, 1);
  await beis.getByRole('button', { name: 'Remove Rabbi Two' }).click();
  await settle(p);
  assert.equal((await q("select count(*)::int n from shoresh_staff where email = 't2@x.org'"))[0].n, 0);
  await q("update shoresh_students set name = 'Levi' where name = 'Levi Yitzchok'");
  await q("update shoresh_docs set data = jsonb_set(data, '{name}', '\"Levi\"') where data->>'name' = 'Levi Yitzchok'");
  assert.deepEqual(p.errors, []);
});

test('the class page shows the level each boy has reached, and nobody can pick it', { skip }, async () => {
  const id = (await q("select id from shoresh_students where name = 'Moshe'"))[0].id;
  const was = (await q("select data from shoresh_docs where path = 'progress/' || $1", [id]))[0].data;
  // the test placed him: words level 3, shoroshim level 2; a level picked by
  // hand before (binyanim 2) still counts, so nobody is moved down
  await q("update shoresh_docs set data = data || $2::jsonb where path = 'progress/' || $1",
    [id, JSON.stringify({ placed: '2026-12-01', unl: { words: 2, roots: 1 } })]);
  await q("insert into shoresh_docs (path, coll, data) values ('levels/' || $1, 'levels', '{\"binyan\":1}')", [id]);
  const levels = async p => p.locator('.tstu', { hasText: 'Moshe' }).locator('.tlv').evaluateAll(
    els => Object.fromEntries(els.map(e => [e.querySelector('.tlvn').textContent, e.querySelector('b').textContent.split(' of ')[0]])));
  for (const who of ['admin@x.org', 't1@x.org']) {
    const p = await as(who);
    await classPage(p);
    const row = p.locator('.tstu', { hasText: 'Moshe' });
    assert.deepEqual(await levels(p), { Words: 'Level 3', Shoroshim: 'Level 2', 'Prefixes & endings': 'Level 1',
      'Person & tense': 'Level 1', Binyanim: 'Level 2', 'Stop signs': 'Level 1' });
    // the only thing left to choose from a list is his class (an admin has several)
    assert.equal(await row.locator('.tlvs select, .tlvs input, .tlvs button').count(), 0);
    assert.deepEqual(await row.locator('select').evaluateAll(e => e.map(x => x.closest('.tlab').firstChild.textContent)),
      who === 'admin@x.org' ? ['Class'] : []);
    assert.equal(await row.getByRole('button', { name: /Edit the name/ }).count(), 1);
    assert.equal(await row.locator('.welin.pin').count(), 1);
    // he masters every word of level 3: the page moves him to level 4
    await p.evaluate(sid => { const l = learners.find(x => x.id === sid); l.skills = l.skills || {};
      VSETS[2].words.forEach(w => { l.skills['w_' + w.k] = { a: 4, c: 4, st: 4, m: true }; }); render(); }, id);
    assert.equal((await levels(p)).Words, 'Level 4');
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
  await q("update shoresh_docs set data = $2 where path = 'progress/' || $1", [id, was]);
  await q("delete from shoresh_docs where path = 'levels/' || $1", [id]);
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
  await p.getByText(/^(Classes and staff|My class|My boys)$/).first().waitFor();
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
// no code to type: he taps his class (both test classes are in grade א, the
// only grade, so the classes show straight away), then his name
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
  assert.equal(await row.locator('.tpin b').innerText(), '4321', 'and he can read it, to remind the boy');
  assert.deepEqual(p.errors, []);
});

test('a boy signs in by tapping his class, his name, and his PIN - no code', { skip }, async () => {
  boy = await fresh();
  await boy.getByText("I'm a student").waitFor();
  assert.equal(await boy.getByLabel('Class code').count(), 0, 'no code to remember');
  assert.equal(await boy.locator('.welcard input[type=email]').count(), 0, 'the staff sign-in waits behind its button');
  await tapClass(boy, 'א-Alef');
  await boy.locator('.stucard .welkid').first().waitFor();
  assert.deepEqual(await boy.locator('.stucard .welkid').allTextContents(), ['Moshe'], 'only the boys of that class');
  await boy.locator('.stucard .welkid', { hasText: 'Moshe' }).click();
  await boy.getByLabel('PIN').fill('1111');
  await boy.getByText('Not right - try again.').waitFor();
  await boy.getByLabel('PIN').fill('4321');
  await inApp(boy, { timeout: 15000 });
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
  await inApp(boy, { timeout: 15000 });
  await boy.waitForTimeout(500);
  assert.match(await boy.locator('.hname').innerText(), /Moshe/, 'still signed in after a reload');
  await boy.evaluate(() => openSettings());
  await boy.waitForTimeout(300);
  assert.equal(await boy.locator('#setscrim #setswitch').count(), 0, 'no switching to another boy - that would skip his PIN');
  assert.equal(await boy.locator('#setscrim #setsignout').count(), 1, 'but he can sign out from settings');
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
  await tapClass(p, 'א-Alef');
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
  await inApp(p, { timeout: 15000 });
  assert.match(await p.locator('.hname').innerText(), /Moshe/);
  assert.deepEqual(p.errors, []); assert.deepEqual(t.errors, []);
});

test('a boy with no PIN yet is told to ask his teacher', { skip }, async () => {
  const p = await fresh();
  await tapClass(p, 'א-Beis');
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
    select 'big' || g, 'Boy ' || g, (select id from shoresh_classes where name = 'א-Beis') from generate_series(1, 35) g`);
  await q(`insert into shoresh_docs (path, coll, data)
    select 'progress/big' || g, 'progress', jsonb_build_object('id', 'big' || g, 'name', 'Boy ' || g) from generate_series(1, 35) g`);
  const p = await as('admin@x.org');
  await classPage(p);
  const groups = p.locator('.tgrp');
  await groups.first().waitFor();
  assert.ok(await groups.count() >= 2, 'one heading per class');
  assert.equal(await p.locator('.tstu .ednmt', { hasText: 'Boy 7' }).count(), 0, 'closed until it is opened');
  await groups.filter({ hasText: 'א-Beis' }).click();
  await p.locator('.tstu .ednmt', { hasText: /^Boy 7$/ }).waitFor();
  await groups.filter({ hasText: 'א-Beis' }).click();
  assert.equal(await p.locator('.tstu .ednmt', { hasText: 'Boy 7' }).count(), 0, 'and closes again');
  await p.locator('.tfind').pressSequentially('Boy 12');
  assert.equal(await p.locator('.tfind').inputValue(), 'Boy 12', 'nothing typed is lost');
  assert.deepEqual(await p.locator('.tstu .ednmt').allTextContents(), ['Boy 12']);
  assert.deepEqual(p.errors, []);
});

test('a big school: "who is learning now?" asks for the class first', { skip }, async () => {
  const p = await as('admin@x.org');
  await p.locator('.drbtn').first().waitFor();
  assert.equal(await p.locator('.welkid').count(), 0, 'no wall of names before a class is picked');
  await p.locator('.drbtn', { hasText: 'א-Beis' }).click();
  await p.locator('.welkid', { hasText: /^Boy 7$/ }).waitFor();
  assert.equal(await p.locator('.welkid', { hasText: 'Moshe' }).count(), 0, 'only that class');
  await p.locator('.tfind').pressSequentially('Boy 12');
  assert.deepEqual(await p.locator('.welkid').allTextContents(), ['Boy 12'], 'or find him by name');
  assert.deepEqual(p.errors, []);
});

test('a teacher signs out from settings, from inside the app', { skip }, async () => {
  const p = await as('t1@x.org');
  await p.locator('.welkid').first().click();
  await inApp(p);
  await p.locator('#setbtn').click();
  assert.match(await p.locator('#setscrim').innerText(), /t1@x\.org/, 'settings says who is signed in');
  await p.evaluate(() => { const o = SHORESH_AUTH.signOut; SHORESH_AUTH.signOut = () => { sessionStorage.setItem('out', '1'); return o(); }; });
  const reloaded = p.waitForEvent('load', { timeout: 15000 });
  await p.locator('#setscrim #setsignout').click();
  await reloaded;
  assert.equal(await p.evaluate(() => sessionStorage.getItem('out')), '1', 'signed out');
  assert.deepEqual(p.errors, []);
});

test('the boys\' screen: "Admin" goes straight to the staff sign-in, and the testers\' names are never sent', { skip }, async () => {
  const p = await fresh();
  await p.locator('.stucard .drbtn').first().waitFor();
  const school = await p.evaluate(async () => (await SHORESH_AUTH.school()).data.map(c => c.name));
  assert.ok(!school.includes('Class 1'), 'a class without a grade is not on the list a boy\'s computer gets');
  await p.locator('.stucard .drextra', { hasText: 'Admin' }).click();
  await p.getByPlaceholder('Email').waitFor();
  assert.equal(await p.locator('.welkid').count(), 0, 'no names behind it');
  assert.deepEqual(p.errors, []);
});
