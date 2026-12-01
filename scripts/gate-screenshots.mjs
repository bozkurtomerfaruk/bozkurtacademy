// Tanıtım sayfasının (/almanca-alistirmalari/ + DE/EN) ekran görüntüleri: images/tanitim/<sahne>-<dil>-<tema>.webp
// Çalıştırma: npm run shots:tanitim (Firebase Emulator: auth + firestore). Gerçek öğrenci verisi kullanılmaz: hesaplar,
// ad ("Deneme Öğrenci") ve e-postalar (example.com) burada uydurulur, her şey emülatörde kalır ve sonunda silinir.
// Sahneler: alıştırma sorusu (yanlış cevap + açıklama), sınav seti (Goethe B1 Lesen), yapay zekâ geri bildirimi
// (gerçek Worker + gerçek görünüm; yalnızca modelin cevabı sabit, biçimi gerçek modelinkiyle aynı: fehler/korrigierter_text,
// Worker'ın cleanResult süzgecinden geçer), ders defteri (öğrencinin ders-notlarim.html ekranı).
// Görüntüler Chromium'un kendi WebP kodlayıcısıyla küçültülür; ek paket gerekmez.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import worker from '../worker/schreiben-kontrol.js';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'images/tanitim');
const PROJECT = 'demo-bozkurtacademy';
const RULES = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
const TEACHER = RULES.match(/function teacherUid\(\)\s*{\s*return '([^']+)'/)[1];
const AI_UID = RULES.match(/function aiUid\(\)\s*{\s*return '([^']+)'/)[1];
const WIDTH = 1200; // WebP genişliği (piksel)
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };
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

// Örnek yazı (Goethe B1, Schreiben Teil 1, set-1: "Neue Wohnung", arkadaşa e-posta) ve modelin cevabı.
// Açıklamalar gerçek istemdeki gibi Türkçe ve tek kısa cümle (worker/schreiben-kontrol.js PROMPT).
const ERRORS = [
  { original: 'weil die alte Wohnung war zu teuer', korrektur: 'weil die alte Wohnung zu teuer war', erklaerung: 'weil yan cümle kurar; çekimli fiil (war) cümlenin sonuna gider.' },
  { original: 'ein großer Balkon', korrektur: 'einen großen Balkon', erklaerung: 'haben Akkusativ ister; der Balkon → einen großen Balkon.' },
  { original: 'auf dein Besuch', korrektur: 'auf deinen Besuch', erklaerung: 'sich freuen auf + Akkusativ: der Besuch → deinen Besuch.' }
];
const TEXT = 'Liebe Lena,\nwie geht es dir? Ich wohne jetzt seit zwei Wochen in meiner neuen Wohnung in Köln. Ich bin umgezogen, weil die alte Wohnung war zu teuer. Die neue Wohnung hat zwei Zimmer und ein großer Balkon. Hast du am Samstag Zeit? Dann kochen wir zusammen. Ich freue mich auf dein Besuch!\nLiebe Grüße\nDeniz';
const env = {
  FIREBASE_API_KEY: 'fake-api-key', FIREBASE_PROJECT_ID: PROJECT, ALLOWED_ORIGINS: BASE, SITE_URL: BASE,
  AI_EMAIL: 'yapayzeka@example.com', AI_PASSWORD: 'yapayzeka-sifre-123',
  AUTH_BASE: `${AUTH}/identitytoolkit.googleapis.com`, FIRESTORE_BASE: FS,
  AI: { run: async (model, input) => {
    const text = input.messages[1].content.split('Metin:\n')[1] || '';
    let corrected = text;
    for (const e of ERRORS) corrected = corrected.replace(e.original, e.korrektur);
    return { response: JSON.stringify({ fehler: ERRORS, korrigierter_text: corrected }) };
  } }
};
const wserver = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const headers = {};
  for (const k of ['authorization', 'content-type', 'origin']) if (req.headers[k]) headers[k] = req.headers[k];
  const r = await worker.fetch(new Request(`http://127.0.0.1:8787${req.url}`, { method: req.method, headers, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined }), env);
  const body = await r.text();
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(body);
});
await new Promise((resolve) => wserver.listen(8787, '127.0.0.1', resolve));

