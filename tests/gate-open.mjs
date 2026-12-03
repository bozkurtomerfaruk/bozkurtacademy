// Testler için: öğrenci kapısını (js/student-gate.js) bu tarayıcı bağlamında açık başlatır. Yalnızca testte, Playwright'ın
// istek yönlendirmesiyle dosyanın içeriği değiştirilir; sitede kapıyı atlatan bir ayar yoktur.
// Kullanım: import { openGate } from './gate-open.mjs'; await openGate(context);
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MARK = "let status = teacherHint ? 'open' : hint() ? 'unknown' : 'visitor';";

export async function openGate(context) {
  const src = fs.readFileSync(path.join(ROOT, 'js/student-gate.js'), 'utf8');
  if (!src.includes(MARK)) throw new Error('tests/gate-open.mjs: js/student-gate.js içinde başlangıç durumu satırı bulunamadı');
  // session.js ziyaretçide de settle('visitor') çağırır; testte açık kalsın.
  const body = src.replace(MARK, "let status = 'open';").replace('function settle(next) {', 'function settle(next) { return;');
  await context.route('**/js/student-gate.js*', route => route.fulfill({ status: 200, contentType: 'text/javascript', body }));
}

// Ziyaretçi olarak alıştırma ve sınav setlerini açan testler için: bu tarayıcıdaki her yeni bağlam kapıyı açık başlatır.
// Kullanım: const browser = openGateBrowser(await chromium.launch());
export function openGateBrowser(browser) {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...args) => { const ctx = await newContext(...args); await openGate(ctx); return ctx; };
  browser.newPage = async (...args) => { const ctx = await browser.newContext(...args); const page = await ctx.newPage(); return page; };
  return browser;
}
