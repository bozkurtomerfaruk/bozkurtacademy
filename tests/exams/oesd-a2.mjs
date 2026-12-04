// ÖSD A2 Lesen: the level is open; Aufgabe 1 matches 5 short newspaper texts with headings A–K (no example, no reuse note),
// Aufgabe 2 is an article with an example and 5 A/B/C questions. Both show the shared 30 minutes. Every set: the solutions
// give full marks, a wrong answer shows its own explanation; language change; phone width in light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-a2.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const sets = n => fs.readdirSync(`data/exams/oesd/a2/lesen/teil-${n}`).filter(f => /^set-\d+\.json$/.test(f)).length;
const read = (n, s) => JSON.parse(fs.readFileSync(`data/exams/oesd/a2/lesen/teil-${n}/set-${s}.json`, 'utf8'));
const score = page => page.locator('.task-score').textContent();

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(B + '#exams/oesd'); await page.waitForTimeout(800);
ok(await page.locator('a.exam-level-card[href="#exams/oesd/a2"]').count() === 1, 'A2 is open on the ÖSD level step');
await page.goto(B + '#exams/oesd/a2/lesen'); await page.waitForTimeout(800);
ok(await page.locator('a.exam-start[href^="#exams/oesd/a2/lesen/"]').count() === sets(1) + sets(2), 'a start link for every Lesen set');

// Answer every question of a set: the solutions, or a wrong option for the questions listed in "wrong".
async function answer(n, set, wrong = []) {
  for (const q of set.groups[0].questions.filter(q => !q.example)) {
    const value = wrong.includes(q.number) ? (n === 1 ? (q.answer === 'A' ? 'B' : 'A') : (q.answer === 'a' ? 'b' : 'a')) : q.answer;
    if (n === 1) await page.selectOption(`select[data-task-answer="${q.number}"]`, value);
    else await page.check(`input[data-task-answer="${q.number}"][value="${value}"]`);
  }
}

for (const n of [1, 2]) for (let s = 1; s <= sets(n); s++) {
  const set = read(n, s), label = `Aufgabe ${n} set-${s}`;
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/a2/lesen/${n}/set-${s}`); await page.waitForTimeout(900);
  const notes = await page.locator('.task-notes').textContent();
  ok(notes.includes('iki Aufgabe için toplam 30') && !notes.includes('birden fazla metne'), `${label}: shared 30 minutes, no reuse note`);
  if (n === 1) {
    const selects = page.locator('select[data-task-answer]');
    ok(await selects.count() === 5 && await selects.first().locator('option').count() === 11, `${label}: 5 texts, headings A–K`);
    ok(await page.locator('.task-q.is-example').count() === 0, `${label}: no example`);
  } else {
    ok(await page.locator('.task-q--abc').count() === 6 && await page.locator('.task-q.is-example').count() === 1, `${label}: example + 5 questions`);
  }
  await answer(n, set);
  await page.click('[data-task-check]'); await page.waitForTimeout(500);
  ok((await score(page)).startsWith('5 / 5'), `${label}: the solutions give full marks (${await score(page)})`);
  await page.click('[data-task-retry]'); await page.waitForTimeout(400);
  await answer(n, set, [2]);
  await page.click('[data-task-check]'); await page.waitForTimeout(500);
  ok((await score(page)).startsWith('4 / 5'), `${label}: one wrong answer gives 4 / 5`);
  const q2 = set.groups[0].questions.find(q => q.number === 2);
  ok((await page.locator('.task-q[data-q="2"]').textContent()).includes(q2.explanation.slice(0, 40)), `${label}: the wrong answer shows its own explanation`);
  if (s === 1) await page.screenshot({ path: shot(`oesd-a2-a${n}-checked-1280.png`), fullPage: true });
}

// German interface: the shared-time note changes.
await page.goto(`${B}#exams/oesd/a2/lesen/1/set-1`); await page.waitForTimeout(700);
await page.click('.lang button[data-lang="de"]'); await page.waitForTimeout(700);
ok((await page.locator('.task-notes').textContent()).includes('beide Aufgaben zusammen 30 Minuten'), 'German note');
await page.click('.lang button[data-lang="tr"]'); await page.waitForTimeout(500);

for (const theme of ['light', 'dark']) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await c.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
  for (const n of [1, 2]) {
    await p.goto(`${B}#exams/oesd/a2/lesen/${n}/set-1`); await p.waitForTimeout(900);
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n}: no horizontal overflow`);
    await p.click('[data-task-check]'); await p.waitForTimeout(600);
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n} checked: no horizontal overflow`);
    await p.screenshot({ path: shot(`oesd-a2-a${n}-390-${theme}.png`), fullPage: true });
  }
  await c.close();
}

console.log('screenshots', shotDir);
await browser.close();
done(errors);
