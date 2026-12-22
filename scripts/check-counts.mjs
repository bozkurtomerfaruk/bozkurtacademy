// Soru, konu, paket ve set sayıları verilerden mi geliyor?
//   node scripts/check-counts.mjs
// 1. Bilgi sayfasındaki (TR/DE/EN) sayılar veriden hesaplananla aynı mı?
// 2. data/catalog.json, sınav görevi başlıkları ve seviye testi verisi tutarlı mı?
// 3. Sayfalarda, arayüz metinlerinde, blogda ve SEO açıklamalarında elle yazılmış içerik sayısı kaldı mı?
import fs from 'node:fs';
import path from 'node:path';
import { root, siteCounts, roundedNumber, formatNumber, openExamSets, examSetQuestions, syncCatalog } from './site-counts.mjs';

const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const errors = [];

// 1. Bilgi sayfası: kutu başlığı → beklenen değer.
const c = siteCounts();
const LABELS = {
  'almanca-alistirmalari/index.html': ['tr', 'Gramer konusu', 'Alıştırma paketi', 'Soru', 'Sınav seti ve yazma görevi', 'Sınav sorusu', 'Seviye sonu sınavı'],
  'de/deutsch-uebungen/index.html': ['de', 'Grammatikthemen', 'Übungspakete', 'Aufgaben', 'Prüfungssets und Schreibaufgaben', 'Prüfungsfragen', 'Abschlusstests'],
  'en/german-exercises/index.html': ['en', 'Grammar topics', 'Exercise packages', 'Questions', 'Exam sets and writing tasks', 'Exam questions', 'End-of-level tests']
};
for (const [file, [lang, ...labels]] of Object.entries(LABELS)) {
  const html = read(file);
  const plus = n => `${roundedNumber(n, lang)}+`;
  const expected = [formatNumber(c.topics, lang), plus(c.packages), plus(c.questions), plus(c.sets), plus(c.examQuestions), formatNumber(c.levelExams, lang)];
  labels.forEach((label, i) => {
    const shown = html.split(`<dt>${label}</dt><dd>`)[1]?.split('</dd>')[0];
    if (shown !== expected[i]) errors.push(`${file}: "${label}" ${shown ?? '(yok)'} yazıyor, verilere göre ${expected[i]} olmalı`);
  });
  const inText = /<!-- ba:gate-questions -->(.*?)<!-- \/ba:gate-questions -->/.exec(html)?.[1];
  const wanted = `${roundedNumber(c.questions, lang)}${lang === 'de' ? '' : '+'}`;
  if (inText !== wanted) errors.push(`${file}: metindeki soru sayısı ${inText ?? '(yok)'}, verilere göre ${wanted} olmalı`);
}

// 2. Konu kartları ve seviye sonu testi bilgisi (data/catalog.json).
if (syncCatalog() !== read('data/catalog.json')) errors.push('data/catalog.json: konu kartlarındaki sayılar ya da levelExamInfo verilerle uyuşmuyor');
// Sınav görevi başlıkları ("… · 4 soru", "Form doldurma · 5 bilgi", "… · 3 madde"): her setteki sayıyla aynı olmalı.
const TITLE = { tr: /· (\d+) (?:soru|madde|bilgi)(?!\p{L})/u, de: /· (\d+) (?:Fragen|Punkte|Angaben)(?!\p{L})/u, en: /· (\d+) (?:questions|points|details)(?!\p{L})/u };
for (const { teil, file } of openExamSets()) {
  const set = JSON.parse(read(file));
  const actual = set.kind === 'writing' ? set.points?.length : examSetQuestions(set);
  for (const [lang, re] of Object.entries(TITLE)) {
    const shown = re.exec(teil.title?.[lang] || '')?.[1];
    if (shown && Number(shown) !== actual) errors.push(`js/examsData.js: "${teil.title[lang]}" yazıyor, ${file} içinde ${actual} var`);
  }
}
// Seviye testi: giriş metni tek bir "her bölümde {n} soru" sayısı gösterir; bölümler eşit olmalı.
const blocks = JSON.parse(read('data/seviye-testi/sorular.json')).blocks.map(b => b.questions.length + b.reading.questions.length);
if (new Set(blocks).size !== 1) errors.push(`data/seviye-testi/sorular.json: bölümlerdeki soru sayısı farklı (${blocks.join(', ')}); js/placement.js "her bölümde {n} soru" diyor`);

