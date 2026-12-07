// Teil/Aufgabe cards of every exam section: the set list starts right under the card title, even when the cards in a row have
// different numbers of sets (e.g. ÖSD A1 Schreiben: 5 and 10). Checks every section listed in js/examsData.js at 1280 and 390 px
// (light), every card with sets: the gap between the title (or the heading) and the first set is small.
// Run like the other exam tests (static server on port 8765): node tests/exams/teil-cards.mjs
import fs from 'fs';
import vm from 'vm';
import { chromium, B, shot, checker } from './lib.mjs';
const w = {}; vm.runInNewContext(fs.readFileSync('js/examsData.js', 'utf8'), { window: w });
const data = Object.values(w).find(v => v && Array.isArray(v.exams));
const routes = [];
for (const exam of data.exams) for (const level of exam.levels || []) for (const section of level.sections || []) {
  if (!(section.teile || []).some(t => (t.exercises || []).some(e => e && (e.href || e.set)))) continue;
  routes.push({ name: `${exam.id}/${level.id}/${section.id}`, hash: ['exams', exam.id, exam.skipLevel ? null : level.id, section.id].filter(Boolean).join('/'),
    counts: section.teile.map(t => (t.exercises || []).filter(e => e && (e.href || e.set)).length) });
}
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
for (const width of [1280, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  for (const r of routes) {
    await page.goto('about:blank'); await page.goto(`${B}#${r.hash}`);
    await page.waitForSelector('.exam-teil', { timeout: 15000 }).catch(() => {});
    const gaps = await page.$$eval('.exam-teil', cards => cards.map(card => {
      const list = card.querySelector('.exam-sets');
      if (!list) return null;
      const above = card.querySelector('.exam-teil-title') || card.querySelector('.exam-card-top');
      return Math.round(list.getBoundingClientRect().top - above.getBoundingClientRect().bottom);
    }));
    const real = gaps.filter(g => g !== null);
    ok(real.length > 0 && real.every(g => g >= 0 && g <= 24), `${width} ${r.name} (sets ${r.counts.join('/')}): sets right under the title, gaps ${real.join(', ')} px`);
  }
  if (width === 1280) { await page.goto('about:blank'); await page.goto(`${B}#exams/oesd/a1/schreiben`); await page.waitForTimeout(800); await page.screenshot({ path: shot('teil-cards-oesd-a1-schreiben-1280.png'), fullPage: true }); }
  await page.close();
}
await browser.close();
done(errors);
