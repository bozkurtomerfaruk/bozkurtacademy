// ÖSD B2 Lesen: typed gaps (luecke) in Aufgabe 3 (cut-off text, "margin") and Aufgabe 4 (letter), the ÖSD spelling
// rule (case and ß/ss do not count, umlauts do), Enter to the next gap, results and solutions, the notes under the
// instructions, Aufgabe 1 and 2, language change, phone width in light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-b2.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const read = n => JSON.parse(fs.readFileSync(`data/exams/oesd/b2/lesen/teil-${n}/set-1.json`, 'utf8'));
const open = async (page, n) => { await page.goto(B + `#exams/oesd/b2/lesen/${n}/set-1`); await page.waitForTimeout(900); };
const score = page => page.locator('.task-score').textContent();

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

// Level and section steps.
await page.goto(B + '#exams/oesd'); await page.waitForTimeout(800);
ok(await page.locator('a.exam-level-card[href="#exams/oesd/b2"]').count() === 1, 'B2 is open on the ÖSD level step');
ok(await page.locator('.exam-level-card.is-soon').count() === 0, 'no ÖSD level is "Yakında"');
await page.goto(B + '#exams/oesd/b2/lesen'); await page.waitForTimeout(800);
ok((await page.locator('#examFlow').textContent()).includes('Aufgabe 4'), 'Lesen lists Aufgabe 1–4');

// Aufgabe 3: cut-off text.
const a3 = read(3);
await open(page, 3);
const inputs = page.locator('input.task-fill-input');
ok(await inputs.count() === 20, '20 typed gaps');
ok(await page.locator('.task-group--margin .task-fill.is-example').count() === 3, 'examples a, b, c are filled in');
const notes = await page.locator('.task-notes').textContent();
ok(notes.includes('ß/ss') && notes.includes('a/ä') && notes.includes('Gerçek sınav bazı küçük yazım hatalarında daha toleranslıdır.'), 'spelling rule and the note about the real exam under the instructions');
ok(notes.includes('Enter') && notes.indexOf('Enter') < notes.indexOf('ß/ss'), 'hint about the boxes and Enter, above the spelling rule');
ok(await page.locator('#examTask [data-q]').count() === 0, 'no separate questions before checking');
// Gap 1 has its label, Enter moves on.
ok(await inputs.nth(0).getAttribute('aria-label') === 'Boşluk 1', 'input has an accessible label');
await inputs.nth(0).fill('ICH');              // case does not count
await inputs.nth(0).press('Enter');
ok(await page.evaluate(() => document.activeElement?.getAttribute('data-task-answer')) === '2', 'Enter moves to gap 2');
await page.keyboard.type('r');                // wrong (zur)
await page.keyboard.press('Enter');
await page.keyboard.type('ge');
for (const [n, value] of [[4, 'son'], [11, 'er'], [15, 'erinnen'], [17, 'ieser'], [18, 'ß'], [20, 'nde']]) await inputs.nth(n - 1).fill(value);
// a typed answer survives a language change
await page.click('.lang button[data-lang="de"]'); await page.waitForTimeout(700);
ok(await inputs.nth(3).inputValue() === 'son', 'answers stay after changing the language');
ok((await page.locator('.task-notes').textContent()).includes('Groß- und Kleinschreibung'), 'German note');
await page.click('.lang button[data-lang="tr"]'); await page.waitForTimeout(700);
// Enter on the last gap goes to "Kontrol et" (it does not check by itself).
await inputs.nth(19).focus(); await page.keyboard.press('Enter');
ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-task-check')), 'Enter on the last gap focuses "Kontrol et"');
ok(await page.locator('.task-summary').count() === 0, 'Enter alone does not check');
await page.click('[data-task-check]'); await page.waitForTimeout(700);
ok((await score(page)).startsWith('8 / 20'), `score 8 / 20: gaps 1, 3, 4, 11, 15, 17, 18, 20 (${await score(page)})`);
ok(await page.locator('.task-fill[data-fill="1"]').getAttribute('class').then(c => c.includes('is-right')), 'ICH = ich (case)');
ok(await page.locator('.task-fill[data-fill="18"]').getAttribute('class').then(c => c.includes('is-right')), 'ß = ss');
const wrong2 = page.locator('.task-fill[data-fill="2"]');
ok((await wrong2.getAttribute('class')).includes('is-wrong') && (await wrong2.locator('.task-fill-solution').textContent()).includes('m'), 'wrong gap shows the solution in the text');
ok((await page.locator('.task-fill[data-fill="5"]').getAttribute('class')).includes('is-empty'), 'empty gap is marked');
ok(await page.locator('input.task-fill-input:not([disabled])').count() === 0, 'inputs are locked after checking');
const q2 = page.locator('.task-q--luecke[data-q="2"]');
ok((await q2.textContent()).includes('Senin cevabın: r') && (await q2.textContent()).includes(a3.groups[0].questions[1].explanation.slice(0, 30)), 'result: own answer and its explanation');
ok((await page.locator('.task-q--luecke[data-q="11"]').textContent()).includes('Bunlar da doğru olurdu: „st“'), 'accepted alternative: other answers listed');
await page.screenshot({ path: shot('oesd-b2-a3-checked-1280.png'), fullPage: true });

