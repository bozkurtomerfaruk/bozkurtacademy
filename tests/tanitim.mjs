// Tanıtım sayfası (/almanca-alistirmalari/, /de/deutsch-uebungen/, /en/german-exercises/) ve kilitlerin kalkması.
// Çalıştırma: npm run test:tanitim (Firebase gerekmez; ziyaretçi olarak açılır). Ekran görüntüleri: $S ya da geçici klasör.
// Denetlenen: üç dil × 390/1440 × açık/koyu taşma yok, ekran görüntülerinin doğru tema sürümü yükleniyor, örnek soru
// kutusu (seçmeli, boşluk + Enter, sıralama, boş gönderim, yeniden dene, çağrı kutusu), en az 3 deneme dersi düğmesi,
// "Öğrenci girişi" düğmesi, sınav dökümü veriyle aynı, SEO başlık/açıklama, hreflang, "Cloudflare" geçmiyor;
// menüde ve gramer dersinde kilit simgesi ya da "öğrencilere özel" notu yok; ziyaretçi alıştırma/sınav listelerini görmez.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const shotDir = process.env.S || fs.mkdtempSync(path.join(os.tmpdir(), 'tanitim-'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  let file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://localhost:${server.address().port}`;

const fails = [];
const ok = (cond, label) => { console.log((cond ? 'ok   ' : 'FAIL ') + label); if (!cond) fails.push(label); };
const errors = [];
const browser = await chromium.launch();
async function newPage(width = 1440, theme = 'light') {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.addInitScript((t) => { try { localStorage.setItem('ba-theme', t); } catch (_) {} }, theme);
  // Ziyaretçi Firebase yüklemez; dış istek (sayaç) yapılmasın.
  await ctx.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  return { ctx, page };
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Veriden beklenen sınav dökümü (scripts/build-pages.mjs ile aynı kural: set içeren Teil'ler).
const w = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/examsData.js'), 'utf8'), { window: w });
// Ortak sınav seviyeleri (redirect, ör. ÖSD B1 = Goethe B1) kendi satırıyla görünür; "Yakında" seviyeler görünmez.
const hasSet = (l) => (l.sections || []).some((s) => s.teile.some((t) => (t.exercises || []).some((x) => x?.set)));
const expected = w.BA_EXAMS.exams.filter((e) => !e.comingSoon).map((e) => ({
  id: e.id,
  levels: e.levels.filter((l) => !l.comingSoon && (l.redirect || hasSet(l))).length,
  sets: e.levels.reduce((n, l) => n + (l.sections || []).reduce((m, s) => m + s.teile.reduce((k, t) => k + (t.exercises || []).filter((x) => x?.set).length, 0), 0), 0),
  redirects: e.levels.filter((l) => !l.comingSoon && l.redirect).map((l) => `${l.id.toUpperCase()} = ${l.redirect.exam === 'goethe' ? 'Goethe' : l.redirect.exam} ${l.redirect.level.toUpperCase()}`)
})).filter((e) => e.levels > 0);

const PAGES = [
  { lang: 'tr', path: '/almanca-alistirmalari/', login: 'Öğrenci girişi', contact: '/iletisim/', right: 'Doğru!', wrong: 'Doğrusu:', ai: 'Yapay Zekâ', more: 'soru öğrencilerime açık' },
  { lang: 'de', path: '/de/deutsch-uebungen/', login: 'Zum Login', contact: '/de/kontakt/', right: 'Richtig!', wrong: 'Richtig ist:', ai: 'KI-Feedback', more: 'solcher Aufgaben' },
  { lang: 'en', path: '/en/german-exercises/', login: 'Student login', contact: '/en/contact/', right: 'Correct!', wrong: 'The answer is:', ai: 'AI Feedback', more: 'questions like these' }
];

for (const P of PAGES) {
  const html = fs.readFileSync(path.join(ROOT, P.path, 'index.html'), 'utf8');
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  ok(title.includes('A1–C1') && title.includes(P.ai), `${P.lang}: başlıkta A1–C1 ve yapay zekâ geri bildirimi (${title})`);
  ok(/A1–B2/.test(desc) && /C1/.test(desc) && desc.length <= 160, `${P.lang}: açıklamada A1–B2, C1 ve en çok 160 karakter (${desc.length})`);
  ok(['tr', 'de', 'en', 'x-default'].every((l) => html.includes(`hreflang="${l}"`)), `${P.lang}: hreflang tr/de/en/x-default duruyor`);
  ok(!/cloudflare/i.test(html), `${P.lang}: sayfada "Cloudflare" geçmiyor`);
  ok(!/ba-lock|data-ba-gated|Öğrencilere özel|Nur für Lernende|Students only/.test(html), `${P.lang}: sayfada kilit ya da "öğrencilere özel" etiketi yok`);

  for (const width of [390, 1440]) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await newPage(width, theme);
      await page.goto(BASE + P.path); await page.waitForTimeout(500);
      // Tembel yüklenen görüntüler için sayfayı baştan sona kaydır.
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
      await page.waitForFunction(() => [...document.querySelectorAll('.gt-shot img')].filter((i) => getComputedStyle(i).display !== 'none').every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 10000 }).catch(() => {});
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
      ok(await overflow(page) <= 0, `${P.lang} ${width} ${theme}: yatay taşma yok`);
      const shots = await page.evaluate((t) => [...document.querySelectorAll('.gt-shot')].map((f) => {
        const vis = [...f.querySelectorAll('img')].filter((i) => getComputedStyle(i).display !== 'none');
        return { n: vis.length, theme: vis[0]?.className, loaded: vis[0]?.complete && vis[0]?.naturalWidth > 0, alt: vis[0]?.alt, src: vis[0]?.getAttribute('src') };
      }), theme);
      ok(shots.length === 4 && shots.every((s) => s.n === 1 && s.theme === `gt-shot-${theme}` && s.loaded && s.alt.length > 20 && s.src.includes(`-${P.lang}-${theme}.webp`)),
        `${P.lang} ${width} ${theme}: 4 ekran görüntüsü, tema ve dile uygun sürüm yüklendi, alt metinli${shots.every((s) => s.loaded) ? "" : " " + JSON.stringify(shots)}`);
      if (width === 390 && theme === 'light') {
        const ctas = await page.locator(`main a.btn[href="${P.contact}"]:visible`).count();
        ok(ctas >= 3, `${P.lang}: görünür deneme dersi düğmesi ${ctas} (en az 3)`);
        if (P.lang === 'tr') {
          // TR'de deneme dersi düğmeleri tek ifade: "Deneme dersi için yaz" (başında "Ücretsiz" olabilir).
          const labels = (await page.locator(`main a.btn[href="${P.contact}"]`).allTextContents()).map((x) => x.trim());
          ok(labels.length >= 4 && labels.every((x) => x === 'Deneme dersi için yaz' || x === 'Ücretsiz deneme dersi için yaz'), `tr: deneme dersi düğmeleri tutarlı (${[...new Set(labels)].join(' | ')})`);
          ok((await page.locator('[data-gt-cta] a.btn').textContent()).trim() === 'Deneme dersi için yaz', 'tr: örnek soru kutusundan sonraki düğme "Deneme dersi için yaz"');
        }
        ok((await page.locator('.lp-actions [data-gt-login]').textContent()).trim() === P.login, `${P.lang}: giriş düğmesi "${P.login}"`);
        const cards = await page.evaluate(() => [...document.querySelectorAll('.gt-exam')].map((c) => ({ id: c.dataset.exam, levels: c.querySelectorAll('dl > div').length, meta: c.querySelector('.gt-exam-meta').textContent })));
        ok(cards.length === expected.length && expected.every((e) => { const c = cards.find((x) => x.id === e.id); return c && c.levels === e.levels && (e.sets ? c.meta.includes(String(e.sets)) : e.redirects.every((r) => c.meta.includes(r))); }),
          `${P.lang}: sınav dökümü js/examsData.js ile aynı (${cards.map((c) => `${c.id}:${c.levels}`).join(' ')})`);
        const stats = await page.locator('.gt-stats').textContent();
        ok(stats.includes('A1–B2') && stats.includes('A1–C1'), `${P.lang}: sayı şeridinde A1–B2 alıştırma ve A1–C1 sınav ayrı`);

        // Örnek soru kutusu.
        ok(await page.locator('[data-gt-cta]').isHidden(), `${P.lang}: çağrı kutusu cevaptan önce gizli`);
        const q1 = page.locator('form[data-gt-q="choice"]');
        await q1.locator('[data-gt-check]').click();
        ok(await q1.locator('[data-gt-result]').getAttribute('data-state') === 'empty' && await q1.locator('[data-gt-why]').isHidden(), `${P.lang}: boş gönderimde uyarı, açıklama gizli`);
        await q1.locator('input[value="wohnt"]').check({ force: true });
        await q1.locator('[data-gt-check]').click();
        ok(await q1.locator('[data-gt-result]').getAttribute('data-state') === 'wrong' && (await q1.locator('[data-gt-verdict]').textContent()).includes(`${P.wrong} wohne`) && await q1.locator('[data-gt-why]').isVisible(),
          `${P.lang}: seçmeli yanlış → "${P.wrong} wohne" ve açıklama`);
        ok(await page.locator('[data-gt-cta]').isVisible() && (await page.locator('[data-gt-cta]').textContent()).includes(P.more) && /\d/.test(await page.locator('[data-gt-cta] strong').textContent()),
          `${P.lang}: cevaptan sonra "${P.more}" çağrısı, soru sayısı veriden`);
        if (P.lang === 'de') { const t = (await page.locator('[data-gt-cta] p').textContent()).replace(/\s+/g, ' '); ok(/Mehr als \d{1,3}(\.\d{3})* solcher Aufgaben/.test(t) && !t.includes('+'), `de: "Mehr als <Zahl> solcher Aufgaben" ohne + (${t.slice(0, 40)})`); }
        // ÖSD: kendi setleri varsa üst bilgi set sayısını, yoksa yalnız ortak sınav eşleşmesini (ör. "B1 = Goethe B1") gösterir.
        const oesd = expected.find((e) => e.id === 'oesd');
        if (oesd) {
          const meta = cards.find((c) => c.id === 'oesd')?.meta || '';
          const want = oesd.sets ? String(oesd.sets) : oesd.redirects.join(' · ');
          ok(oesd.sets ? meta.includes(want) && !oesd.redirects.some((r) => meta.includes(r)) : meta === want, `${P.lang}: ÖSD kartı üst bilgisi veriden (${meta})`);
        }
        ok(await q1.locator('input[value="wohne"]').isDisabled(), `${P.lang}: kontrol sonrası seçenekler kilitli`);
        await q1.locator('[data-gt-retry]').click();
        await q1.locator('input[value="wohne"]').check({ force: true });
        await q1.locator('input[value="wohne"]').press('Enter');
        ok(await q1.locator('[data-gt-result]').getAttribute('data-state') === 'right' && (await q1.locator('[data-gt-verdict]').textContent()) === P.right, `${P.lang}: yeniden dene + Enter ile doğru`);
        const q2 = page.locator('form[data-gt-q="gap"]');
        await q2.locator('input').fill('den'); await q2.locator('input').press('Enter');
        ok(await q2.locator('[data-gt-result]').getAttribute('data-state') === 'wrong' && (await q2.locator('[data-gt-verdict]').textContent()).includes('mit dem Bus'), `${P.lang}: boşluk yanlış (Enter) → "mit dem Bus"`);
        await q2.locator('[data-gt-retry]').click();
        await q2.locator('input').fill(' Dem '); await q2.locator('input').press('Enter');
        ok(await q2.locator('[data-gt-result]').getAttribute('data-state') === 'right', `${P.lang}: boşluk doğru (büyük harf ve boşluk önemsiz)`);
        const q3 = page.locator('form[data-gt-q="order"]');
        await q3.locator('[data-gt-check]').click();
        ok(await q3.locator('[data-gt-result]').getAttribute('data-state') === 'empty', `${P.lang}: sıralama boş gönderimde uyarı`);
        for (const word of ['weil', 'ich', 'habe', 'keine Zeit']) await q3.locator(`[data-gt-bank] [data-word="${word}"]`).click();
        await q3.locator('[data-gt-check]').click();
        ok(await q3.locator('[data-gt-result]').getAttribute('data-state') === 'wrong' && (await q3.locator('[data-gt-verdict]').textContent()).includes('weil ich keine Zeit habe'), `${P.lang}: sıralama yanlış → doğru cümle gösterilir`);
        await q3.locator('[data-gt-retry]').click();
        ok(await q3.locator('[data-gt-line] [data-word]').count() === 0, `${P.lang}: yeniden dene kelimeleri geri koyar`);
        await q3.locator('[data-gt-bank] [data-word="ich"]').click();
        await q3.locator('[data-gt-line] [data-word="ich"]').click();
        ok(await q3.locator('[data-gt-bank] [data-word="ich"]').count() === 1, `${P.lang}: cümledeki kelimeye dokununca geri döner`);
        for (const word of ['weil', 'ich', 'keine Zeit', 'habe']) await q3.locator(`[data-gt-bank] [data-word="${word}"]`).click();
        await q3.locator('[data-gt-check]').click();
        ok(await q3.locator('[data-gt-result]').getAttribute('data-state') === 'right', `${P.lang}: sıralama doğru`);
        ok(await overflow(page) <= 0, `${P.lang} 390: cevaplardan sonra da taşma yok`);
      }
      await page.screenshot({ path: path.join(shotDir, `tanitim-${P.lang}-${width}-${theme}.png`), fullPage: true });
      await ctx.close();
    }
  }
}

