// ÖSD C1 Lesen: Aufgabe 1 (A/B/C), 2 (headings A–K), 3 (paragraphs A–G, two do not fit), 4 (advertising text, 15 typed gaps
// with the ÖSD spelling rule). Every set of Aufgabe 4: solutions and every accepted alternative give full marks; a wrong
// answer and an umlaut slip are wrong; Enter moves on. Phone width, light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-c1.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const dir = n => `data/exams/oesd/c1/lesen/teil-${n}`;
const sets = n => fs.readdirSync(dir(n)).filter(f => /^set-\d+\.json$/.test(f)).length;
const read = (n, s) => JSON.parse(fs.readFileSync(`${dir(n)}/set-${s}.json`, 'utf8'));
const score = page => page.locator('.task-score').textContent();

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(B + '#exams/oesd/c1/lesen'); await page.waitForTimeout(800);
const total = [1, 2, 3, 4].reduce((sum, n) => sum + sets(n), 0);
ok(await page.locator('a.exam-start[href^="#exams/oesd/c1/lesen/"]').count() === total, `a start link for each of the ${total} sets`);

for (let s = 1; s <= sets(1); s++) {
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/lesen/1/set-${s}`); await page.waitForTimeout(700);
  ok(await page.locator('.task-q--abc').count() === 6, `Aufgabe 1 set-${s}: example + 5 questions`);
}
for (let s = 1; s <= sets(2); s++) {
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/lesen/2/set-${s}`); await page.waitForTimeout(700);
  const sel = page.locator('select[data-task-answer]');
  ok(await sel.count() === 5 && await sel.first().locator('option').count() === 11, `Aufgabe 2 set-${s}: 5 texts, headings A–K`);
  ok(await page.locator('.task-notes').count() === 0, `Aufgabe 2 set-${s}: no note about reusing headings`);
}
for (let s = 1; s <= sets(3); s++) {
  const set = read(3, s);
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/lesen/3/set-${s}`); await page.waitForTimeout(700);
  const sel = page.locator('select[data-task-answer]');
  ok(await sel.count() === 5 && await sel.first().locator('option').count() === 8, `Aufgabe 3 set-${s}: 5 gaps, paragraphs A–G`);
  for (const q of set.groups[0].questions) await page.selectOption(`select[data-task-answer="${q.number}"]`, q.answer);
  await page.click('[data-task-check]'); await page.waitForTimeout(300);
  ok((await score(page)).startsWith('5 / 5'), `Aufgabe 3 set-${s}: the key gives 5 / 5`);
}
for (let s = 1; s <= sets(4); s++) {
  const qs = read(4, s).groups[0].questions;
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/lesen/4/set-${s}`); await page.waitForTimeout(700);
  const boxes = page.locator('input.task-fill-input');
  ok(await boxes.count() === 15, `Aufgabe 4 set-${s}: 15 gaps`);
  const notes = await page.locator('.task-notes').textContent();
  ok(notes.includes('ß/ss') && !notes.includes('nokta ve virgüller'), `Aufgabe 4 set-${s}: spelling note, no punctuation note`);
  for (const [r, values] of [qs.map(q => q.answer), qs.map(q => (q.accept || [q.answer]).at(-1).toUpperCase())].entries()) {
    if (r) await page.click('[data-task-retry]');
    await page.waitForTimeout(300);
    for (let i = 0; i < values.length; i++) await boxes.nth(i).fill(values[i]);
    await page.click('[data-task-check]'); await page.waitForTimeout(300);
    ok((await score(page)).startsWith('15 / 15'), `Aufgabe 4 set-${s}: ${r ? 'alternatives' : 'solutions'} give 15 / 15`);
  }
}

// Teacher additions (approved lists): each is accepted in its gap.
for (const [set, gap, word] of [[3, 7, 'weiterhin'], [4, 2, 'bei'], [4, 14, 'bauen'], [5, 1, 'entkommen']]) {
  await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/lesen/4/set-${set}`); await page.waitForTimeout(600);
  await page.locator('input.task-fill-input').nth(gap - 1).fill(word);
  await page.click('[data-task-check]'); await page.waitForTimeout(300);
  ok((await page.locator(`.task-fill[data-fill="${gap}"]`).getAttribute('class')).includes('is-right'), `Aufgabe 4 set-${set} gap ${gap}: "${word}" is accepted`);
}

// Wrong answers in the pilot: a wrong word, an umlaut slip ("lasst" for "lässt"), an empty gap; Enter moves on.
await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/lesen/4/set-1`); await page.waitForTimeout(700);
const boxes = page.locator('input.task-fill-input');
await boxes.nth(0).fill('die'); await boxes.nth(0).press('Enter');
ok(await page.evaluate(() => document.activeElement?.getAttribute('data-task-answer')) === '2', 'Enter moves to gap 2');
await page.keyboard.type('DESHALB');
await boxes.nth(7).fill('lasst');
await page.click('[data-task-check]'); await page.waitForTimeout(300);
ok((await score(page)).startsWith('1 / 15'), `wrong word, umlaut slip and empty gaps are wrong (${await score(page)})`);
ok((await page.locator('.task-fill[data-fill="8"] .task-fill-solution').textContent()).includes('lässt'), 'solution shown next to the umlaut slip');

for (const theme of ['light', 'dark']) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await c.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
  for (const n of [1, 2, 3, 4]) {
    await p.goto(`${B}#exams/oesd/c1/lesen/${n}/set-1`); await p.waitForTimeout(700);
    await p.click('[data-task-check]'); await p.waitForTimeout(300);
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n}: no horizontal overflow`);
    await p.screenshot({ path: shot(`oesd-c1-a${n}-390-${theme}.png`), fullPage: true });
  }
  await c.close();
}
console.log('screenshots', shotDir);
await browser.close();
done(errors);
