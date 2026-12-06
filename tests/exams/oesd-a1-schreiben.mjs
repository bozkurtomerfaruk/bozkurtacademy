// ÖSD A1 Schreiben: Aufgabe 1 is a form (9 fields, 10 solutions: written fields, single ticks and one field with four boxes of
// which two are right), Aufgabe 2 a reply to a friend's e-mail (~30 words). Form: the note about 20 minutes for both Aufgaben,
// full marks = 10/10 and the official 5/5 with the Schreiben pass mark (4/15); the first name is strict (case, ß/ss and
// ä/ae, ö/oe, ü/ue only; without the dots it is wrong); dates in every common form (14.3.85, 14. 3. 1985); one-letter typos in
// plain written fields and month names (not another month); one right tick of two = partial (9/10 → 4/5), a wrong tick makes the field 0; Enter in the last written
// field checks the form. E-mail: printed opening above the text box (never counted), counter 15 = 0 points, 24–20 −1, 19–15 −2,
// 25+ fine; after submitting the model answer. Overflow at 390 px light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-a1-schreiben.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const list = teil => fs.readdirSync(`data/exams/oesd/a1/schreiben/teil-${teil}`).filter(f => /^set-\d+\.json$/.test(f)).map(f => f.replace('.json', ''))
  .sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
const read = (teil, s) => JSON.parse(fs.readFileSync(`data/exams/oesd/a1/schreiben/teil-${teil}/${s}.json`, 'utf8'));
const words = n => Array.from({ length: n }, (_, i) => `Wort${i}`).join(' ');

async function fillForm(page, set, change = {}) {
  for (const row of set.form.rows.filter(r => r.number)) {
    const value = row.number in change ? change[row.number] : row.multiple ? row.answer : row.choices ? row.answer : row.accept[0];
    if (row.multiple) {
      for (const box of row.choices) {
        const input = page.locator(`input[data-ft="${row.number}"][value="${box}"]`);
        if (value.includes(box)) await input.check(); else await input.uncheck();
      }
    } else if (row.choices) await page.check(`input[data-ft="${row.number}"][value="${value}"]`);
    else await page.fill(`input[data-ft="${row.number}"]`, value);
  }
}
const summary = page => page.locator('[data-ft-summary]').textContent();

