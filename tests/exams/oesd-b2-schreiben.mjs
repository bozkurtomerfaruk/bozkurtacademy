// ÖSD B2 Schreiben: Aufgabe 1 shows the advert with the candidate's notes and the e-mail head (An, Betreff), Aufgabe 2 the
// three statements before the task and its four points; the shared-time note ("iki Aufgabe … 90"), the choice note,
// the word counter (100–150, under 60 = 0 points in Aufgabe 2), the model answer, overflow at 390 px light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-b2-schreiben.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const sets = n => fs.readdirSync(`data/exams/oesd/b2/schreiben/teil-${n}`).filter(f => /^set-\d+\.json$/.test(f)).length;
const read = (n, s) => JSON.parse(fs.readFileSync(`data/exams/oesd/b2/schreiben/teil-${n}/set-${s}.json`, 'utf8'));

for (const [w, theme] of [[1280, 'light'], [390, 'light'], [390, 'dark']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(B + '#exams/oesd/b2/schreiben'); await page.waitForTimeout(800);
  ok(await page.locator('a.exam-start[href^="#exams/oesd/b2/schreiben/"]').count() === sets(1) + sets(2), `${w} ${theme}: a start link for every set`);
  for (const n of [1, 2]) for (let s = 1; s <= sets(n); s++) {
    const set = read(n, s), label = `${w} ${theme} Aufgabe ${n} set-${s}`;
    await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/b2/schreiben/${n}/set-${s}`); await page.waitForTimeout(900);
    const task = page.locator('.wt-task');
    ok((await page.locator('[data-wt-shared]').textContent()).includes('iki Aufgabe için toplam 90'), `${label}: shared time note (Aufgabe, 90)`);
    if (n === 1) {
      const notes = await page.locator('.wt-ad-notes li').allTextContents();
      ok(notes.join('|') === set.ad.notes.join('|') && (await page.locator('.wt-ad-notes-title').textContent()) === 'Ihre Notizen:', `${label}: the notes on the advert`);
      const head = await page.locator('.wt-email-head').textContent();
      ok(head.includes(`An: ${set.emailHead.to}`) && head.includes(`Betreff: ${set.emailHead.subject}`), `${label}: e-mail head`);
      ok(await page.locator('[data-wt-choice]').count() === 0, `${label}: no choice note`);
    } else {
      const order = await task.evaluate(el => { const q = el.querySelector('.wt-quotes'), p = el.querySelector('.wt-points'); return !!(q && p && (q.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      ok(order && await page.locator('.wt-quotes blockquote').count() === 3, `${label}: three statements before the task and its points`);
      ok(await page.locator('.wt-points li').count() === 4, `${label}: four points`);
      ok(await page.locator('[data-wt-choice]').count() === 1, `${label}: choice note (A or B)`);
      await page.fill('textarea', 'Ich finde Fitness-Apps gut, weil sie motivieren.');
      ok((await page.locator('[data-wt-state]').textContent()).includes('60'), `${label}: counter warns below 60 words`);
      await page.fill('textarea', '');
    }
    ok((await page.locator('textarea').getAttribute('placeholder')).startsWith(n === 1 ? 'Sehr geehrte' : 'Ich halte'), `${label}: placeholder for the text type`);
    ok(await overflow(page) <= 0, `${label}: no horizontal overflow`);
    if (s === 1) await page.screenshot({ path: shot(`oesd-b2-schreiben-a${n}-${w}-${theme}.png`), fullPage: true });
  }
  await ctx.close();
}
console.log('screenshots', shotDir);
await browser.close();
done(errors);
