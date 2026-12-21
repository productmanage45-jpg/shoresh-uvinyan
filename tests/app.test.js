// The automatic checker. It opens the app in a real (headless) browser, the
// way a tutor would, and checks that:
//   - every tab and every game opens without an error, in Yiddish and English;
//   - a boy's answers are saved and are still there after a reload;
//   - when the same boy is open on two computers, both computers' work is kept;
//   - the rules for combining two copies of a record do what they promise.
// Run it with:  npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { start } = require('./server');

const FAKE_SB = fs.readFileSync(path.join(__dirname, 'fake-supabase.js'), 'utf8');
let browser, srv;

before(async () => {
  srv = await start();
  /* CHROME_PATH lets the tests use a browser that is already installed */
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
});
after(async () => { await browser.close(); srv.close(); });

const db = async (op, body) =>
  (await fetch(srv.url + '__db/' + op, { method: 'POST', body: JSON.stringify(body || {}) })).json();

async function seed(name = 'Moshe', id = 'tA') {
  await db('reset');
  await db('put', { path: 'progress/' + id, coll: 'progress',
    data: { name, skills: {}, pts: 0, updated: '2026-01-01T00:00:00Z' } });
}

/* one "computer": its own browser profile, so its own local storage */
async function computer({ lang = 'yi' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  page.errors = []; page.warnings = [];
  await page.addInitScript(l => {
    localStorage.setItem('sb_lang', l);
    localStorage.setItem('sb_guided', 'true');   /* skip the guided tour */
  }, lang);
  await page.route(/cdn\.jsdelivr\.net.*supabase/, r => r.fulfill({ contentType: 'text/javascript', body: FAKE_SB }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'warning') page.warnings.push(m.text()); });
  return page;
}

async function openStudent(page, name = 'Moshe') {
  await page.goto(srv.url);
  await page.getByText(name).first().click();
  await page.locator('.tab').first().waitFor();
  await page.waitForTimeout(500);
}

/* start the words drill and answer n questions (right or wrong, it counts) */
async function startDrill(page) {
  await page.getByText('הויב אָן').first().click();
  await page.locator('.optbtn').first().waitFor();
}
async function answer(page, n) {
  for (let i = 0; i < n; i++) {
    await page.locator('.optbtn:not([disabled])').first().click();
    await page.getByText('טשעקן').click();
    await page.waitForTimeout(1200);
    const next = page.locator('.fbbtn:not([disabled])');
    if (await next.count()) { await next.first().click(); await page.waitForTimeout(400); }
    await page.locator('.optbtn:not([disabled])').first().waitFor();
  }
}
const attempts = skills => Object.values(skills || {}).reduce((s, x) => s + (x.a || 0), 0);
/* count only the answers given on this computer (not work taken in from the other) */
const countOwn = page => page.evaluate(() => {
  const tot = () => Object.values(rec.skills).reduce((s, x) => s + (x.a || 0), 0);
  window.__own = 0;
  const orig = window.mark;
  window.mark = function () { const b = tot(); const out = orig.apply(this, arguments); window.__own += tot() - b; return out; };
});
const own = page => page.evaluate(() => window.__own);
const onScreen = page => page.evaluate(() => Object.values(rec.skills).reduce((s, x) => s + (x.a || 0), 0));
const saved = async (id = 'tA') => (await db('all'))['progress/' + id].data;
async function waitForSave(page) {
  /* saves go out 0.6s after the last answer */
  await page.waitForTimeout(1500);
  await page.evaluate(() => store.saveQ);
}
function noErrors(page) {
  assert.deepEqual(page.errors, [], 'the page reported errors');
  assert.deepEqual(page.warnings.filter(w => /is not saved/.test(w)), [], 'a learner field is not being saved');
}

for (const lang of ['yi', 'en']) {
  test(`every tab opens without an error (${lang})`, async () => {
    await seed();
    const page = await computer({ lang });
    await openStudent(page);
    const tabs = await page.locator('.tab').count();
    assert.ok(tabs >= 8, 'expected the tabs to be there, found ' + tabs);
    for (let i = 0; i < tabs; i++) {
      await page.locator('.tab').nth(i).click();
      await page.waitForTimeout(700);
      const text = await page.locator('#wrap').innerText();
      assert.ok(text.trim().length > 20, `tab ${i} looks empty`);
    }
    await page.locator('#setbtn').click();
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.locator('#guidebtn').click();
    await page.waitForTimeout(400);
    noErrors(page);
    await page.context().close();
  });
}