// Emülatör verisi: öğretmen, yapay zekâ hesabı ve uydurma bir öğrenci.
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
const docsUrl = `${FS}/v1/projects/${PROJECT}/databases/(default)/documents`;
const wipe = async () => {
  await fetch(`${FS}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
};
await wipe();
const STUDENT = { uid: 'deneme1', email: 'deneme@example.com', password: 'deneme123', name: 'Deneme Öğrenci' };
for (const [localId, email, password] of [[TEACHER, 'ogretmen@example.com', 'ogretmen123'], [STUDENT.uid, STUDENT.email, STUDENT.password], [AI_UID, env.AI_EMAIL, env.AI_PASSWORD]]) {
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts`, { method: 'POST', headers: owner, body: JSON.stringify({ localId, email, password }) });
}
const patch = (p, fields) => fetch(`${docsUrl}/${p}`, { method: 'PATCH', headers: owner, body: JSON.stringify({ fields }) });
const del = (p) => fetch(`${docsUrl}/${p}`, { method: 'DELETE', headers: owner });
const now = () => ({ timestampValue: new Date().toISOString() });
await patch(`users/${STUDENT.uid}`, {
  name: { stringValue: STUDENT.name }, email: { stringValue: STUDENT.email }, birthYear: { integerValue: String(new Date().getUTCFullYear() - 25) },
  minor: { booleanValue: false }, provider: { stringValue: 'password' }, status: { stringValue: 'active' },
  emailVerified: { booleanValue: true }, createdAt: now(), approvedAt: now()
});
await patch('settings/ai', { mode: { stringValue: 'instant' } });

// Ders defteri: her dil için bir not (öğretmen notu Türkçe yazar; DE/EN sayfası için açıklamalar o dilde).
const NOTES = {
  tr: { title: 'Dativ ve mit, bei, nach, zu', intro: 'Bugün şu edatlardan sonra her zaman ', after: ' geldiğini çalıştık:', rule: 'Artikeller Dativ’de değişir:', hw: 'Ödev: A2 · Dativ, Übung 1 ve 2' },
  de: { title: 'Dativ nach mit, bei, nach, zu', intro: 'Heute haben wir geübt: Nach diesen Präpositionen steht immer der ', after: ':', rule: 'Die Artikel im Dativ:', hw: 'Hausaufgabe: A2 · Dativ, Übung 1 und 2' },
  en: { title: 'Dative after mit, bei, nach, zu', intro: 'Today we practised: these prepositions are always followed by the ', after: ':', rule: 'Articles in the dative:', hw: 'Homework: A2 · Dativ, Übung 1 and 2' }
};
const noteOps = (n) => [
  { insert: n.title }, { insert: '\n', attributes: { header: 2 } },
  { insert: n.intro }, { insert: 'Dativ', attributes: { bold: true, color: 'mavi' } }, { insert: n.after + '\n' },
  { insert: 'Ich fahre ' }, { insert: 'mit dem', attributes: { background: 'sari' } }, { insert: ' Bus zur Arbeit.' }, { insert: '\n', attributes: { list: 'bullet' } },
  { insert: 'Wir wohnen ' }, { insert: 'bei der', attributes: { background: 'sari' } }, { insert: ' Familie Yılmaz.' }, { insert: '\n', attributes: { list: 'bullet' } },
  { insert: 'Nach dem', attributes: { background: 'sari' } }, { insert: ' Kurs gehe ich ' }, { insert: 'zum', attributes: { background: 'sari' } }, { insert: ' Arzt.' }, { insert: '\n', attributes: { list: 'bullet' } },
  { insert: n.rule }, { insert: '\n', attributes: { header: 3 } },
  { insert: 'der' }, { insert: '\n', attributes: { table: 'row-a1' } }, { insert: 'die' }, { insert: '\n', attributes: { table: 'row-a1' } }, { insert: 'das' }, { insert: '\n', attributes: { table: 'row-a1' } }, { insert: 'die (Pl.)' }, { insert: '\n', attributes: { table: 'row-a1' } },
  { insert: 'dem', attributes: { bold: true, color: 'kirmizi' } }, { insert: '\n', attributes: { table: 'row-a2' } }, { insert: 'der', attributes: { bold: true, color: 'kirmizi' } }, { insert: '\n', attributes: { table: 'row-a2' } }, { insert: 'dem', attributes: { bold: true, color: 'kirmizi' } }, { insert: '\n', attributes: { table: 'row-a2' } }, { insert: 'den …n', attributes: { bold: true, color: 'kirmizi' } }, { insert: '\n', attributes: { table: 'row-a2' } },
  { insert: n.hw, attributes: { italic: true } }, { insert: '\n' }
];
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date());
for (const [lang, n] of Object.entries(NOTES)) {
  const content = JSON.stringify({ ops: noteOps(n) });
  await patch(`users/${STUDENT.uid}/lessonNotes/not-${lang}`, {
    title: { stringValue: n.title }, day: { stringValue: day }, lessonId: { nullValue: null }, content: { stringValue: content },
    bytes: { integerValue: String(content.length) }, rev: { integerValue: '1' },
    createdAt: { timestampValue: new Date(Date.now() - 3600e3).toISOString() }, updatedAt: { timestampValue: new Date(Date.now() - 3600e3).toISOString() }
  });
}

