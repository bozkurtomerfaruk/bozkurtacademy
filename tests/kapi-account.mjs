// Öğrenci kapısı (js/student-gate.js) uçtan uca, Firebase Emulator ile (auth + firestore). Çalıştırma: npm run test:kapi
// Roller: giriş yok (ziyaretçi), onay bekleyen öğrenci, veli onayı bekleyen 16 yaş altı öğrenci, onaylı öğrenci, öğretmen;
// oturumu açık ama ipucu (baAccount) silinmiş öğretmen, onaylı ve onaysız öğrenci (tanıtım sayfasından en fazla bir geçiş).
// Derin bağlantılar (listeler, paket, soru, sınav seti, Schreiben/form, seviye sonu), eski bağlantı, menü, sınav hazırlık sayfası,
// gramer sayfasındaki düğme, ödev bağlantısı, girişten sonra geri dönüş, tanıtım sayfası (TR/DE/EN, 390/1440, açık/koyu).
// Ziyaretçide hiçbir soru dosyası ve Firebase dosyası istenmemeli. Ekran görüntüleri: $S ya da geçici klasör.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PROJECT = 'demo-bozkurtacademy';
const RULES = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
const TEACHER = RULES.match(/function teacherUid\(\)\s*{\s*return '([^']+)'/)[1];
const shotDir = process.env.S || fs.mkdtempSync(path.join(os.tmpdir(), 'kapi-'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (file.startsWith(ROOT) && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://localhost:${server.address().port}`;

const FS = 'http://127.0.0.1:8080', AUTH = 'http://127.0.0.1:9099';
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
await fetch(`${FS}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
const ACCOUNTS = {
  teacher: [TEACHER, 'ogretmen@example.com', 'ogretmen123'],
  active: ['aktif1', 'aktif@example.com', 'aktif1234'],
  pending: ['bekleyen1', 'bekleyen@example.com', 'bekleyen123'],
  parent: ['veli1', 'kucuk@example.com', 'kucuk1234']
};
for (const [localId, email, password] of Object.values(ACCOUNTS)) {
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, { method: 'POST', headers: owner, body: JSON.stringify({ localId, email, password }) });
}
const year = new Date().getUTCFullYear();
const now = { timestampValue: new Date().toISOString() };
async function profile(uid, email, status, age, extra = {}) {
  await fetch(`${FS}/v1/projects/${PROJECT}/databases/(default)/documents/users/${uid}`, { method: 'PATCH', headers: owner, body: JSON.stringify({ fields: {
    name: { stringValue: 'Test ' + uid }, email: { stringValue: email }, birthYear: { integerValue: String(year - age) },
    minor: { booleanValue: age <= 16 }, provider: { stringValue: 'password' }, status: { stringValue: status }, createdAt: now, ...extra
  } }) });
}
await profile('aktif1', 'aktif@example.com', 'active', 25, { approvedAt: now });
await profile('bekleyen1', 'bekleyen@example.com', 'pending', 30);
await profile('veli1', 'kucuk@example.com', 'active', 14, { approvedAt: now, parentName: { stringValue: 'Veli' }, parentEmail: { stringValue: 'veli@example.com' } });

const fails = [];
const ok = (cond, label) => { console.log((cond ? 'ok   ' : 'FAIL ') + label); if (!cond) fails.push(label); };
const errors = [];
const browser = await chromium.launch();

// requests: soru dosyaları ve Firebase istekleri sayılır.
async function newPage({ width = 1280, lang = null, theme = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.addInitScript(([l, th]) => {
    try {
      localStorage.setItem('baEmulator', '1');
      if (l) localStorage.setItem('baLang', l);
      if (th) localStorage.setItem('ba-theme', th);
    } catch (_) {}
  }, [lang, theme]);
  const requests = [];
  await ctx.route('https://www.gstatic.com/firebasejs/**', (route) => {
    requests.push(route.request().url());
    const file = path.join(ROOT, 'node_modules/firebase', path.basename(new URL(route.request().url()).pathname));
    route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(file) });
  });
  const page = await ctx.newPage();
  page.on('request', (r) => requests.push(r.url()));
  page.on('pageerror', (e) => errors.push(e.message));
  return { ctx, page, requests };
}
const questionFiles = (requests) => requests.filter((u) => /\/data\/(a1|a2|b1|b2)\/(?!catalog)[^/]+\.json|\/data\/exams\/|\/data\/seviye-sonu\//.test(u));
const firebaseFiles = (requests) => requests.filter((u) => /gstatic\.com\/firebasejs|\/js\/account\/firebase\.js/.test(u));
async function signIn(page, [, email, password], role) {
  await page.goto(`${BASE}/giris.html`); await page.waitForTimeout(600);
  await page.evaluate(async ([e, p, r]) => {
    const { auth, fa } = await import('/js/account/firebase.js');
    await fa.signInWithEmailAndPassword(auth, e, p);
    localStorage.setItem('baAccount', r);
  }, [email, password, role]);
}
const settle = (page, ms = 1500) => page.waitForTimeout(ms);
const at = (page) => { const u = new URL(page.url()); return { path: u.pathname, devam: u.searchParams.get('devam'), durum: u.searchParams.get('durum'), hash: u.hash }; };

// ---- 1. Ziyaretçi ----
{
  const { ctx, page, requests } = await newPage();
  const deep = [
    ['#exercises/A1/artikel', 'paket listesi'], ['#exercises/A1/artikel/kontext-1/q3', 'eski soru bağlantısı'],
    ['#exams/goethe/b1/lesen/1/set-1', 'Lesen seti'], ['#exams/telc/a1/schreiben/1/set-2', 'form/Schreiben seti'],
    ['#exams/dtz/lesen/1/set-1', 'DTZ seti'], ['#seviye-sonu/A1', 'seviye sonu'], ['#seviye-sonu', 'seviye sonu (seviyesiz)'],
    // Vitrin yok: listeler, seviye/bölüm/Teil kartları da kapının arkasında.
    ['#exercises', 'seviye listesi'], ['#exercises/A1', 'A1 konu listesi'], ['#exams', 'sınav listesi'], ['#exams/oesd', 'ÖSD seviyeleri'],
    ['#exams/goethe/b1', 'Goethe B1 bölümleri'], ['#exams/goethe/b1/lesen', 'Goethe B1 Lesen Teil kartları'], ['#exams/oesd/b1/lesen/1/set-1', 'ÖSD B1 (Goethe) seti']
  ];
  for (const [hash, label] of deep) {
    await page.goto(`${BASE}/${hash}`); await settle(page, 700);
    const a = at(page);
    ok(a.path === '/almanca-alistirmalari/' && a.devam === hash && !a.durum, `ziyaretçi: ${label} → tanıtım sayfası (devam=${a.devam})`);
  }
  await page.goto(`${BASE}/index.html#exercises/B1/konnektoren`); await settle(page, 700);
  ok(at(page).path === '/almanca-alistirmalari/', 'ziyaretçi: ödev bağlantısı biçimi (index.html#exercises/…) → tanıtım sayfası');
  ok(await page.locator('#gtStatus').isHidden(), 'ziyaretçi: tanıtım sayfasında durum kutusu yok');
  const login = await page.locator('[data-gt-login]').first().getAttribute('href');
  ok(login === '/giris.html?next=%2F%23exercises%2FB1%2Fkonnektoren', `ziyaretçi: giriş bağlantısı geri dönüş adresini taşır (${login})`);
  ok(await page.locator('a.btn.primary[href="/iletisim/"]').count() > 0, 'ziyaretçi: iletişim düğmesi');
  ok(/\d+\+/.test(await page.locator('.gt-stats').innerText()), 'ziyaretçi: içerik sayıları görünüyor');

  // Menü: ziyaretçide "Alıştırmalar" ve "Sınav Hazırlığı" HTML'de ve tıklayınca tanıtım sayfası (ana sayfa, statik sayfalar, DE/EN).
  for (const [start, want] of [['/', '/almanca-alistirmalari/'], ['/almanca-sinav-hazirlik/', '/almanca-alistirmalari/'], ['/almanca-gramer/a1/artikel/', '/almanca-alistirmalari/'],
    ['/de/pruefungsvorbereitung-deutsch/', '/de/deutsch-uebungen/'], ['/en/german-course-a1/', '/en/german-exercises/']]) {
    for (const key of ['navExams', 'navExercises']) {
      await page.goto(`${BASE}${start}`); await settle(page, 700);
      const href = await page.getAttribute(`.nav-link[data-i18n="${key}"]`, 'href');
      await page.locator(`.nav-link[data-i18n="${key}"]`).first().click(); await settle(page, 1200);
      ok(href === want && at(page).path === want, `ziyaretçi: ${start} menü ${key} → ${want} (href ${href}, ${page.url()})`);
    }
  }
  ok(await page.locator('[data-ba-gated]').count() === 0, 'ziyaretçi: menüde kilit yok');
  // DE/EN sayfası arayüz dilini kaydeder; aşağıdaki kontroller Türkçe arayüzle.
  await page.evaluate(() => localStorage.setItem('baLang', 'tr'));
  // Ana sayfadaki data-page düğmeleri ve sayfa içi #exams/#exercises bağlantıları da tanıtım sayfasına.
  await page.goto(`${BASE}/`); await settle(page, 700);
  await page.evaluate(() => window.BA.showPage('exams')); await settle(page, 1200);
  ok(at(page).path === '/almanca-alistirmalari/' && at(page).devam === '#exams', `ziyaretçi: showPage('exams') → tanıtım sayfası (${page.url()})`);
  await page.goBack(); await settle(page, 1000);
  ok(at(page).path === '/' && !(await page.locator('#page-exams').isVisible()), 'ziyaretçi: geri tuşu ana sayfaya, sınav sayfası görünmez');
  await page.evaluate(() => { location.hash = '#exercises/A1'; }); await settle(page, 1200);
  ok(at(page).path === '/almanca-alistirmalari/' && at(page).devam === '#exercises/A1', `ziyaretçi: sayfa içi #exercises/A1 → tanıtım sayfası (${page.url()})`);
  // Sınav hazırlık (SEO) sayfası alt bilgide; oradaki set düğmeleri tanıtım sayfasına.
  await page.goto(`${BASE}/`); await settle(page, 500);
  ok(await page.locator('footer a[href="/almanca-sinav-hazirlik/"]').count() === 1, 'ziyaretçi: sınav hazırlık sayfası alt bilgide');
  await page.goto(`${BASE}/almanca-sinav-hazirlik/`); await settle(page, 700);
  const setLinks = await page.locator('main a[href^="/#exams"]').count();
  await page.locator('main a[href^="/#exams"]').first().click(); await settle(page, 1200);
  ok(setLinks > 0 && at(page).path === '/almanca-alistirmalari/' && at(page).devam === '#exams', `ziyaretçi: sınav hazırlık sayfasındaki set düğmesi → tanıtım sayfası (${page.url()})`);
  await page.goto(`${BASE}/en/german-course-a1/`); await settle(page, 700);
  await page.locator('main a[href="/#exams/goethe/a1/lesen"]').first().click(); await settle(page, 1200);
  ok(at(page).path === '/en/german-exercises/' && at(page).devam === '#exams/goethe/a1/lesen', `ziyaretçi: EN A1 "practice sets" → EN tanıtım sayfası (${page.url()})`);
  await page.evaluate(() => localStorage.setItem('baLang', 'tr'));

  // Gramer dersindeki düğme.
  await page.goto(`${BASE}/almanca-gramer/a1/artikel/`); await settle(page, 800);
  ok(await page.locator('.a1-practice-gate, .ba-lock').count() === 0, 'ziyaretçi: gramer dersinde kilit notu yok');
  await page.locator('[data-a1-practice]').click(); await settle(page, 1200);
  ok(at(page).path === '/almanca-alistirmalari/' && at(page).devam === '#exercises/A1/artikel', 'ziyaretçi: "alıştırmaları" düğmesi → tanıtım sayfası');

  // Açık kalanlar.
  await page.goto(`${BASE}/#seviye-testi`); await settle(page);
  ok(at(page).path === '/' && await page.locator('#placementApp').isVisible(), 'ziyaretçi: seviye testi açık');
  await page.goto(`${BASE}/#artikel-evleri`); await settle(page);
  ok(at(page).path === '/' && await page.locator('#artikelApp').isVisible(), 'ziyaretçi: Artikel Evleri açık');
  ok(questionFiles(requests).length === 0, `ziyaretçi: hiçbir soru dosyası indirilmedi (${questionFiles(requests).slice(0, 3).join(', ')})`);
  ok(firebaseFiles(requests).length === 0, 'ziyaretçi: Firebase yüklenmedi');
  await ctx.close();
}
// Almanca / İngilizce arayüz → o dildeki tanıtım sayfası.
for (const [lang, want] of [['de', '/de/deutsch-uebungen/'], ['en', '/en/german-exercises/']]) {
  const { ctx, page } = await newPage({ lang });
  await page.goto(`${BASE}/#exercises/A2/perfekt`); await settle(page, 700);
  ok(at(page).path === want && at(page).devam === '#exercises/A2/perfekt', `ziyaretçi (${lang}): → ${want}`);
  await ctx.close();
}

// ---- 2. Onay bekleyen öğrenci ----
{
  const { ctx, page, requests } = await newPage();
  await signIn(page, ACCOUNTS.pending, 'student');
  requests.length = 0;
  await page.goto(`${BASE}/#exercises/A1/artikel/kontext-1`); await settle(page, 3000);
  const a = at(page);
  ok(a.path === '/almanca-alistirmalari/' && a.durum === 'onay-bekliyor' && a.devam === '#exercises/A1/artikel/kontext-1', `onaysız: → tanıtım sayfası, durum=onay-bekliyor (${page.url()})`);
  await settle(page, 1500);
  const box = await page.locator('#gtStatus').innerText().catch(() => '');
  ok(/Hesabın öğretmen onayı bekliyor/.test(box), `onaysız: "Hesabın öğretmen onayı bekliyor" (${box.slice(0, 60)})`);
  await page.goto(`${BASE}/#exams/goethe/b1/lesen/1/set-1`); await settle(page, 3000);
  ok(at(page).durum === 'onay-bekliyor', 'onaysız: sınav seti → onay bekliyor');
  await page.goto(`${BASE}/#seviye-sonu/A1`); await settle(page, 3000);
  ok(at(page).durum === 'onay-bekliyor', 'onaysız: seviye sonu → onay bekliyor');
  for (const hash of ['#exams', '#exams/goethe/b1/lesen', '#exercises/A1']) {
    await page.goto(`${BASE}/${hash}`); await settle(page, 3000);
    ok(at(page).path === '/almanca-alistirmalari/' && at(page).durum === 'onay-bekliyor' && at(page).devam === hash, `onaysız: ${hash} → onay bekliyor (${page.url()})`);
  }
  await page.goto(`${BASE}/`); await settle(page, 2500);
  await page.locator('.nav-link[data-i18n="navExams"]').first().click(); await settle(page, 3000);
  ok(at(page).path === '/almanca-alistirmalari/' && at(page).durum === 'onay-bekliyor', `onaysız: menü "Sınav Hazırlığı" → onay bekliyor (${page.url()})`);
  ok(questionFiles(requests).length === 0, 'onaysız: hiçbir soru dosyası indirilmedi');
  await page.screenshot({ path: path.join(shotDir, 'kapi-onay-bekliyor-1440.png'), fullPage: false });
  // Almanca arayüzde de "du".
  await page.evaluate(() => localStorage.setItem('baLang', 'de'));
  await page.goto(`${BASE}/#exercises/A1/artikel`); await settle(page, 4000);
  ok(at(page).path === '/de/deutsch-uebungen/' && /Dein Konto wartet auf die Freischaltung/.test(await page.locator('#gtStatus').innerText().catch(() => '')), 'onaysız (de): "Dein Konto wartet auf die Freischaltung"');
  await ctx.close();
}
// ---- 2b. Veli onayı bekleyen 16 yaş altı öğrenci ----
{
  const { ctx, page } = await newPage();
  await signIn(page, ACCOUNTS.parent, 'student');
  await page.goto(`${BASE}/#exercises/A1/artikel`); await settle(page, 4000);
  ok(at(page).durum === 'onay-bekliyor' && /Velinin onayı bekleniyor/.test(await page.locator('#gtStatus').innerText().catch(() => '')), 'veli onayı yok: kapalı, "Velinin onayı bekleniyor"');
  await ctx.close();
}

// ---- 3. Onaylı öğrenci ----
{
  const { ctx, page, requests } = await newPage();
  // Girişten sonra tıklanan alıştırmaya dönüş (giris.html?next=…).
  await page.goto(`${BASE}/giris.html?next=${encodeURIComponent('/#exercises/A1/artikel')}`); await settle(page, 800);
  await page.fill('#loginEmail', ACCOUNTS.active[1]); await page.fill('#loginPassword', ACCOUNTS.active[2]);
  await page.click('#loginSubmit'); await settle(page, 4000);
  ok(at(page).path === '/' && /^#exercises/.test(at(page).hash) && await page.locator('#exerciseSetView').isVisible(), `onaylı: girişten sonra alıştırmaya döndü (${page.url()})`);
  ok(await page.evaluate(() => document.documentElement.dataset.baAccess) === 'open', 'onaylı: erişim açık');
  // Kötü niyetli next yok sayılır.
  await page.goto(`${BASE}/#exercises/A1/artikel/kontext-1/q2`); await settle(page, 3000);
  ok(await page.locator('#exerciseQuizView').isVisible() && (await page.locator('#quizQuestion').innerText()).trim().length > 0, 'onaylı: soru bağlantısı açılıyor');
  for (const [hash, sel] of [['#exams', '#page-exams .exam-card'], ['#exams/oesd', '#page-exams .exam-card'], ['#exams/goethe/b1/lesen', '.exam-set'], ['#exercises', '#page-exercises'], ['#exercises/A1', '.exercise-discovery-topic']]) {
    await page.goto(`${BASE}/${hash}`); await settle(page, 2500);
    ok(at(page).path === '/' && await page.locator(sel).first().isVisible(), `onaylı: ${hash} açılıyor`);
  }
  await page.goto(`${BASE}/#exams/goethe/b1/lesen/1/set-1`); await settle(page, 3000);
  ok(at(page).path === '/' && (await page.locator('#examTask').innerText()).trim().length > 20, 'onaylı: Lesen seti açılıyor');
  await page.goto(`${BASE}/#exams/telc/a1/schreiben/1/set-2`); await settle(page, 3000);
  ok(at(page).path === '/' && (await page.locator('#examTask').innerText()).trim().length > 20, 'onaylı: form/Schreiben seti açılıyor');
  await page.goto(`${BASE}/#seviye-sonu/A1`); await settle(page, 3000);
  ok(at(page).path === '/' && await page.locator('[data-le-start]').count() > 0, 'onaylı: seviye sonu açılıyor');
  // Ödev bağlantısı biçimi.
  await page.goto(`${BASE}/index.html#exercises/A1/artikel/kontext-1`); await settle(page, 3000);
  ok(await page.locator('#exerciseQuizView').isVisible(), 'onaylı: ödev bağlantısı (index.html#exercises/…) açılıyor');
  // Gramer düğmesi doğrudan alıştırmaya.
  await page.goto(`${BASE}/almanca-gramer/a1/artikel/`); await settle(page, 800);
  await page.locator('[data-a1-practice]').click(); await settle(page, 3500);
  ok(at(page).path === '/' && await page.locator('#exerciseSetView').isVisible(), 'onaylı: gramer düğmesi alıştırmayı açar');
  // Tanıtım sayfası devam adresiyle: hesap açık → alıştırmaya geri gönderilir.
  await page.goto(`${BASE}/almanca-alistirmalari/?devam=${encodeURIComponent('#exercises/A1/artikel')}`); await settle(page, 3000);
  ok(at(page).path === '/' && at(page).hash === '#exercises/A1/artikel', `onaylı: tanıtım sayfası devam adresine geri gönderdi (${page.url()})`);
  // Aynı adrese kısa sürede ikinci kez gelinirse döngü olmasın: kalır, "Hesabın açık" ve devam bağlantısı.
  await page.goto(`${BASE}/almanca-alistirmalari/?devam=${encodeURIComponent('#exercises/A1/artikel')}`); await settle(page, 3000);
  const box = page.locator('#gtStatus');
  ok(at(page).path === '/almanca-alistirmalari/' && /Hesabın açık/.test(await box.innerText().catch(() => '')) && (await box.locator('a').first().getAttribute('href')) === '/#exercises/A1/artikel', 'onaylı: ikinci gelişte geri göndermez, "Hesabın açık" ve devam bağlantısı');
  // Devam adresi olmadan (alt bilgideki tanıtım bağlantısı): iki düğme, öğretmen paneli yok.
  await page.goto(`${BASE}/almanca-alistirmalari/`); await settle(page, 3000);
  const hrefs = await box.locator('a').evaluateAll((list) => list.map((a) => a.getAttribute('href')));
  ok(at(page).path === '/almanca-alistirmalari/' && JSON.stringify(hrefs) === JSON.stringify(['/#exercises', '/#exams']), `onaylı, devam yok: "Alıştırmalara git" ve "Sınav setlerine git" (${hrefs.join(', ')})`);
  ok(questionFiles(requests).length > 0, 'onaylı: soru dosyaları indirildi');
  await ctx.close();
}
// Kötü niyetli next adresi panele gider.
{
  const { ctx, page } = await newPage();
  await page.goto(`${BASE}/giris.html?next=${encodeURIComponent('https://evil.example/#exercises/A1')}`); await settle(page, 800);
  await page.fill('#loginEmail', ACCOUNTS.active[1]); await page.fill('#loginPassword', ACCOUNTS.active[2]);
  await page.click('#loginSubmit'); await settle(page, 3000);
  ok(new URL(page.url()).origin === BASE && at(page).path === '/panel.html', `giriş: dış adrese yönlenmez (${page.url()})`);
  await ctx.close();
}

// ---- 4. Öğretmen ----
{
  const { ctx, page } = await newPage();
  await signIn(page, ACCOUNTS.teacher, 'teacher');
  await page.goto(`${BASE}/#exercises/A1/artikel/kontext-1`); await settle(page, 3000);
  ok(at(page).path === '/' && await page.locator('#exerciseQuizView').isVisible(), 'öğretmen: alıştırma açılıyor');
  await page.goto(`${BASE}/#exams/goethe/b1/lesen/1/set-1`); await settle(page, 3000);
  ok(at(page).path === '/' && (await page.locator('#examTask').innerText()).trim().length > 20, 'öğretmen: sınav seti açılıyor');
  await page.goto(`${BASE}/#seviye-sonu/B1`); await settle(page, 3000);
  ok(at(page).path === '/' && await page.locator('[data-le-start]').count() > 0, 'öğretmen: seviye sonu açılıyor');
  for (const [hash, sel] of [['#exams', '#page-exams .exam-card'], ['#exams/oesd', '#page-exams .exam-card'], ['#exams/goethe/b1/lesen', '.exam-set'], ['#exercises/A1', '.exercise-discovery-topic']]) {
    await page.goto(`${BASE}/${hash}`); await settle(page, 2500);
    ok(at(page).path === '/' && await page.locator(sel).first().isVisible(), `öğretmen: ${hash} açılıyor`);
  }
  // Menü "Sınav Hazırlığı" ve sayfalardaki set bağlantıları tanıtım sayfasına değil, sınav setlerine gider.
  const visited = [];
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) visited.push(new URL(f.url()).pathname); });
  // HTML'de tanıtım sayfası (/almanca-alistirmalari/); ipucu öğretmen olduğu için JS /#exams, /#exercises yapar.
  for (const start of ['/almanca-sinav-hazirlik/', '/almanca-gramer/a1/artikel/', '/de/deutschkurs-b1/', '/en/german-course-a1/', '/de/deutsch-uebungen/', '/']) {
    await page.goto(`${BASE}${start}`); await settle(page, 800);
    const home = start === '/';
    ok(await page.getAttribute('.nav-link[data-i18n="navExams"]', 'href') === (home ? '#exams' : '/#exams')
      && await page.getAttribute('.nav-link[data-i18n="navExercises"]', 'href') === (home ? '#exercises' : '/#exercises'), `öğretmen: ${start} menü bağlantıları JS ile #exams / #exercises`);
    await page.locator('.nav-link[data-i18n="navExams"]').first().click(); await settle(page, 2500);
    ok(at(page).path === '/' && at(page).hash === '#exams' && await page.locator('#page-exams').isVisible(), `öğretmen: ${start} menü "Sınav Hazırlığı" → #exams (${page.url()})`);
    await page.goto(`${BASE}${start}`); await settle(page, 800);
    await page.locator('.nav-link[data-i18n="navExercises"]').first().click(); await settle(page, 2500);
    ok(at(page).path === '/' && at(page).hash === '#exercises' && await page.locator('#page-exercises').isVisible(), `öğretmen: ${start} menü "Alıştırmalar" → #exercises (${page.url()})`);
  }
  await page.goto(`${BASE}/almanca-sinav-hazirlik/`); await settle(page, 800);
  await page.locator('.lp-hero a.ba-link, main a.ba-link').first().click(); await settle(page, 2500);
  ok(at(page).path === '/' && at(page).hash === '#exams', `öğretmen: sınav hazırlık sayfasındaki "deneme setleri" düğmesi → #exams (${page.url()})`);
  await page.goto(`${BASE}/en/german-course-a1/`); await settle(page, 800);
  await page.locator('main a.ba-link').first().click(); await settle(page, 2500);
  ok(at(page).path === '/' && at(page).hash === '#exams/goethe/a1/lesen', `öğretmen: EN A1 "practice sets" → Goethe A1 Lesen (${page.url()})`);
  await page.goto(`${BASE}/#exams/oesd/b2/lesen/1/set-1`); await settle(page, 3000);
  ok(at(page).path === '/' && (await page.locator('#examTask').innerText()).trim().length > 20, 'öğretmen: ÖSD seti açılıyor');
  ok(!visited.includes('/almanca-alistirmalari/'), `öğretmen: tanıtım sayfasına hiç gidilmedi (${[...new Set(visited)].join(' → ')})`);
  await ctx.close();
}

// ---- 4b. Oturumu açık ama ipucu (baAccount) silinmiş öğretmen ve onaylı öğrenci ----
// Kapı Firebase'e sormadan ziyaretçi sayar; tanıtım sayfası oturumu bulur, ipucunu yazar ve en fazla bir kez geri gönderir.
for (const [role, account, hintValue] of [['öğretmen', ACCOUNTS.teacher, 'teacher'], ['onaylı', ACCOUNTS.active, 'student']]) {
  const deep = [['#exams/oesd/b2/lesen/1/set-1', 'ÖSD seti'], ['#exercises/A1/artikel/kontext-1/q2', 'soru bağlantısı'], ['#seviye-sonu/A1', 'seviye sonu']];
  for (const [hash, label] of deep) {
    const { ctx, page, requests } = await newPage();
    await signIn(page, account, hintValue);
    await page.evaluate(() => localStorage.removeItem('baAccount'));
    const visited = [];
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) visited.push(new URL(f.url()).pathname); });
    await page.goto(`${BASE}/${hash}`); await settle(page, 5000);
    const a = at(page);
    ok(a.path === '/' && a.hash === hash, `${role}, ipucu yok: ${label} → geri döndü (${page.url()})`);
    ok(visited.filter((p) => p === '/almanca-alistirmalari/').length <= 1, `${role}, ipucu yok: tanıtım sayfasından en fazla bir kez geçti (${visited.join(' → ')})`);
    ok(await page.evaluate(() => localStorage.getItem('baAccount')) === hintValue, `${role}, ipucu yok: ipucu yeniden yazıldı`);
    ok(await page.evaluate(() => document.documentElement.dataset.baAccess) === 'open', `${role}, ipucu yok: erişim açık`);
    ok(questionFiles(requests).length > 0, `${role}, ipucu yok: soru dosyası indirildi`);
    await ctx.close();
  }
}
// Tanıtım sayfası devam adresi olmadan: oturum açık öğretmen yönlendirilmez, "Devam et" düğmesi görür; ipucu yazılır.
{
  const { ctx, page } = await newPage();
  await signIn(page, ACCOUNTS.teacher, 'teacher');
  await page.evaluate(() => localStorage.removeItem('baAccount'));
  await page.goto(`${BASE}/almanca-alistirmalari/`); await settle(page, 3000);
  const box = page.locator('#gtStatus');
  const hrefs = await box.locator('a').evaluateAll((list) => list.map((a) => a.getAttribute('href')));
  ok(at(page).path === '/almanca-alistirmalari/' && /Öğretmen hesabıyla giriş yaptın/.test(await box.innerText().catch(() => '')) && JSON.stringify(hrefs) === JSON.stringify(['/#exercises', '/#exams', '/ogretmen.html']),
    `öğretmen, ipucu yok, devam yok: tanıtım sayfasında kalır; alıştırmalar, sınav setleri, öğretmen paneli (${hrefs.join(', ')})`);
  ok(/Alıştırmalara git/.test(await box.innerText()) && /Sınav setlerine git/.test(await box.innerText()) && /Öğretmen paneli/.test(await box.innerText()), 'öğretmen: düğme yazıları');
  await box.locator('a[href="/#exams"]').click(); await settle(page, 2500);
  ok(at(page).path === '/' && at(page).hash.startsWith('#exams') && await page.locator('#page-exams').isVisible(), `öğretmen: "Sınav setlerine git" sınav sayfasını açar (${page.url()})`);
  ok(await page.evaluate(() => localStorage.getItem('baAccount')) === 'teacher', 'öğretmen, ipucu yok: tanıtım sayfası ipucunu yazdı');
  await ctx.close();
}
// Giriş sayfası "zaten giriş yaptın" görünümü ipucunu yazar.
{
  const { ctx, page } = await newPage();
  await signIn(page, ACCOUNTS.active, 'student');
  await page.evaluate(() => localStorage.removeItem('baAccount'));
  await page.goto(`${BASE}/giris.html`); await settle(page, 2500);
  ok(await page.evaluate(() => localStorage.getItem('baAccount')) === 'student', 'giriş sayfası: oturum açık öğrencinin ipucu yazıldı');
  await ctx.close();
}
// İpucu "teacher" olan öğretmen: kapı hemen açık, "kontrol ediliyor" notu çıkmaz, tanıtım sayfasına hiç gidilmez.
{
  const { ctx, page } = await newPage();
  await signIn(page, ACCOUNTS.teacher, 'teacher');
  const visited = [];
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) visited.push(new URL(f.url()).pathname); });
  await page.goto(`${BASE}/#exams/oesd/b2/lesen/1/set-1`);
  ok(await page.evaluate(() => document.documentElement.dataset.baAccess) === 'open', 'öğretmen ipucuyla: kapı ilk anda açık');
  await settle(page, 3000);
  ok(!visited.includes('/almanca-alistirmalari/') && (await page.locator('#examTask').innerText()).trim().length > 20, 'öğretmen ipucuyla: ÖSD seti açılıyor, tanıtım sayfasına gidilmedi');
  await ctx.close();
}
// Onay bekleyen öğrencinin ipucu silinmiş: tanıtım sayfası ipucunu yazar ama geri göndermez (döngü yok).
{
  const { ctx, page } = await newPage();
  await signIn(page, ACCOUNTS.pending, 'student');
  await page.evaluate(() => localStorage.removeItem('baAccount'));
  await page.goto(`${BASE}/#exercises/A1/artikel`); await settle(page, 5000);
  ok(at(page).path === '/almanca-alistirmalari/' && /Hesabın öğretmen onayı bekliyor/.test(await page.locator('#gtStatus').innerText().catch(() => '')), 'onaysız, ipucu yok: tanıtım sayfasında kalır, "onay bekliyor"');
  ok(await page.evaluate(() => localStorage.getItem('baAccount')) === 'student', 'onaysız, ipucu yok: ipucu yazıldı');
  await ctx.close();
}