// Vitrin yok: ziyaretçi #exercises ve #exams listelerini de görmez (tanıtım sayfası); kilit simgesi hiçbir yerde yok.
{
  const { ctx, page } = await newPage(1280);
  await page.goto(`${BASE}/index.html#exercises`); await page.waitForURL(/almanca-alistirmalari/, { timeout: 5000 }).catch(() => {});
  ok(page.url().includes('/almanca-alistirmalari/?devam=%23exercises'), `ziyaretçi #exercises → tanıtım sayfası (${page.url().replace(BASE, '')})`);
  ok(await page.locator('.nav-link[data-ba-gated]').count() === 0, 'menüde "Alıştırmalar" kilitsiz');
  await page.goto('about:blank'); await page.goto(`${BASE}/index.html#exams/goethe/b1/lesen/1`); await page.waitForURL(/almanca-alistirmalari/, { timeout: 5000 }).catch(() => {});
  ok(page.url().includes('/almanca-alistirmalari/?devam='), `ziyaretçi sınav listesi → tanıtım sayfası (${page.url().replace(BASE, '')})`);
  await page.goto(`${BASE}/almanca-gramer/a1/artikel/`); await page.waitForTimeout(600);
  ok(await page.locator('.a1-practice [data-a1-practice]').count() === 1 && await page.locator('.ba-lock').count() === 0, 'gramer dersinde alıştırma düğmesi var, kilit notu yok');
  await page.goto(`${BASE}/almanca-sinav-hazirlik/`); await page.waitForTimeout(400);
  ok(await page.locator('[data-ba-gated], .ba-lock').count() === 0, 'sınav hazırlık sayfasında (menü ve alt bilgi) kilit yok');
  // Ziyaretçi alıştırmayı açınca yine tanıtım sayfasına gider (kapı aynı).
  await page.goto(`${BASE}/index.html#exercises/A1/artikel/kontext-1`); await page.waitForURL(/almanca-alistirmalari/, { timeout: 5000 }).catch(() => {});
  ok(page.url().includes('/almanca-alistirmalari/?devam='), `ziyaretçi alıştırmayı açınca tanıtım sayfasına yönlenir (${page.url().replace(BASE, '')})`);
  ok((await page.getAttribute('.lp-actions [data-gt-login]', 'href')).startsWith('/giris.html?next='), 'giriş düğmesi alıştırmaya geri dönüş adresini taşır');
  await ctx.close();
}

