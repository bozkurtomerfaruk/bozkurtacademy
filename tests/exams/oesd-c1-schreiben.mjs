// ÖSD C1 Schreiben: Aufgabe 1 shows the received e-mail with the candidate's notes (➩) and the reply head (An, Betreff),
// recommended length 150–200; Aufgabe 2 shows the three-topic note, the statistics table (Thema A) or the article
// (Thema B under the situation, Thema C: the whole Lesen article with its subheadings), at least 250 words, and warns below 170. Shared time note, overflow at 390 px light and dark.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd-c1-schreiben.mjs
import fs from 'fs';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const sets = n => fs.readdirSync(`data/exams/oesd/c1/schreiben/teil-${n}`).filter(f => /^set-\d+\.json$/.test(f)).length;
const read = (n, s) => JSON.parse(fs.readFileSync(`data/exams/oesd/c1/schreiben/teil-${n}/set-${s}.json`, 'utf8'));

for (const [w, theme] of [[1280, 'light'], [390, 'light'], [390, 'dark']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, theme);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  for (const n of [1, 2]) for (let s = 1; s <= sets(n); s++) {
    const set = read(n, s), label = `${w} ${theme} Aufgabe ${n} set-${s}`;
    await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/c1/schreiben/${n}/set-${s}`); await page.waitForTimeout(900);
    ok((await page.locator('[data-wt-shared]').textContent()).includes('iki Aufgabe için toplam 90'), `${label}: shared time note`);
    if (n === 1) {
      const notes = await page.locator('.wt-mail .wt-mail-notes li').allTextContents();
      ok(notes.join('|') === set.mail.notes.join('|'), `${label}: the notes under the received e-mail`);
      const head = await page.locator('.wt-email-head').textContent();
      ok(head.includes(`Betreff: ${set.emailHead.subject}`), `${label}: reply head`);
      ok((await page.locator('#examTask').textContent()).includes('150'), `${label}: recommended length shown`);
    } else {
      ok((await page.locator('[data-wt-choice]').textContent()).includes('üç temadan'), `${label}: note about three topics`);
      if (set.chart) ok(await page.locator('.wt-task table tr').count() === set.chart.rows.length + 1, `${label}: statistics table`);
      if (set.reading) {
        const reading = page.locator('.wt-reading');
        ok(await reading.count() === 1, `${label}: the article on the task page`);
        const plain = set.reading.paragraphs.filter(p => typeof p === 'string');
        const shown = await reading.locator('p:not(.wt-ad-title):not(.wt-reading-byline):not(.wt-reading-heading)').allTextContents();
        ok(shown.join('|') === plain.join('|'), `${label}: every paragraph of the article (${plain.length})`);
        ok(await reading.locator('.wt-reading-heading').count() === set.reading.paragraphs.length - plain.length, `${label}: subheadings`);
        // Thema B: article right under the situation (before the task); Thema C: the Lesen article after the task.
        const first = await page.locator('.wt-task').evaluate(el => {
          const r = el.querySelector('.wt-reading'), p = el.querySelector('.wt-points');
          return !!(r.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING);
        });
        ok(first === !!set.readingFirst, `${label}: article ${set.readingFirst ? 'before' : 'after'} the points`);
      }
      await page.fill('textarea', 'Die Statistik zeigt interessante Unterschiede zwischen den Altersgruppen.');
      ok((await page.locator('[data-wt-state]').textContent()).includes('170'), `${label}: counter warns below 170 words`);
      await page.fill('textarea', '');
    }
    ok(await overflow(page) <= 0, `${label}: no horizontal overflow`);
    if (s === 1 || (n === 2 && s <= 3)) await page.screenshot({ path: shot(`oesd-c1-schreiben-a${n}-s${s}-${w}-${theme}.png`), fullPage: true });
  }
  await ctx.close();
}
console.log('screenshots', shotDir);
await browser.close();
done(errors);
