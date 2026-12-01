// Schreiben görevleri, ziyaretçi tarafı (#exams/goethe/b1/schreiben/1/set-1): Teil listesi, görev, kelime sayacı (70–100),
// boş gönderim, taslak (localStorage), kontrol listesi, Redemittel, örnek cevap, sonraki set, yeniden yaz, diller,
// Firebase'in hiç yüklenmemesi, öğretmen ipucu notu, 390/1440 px açık/koyu ve taşma.
// Hesap tarafı (kayıt, öğretmen geri bildirimi, panel, ödev, günlük sınır): tests/schreiben-account.mjs (emülatör).
// Çalıştırma: python3 -m http.server 8765 açıkken node tests/schreiben.mjs (ekran görüntüleri $S ya da geçici klasör).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import { openGateBrowser } from './gate-open.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || 'playwright');
const B = process.env.BASE || 'http://localhost:8765/index.html';
const shotDir = process.env.S || fs.mkdtempSync(path.join(os.tmpdir(), 'schreiben-'));
const set1 = JSON.parse(fs.readFileSync('data/exams/goethe/b1/schreiben/teil-1/set-1.json', 'utf8'));

const fails = [];
const ok = (cond, label) => { console.log((cond ? 'ok   ' : 'FAIL ') + label); if (!cond) fails.push(label); };
const errors = [];
// Ziyaretçi olarak alıştırma açılır: öğrenci kapısı bu testte açık başlar (tests/gate-open.mjs).
const browser = openGateBrowser(await chromium.launch());
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const words = (n) => Array.from({ length: n }, (_, i) => `Wort${i}`).join(' ');

async function newPage({ width = 1280, theme = 'light', lang = null, account = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.addInitScript(([t, l, a]) => { try { if (!sessionStorage.getItem('i')) { sessionStorage.setItem('i', '1'); localStorage.setItem('ba-theme', t); if (l) localStorage.setItem('baLang', l); if (a) localStorage.setItem('baAccount', a); } } catch (_) {} }, [theme, lang, account]);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return { ctx, page };
}

// 1. Teil listesi ve görev.
const { ctx, page } = await newPage();
const requests = [];
page.on('request', (r) => requests.push(r.url()));
await page.goto(B + '#exams/goethe/b1/schreiben'); await page.waitForTimeout(1200);
const teile = await page.textContent('#examView');
ok(['Neue Wohnung', 'Geburtstag verpasst', 'Neue Arbeit', 'Zurück vom Urlaub', 'Abendkurs'].every((x) => teile.includes(x)), 'Goethe B1 Schreiben Teil 1: 5 set listede');
await page.goto(B + '#exams/goethe/b1/schreiben/1/set-1'); await page.waitForTimeout(1200);
ok((await page.textContent('.wt-task')).includes(set1.points[2]), 'görev metni ve üç madde');
ok((await page.locator('.wt-points li').count()) === 3, 'üç içerik maddesi');
ok(await page.getAttribute('#wtText', 'spellcheck') === 'false' && await page.getAttribute('#wtText', 'lang') === 'de', 'metin alanı: yazım denetimi kapalı, lang=de');
ok(await page.locator('[data-wt-check]').count() === set1.checklist.length && await page.locator('.wt-crit').count() === 3, `kontrol listesi: ${set1.checklist.length} madde, 3 kriter`);
ok((await page.textContent('[data-wt-who]')).includes('hiçbir yere gönderilmez'), 'ziyaretçiye "metnin gönderilmez" notu');

// 2. Kelime sayacı.
const state = async () => [(await page.textContent('[data-wt-count]')).trim(), (await page.textContent('[data-wt-state]')).trim(), await page.getAttribute('[data-wt-state]', 'class')];
ok((await state())[0] === '0 kelime', 'sayaç 0');
await page.fill('#wtText', words(69));
let s = await state();
ok(s[0] === '69 kelime' && s[1].includes('Biraz daha yaz') && !s[2].includes('is-ok'), `69 kelime: kısa (${s[1]})`);
await page.fill('#wtText', words(70));
s = await state();
ok(s[0] === '70 kelime' && s[1] === 'Uzunluk iyi' && s[2].includes('is-ok'), '70 kelime: iyi');
await page.fill('#wtText', words(100));
s = await state();
ok(s[0] === '100 kelime' && s[2].includes('is-ok'), '100 kelime: iyi');
await page.fill('#wtText', words(101));
s = await state();
ok(s[0] === '101 kelime' && s[2].includes('is-long'), '101 kelime: uzun uyarısı');
await page.fill('#wtText', "Ich habe die B1-Prüfung. Wie geht's?");
ok((await state())[0] === '6 kelime', 'tireli ve kesme işaretli kelimeler tek sayılıyor');
await page.fill('#wtText', 'Erste Zeile');
await page.press('#wtText', 'Enter');
await page.type('#wtText', 'Zweite Zeile');
ok((await page.inputValue('#wtText')) === 'Erste Zeile\nZweite Zeile' && await page.locator('[data-wt-result]').count() === 0, 'Enter yeni satır açar, göndermez');

// 3. Boş gönderim, taslak.
await page.fill('#wtText', '   ');
await page.click('[data-wt-submit]');
ok(await page.locator('[data-wt-error]').isVisible() && (await page.textContent('[data-wt-error]')).includes('Önce metnini yaz'), 'boş metin gönderilemez');
const text = set1.model.text.replace('Deniz', 'Mert');
await page.fill('#wtText', text);
ok(await page.locator('[data-wt-error]').isHidden(), 'yazınca hata kalkıyor');
await page.reload(); await page.waitForTimeout(1200);
ok((await page.inputValue('#wtText')) === text, 'taslak yeniden yüklemede duruyor');
await page.check('#wt-c-0');
ok((await page.evaluate(() => localStorage.getItem('baWriting:goethe-b1-1-set-1'))).includes('Mert'), 'taslak sadece bu cihazda: baWriting:goethe-b1-1-set-1');
await page.click('.wt-redemittel summary');
ok((await page.textContent('.wt-rm')).includes('Ich bin umgezogen, weil'), 'Redemittel açılıyor');
await page.screenshot({ path: path.join(shotDir, 'yaz-1440-light.png'), fullPage: true });

// 4. Gönder: örnek cevap, sonraki set, yeniden yaz.
await page.click('[data-wt-submit]'); await page.waitForTimeout(500);
ok((await page.textContent('[data-wt-status]')).includes('Metnin kaydedilmedi') && await page.locator('[data-wt-status] a[href="giris.html"]').count() === 1, 'ziyaretçi: "kaydedilmedi" + giriş bağlantısı');
ok((await page.textContent('#wtMineTitle')).includes('80 kelime') && (await page.textContent('.wt-cols')).includes('Mert'), 'kendi metni ve kelime sayısı');
ok((await page.textContent('#wtModelTitle')).includes('Örnek cevap') && (await page.locator('.wt-notes li').count()) === set1.model.notes.length, 'örnek cevap ve notlar');
ok(await page.locator('a.task-next[href="#exams/goethe/b1/schreiben/1/set-2"]').count() === 1, 'sonraki set: Geburtstag verpasst');
await page.screenshot({ path: path.join(shotDir, 'sonuc-1440-light.png'), fullPage: true });
await page.click('[data-wt-again]'); await page.waitForTimeout(300);
ok((await page.inputValue('#wtText')) === text && await page.isChecked('#wt-c-0'), 'yeniden yaz: metin ve işaretler duruyor');
await page.click('[data-lang="de"]').catch(() => {}); await page.waitForTimeout(600);
ok((await page.inputValue('#wtText')) === text && (await page.textContent('.wt')).includes('Checkliste und Hinweise auf Türkisch'), 'dil değişince metin korunuyor (DE)');
await page.click('[data-lang="tr"]').catch(() => {}); await page.waitForTimeout(400);
await page.goto(B + '#exams/goethe/b1/schreiben/1/set-5'); await page.waitForTimeout(800);
await page.fill('#wtText', 'Lieber Paul, …'); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
ok(await page.locator('[data-wt-result] a.task-next[href="#exams/goethe/b1/schreiben/2/set-1"]').count() === 1, 'Teil 1 son setinden Teil 2 ilk sete geçiş');
ok(!requests.some((u) => /gstatic\.com\/firebasejs|firestore\.googleapis|identitytoolkit/.test(u)), 'ziyaretçide Firebase hiç yüklenmiyor');
await ctx.close();

// 5. Öğretmen ipucu: metin kaydedilmez notu.
{
  const { ctx, page } = await newPage({ account: 'teacher' });
  // Firebase SDK, gstatic yerine node_modules/firebase'den (oturum yok: ipucu silinir, hata olmaz).
  await page.route('https://www.gstatic.com/firebasejs/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript',
    body: fs.readFileSync(path.join('node_modules/firebase', path.basename(new URL(route.request().url()).pathname))) }));
  await page.addInitScript(() => { try { localStorage.setItem('baEmulator', '1'); } catch (_) {} });
  await page.goto(B + '#exams/goethe/b1/schreiben/1/set-2'); await page.waitForTimeout(1200);
  ok((await page.textContent('[data-wt-who]')).includes('Öğretmen hesabıyla'), 'öğretmen hesabında "kaydedilmez" notu');
  await ctx.close();
}

