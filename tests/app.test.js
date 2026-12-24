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
async function openStudent(page, name = 'Moshe') {
  await page.goto(srv.url);
  await page.getByText(name).first().click();
  await inApp(page);
  await page.waitForTimeout(500);
}

/* start the words drill and answer n questions (right or wrong, it counts) */
async function startDrill(page) {
  await tabFor(page, 10).click();
  await page.locator('.pp-t[data-v="1"]').click();
  await page.getByText('הויב אָן').first().click();
  await page.locator('.btn', { hasText: 'הויב אָן' }).first().click();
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
/* the top tab for section v. The sections he practises by themselves are tiles
   on the Practice page. */
const tabFor = (page, v) => page.locator(`#tabs .tab[data-v="${v}"]`).first();
function noErrors(page) {
  assert.deepEqual(page.errors, [], 'the page reported errors');
  assert.deepEqual(page.warnings.filter(w => /is not saved/.test(w)), [], 'a learner field is not being saved');
}

for (const lang of ['yi', 'en']) {
  test(`reaching the daily goal only offers to carry on (${lang})`, async () => {
    await seed();
    const page = await computer({ lang });
    await openStudent(page);
    await page.evaluate(() => { const ss = sessLoad(); ss.n = GOAL_N; ss.shown = false; lsSet('sess', ss); sessShow(); });
    const box = page.locator('#mwscrim .gdone');
    await box.waitFor();
    assert.deepEqual(await box.locator('button').allTextContents(), [await page.evaluate(() => tr().mdGo)]);
    assert.doesNotMatch(await box.innerText(), /enough|גענוג|געענדיגט/i);
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${lang}.png` });
    await box.locator('button').click();
    assert.equal(await page.locator('#mwscrim').count(), 0, 'the box closes');
    noErrors(page);
    await page.context().close();
  });
}

for (const lang of ['yi', 'en']) {
  test(`the dots stand centred under every medal, clear of it (${lang})`, async () => {
    await seed();
    const page = await computer({ lang });
    await openStudent(page);
    await page.evaluate(() => {
      rec.md = {}; MEDALS.forEach((m, i) => { if (i % 2) rec.md[m.id] = today(); });
      atHome = false; subView = 'badges'; render();
    });
    await page.locator('.med .mdimg').first().waitFor();
    const all = await page.evaluate(() => [...document.querySelectorAll('.mdc.dots')].map(d => {
      const m = (d.querySelector('.mdimg') || d).getBoundingClientRect();
      const i = [...d.querySelectorAll('.mpip i')].map(x => x.getBoundingClientRect());
      const mid = i[1].left + i[1].width / 2;
      return { off: Math.abs(mid - (m.left + m.width / 2)), gap: i[0].top - m.bottom };
    }));
    assert.ok(all.length > 50, 'expected the whole wall, found ' + all.length);
    assert.deepEqual(all.filter(x => x.off > 0.6 || x.gap < 3), []);
    noErrors(page);
    await page.context().close();
  });
}

for (const lang of ['yi', 'en']) {
  test(`every tab opens without an error (${lang})`, async () => {
    await seed();
    const page = await computer({ lang });
    await openStudent(page);
    await page.evaluate(() => { rec.pa = { l: 45 }; goHome(); });
    const tabs = await page.locator('#tabs .tab').count();
    assert.ok(tabs >= 4, 'expected the tabs to be there, found ' + tabs);
    let seen = 0;
    for (let i = 0; i < tabs; i++) {
      await page.locator('#tabs .tab').nth(i).click();
      await page.waitForTimeout(700);
      const text = await page.locator('#wrap').innerText();
      assert.ok(text.trim().length > 20, `tab ${i} looks empty`);
      seen++;
      // the Practice page has a tile for every section; all of them once he is far along
      const inner = await page.locator('.pp-t').count();
      for (let j = 0; j < inner; j++) {
        await page.locator('.pp-t').nth(j).click();
        await page.waitForTimeout(700);
        const t2 = await page.locator('#wrap').innerText();
        assert.ok(t2.trim().length > 20, `tab ${i}, section ${j} looks empty`);
        await tabFor(page, 10).click();
        seen++;
      }
    }
    assert.ok(seen >= 10, 'expected every section to be reached, reached ' + seen);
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
    await page.evaluate(() => { rec.pa = { l: 45 }; goHome(); });
    await tabFor(page, 5).click();
    await page.locator('.pbtn').first().waitFor();
  };
  await toGames();
  const topics = await page.locator('.pbtn').count();
  let opened = 0;
  for (let t = 0; t < Math.min(topics, 6); t++) {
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
  assert.ok(opened >= 20, 'expected to open some games, opened ' + opened);
  noErrors(page);
  await page.context().close();
});

test('games: the levels come above the games, say what will be played, and keep their number when mastered', async () => {
  await seed();
  const page = await computer({ lang: 'en' });
  await openStudent(page);
  await page.evaluate(() => {   /* the first three word levels are mastered */
    VSETS.slice(0, 3).forEach(st => st.words.forEach(w => { rec.skills['w_' + w.k] = { a: 4, c: 4, st: 4, m: true }; }));
    rec.pa = {}; goHome();
  });
  await tabFor(page, 5).click();
  const path = await page.locator('.lpath').boundingBox(), games = await page.locator('.gpick').boundingBox();
  assert.ok(path.y + path.height <= games.y, 'the levels are not above the games');
  assert.match(await page.locator('.gnow').innerText(), /Levels 1\u20134/);
  const gold = page.locator('.lnode.done');
  assert.deepEqual(await gold.locator('.lnum').allInnerTexts(), ['1', '2', '3']);
  assert.equal(await gold.locator('.lstar').count(), 3);
  await gold.nth(2).click();   /* "all up to here" */
  assert.match(await page.locator('.gnow').innerText(), /Levels 1\u20133/);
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

/* ---------- the path ---------- */
/* answer what is on the screen by the question the app is asking */
const pathAnswer = (page, right) => page.evaluate(right => {
  const c = RUN.cur;
  if (c.k === 'match') {
    c.pairs.forEach((p, i) => {
      document.querySelectorAll('.pq-match>div')[0].children[c.left.indexOf(i)].click();
      if (!right && i === 0) document.querySelectorAll('.pq-match>div')[1].children[c.right.indexOf(1)].click();
      document.querySelectorAll('.pq-match>div')[1].children[c.right.indexOf(i)].click();
    });
    return;
  }
  const o = document.querySelectorAll('.card.pq .optbtn');
  o[right ? c.want[0] : (c.want[0] + 1) % o.length].click();
}, right);
const pathOn = page => page.evaluate(() => { clearTimeout(runTimer); runNext(); });

for (const lang of ['yi', 'en']) {
  test(`a level goes learn, practice, possuk, Big Boss, and one miss does not repeat it (${lang})`, async () => {
    await seed();
    const page = await computer({ lang });
    await openStudent(page);
    await page.evaluate(() => { loadChumash(); loadTrop(); });
    await page.waitForFunction(() => CH && TG && TROPD);
    assert.equal(await page.evaluate(() => pathStep()), 'learn');
    await page.locator('.ph-go').click();
    await page.locator('.pr-go').click();
    for (let n = 0; n < 80 && await page.evaluate(() => pathStep() === 'prac'); n++) {
      if (await page.evaluate(() => !RUN.cur)) { await page.locator('.pr-go').click(); continue; }
      await pathAnswer(page, true); await pathOn(page);
    }
    assert.equal(await page.evaluate(() => pathStep()), 'poss', 'practice leads to the possuk');
    await page.evaluate(() => runStart('poss'));
    await page.locator('.ps-w').first().waitFor();
    assert.equal(await page.locator('.ps-w').count(), 2, 'level 1 starts with two words');
    assert.equal(await page.locator('.ps-w.off').count(), 0, 'and he knows both');
    while (await page.evaluate(() => RUN.i < RUN.q.length)) { await pathAnswer(page, true); await pathOn(page); }
    assert.equal(await page.evaluate(() => pathStep()), 'boss');
    await page.evaluate(() => runStart('boss'));
    const total = await page.evaluate(() => RUN.q.length);
    const missed = await page.evaluate(() => RUN.cur.ids[0]);
    await pathAnswer(page, false); await pathOn(page);
    for (let i = 1; i < total; i++) { await pathAnswer(page, true); await pathOn(page); }
    assert.equal(await page.evaluate(() => rec.pa.l), 1, 'one miss out of ' + total + ' still passes');
    assert.equal(await page.evaluate(id => rec.pa.cr[id] > 0, missed), true, 'the missed word comes along');
    assert.equal(await page.evaluate(id => pracQueue().some(k => String(k).indexOf(id) >= 0), missed), true, 'and is in the next practice');
    await waitForSave(page);
    assert.equal((await saved()).pa.l, 1, 'the level is saved');
    noErrors(page);
    await page.context().close();
  });
}

test('the Big Boss can be taken right away, and after a try only what was missed is asked again', async () => {
  await seed();
  const page = await computer({ lang: 'en' });
  await openStudent(page);
  await page.locator('.ph-skip').click();
  const first = await page.evaluate(() => RUN.q.slice());
  assert.equal(first.length, 6);
  for (let i = 0; i < 6; i++) { await pathAnswer(page, i >= 3); await pathOn(page); }
  assert.equal(await page.evaluate(() => rec.pa.l), 0);
  assert.equal(await page.evaluate(() => pathStep()), 'fix');
  await page.evaluate(() => { rec.pa.t.fixed = 1; runStart('boss'); });
  assert.deepEqual((await page.evaluate(() => RUN.q)).slice().sort(), first.slice(0, 3).sort(), 'only the three he missed');
  for (let i = 0; i < 3; i++) { await pathAnswer(page, true); await pathOn(page); }
  assert.equal(await page.evaluate(() => rec.pa.l), 1);
  noErrors(page);
  await page.context().close();
});

test('the path holds every skill once, and every one of them can be asked', async () => {
  await seed();
  const page = await computer();
  await openStudent(page);
  await page.evaluate(() => { loadChumash(); loadTrop(); });
  await page.waitForFunction(() => CH && TG && TROPD);
  const r = await page.evaluate(() => {
    const seen = {}, twice = [], unknown = [], mute = [];
    for (let i = 0; i < PATHN; i++) {
      rec.pa = { l: i }; pathRec();
      pathIds(i).forEach(id => { if (seen[id]) twice.push(id); seen[id] = 1; if (!SKMAP[id] && !SKILLS.some(s => s.id === id)) unknown.push(id); });
      pathUnits(i).forEach(u => [0, 1, 2, 3].forEach(s => { if (!pqMake(u.id, s)) mute.push(u.id + ' ' + s); }));
    }
    const order = PATHSTAGES.map(s => s.key);
    /* a boy far ahead in words but new to the shoresh stops where the shoresh joins */
    rec.pa = {}; VSETS.forEach(st => st.words.forEach(w => { rec.skills['w_' + w.k].m = true; }));
    return { twice, unknown, mute, order, at: pathGuess(rec) + 1 };
  });
  assert.deepEqual([r.twice, r.unknown, r.mute], [[], [], []]);
  assert.ok(r.order.indexOf('cells') < r.order.indexOf('trop'), 'Person & Tense comes before Stop signs');
  assert.equal(r.at, 4);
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
  await tabFor(page, 10).click();
  assert.equal(await page.evaluate(() => scrollY), 0, 'a tab opens at its top');
  await back();
  assert.equal((await where()).home, true);
  assert.ok(page.url().startsWith(srv.url), 'still in the app');
  // a game, then Back: the game stops, he is on the games shelf
  await tabFor(page, 5).click();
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
  await tabFor(page, -1).click();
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
  await inApp(page);
  assert.deepEqual(page.errors, []);
});

test('a new boy meets the "where am I holding" test over everything, can say not now, and is not asked again', async () => {
  await seed();
  const page = await computer({ lang: 'en' });
  await page.goto(srv.url);
  await page.getByText('Moshe').first().click();
  await page.locator('.plfirst').waitFor();
  assert.equal(await page.locator('#tabs').isVisible(), false, 'no tabs to wander off to');
  assert.equal(await page.evaluate(() => ti), -1, 'the tour waits for the test');
  // he starts it: a question, with a quiet way out still there
  await page.locator('.plfirst .plgo').click();
  await page.locator('.bcopts .bcopt').first().waitFor();
  assert.equal(await page.locator('.plbar .btn').count(), 1);
  // not now: home, the test waits there as a door, and it is not forced again
  await page.locator('.plbar .btn').click();
  await page.locator('#tabs .tab:visible').first().waitFor();
  assert.equal(await page.evaluate(() => atHome && !!rec.plskip), true);
  await page.evaluate(() => { if (ti >= 0) tourEnd(); });
  assert.equal(await page.locator('.door.dpl').count(), 1, 'the door is still on the home screen');
  await page.evaluate(() => { flushSave(); });
  await page.waitForTimeout(800);
  await page.reload();
  await page.getByText('Moshe').first().click();
  await page.locator('#tabs .tab:visible, .plfirst').first().waitFor();
  assert.equal(await page.locator('.plfirst').count(), 0, 'after a reload it does not force itself again');
  // but settings always has it, for a boy who skipped it by mistake
  await page.evaluate(() => { if (ti >= 0) tourEnd(); mark(['w_kol'], true); render(); });
  assert.equal(await page.locator('.door.dpl').count(), 0, 'once he has started, the door is gone');
  await page.locator('#setbtn').click();
  await page.locator('#setscrim #setplace').click();
  assert.equal(await page.locator('#setscrim').count(), 0, 'settings closes');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.locator('.bcopts .bcopt').first().waitFor();
  assert.deepEqual(page.errors, []);
  await page.context().close();
});

test('the "where am I holding" test can be finished twice, then it is gone; stopping in the middle never counts', async () => {
  await seed();
  const page = await computer({ lang: 'en' });
  await openStudent(page, 'Moshe');
  await page.evaluate(() => { if (ti >= 0) tourEnd(); });
  const inSettings = async () => {
    await page.evaluate(() => openSettings());
    const b = page.locator('#setplace');
    const t = await b.count() ? await b.textContent() : null;
    await page.evaluate(() => closeSettings());
    return t;
  };
  const begin = async () => {
    await page.evaluate(() => openSettings());
    await page.locator('#setplace').click();
    await page.getByRole('button', { name: 'Start' }).click();
    await page.locator('.bcopts .bcopt').first().waitFor();
  };
  const finish = () => page.evaluate(() => { plIdx = plQ.length; render(); render(); });
  const again = () => page.getByRole('button', { name: 'Try again' }).count();
  // stopped in the middle, three times: nothing is used up
  for (let i = 0; i < 3; i++) { await begin(); await page.evaluate(() => goHome()); }
  assert.equal(await inSettings(), 'Take the test');
  // finished once: the home door is gone, and settings offers one more
  await begin(); await finish();
  assert.equal(await again(), 1);
  await page.evaluate(() => { goHome(); flushSave(); });
  assert.equal(await page.locator('.door.dpl').count(), 0);
  assert.equal(await inSettings(), 'Take it one more time');
  // finished twice: no "Try again", and nothing in settings, also after a reload
  await begin(); await finish();
  assert.equal(await again(), 0);
  await page.evaluate(() => { goHome(); flushSave(); });
  assert.equal(await inSettings(), null);
  await page.waitForTimeout(800);
  await page.reload();
  await page.getByText('Moshe').first().click();
  await page.locator('#tabs .tab:visible, .plfirst').first().waitFor();
  assert.equal(await page.evaluate(() => rec.pln), 2);
  assert.equal(await inSettings(), null);
  // a boy placed before finished tests were counted has one more
  await page.evaluate(() => { rec.pln = 0; rec.placed = '2026-12-01'; });
  assert.equal(await inSettings(), 'Take it one more time');
  noErrors(page);
  await page.context().close();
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
  const files = [...html.matchAll(/<script src="([^"?]+)(?:\?v=[0-9a-f]+)?"/g)].map(m => m[1]).filter(f => !/^http/.test(f));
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

for (const lang of ['yi', 'en']) {
  test(`the report comes out as a real PDF with nothing cut off (${lang})`, async () => {
    await seed('Moshe Chaim Yehoshua Heschel Rabinowitz-Goldenberg');
    const page = await computer({ lang });
    await openStudent(page, 'Moshe Chaim');
    /* a boy part of the way: some known, some weak, some never asked, some
       words parked, and a level his melamed started him past */
    await page.evaluate(() => {
      SKILLS.forEach((k, i) => {
        if (i % 3 === 0) Object.assign(rec.skills[k.id], { a: 5, c: 5, st: 4, m: true });
        else if (i % 3 === 1) Object.assign(rec.skills[k.id], { a: 6, c: i % 6, st: 1, m: false });
      });
      rec.park = {}; allWords().slice(0, 5).forEach(w => { rec.park[w.k] = 1; });
      rec.tlv = { words: 6 };
      subView = 'report'; render();
    });
    /* the date is the Hebrew one, whichever language the report is in */
    const dates = await page.evaluate(() => ({
      known: [[2026, 11, 24], [2026, 8, 26], [2027, 2, 1], [2027, 3, 1], [2026, 10, 1], [2029, 8, 10]]
        .map(x => hebDate(new Date(x[0], x[1], x[2], 12))),
      now: hebDate(new Date()), screen: document.querySelector('.rp-meta bdi').textContent,
      pdf: new DOMParser().parseFromString(reportHTML(''), 'text/html').querySelector('.when bdi').textContent }));
    assert.deepEqual(dates.known, ['י״ד טבת תשפ״ז', 'ט״ו תשרי תשפ״ז', 'כ״ב אדר א׳ תשפ״ז', 'כ״ג אדר ב׳ תשפ״ז',
      'כ״א חשון תשפ״ז', 'א׳ תשרי תש״צ']);
    assert.equal(dates.screen, dates.now);
    assert.equal(dates.pdf, dates.now);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.rp-pdf').click()]);
    assert.match(dl.suggestedFilename(), /\.pdf$/, 'it was saved as something other than a PDF');
    const pdf = fs.readFileSync(await dl.path());
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    const got = await page.evaluate(async () => {
      const o = await repFrame();
      const over = [];
      o.pages.forEach((p, i) => {
        const b = p.getBoundingClientRect(), foot = p.querySelector('.foot').getBoundingClientRect().top;
        [...p.children].filter(e => !e.classList.contains('foot')).forEach(e => {
          const r = e.getBoundingClientRect();
          if (r.bottom > foot || r.left < b.left || r.right > b.right) over.push(i + 1);
        });
        /* a section that is not whole must be one that fills a page by itself */
        if (p.querySelector('.cont') && o.pages[i - 1].querySelectorAll('.sec').length > 1) over.push('section split onto page ' + (i + 1));
      });
      const items = o.doc.querySelectorAll('.pour .need').length;
      const out = { pages: o.pages.length, over, items, want: reportRows().needs.filter(x => x.cat !== 'cells').length };
      o.frame.remove();
      out.print = await reportPrint();
      return out;
    });
    assert.deepEqual(got.over, [], 'something runs off its page');
    assert.equal(got.items, got.want, 'a thing that needs work is missing from the PDF');
    assert.equal((pdf.toString('latin1').match(/\/Type \/Page /g) || []).length, got.pages);
    assert.match(got.print, /print\(\)/);
    noErrors(page);
    await page.context().close();
  });
}
