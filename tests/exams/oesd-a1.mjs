// ÖSD A1 Lesen: the level is open; Aufgabe 1 matches situations A–E with ads 1–6, Aufgabe 2 has three ads with two JA/NEIN
// questions each, Aufgabe 3 matches short texts A–E with pictures 1–6 (SVG pictograms with a German description). Every set:
// the note about 25 minutes for three Aufgaben, letters A–E on the questions, full marks for the solutions, the official
// points (10/10, one wrong answer 8/10) and the Lesen pass mark (6/30). The official line also appears on ÖSD A2, B2 and C1
// Lesen sets. Phone width in light and dark, with screenshots of the pictures.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-a1.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const sets = (level, n) => fs.readdirSync(`data/exams/oesd/${level}/lesen/teil-${n}`).filter(f => /^set-\d+\.json$/.test(f)).length;
const read = (level, n, s) => JSON.parse(fs.readFileSync(`data/exams/oesd/${level}/lesen/teil-${n}/set-${s}.json`, 'utf8'));
const qsOf = set => set.groups.flatMap(g => g.questions).filter(q => !q.example);

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(B + '#exams/oesd'); await page.waitForTimeout(800);
ok(await page.locator('a.exam-level-card[href="#exams/oesd/a1"]').count() === 1, 'A1 is open on the ÖSD level step');
await page.goto(B + '#exams/oesd/a1/lesen'); await page.waitForTimeout(800);
ok(await page.locator('.exam-teil h3').count() === 3, 'three Aufgaben');
ok(await page.locator('a.exam-start[href^="#exams/oesd/a1/lesen/"]').count() === sets('a1', 1) + sets('a1', 2) + sets('a1', 3), 'a start link for every set');

// Answer a set: the solutions, or another option for the questions listed in "wrong".
async function answer(set, wrong = []) {
  for (const group of set.groups) for (const q of group.questions.filter(q => !q.example)) {
    let value = q.answer;
    if (wrong.includes(q.number)) {
      if (q.type === 'ja-nein') value = q.answer === 'ja' ? 'nein' : 'ja';
      else if (q.type === 'abc') value = q.answer === 'a' ? 'b' : 'a';
      else if (q.type === 'luecke') value = 'xyz';
      else value = await page.locator(`select[data-task-answer="${q.number}"] option`).evaluateAll((os, a) => os.map(o => o.value).find(v => v && v !== a), q.answer);
    }
    if (await page.locator(`select[data-task-answer="${q.number}"]`).count()) await page.selectOption(`select[data-task-answer="${q.number}"]`, value);
    else if (await page.locator(`input[type="text"][data-task-answer="${q.number}"]`).count()) await page.fill(`input[data-task-answer="${q.number}"]`, value);
    else await page.check(`input[data-task-answer="${q.number}"][value="${value}"]`);
  }
}
const official = () => page.locator('[data-task-official]').textContent();

