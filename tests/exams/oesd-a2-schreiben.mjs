// ÖSD A2 Schreiben: one Schreibaufgabe, a friend's e-mail with four questions. The page shows the e-mail, the four questions,
// the reply head (An, "AW: …") and the opening printed on answer sheet 2 above the text box; that opening never counts as words.
// Counter: under 26 words 0 points, 26–39 a 1–3 point deduction, 40+ fine. After submitting, the opening stands before the
// student's text and before the model answer. The single task is called "Schreibaufgabe" (list, heading, step). Overflow at 390 px light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-a2-schreiben.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const dir = 'data/exams/oesd/a2/schreiben/teil-1';
const sets = fs.readdirSync(dir).filter(f => /^set-\d+\.json$/.test(f)).map(f => f.replace('.json', '')).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
const read = s => JSON.parse(fs.readFileSync(`${dir}/${s}.json`, 'utf8'));
const words = n => Array.from({ length: n }, (_, i) => `Wort${i}`).join(' ');

for (const [w, theme] of [[1280, 'light'], [390, 'light'], [390, 'dark']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${B}#exams/oesd/a2/schreiben`); await page.waitForTimeout(800);
  ok((await page.locator('.exam-teil h3').allTextContents()).join('|') === 'Schreibaufgabe', `${w} ${theme}: the part is called Schreibaufgabe`);
  ok(await page.locator('.exam-teil .exam-sets li').count() === sets.length, `${w} ${theme}: all ${sets.length} sets listed`);
  for (const s of sets) {
    const set = read(s), label = `${w} ${theme} ${s}`;
    await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/a2/schreiben/1/${s}`); await page.waitForTimeout(900);
    ok((await page.locator('h2, h1').filter({ hasText: 'Schreibaufgabe · ' + set.title }).count()) >= 1, `${label}: heading "Schreibaufgabe · ${set.title}"`);
    ok((await page.locator('.exam-steps').textContent()).includes('Schreibaufgabe · '), `${label}: step shows Schreibaufgabe`);
    ok((await page.locator('.wt-mail blockquote').textContent()).includes(set.mail.text.split('\n')[1]), `${label}: the friend's e-mail`);
    ok((await page.locator('.wt-points li').allTextContents()).join('|') === set.points.join('|'), `${label}: the four questions`);
    ok((await page.locator('.wt-email-head').textContent()).includes(`Betreff: AW: ${set.mail.subject}`), `${label}: reply head`);
    ok(await page.locator('[data-wt-shared], [data-wt-choice]').count() === 0, `${label}: no shared-time or choice note`);
    const start = page.locator('.wt-editor [data-wt-reply-start]');
    ok(await start.count() === 1 && (await start.locator('p[lang="de"]').textContent()) === set.replyStart, `${label}: printed opening above the text box`);
    ok(await start.evaluate(el => !!(el.compareDocumentPosition(document.getElementById('wtText')) & Node.DOCUMENT_POSITION_FOLLOWING)), `${label}: opening before the textarea`);
    ok((await page.locator('[data-wt-count]').textContent()).includes('0'), `${label}: opening does not count`);
    await page.fill('textarea', words(20));
    ok((await page.locator('[data-wt-state]').textContent()).includes('26'), `${label}: under 26 words = 0 points`);
    await page.fill('textarea', words(33));
    ok((await page.locator('[data-wt-state]').textContent()).includes('1–3 puan'), `${label}: 26–39 words = deduction`);
    await page.fill('textarea', words(48));
    ok(await page.locator('[data-wt-state].is-ok').count() === 1, `${label}: 48 words fine`);
    ok(await overflow(page) <= 0, `${label}: no horizontal overflow`);
    if (s === sets[0]) await page.screenshot({ path: shot(`oesd-a2-schreiben-${s}-${w}-${theme}.png`), fullPage: true });
    await page.locator('[data-wt-submit]').click(); await page.waitForTimeout(400);
    const mine = page.locator('[data-wt-result] [data-wt-reply-start]');
    ok(await mine.count() === 2, `${label}: opening before my text and before the model answer`);
    ok((await page.locator('[data-wt-model] .wt-text').textContent()) === set.model.text, `${label}: model answer`);
    ok(await overflow(page) <= 0, `${label}: result without overflow`);
    if (s === sets[0]) await page.screenshot({ path: shot(`oesd-a2-schreiben-${s}-result-${w}-${theme}.png`), fullPage: true });
    await page.evaluate(() => localStorage.clear());
  }
  await ctx.close();
}
console.log('screenshots', shotDir);
await browser.close();
done(errors);
