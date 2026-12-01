// ÖSD card: B1 leads to the Goethe B1 sets (same joint exam), the other levels are "Yakında".
// Old or typed ÖSD B1 addresses open the matching Goethe B1 address. Mobile overflow and dark mode.
// Run like the other exam tests (static server on port 8765): node tests/exams/oesd.mjs
import { createRequire } from 'module';
import { chromium, B, shot, shotDir, checker } from './lib.mjs';
const require = createRequire(import.meta.url);
const browser = await chromium.launch();
const { ok, done } = checker();
const errors = [];
const hash = page => decodeURIComponent(page.url().split('#')[1] || '');
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

// Step 1: the ÖSD card is a link now and shows only the open level.
await page.goto(B + '#exams'); await page.waitForTimeout(900);
const card = page.locator('a.exam-card[href="#exams/oesd"]');
ok(await card.count() === 1, 'ÖSD card is a link');
ok((await card.locator('.exam-chip').allTextContents()).join(',') === 'B1', 'ÖSD card shows the B1 chip only');
ok(await page.locator('.exam-card.is-soon').count() === 0, 'no exam card is "Yakında" any more');

// Step 2: five level cards, four of them "Yakında", B1 links to Goethe B1.
await card.click(); await page.waitForTimeout(700);
ok(hash(page) === 'exams/oesd', 'level step of ÖSD');
ok(await page.locator('.exam-level-card').count() === 5, 'five ÖSD levels');
const soon = page.locator('.exam-level-card.is-soon');
ok(await soon.count() === 4, 'A1, A2, B2, C1 are "Yakında"');
ok(await soon.locator('a').count() === 0 && (await soon.first().getAttribute('aria-disabled')) === 'true', 'soon cards are not links');
ok((await soon.first().textContent()).includes('Yakında'), 'soon card shows "Yakında"');
const b1 = page.locator('a.exam-level-card');
ok(await b1.count() === 1 && await b1.getAttribute('href') === '#exams/goethe/b1', 'B1 card links to #exams/goethe/b1');
ok((await b1.textContent()).includes('Goethe-Zertifikat B1 ile aynı ortak sınav'), 'B1 card explains the joint exam');
ok((await b1.textContent()).includes('ÖSD Zertifikat B1'), 'B1 card shows the official name');
await page.screenshot({ path: shot('oesd-levels-1280.png'), fullPage: true });
await b1.click(); await page.waitForTimeout(700);
ok(hash(page) === 'exams/goethe/b1', 'click opens the Goethe B1 sections');

// Typed addresses: ÖSD B1 (with section and set) → Goethe B1; a "Yakında" level → ÖSD level step.
for (const [from, to] of [
  ['oesd/b1', 'exams/goethe/b1'],
  ['oesd/b1/lesen', 'exams/goethe/b1/lesen'],
  ['oesd/b1/lesen/1/set-2', 'exams/goethe/b1/lesen/1/set-2'],
  ['oesd/b2', 'exams/oesd'],
  ['oesd/c1/lesen', 'exams/oesd']
]) {
  await page.goto(B + '#exams/' + from); await page.waitForTimeout(900);
  ok(hash(page) === to, `#exams/${from} → #${to}`);
}
ok(await page.locator('.exam-level-card').count() === 5, 'soon level address shows the ÖSD levels');
const set = page.locator('[data-task-check]');
await page.goto(B + '#exams/oesd/b1/lesen/1/set-1'); await page.waitForTimeout(900);
ok(await set.count() === 1, 'redirected set address opens the Goethe B1 set');

// German interface: texts change.
await page.goto(B + '#exams/oesd'); await page.waitForTimeout(700);
await page.click('.lang button[data-lang="de"]'); await page.waitForTimeout(700);
const de = await page.locator('a.exam-level-card').textContent();
ok(de.includes('Zu den Goethe-B1-Sets') && (await page.locator('.exam-level-card.is-soon').first().textContent()).includes('Demnächst'), 'German texts');
await page.click('.lang button[data-lang="tr"]'); await page.waitForTimeout(500);

// Phone width, light and dark.
for (const scheme of ['light', 'dark']) {
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await mctx.addInitScript(t => { try { localStorage.setItem('ba-theme', t) } catch (_) {} }, scheme);
  const m = await mctx.newPage();
  m.on('pageerror', e => errors.push(e.message));
  await m.goto(B + '#exams/oesd'); await m.waitForTimeout(900);
  ok(await overflow(m) <= 0, `no horizontal overflow at 390 px (${scheme})`);
  await m.screenshot({ path: shot(`oesd-levels-390-${scheme}.png`), fullPage: true });
  await mctx.close();
}

// The student gate stays closed for visitors (the other checks run with the gate open, see lib.mjs):
// a redirected ÖSD B1 set address leads to the page for visitors, the level step stays open.
const raw = await require(process.env.PW || 'playwright').chromium.launch();
const vctx = await raw.newContext();
const v = await vctx.newPage();
await v.goto(B + '#exams/oesd'); await v.waitForTimeout(900);
ok(await v.locator('.exam-level-card').count() === 5, 'visitor: ÖSD levels are visible');
await v.goto(B + '#exams/oesd/b1/lesen/1/set-1'); await v.waitForTimeout(1200);
const at = new URL(v.url());
// After signing in the student comes back to the Goethe B1 set (the address is already redirected).
ok(at.pathname === '/almanca-alistirmalari/' && at.searchParams.get('devam') === '#exams/goethe/b1/lesen/1/set-1',`visitor: ÖSD B1 set → page for visitors (${at.pathname}${at.search})`);
await raw.close();

console.log('screenshots', shotDir);
await browser.close();
done(errors);