for (const n of [1, 2, 3]) for (let s = 1; s <= sets('a1', n); s++) {
  const set = read('a1', n, s), label = `A1 Aufgabe ${n} set-${s}`;
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/a1/lesen/${n}/set-${s}`); await page.waitForTimeout(900);
  ok((await page.locator('.task-notes').textContent()).includes('3 Aufgabe için toplam 25'), `${label}: 25 minutes for three Aufgaben`);
  const badges = (await page.locator('.task-q-no').allTextContents()).join('');
  ok(badges === (n === 2 ? '123456' : 'ABCDE'), `${label}: question badges ${badges}`);
  if (n === 1) {
    ok(await page.locator('.task-group--ads .task-text-label').allTextContents().then(l => l.join('')) === '123456', `${label}: ads 1–6`);
    ok(await page.locator('select[data-task-answer] >> nth=0').locator('option').count() === 7, `${label}: six ads to choose, no "none"`);
  }
  if (n === 2) ok(await page.locator('.task-group').count() === 3 && await page.locator('.task-q--ja-nein').count() === 6, `${label}: three ads, six JA/NEIN`);
  if (n === 3) {
    const pics = page.locator('.task-pic svg[role="img"]');
    ok(await pics.count() === 6, `${label}: six pictures`);
    const labels = await pics.evaluateAll(list => list.map(svg => svg.getAttribute('aria-label')));
    ok(labels.every((l, i) => l === `Bild ${i + 1}: ${set.groups[0].pictures[i].alt}`), `${label}: every picture has its German description`);
    ok(await pics.evaluateAll(list => list.every(svg => svg.childElementCount > 0 && !svg.querySelector('script,text,a,foreignObject'))), `${label}: drawings rendered, only shapes`);
    ok((await page.locator('select[data-task-answer="1"] option').allTextContents()).slice(1).join('|') === 'Bild 1|Bild 2|Bild 3|Bild 4|Bild 5|Bild 6', `${label}: options Bild 1–6`);
  }
  await answer(set);
  await page.click('[data-task-check]'); await page.waitForTimeout(500);
  const all = qsOf(set).length;
  ok((await page.locator('.task-score').textContent()).startsWith(`${all} / ${all}`), `${label}: the solutions give full marks`);
  ok((await official()).includes('10/10') && (await official()).includes('en az 6'), `${label}: official 10/10 and pass mark 6/30 (${await official()})`);
  await page.click('[data-task-retry]'); await page.waitForTimeout(400);
  await answer(set, [2]);
  await page.click('[data-task-check]'); await page.waitForTimeout(500);
  ok((await official()).includes('8/10'), `${label}: one wrong answer gives 8/10`);
  const q2 = qsOf(set).find(q => q.number === 2);
  ok((await page.locator('.task-q[data-q="2"]').textContent()).includes(q2.explanation.slice(0, 40)), `${label}: the wrong answer shows its own explanation`);
  if (n === 3) ok((await page.locator('.task-q[data-q="2"]').textContent()).includes(`Bild ${q2.answer} – `), `${label}: the solution names the picture`);
  if (s === 1) await page.screenshot({ path: shot(`oesd-a1-a${n}-checked-1280.png`), fullPage: true });
}

// The official line on the other ÖSD Lesen sets: A2 Aufgabe 1 (3 points each, 25), B2 Aufgabe 3 (20 gaps → 5), C1 Aufgabe 4 (15 → 5).
for (const [level, n, full, oneWrong, pass] of [['a2', 1, '15/15', '12/15', 'en az 5'], ['a2', 2, '10/10', '8/10', 'en az 5'], ['b2', 1, '5/5', '4/5', 'en az 10'], ['b2', 3, '5/5', '5/5', 'en az 10'], ['c1', 4, '5/5', '4/5', 'en az 10']]) {
  const set = read(level, n, 1), label = `${level.toUpperCase()} Aufgabe ${n}`;
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/${level}/lesen/${n}/set-1`); await page.waitForTimeout(900);
  await answer(set);
  await page.click('[data-task-check]'); await page.waitForTimeout(500);
  ok((await official()).includes(full) && (await official()).includes(pass), `${label}: official ${full}, ${pass} (${await official()})`);
  await page.click('[data-task-retry]'); await page.waitForTimeout(400);
  await answer(set, [qsOf(set)[1].number]);
  await page.click('[data-task-check]'); await page.waitForTimeout(500);
  ok((await official()).includes(oneWrong), `${label}: one wrong answer gives ${oneWrong}`);
}
// Goethe has no official line.
await page.goto('about:blank'); await page.goto(`${B}#exams/goethe/a1/lesen/1/set-1`); await page.waitForTimeout(900);
await page.click('[data-task-check]'); await page.waitForTimeout(500);
ok(await page.locator('[data-task-official]').count() === 0, 'Goethe sets show no ÖSD line');

// German interface.
await page.goto(`${B}#exams/oesd/a1/lesen/3/set-1`); await page.waitForTimeout(700);
await page.click('.lang button[data-lang="de"]'); await page.waitForTimeout(700);
ok((await page.locator('.task-notes').textContent()).includes('alle 3 Aufgaben zusammen 25 Minuten'), 'German note');
await page.click('[data-task-check]'); await page.waitForTimeout(500);
ok((await official()).includes('offizielle ÖSD-Tabelle') && (await official()).includes('mindestens 6'), 'German official line');
await page.click('.lang button[data-lang="tr"]'); await page.waitForTimeout(500);

for (const theme of ['light', 'dark']) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await c.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
  for (const n of [1, 2, 3]) {
    await p.goto(`${B}#exams/oesd/a1/lesen/${n}/set-1`); await p.waitForTimeout(900);
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n}: no horizontal overflow`);
    if (n === 3) await p.locator('.task-pics').screenshot({ path: shot(`oesd-a1-bilder-390-${theme}.png`) });
    await p.click('[data-task-check]'); await p.waitForTimeout(600);
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n} checked: no horizontal overflow`);
    await p.screenshot({ path: shot(`oesd-a1-a${n}-390-${theme}.png`), fullPage: true });
  }
  await c.close();
}
const dark = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
await dark.addInitScript(() => { try { localStorage.setItem('ba-theme', 'dark') } catch (_) {} });
const dp = await dark.newPage();
await dp.goto(`${B}#exams/oesd/a1/lesen/3/set-1`); await dp.waitForTimeout(900);
await dp.locator('.task-pics').screenshot({ path: shot('oesd-a1-bilder-1280-dark.png') });
await dark.close();
const light = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const lp = await light.newPage();
await lp.goto(`${B}#exams/oesd/a1/lesen/3/set-1`); await lp.waitForTimeout(900);
await lp.locator('.task-pics').screenshot({ path: shot('oesd-a1-bilder-1280-light.png') });
await light.close();

console.log('screenshots', shotDir);
await browser.close();
done(errors);