// ---- 5. Oturumu kapanmış ama ipucu kalmış tarayıcı ----
{
  const { ctx, page } = await newPage();
  await page.goto(`${BASE}/giris.html`); await page.evaluate(() => localStorage.setItem('baAccount', 'student'));
  await page.goto(`${BASE}/#exercises/A1/artikel`); await settle(page, 4000);
  ok(at(page).path === '/almanca-alistirmalari/' && !at(page).durum, 'eski ipucu, oturum yok: → tanıtım sayfası (onay bekliyor değil)');
  ok(await page.evaluate(() => localStorage.getItem('baAccount')) === null, 'eski ipucu silindi');
  await ctx.close();
}

// ---- 6. Tanıtım sayfası: 390/1440, açık/koyu, TR/DE/EN ----
for (const [lang, p] of [['tr', '/almanca-alistirmalari/'], ['de', '/de/deutsch-uebungen/'], ['en', '/en/german-exercises/']]) {
  for (const width of [390, 1440]) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await newPage({ width, theme });
      await page.goto(`${BASE}${p}?devam=${encodeURIComponent('#exercises/A1/artikel')}&durum=onay-bekliyor`); await settle(page, 600);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(overflow <= 0, `tanıtım ${lang} ${width} ${theme}: yatay taşma yok (${overflow})`);
      ok(await page.evaluate(() => document.documentElement.dataset.theme) === theme, `tanıtım ${lang} ${width} ${theme}: tema`);
      ok(await page.locator('#gtStatus').isVisible(), `tanıtım ${lang} ${width} ${theme}: onay bekliyor kutusu`);
      await page.screenshot({ path: path.join(shotDir, `kapi-${lang}-${width}-${theme}.png`), fullPage: width === 390 });
      await ctx.close();
    }
  }
}
// Öğretmen 390 koyu: alıştırma ve sınav listeleri taşmıyor.
{
  const { ctx, page } = await newPage({ width: 390, theme: 'dark' });
  await signIn(page, ACCOUNTS.teacher, 'teacher');
  await page.goto(`${BASE}/#exercises`); await settle(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(overflow <= 0 && await page.locator('#page-exercises').isVisible(), `öğretmen 390 koyu: alıştırma listesi, yatay taşma yok (${overflow})`);
  await page.screenshot({ path: path.join(shotDir, 'kapi-alistirma-390-dark.png'), fullPage: false });
  await page.goto(`${BASE}/#exams/goethe/b1/lesen`); await settle(page);
  await page.screenshot({ path: path.join(shotDir, 'kapi-sinav-390-dark.png'), fullPage: false });
  await ctx.close();
}

const relevant = errors.filter((e) => !/Failed to fetch|NetworkError|net::/.test(e));
ok(relevant.length === 0, `sayfa hatası yok (${relevant.slice(0, 3).join(' | ')})`);
await browser.close();
server.close();
console.log(`Ekran görüntüleri: ${shotDir}`);
if (fails.length) { console.error(`\n${fails.length} başarısız`); process.exit(1); }
console.log('\nPASS: öğrenci kapısı');
