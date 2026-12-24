// Classes, teachers and tutors, end to end: the real app in a browser, talking
// to a real Postgres with the real rules (see fake-supabase-pg.js). An admin
// sets up a school on the staff pages; then each teacher and tutor opens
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

async function as(email, pw) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.errors = [];
  await page.addInitScript(e => {
    localStorage.setItem('sb_lang', 'en'); localStorage.setItem('sb_guided', 'true');
    localStorage.setItem('test_who', e);
  }, email);
  if (pw) await page.addInitScript(p => localStorage.setItem('test_pw', p), pw);
  await page.route(/cdn\.jsdelivr\.net.*supabase/, r => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => page.errors.push(e.message));
  await page.goto(srv.url);
  await page.locator('.n-pg').waitFor();
  return page;
}
const press = (p, name) => p.getByRole('button', { name, exact: typeof name === 'string' }).first().click();
const row = (p, name) => p.locator('.n-table tbody tr', { hasText: name });
const panel = p => p.locator('.n-panel');
const names = p => p.locator('.n-nmb').allTextContents();
async function openClass(p, name) {
  await press(p, 'Classes');
  await p.locator('.n-tile', { hasText: name }).click();
  await p.locator('h2', { hasText: name }).waitFor();
}
async function openBoy(p, name) { await row(p, name).click(); await panel(p).waitFor(); }
async function openPerson(p, name) {
  await p.locator('.n-bar').getByRole('button', { name: 'Staff', exact: true }).click();
  await p.locator('.n-ppl', { hasText: name }).click();
  await panel(p).waitFor();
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

test('an admin sets up two classes, a teacher and a tutor from the staff pages', { skip }, async () => {
  const p = await as('admin@x.org');
  assert.match(await p.locator('.n-bar').innerText(), /Classes/, 'an admin lands on all the classes');
  // two classes: the grade and the letter
  for (const l of ['א', 'ב']) {
    await press(p, 'Classes');
    await press(p, '+ New class');
    await p.getByLabel('Grade').selectOption('א');
    await p.getByLabel('Letter').selectOption(l);
    await press(p, 'Make class');
    await p.locator('h2', { hasText: 'א-' + l }).waitFor();
  }
  assert.deepEqual((await q('select name from shoresh_classes')).map(r => r.name).sort(), ['Class 1', 'א-א', 'א-ב']);
  // the same class twice is refused
  await press(p, 'Classes'); await press(p, '+ New class');
  await p.getByLabel('Letter').selectOption('ב'); await press(p, 'Make class');
  await p.getByText('That class is already there.').waitFor();
  // Rabbi Teacher teaches א-א. First only his name - the email comes later
  await openClass(p, 'א-א');
  await press(p, 'Change teachers');
  await press(p, '+ Someone new');
  await panel(p).getByLabel('Name', { exact: true }).fill('Rabbi Teacher');
  await press(p, 'Save');
  await p.getByText('Until then this person cannot sign in').waitFor();
  assert.deepEqual(await q("select ct.name, ct.email from shoresh_class_teachers ct join shoresh_classes c on c.id = ct.class_id where c.name = 'א-א'"),
    [{ name: 'Rabbi Teacher', email: null }], 'a teacher with a name and no email yet');
  assert.equal((await q("select count(*)::int n from shoresh_staff where name = 'Rabbi Teacher'"))[0].n, 0, 'he cannot sign in yet');
  await press(p, 'Close');
  await p.locator('.n-ppl', { hasText: 'Rabbi Teacher' }).getByText('No email yet').waitFor();
  // then his email
  await openPerson(p, 'Rabbi Teacher');
  await panel(p).getByLabel(/^Email/).fill('T1@x.org');
  await press(p, 'Save');
  await panel(p).getByText('Send this so they can get in').waitFor();
  assert.match(await p.locator('.n-say').innerText(), /t1@x\.org/, 'a message ready to send him');
  assert.equal((await q("select count(*)::int n from shoresh_class_teachers ct join shoresh_classes c on c.id = ct.class_id where c.name = 'א-א' and ct.email = 't1@x.org'"))[0].n, 1);
  await press(p, 'Close');
  // boys: names on lines, with or without a PIN; the same name twice is said, not added
  await openClass(p, 'א-א');
  await press(p, '+ Add students');
  await p.getByLabel(/Names, one on each line/).fill('Moshe');
  await press(p, 'Add');
  await row(p, 'Moshe').waitFor();
  await openClass(p, 'א-ב');
  await press(p, '+ Add students');
  await p.getByLabel(/Names, one on each line/).fill('Levi\nExtra Boy 7788\nLevi');
  await press(p, 'Add');
  await p.getByText('Already in this class: Levi').waitFor();
  assert.deepEqual(await names(p), ['Extra Boy', 'Levi']);
  assert.match(await row(p, 'Extra Boy').innerText(), /7788/, 'the PIN typed after his name');
  const st = await q('select s.name, c.name cls from shoresh_students s join shoresh_classes c on c.id = s.class_id order by s.name');
  assert.deepEqual(st, [{ name: 'Extra Boy', cls: 'א-ב' }, { name: 'Levi', cls: 'א-ב' }, { name: 'Moshe', cls: 'א-א' }]);
  assert.equal((await q("select count(*)::int n from shoresh_docs where coll = 'progress'"))[0].n, 3, 'and their records were saved');
  // Extra Boy moves class, then is removed; it asks first
  await openBoy(p, 'Extra Boy');
  await panel(p).locator('#nx-mv').selectOption({ label: 'א-א' });
  await p.locator('.n-toast', { hasText: 'Moved' }).waitFor();
  assert.equal((await q("select c.name from shoresh_students s join shoresh_classes c on c.id = s.class_id where s.name = 'Extra Boy'"))[0].name, 'א-א');
  await press(p, 'Remove student');
  assert.equal((await q("select count(*)::int n from shoresh_students where name = 'Extra Boy'"))[0].n, 1, 'nothing yet');
  await press(p, 'Yes, remove');
  await p.locator('.n-toast', { hasText: 'Removed' }).waitFor();
  assert.equal((await q("select count(*)::int n from shoresh_students where name = 'Extra Boy'"))[0].n, 0);
  assert.equal((await q("select count(*)::int n from shoresh_docs where coll = 'progress'"))[0].n, 2);
  // Reb Tutor tutors Levi: found by typing his name
  await p.locator('.n-bar').getByRole('button', { name: 'Staff', exact: true }).click();
  await press(p, '+ Add a person');
  await panel(p).getByLabel('Name', { exact: true }).fill('Reb Tutor');
  await panel(p).getByLabel('Tutors certain students').check();
  await panel(p).getByLabel("Type a student's name").pressSequentially('lev');
  await panel(p).locator('.n-res button', { hasText: 'Levi' }).click();
  await press(p, 'Save');
  await p.getByText('A tutor, principal or admin needs an email.').waitFor();
  assert.equal(await panel(p).getByLabel('Name', { exact: true }).inputValue(), 'Reb Tutor', 'nothing typed is lost');
  await panel(p).getByLabel(/^Email/).fill('tu@x.org');
  await press(p, 'Save');
  await panel(p).getByText('Send this so they can get in').waitFor();
  assert.deepEqual((await q('select email, name, is_admin, is_tutor from shoresh_staff order by email')).map(r => [r.email, r.name, r.is_admin, r.is_tutor].join()),
    ['admin@x.org,Rabbi Admin,true,false', 't1@x.org,Rabbi Teacher,false,false', 'tu@x.org,Reb Tutor,false,true']);
  assert.equal((await q("select count(*)::int n from shoresh_student_tutors t join shoresh_students s on s.id = t.student_id where t.email = 'tu@x.org' and s.name = 'Levi'"))[0].n, 1);
  assert.deepEqual(p.errors, []);
});

test('the teacher sees only his class, and his boy\'s work is saved', { skip }, async () => {
  const p = await as('t1@x.org');
  assert.match(await p.locator('.n-bar').innerText(), /My class/);
  assert.deepEqual(await names(p), ['Moshe'], 'he lands on his own class');
  const txt = await p.locator('body').innerText();
  assert.match(txt, /Class א-א/);
  assert.doesNotMatch(txt, /Levi/);
  assert.equal(await p.getByRole('button', { name: 'Change teachers' }).count(), 0, 'only an admin assigns teachers');
  assert.equal(await p.locator('.n-bar').getByRole('button', { name: /^(Staff|Classes)$/ }).count(), 0, 'and he has no Staff or Classes page');
  await openBoy(p, 'Moshe');
  await press(p, 'Learn with him');
  await inApp(p);
  await p.evaluate(() => { mark(['w_kol'], true); flushSave(); });
  await p.waitForTimeout(1500);
  const pts = (await q("select data->>'pts' pts from shoresh_docs d join shoresh_students s on d.path = 'progress/' || s.id where s.name = 'Moshe'"))[0].pts;
  assert.equal(pts, '10');
  await p.evaluate(() => signOut());
  await row(p, 'Moshe').waitFor();
  assert.deepEqual(p.errors, []);
});

test('the tutor sees only the boy assigned to him, and cannot change or remove him', { skip }, async () => {
  const p = await as('tu@x.org');
  assert.match(await p.locator('.n-bar').innerText(), /My students/);
  assert.deepEqual(await names(p), ['Levi']);
  assert.equal(await p.getByRole('button', { name: '+ Add students' }).count(), 0, 'he has no class to add boys to');
  await openBoy(p, 'Levi');
  for (const n of ['Remove student', 'Fix the name'])
    assert.equal(await panel(p).getByRole('button', { name: n }).count(), 0, n);
  assert.equal(await panel(p).locator('select').count(), 0, 'nor move him, nor give him a tutor');
  assert.deepEqual(p.errors, []);
});

test('an admin fixes names and an email; a person taken off the staff is gone', { skip }, async () => {
  const p = await as('admin@x.org');
  // the boy
  await p.getByLabel('Find any student or staff member').pressSequentially('levi');
  await p.locator('.n-res button', { hasText: 'Levi' }).click();
  await panel(p).waitFor();
  await press(p, 'Fix the name');
  await panel(p).getByLabel('Name', { exact: true }).fill('Levi <b>Yitzchok</b>');
  await panel(p).getByRole('button', { name: 'Save' }).click();
  await panel(p).locator('h2').waitFor();
  assert.equal(await panel(p).locator('h2').textContent(), 'Levi <b>Yitzchok</b>', 'a name is only ever text');
  const tutored = "(select student_id from shoresh_student_tutors where email = 'tu@x.org')";
  assert.equal((await q('select name from shoresh_students where id = ' + tutored))[0].name, 'Levi <b>Yitzchok</b>');
  assert.equal((await q("select data->>'name' n from shoresh_docs where path = 'progress/' || " + tutored))[0].n,
    'Levi <b>Yitzchok</b>', 'his saved record too');
  await q("update shoresh_students set name = 'Levi' where id = " + tutored);
  await q("update shoresh_docs set data = jsonb_set(data, '{name}', '\"Levi\"') where path = 'progress/' || " + tutored);
  // the admin's own name, on My account
  await press(p, 'Close');
  await press(p, 'My account');
  await press(p, 'Change');
  await p.locator('.n-acct').getByLabel('Name', { exact: true }).fill('Rabbi Admin Senior');
  await press(p, 'Save');
  await p.locator('.n-acct').getByText('Rabbi Admin Senior').waitFor();
  assert.equal((await q("select name from shoresh_staff where email = 'admin@x.org'"))[0].name, 'Rabbi Admin Senior');
  await q("update shoresh_staff set name = 'Rabbi Admin' where email = 'admin@x.org'");
  // he cannot take away his own admin
  await openPerson(p, 'admin@x.org');
  assert.ok(await panel(p).getByLabel(/^Admin/).isDisabled());
  assert.equal(await panel(p).getByRole('button', { name: 'Remove from staff' }).count(), 0);
  await press(p, 'Close');
  // a changed email keeps the tutor's boys and the teacher's class
  for (const [was, now] of [['tu@x.org', 'tu9@x.org'], ['tu9@x.org', 'tu@x.org'], ['t1@x.org', 't9@x.org'], ['t9@x.org', 't1@x.org']]) {
    await openPerson(p, was);
    await panel(p).getByLabel(/^Email/).fill(now);
    await press(p, 'Save');
    await panel(p).getByText('Send this so they can get in').waitFor();
    assert.equal((await q('select (select count(*) from shoresh_student_tutors where email = $1)::int + (select count(*) from shoresh_class_teachers where email = $1)::int n', [now]))[0].n, 1, now);
    assert.equal((await q('select count(*)::int n from shoresh_staff where email = $1', [was]))[0].n, 0);
    await press(p, 'Close');
  }
  // a second teacher on א-ב, then off the staff again
  await press(p, '+ Add a person');
  await panel(p).getByLabel('Name', { exact: true }).fill('Rabbi Two');
  await panel(p).getByLabel(/^Email/).fill('t2@x.org');
  await panel(p).getByLabel('Teaches a class').check();
  await panel(p).getByRole('button', { name: 'א-ב' }).click();
  await press(p, 'Save');
  await panel(p).getByText('Send this so they can get in').waitFor();
  assert.equal((await q("select count(*)::int n from shoresh_class_teachers where email = 't2@x.org' and name = 'Rabbi Two'"))[0].n, 1);
  await press(p, 'Close');
  // off the class, from the class page: he stays on the list, marked
  await openClass(p, 'א-ב');
  await press(p, 'Change teachers');
  await p.locator('.n-box').getByRole('button', { name: 'Rabbi Two' }).click();
  await press(p, 'Save');
  await p.getByText('No teacher yet').waitFor();
  assert.equal((await q("select count(*)::int n from shoresh_class_teachers where email = 't2@x.org'"))[0].n, 0);
  await openPerson(p, 'Rabbi Two');
  await press(p, 'Remove from staff');
  await press(p, 'Yes, remove');
  await p.locator('.n-toast', { hasText: 'Removed' }).waitFor();
  assert.equal((await q("select count(*)::int n from shoresh_staff where email = 't2@x.org'"))[0].n, 0);
  assert.deepEqual(p.errors, []);
});

test('an admin makes a principal of a grade; he manages its boys and nothing more', { skip }, async () => {
  await q("insert into shoresh_classes (name) values ('ב-א')");
  await q("insert into shoresh_students (id, name, class_id) select 'beis1', 'Beis Boy', id from shoresh_classes where name = 'ב-א'");
  await q("insert into shoresh_docs (path, coll, data) values ('progress/beis1', 'progress', '{\"id\":\"beis1\",\"name\":\"Beis Boy\"}')");
  const a = await as('admin@x.org');
  await a.locator('.n-bar').getByRole('button', { name: 'Staff', exact: true }).click();
  await press(a, '+ Add a person');
  await panel(a).getByLabel('Name', { exact: true }).fill('Rabbi Principal');
  await panel(a).getByLabel(/^Email/).fill('pr@x.org');
  await panel(a).getByLabel(/^Principal/).check();
  await press(a, 'Save');
  await a.getByText('Pick at least one grade').waitFor();
  await panel(a).getByRole('button', { name: 'Grade 1', exact: true }).click();
  await press(a, 'Save');
  await panel(a).getByText('Send this so they can get in').waitFor();
  assert.deepEqual(await q('select email, grade from shoresh_principals'), [{ email: 'pr@x.org', grade: 'א' }]);
  await press(a, 'Close');
  await a.locator('.n-chip', { hasText: 'Principals' }).click();
  assert.equal(await a.locator('.n-ppl').count(), 1);
  assert.match(await a.locator('.n-ppl').innerText(), /Principal of Grade 1/);

  const p = await as('pr@x.org');
  assert.deepEqual((await p.locator('.n-tile b').allTextContents()), ['א-א', 'א-ב'], 'every class of his grade, and only those');
  assert.equal(await p.getByRole('button', { name: '+ New class' }).count(), 0);
  assert.equal(await p.locator('.n-bar').getByRole('button', { name: 'Staff', exact: true }).count(), 0);
  const find = p.getByLabel('Find any student');
  await find.pressSequentially('b');
  assert.equal(await p.locator('.n-res button').count(), 0, 'neither a boy of another grade nor the staff');
  await find.fill('lev');
  await p.locator('.n-res button', { hasText: 'Levi' }).click();
  await panel(p).waitFor();
  await press(p, 'Set a PIN');
  await panel(p).getByLabel('New PIN, 4 numbers').fill('2468');
  await press(p, 'Save');
  await panel(p).locator('.n-bigpin', { hasText: '2468' }).waitFor();
  await press(p, 'Fix the name');
  await panel(p).getByLabel('Name', { exact: true }).fill('Levi K');
  await panel(p).getByRole('button', { name: 'Save' }).click();
  await panel(p).locator('h2', { hasText: 'Levi K' }).waitFor();
  assert.equal((await q("select data->>'name' n from shoresh_docs d join shoresh_students s on d.path = 'progress/' || s.id where s.name = 'Levi K'"))[0].n, 'Levi K');
  assert.deepEqual(await panel(p).locator('#nx-mv option').allTextContents(), ['א-א', 'א-ב'], 'he can move him only inside the grade');
  await press(p, 'Close');
  for (const n of ['Change teachers', 'Rename class']) assert.equal(await p.getByRole('button', { name: n }).count(), 0, n);
  await press(p, '‹ All classes');
  await p.locator('.n-tile').first().waitFor();
  assert.deepEqual(p.errors, []);

  // the second grade added, then principal taken off again
  await openPerson(a, 'Rabbi Principal');
  await panel(a).getByRole('button', { name: 'Grade 2', exact: true }).click();
  await press(a, 'Save');
  await a.locator('.n-ppl', { hasText: 'Principal of Grade 1, Grade 2' }).waitFor();
  await p.reload();
  await p.locator('.n-tile').nth(2).waitFor();
  assert.deepEqual((await p.locator('.n-tile b').allTextContents()), ['א-א', 'א-ב', 'ב-א']);
  await openPerson(a, 'Rabbi Principal');
  await press(a, 'Remove from staff');
  await press(a, 'Yes, remove');
  await a.locator('.n-toast', { hasText: 'Removed' }).waitFor();
  assert.equal((await q('select count(*)::int n from shoresh_principals'))[0].n, 0);
  await p.reload();
  await p.getByText('not on the staff list').waitFor();
  assert.deepEqual(a.errors, []);
  await q("update shoresh_docs set data = jsonb_set(data, '{name}', '\"Levi\"') where path = 'progress/' || (select id from shoresh_students where name = 'Levi K')");
  await q("update shoresh_students set pin_hash = null, pin_shown = null where name = 'Levi'");
  await q("delete from shoresh_students where id = 'beis1'");
  await q("delete from shoresh_classes where name = 'ב-א'");
});

test('a site where supabase-principals.sql was not run yet works as before', { skip }, async () => {
  await q('alter table shoresh_principals rename to shoresh_principals_away');
  try {
    const p = await as('admin@x.org');
    await openPerson(p, 'Rabbi Teacher');
    assert.equal(await panel(p).getByLabel(/^Principal/).count(), 0, 'the choice is not offered');
    await press(p, 'Save');
    await p.locator('.n-toast', { hasText: 'Saved' }).waitFor();
    assert.equal(await p.locator('.n-err:not(:empty)').count(), 0);
    assert.deepEqual(p.errors, []);
  } finally { await q('alter table shoresh_principals_away rename to shoresh_principals'); }
});

test('the staff list: what each person does starts in the same place on every line', { skip }, async () => {
  const p = await as('admin@x.org');
  await p.locator('.n-bar').getByRole('button', { name: 'Staff', exact: true }).click();
  await p.locator('.n-ppl').first().waitFor();
  const lefts = await p.locator('.n-jobs').evaluateAll(e => e.map(x => x.firstElementChild.getBoundingClientRect().left));
  assert.ok(lefts.length >= 3);
  assert.equal(new Set(lefts).size, 1, lefts.join());
});

test('the class page shows the level each boy has reached, and nobody can pick it', { skip }, async () => {
  const id = (await q("select id from shoresh_students where name = 'Moshe'"))[0].id;
  const was = (await q("select data from shoresh_docs where path = 'progress/' || $1", [id]))[0].data;
  // the test placed him: words level 3, shoroshim level 2; a level picked by
  // hand before (binyanim 2) still counts, so nobody is moved down
  await q("update shoresh_docs set data = data || $2::jsonb where path = 'progress/' || $1",
    [id, JSON.stringify({ placed: '2026-12-01', unl: { words: 2, roots: 1 } })]);
  await q("insert into shoresh_docs (path, coll, data) values ('levels/' || $1, 'levels', '{\"binyan\":1}')", [id]);
  const levels = p => row(p, 'Moshe').locator('.n-lv').evaluateAll(e => e.map(x => x.firstChild.textContent).join());
  for (const who of ['admin@x.org', 't1@x.org']) {
    const p = await as(who);
    if (who === 'admin@x.org') await openClass(p, 'א-א');
    assert.deepEqual(await p.locator('.n-table th').allTextContents(),
      ['Name', 'PIN', 'Words', 'Shoroshim', 'Prefixes & endings', 'Person & tense', 'Binyanim', 'Stop signs']);
    assert.equal(await levels(p), '3,2,1,1,2,1');
    // he masters every word of level 3: the page moves him to level 4
    await p.evaluate(sid => { const l = learners.find(x => x.id === sid); l.skills = l.skills || {};
      VSETS[2].words.forEach(w => { l.skills['w_' + w.k] = { a: 4, c: 4, st: 4, m: true }; }); render(); }, id);
    assert.equal(await levels(p), '4,2,1,1,2,1');
    // the only lists to choose from are his class and his tutor (an admin's)
    await openBoy(p, 'Moshe');
    assert.equal(await panel(p).locator('.n-lvl').locator('select, input, button').count(), 0);
    assert.deepEqual(await panel(p).locator('select').evaluateAll(e => e.map(x => x.id)), who === 'admin@x.org' ? ['nx-mv', 'nx-tu'] : []);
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
  await p.getByText('not on the staff list').waitFor();
  assert.equal(await p.locator('.n-table, .n-tile').count(), 0);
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
  await p.locator('.n-table').waitFor();
  await p.waitForTimeout(1200);
  assert.deepEqual(await names(p), ['Moshe']);
  assert.deepEqual(await p.evaluate(() => learners.map(l => l.name)), ['Moshe']);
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
// no code to type: he taps his class, then his name, then his PIN
const tapClass = async (p, name) => {
  await press(p, /^I'm a student/);
  await p.locator('.n-tile', { hasText: name }).click();
};
const tapName = (p, name) => p.locator('.n-nm', { hasText: name }).click();
const typePin = async (p, pin) => { for (const d of pin) await p.locator('.n-keys').getByRole('button', { name: d, exact: true }).click(); };
let boy;   // the boy's computer, kept across the next tests

test("the teacher sets his boy's PIN on the class page", { skip }, async () => {
  const p = await as('t1@x.org');
  assert.match(await row(p, 'Moshe').innerText(), /No PIN/);
  await openBoy(p, 'Moshe');
  await press(p, 'Set a PIN');
  assert.equal(await panel(p).getByLabel('New PIN, 4 numbers').inputValue(), '', 'he types it by hand');
  await panel(p).getByLabel('New PIN, 4 numbers').fill('43');
  await press(p, 'Save');
  await panel(p).getByText('A PIN is 4 numbers.').waitFor();
  await panel(p).getByLabel('New PIN, 4 numbers').fill('4321');
  await press(p, 'Save');
  await panel(p).locator('.n-bigpin', { hasText: '4321' }).waitFor();
  assert.equal((await q("select has_pin from shoresh_students where name = 'Moshe'"))[0].has_pin, true);
  await p.keyboard.press('Escape');
  assert.equal(await panel(p).count(), 0, 'Escape closes the panel');
  assert.match(await row(p, 'Moshe').innerText(), /4321/, 'and he can read it, to remind the boy');
  assert.deepEqual(p.errors, []);
});

test('a boy signs in by tapping his class, his name, and his PIN - no code', { skip }, async () => {
  boy = await fresh();
  await boy.getByText("I'm a student").waitFor();
  assert.equal(await boy.getByLabel('Class code').count(), 0, 'no code to remember');
  assert.equal(await boy.locator('input').count(), 0, 'the staff sign-in waits behind its button');
  await tapClass(boy, 'א-א');
  await boy.locator('.n-nm').first().waitFor();
  assert.deepEqual(await boy.locator('.n-nm').allTextContents(), ['Moshe'], 'only the boys of that class');
  await tapName(boy, 'Moshe');
  await typePin(boy, '1111');
  await boy.getByText('Not right, try again.').waitFor();
  await boy.keyboard.type('4321');   // the keyboard works too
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
  await press(boy, /^I'm a student/);
  await boy.locator('.n-nm').first().waitFor();
  assert.deepEqual(await boy.locator('.n-nm').allTextContents(), ['Moshe'],
    'the computer remembers his class, but he needs his PIN again');
  assert.equal(await boy.locator('.tab').count() > 0 && await boy.locator('.hname').count(), 0);
  assert.deepEqual(boy.errors, []);
});

test('5 wrong PINs lock him out until his teacher unlocks him', { skip }, async () => {
  const p = await fresh();
  await tapClass(p, 'א-א');
  await tapName(p, 'Moshe');
  for (const want of ['Not right, try again.', 'Not right, try again.', 'Not right. 2 tries left.', 'Not right. 1 try left.']) {
    await typePin(p, '0000');
    await p.getByText(want).waitFor();
  }
  await typePin(p, '0000');
  await p.getByText('Too many wrong tries. Wait 15 minutes, or ask your teacher.').waitFor();
  await typePin(p, '4321');
  await p.getByText('Too many wrong tries. Wait 15 minutes, or ask your teacher.').waitFor();
  assert.equal(await p.locator('.hname').count(), 0, 'even the right PIN waits');
  // his teacher unlocks him from the class page
  const t = await as('t1@x.org');
  await row(t, 'Moshe').getByText('Locked').waitFor();
  await openBoy(t, 'Moshe');
  await press(t, 'Unlock now');
  await t.locator('.n-toast', { hasText: 'Unlocked' }).waitFor();
  assert.equal(await row(t, 'Moshe').getByText('Locked').count(), 0);
  await typePin(p, '4321');
  await inApp(p, { timeout: 15000 });
  assert.match(await p.locator('.hname').innerText(), /Moshe/);
  assert.deepEqual(p.errors, []); assert.deepEqual(t.errors, []);
});

test('a boy with no PIN yet is told to ask his teacher', { skip }, async () => {
  const p = await fresh();
  await tapClass(p, 'א-ב');
  await tapName(p, 'Levi');
  await typePin(p, '0000');
  await p.getByText("Your teacher hasn't made a PIN for you yet.").waitFor();
  // Back goes to the names, then to the classes, then to the first screen;
  // the phone's own Back button does the same
  await press(p, /Back/);
  await p.locator('.n-nm', { hasText: 'Levi' }).waitFor();
  await p.goBack();
  await p.locator('h2', { hasText: 'Which class' }).waitFor();
  await p.goBack();
  await p.getByText('Who are you?').waitFor();
  assert.deepEqual(p.errors, []);
});

test('the staff sign-in: one for everybody, with an eye on the password', { skip }, async () => {
  const p = await fresh();
  await p.evaluate(() => localStorage.setItem('test_pw', 'secret12'));
  await press(p, /^I'm staff/);
  await p.getByLabel('Email').fill('t1@x.org');
  const pw = p.getByLabel('Password', { exact: true });
  await pw.fill('wrong');
  assert.equal(await pw.getAttribute('type'), 'password');
  await press(p, 'Show');
  assert.equal(await pw.getAttribute('type'), 'text');
  await press(p, 'Hide');
  assert.equal(await pw.getAttribute('type'), 'password');
  await press(p, 'Sign in');
  await p.getByText('Email or password is not right.').waitFor();
  assert.equal(await p.getByLabel('Email').inputValue(), 't1@x.org', 'nothing typed is lost');
  await pw.fill('secret12');
  await pw.press('Enter');
  await row(p, 'Moshe').waitFor();
  assert.deepEqual(p.errors, []);
});

test('no connection for a moment: the student button stays, and "Try again" works', { skip }, async () => {
  const p = await fresh();
  let down = true;
  await p.route('**/__pg', r => down ? r.abort() : r.continue());
  await p.reload();
  await press(p, /^I'm a student/);
  await p.getByText("That didn't work. Try again.").waitFor();
  down = false;
  await press(p, 'Try again');
  await p.locator('.n-nm, .n-tile').first().waitFor();
  assert.deepEqual(p.errors, []);
});

test('the first time: an emailed link', { skip }, async () => {
  const p = await fresh();
  await press(p, /^I'm staff/);
  await p.getByLabel('Email').fill('t1@x.org');
  await press(p, /^First time here/);
  assert.equal(await p.getByLabel(/email the school has/).inputValue(), 't1@x.org');
  await press(p, 'Email me a link');
  await p.getByText('Check your email').waitFor();
  assert.equal(await p.evaluate(() => localStorage.getItem('test_mail')), 't1@x.org');
  // the link brings him in, and the only thing on the screen is a new password
  await p.evaluate(() => localStorage.setItem('test_who', 't1@x.org'));
  await p.goto(srv.url + '#type=magiclink');
  await p.reload();
  await p.getByText('Choose a password').waitFor();
  await p.getByLabel('New password').fill('longenough');
  await p.getByLabel('Type it again').fill('different1');
  await press(p, 'Save and go in');
  await p.getByText('The two are not the same.').waitFor();
  await p.getByLabel('Type it again').fill('longenough');
  await press(p, 'Save and go in');
  await row(p, 'Moshe').waitFor();
  assert.equal(await p.evaluate(() => localStorage.getItem('test_pw')), 'longenough');
  assert.deepEqual(p.errors, []);
});

test('coming back from a boy\'s page asks for the password, also after a reload', { skip }, async () => {
  const p = await as('t1@x.org', 'secret12');
  await openBoy(p, 'Moshe');   // no password up to here
  await press(p, 'Learn with him');
  await inApp(p);
  await p.locator('#setbtn').click();
  assert.equal(await p.locator('#setaccount').count(), 0, 'a boy sitting here cannot open the teacher\'s account');
  await p.locator('#setswitch').click();
  await p.getByLabel('Your password').waitFor();
  assert.equal(await p.locator('.n-table').count(), 0);
  await p.reload();
  await p.getByLabel('Your password').waitFor();
  await p.getByLabel('Your password').fill('nope');
  await press(p, 'Go back');
  await p.getByText('Not right, try again.').waitFor();
  await p.getByLabel('Your password').fill('secret12');
  await press(p, 'Go back');
  await row(p, 'Moshe').waitFor();
  await p.reload();
  await row(p, 'Moshe').waitFor();   // and it is not asked again
  assert.deepEqual(p.errors, []);
});

test('My account: an eye on both boxes, and the old password first', { skip }, async () => {
  const p = await as('t1@x.org', 'secret12');
  await press(p, 'My account');
  await p.locator('.n-sec', { hasText: 'Password' }).getByRole('button', { name: 'Change' }).click();
  assert.equal(await p.getByRole('button', { name: 'Show', exact: true }).count(), 2);
  await p.getByLabel('Current password').fill('nope');
  await p.getByLabel('New password').fill('brandnew1');
  await press(p, 'Save new password');
  await p.getByText('The current password is not right.').waitFor();
  assert.equal(await p.getByLabel('New password').inputValue(), 'brandnew1');
  await p.getByLabel('Current password').fill('secret12');
  await press(p, 'Save new password');
  await p.getByText('Saved. From now on').waitFor();
  assert.equal(await p.evaluate(() => localStorage.getItem('test_pw')), 'brandnew1');
  assert.deepEqual(p.errors, []);
});

test('My account: a password made outside the site is known too', { skip }, async () => {
  const p = await as('t1@x.org', 'secret12');
  const sec = p.locator('.n-sec', { hasText: 'Password' });
  await p.evaluate(() => localStorage.setItem('test_how', 'password'));
  await p.reload();
  await press(p, 'My account');
  await sec.getByText('Saved', { exact: true }).waitFor();
  await sec.getByRole('button', { name: 'Change' }).click();
  await p.getByLabel('Current password').waitFor();
  // came in by an emailed link: the site cannot tell, and does not claim to
  await p.evaluate(() => localStorage.setItem('test_how', 'otp'));
  await p.reload();
  await press(p, 'My account');
  await sec.getByRole('button', { name: 'Set a new password' }).waitFor();
  assert.equal(await sec.getByText(/None yet|Saved/).count(), 0);
  assert.deepEqual(p.errors, []);
});

test('a big school: the classes page stays short, and anyone is found by name', { skip }, async () => {
  await q(`insert into shoresh_students (id, name, class_id)
    select 'big' || g, 'Boy ' || g, (select id from shoresh_classes where name = 'א-ב') from generate_series(1, 35) g`);
  await q(`insert into shoresh_docs (path, coll, data)
    select 'progress/big' || g, 'progress', jsonb_build_object('id', 'big' || g, 'name', 'Boy ' || g) from generate_series(1, 35) g`);
  const p = await as('admin@x.org');
  assert.equal(await p.locator('.n-table').count(), 0, 'no wall of names before a class is picked');
  const tile = p.locator('.n-tile', { hasText: 'א-ב' });
  assert.match(await tile.innerText(), /36 students/);
  assert.match(await tile.innerText(), /36 without a PIN/);
  const find = p.getByLabel('Find any student or staff member');
  await find.pressSequentially('Boy 12');
  assert.equal(await find.inputValue(), 'Boy 12', 'nothing typed is lost');
  assert.equal(await p.locator('.n-res button').count(), 1);
  await p.locator('.n-res button').click();
  assert.equal(await panel(p).locator('h2').innerText(), 'Boy 12');
  assert.equal((await names(p)).length, 36, 'with his class behind it');
  assert.ok(!(await names(p)).includes('Moshe'), 'and only his class');
  assert.deepEqual(p.errors, []);
});

test('a teacher signs out from settings, from inside the app', { skip }, async () => {
  const p = await as('t1@x.org');
  await openBoy(p, 'Moshe');
  await press(p, 'Learn with him');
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

test('the testers\' names are never sent to a boy\'s computer', { skip }, async () => {
  const p = await fresh();
  await press(p, /^I'm a student/);
  await p.locator('.n-tile').first().waitFor();
  const school = await p.evaluate(async () => (await SHORESH_AUTH.school()).data.map(c => c.name));
  assert.ok(!school.includes('Class 1'), 'a class without a grade is not on the list a boy\'s computer gets');
  assert.equal(await p.locator('.n-tile', { hasText: 'Class 1' }).count(), 0);
  assert.deepEqual(p.errors, []);
});