test('every game opens without an error', async () => {
  await seed();
  const page = await computer();
  const toGames = async () => {
    await openStudent(page);
    await page.locator('.tab').first().click();
    await page.locator('.pbtn').first().waitFor();
  };
  await toGames();
  const topics = await page.locator('.pbtn').count();
  let opened = 0;
  for (let t = 0; t < Math.min(topics, 5); t++) {
    await toGames();
    await page.locator('.pbtn').nth(t).click();
    await page.waitForTimeout(300);
    const games = await page.locator('.gtile').count();
    for (let g = 0; g < games; g++) {
      await toGames();
      await page.locator('.pbtn').nth(t).click();
      await page.waitForTimeout(300);
      await page.locator('.gtile').nth(g).click();
      await page.waitForTimeout(1500);
      opened++;
    }
  }
  assert.ok(opened >= 4, 'expected to open some games, opened ' + opened);
  noErrors(page);
  await page.context().close();
});

test("a boy's answers are saved and still there after a reload", async () => {
  await seed();
  const page = await computer();
  await openStudent(page);
  await startDrill(page);
  await answer(page, 3);
  await waitForSave(page);
  const mine = await onScreen(page);
  assert.ok(mine >= 3, 'answers were not counted');
  assert.equal(attempts((await saved()).skills), mine, 'the saved record does not match the screen');
  await openStudent(page);
  assert.equal(await onScreen(page), mine, 'progress was lost on reload');
  noErrors(page);
  await page.context().close();
});

test('the same boy on two computers: both computers\' work is kept', async () => {
  await seed();
  const A = await computer(), B = await computer();
  await openStudent(A); await openStudent(B);
  await startDrill(A); await startDrill(B);
  await countOwn(A); await countOwn(B);

  await answer(A, 2); await waitForSave(A);
  assert.ok(await own(A) >= 1);
  assert.equal(attempts((await saved()).skills), await own(A));

  /* B never saw A's work; before the fix, B's save wiped it out */
  await answer(B, 3); await waitForSave(B);
  assert.ok(await own(B) >= 1);
  assert.equal(attempts((await saved()).skills), (await own(A)) + (await own(B)), "one computer's work was lost");
  assert.equal(await onScreen(B), (await own(A)) + (await own(B)), "B's screen should now include A's work");

  /* and A, saving again, keeps B's work */
  await answer(A, 1); await waitForSave(A);
  assert.equal(attempts((await saved()).skills), (await own(A)) + (await own(B)));
  assert.equal(await onScreen(A), (await own(A)) + (await own(B)));
  noErrors(A); noErrors(B);
  await A.context().close(); await B.context().close();
});

test('the rules for combining two copies of a record', async () => {
  await seed();
  const page = await computer();
  await page.goto(srv.url);
  await page.waitForFunction(() => typeof mergeSaved === 'function');
  const r = await page.evaluate(() => {
    const sk = (a, c) => ({ a, c, st: 0, m: false });
    const base = { name: 'Moshe', pts: 10, skills: { w_1: sk(5, 4) }, hw: { x: 3 }, md: { m1: '2026-12-01' },
                   unl: { w: 4 }, bestStreak: 2, pin: '' };
    const mine = { name: 'Moshe', pts: 30, skills: { w_1: sk(8, 6) }, hw: { x: 5 }, md: { m1: '2026-12-01' },
                   unl: { w: 2 }, bestStreak: 6, pin: '1234' };          /* teacher set level down here */
    const stored = { name: 'Moshe K', pts: 15, skills: { w_1: sk(7, 5) }, hw: { x: 4 }, md: {},  /* a medal taken off there */
                   unl: { w: 4 }, bestStreak: 3, pin: '' };
    const m = mergeSaved(base, mine, stored);
    /* both computers answered the same word once: that is two answers, not one */
    const same = mergeSaved({ skills: { w_2: sk(0, 0) } }, { skills: { w_2: sk(1, 1) } }, { skills: { w_2: sk(1, 1) } });
    m.sameTwice = same.skills.w_2.a;
    const noBase = mergeSaved(null, mine, stored);
    return { m, noBase };
  });
  const { m, noBase } = r;
  assert.equal(m.pts, 35, 'points from both computers add up');
  assert.equal(m.skills.w_1.a, 10, 'attempts from both computers add up');   /* 7 + (8-5) */
  assert.equal(m.skills.w_1.c, 7);                                            /* 5 + (6-4) */
  assert.equal(m.sameTwice, 2, 'the same answer given on both computers counts twice');
  assert.equal(m.hw.x, 5, 'a bar never walks backwards');
  assert.equal(m.bestStreak, 6);
  assert.equal(m.unl.w, 2, 'a level the teacher set down stays down');
  assert.equal(m.pin, '1234', 'a change made only here stands');
  assert.equal(m.name, 'Moshe K', 'a change made only there stands');
  assert.equal(m.md.m1, undefined, 'a medal taken off there stays off');
  /* with no record of what was seen before, never count anything twice */
  assert.equal(noBase.skills.w_1.a, 8);
  assert.equal(noBase.pts, 30);
  noErrors(page);
  await page.context().close();
});