for (const [w, theme] of [[1280, 'light'], [390, 'light'], [390, 'dark']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${B}#exams/oesd/a1/schreiben`); await page.waitForTimeout(800);
  ok(await page.locator('.exam-teil h3').count() === 2, `${w} ${theme}: two Aufgaben`);

  // ---- Aufgabe 1: form ----
  for (const s of list(1)) {
    const set = read(1, s), label = `${w} ${theme} form ${s}`;
    const multi = set.form.rows.find(r => r.multiple), first = set.form.rows.find(r => r.number === 1);
    await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/a1/schreiben/1/${s}`); await page.waitForTimeout(900);
    ok((await page.locator('[data-wt-shared]').textContent()).includes('iki Aufgabe için toplam 20'), `${label}: 20 minutes for both Aufgaben`);
    ok(await page.locator(".ft-blank").count() === 9, `${label}: nine fields`);
    ok((await page.locator(".task-meta").textContent()).includes("9 alan, 10 çözüm"), `${label}: meta 9 fields, 10 solutions`);
    ok(await page.locator(`input[type="checkbox"][data-ft="${multi.number}"]`).count() === 4, `${label}: four boxes in the multiple field`);
    await fillForm(page, set);
    ok(await overflow(page) <= 0, `${label}: no horizontal overflow`);
    if (s === 'set-1') await page.screenshot({ path: shot(`oesd-a1-form-${s}-${w}-${theme}.png`), fullPage: true });
    await page.click('[data-ft-check]'); await page.waitForTimeout(400);
    let text = await summary(page);
    ok(text.includes('10 / 10') && text.includes('5/5') && text.includes('en az 4'), `${label}: full marks 10/10, official 5/5, pass mark 4`);
    ok(await overflow(page) <= 0, `${label}: result without overflow`);
    if (s === 'set-1') await page.screenshot({ path: shot(`oesd-a1-form-${s}-result-${w}-${theme}.png`), fullPage: true });

    // One right tick only: partial (1 of 2) → 9/10 → 4/5.
    await page.click('[data-ft-retry]'); await fillForm(page, set, { [multi.number]: [multi.answer[0]] });
    await page.click('[data-ft-check]'); await page.waitForTimeout(400);
    text = await summary(page);
    ok(text.includes('9 / 10') && text.includes('4/5'), `${label}: one right tick = 9/10, official 4/5`);
    ok((await page.locator(`[data-ft-row="${multi.number}"] .task-result-status`).textContent()).includes('Kısmen'), `${label}: partial status`);

    // A wrong tick makes the field 0: 8/10 → 4/5; the explanation states the rule.
    const wrongBox = multi.choices.find(c => !multi.answer.includes(c));
    await page.click('[data-ft-retry]'); await fillForm(page, set, { [multi.number]: [...multi.answer, wrongBox] });
    await page.click('[data-ft-check]'); await page.waitForTimeout(400);
    text = await summary(page);
    ok(text.includes('8 / 10') && text.includes('4/5'), `${label}: right ticks plus a wrong one = field 0 (8/10)`);
    ok((await page.locator(`[data-ft-row="${multi.number}"] .task-explanation`).textContent()).includes('0 puan'), `${label}: explanation states the rule`);

    // First name without its umlaut: wrong; in capitals: right. Enter in the last written field checks the form.
    const umlaut = first.accept[0].replace(/[äöü]/g, m => ({ ä: 'a', ö: 'o', ü: 'u' })[m]);
    if (umlaut !== first.accept[0]) {
      await page.click('[data-ft-retry]'); await fillForm(page, set, { 1: umlaut });
      const lastText = set.form.rows.filter(r => r.number && !r.choices).at(-1);
      await page.focus(`input[data-ft="${lastText.number}"]`); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
      ok(await page.locator('[data-ft-summary]').count() === 1, `${label}: Enter in the last written field checks the form`);
      ok((await summary(page)).includes('9 / 10') && await page.locator('[data-ft-row="1"].is-wrong').count() === 1, `${label}: "${umlaut}" without umlaut is wrong`);
      ok((await page.locator('[data-ft-row="1"] .task-solution').textContent()).includes(first.accept[0]), `${label}: wrong first name shows the right one`);
    }
    await page.click('[data-ft-retry]'); await fillForm(page, set, { 1: first.accept[0].toUpperCase() });
    await page.click('[data-ft-check]'); await page.waitForTimeout(400);
    ok((await summary(page)).includes('10 / 10'), `${label}: first name in capitals counts`);
    // Official spelling of the umlaut (Juergen), a two-digit year with spaces, a typo in the month and in a plain field: all count.
    const date = set.form.rows.find(r => r.date), month = set.form.rows.find(r => r.month), typo = set.form.rows.find(r => r.typos);
    const [y, mo, d] = date.date.split('-');
    const typoed = v => v.slice(0, 1) + (v[1] === 'x' ? 'y' : 'x') + v.slice(2); // one letter replaced
    const change = { 1: first.accept[0].replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue'),
      [date.number]: `${+d}. ${+mo}. ${y.slice(2)}`, [typo.number]: typoed(typo.accept[0]) };
    if (month) change[month.number] = typoed(month.accept[0]);
    await page.click('[data-ft-retry]'); await fillForm(page, set, change);
    await page.click('[data-ft-check]'); await page.waitForTimeout(400);
    ok((await summary(page)).includes('10 / 10'), `${label}: ${Object.values(change).join(' · ')} all count`);
    ok(await page.locator(`[data-ft-row="${typo.number}"].is-almost`).count() === 1, `${label}: typo shown as "right, but spelled"`);
  }
  if (w === 1280) {
    const judge = (row, v) => page.evaluate(([row, v]) => window.BAFormTask.judge(row, v).status, [row, v]);
    const strict = { strict: true, accept: ['Weiß'] };
    ok(await judge(strict, 'weiss') === 'right' && await judge(strict, 'WEISS') === 'right', 'strict field: case and ß/ss do not count');
    ok(await judge({ strict: true, accept: ['Jürgen'] }, 'Juergen') === 'right' && await judge({ strict: true, accept: ['Jürgen'] }, 'Jurgen') === 'wrong' && await judge({ strict: true, accept: ['Jürgen'] }, 'Jürgn') === 'wrong', 'strict field: ue counts, no dots or a typo is wrong');
    const date = { date: '1985-03-14', accept: ['14. März 1985'] };
    for (const v of ['14.3.85', '14.03.85', '14. 3. 1985', '14/03/1985', '14-3-1985', '14. März 1985', '14. Mär. 85', '14. Maerz 1985']) ok(await judge(date, v) === 'right', `date: ${v} counts`);
    for (const v of ['3.14.1985', '14.3.1986', '14. Juni 1985', '14.3.']) ok(await judge(date, v) === 'wrong', `date: ${v} is wrong`);
    const month = { month: 7, accept: ['Juli'] };
    ok(await judge(month, 'Jul.') === 'right' && await judge(month, 'Jlui') === 'almost' && await judge(month, 'Juni') === 'wrong', 'month: abbreviation counts, a typo counts, another month is wrong');
    const num = { accept: ['3', 'drei'] };
    ok(await judge(num, 'drie') === 'wrong' && await judge(num, '4') === 'wrong', 'number field: no typo tolerance');
  }

  // ---- Aufgabe 2: e-mail ----
  for (const s of list(2)) {
    const set = read(2, s), label = `${w} ${theme} e-mail ${s}`;
    await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/a1/schreiben/2/${s}`); await page.waitForTimeout(900);
    ok((await page.locator('.wt-mail blockquote').textContent()).includes(set.mail.text.split('\n')[1]), `${label}: the friend's e-mail`);
    ok((await page.locator('.wt-points li').allTextContents()).join('|') === set.points.join('|'), `${label}: the three questions`);
    ok((await page.locator('[data-wt-shared]').textContent()).includes('iki Aufgabe için toplam 20'), `${label}: 20 minutes for both Aufgaben`);
    const start = page.locator('.wt-editor [data-wt-reply-start]');
    ok(await start.count() === 1 && (await start.locator('p[lang="de"]').textContent()) === set.replyStart, `${label}: printed opening above the text box`);
    ok((await page.locator('[data-wt-count]').textContent()).includes('0'), `${label}: opening does not count`);
    const state = () => page.locator('[data-wt-state]').textContent();
    await page.fill('textarea', words(12));
    ok((await state()).includes('15') && (await state()).includes('0 puan'), `${label}: under 15 words = 0 points`);
    await page.fill('textarea', words(17));
    ok((await state()).includes('19–15') && (await state()).includes('2 puan düşülür'), `${label}: 19–15 words = −2`);
    await page.fill('textarea', words(22));
    ok((await state()).includes('24–20') && (await state()).includes('1 puan düşülür'), `${label}: 24–20 words = −1`);
    await page.fill('textarea', words(30));
    ok(await page.locator('[data-wt-state].is-ok').count() === 1, `${label}: 30 words fine`);
    ok(await overflow(page) <= 0, `${label}: no horizontal overflow`);
    if (s === 'set-1') await page.screenshot({ path: shot(`oesd-a1-email-${s}-${w}-${theme}.png`), fullPage: true });
    await page.locator('[data-wt-submit]').click(); await page.waitForTimeout(400);
    ok((await page.locator('[data-wt-model] .wt-text').textContent()) === set.model.text, `${label}: model answer`);
    ok(await page.locator('[data-wt-result] [data-wt-reply-start]').count() === 2, `${label}: opening before my text and the model answer`);
    ok(await overflow(page) <= 0, `${label}: result without overflow`);
    await page.evaluate(() => localStorage.clear());
  }
  await ctx.close();
}

// German interface: the deduction line.
const de = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const dp = await de.newPage();
await dp.goto(`${B}#exams/oesd/a1/schreiben/2/set-1`); await dp.waitForTimeout(900);
await dp.click('.lang button[data-lang="de"]'); await dp.waitForTimeout(500);
await dp.fill('textarea', words(22));
ok((await dp.locator('[data-wt-state]').textContent()).includes('24–20 Wörter'), 'German counter: 24–20 Wörter');
await de.close();

console.log('screenshots', shotDir);
await browser.close();
done(errors);