// Aufgabe 4: umlauts count; one word per gap; alternatives.
await open(page, 4);
const fills = page.locator('input.task-fill-input');
ok(await fills.count() === 10, '10 gaps in the letter');
ok(await page.locator('.task-gap.is-example').count() === 1, 'example (0) geehrte');
const typed = { 1: 'schon', 2: 'der', 3: 'durch', 4: 'den', 5: 'zeitweise', 6: 'falls', 7: 'eine', 8: 'verstandnis', 9: 'unter', 10: 'und' };
for (const [n, value] of Object.entries(typed)) await fills.nth(Number(n) - 1).fill(value);
await page.click('[data-task-check]'); await page.waitForTimeout(700);
ok((await score(page)).startsWith('9 / 10'), `score 9 / 10 (${await score(page)})`);
ok((await page.locator('.task-fill[data-fill="8"]').getAttribute('class')).includes('is-wrong'), '"verstandnis" without ä is wrong');
ok((await page.locator('.task-fill[data-fill="6"]').getAttribute('class')).includes('is-right'), '"falls" (lower case) is right');
await page.click('[data-task-retry]'); await page.waitForTimeout(700);
ok(await fills.nth(0).inputValue() === '' && await page.locator('input.task-fill-input:not([disabled])').count() === 10, 'retry empties the gaps');

// Aufgabe 1 and 2 (choice and matching) with their notes.
await open(page, 1);
ok(await page.locator('.task-q--abc').count() === 6 && await page.locator('.task-notes').count() === 0, 'Aufgabe 1: 5 questions + example, no notes');
await open(page, 2);
ok((await page.locator('.task-notes').textContent()).includes('Aynı başlık birden fazla metne'), 'Aufgabe 2: note that a heading may fit more than one text');
const selects = page.locator('select[data-task-answer]');
ok(await selects.count() === 5 && (await selects.first().locator('option').count()) === 11, '5 texts, headings A–K');
for (let i = 0; i < 5; i++) await selects.nth(i).selectOption('D');
await page.click('[data-task-check]'); await page.waitForTimeout(700);
ok((await score(page)).startsWith('1 / 5'), `the same heading can be chosen more than once (${await score(page)})`);

// Every set of Aufgabe 3 and 4: the solutions give full marks, and so does every accepted alternative (in upper case).
for (const n of [3, 4]) for (let set = 1; set <= 5; set++) {
  const data = JSON.parse(fs.readFileSync(`data/exams/oesd/b2/lesen/teil-${n}/set-${set}.json`, 'utf8'));
  const qs = data.groups[0].questions;
  const rounds = [qs.map(q => q.answer), qs.map(q => (q.accept || [q.answer]).at(-1).toUpperCase())];
  for (const [r, values] of rounds.entries()) {
    // The second round starts again with "Tekrar çöz" (the same address keeps the checked state).
    if (r) await page.click('[data-task-retry]'); else await page.goto(B + `#exams/oesd/b2/lesen/${n}/set-${set}`);
    await page.waitForTimeout(500);
    const boxes = page.locator('input.task-fill-input');
    for (let i = 0; i < values.length; i++) await boxes.nth(i).fill(values[i]);
    await page.click('[data-task-check]'); await page.waitForTimeout(300);
    ok((await score(page)).startsWith(`${qs.length} / ${qs.length}`), `Aufgabe ${n} set-${set}: ${r ? 'alternatives' : 'solutions'} give full marks (${await score(page)})`);
  }
}

// Punctuation after a cut word belongs to the answer (Aufgabe 3 set 2, gap 7 "nte."): it is shown in the solution,
// typing it is optional; the note about it appears only with the cut-off text.
await page.goto(B + '#exams/oesd/b2/lesen/3/set-2'); await page.waitForTimeout(600);
ok((await page.locator('.task-notes').textContent()).includes('nokta ve virgüller'), 'Aufgabe 3: note about punctuation at the cut edge');
const p7 = page.locator('input.task-fill-input');
await p7.nth(6).fill('nte'); await p7.nth(9).fill('Ze.');
await page.click('[data-task-check]'); await page.waitForTimeout(400);
ok((await page.locator('.task-fill[data-fill="7"]').getAttribute('class')).includes('is-right') && (await page.locator('.task-fill[data-fill="10"]').getAttribute('class')).includes('is-right'), 'answers with or without the full stop are right');
ok((await page.locator('.task-fill[data-fill="2"] .task-fill-solution').textContent()).includes('eit.'), 'solution in the text shows the full stop');
await page.goto(B + '#exams/oesd/b2/lesen/4/set-2'); await page.waitForTimeout(600);
ok(!(await page.locator('.task-notes').textContent()).includes('nokta ve virgüller'), 'Aufgabe 4: no punctuation note');

// Phone width, light and dark: no horizontal overflow; screenshots.
for (const theme of ['light', 'dark']) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await c.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
  for (const n of [3, 4]) {
    await open(p, n);
    await p.locator('input.task-fill-input').first().fill('xx');
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n}: no horizontal overflow`);
    await p.screenshot({ path: shot(`oesd-b2-a${n}-390-${theme}.png`), fullPage: true });
    await p.click('[data-task-check]'); await p.waitForTimeout(600);
    ok(await overflow(p) <= 0, `390 ${theme} Aufgabe ${n} checked: no horizontal overflow`);
    await p.screenshot({ path: shot(`oesd-b2-a${n}-390-${theme}-checked.png`), fullPage: true });
  }
  await c.close();
}

console.log('screenshots', shotDir);
await browser.close();
done(errors);