test('the space bar presses Check, then Next, and never skips a question', async () => {
  await seed();
  const page = await computer();
  await openStudent(page);
  await startDrill(page);
  const counter = () => page.locator('#lct').textContent();
  for (let i = 0; i < 3; i++) {
    const before = await counter();
    const t0 = await onScreen(page);
    await page.locator('.optbtn:not([disabled])').first().click();
    await page.keyboard.press('Space');                 /* Check */
    await page.waitForTimeout(300);
    assert.equal(await onScreen(page), t0 + 1, 'Space should check the answer exactly once');
    await page.keyboard.press('Space');                 /* Next */
    await page.waitForTimeout(800);
    const [a] = before.split('/').map(Number), [b] = (await counter()).split('/').map(Number);
    assert.equal(b, a + 1, 'Space should move on to the very next question');
    await page.locator('.optbtn:not([disabled])').first().waitFor();
  }
  noErrors(page);
  await page.context().close();
});

test('no leftover merge markers in the site files', () => {
  // a stray "=======" from combining two people's changes once made the
  // browser skip a style rule, and the stop-signs line ran off the screen
  const files = ['index.html', 'shim.js', ...fs.readdirSync(path.join(__dirname, '..', 'css')).map(f => 'css/' + f),
    ...fs.readdirSync(path.join(__dirname, '..', 'js', 'app')).map(f => 'js/app/' + f)];
  for (const f of files) {
    const t = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.doesNotMatch(t, /^(<{7}|={7}|>{7})( |$)/m, f + ' has a leftover merge marker');
  }
});

test("the phone's Back button steps back inside the app, and home stops a game", async () => {
  await seed();
  const page = await computer({ lang: 'en' });
  await page.goto('about:blank');
  await openStudent(page);
  const where = () => page.evaluate(() => ({ home: atHome, game: !!G, set: setOpen }));
  const back = async () => { await page.goBack(); await page.waitForTimeout(300); };
  // a tab, then Back: home, still in the app
  await page.locator('.tab').nth(3).click();
  assert.equal(await page.evaluate(() => scrollY), 0, 'a tab opens at its top');
  await back();
  assert.equal((await where()).home, true);
  assert.ok(page.url().startsWith(srv.url), 'still in the app');
  // a game, then Back: the game stops, he is on the games shelf
  await page.locator('.tab').first().click();
  await page.locator('.gtile').first().click();
  await page.waitForTimeout(600);
  assert.equal((await where()).game, true);
  await back();
  assert.deepEqual(await where(), { home: false, game: false, set: false });
  // settings, then Back: just the sheet closes
  await page.locator('#setbtn').click();
  await back();
  assert.deepEqual(await where(), { home: false, game: false, set: false });
  // the home button stops a game rather than leaving it running behind
  await page.locator('.gtile').first().click();
  await page.waitForTimeout(600);
  await page.locator('#homebtn').click();
  assert.deepEqual(await where(), { home: true, game: false, set: false });
  // on the home screen, Back leaves the app as it always did
  await back();
  assert.equal(page.url(), 'about:blank');
  // (the test's own start-up script cannot reach storage on the blank page)
  assert.deepEqual(page.errors.filter(e => !/Access is denied for this document/.test(e)), []);
});

