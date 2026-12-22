// Sitedeki soru, konu, paket ve set sayılarının tek kaynağı: hepsi veri dosyalarından hesaplanır, hiçbiri elle yazılmaz.
// Kullananlar: scripts/build-pages.mjs (bilgi sayfası, data/catalog.json) ve scripts/check-counts.mjs (CI).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const sum = list => list.reduce((a, b) => a + b, 0);

// Yuvarlama kuralı (bütün dillerde aynı): 1.000 ve üstü aşağı doğru yüze, altı aşağı doğru ona. Biçim: TR/DE 9.700, EN 9,700.
export const roundDown = n => { const step = n >= 1000 ? 100 : 10; return n < 10 ? n : Math.floor(n / step) * step; };
export const formatNumber = (n, lang) => n.toLocaleString({ tr: 'tr-TR', de: 'de-DE', en: 'en-GB' }[lang]);
export const roundedNumber = (n, lang) => formatNumber(roundDown(n), lang);

export function loadExams() {
  const w = {};
  vm.runInNewContext(read('js/examsData.js'), { window: w });
  return w.BA_EXAMS;
}
export const readyTopics = level => level.topics.filter(topic => topic.status === 'ready' && topic.path);
// Paket ve soru sayısı: bir gramer konusu.
export function topicCounts(topic) {
  const exercises = json(topic.path).exercises || [];
  return { packages: exercises.length, questions: sum(exercises.map(ex => (ex.questions || []).length)) };
}
// Seviye sonu testi: bir denemedeki soru sayısı ve geçme sınırı.
export function levelExamInfo(level) {
  const exam = json(level.levelExam);
  return { questions: sum(exam.distribution.map(d => d.count)), passPercent: exam.passPercent };
}
// Bir sınav setindeki soru sayısı: okuma soruları (çözülmüş örnekler hariç) ve formdaki boşluklar; yazma görevi soru sayılmaz.
export function examSetQuestions(set) {
  if (set.kind === 'writing') return 0;
  if (set.kind === 'form') return set.form.rows.filter(row => row.number).length;
  return sum((set.groups || []).map(g => (g.questions || []).filter(q => !q.example).length));
}
// Sitede yayında olan setler (js/examsData.js; "Yakında" olanlar ve ortak sınav yönlendirmeleri hariç).
export function openExamSets(data = loadExams()) {
  const sets = [];
  for (const exam of data.exams) {
    if (exam.comingSoon) continue;
    for (const level of exam.levels) {
      if (level.comingSoon || level.redirect) continue;
      for (const section of level.sections || []) section.teile.forEach((teil, i) => {
        for (const x of teil.exercises || []) if (x?.set) sets.push({ teil, file: `data/exams/${exam.id}/${level.id}/${section.id}/teil-${i + 1}/${x.set}.json` });
      });
    }
  }
  return sets;
}

export function siteCounts() {
  const catalog = json('data/catalog.json');
  const topics = catalog.levels.flatMap(readyTopics).map(topicCounts);
  const sets = openExamSets();
  return {
    topics: topics.length,
    packages: sum(topics.map(t => t.packages)),
    questions: sum(topics.map(t => t.questions)),
    levelExams: catalog.levels.filter(l => l.levelExam).length,
    sets: sets.length,
    examQuestions: sum(sets.map(s => examSetQuestions(json(s.file))))
  };
}

// data/catalog.json: konu açıklamasındaki "12 Übung ve 144 soru" sayıları ve seviye sonu testi bilgisi veriden yazılır.
// Açıklamada bir sayının ardından paket ya da soru kelimesi gelirse sayı o konunun gerçek sayısı olur.
const PACKAGE_WORDS = 'Übung(?:en)?|alıştırma|exercises?|paket|Pakete?|packages?';
const QUESTION_WORDS = 'soru|Aufgaben|Fragen|questions?';
export function syncDescription(text, counts) {
  return text
    .replace(new RegExp(`(?<![\\p{L}\\d])\\d+(?= (?:${PACKAGE_WORDS})(?!\\p{L}))`, 'gu'), counts.packages)
    .replace(new RegExp(`(?<![\\p{L}\\d])\\d+(?= (?:${QUESTION_WORDS})(?!\\p{L}))`, 'gu'), counts.questions);
}
export function syncCatalog(source = read('data/catalog.json')) {
  const catalog = JSON.parse(source);
  for (const level of catalog.levels) {
    if (level.levelExam) {
      const entries = Object.entries(level).filter(([k]) => k !== 'levelExamInfo');
      for (const k of Object.keys(level)) delete level[k];
      for (const [k, v] of entries) { level[k] = v; if (k === 'levelExam') level.levelExamInfo = levelExamInfo({ levelExam: v }); }
    }
    for (const topic of readyTopics(level)) {
      const counts = topicCounts(topic);
      for (const lang of Object.keys(topic.description || {})) topic.description[lang] = syncDescription(topic.description[lang], counts);
    }
  }
  return JSON.stringify(catalog, null, 2) + '\n';
}