// 3. Elle yazılmış sayılar. Üretilen gramer ve blog sayfaları yerine kaynakları taranır.
const NOUN = 'soru(?!n)|alıştırma|paket|konu(?!ş)|set(?!z)|görev|Übung(?:en)?(?!\\p{L})|\\p{L}*(?:[Ff]ragen|[Aa]ufgaben|[Tt]hemen|[Pp]akete?|übungen|[Ss]ets)(?!\\p{L})|(?:questions?|exercises?|topics?|packages?|tasks?)(?!\\p{L})';
const BIG = 'yüzlerce|binlerce|hunderte|tausende|hundreds of|thousands of';
// Sayı ile isim arasında en çok iki kelime olabilir ("950+ interaktif alıştırma", "9.500’den fazla soru").
const re = new RegExp(`(?<![\\p{L}\\d.,:/#–-])(?:\\d+(?:[.,]\\d{3})*\\+?|${BIG})(?:['’]?(?:den|dan|ten|tan))?[ -](?:(?:fazla|\\p{L}+(?:e|er|en|if|li|lı|ve|al|ar)) ){0,2}(?:${NOUN})`, 'giu');
const total = /(?<![\p{L}\d.,])(?:\d{1,3}(?:[.,]\d{3})+|\d{2,})\+(?!\d)/gu; // "9.500+"
// İçerik sayısı olmayan ifadeler: dosya ve tam metin. Yeni bir satır eklemeden önce sayının neden veriden gelemeyeceğini yaz.
const ALLOWED = [
  { file: '_blog/posts.json', text: '3 kendine soru' }, // çizimin alternatif metni: 3. adım
  { file: '_blog/posts.json', text: '1 Konu' }, // çizimin alternatif metni: 1. adım
  { file: 'js/quiz.js', text: '65+' } // karakter kodu (A, B, C şıkları)
];

const files = [];
const skip = new Set(['node_modules', '.git', 'docs', 'tests', '.claude', 'Material', '.tts-modeller', 'tools', 'vendor', 'almanca-gramer', 'blog', 'worker', 'scripts', 'data', 'audio', 'apps-script']);
(function walk(dir) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(html|js)$/.test(entry.name) || file === path.join('_blog', 'posts.json')) files.push(file);
  }
})('');
files.push('scripts/site-pages.mjs', 'scripts/grammar-pages.mjs', 'scripts/blog-pages.mjs', 'data/grammar-seo.json');

for (const file of files) {
  let text = read(file);
  // build-pages'in ürettiği bölümler yukarıda denetlendi; yorumlar ekranda görünmez. Satır numarası korunur.
  const blank = s => s.replace(/[^\n]/g, ' ');
  if (file.endsWith('.html')) text = text.replace(/<!-- ba:(gate-[a-z]+) -->[\s\S]*?<!-- \/ba:\1 -->/g, blank).replace(/<!--[\s\S]*?-->/g, blank).replace(/<[/]?(?:strong|b|em|span)\b[^>]*>/g, '');
  else if (/\.m?js$/.test(file)) text = text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|\s)\/\/.*$/gm, '$1');
  text.split('\n').forEach((line, i) => {
    for (const pattern of [re, total]) for (const m of line.matchAll(pattern)) {
      if (file === path.join('js', 'examsData.js') && /· $/.test(line.slice(0, m.index))) continue; // başlıklar 2. adımda denetlendi
      if (ALLOWED.some(a => a.file === file && a.text === m[0])) continue;
      errors.push(`${file}:${i + 1}: elle yazılmış sayı "${m[0]}"; sayı veriden gelmeli (scripts/site-counts.mjs)`);
    }
  });
}

if (errors.length) {
  console.error('FAIL:\n  ' + errors.join('\n  ') + '\nVeri değiştiyse: node scripts/build-pages.mjs');
  process.exit(1);
}
console.log(`PASS: ${c.topics} konu, ${c.packages} paket, ${c.questions} soru, ${c.sets} sınav seti, ${c.examQuestions} sınav sorusu; ${files.length} dosyada elle yazılmış sayı yok.`);