test('"Switch student" in settings closes settings and shows the student page', async () => {
  await seed();
  await db('put', { path: 'progress/tB', coll: 'progress', data: { name: 'Yossi', skills: {}, pts: 0 } });
  const page = await computer({ lang: 'en' });
  await openStudent(page);
  await page.locator('#setbtn').click();
  await page.locator('#setscrim #setswitch').click();
  await page.waitForTimeout(500);
  assert.equal(await page.locator('#setscrim').count(), 0, 'settings is closed');
  assert.equal(await page.evaluate(() => welcomed), false, 'on the student page');
  await page.getByText('Yossi').first().click();
  await page.locator('.tab').first().waitFor();
  assert.deepEqual(page.errors, []);
});

test('classes are sorted into grades by the letter their name starts with', async () => {
  const page = await computer({ lang: 'en' });
  await page.goto(srv.url);
  const r = await page.evaluate(() => byGrade([
    { name: 'ב-א · Rabbi A' }, { name: 'א-ב · Rabbi B' }, { name: 'Testers (admin)' }, { name: 'א-א · Rabbi C' },
  ]).map(x => [x.label, x.cls.map(c => clsParts(c.name)[0])]));
  assert.deepEqual(r, [['Grade 1', ['א-ב', 'א-א']], ['Grade 2', ['ב-א']], ['Admin', ['Testers (admin)']]]);
});

test('no two site files declare the same top-level name', () => {
  // the site's scripts share one global space, so a second "function fold"
  // in another file silently replaces the first - the rules tab broke that way
  const R = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/^http/.test(f));
  const seen = new Map(), dups = [];
  for (const f of files) {
    const t = fs.readFileSync(path.join(R, f), 'utf8');
    for (const m of t.matchAll(/^(?:function\s+([A-Za-z_$][\w$]*)|(?:let|const|var)\s+([A-Za-z_$][\w$]*))/gm)) {
      const n = m[1] || m[2];
      if (seen.has(n) && seen.get(n) !== f) dups.push(n + ': ' + seen.get(n) + ' and ' + f); else seen.set(n, f);
    }
  }
  assert.deepEqual(dups, []);
});

/* The coworker's notes, 2026-12-21: every drill is the same length, the stop
   signs come in the four traditional levels with stop-or-go last, the stop
   signs drill opens on its own page, and the rules page is in folders. */
test("every drill is 24 questions, and the stop signs are in four levels", async () => {
  await seed();
  const page = await computer({ lang: 'en' });
  await openStudent(page);
  const r = await page.evaluate(async () => {
    const o = {};
    buildMq(false); o.words = mq.length;
    shSel = [0]; dScope = 'r:all'; buildQueue(); o.shoresh = dq.length;
    fitShQueue(0); o.shFit = dq.length;
    buildAq(); o.affix = aq.length; buildVq(); o.verb = vq.length; buildBq(); o.bin = bq.length;
    loadChumash(); loadTrop();
    for (let i = 0; i < 200 && !(CH && TROPD); i++) await new Promise(r => setTimeout(r, 100));
    o.levels = TSETS.map(s => s.n + ':' + s.sg.join('+'));
    o.goLast = TSETS[TSETS.length - 1].ids[0];
    tpLvl.length = 0; tpLvl.push(0); tpBuild(); o.trop = tpQ.length;
    o.tropKinds = Array.from(new Set(tpQ.map(q => q.kind))).sort().join(',');
    atHome = false; subView = null; tpMode = 'drill'; view = V_TROP; o.page = lessonInfo().on;
    return o;
  });
  for (const k of ['words', 'shoresh', 'shFit', 'affix', 'verb', 'bin', 'trop'])
    assert.equal(r[k], 24, k + ' drill length');
  assert.deepEqual(r.levels.slice(0, 4), ['1:et', '2:sg+sl+zk+zg+tp', '3:rv+zr+pa+ys+tv', '4:gs+pz+tg+ml']);
  assert.equal(r.goLast, 't_go', 'stop or go is the last level');
  /* level 1 is only the esnachta: no "stop or go?" before every sign is known */
  assert.ok(!/go/.test(r.tropKinds), 'level 1 asked stop-or-go: ' + r.tropKinds);
  assert.equal(r.page, true, 'the stop signs drill opens on its own page');
  noErrors(page);
  await page.context().close();
});