// Menü "Alıştırmalar" ve "Sınav Hazırlığı": HTML'de ikisi de tanıtım sayfası (dil sürümleri). Ziyaretçide
// orada kalır ve tıklayınca oraya gider; ipucu (baAccount) öğretmen/öğrenci ise js/app.js → gatedNav /#exercises ve /#exams.
{
  const raw = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const navHref = (html, key) => (new RegExp(`<a class="nav-link[^"]*" href="([^"]*)"[^>]*data-i18n="${key}"`).exec(html) || [])[1];
  for (const [file, ex, exam] of [['index.html', '/almanca-alistirmalari/', '/almanca-alistirmalari/'], ['almanca-gramer/a1/artikel/index.html', '/almanca-alistirmalari/', '/almanca-alistirmalari/'],
    ['panel.html', '/almanca-alistirmalari/', '/almanca-alistirmalari/'], ['almanca-sinav-hazirlik/index.html', '/almanca-alistirmalari/', '/almanca-alistirmalari/'], ['de/kontakt/index.html', '/de/deutsch-uebungen/', '/de/deutsch-uebungen/'], ['en/contact/index.html', '/en/german-exercises/', '/en/german-exercises/']]) {
    const html = raw(file);
    ok(navHref(html, 'navExercises') === ex && navHref(html, 'navExams') === exam, `HTML ${file}: menü Alıştırmalar → ${ex}, Sınav Hazırlığı → ${exam}`);
  }
  const { ctx, page } = await newPage(1280);
  const href = (key) => page.getAttribute(`.nav-link[data-i18n="${key}"]`, 'href');
  // Ziyaretçi
  await page.goto(`${BASE}/almanca-gramer/a1/artikel/`); await page.waitForTimeout(400);
  ok(await href('navExercises') === '/almanca-alistirmalari/' && await href('navExams') === '/almanca-alistirmalari/', 'ziyaretçi: gramer dersinde menü bağlantıları tanıtım sayfasında kalır');
  await page.click('.nav-link[data-i18n="navExams"]'); await page.waitForURL(/almanca-alistirmalari/, { timeout: 5000 }).catch(() => {});
  ok(new URL(page.url()).pathname === '/almanca-alistirmalari/', `ziyaretçi: menü "Sınav Hazırlığı" → /almanca-alistirmalari/ (${page.url().replace(BASE, '')})`);
  await page.goto(`${BASE}/almanca-gramer/a1/artikel/`); await page.waitForTimeout(400);
  await page.click('.nav-link[data-i18n="navExercises"]'); await page.waitForURL(/almanca-alistirmalari/, { timeout: 5000 }).catch(() => {});
  ok(new URL(page.url()).pathname === '/almanca-alistirmalari/', `ziyaretçi: menü "Alıştırmalar" → /almanca-alistirmalari/ (${page.url().replace(BASE, '')})`);
  await page.goto(`${BASE}/de/kontakt/`); await page.waitForTimeout(400);
  ok(await href('navExercises') === '/de/deutsch-uebungen/' && await href('navExams') === '/de/deutsch-uebungen/', 'ziyaretçi: /de/kontakt/ menüsü DE tanıtım sayfasına');
  // Ana sayfada yönlendirici ziyaretçinin menü tıklamasını tutmaz; DE seçilince bağlantı DE sürüme döner.
  await page.goto(`${BASE}/`); await page.waitForTimeout(800);
  await page.click('.lang button[data-lang="tr"]');
  ok(await href('navExams') === '/almanca-alistirmalari/', 'ziyaretçi: ana sayfa menüsü "Sınav Hazırlığı" → tanıtım sayfası');
  await page.click('.nav-link[data-i18n="navExams"]'); await page.waitForURL(/almanca-alistirmalari/, { timeout: 5000 }).catch(() => {});
  ok(new URL(page.url()).pathname === '/almanca-alistirmalari/', `ziyaretçi: ana sayfada menü "Sınav Hazırlığı" tanıtım sayfasını açar (${page.url().replace(BASE, '')})`);
  ok(await page.locator('footer a[href="/almanca-sinav-hazirlik/"]').count() === 1, 'sınav hazırlık ders sayfası alt bilgide');
  await page.goto(`${BASE}/`); await page.waitForTimeout(800);
  await page.click('.lang button[data-lang="de"]');
  ok(await href('navExercises') === '/de/deutsch-uebungen/' && await href('navExams') === '/de/deutsch-uebungen/', 'ziyaretçi: ana sayfada DE seçilince menü DE tanıtım sayfasına');
  await page.click('.lang button[data-lang="tr"]');
  await ctx.close();
}
// Öğretmen ipucu (baAccount = teacher; Firebase gerekmeyen sabit sayfalar). Gerçek oturumla: npm run test:kapi.
{
  const { ctx, page } = await newPage(1280);
  await ctx.addInitScript(() => { try { localStorage.setItem('baAccount', 'teacher'); } catch (_) {} });
  const href = (key) => page.getAttribute(`.nav-link[data-i18n="${key}"]`, 'href');
  for (const start of ['/almanca-gramer/a1/artikel/', '/almanca-sinav-hazirlik/', '/de/kontakt/', '/en/german-exercises/', '/panel.html']) {
    await page.goto(`${BASE}${start}`); await page.waitForTimeout(400);
    ok(await href('navExercises') === '/#exercises' && await href('navExams') === '/#exams', `öğretmen ipucu: ${start} menü → /#exercises, /#exams`);
  }
  await page.goto(`${BASE}/almanca-gramer/a1/artikel/`); await page.waitForTimeout(400);
  await page.click('.lang button[data-lang="en"]').catch(() => {}); await page.waitForTimeout(300);
  ok(await href('navExams') === '/#exams', 'öğretmen ipucu: dil değişince de /#exams kalır');
  await page.evaluate(() => { localStorage.removeItem('baAccount'); window.BA.gatedNav(); });
  ok(await href('navExams') === '/en/german-exercises/' && await href('navExercises') === '/en/german-exercises/', 'ipucu silinince (çıkış) menü yine tanıtım sayfasına, seçili dilde');
  await page.evaluate(() => { localStorage.setItem('baLang', 'tr'); });
  await ctx.close();
}

await browser.close();
server.close();
ok(errors.length === 0, `konsol/sayfa hatası yok${errors.length ? ': ' + [...new Set(errors)].slice(0, 5).join(' | ') : ''}`);
console.log(`\nEkran görüntüleri: ${shotDir}`);
if (fails.length) { console.error(`\n${fails.length} FAIL`); process.exit(1); }
console.log('\nPASS');