const browser = await chromium.launch();
const problems = [];
async function newPage(lang, theme) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(([l, t]) => { try { localStorage.setItem('baEmulator', '1'); localStorage.setItem('ba-theme', t); localStorage.setItem('baLang', l); } catch (_) {} }, [lang, theme]);
  await ctx.route('https://www.gstatic.com/firebasejs/**', (route) => {
    const file = path.join(ROOT, 'node_modules/firebase', path.basename(new URL(route.request().url()).pathname));
    route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(file) });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`${lang}/${theme}: ${e.message}`));
  await page.goto(`${BASE}/giris.html`); await page.waitForTimeout(800);
  await page.evaluate(async ([e, p]) => {
    const { auth, fa } = await import('/js/account/firebase.js');
    await fa.signInWithEmailAndPassword(auth, e, p);
    localStorage.setItem('baAccount', 'student');
  }, [STUDENT.email, STUDENT.password]);
  return { ctx, page };
}

// Öğenin ekran görüntüsü (en çok maxHeight CSS pikseli) → WebP, WIDTH piksel genişliğinde.
async function shoot(page, selector, name, maxHeight = 900) {
  // Sabit menü ve iletişim düğmesi görüntüye girmesin.
  await page.addStyleTag({ content: '.topbar,.ba-sticky-cta{visibility:hidden!important}' });
  const el = page.locator(selector).first();
  await el.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(300);
  const box = await el.boundingBox();
  if (!box) { problems.push(`${name}: ${selector} bulunamadı`); return; }
  const scrollY = await page.evaluate(() => window.scrollY);
  const png = await page.screenshot({ clip: { x: box.x, y: box.y + scrollY, width: box.width, height: Math.min(box.height, maxHeight) }, fullPage: true });
  const webp = await page.evaluate(async ([b64, width]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = Math.round(img.height * width / img.width);
    const c = canvas.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
    return [canvas.toDataURL('image/webp', 0.82).split(',')[1], canvas.width, canvas.height];
  }, [png.toString('base64'), WIDTH]);
  fs.writeFileSync(path.join(OUT, `${name}.webp`), Buffer.from(webp[0], 'base64'));
  console.log(`${name}.webp ${webp[1]}×${webp[2]}`);
}

for (const lang of ['tr', 'de', 'en']) {
  for (const theme of ['light', 'dark']) {
    const { ctx, page } = await newPage(lang, theme);
    const open = async (url) => { await page.goto('about:blank'); await page.goto(url); await page.waitForTimeout(1800); };

    // 1. Alıştırma: yanlış cevap, açıklama ve kelime listesi.
    const q = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/a2/dativ.json'), 'utf8')).exercises.find((e) => e.id === 'dativartikel-bestimmt-1').questions[0];
    await open(`${BASE}/index.html#exercises/A2/dativ/dativartikel-bestimmt-1/q1`);
    await page.click(`#quizOptions .quiz-option[data-answer="${q.options.find((o) => o !== q.correct)}"]`);
    await page.click('#checkAnswerBtn'); await page.waitForTimeout(600);
    await shoot(page, '#quizPanel', `alistirma-${lang}-${theme}`, 1000);

    // 2. Sınav seti: Goethe B1 Lesen Teil 1.
    await open(`${BASE}/index.html#exams/goethe/b1/lesen/1/set-1`);
    await shoot(page, '#examTask .task', `sinav-seti-${lang}-${theme}`, 760);

    // 3. Yapay zekâ geri bildirimi: her seferinde sınırlar sıfırlanır (günlük sınırlar yalnızca emülatörde).
    await del(`users/${STUDENT.uid}/limits/writing`); await del(`aiLimits/${STUDENT.uid}`); await del('aiLimits/_global');
    await open(`${BASE}/index.html#exams/goethe/b1/schreiben/1/set-1`);
    await page.fill('#wtText', TEXT);
    await page.click('[data-wt-submit]');
    await page.waitForSelector('[data-wf] .wf-mark', { timeout: 20000 }).catch(() => problems.push(`${lang}/${theme}: geri bildirim gelmedi`));
    await page.locator('.wf-mark').first().click().catch(() => {});
    await page.waitForTimeout(500);
    await shoot(page, '[data-wf]', `yapay-zeka-${lang}-${theme}`, 1100);

    // 4. Ders defteri (öğrencinin ekranı).
    await open(`${BASE}/ders-notlarim.html?not=not-${lang}`);
    await page.waitForSelector('#viewer .ql-editor, #viewer p, #viewer h2', { timeout: 15000 }).catch(() => problems.push(`${lang}/${theme}: not açılmadı`));
    await page.waitForTimeout(600);
    await shoot(page, '#noteCard', `ders-defteri-${lang}-${theme}`, 900);
    await ctx.close();
  }
}

await browser.close();
await wipe();
server.close(); wserver.close();
if (problems.length) { console.error('SORUN:\n' + problems.join('\n')); process.exit(1); }
console.log(`PASS: ekran görüntüleri ${path.relative(ROOT, OUT)}/ klasöründe`);