// 6. Diller.
for (const [l, title, submit, count] of [['de', 'Dein Text', 'Abschicken und Musterlösung ansehen', '0 Wörter'], ['en', 'Your text', 'Submit and see the model answer', '0 words']]) {
  const { ctx, page } = await newPage({ lang: l });
  await page.goto(B + '#exams/goethe/b1/schreiben/1/set-3'); await page.waitForTimeout(1200);
  const body = await page.textContent('.wt');
  ok(body.includes(title) && body.includes(submit) && (await page.textContent('[data-wt-count]')).trim() === count, `${l}: arayüz metinleri`);
  ok(!/\bwt[A-Z]\w+/.test(body), `${l}: eksik çeviri anahtarı yok`);
  await ctx.close();
}

// 6b. Teil 2 (forum, Gästebuch görüşü, madde yok) ve Teil 3 (yarı resmî e-posta, ~40 kelime).
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/goethe/b1/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Kinder und Smartphones', 'Hunde in der Mietwohnung', 'Termin mit dem Vermieter', 'Spiel am Sonntag'].every((x) => list.includes(x)), 'Teil 2 ve Teil 3 setleri listede');
  const t2 = JSON.parse(fs.readFileSync('data/exams/goethe/b1/schreiben/teil-2/set-1.json', 'utf8'));
  await page.goto(B + '#exams/goethe/b1/schreiben/2/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-post blockquote')).includes(t2.post.text) && (await page.textContent('.wt-post figcaption')).includes('Markus'), 'Teil 2: Gästebuch görüşü ve yazarı');
  ok(await page.locator('.wt-points').count() === 0 && await page.locator('.wt-instructions').count() === 0, 'Teil 2: madde listesi ve ayrı yönerge yok');
  ok(await page.getAttribute('#wtText', 'placeholder') === 'Ich finde, …', 'Teil 2: metin alanı ipucu forum yazısına uygun');
  await page.fill('#wtText', t2.model.text);
  ok((await page.getAttribute('[data-wt-state]', 'class')).includes('is-ok'), 'Teil 2: örnek cevap uzunluğu iyi');
  await page.goto(B + '#exams/goethe/b1/schreiben/3/set-2'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-task')).includes('Frau Wagner') && (await page.textContent('.wt-instructions')).includes('circa 40 Wörter'), 'Teil 3: görev ve "circa 40 Wörter"');
  ok(await page.getAttribute('#wtText', 'placeholder') === 'Liebe Frau …, / Sehr geehrter Herr …,', 'Teil 3: ipucu yarı resmî hitap');
  for (const [n, cls] of [[34, 'is-short'], [35, 'is-ok'], [50, 'is-ok'], [51, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `Teil 3: ${n} kelime → ${cls}`);
  }
  await page.goto(B + '#exams/goethe/b1/schreiben/3/set-5'); await page.waitForTimeout(800);
  await page.fill('#wtText', 'Lieber Herr Braun, …'); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok(await page.locator('[data-wt-result] a[href="#exams/goethe/b1/schreiben"]').count() === 1, 'Teil 3 son sette Teil listesine dönüş');
  await ctx.close();
}

// 6c. Goethe A1: Teil 1 form doldurma (otomatik kontrol, yapay zekâ yok), Teil 2 kısa mesaj (~30 kelime).
{
  const { ctx, page } = await newPage();
  const reqs = [];
  page.on('request', (r) => reqs.push(r.url()));
  await page.goto(B + '#exams/goethe/a1/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Anmeldung zum Deutschkurs', 'Wohnung anmelden beim Bürgeramt', 'Zusammen kochen', 'Schwimmkurs für Kinder'].every((x) => list.includes(x)), 'A1: Teil 1 ve Teil 2 setleri listede');
  // Eşleştirme kuralları (js/form-task.js).
  const judge = await page.evaluate(() => {
    const j = (row, v) => window.BAFormTask.judge(row, v).status;
    const street = { accept: ['Goethestraße 7'] }, num = { accept: ['3', 'drei'] }, pick = { choices: ['bar', 'Überweisung'], answer: 'Überweisung' };
    return [j(street, '  goethestrasse 7. '), j(street, 'Goethestrase 7'), j(street, 'Goethestraße 8'), j(num, 'Drei'), j(num, '4'), j(num, ''), j(pick, 'Überweisung'), j(pick, 'bar'),
      j({ accept: ['Casablanca'] }, 'Casablnaca'), j({ accept: ['AOK'] }, 'AOX')];
  });
  ok(JSON.stringify(judge) === JSON.stringify(['right', 'almost', 'wrong', 'right', 'wrong', 'empty', 'right', 'wrong', 'almost', 'wrong']),
    `form kontrolü: büyük-küçük harf/ß/boşluk önemsiz, tek harf yazım hatası "almost", sayı farklıysa yanlış, kısa kelimede tolerans yok (${judge})`);
  await page.goto(B + '#exams/goethe/a1/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok(await page.locator('.ft-input').count() === 3 && await page.locator('.ft-choice input').count() === 5 && await page.locator('.ft-no.is-example').count() === 1, 'form: 3 yazı alanı, 2 seçenekli alan, örnek (0)');
  ok(await page.locator('#wtText').count() === 0 && await page.locator('.task-evidence').count() === 5, 'form: metin alanı yok; 5 dayanak işareti hazır');
  await page.fill('#ft-1', 'casablanca');
  await page.press('#ft-1', 'Enter');
  ok(await page.evaluate(() => document.activeElement?.id) === 'ft-2', 'Enter bir sonraki alana geçiyor');
  await page.fill('#ft-2', 'Franzosisch');
  await page.fill('#ft-3', '3.3.');
  await page.check('input[name="ft-4"][value="abends"]');
  await page.press('#ft-3', 'Enter');
  await page.waitForTimeout(400);
  ok((await page.textContent('[data-ft-summary]')).includes('3 / 5 doğru'), 'son alanda Enter kontrol ediyor: 3 / 5 doğru');
  ok((await page.textContent('[data-ft-row="2"] .task-result')).includes('Doğru sayıldı, ama yazımı: Französisch'), '"Franzosisch" → doğru, ama yazımı: Französisch');
  ok((await page.textContent('[data-ft-row="3"] .task-result')).includes('Doğru cevap: 2. März') && (await page.getAttribute('[data-ft-row="3"]', 'class')).includes('is-wrong'), 'yanlış tarih: doğru cevap gösteriliyor');
  ok((await page.textContent('[data-ft-row="5"] .task-result')).includes('Cevap verilmedi'), 'boş seçim: "Cevap verilmedi"');
  ok(await page.locator('.ft-situation.is-checked .task-evidence[data-q="5"]').count() === 1 && await page.locator('.ft-input:disabled').count() === 3, 'kontrolden sonra dayanaklar numaralı, alanlar kilitli');
  await page.click('[data-task-show="1"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.activeElement?.dataset.q) === '1', '"Metinde göster" dayanağa gidiyor');
  ok(await page.locator('a.task-next[href="#exams/goethe/a1/schreiben/1/set-2"]').count() === 1, 'sonraki set bağlantısı');
  await page.click('[data-ft-retry]'); await page.waitForTimeout(300);
  ok(await page.inputValue('#ft-1') === '' && await page.locator('[data-ft-summary]').count() === 0, '"Tekrar çöz" formu boşaltıyor');
  await page.goto(B + '#exams/goethe/a1/schreiben/1/set-5'); await page.waitForTimeout(800);
  await page.click('[data-ft-check]'); await page.waitForTimeout(300);
  ok(await page.locator('a[href="#exams/goethe/a1/schreiben/2/set-1"]').count() === 1 && (await page.textContent('[data-ft-summary]')).includes('0 / 5'), 'Teil 1 son setinden Teil 2\'ye geçiş; boş form 0 / 5');
  await page.goto(B + '#exams/goethe/a1/schreiben/2/set-3'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-instructions')).includes('circa 30 Wörter') && await page.locator('.wt-points li').count() === 3, 'A1 Teil 2: üç madde ve "circa 30 Wörter"');
  for (const [n, cls] of [[24, 'is-short'], [25, 'is-ok'], [40, 'is-ok'], [41, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `A1 Teil 2: ${n} kelime → ${cls}`);
  }
  ok(!reqs.some((u) => /gstatic\.com\/firebasejs|firestore\.googleapis|identitytoolkit/.test(u)), 'A1 Schreiben: ziyaretçide Firebase yüklenmiyor');
  await ctx.close();
  for (const [l, check, spelling] of [['de', 'Prüfen', 'Als richtig gezählt'], ['en', 'Check answers', 'Counted as correct']]) {
    const { ctx, page } = await newPage({ lang: l });
    await page.goto(B + '#exams/goethe/a1/schreiben/1/set-3'); await page.waitForTimeout(1000);
    await page.fill('#ft-2', 'Goethestrase 7');
    ok((await page.textContent('[data-ft-check]')).includes(check), `${l}: form düğmesi`);
    await page.click('[data-ft-check]'); await page.waitForTimeout(300);
    const body = await page.textContent('.ft');
    ok(body.includes(spelling) && !/\bft[A-Z]\w+/.test(body), `${l}: form metinleri çevrili`);
    await ctx.close();
  }
}

// 6d. telc B1: gelen e-postaya cevap, 4 madde, Betreff ilk satırda, önerilen uzunluk (resmî sınır yok).
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/telc/b1/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Ein Freund zieht in Ihre Stadt', 'Einladung zur Hochzeit', 'Tipps zum Deutschlernen', 'Kursausflug', 'Abschied einer Kollegin', 'Hoffest im Haus'].every((x) => list.includes(x)), 'telc B1: 6 set listede');
  const t1 = JSON.parse(fs.readFileSync('data/exams/telc/b1/schreiben/teil-1/set-4.json', 'utf8'));
  await page.goto(B + '#exams/telc/b1/schreiben/1/set-4'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-mail')).includes('Claudia Neumann') && (await page.textContent('.wt-mail')).includes('Ausflug zum Kursende') && (await page.textContent('.wt-mail blockquote')).includes('bis Freitag'), 'telc: gelen e-posta kartı (gönderen, konu, metin)');
  ok(await page.locator('.wt-points li').count() === 4 && (await page.textContent('.wt-instructions')).includes('passenden Betreff'), 'telc: 4 madde ve resmî yönerge');
  ok((await page.textContent('.task-meta')).includes('Önerilen uzunluk: yaklaşık 120 kelime (resmî sınır yok)') && (await page.textContent('.task-meta')).includes('30'), 'telc: "önerilen uzunluk, resmî sınır yok" ve 30 dk');
  ok((await page.getAttribute('#wtText', 'placeholder')).startsWith('Betreff: …\nLiebe Frau'), 'telc: ipucu Betreff ile başlıyor');
  for (const [n, cls] of [[99, 'is-short'], [100, 'is-ok'], [150, 'is-ok'], [151, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `telc: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', t1.model.text);
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('#wtModelTitle')).includes('Örnek cevap') && (await page.textContent('.wt-cols')).includes('Betreff: Unser Ausflug zum Kursende'), 'telc: gönderince örnek cevap (Betreff ile)');
  ok(await page.locator('a.task-next[href="#exams/telc/b1/schreiben/1/set-5"]').count() === 1, 'telc: sonraki set');
  await ctx.close();
  const { ctx: c2, page: p2 } = await newPage({ lang: 'de' });
  await p2.goto(B + '#exams/telc/b1/schreiben/1/set-1'); await p2.waitForTimeout(1000);
  ok((await p2.textContent('.task-meta')).includes('Empfohlene Länge') && (await p2.textContent('.wt-mail')).includes('Von: Jonas'), 'de: telc metinleri çevrili');
  await c2.close();
}

// 6e. DTZ: tek görev, 4 madde, Betreff yok, önerilen ~80 kelime (60–120), 40'ın altında uyarı, "sınavda iki görevden biri" notu.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/dtz/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Die Heizung funktioniert nicht', 'Elternabend in der Schule', 'Schwimmkurs für Ihre Tochter', 'Falsche Lieferung', 'Ein freier Tag', 'Geburtstagsfeier im Haus'].every((x) => list.includes(x)), 'DTZ: 6 set listede');
  const d1 = JSON.parse(fs.readFileSync('data/exams/dtz/a2-b1/schreiben/teil-1/set-1.json', 'utf8'));
  await page.goto(B + '#exams/dtz/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-points li').count() === 4 && (await page.textContent('.wt-task')).includes('Herrn Brandt') && (await page.textContent('.wt-instructions')).includes('Anrede und den Gruß'), 'DTZ: durum, 4 madde, "Anrede und Gruß" yönergesi');
  ok((await page.textContent('[data-wt-choice]')).includes('iki görevden (Aufgabe A ya da B) birini seçersin'), 'DTZ: "gerçek sınavda iki görevden birini seçersin" notu');
  ok((await page.textContent('.task-meta')).includes('Önerilen uzunluk: yaklaşık 80 kelime (resmî sınır yok)') && (await page.textContent('.task-meta')).includes('30'), 'DTZ: önerilen ~80 kelime ve 30 dk');
  const hint = await page.getAttribute('#wtText', 'placeholder');
  ok(!hint.includes('Betreff') && hint.startsWith('Liebe Frau'), `DTZ: ipucunda Betreff yok (${hint})`);
  ok(await page.locator('.wt-mail').count() === 0, 'DTZ: gelen e-posta kartı yok');
  ok((await page.textContent('.wt-checklist')).includes('Maddeleri numaralamadım ve her maddeye tek cümle yazıp geçmedim; metnim bağlantılı.'), 'DTZ: kontrol listesinde "numaralamadım, metnim bağlantılı" maddesi');
  for (const [n, cls, text] of [[39, 'is-very-short', '40 kelimenin altında'], [40, 'is-short', '60–120'], [59, 'is-short', '60–120'], [60, 'is-ok', ''], [120, 'is-ok', ''], [121, 'is-long', '']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls) && (await page.textContent('[data-wt-state]')).includes(text), `DTZ: ${n} kelime → ${cls}`);
  }
  ok(!(await page.getAttribute('[data-wt-state]', 'class')).includes('is-very-short'), 'DTZ: uzun metinde "çok kısa" uyarısı yok');
  await page.fill('#wtText', words(20)); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok(await page.locator('[data-wt-result]').count() === 1, 'DTZ: 40 kelimenin altında da gönderilebiliyor (uyarı engellemiyor)');
  ok((await page.textContent('.wt-cols')).includes('Sehr geehrter Herr Brandt,') && !(await page.textContent('.wt-cols')).includes('Betreff'), 'DTZ: örnek cevap hitapla başlıyor, Betreff yok');
  ok(await page.locator('a.task-next[href="#exams/dtz/schreiben/1/set-2"]').count() === 1, 'DTZ: sonraki set');
  ok(d1.model.text.startsWith('Sehr geehrter Herr Brandt,'), 'DTZ: set dosyası');
  await ctx.close();
  for (const [lang, meta, choice, short] of [['de', 'Empfohlene Länge', 'In der echten Prüfung wählst du eine von zwei Aufgaben', 'Unter 40 Wörtern'], ['en', 'Suggested length', 'In the real exam you choose one of two tasks', 'Under 40 words']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/dtz/schreiben/1/set-3'); await p2.waitForTimeout(1000);
    await p2.fill('#wtText', words(10));
    ok((await p2.textContent('.task-meta')).includes(meta) && (await p2.textContent('[data-wt-choice]')).includes(choice) && (await p2.textContent('[data-wt-state]')).includes(short), `${lang}: DTZ metinleri çevrili`);
    await c2.close();
  }
}

// 6f. Goethe A2: Teil 1 arkadaşa SMS (20–30), Teil 2 yarı resmî e-posta (30–40); 3 madde; iki Teil için toplam 30 dk notu; 0 puan uyarısı.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/goethe/a2/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Ich komme zu spät', 'Meine neue Wohnung', 'Danke für das Geschenk', 'Einladung vom Chef', 'Später im Hotel', 'Deutschkurs wechseln'].every((x) => list.includes(x)), 'Goethe A2: Teil 1 ve Teil 2 setleri listede');
  await page.goto(B + '#exams/goethe/a2/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-points li').count() === 3 && (await page.textContent('.wt-task')).includes('Tobias'), 'A2 Teil 1: durum ve 3 madde');
  ok((await page.textContent('.task-meta')).includes('15') && (await page.textContent('[data-wt-shared]')).includes('toplam 30 dakikan var'), 'A2: tahmini 15 dk ve "iki Teil için toplam 30 dakika" notu');
  ok((await page.getAttribute('#wtText', 'placeholder')).startsWith('Hallo'), 'A2 Teil 1: SMS ipucu');
  for (const [n, cls, text] of [[9, 'is-very-short', '0 puan'], [10, 'is-short', '20–30'], [19, 'is-short', '20–30'], [20, 'is-ok', ''], [30, 'is-ok', ''], [31, 'is-long', '']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls) && (await page.textContent('[data-wt-state]')).includes(text), `A2 Teil 1: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', words(5)); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok(await page.locator('[data-wt-result]').count() === 1 && (await page.textContent('.wt-cols')).includes('Hallo Tobias,'), 'A2: çok kısa metin de gönderilebiliyor; örnek cevap açılıyor');
  ok(await page.locator('a.task-next[href="#exams/goethe/a2/schreiben/1/set-2"]').count() === 1, 'A2: sonraki set');
  await page.goto(B + '#exams/goethe/a2/schreiben/2/set-2'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-task')).includes('Frau Becker') && (await page.getAttribute('#wtText', 'placeholder')).startsWith('Liebe Frau'), 'A2 Teil 2: otel görevi ve yarı resmî ipucu');
  for (const [n, cls] of [[14, 'is-very-short'], [15, 'is-short'], [30, 'is-ok'], [40, 'is-ok'], [41, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `A2 Teil 2: ${n} kelime → ${cls}`);
  }
  await ctx.close();
  for (const [lang, shared, zero] of [['de', 'zusammen 30 Minuten', '0 Punkte'], ['en', '30 minutes in total', '0 points']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/goethe/a2/schreiben/1/set-3'); await p2.waitForTimeout(1000);
    await p2.fill('#wtText', words(4));
    ok((await p2.textContent('[data-wt-shared]')).includes(shared) && (await p2.textContent('[data-wt-state]')).includes(zero), `${lang}: Goethe A2 metinleri çevrili`);
    await c2.close();
  }
}

// 6g. telc A1 (Start Deutsch 1): Goethe A1 ile aynı format; Teil 1 form (otomatik kontrol), Teil 2 kısa mesaj (~30 kelime).
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/telc/a1/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Anmeldung in der Kita', 'Termin bei der Ausländerbehörde', 'Ein Konto eröffnen', 'Eine Wohnung mieten', 'Neu bei der Arbeit', 'Kind krank: Kita', 'Termin verschieben', 'Bankkarte verloren', 'Hilfe beim Umzug', 'Schicht tauschen'].every((x) => list.includes(x)), 'telc A1: Teil 1 ve Teil 2 setleri listede');
  await page.goto(B + '#exams/telc/a1/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.ft-form')).includes('Kita Sonnenblume') && await page.locator('.ft-input').count() === 4 && await page.locator('.ft-choice input').count() === 2, 'telc A1 form: Kita formu, 4 yazı alanı, 1 seçenekli alan');
  await page.fill('#ft-1', '12.04.2022');
  await page.fill('#ft-2', '28201 Bremen');
  await page.fill('#ft-3', '1.9.');
  await page.check('input[name="ft-4"][value="vormittags (bis 13 Uhr)"]');
  await page.fill('#ft-5', 'dari');
  await page.click('[data-ft-check]'); await page.waitForTimeout(300);
  ok((await page.textContent('[data-ft-summary]')).includes('5 / 5 doğru'), 'telc A1 form: doğru cevaplar 5 / 5 (tarih biçimleri, küçük harf)');
  ok(await page.locator('.ft-situation.is-checked .task-evidence[data-q="4"]').count() === 1, 'telc A1 form: dayanaklar metinde işaretli');
  ok(await page.locator('a.task-next[href="#exams/telc/a1/schreiben/1/set-2"]').count() === 1, 'telc A1 form: sonraki set');
  await page.goto(B + '#exams/telc/a1/schreiben/1/set-3'); await page.waitForTimeout(800);
  await page.fill('#ft-1', '92'); await page.check('input[name="ft-4"][value="Kreditkarte"]'); await page.click('[data-ft-check]'); await page.waitForTimeout(300);
  ok((await page.textContent('[data-ft-summary]')).includes('0 / 5') && (await page.textContent('[data-ft-row="4"] .task-result')).includes('Bankkarte'), 'telc A1 form: yanlış cevaplarda doğrusu gösteriliyor');
  await page.goto(B + '#exams/telc/a1/schreiben/2/set-2'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-points li').count() === 3 && (await page.textContent('.wt-task')).includes('Ausländerbehörde') && (await page.textContent('.wt-instructions')).includes('passenden Anfang und Gruß'), 'telc A1 Teil 2: durum, 3 madde, telc yönergesi');
  ok((await page.getAttribute('#wtText', 'placeholder')).startsWith('Sehr geehrte Damen und Herren'), 'telc A1 Teil 2: resmî ipucu');
  for (const [n, cls] of [[24, 'is-short'], [25, 'is-ok'], [40, 'is-ok'], [41, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `telc A1 Teil 2: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', words(30)); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Sehr geehrte Damen und Herren,') && await page.locator('a.task-next[href="#exams/telc/a1/schreiben/2/set-3"]').count() === 1, 'telc A1 Teil 2: örnek cevap ve sonraki set');
  await ctx.close();
}

// 6g2. telc A2 (Start Deutsch 2): Teil 1 form, bilgiler metinde ve belgede (kimlik, kart); Teil 2 mektup, 4 anahtar kelimeden 3'ü,
// ~40 kelime (35–55), Lesen + Schreiben toplam 50 dk notu.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/telc/a2/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Anmeldung im Sportverein', 'Ausweis für die Bibliothek', 'Im Hotel: der Meldeschein', 'Neu beim Zahnarzt', 'Fahrräder mieten', 'Grillfest im Garten', 'Umzug einer Kollegin', 'Besuch am Wochenende', 'Ausflug an den See', 'Die Katze vom Nachbarn'].every((x) => list.includes(x)), 'telc A2: Teil 1 ve Teil 2 setleri listede');
  await page.goto(B + '#exams/telc/a2/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.ft-card')).includes('Reisepass') && (await page.textContent('.ft-card')).includes('03.05.1990') && await page.locator('.ft-input').count() === 4 && await page.locator('.ft-choice input').count() === 2, 'telc A2 form: pasaport kartı, 4 yazı alanı, 1 seçenekli alan');
  ok((await page.textContent('[data-wt-shared]')).includes('Lesen ve Schreiben için birlikte 50 dakikan'), 'telc A2 form: Lesen + Schreiben 50 dk notu');
  await page.fill('#ft-1', '3.5.1990');
  await page.fill('#ft-2', '04275 leipzig');
  await page.fill('#ft-3', 'koch');
  await page.fill('#ft-4', 'Voleyball');
  await page.check('input[name="ft-5"][value="am Wochenende"]');
  await page.click('[data-ft-check]'); await page.waitForTimeout(300);
  ok((await page.textContent('[data-ft-summary]')).includes('5 / 5 doğru') && (await page.textContent('[data-ft-row="4"] .task-result')).includes('Volleyball'), 'telc A2 form: 5 / 5 (tarih biçimi, küçük harf, tek harf yazım hatası)');
  ok(await page.locator('.ft-situation.is-checked .ft-card .task-evidence[data-q="1"]').count() === 1 && await page.locator('.ft-situation.is-checked > p .task-evidence[data-q="3"]').count() === 1, 'telc A2 form: dayanak kartta ve metinde işaretli');
  await page.click('[data-task-show="1"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.activeElement?.matches('.ft-card .task-evidence[data-q="1"]')), 'telc A2 form: "metinde göster" karttaki bilgiye gidiyor');
  await page.goto(B + '#exams/telc/a2/schreiben/1/set-3'); await page.waitForTimeout(800);
  await page.fill('#ft-2', '645128373'); await page.press('#ft-2', 'Enter');
  ok(await page.evaluate(() => document.activeElement?.id === 'ft-3'), 'telc A2 form: Enter sonraki alana geçiyor');
  await page.fill('#ft-3', '6. Juni'); await page.fill('#ft-4', '2'); await page.press('#ft-4', 'Enter'); await page.waitForTimeout(300);
  ok((await page.textContent('[data-ft-summary]')).includes('2 / 5') && (await page.textContent('[data-ft-row="2"] .task-result')).includes('645128337'), 'telc A2 form: yanlış sırada rakam yanlış sayılıyor, doğrusu gösteriliyor');
  await page.goto(B + '#exams/telc/a2/schreiben/2/set-1'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-points.is-keywords li').count() === 4 && (await page.textContent('.wt-instructions')).includes('Wählen Sie drei aus'), 'telc A2 Teil 2: 4 anahtar kelime ve resmî yönerge');
  ok((await page.textContent('[data-wt-pick]')).includes('4 maddeden 3 tanesini seç') && (await page.textContent('[data-wt-shared]')).includes('50 dakikan'), 'telc A2 Teil 2: "3 madde seç" ve 50 dk notu');
  ok((await page.textContent('.wt-checklist')).includes('Dördüncü maddeyi de yazmak ek puan getirmez; 3 maddeyi iyi yazmak yeterli.'), 'telc A2 Teil 2: kontrol listesinde dördüncü madde notu');
  ok((await page.textContent('.task-meta')).includes('15') && (await page.getAttribute('#wtText', 'placeholder')).startsWith('Liebe …'), 'telc A2 Teil 2: 15 dk, du ipucu');
  for (const [n, cls] of [[34, 'is-short'], [35, 'is-ok'], [55, 'is-ok'], [56, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `telc A2 Teil 2: ${n} kelime → ${cls}`);
  }
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Lieber Jonas,') && (await page.textContent('.wt-notes')).includes('„Musik“ atlandı'), 'telc A2 Teil 2: örnek cevap ve atlanan madde notu');
  ok(await page.locator('a.task-next[href="#exams/telc/a2/schreiben/2/set-2"]').count() === 1, 'telc A2 Teil 2: sonraki set');
  await page.goto(B + '#exams/telc/a2/schreiben/2/set-2'); await page.waitForTimeout(1000);
  ok((await page.getAttribute('#wtText', 'placeholder')).startsWith('Liebe Frau'), 'telc A2 Teil 2: iş arkadaşına yarı resmî ipucu');
  await ctx.close();
  for (const [lang, pick, shared] of [['de', 'Wähle 3 von 4 Punkten', 'Lesen und Schreiben zusammen 50 Minuten'], ['en', 'Choose 3 of the 4 points', '50 minutes for Lesen and Schreiben']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/telc/a2/schreiben/2/set-4'); await p2.waitForTimeout(1000);
    ok((await p2.textContent('[data-wt-pick]')).includes(pick) && (await p2.textContent('[data-wt-shared]')).includes(shared), `${lang}: telc A2 metinleri çevrili`);
    await c2.close();
  }
}

// 6h. Goethe B2: Teil 1 forum yazısı (~150, 130–180; 75'in altı 0 puan), Teil 2 mesaj (~100, 85–125; 50'nin altı 0 puan);
// 4 madde; toplam 75 dk ve "istediğin görevle başlayabilirsin" notu; Gästebuch kartı yok; kontrol listesinde ve Redemittel'de Kohärenz.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/goethe/b2/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Weniger Fleisch essen', 'Fliegen oder Bahn fahren', 'Tablets im Unterricht', 'Ehrenamt', 'Stadt oder Land', 'Bericht verspätet', 'Weiterbildung beantragen', 'Prüfung verpasst', 'Präsentation übernehmen', 'Gleitzeit vorschlagen'].every((x) => list.includes(x)), 'Goethe B2: Teil 1 ve Teil 2 setleri listede');
  await page.goto(B + '#exams/goethe/b2/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-points li').count() === 4 && await page.locator('.wt-post').count() === 0 && (await page.textContent('.wt-instructions')).includes('Einleitung und einen Schluss'), 'B2 Teil 1: 4 madde, Gästebuch kartı yok, giriş/sonuç yönergesi');
  ok((await page.textContent('.task-meta')).includes('50') && (await page.textContent('[data-wt-shared]')).includes('toplam 75 dakikan var') && (await page.textContent('[data-wt-shared]')).includes('İstediğin görevle başlayabilirsin'), 'B2: 50 dk, toplam 75 dk ve "istediğin görevle başla" notu');
  ok((await page.textContent('.wt-checklist')).includes('Einerseits … andererseits') && (await page.textContent('.wt-checklist')).includes('Abschließend lässt sich sagen'), 'B2 Teil 1: kontrol listesinde Kohärenz bağlaçları');
  await page.click('.wt-redemittel summary');
  ok((await page.textContent('.wt-redemittel')).includes('Kohärenz') && (await page.textContent('.wt-redemittel')).includes('Darüber hinaus'), 'B2 Teil 1: Redemittel\'de Kohärenz grubu');
  for (const [n, cls, text] of [[74, 'is-very-short', '0 puan'], [75, 'is-short', '130–180'], [130, 'is-ok', ''], [180, 'is-ok', ''], [181, 'is-long', '']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls) && (await page.textContent('[data-wt-state]')).includes(text), `B2 Teil 1: ${n} kelime → ${cls}`);
  }
  await page.goto(B + '#exams/goethe/b2/schreiben/2/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-task')).includes('Frau Hoffmann') && (await page.textContent('.wt-instructions')).includes('Anrede und Gruß') && (await page.textContent('.wt-checklist')).includes('Kohärenz'), 'B2 Teil 2: amire mesaj, hitap/selam yönergesi, Kohärenz maddesi');
  for (const [n, cls] of [[49, 'is-very-short'], [50, 'is-short'], [85, 'is-ok'], [125, 'is-ok'], [126, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `B2 Teil 2: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', words(100)); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Sehr geehrte Frau Hoffmann,') && await page.locator('a.task-next[href="#exams/goethe/b2/schreiben/2/set-2"]').count() === 1, 'B2 Teil 2: örnek cevap ve sonraki set');
  await ctx.close();
  for (const [lang, any] of [['de', 'Du kannst mit jeder Aufgabe beginnen'], ['en', 'You can start with either task']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/goethe/b2/schreiben/2/set-3'); await p2.waitForTimeout(1000);
    ok((await p2.textContent('[data-wt-shared]')).includes(any), `${lang}: B2 "istediğin görevle başla" notu çevrili`);
    await c2.close();
  }
}

// 6i. telc Deutsch B2: tek Teil, 30 dk; ilana göre bilgi isteme (Aufgabe A) ya da şikâyet (Aufgabe B); 4 Leitpunkt: 3 madde ya da
// 2 madde + kendi konu; Betreff; en az 150 kelime (150–220 iyi, altında resmî alt sınır uyarısı); Aufgabe A/B notu.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/telc/b2/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Coworking am Hafen', 'Carsharing statt eigenes Auto', 'Ein Beet im Gemeinschaftsgarten', 'Ärger beim Open-Air-Festival', 'Reparaturservice ohne Reparatur'].every((x) => list.includes(x)), 'telc B2: 5 set listede');
  await page.goto(B + '#exams/telc/b2/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-ad')).includes('Coworking Hafenblick') && (await page.textContent('.wt-ad figcaption')).includes('info@coworking-hafenblick.de'), 'telc B2: ilan kutusu ve iletişim adresi');
  ok(await page.locator('.wt-points li').count() === 4 && await page.locator('.wt-points.is-keywords').count() === 0 && (await page.textContent('.wt-task strong')).includes('b) zwei der folgenden Punkte und einen weiteren Aspekt Ihrer Wahl'), 'telc B2: 4 madde (cümle, kutu değil), iki yol görevde');
  const pick = await page.textContent('[data-wt-pick]');
  ok(pick.includes('4 maddeden 3 tanesini yaz') && pick.includes('2 madde + duruma uygun kendi seçtiğin bir konu') && pick.includes('en az iki cümle'), 'telc B2: notta iki yol açıkça yazıyor');
  ok((await page.textContent('[data-wt-choice]')).includes('Aufgabe A ya da B') && (await page.textContent('.wt-instructions')).includes('mindestens 150 Wörter'), 'telc B2: Aufgabe A/B notu ve resmî "mindestens 150 Wörter"');
  ok((await page.textContent('.task-meta')).includes('30') && (await page.textContent('.task-meta')).includes('En az 150 kelime') && (await page.getAttribute('#wtText', 'placeholder')).startsWith('Betreff: …'), 'telc B2: 30 dk, "en az 150 kelime", Betreff ipucu');
  const checks = await page.textContent('.wt-checklist');
  ok(checks.includes('Maddeleri ayrı ayrı sıralama; bağlaçlarla birbirine bağla') && checks.includes('Kohärenz') && checks.includes('2 madde + duruma uygun kendi konum'), 'telc B2: kontrol listesinde bağlaç, Kohärenz ve iki yol maddeleri');
  ok((await page.textContent('[data-wt-state]')).includes('En az 150 kelime'), 'telc B2: boş metinde "en az 150" sayacı');
  for (const [n, cls, text] of [[149, 'is-very-short', 'resmî alt sınır'], [150, 'is-ok', ''], [220, 'is-ok', ''], [221, 'is-long', '']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls) && (await page.textContent('[data-wt-state]')).includes(text), `telc B2: ${n} kelime → ${cls}`);
  }
  // Kısa metin de gönderilebilir (sayaç uyarır, engellemez); Enter yeni satır açar, göndermez.
  await page.fill('#wtText', words(76)); await page.focus('#wtText'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.locator('[data-wt-submit]').count() === 1 && (await page.inputValue('#wtText')).endsWith('\n'), 'telc B2: Enter metne satır ekliyor, göndermiyor');
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Betreff: Anfrage zu einem Flexdesk') && (await page.textContent('.wt-notes')).includes('atlandı'), 'telc B2: 76 kelimeyle gönderilebiliyor; örnek cevap ve atlanan madde notu');
  ok(await page.locator('a.task-next[href="#exams/telc/b2/schreiben/1/set-2"]').count() === 1, 'telc B2: sonraki set');
  await page.goto(B + '#exams/telc/b2/schreiben/1/set-5'); await page.waitForTimeout(1000);
  await page.fill('#wtText', words(160)); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-notes')).includes('İkinci yol: 2 madde + kendi konu'), 'telc B2 set-5: örnek cevap ikinci yolu (2 madde + kendi konu) kullanıyor');
  await ctx.close();
  const sets = [1, 2, 3, 4, 5].map((i) => JSON.parse(fs.readFileSync(`data/exams/telc/b2/schreiben/teil-1/set-${i}.json`, 'utf8')));
  ok(sets.filter((x) => x.model.own).length >= 1 && sets.filter((x) => /Bitten Sie/.test(x.task)).length === 3 && sets.filter((x) => /Beschwerde/.test(x.task)).length === 2, 'telc B2: 3 bilgi isteme + 2 şikâyet, en az bir örnek cevap 2 madde + kendi konu');
  for (const [lang, two, min] of [['de', 'Zwei Wege', 'Mindestens 150 Wörter'], ['en', 'Two ways', 'At least 150 words']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/telc/b2/schreiben/1/set-4'); await p2.waitForTimeout(1000);
    await p2.fill('#wtText', words(100));
    ok((await p2.textContent('[data-wt-pick]')).includes(two) && (await p2.textContent('.task-meta')).includes(min) && (await p2.textContent('[data-wt-state]')).includes('150'), `${lang}: telc B2 metinleri çevrili`);
    await c2.close();
  }
}

// 6j. Goethe C1: Teil 1 Diskussionsbeitrag (~230, 200–270; 115'in altı 0 puan, 50 dk), Teil 2 (yarı) resmî mesaj (~120, 100–145;
// 60'ın altı 0 puan, 25 dk); 4 madde; toplam 75 dk ve "istediğin görevle başla" notu; cevaplanacak yazı yok; Kohärenz ve Register.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/goethe/c1/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Tempolimit auf Autobahnen?', 'Werbeverbot für Kinderprodukte?', 'Lebensmittel retten – Pflicht für Supermärkte?', 'Influencer als Traumberuf?', 'Bezahlbares Wohnen in Großstädten',
    'Überstunden ungleich verteilt', 'Jobticket wird gestrichen', 'Neue Software ohne Schulung', 'Kantine wird geschlossen', 'Urlaubssperre im Sommer'].every((x) => list.includes(x)) && list.includes('yaklaşık 230 kelime') && list.includes('yaklaşık 120 kelime'), 'Goethe C1: Teil 1 ve Teil 2 setleri listede');
  await page.goto(B + '#exams/goethe/c1/schreiben/1/set-1'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-points li').count() === 4 && await page.locator('.wt-post').count() === 0 && (await page.textContent('.wt-task')).includes('Tempolimit auf Autobahnen – Sollte überall eine Höchstgeschwindigkeit gelten?')
    && (await page.textContent('.wt-instructions')).includes('Schreiben Sie circa 230 Wörter.'), 'C1 Teil 1: forum başlığı, 4 madde, cevaplanacak yazı yok, resmî "circa 230 Wörter"');
  ok((await page.textContent('.task-meta')).includes('50') && (await page.textContent('[data-wt-shared]')).includes('toplam 75 dakikan var') && (await page.textContent('[data-wt-shared]')).includes('İstediğin görevle başlayabilirsin'), 'C1: 50 dk, toplam 75 dk ve "istediğin görevle başla" notu');
  const checks = await page.textContent('.wt-checklist');
  ok(checks.includes('Kohärenz: ') && checks.includes('nichtsdestotrotz') && checks.includes('Konjunktiv I') && checks.includes("115'in altı sınavda 0 puan"), 'C1 Teil 1: kontrol listesinde Kohärenz, Konjunktiv I ve 0 puan sınırı');
  await page.click('.wt-redemittel summary');
  ok((await page.textContent('.wt-redemittel')).includes('Kohärenz') && (await page.textContent('.wt-redemittel')).includes('zumal'), 'C1 Teil 1: Redemittel\'de Kohärenz grubu');
  for (const [n, cls, text] of [[114, 'is-very-short', '0 puan'], [115, 'is-short', '200–270'], [200, 'is-ok', ''], [270, 'is-ok', ''], [271, 'is-long', '']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls) && (await page.textContent('[data-wt-state]')).includes(text), `C1 Teil 1: ${n} kelime → ${cls}`);
  }
  // Kısa metin de gönderilebilir; Enter yeni satır açar, göndermez.
  await page.fill('#wtText', words(90)); await page.focus('#wtText'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.locator('[data-wt-submit]').count() === 1 && (await page.inputValue('#wtText')).endsWith('\n'), 'C1 Teil 1: Enter metne satır ekliyor, göndermiyor');
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Kaum ein verkehrspolitisches Thema') && (await page.textContent('.wt-notes')).includes('Konjunktiv I') && await page.locator('a.task-next[href="#exams/goethe/c1/schreiben/1/set-2"]').count() === 1, 'C1 Teil 1: 90 kelimeyle gönderilebiliyor; örnek cevap, notlar ve sonraki set');
  await page.goto(B + '#exams/goethe/c1/schreiben/2/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-task')).includes('Herrn Albers') && (await page.textContent('.wt-instructions')).includes('Schreiben Sie circa 120 Wörter.') && (await page.textContent('.task-meta')).includes('25'), 'C1 Teil 2: ekip liderine şikâyet, "circa 120 Wörter", 25 dk');
  ok((await page.textContent('.wt-checklist')).includes('Register: ') && (await page.textContent('.wt-checklist')).includes('Kohärenz: '), 'C1 Teil 2: Register ve Kohärenz maddeleri');
  for (const [n, cls] of [[59, 'is-very-short'], [60, 'is-short'], [100, 'is-ok'], [145, 'is-ok'], [146, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `C1 Teil 2: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', words(120)); await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Sehr geehrter Herr Albers,') && await page.locator('a.task-next[href="#exams/goethe/c1/schreiben/2/set-2"]').count() === 1, 'C1 Teil 2: örnek cevap ve sonraki set');
  await ctx.close();
  for (const [lang, any, label] of [['de', 'Du kannst mit jeder Aufgabe beginnen', 'Diskussionsbeitrag'], ['en', 'You can start with either task', 'Forum contribution']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/goethe/c1/schreiben'); await p2.waitForTimeout(1000);
    const view = await p2.textContent('#examView');
    await p2.goto(B + '#exams/goethe/c1/schreiben/2/set-4'); await p2.waitForTimeout(1000);
    ok(view.includes(label) && (await p2.textContent('[data-wt-shared]')).includes(any), `${lang}: C1 Teil adları ve "istediğin görevle başla" notu çevrili`);
    await c2.close();
  }
}

// 6k. telc Deutsch C1 Hochschule: tek görev, 70 dk; Seminararbeit, iki Zitat (zorunlu değil), Einleitung/Hauptteil/Schluss;
// en az 350 kelime (350–450 iyi, altında resmî alt sınır uyarısı); "iki temadan birini seçersin" notu; sonuçlar setler arasında değişiyor.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/telc/c1/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Wahlrecht ab 16', 'Schuluniformen', 'Privates Silvesterfeuerwerk', 'Zoos und Artenschutz', 'Bedingungsloses Grundeinkommen', 'Seminer yazısı'].every((x) => list.includes(x)), 'telc C1: 5 set ve Teil adı listede');
  await page.goto(B + '#exams/telc/c1/schreiben/1/set-1'); await page.waitForTimeout(1000);
  const task = await page.textContent('.wt-task');
  ok(task.includes('In einer Seminararbeit sollen Sie das Thema „Wahlrecht ab 16“') && (await page.textContent('.wt-task strong')).includes('Einleitung, Hauptteil und Schluss') && await page.locator('.wt-quotes blockquote').count() === 2 && await page.locator('.wt-points li').count() === 0, 'telc C1: Seminararbeit durumu, resmî görev cümlesi, iki alıntı, madde yok');
  const choice = await page.textContent('[data-wt-choice]');
  ok(choice.includes('iki temadan') && choice.includes('birini seçersin') && choice.includes('Alıntılar sadece fikir verir') && (await page.textContent('.wt-instructions')).includes('mindestens 350 Wörter'), 'telc C1: "iki temadan birini seçersin" notu ve resmî "mindestens 350 Wörter"');
  ok((await page.textContent('.task-meta')).includes('70') && (await page.textContent('.task-meta')).includes('En az 350 kelime') && await page.locator('[data-wt-shared]').count() === 0, 'telc C1: 70 dk, "en az 350 kelime"');
  const checks = await page.textContent('.wt-checklist');
  ok(['Aufgabengerechtheit: ', 'Karşı görüşü de ciddiye al ve çürüt', 'Kommunikative Gestaltung: ', 'Kohärenz: ', 'Korrektheit: ', 'Repertoire: ', '„Thema verfehlt“'].every((x) => checks.includes(x)), 'telc C1: dört telc ölçütü, karşı görüş ve Thema verfehlt maddeleri');
  ok((await page.textContent('.wt-redemittel')).includes('Gegenargumente ernst nehmen') && (await page.textContent('.wt-redemittel')).includes('Kohärenz'), 'telc C1: Redemittel\'de karşı görüş ve Kohärenz grupları');
  for (const [n, cls, text] of [[349, 'is-very-short', 'resmî alt sınır'], [350, 'is-ok', ''], [450, 'is-ok', ''], [451, 'is-long', '']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls) && (await page.textContent('[data-wt-state]')).includes(text), `telc C1: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', words(120)); await page.focus('#wtText'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.locator('[data-wt-submit]').count() === 1 && (await page.inputValue('#wtText')).endsWith('\n'), 'telc C1: Enter metne satır ekliyor, göndermiyor');
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Ob Jugendliche bereits mit 16 Jahren') && (await page.textContent('.wt-notes')).includes('tek tarafı küçümsemeden') && await page.locator('a.task-next[href="#exams/telc/c1/schreiben/1/set-2"]').count() === 1, 'telc C1: 120 kelimeyle gönderilebiliyor; örnek cevap, notlar ve sonraki set');
  await ctx.close();
  const sets = [1, 2, 3, 4, 5].map((i) => JSON.parse(fs.readFileSync(`data/exams/telc/c1/schreiben/teil-1/set-${i}.json`, 'utf8')));
  const stance = (x) => sets.filter((s) => s.model.stance === x).length;
  ok(stance('dafür') >= 2 && stance('dagegen') >= 2 && stance('bedingt') >= 1, 'telc C1: örnek cevapların sonucu değişiyor (2 lehte, 2 aleyhte, 1 koşullu)');
  for (const [lang, two, min] of [['de', 'eines von zwei Themen', 'Mindestens 350 Wörter'], ['en', 'one of two topics', 'At least 350 words']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/telc/c1/schreiben'); await p2.waitForTimeout(1000);
    const view = await p2.textContent('#examView');
    await p2.goto(B + '#exams/telc/c1/schreiben/1/set-5'); await p2.waitForTimeout(1000);
    ok(view.includes(lang === 'de' ? 'Seminararbeit' : 'Seminar paper') && (await p2.textContent('[data-wt-choice]')).includes(two) && (await p2.textContent('.task-meta')).includes(min), `${lang}: telc C1 metinleri çevrili`);
    await c2.close();
  }
}

// 6l. TestDaF dijital: Aufgabe 1 seminer tartışmasına katkı (30 dk, en az 200 kelime, grafik yok); Aufgabe 2 okuma metni +
// grafik/tablo özeti (30 dk, ca. 100–150, kopyalama yasağı). Grafik SVG, değerler sayıyla, "Tabloyu göster", fiktive Daten.
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/testdaf/digital/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Open-Book-Klausuren', 'Hochschulrankings', 'Studium generale als Pflicht', 'Organspende in Europa', 'Studienabbruch', 'Theater und ihr Publikum', 'Seminer tartışmasına katkı', 'Metin ve grafikten özet', 'Aufgabe 2'].every((x) => list.includes(x)), 'TestDaF dijital: 10 set, iki Aufgabe adı listede');
  await page.goto(B + '#exams/testdaf/digital/schreiben/1/set-1'); await page.waitForTimeout(1000);
  const task = await page.textContent('.wt-task');
  ok(task.includes('Sie nehmen an dem Seminar „Hochschuldidaktik“ teil. Auf der Lernplattform') && (await page.textContent('.wt-task strong')).startsWith('Erläutern und begründen Sie, welche positiven und negativen Aspekte') && task.includes('Gehen Sie dabei auch auf die Folgen für die Prüfungsvorbereitung der Studierenden ein.') && await page.locator('.wt-chart, .wt-reading, .wt-points li').count() === 0, 'TestDaF A1: seminer durumu, resmî görev kalıbı + ek koşul, grafik ve madde yok');
  ok((await page.textContent('.wt-instructions')) === 'Schreiben Sie mindestens 200 Wörter.' && (await page.textContent('.task-meta')).includes('30') && (await page.textContent('.task-meta')).includes('En az 200 kelime'), 'TestDaF A1: 30 dk, "mindestens 200 Wörter"');
  const checks1 = await page.textContent('.wt-checklist');
  ok(['Olumlu ve olumsuz yönler: ', 'Gerekçe ve örnek: ', 'Ek koşul: ', '„die Folgen für die Prüfungsvorbereitung der Studierenden“', 'Giriş ve sonuç: ', 'Üslup: '].every((x) => checks1.includes(x)), 'TestDaF A1: kontrol listesinde olumlu/olumsuz, gerekçe, ek koşul, giriş-sonuç, üslup');
  for (const [n, cls] of [[199, 'is-very-short'], [200, 'is-ok'], [280, 'is-ok'], [281, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `TestDaF A1: ${n} kelime → ${cls}`);
  }
  await page.fill('#wtText', words(90)); await page.focus('#wtText'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.locator('[data-wt-submit]').count() === 1 && (await page.inputValue('#wtText')).endsWith('\n'), 'TestDaF A1: Enter metne satır ekliyor, göndermiyor');
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Ob Klausuren grundsätzlich als Open-Book-Klausuren') && await page.locator('a.task-next[href="#exams/testdaf/digital/schreiben/1/set-2"]').count() === 1, 'TestDaF A1: kısa metinle de gönderiliyor; örnek cevap ve sonraki set');

  // Aufgabe 2, çizgi grafik (iki seri): kesikli ikinci çizgi, kare işaret, açıklama, uç değerler, tablo.
  await page.goto(B + '#exams/testdaf/digital/schreiben/2/set-1'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-task strong')).startsWith('Fassen Sie die Informationen aus dem Text und der Grafik zu folgender Frage zusammen:') && (await page.textContent('.wt-instructions')) === 'Benutzen Sie eigene Formulierungen. Das Abschreiben von Textpassagen ist nicht erlaubt. Schreiben Sie ca. 100–150 Wörter.', 'TestDaF A2: görev sorusu ve resmî kopyalama yasağı cümleleri');
  ok((await page.textContent('.wt-reading')).includes('Wer entscheidet über die Organspende?') && await page.locator('.wt-reading p').count() === 4, 'TestDaF A2: okuma metni (başlık + 3 paragraf)');
  const svg = page.locator('.wt-chart svg');
  ok(await svg.getAttribute('role') === 'img' && (await svg.getAttribute('aria-label')) === 'Organspender pro Million Einwohner' && await page.locator('.wt-chart polyline').count() === 2 && await page.locator('.wt-chart circle').count() === 7 && await page.locator('.wt-chart rect').count() === 7, 'TestDaF A2: çizgi grafik, iki seri, daire ve kare işaretler, role=img + aria-label');
  const plot = await page.textContent('.wt-chart-plot');
  ok(['19,5', '25,8', '12,1', '12,6', '2012', '2024'].every((x) => plot.includes(x)) && (await page.textContent('.wt-legend')).includes('Länder mit Zustimmungslösung') && (await page.textContent('.wt-chart figcaption')) === 'Quelle: fiktive Daten', 'TestDaF A2: uç değerler ondalık virgülle, açıklama, "Quelle: fiktive Daten"');
  const dash = await page.locator('.wt-c-l2').evaluate((el) => getComputedStyle(el).strokeDasharray);
  ok(dash && dash !== 'none', `TestDaF A2: ikinci seri kesikli çizgi (${dash})`);
  ok(!(await page.locator('.wt-chart-data').getAttribute('open')) && (await page.textContent('.wt-chart-data summary')) === 'Tabloyu göster', 'TestDaF A2: tablo kapalı, "Tabloyu göster"');
  await page.click('.wt-chart-data summary');
  const rows = await page.locator('.wt-chart-data tbody tr').allTextContents();
  ok(rows.length === 7 && rows[0].includes('2012') && rows[0].includes('19,5') && rows[0].includes('12,1') && await page.locator('.wt-chart-data th[scope="col"]').count() === 3, 'TestDaF A2: tablo 7 satır, 3 sütun başlığı, değerler');
  const checks2 = await page.textContent('.wt-checklist');
  ok(['Soru: ', 'Grafik: ', 'fiktive Daten', 'Metin: ', 'Giriş ve bağlantı: ', 'Kendi sözlerinle: Metinden cümle kopyalamadım'].every((x) => checks2.includes(x)), 'TestDaF A2: kontrol listesinde soru, grafik, metin, bağlantı ve "metinden cümle kopyalama" maddeleri');
  for (const [n, cls] of [[99, 'is-short'], [100, 'is-ok'], [150, 'is-ok'], [151, 'is-long']]) {
    await page.fill('#wtText', words(n));
    ok((await page.getAttribute('[data-wt-state]', 'class')).includes(cls), `TestDaF A2: ${n} kelime → ${cls}`);
  }
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('Die Grafik zeigt, dass Länder mit Widerspruchslösung') && await page.locator('.wt-chart svg').count() === 1, 'TestDaF A2: gönderince örnek cevap; görev ve grafik yerinde');

  // Çubuk grafik (tek seri: açıklama yok; iki seri: açıklama) ve tablo görevi.
  await page.goto(B + '#exams/testdaf/digital/schreiben/2/set-2'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-chart rect.wt-c-s1').count() === 6 && await page.locator('.wt-legend').count() === 0 && (await page.textContent('.wt-chart-plot')).includes('84'), 'TestDaF A2 set-2: tek serili çubuk grafik, 6 çubuk, değerler yazılı');
  await page.goto(B + '#exams/testdaf/digital/schreiben/2/set-3'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-chart rect.wt-c-s2').count() === 5 && (await page.textContent('.wt-legend')).includes('2024'), 'TestDaF A2 set-3: iki serili çubuk grafik ve açıklama');
  const colors = await page.evaluate(() => ['.wt-c-s1', '.wt-c-s2'].map((s) => getComputedStyle(document.querySelector('.wt-chart ' + s)).fill));
  ok(colors[0] !== colors[1] && !colors.includes('rgb(0, 0, 0)'), `TestDaF A2: iki seri farklı token rengiyle (${colors.join(' / ')})`);
  await page.goto(B + '#exams/testdaf/digital/schreiben/2/set-4'); await page.waitForTimeout(1000);
  ok((await page.textContent('.wt-task strong')).includes('aus dem Text und der Tabelle') && await page.locator('.wt-chart table th[scope="col"]').count() === 3 && await page.locator('.wt-chart svg, .wt-chart-data').count() === 0, 'TestDaF A2 set-4: tablo görevi ("der Tabelle"), SVG ve ek tablo yok');
  const titleColor = await page.evaluate(() => { const el = document.querySelector('.wt-reading .wt-ad-title'); return [getComputedStyle(el).color, getComputedStyle(el.closest('.wt-post')).backgroundColor]; });
  ok(titleColor[0] !== titleColor[1], `TestDaF A2: okuma metni başlığı kâğıt rengi üstünde görünüyor (${titleColor.join(' / ')})`);
  await ctx.close();
  for (const [lang, name, table] of [['de', 'Beitrag zur Seminardiskussion', 'Als Tabelle anzeigen'], ['en', 'Seminar discussion post', 'Show as table']]) {
    const { ctx: c2, page: p2 } = await newPage({ lang });
    await p2.goto(B + '#exams/testdaf/digital/schreiben'); await p2.waitForTimeout(1000);
    const view = await p2.textContent('#examView');
    await p2.goto(B + '#exams/testdaf/digital/schreiben/2/set-5'); await p2.waitForTimeout(1000);
    ok(view.includes(name) && (await p2.textContent('.wt-chart-data summary')) === table, `${lang}: TestDaF Aufgabe adı ve "${table}" çevrili`);
    await c2.close();
  }
}

// 6m. Kâğıt TestDaF: tek görev, 60 dk (+5); iki grafik (ya da grafik + tablo); iki görüşlü (Modelltest 02) ve tek görüşlü
// (Modellsatz 03) biçim, resmî yönerge ve zaman cümleleri; sayaç sadece öneri (250–350).
{
  const { ctx, page } = await newPage();
  await page.goto(B + '#exams/testdaf/papier/schreiben'); await page.waitForTimeout(1000);
  const list = await page.textContent('#examView');
  ok(['Feste Lesezeiten an Schulen?', 'Frauen in MINT-Studiengängen', 'Rente mit 70?', 'Billige Mode teurer machen?', 'Landarztquote im Medizinstudium?', 'İki grafiği açıklama'].every((x) => list.includes(x)), 'kâğıt TestDaF: 5 set ve Aufgabe adı listede');
  await page.goto(B + '#exams/testdaf/papier/schreiben/1/set-1'); await page.waitForTimeout(1000);
  const task = await page.textContent('.wt-task');
  ok(task.includes('Schreiben Sie einen Text zum folgenden Thema.') && task.includes('„Feste Lesezeiten an Schulen?“') && (await page.textContent('.wt-task strong')) === 'Beschreiben Sie,' && await page.locator('.wt-points li').count() === 2 && await page.locator('.wt-quotes blockquote').count() === 2, 'kâğıt iki görüş: resmî giriş, "Beschreiben Sie," + iki madde, iki görüş');
  const instr = await page.textContent('.wt-instructions');
  ok(instr.startsWith('Geben Sie beide Aussagen mit eigenen Worten wieder.\nNehmen Sie Stellung zu beiden Aussagen') && instr.endsWith('Gehen Sie auch auf die Situation in Ihrem Heimatland ein.') && await page.locator('.wt-instructions').evaluate((el) => getComputedStyle(el).whiteSpace) === 'pre-line', 'kâğıt iki görüş: üç resmî yönerge cümlesi ayrı satırlarda');
  const timing = await page.locator('.wt-timing li').allTextContents();
  ok(timing.length === 4 && timing[0] === 'Zeit: 60 Minuten' && timing[1] === 'Zusätzlich 5 Minuten für die Anleitung' && timing[2].includes('maximal 20 Minuten') && timing[3].includes('nicht mehr als 40 Minuten'), 'kâğıt: dört resmî zaman notu');
  ok(await page.locator('.wt-chart').count() === 2 && await page.locator('.wt-chart svg').count() === 2 && await page.locator('.wt-chart-data').count() === 2 && (await page.textContent('.task-meta')).includes('60') && (await page.textContent('.task-meta')).includes('resmî sınır yok'), 'kâğıt: iki grafik (çizgi + çubuk), iki tablo düğmesi, 60 dk, önerilen uzunluk');
  const checks = await page.textContent('.wt-checklist');
  ok(['Grafikler: ', 'fiktive Daten', 'Görüşler: ', 'Kendi görüşüm: ', 'puanlanmaz', 'Heimatland: ', 'Gesamteindruck: ', 'Sprachliche Realisierung: '].every((x) => checks.includes(x)), 'kâğıt: kontrol listesinde resmî üç ölçüt, görüşler, kendi görüş (puanlanmaz), Heimatland');
  for (const [n, cls] of [[100, 'is-short'], [250, 'is-ok'], [350, 'is-ok'], [351, 'is-long']]) {
    await page.fill('#wtText', words(n));
    const c = await page.getAttribute('[data-wt-state]', 'class');
    ok(c.includes(cls) && !c.includes('is-very-short'), `kâğıt: ${n} kelime → ${cls} (kırmızı uyarı yok)`);
  }
  await page.click('[data-wt-submit]'); await page.waitForTimeout(400);
  ok((await page.textContent('.wt-cols')).includes('In meinem Heimatland, der Türkei') && await page.locator('a.task-next[href="#exams/testdaf/papier/schreiben/1/set-2"]').count() === 1, 'kâğıt: örnek cevap (Türkiye karşılaştırması) ve sonraki set');
  await page.goto(B + '#exams/testdaf/papier/schreiben/1/set-2'); await page.waitForTimeout(1000);
  ok(await page.locator('.wt-chart svg').count() === 1 && await page.locator('.wt-chart table').count() === 2, 'kâğıt set-2: çubuk grafik + tablo');
  await page.goto(B + '#exams/testdaf/papier/schreiben/1/set-3'); await page.waitForTimeout(1000);
  const t3 = await page.textContent('.wt-task');
  ok((await page.textContent('.wt-task strong')) === 'Beschreiben und vergleichen Sie,' && t3.includes('Hierzu wird folgende Meinung vertreten:') && await page.locator('.wt-quotes blockquote').count() === 1 && (await page.textContent('.wt-instructions')).includes('Wägen Sie dabei die Vorteile und die Nachteile einer Rente mit 70 ab.'), 'kâğıt tek görüş: "Beschreiben und vergleichen Sie", "Hierzu wird folgende Meinung vertreten:", tek görüş, Vor- und Nachteile');
  ok((await page.textContent('.wt-chart-plot')).includes('21,8'), 'kâğıt set-3: ondalık değerler virgülle');
  await ctx.close();
  const sets = [1, 2, 3, 4, 5].map((i) => JSON.parse(fs.readFileSync(`data/exams/testdaf/papier/schreiben/teil-1/set-${i}.json`, 'utf8')));
  const stance = (x) => sets.filter((s) => s.model.stance === x).length;
  ok(stance('dafür') >= 2 && stance('dagegen') >= 2 && stance('bedingt') >= 1 && sets.filter((s) => s.quotes.length === 2).length === 3, 'kâğıt: 3 iki görüşlü + 2 tek görüşlü, sonuçlar 2/2/1');
}

// 7. 390 / 1440, açık / koyu.
for (const width of [390, 1440]) {
  for (const theme of ['light', 'dark']) {
    for (const teil of ['b1/schreiben/2/set-1', 'b1/schreiben/3/set-1', 'a1/schreiben/1/set-3', 'a1/schreiben/2/set-1', 'telc-b1', 'dtz', 'a2/schreiben/1/set-4', 'a2/schreiben/2/set-5', '#exams/telc/a1/schreiben/1/set-4', '#exams/telc/a1/schreiben/2/set-4', '#exams/telc/a2/schreiben/1/set-2', '#exams/telc/a2/schreiben/2/set-3', 'b2/schreiben/1/set-5', 'b2/schreiben/2/set-4', '#exams/telc/b2/schreiben/1/set-1', '#exams/telc/b2/schreiben/1/set-4', 'c1/schreiben/1/set-3', 'c1/schreiben/2/set-5', '#exams/telc/c1/schreiben/1/set-1', '#exams/telc/c1/schreiben/1/set-5', '#exams/testdaf/digital/schreiben/1/set-4', '#exams/testdaf/digital/schreiben/2/set-1', '#exams/testdaf/digital/schreiben/2/set-3', '#exams/testdaf/digital/schreiben/2/set-4', '#exams/testdaf/papier/schreiben/1/set-2', '#exams/testdaf/papier/schreiben/1/set-5']) {
      const { ctx, page } = await newPage({ width, theme });
      await page.goto(B + (teil.startsWith('#') ? teil : teil === 'telc-b1' ? '#exams/telc/b1/schreiben/1/set-2' : teil === 'dtz' ? '#exams/dtz/schreiben/1/set-6' : `#exams/goethe/${teil}`)); await page.waitForTimeout(1200);
      const name = teil.replace(/^#exams\/(\w+)\//, '$1-').replace(/\/schreiben\/(\d)\/set-\d/, '-teil$1');
      if (teil.includes('telc/a2/schreiben/1')) { await page.fill('#ft-3', '4471208'); await page.click('[data-ft-check]'); await page.waitForTimeout(400); }
      if (teil.includes('telc/a1/schreiben/1')) { await page.fill('#ft-1', 'Fahrer'); await page.check('input[name="ft-3"][value="nein"]'); await page.click('[data-ft-check]'); await page.waitForTimeout(400); }
      if (teil.startsWith('a1/schreiben/1')) { await page.fill('#ft-1', 'drei'); await page.fill('#ft-2', 'Goethestrase 7'); await page.check('input[name="ft-4"][value="vormittags"]'); await page.click('[data-ft-check]'); await page.waitForTimeout(400); }
      ok(await overflow(page) <= 0, `${width} ${theme} ${name}: taşma yok`);
      await page.screenshot({ path: path.join(shotDir, `${name}-${width}-${theme}.png`), fullPage: true });
      await ctx.close();
    }
    const { ctx, page } = await newPage({ width, theme });
    await page.goto(B + '#exams/goethe/b1/schreiben/1/set-4'); await page.waitForTimeout(1200);
    await page.fill('#wtText', set1.model.text);
    await page.check('#wt-c-1');
    ok(await overflow(page) <= 0, `${width} ${theme}: yazarken taşma yok`);
    await page.screenshot({ path: path.join(shotDir, `yaz-${width}-${theme}.png`), fullPage: true });
    await page.click('[data-wt-submit]'); await page.waitForTimeout(500);
    ok(await overflow(page) <= 0, `${width} ${theme}: sonuçta taşma yok`);
    await page.screenshot({ path: path.join(shotDir, `sonuc-${width}-${theme}.png`), fullPage: true });
    await ctx.close();
  }
}

await browser.close();
console.log('screenshots in', shotDir);
console.log('errors', errors);
if (errors.length) fails.push('page errors');
console.log(fails.length ? `\n${fails.length} FAILED` : '\nALL PASSED');
process.exit(fails.length ? 1 : 0);
