// Ödevdeki Schreiben görevlerinin durumu (Firebase Emulator: auth + firestore). Çalıştırma: npm run test:odev
// Schreiben metinleri results'a değil users/{uid}/writings'e yazılır ve puanı yoktur. Ödev ekranları durumu, ödev
// verildikten sonra o görev için gönderilmiş metinden hesaplar: "Gönderildi · tarih" / "Gönderilmedi"; yapay zekâ kontrol
// ettiyse "· kontrol edildi", öğretmen geri bildirim yazdıysa "· öğretmen okudu". Ödevden önce yazılmış metin sayılmaz.
// Öğrenci "Ödevlerim" (TR/DE/EN), öğretmen ödev sayfası ve öğrenci detayı. Ekran görüntüleri: $S ya da geçici klasör.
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
const shotDir = process.env.S || fs.mkdtempSync(path.join(os.tmpdir(), 'odev-schreiben-'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  let file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const BASE = `http://localhost:${server.address().port}`;

const FS = 'http://127.0.0.1:8080', AUTH = 'http://127.0.0.1:9099';
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
const docsUrl = `${FS}/v1/projects/${PROJECT}/databases/(default)/documents`;
await fetch(`${FS}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
for (const [localId, email, password] of [[TEACHER, 'ogretmen@example.com', 'ogretmen123'], ['ogrenci1', 'ogrenci@example.com', 'ogrenci123']]) {
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, { method: 'POST', headers: owner, body: JSON.stringify({ localId, email, password }) });
}
const year = new Date().getUTCFullYear();
const profile = (name, email, status) => ({ fields: {
  name: { stringValue: name }, email: { stringValue: email }, birthYear: { integerValue: String(year - 25) },
  minor: { booleanValue: false }, provider: { stringValue: 'password' }, status: { stringValue: status },
  emailVerified: { booleanValue: true },
  createdAt: { timestampValue: new Date().toISOString() }, ...(status === 'active' ? { approvedAt: { timestampValue: new Date().toISOString() } } : {})
} });
await fetch(`${docsUrl}/users/ogrenci1`, { method: 'PATCH', headers: owner, body: JSON.stringify(profile('Deniz Kaya', 'ogrenci@example.com', 'active')) });
const listDocs = async (p) => ((await (await fetch(`${docsUrl}/${p}?pageSize=100`, { headers: owner })).json()).documents || []);
const getDocRest = async (p) => (await fetch(`${docsUrl}/${p}`, { headers: owner })).json();
const plain = (d) => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, Object.values(v)[0]]));

const fails = [];
const ok = (cond, label) => { console.log((cond ? 'ok   ' : 'FAIL ') + label); if (!cond) fails.push(label); };
const errors = [];
const browser = await chromium.launch();
async function newPage(width = 1280, theme = 'light', lang = 'tr') {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.addInitScript(([t, l]) => { try { localStorage.setItem('baEmulator', '1'); localStorage.setItem('baLang', l); if (!sessionStorage.getItem('th')) { sessionStorage.setItem('th', '1'); localStorage.setItem('ba-theme', t); } } catch (_) {} }, [theme, lang]);
  await ctx.route('https://www.gstatic.com/firebasejs/**', (route) => {
    const file = path.join(ROOT, 'node_modules/firebase', path.basename(new URL(route.request().url()).pathname));
    route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(file) });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}
async function signIn(page, email, password, role) {
  await page.goto(`${BASE}/giris.html`); await page.waitForTimeout(800);
  await page.evaluate(async ([e, p, r]) => {
    const { auth, fa } = await import('/js/account/firebase.js');
    await fa.signInWithEmailAndPassword(auth, e, p);
    localStorage.setItem('baAccount', r);
  }, [email, password, role]);
}
const TEXT = 'Liebe Lena,\nwie geht es dir? Ich wohne jetzt seit zwei Wochen in meiner neuen Wohnung. Sie ist klein, aber sehr hell. Hast du am Samstag Zeit?\nLiebe Grüße\nDeniz';
async function writeAndSubmit(page, set) {
  await page.goto(`${BASE}/index.html#exams/goethe/b1/schreiben/1/${set}`); await page.waitForTimeout(1500);
  await page.fill('#wtText', TEXT);
  await page.click('[data-wt-submit]');
  await page.waitForFunction(() => !/kaydediliyor/i.test(document.querySelector('[data-wt-status]')?.textContent || 'kaydediliyor'), null, { timeout: 15000 }).catch(() => {});
}
const writingDocs = async () => (await listDocs('users/ogrenci1/writings')).map((d) => ({ id: d.name.split('/').pop(), ...plain(d) }));
// Öğretmen sayfalarında tarih fmtDate ile ("3 Ara 2026"), öğrenci sayfasında gün.ay.yıl.
const todayTr = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Berlin', dateStyle: 'medium' }).format(new Date());
const today = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
// Ödev sayfasında bir görevin satırı (bağlantı + rozet).
const rowText = (page, set) => page.locator('.odev-ex-list li', { has: page.locator(`a[href="index.html#exams/goethe/b1/schreiben/1/${set}"]`) }).first().textContent().catch(() => '');
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

// 1. Öğrenci, ödevden ÖNCE Teil 1 set-1'i yazar (bu metin ödevde sayılmamalı).
const { ctx: sctx, page: student } = await newPage();
await signIn(student, 'ogrenci@example.com', 'ogrenci123', 'student');
await writeAndSubmit(student, 'set-1');
ok((await writingDocs()).length === 1, 'ödevden önce bir metin kaydedildi (set-1)');
await student.waitForTimeout(1200); // sunucu saatinde ödevden önce kalsın

// 2. Öğretmen iki Schreiben görevli ödev verir (set-1 ve set-2) + bir dilbilgisi paketi (results'tan; dokunulmamalı).
const { ctx: tctx, page: teacher } = await newPage();
await signIn(teacher, 'ogretmen@example.com', 'ogretmen123', 'teacher');
await teacher.goto(`${BASE}/ogretmen-odev.html?ogrenci=ogrenci1`); await teacher.waitForSelector('#assignForm:not([hidden])', { timeout: 15000 });
await teacher.selectOption('#aLevel', 'B1'); await teacher.waitForTimeout(500);
await teacher.selectOption('#aTopic', 'schreiben'); await teacher.waitForTimeout(800);
await teacher.locator('#aExerciseList label', { hasText: 'Goethe B1 · Teil 1 · Neue Wohnung' }).locator('input').check();
await teacher.locator('#aExerciseList label', { hasText: 'Goethe B1 · Teil 1 · Geburtstag verpasst' }).locator('input').check();
await teacher.fill('#aTitle', 'Schreiben ödevi');
await teacher.click('#aSubmit'); await teacher.waitForURL(/ogretmen-odevler\.html/, { timeout: 15000 }).catch(() => {});
const assignments = await listDocs('users/ogrenci1/assignments');
ok(assignments.length === 1 && JSON.stringify(assignments[0].fields.exercises).includes('goethe-b1-1-set-1') && JSON.stringify(assignments[0].fields.exercises).includes('goethe-b1-1-set-2'), 'ödev kaydedildi (set-1 ve set-2)');

// 3. Ödevlerim: ödevden önceki metin sayılmıyor.
await student.goto(`${BASE}/odevlerim.html`); await student.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
ok((await rowText(student, 'set-1')).includes('Gönderilmedi') && (await rowText(student, 'set-2')).includes('Gönderilmedi'), 'ödevden önce yazılan metin sayılmıyor: iki görev de "Gönderilmedi"');
ok((await student.textContent('.odev-item .acc-badges')).includes('0/2'), 'sayaç 0/2');

// 4. Öğrenci ödevden sonra set-2'yi gönderir.
await writeAndSubmit(student, 'set-2');
ok((await writingDocs()).length === 2, 'ödevden sonra metin kaydedildi (set-2)');
await student.goto(`${BASE}/odevlerim.html`); await student.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
const sent = await rowText(student, 'set-2');
ok(sent.includes(`Gönderildi · ${today}`) && !/\d+\/\d+/.test(sent.replace(today, '')), `set-2 "Gönderildi · ${today}", puan yok (${sent.trim()})`);
ok((await rowText(student, 'set-1')).includes('Gönderilmedi'), 'set-1 hâlâ "Gönderilmedi"');
ok((await student.textContent('.odev-item .acc-badges')).includes('1/2 çözüldü'), 'sayaç Schreiben görevini sayıyor: 1/2');
ok(await noOverflow(student), 'Ödevlerim: taşma yok (1280)');
await student.screenshot({ path: path.join(shotDir, 'odevlerim-tr.png'), fullPage: true });
await sctx.close();

// 5. DE ve EN; telefon genişliği ve koyu tema.
for (const [lang, sentLabel, notSent] of [['de', 'Abgeschickt', 'Nicht abgeschickt'], ['en', 'Submitted', 'Not submitted']]) {
  const { ctx, page } = await newPage(390, 'dark', lang);
  await signIn(page, 'ogrenci@example.com', 'ogrenci123', 'student');
  await page.goto(`${BASE}/odevlerim.html`); await page.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
  ok((await rowText(page, 'set-2')).includes(`${sentLabel} · ${today}`) && (await rowText(page, 'set-1')).includes(notSent), `${lang.toUpperCase()}: "${sentLabel}" / "${notSent}"`);
  ok(await noOverflow(page), `${lang.toUpperCase()}: taşma yok (390, koyu)`);
  await page.screenshot({ path: path.join(shotDir, `odevlerim-${lang}-390.png`), fullPage: true });
  await ctx.close();
}

// 6. Öğretmen: ödev sayfası (tek öğrenci) ve öğrenci detayı.
await teacher.goto(`${BASE}/ogretmen-odevler.html?ogrenci=ogrenci1`); await teacher.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
await teacher.locator('.odev-item details summary').first().click();
ok((await rowText(teacher, 'set-2')).includes(`Gönderildi · ${todayTr}`) && (await rowText(teacher, 'set-1')).includes('Gönderilmedi'), 'öğretmen ödev sayfası: "Gönderildi" / "Gönderilmedi"');
ok((await teacher.textContent('.odev-item .acc-badges')).includes('1/2 çözüldü'), 'öğretmen ödev sayfası: sayaç 1/2');
await teacher.screenshot({ path: path.join(shotDir, 'ogretmen-odevler.png'), fullPage: true });
const detail = async () => {
  await teacher.goto(`${BASE}/ogretmen-ogrenci.html?id=ogrenci1`); await teacher.waitForSelector('#studentApp:not([hidden])', { timeout: 15000 }).catch(() => {});
  return teacher.textContent('#assignmentsList');
};
let box = await detail();
await teacher.locator('#assignmentsList').screenshot({ path: path.join(shotDir, 'ogrenci-detayi.png') });
ok(box.includes('1/2 yapıldı') && box.includes('Neue Wohnung: Gönderilmedi') && box.includes(`Geburtstag verpasst: Gönderildi · ${todayTr}`), 'öğrenci detayı: sayaç ve Schreiben durumları');

// 7. Yapay zekâ kontrol etti → "kontrol edildi"; öğretmen geri bildirim yazdı → "öğretmen okudu".
const after = (await writingDocs()).find((w) => w.set === 'set-2');
const patch = (fields) => fetch(`${docsUrl}/users/ogrenci1/writings/${after.id}?${Object.keys(fields).map((k) => `updateMask.fieldPaths=${k}`).join('&')}`, { method: 'PATCH', headers: owner, body: JSON.stringify({ fields }) });
await patch({ aiFeedback: { mapValue: { fields: { errors: { arrayValue: {} }, correctedText: { stringValue: TEXT }, model: { stringValue: 'test' } } } }, aiAt: { timestampValue: new Date().toISOString() } });
box = await detail();
ok(box.includes(`Geburtstag verpasst: Gönderildi · ${todayTr} · kontrol edildi`), 'yapay zekâ kontrol edince "kontrol edildi" (öğretmen)');
{
  const { ctx, page } = await newPage(1280, 'light', 'de');
  await signIn(page, 'ogrenci@example.com', 'ogrenci123', 'student');
  await page.goto(`${BASE}/odevlerim.html`); await page.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
  ok((await rowText(page, 'set-2')).includes(`Abgeschickt · ${today} · geprüft`), 'DE: "Abgeschickt · … · geprüft"');
  await ctx.close();
}
await patch({ feedback: { stringValue: 'Gut gemacht.' }, feedbackAt: { timestampValue: new Date().toISOString() } });
await teacher.goto(`${BASE}/ogretmen-odevler.html?ogrenci=ogrenci1`); await teacher.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
ok((await rowText(teacher, 'set-2')).includes(`Gönderildi · ${todayTr} · öğretmen okudu`), 'geri bildirimden sonra "öğretmen okudu" (öğretmen ödev sayfası)');
{
  const { ctx, page } = await newPage(1280, 'light', 'en');
  await signIn(page, 'ogrenci@example.com', 'ogrenci123', 'student');
  await page.goto(`${BASE}/odevlerim.html`); await page.waitForSelector('.odev-item', { timeout: 15000 }).catch(() => {});
  ok((await rowText(page, 'set-2')).includes(`Submitted · ${today} · read by teacher`), 'EN: "Submitted · … · read by teacher"');
  await ctx.close();
}
await tctx.close();

await browser.close();
server.close();
ok(!errors.length, `sayfa hatası yok${errors.length ? ': ' + errors.join(' | ') : ''}`);
console.log(`\nEkran görüntüleri: ${shotDir}`);
if (fails.length) { console.log(`\n${fails.length} hata`); process.exit(1); }
console.log('\nHepsi geçti.');
