// Checks every exam set listed in js/examsData.js (exercises: [{ set: 'set-1', … }]).
// Format: docs/sinav-setleri.md. Run: node scripts/check-exams.mjs [path filter, e.g. teil-3/set-4]
import fs from 'node:fs';
import vm from 'node:vm';

const context = { window: {} };
vm.runInNewContext(fs.readFileSync('js/examsData.js', 'utf8'), context);
const data = context.window.BA_EXAMS;
const only = process.argv[2] || '';

const TYPES = {
  'richtig-falsch': () => ['richtig', 'falsch'],
  'ja-nein': () => ['ja', 'nein'],
  // TestDaF: Ja / Nein / Text sagt dazu nichts
  'ja-nein-nichts': () => ['ja', 'nein', 'nichts'],
  // telc C1 Hochschule: Richtig / Falsch / Nicht im Text
  'richtig-falsch-nichts': () => ['richtig', 'falsch', 'nichts'],
  abc: question => Object.keys(question.options || {}),
  // TestDaF digital Aufgabe 7: the wrong sentences of a summary (answer is a list); Aufgabe 2: position of a paragraph.
  fehlerauswahl: question => Object.keys(question.options || {}),
  reihenfolge: question => (Array.isArray(question.options) ? question.options : []).map(String),
  // ÖSD B2 Aufgabe 3 and 4: a typed word or word part; "answer" is shown as the solution, "accept" lists further right answers.
  luecke: question => [question.answer, ...(Array.isArray(question.accept) ? question.accept : [])],
  // pictures (ÖSD A1 Aufgabe 3): the pictures are the options.
  zuordnung: (question, group) => group.pictures ? group.pictures.map(picture => picture.label)
    : [...group.texts.filter(text => text.label).map(text => text.label), ...(group.none === false ? [] : [group.none || '0'])]
};
const errors = [];
const words = value => String(value).replace(/\{\{\d+\}\}/g, ' ').replace(/\{\{[0a-z]=|\}\}/g, ' ').split(/\s+/).filter(Boolean).length;
// Same comparison as js/exam-task.js (ÖSD spelling rule): case and ß/ss do not count, umlauts do; a final hyphen is optional.
const fillKey = value => String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('de').replace(/ß/g, 'ss').replace(/[.,;:!?]+$/, '').replace(/-$/, '');
// Searchable pieces of a text: plain paragraphs and the cells of { rows } tables, keyed by position.
const pieces = text => (text.paragraphs || []).flatMap((p, i) => typeof p === 'string' ? [{ key: `${i}`, value: p }]
  : Array.isArray(p?.rows) ? p.rows.flatMap((row, r) => row.map((cell, c) => ({ key: `${i}:${r}:${c}`, value: cell }))) : []);
let sets = 0, questions = 0, writings = 0;
// Capitalised words that start a sentence but are not nouns (articles, pronouns, conjunctions, adverbs, prepositions).
const SENTENCE_START = new Set(('Der Die Das Den Dem Des Ein Eine Einen Einem Einer Ich Du Er Sie Es Wir Ihr Man Viele Manche Andere Alle Einige ' +
  'Wer Was Wie Wo Wann Warum Als Wenn Weil Ob Dass Aber Und Oder Doch Denn Auch Damit Dafür Dazu Davon Dabei Deshalb Daher Außerdem ' +
  'Zudem Trotzdem Allerdings Jedoch Nun Jetzt Heute Bisher Seit Ab In Im Am An Auf Für Mit Bei Nach Vor Von Laut Zu Um Unter Über ' +
  'Bis Durch Gegen Ohne Während Diese Dieser Dieses Jede Jeder Jedes Sein Seine Ihre Unser Unsere Besonders Immer Schon Noch Dort Hier So').split(' '));
// telc C1 model answers reach different conclusions (teacher's decision): at least two for, two against, one conditional.
const telcC1Stances = [];
// ÖSD C1 Aufgabe 2 model answers reach different conclusions (teacher's decision): no conclusion used more than twice.
const oesdC1Conclusions = [];
// TestDaF digital Aufgabe 1 model answers too (teacher's decision): at least two for, two against, one conditional.
const testdafStances = [];
// Paper TestDaF (teacher's decision): 3 tasks with two statements, 2 with one opinion; conclusions 2 for, 2 against, 1 conditional.
const testdafPaperStances = [], testdafPaperFormats = [];

// Same word count as the counter in js/writing-task.js: letters/digits, joined by - or ' (B1-Prüfung is one word).
const countWords = value => (String(value).match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || []).length;
const CRITERIA = ['aufgabe', 'aufbau', 'sprache'];
function checkWriting(set, fail) {
  const text = value => typeof value === 'string' && value.trim();
  if (set.kind !== 'writing') fail('"kind" must be "writing" in a Schreiben set');
  for (const key of ['title', 'situation', 'task']) if (!text(set[key])) fail(`"${key}" missing`);
  // textType: the kind of text (the AI check gets type-specific rules, worker/schreiben-kontrol.js) and the register it needs.
  // essay (telc C1 Hochschule): argumentative text for a seminar paper, no greeting or signature.
  // seminar / summary (TestDaF digital Aufgabe 1 / 2): a post in a seminar discussion on the learning platform; a summary of a
  // reading text and a chart.
  const REGISTER = { 'email-informal': 'du', sms: 'du', 'email-semiformal': 'Sie', 'email-formal': 'Sie', forum: 'neutral', essay: 'neutral', seminar: 'neutral', summary: 'neutral', grafik: 'neutral', meinung: 'neutral' };
  // grafik (paper TestDaF): describe two charts, then argue (two statements or one opinion) and compare with the home country.
  if (!(set.textType in REGISTER)) fail(`"textType" must be one of ${Object.keys(REGISTER).join(', ')}`);
  else if (set.register !== REGISTER[set.textType]) fail(`"register" must be "${REGISTER[set.textType]}" for textType ${set.textType}`);
  // Content points (Goethe B1 Teil 1, A1/A2) or none (Goethe B1 Teil 2 and 3: the task says what to write).
  if (!Array.isArray(set.points) || (set.points.length && (set.points.length < 2 || !set.points.every(text)))) fail('"points" must be empty or have at least two content points');
  // Forum posts answer an opinion from a guest book: { site?, author, time?, text }.
  // Goethe B1 Teil 2 answers a guest-book opinion (post); Goethe B2 and C1 Teil 1 are forum posts on a topic with four points (no post).
  if (set.textType === 'forum' && !(set.exam === 'goethe' && ['b2', 'c1'].includes(set.level)) && !(text(set.post?.author) && text(set.post?.text))) fail('"post" with author and text is needed for a forum task');
  if (set.post !== undefined && set.textType !== 'forum') fail('"post" is only for forum tasks');
  // Reply tasks (telc B1): the received e-mail { from, subject?, text }; "subjectLine": the answer starts with "Betreff: …".
  if (set.mail !== undefined && !(String(set.textType).startsWith('email-') && text(set.mail?.from) && text(set.mail?.text))) fail('"mail" needs from and text and an email textType');
  if (set.subjectLine !== undefined && set.subjectLine !== true) fail('"subjectLine" must be true when present');
  if (set.subjectLine && !/^Betreff: \S/.test(String(set.model?.text))) fail('model answer must start with "Betreff: …" when subjectLine is true');
  // words.recommended: no official word limit in the exam; the page says "suggested length".
  if (set.words?.recommended !== undefined && set.words.recommended !== true) fail('"words.recommended" must be true when present');
  if (set.instructions !== undefined && !text(set.instructions)) fail('"instructions" must be text when present');
  // examChoice: in the real exam the candidate picks one of two tasks (DTZ: Aufgabe A or B); the page says so.
  // "thema" (telc C1 Hochschule): one of two topics (Thema 1 oder Thema 2); the note also says the quotations are optional.
  // "thema3" (ÖSD C1 Aufgabe 2): one of three topics (Thema A, B or C).
  if (set.examChoice !== undefined && set.examChoice !== true && set.examChoice !== 'thema' && set.examChoice !== 'thema3') fail('"examChoice" must be true, "thema" or "thema3" when present');
  // mail.notes (ÖSD C1 Aufgabe 1): the candidate's notes on the received e-mail.
  if (set.mail?.notes !== undefined && !(Array.isArray(set.mail.notes) && set.mail.notes.length >= 3 && set.mail.notes.every(text))) fail('"mail.notes" must list at least three notes');
  // quotes (telc C1 Hochschule): two quotations for orientation, shown under the task.
  // Paper TestDaF: one opinion (Modellsatz 03) or two statements (Modelltest 02); telc C1 checks for exactly two.
  if (set.quotes !== undefined && !(Array.isArray(set.quotes) && set.quotes.length >= 1 && set.quotes.every(q => text(q) && /^„[^„“]+“$/.test(q)))) fail('"quotes" must list quotations in „…“');
  // quotesLead: the sentence before the quotation ("… Hierzu wird folgende Meinung vertreten:"); timing: official time notes.
  if (set.quotesLead !== undefined && !(text(set.quotesLead) && set.quotes?.length)) fail('"quotesLead" must be text and needs "quotes"');
  if (set.timing !== undefined && !(Array.isArray(set.timing) && set.timing.length && set.timing.every(text))) fail('"timing" must be a list of lines');
  if (set.charts !== undefined) { if (!(Array.isArray(set.charts) && set.charts.length) || set.chart !== undefined) fail('"charts" must be a non-empty list (and not together with "chart")'); else set.charts.forEach(chart => checkChart(chart, fail)); }
  // reading (TestDaF digital Aufgabe 2): { title, paragraphs: [text, …] }, shown beside the chart.
  // ÖSD C1 Aufgabe 2 (textType essay): Thema B's newspaper article or, for Thema C, the whole Lesen article ("source": its set
  // address, e.g. "oesd/c1/lesen/teil-1/set-1"; byline and { heading } paragraphs as there). Checked against the Lesen file below.
  const readingType = set.textType === 'summary' || (set.exam === 'oesd' && set.level === 'c1' && set.textType === 'essay');
  const paragraphOk = p => text(p) || (set.exam === 'oesd' && text(p?.heading) && Object.keys(p).length === 1);
  if (set.reading !== undefined && !(readingType && text(set.reading?.title) && Array.isArray(set.reading.paragraphs) && set.reading.paragraphs.length >= 2 && set.reading.paragraphs.every(paragraphOk) && text(set.reading.paragraphs[0]))) fail('"reading" needs title and at least two paragraphs (only for textType summary, or essay in ÖSD C1)');
  if (set.chart !== undefined) checkChart(set.chart, fail);
  // words.veryShort: below this many words the counter warns that B1 can hardly be reached (DTZ: 40, g.a.s.t. FAQ).
  if (set.words?.veryShort !== undefined && !(Number.isInteger(set.words.veryShort) && set.words.veryShort > 0 && set.words.veryShort < set.words.min)) fail('"words.veryShort" must be a positive integer below "words.min"');
  // words.zeroBelow: below this many words the task scores 0 in the exam (Goethe A2: half of the required minimum); the counter says so.
  if (set.words?.zeroBelow !== undefined && !(Number.isInteger(set.words.zeroBelow) && set.words.zeroBelow > 0 && set.words.zeroBelow < set.words.min)) fail('"words.zeroBelow" must be a positive integer below "words.min"');
  // sharedMinutes: the official time covers several Teile together (Goethe A2: 30 minutes for both); the page says so.
  if (set.sharedMinutes !== undefined && !(Number.isInteger(set.sharedMinutes) && set.sharedMinutes > set.minutes)) fail('"sharedMinutes" must be an integer above "minutes"');
  // replyStart: the opening printed on the answer sheet (ÖSD A2 Blatt 2); shown above the text box, never counted as words.
  if (set.replyStart !== undefined && !(typeof set.replyStart === 'string' && set.replyStart.trim())) fail('"replyStart" must be a non-empty string');
  // words.penalty: below "words.min" the exam deducts points for length (ÖSD A2: 39–36 −1, 35–31 −2, 30–26 −3); the counter says so.
  // As steps [[from, points] …] (ÖSD A1: [[20, 1], [15, 2]] = 24–20 −1, 19–15 −2) the counter names the exact deduction;
  // "from" falls below "words.min" and ends at "words.zeroBelow", points rise.
  const pen = set.words?.penalty;
  if (pen !== undefined && pen !== true) {
    const ok = Array.isArray(pen) && pen.length && pen.every(step => Array.isArray(step) && step.length === 2 && step.every(Number.isInteger))
      && pen.every(([from, points], i) => from < set.words.min && points > 0 && (!i || (from < pen[i - 1][0] && points > pen[i - 1][1])))
      && pen.at(-1)[0] === set.words.zeroBelow;
    if (!ok) fail('"words.penalty" must be true or steps [[from, points] …] below "words.min" down to "words.zeroBelow"');
  }
  // Goethe A2 (Modellsatz and Übungssatz 01): Teil 1 SMS to a friend (du), 20–30 words; Teil 2 semi-formal e-mail (Sie), 30–40 words;
  // three content points each, 30 minutes for both parts, under half the minimum = 0 points.
  if (set.exam === 'goethe' && set.level === 'a2') {
    const A2 = { 1: { textType: 'sms', min: 20, max: 30, zero: 10 }, 2: { textType: 'email-semiformal', min: 30, max: 40, zero: 15 } }[set.teil];
    if (!A2) fail('Goethe A2 Schreiben has Teil 1 and Teil 2 only');
    else {
      if (set.textType !== A2.textType) fail(`Goethe A2 Teil ${set.teil} needs textType "${A2.textType}"`);
      if (set.points?.length !== 3) fail('Goethe A2 writing tasks have exactly three content points');
      if (set.words?.min !== A2.min || set.words?.max !== A2.max || set.words?.zeroBelow !== A2.zero) fail(`Goethe A2 Teil ${set.teil} needs words ${A2.min}–${A2.max} and zeroBelow ${A2.zero}`);
      if (set.sharedMinutes !== 30) fail('Goethe A2 writing tasks need "sharedMinutes": 30');
    }
  }
  // choosePoints: the task lists more points than the candidate must cover (telc A2 Teil 2: four keywords, choose three).
  // model.skipped names the point the model answer leaves out; a Turkish note must say so.
  if (set.choosePoints !== undefined && !(Number.isInteger(set.choosePoints) && set.choosePoints >= 2 && set.choosePoints < (set.points?.length || 0))) fail('"choosePoints" must be an integer from 2 to below the number of points');
  // With ownAspect (telc B2) two points may be skipped (two points + an aspect of one's own): skipped is then a list.
  if (set.model?.skipped !== undefined) {
    const skipped = [].concat(set.model.skipped);
    if (!set.choosePoints || !skipped.length || !skipped.every(point => (set.points || []).includes(point))) fail('"model.skipped" must be one of "points" or a list of them (only with choosePoints)');
    else for (const point of skipped) if (!(set.model.notes || []).some(note => String(note).includes(`„${point}“`) && /atla/.test(note))) fail(`a model note must say that „${point}“ was left out (atladı …)`);
  }
  // ownAspect (telc B2): either choosePoints points, or one point fewer plus a relevant aspect of one's own; the page says both ways.
  if (set.ownAspect !== undefined && !(set.ownAspect === true && set.choosePoints)) fail('"ownAspect" must be true and needs "choosePoints"');
  if (set.model?.own !== undefined && !(set.ownAspect && text(set.model.own))) fail('"model.own" (the own aspect of the model answer) needs "ownAspect"');
  // ad (telc B2): the advert the e-mail reacts to { title, text, contact? }; context: the candidate's situation after the advert.
  if (set.ad !== undefined && !(text(set.ad?.title) && text(set.ad?.text) && (set.ad.contact === undefined || text(set.ad.contact)))) fail('"ad" needs title and text (contact optional)');
  if (set.context !== undefined && !text(set.context)) fail('"context" must be text when present');
  // words.atLeast: "Schreiben Sie mindestens {min} Wörter" is the official minimum; the counter warns below it.
  if (set.words?.atLeast !== undefined && set.words.atLeast !== true) fail('"words.atLeast" must be true when present');
  // sharedWith "lesen": the shared time covers Lesen and Schreiben together (telc A2: 50 minutes);
  // "aufgaben" (ÖSD): the shared time covers the exam's Aufgaben ("Aufgabe" instead of "Teil" in the note).
  if (set.sharedWith !== undefined && !(['lesen', 'aufgaben'].includes(set.sharedWith) && set.sharedMinutes)) fail('"sharedWith" must be "lesen" or "aufgaben" and needs "sharedMinutes"');
  // ad.notes (ÖSD B2 Aufgabe 1): the candidate's handwritten notes on the advert; the e-mail must answer all of them.
  if (set.ad?.notes !== undefined && !(Array.isArray(set.ad.notes) && set.ad.notes.length >= 3 && set.ad.notes.every(text))) fail('"ad.notes" must list at least three notes');
  // emailHead (ÖSD B2 Aufgabe 1): recipient and subject already given on the answer sheet { to, subject }.
  if (set.emailHead !== undefined && !(text(set.emailHead?.to) && text(set.emailHead?.subject))) fail('"emailHead" needs to and subject');
  // quotesFirst: the statements or headlines come before the task and its points (ÖSD B2 Aufgabe 2).
  if (set.quotesFirst !== undefined && !(set.quotesFirst === true && set.quotes?.length)) fail('"quotesFirst" must be true and needs "quotes"');
  // telc A2 / Start Deutsch 2 (Übungstest 1, 2024): Teil 2 a letter to an acquaintance, four keywords of which three are covered
  // (one or two sentences each), greeting and closing, about 40 words; Lesen and Schreiben 50 minutes together.
  if (set.exam === 'telc' && set.level === 'a2') {
    if (set.teil !== 2) fail('telc A2 Schreiben Teil 1 is a form (kind "form")');
    if (!['email-informal', 'email-semiformal'].includes(set.textType)) fail('telc A2 Teil 2 is an informal or semi-formal letter (email-informal, email-semiformal)');
    if (set.points?.length !== 4 || set.choosePoints !== 3) fail('telc A2 Teil 2 needs four keyword points and "choosePoints": 3');
    if (set.words?.target !== 40 || set.words?.min !== 35 || set.words?.max !== 55 || set.words?.zeroBelow !== undefined) fail('telc A2 Teil 2 needs words 35–55 (target 40), no zeroBelow');
    if (set.sharedMinutes !== 50 || set.sharedWith !== 'lesen') fail('telc A2 Teil 2 needs "sharedMinutes": 50 and "sharedWith": "lesen"');
    if (!(set.model?.skipped)) fail('telc A2 Teil 2 model answer covers three points; "model.skipped" names the fourth');
    else {
      const covered = (set.model.covers || []);
      if (covered.length !== 3 || covered.includes(set.model.skipped) || !covered.every(point => set.points.includes(point))) fail('"model.covers" must list the three other points');
    }
    if (!(Array.isArray(set.checklist) && set.checklist.some(item => item?.tr === 'Dördüncü maddeyi de yazmak ek puan getirmez; 3 maddeyi iyi yazmak yeterli.'))) fail('telc A2 checklist needs the item "Dördüncü maddeyi de yazmak ek puan getirmez; 3 maddeyi iyi yazmak yeterli."');
  }
  // telc Deutsch B2 (Übungstest 1, überarbeitete Auflage 2019): one Teil, 30 minutes; choose Aufgabe A (Bitte um Informationen) or
  // B (Beschwerde); a semi-formal e-mail to a company reacting to an advert; four Leitpunkte: three, or two plus an aspect of one's own;
  // subject line, greeting, introduction and closing; at least 150 words (site: 150–220). Criteria I–III, A 5 / B 3 / C 1 / D 0, ×3 = 45.
  if (set.exam === 'telc' && set.level === 'b2') {
    if (set.teil !== 1 || set.minutes !== 30) fail('telc B2 Schreiben has one Teil of 30 minutes');
    if (set.textType !== 'email-formal' || set.subjectLine !== true || set.examChoice !== true) fail('telc B2 needs textType "email-formal", "subjectLine" and "examChoice"');
    if (!set.ad) fail('telc B2 tasks react to an advert ("ad")');
    if (set.points?.length !== 4 || set.choosePoints !== 3 || set.ownAspect !== true) fail('telc B2 needs four Leitpunkte, "choosePoints": 3 and "ownAspect": true');
    if (!/a\) drei der folgenden Punkte oder b\) zwei der folgenden Punkte und einen weiteren Aspekt Ihrer Wahl/.test(set.task || '')) fail('telc B2 task must state both ways (a) drei … oder b) zwei … und einen weiteren Aspekt Ihrer Wahl)');
    if (!/mindestens 150 Wörter/.test(set.instructions || '')) fail('telc B2 instructions need "mindestens 150 Wörter"');
    if (set.words?.min !== 150 || set.words?.target !== 180 || set.words?.max !== 220 || set.words?.atLeast !== true || set.words?.zeroBelow !== undefined) fail('telc B2 needs words 150–220 (target 180), "atLeast" and no zeroBelow');
    const covers = set.model?.covers || [], skipped = [].concat(set.model?.skipped || []);
    const ok = covers.every(point => set.points.includes(point)) && !covers.some(point => skipped.includes(point)) && covers.length + skipped.length === 4
      && (covers.length === 3 ? set.model.own === undefined : covers.length === 2 && text(set.model.own));
    if (!ok) fail('telc B2 model: "covers" three points (one skipped) or two points plus "model.own" (two skipped)');
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    if (!list.some(item => item?.criterion === 'aufbau' && String(item.tr).startsWith('Maddeleri ayrı ayrı sıralama; bağlaçlarla birbirine bağla'))) fail('telc B2 checklist needs "Maddeleri ayrı ayrı sıralama; bağlaçlarla birbirine bağla …"');
    if (!list.some(item => item?.criterion === 'aufgabe' && /2 madde \+ duruma uygun kendi/.test(item.tr || ''))) fail('telc B2 checklist needs the item about the two ways (3 madde ya da 2 madde + kendi konu)');
    if (!list.some(item => item?.criterion === 'aufbau' && /Kohärenz/.test(item.tr || '')) || !(set.redemittel || []).some(g => /Kohärenz/.test(g?.group || ''))) fail('telc B2 needs a Kohärenz checklist item and Redemittel group');
  }
  // ÖSD Zertifikat B2 (Modellsatz 2026/08, Folder 06-2025, Auswertungsbogen Vers. 3.0): Schreiben 90 minutes for both Aufgaben
  // (site: 45 + 45 with the shared-time note). Aufgabe 1: formal complaint e-mail reacting to an advert with the candidate's notes,
  // ~120 words. Aufgabe 2: opinion on three statements (A) or three headlines (B), one of the two chosen, four points, ~120 words,
  // under half the word count = n. b. Criteria: Aufgabe (A), Angemessenheit (K), Textaufbau (T), Lexik (L), Formale Richtigkeit (F).
  // ÖSD A1 (Modellsatz SA 2026/08, Auswertungsbogen Vers. 6.0): Schreiben 20 minutes for both Aufgaben, 15 points (pass 4).
  // Aufgabe 2: reply to a friend's informal e-mail with three questions, about 30 words, greeting at the end. The answer sheet
  // prints the opening ("Liebe/Lieber …,\nvielen Dank für dein E-Mail. … :"). Length: 25+ no deduction, 24–20 −1, 19–15 −2,
  // under 15 n. b. Criteria: Aufgabe (A, 0 to −2), Angemessenheit (K, 0–1), Textaufbau (T, 0–1), Lexik (L, 0–4), Formale Richtigkeit (F, 0–4).
  if (set.exam === 'oesd' && set.level === 'a1') {
    if (set.teil !== 2) fail('ÖSD A1 Schreiben: Aufgabe 1 is a form ("kind": "form"), Aufgabe 2 the e-mail');
    if (set.textType !== 'email-informal' || set.register !== 'du' || set.minutes !== 15 || set.sharedMinutes !== 20 || set.sharedWith !== 'aufgaben') fail('ÖSD A1 Aufgabe 2 needs textType "email-informal", register "du", minutes 15, sharedMinutes 20 and sharedWith "aufgaben"');
    const w = set.words || {};
    if (w.target !== 30 || w.min !== 25 || w.max !== 45 || w.zeroBelow !== 15 || JSON.stringify(w.penalty) !== '[[20,1],[15,2]]') fail('ÖSD A1 needs words 25–45 (target 30), zeroBelow 15 and "penalty": [[20, 1], [15, 2]]');
    if (!set.mail?.from || !set.mail?.subject || !set.mail?.text) fail('ÖSD A1 needs the friend\'s e-mail ("mail" with from, subject, text)');
    if (set.points?.length !== 3) fail('ÖSD A1 needs exactly three questions in "points"');
    for (const q of set.points || []) {
      if (!/\?$/.test(q)) fail(`ÖSD A1 point is not a question: ${q}`);
      if (!String(set.mail?.text || '').includes(q)) fail(`ÖSD A1 question must appear word for word in the e-mail: ${q}`);
    }
    if (set.emailHead?.to !== set.mail?.from || set.emailHead?.subject !== `AW: ${set.mail?.subject}`) fail('ÖSD A1 "emailHead" needs to = mail.from and subject "AW: <mail.subject>"');
    const name = String(set.mail?.text || '').trim().split('\n').pop().trim();
    if (!new RegExp(`^Liebe[r]? ${name},\nvielen Dank für dein E-Mail\\. .+:$`).test(set.replyStart || '')) fail(`ÖSD A1 "replyStart" must greet ${name}, thank for the e-mail ("vielen Dank für dein E-Mail.") and end with ":"`);
    if (set.task !== `Antworten Sie ${name}. Schreiben Sie circa 30 Wörter. Beantworten Sie alle Fragen:`) fail(`ÖSD A1 task: "Antworten Sie ${name}. Schreiben Sie circa 30 Wörter. Beantworten Sie alle Fragen:"`);
    if (set.instructions !== 'Schreiben Sie am Ende einen Gruß.') fail('ÖSD A1 instructions: "Schreiben Sie am Ende einen Gruß."');
    const model = String(set.model?.text || '').trim(), n = countWords(model);
    if (/^Liebe/.test(model)) fail('ÖSD A1 model answer starts after the printed opening (no salutation)');
    if (n < 28 || n > 40) fail(`ÖSD A1 model answer should have 28–40 words (has ${n})`);
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    for (const [criterion, start] of [['aufgabe', 'Aufgabe (A): '], ['aufbau', 'Angemessenheit (K): '], ['aufbau', 'Textaufbau (T): '], ['sprache', 'Lexik (L): '], ['sprache', 'Formale Richtigkeit (F): ']]) {
      if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`ÖSD A1 checklist needs a ${criterion} item "${start}…"`);
    }
  }
  // ÖSD A2 (Modellsatz, Auswertungsbogen Vers. 4.0): one Schreibaufgabe, 30 minutes, 15 points (pass 3). An informal e-mail from a
  // friend with four questions; the reply answers all of them in about 50 words and ends with a greeting. Answer sheet 2 prints the
  // head ("AW: …") and the opening up to "Zu deinen Fragen:". Length: 40+ no deduction, 39–26 −1 to −3, under 26 n. b.
  // Criteria: Aufgabe (A, +1 to −2), Angemessenheit (K, 0–2), Textaufbau (T, 0–2), Lexik (L, 0–5), Formale Richtigkeit (F, 0–5).
  if (set.exam === 'oesd' && set.level === 'a2') {
    if (set.teil !== 1) fail('ÖSD A2 Schreiben has one Schreibaufgabe (teil 1)');
    if (set.textType !== 'email-informal' || set.register !== 'du' || set.minutes !== 30 || set.sharedMinutes !== undefined) fail('ÖSD A2 needs textType "email-informal", register "du", minutes 30 and no sharedMinutes');
    const w = set.words || {};
    if (w.target !== 50 || w.min !== 40 || w.max !== 70 || w.zeroBelow !== 26 || w.penalty !== true) fail('ÖSD A2 needs words 40–70 (target 50), zeroBelow 26 and "penalty"');
    if (!set.mail?.from || !set.mail?.subject || !set.mail?.text) fail('ÖSD A2 needs the friend\'s e-mail ("mail" with from, subject, text)');
    if (set.points?.length !== 4) fail('ÖSD A2 needs exactly four questions in "points"');
    for (const q of set.points || []) {
      if (!/\?$/.test(q)) fail(`ÖSD A2 point is not a question: ${q}`);
      // after the salutation the e-mail goes on in lower case ("wie geht es dir?"), the question list starts with a capital.
      const mailText = String(set.mail?.text || '');
      if (!mailText.includes(q) && !mailText.includes(q.charAt(0).toLowerCase() + q.slice(1))) fail(`ÖSD A2 question must appear word for word in the e-mail: ${q}`);
    }
    if (set.emailHead?.to !== set.mail?.from || set.emailHead?.subject !== `AW: ${set.mail?.subject}`) fail('ÖSD A2 "emailHead" needs to = mail.from and subject "AW: <mail.subject>"');
    const name = String(set.mail?.text || '').trim().split('\n').pop().trim();
    if (!new RegExp(`^Liebe[r]? ${name},\ndanke für dein E-Mail\\. .+\nZu deinen Fragen:$`).test(set.replyStart || '')) fail(`ÖSD A2 "replyStart" must greet ${name}, thank for the e-mail and end with "Zu deinen Fragen:"`);
    if (!/Beantworten Sie alle Fragen:$/.test(set.task || '')) fail('ÖSD A2 task must end with "Beantworten Sie alle Fragen:"');
    if (!/circa 50 Wörter/.test(set.instructions || '') || !/Gruß am Ende/.test(set.instructions || '')) fail('ÖSD A2 instructions need "circa 50 Wörter" and "Gruß am Ende"');
    if (/^Liebe/.test(String(set.model?.text || '').trim())) fail('ÖSD A2 model answer starts after the printed opening (no salutation)');
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    for (const [criterion, start] of [['aufgabe', 'Aufgabe (A): '], ['aufbau', 'Angemessenheit (K): '], ['aufbau', 'Textaufbau (T): '], ['sprache', 'Lexik (L): '], ['sprache', 'Formale Richtigkeit (F): ']]) {
      if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`ÖSD A2 checklist needs a ${criterion} item "${start}…"`);
    }
  }
  if (set.exam === 'oesd' && set.level === 'b2') {
    const O = { 1: { textType: 'email-formal' }, 2: { textType: 'meinung' } }[set.teil];
    if (!O) fail('ÖSD B2 Schreiben has Aufgabe 1 and 2 only');
    else {
      if (set.textType !== O.textType) fail(`ÖSD B2 Aufgabe ${set.teil} needs textType "${O.textType}"`);
      if (set.minutes !== 45 || set.sharedMinutes !== 90 || set.sharedWith !== 'aufgaben') fail('ÖSD B2 needs minutes 45, sharedMinutes 90 and sharedWith "aufgaben"');
      if (set.words?.target !== 120 || set.words?.min !== 100 || set.words?.max !== 150) fail('ÖSD B2 needs words 100–150 (target 120)');
      if (!/circa 120 Wörter/.test(set.instructions || '')) fail('ÖSD B2 instructions need "circa 120 Wörter"');
      if (set.teil === 1) {
        if (!(set.ad?.notes?.length >= 3) || !set.emailHead) fail('ÖSD B2 Aufgabe 1 needs an advert with notes ("ad.notes") and "emailHead"');
        if (!/auf alle Ihre Notizen/.test(set.task || '')) fail('ÖSD B2 Aufgabe 1 task must ask to answer all notes ("auf alle Ihre Notizen")');
        if (!/nicht wortwörtlich/.test(set.instructions || '')) fail('ÖSD B2 Aufgabe 1 instructions need "nicht wortwörtlich"');
      } else {
        if (set.points?.length !== 4 || set.quotes?.length !== 3 || set.quotesFirst !== true || set.examChoice !== true) fail('ÖSD B2 Aufgabe 2 needs four points, three quotes ("quotesFirst") and "examChoice"');
        if (set.words?.zeroBelow !== 60) fail('ÖSD B2 Aufgabe 2 needs "zeroBelow": 60 (under half the word count = n. b.)');
      }
      const list = Array.isArray(set.checklist) ? set.checklist : [];
      for (const [criterion, start] of [['aufgabe', 'Aufgabe (A): '], ['aufbau', 'Angemessenheit (K): '], ['aufbau', 'Textaufbau (T): '], ['sprache', 'Lexik (L): '], ['sprache', 'Formale Richtigkeit (F): ']]) {
        if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`ÖSD B2 checklist needs a ${criterion} item "${start}…"`);
      }
    }
  }
  // ÖSD Zertifikat C1 (Modellsatz 2026/08, Auswertungsbogen Vers. 3.0, Mustertexte 2024): Schreiben 90 minutes for both
  // Aufgaben (site: 45 + 45); pass: at least 7 points in each Aufgabe and 15 in total. Aufgabe 1: formal reply to a received
  // e-mail with the candidate's notes, no official word count (site: recommended 150–200). Aufgabe 2: one of three topics
  // (A statistics, B newspaper article, C comment on the Lesen text), at least 250 words, under 170 = n. b.
  if (set.exam === 'oesd' && set.level === 'c1') {
    const O = { 1: 'email-formal', 2: null }[set.teil];
    if (O === undefined) fail('ÖSD C1 Schreiben has Aufgabe 1 and 2 only');
    if (set.minutes !== 45 || set.sharedMinutes !== 90 || set.sharedWith !== 'aufgaben') fail('ÖSD C1 needs minutes 45, sharedMinutes 90 and sharedWith "aufgaben"');
    if (set.teil === 1) {
      if (set.textType !== 'email-formal' || !(set.mail?.notes?.length >= 3) || !set.emailHead) fail('ÖSD C1 Aufgabe 1 needs textType "email-formal", the received "mail" with "notes" and "emailHead"');
      if (set.words?.target !== 180 || set.words?.min !== 150 || set.words?.max !== 200 || set.words?.recommended !== true) fail('ÖSD C1 Aufgabe 1 needs recommended words 150–200 (target 180)');
      if (!/auf alle notierten Punkte/.test(set.task || '') || !/nicht wortwörtlich/.test(set.instructions || '')) fail('ÖSD C1 Aufgabe 1 task and instructions need "auf alle notierten Punkte" and "nicht wortwörtlich"');
    }
    if (set.teil === 2) {
      if (set.examChoice !== 'thema3' || set.points?.length !== 4) fail('ÖSD C1 Aufgabe 2 needs "examChoice": "thema3" and four points');
      if (!['grafik', 'essay'].includes(set.textType)) fail('ÖSD C1 Aufgabe 2 is a written report on statistics (grafik) or a statement/comment (essay)');
      if (set.words?.min !== 250 || set.words?.target !== 280 || set.words?.max !== 350 || set.words?.atLeast !== true || set.words?.zeroBelow !== 170) fail('ÖSD C1 Aufgabe 2 needs at least 250 words (target 280, max 350), "atLeast" and "zeroBelow": 170');
      if (!/mindestens 250 Wörter/.test(set.task || '') || !/nicht wortwörtlich/.test(set.instructions || '')) fail('ÖSD C1 Aufgabe 2 needs "mindestens 250 Wörter" and "nicht wortwörtlich"');
      // Thema A: statistics (grafik, chart); Thema B: statement on a newspaper article (essay, reading); Thema C: comment on the
      // Lesen article (essay, reading with "source", its full text on the task page as in the official model).
      const theme = (String(set.situation || '').match(/^Thema ([ABC]) · Situation: /) || [])[1];
      if (!theme) fail('ÖSD C1 Aufgabe 2 situation starts with "Thema A · Situation: ", "Thema B · …" or "Thema C · …"');
      if (theme === 'A' && (set.textType !== 'grafik' || !set.chart || set.reading)) fail('ÖSD C1 Thema A needs textType "grafik", a chart and no reading text');
      if (theme === 'B' && (set.textType !== 'essay' || !set.reading || set.reading.source || set.chart || set.readingFirst !== true)) fail('ÖSD C1 Thema B needs textType "essay", a newspaper article in "reading" with "readingFirst": true (no source, no chart)');
      if (theme === 'C') {
        const source = set.reading?.source;
        if (set.textType !== 'essay' || set.chart || set.readingFirst || !/^oesd\/c1\/lesen\/teil-1\/set-\d+$/.test(source || '')) fail('ÖSD C1 Thema C needs textType "essay" and the Lesen Aufgabe 1 article in "reading" with "source"');
        else {
          const file = `data/exams/${source}.json`;
          const article = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).groups?.[0]?.texts?.[0] : null;
          if (!article || article.title !== set.reading.title || article.byline !== set.reading.byline || JSON.stringify(article.paragraphs) !== JSON.stringify(set.reading.paragraphs)) fail(`ÖSD C1 Thema C reading must be the full Lesen article of ${source} (title, byline, paragraphs unchanged)`);
          if (!String(set.situation).includes(`„${set.reading.title}“`) || !/im Subtest Lesen/.test(set.situation)) fail('ÖSD C1 Thema C situation names the article and says it was read in the Subtest Lesen');
        }
      }
      if (set.model?.stance !== undefined || !set.model?.conclusion) fail('ÖSD C1 Aufgabe 2 model needs "conclusion" (dafür, dagegen, bedingt, positiv, kritisch)');
      else oesdC1Conclusions.push(set.model.conclusion);
    }
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    for (const [criterion, start] of [['aufgabe', 'Aufgabe (A): '], ['aufbau', 'Angemessenheit (K): '], ['aufbau', 'Textaufbau (T): '], ['sprache', 'Lexik (L): '], ['sprache', 'Formale Richtigkeit (F): ']]) {
      if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`ÖSD C1 checklist needs a ${criterion} item "${start}…"`);
    }
  }
  // anyOrder: in the exam the candidate may start with either task (Goethe B2); the page says so.
  if (set.anyOrder !== undefined && set.anyOrder !== true) fail('"anyOrder" must be true when present');
  // Goethe B2 (Modellsatz Erwachsene, 2. Auflage 2025): 75 minutes for both parts, start with either; Teil 1 forum post (~150 words,
  // 50 min, introduction and conclusion), Teil 2 semi-formal message (~100 words, 25 min, greeting and closing); four points each;
  // under half the word count = 0 points. The checklist needs Kohärenz connectors (teacher's decision).
  if (set.exam === 'goethe' && set.level === 'b2') {
    const B2 = { 1: { textType: 'forum', min: 130, max: 180, zero: 75, minutes: 50 }, 2: { textType: 'email-semiformal', min: 85, max: 125, zero: 50, minutes: 25 } }[set.teil];
    if (!B2) fail('Goethe B2 Schreiben has Teil 1 and Teil 2 only');
    else {
      if (set.textType !== B2.textType) fail(`Goethe B2 Teil ${set.teil} needs textType "${B2.textType}"`);
      if (set.points?.length !== 4) fail('Goethe B2 writing tasks have exactly four content points');
      if (set.words?.min !== B2.min || set.words?.max !== B2.max || set.words?.zeroBelow !== B2.zero) fail(`Goethe B2 Teil ${set.teil} needs words ${B2.min}–${B2.max} and zeroBelow ${B2.zero}`);
      if (set.minutes !== B2.minutes || set.sharedMinutes !== 75 || set.anyOrder !== true) fail(`Goethe B2 Teil ${set.teil} needs minutes ${B2.minutes}, sharedMinutes 75 and anyOrder`);
      if (set.post !== undefined) fail('Goethe B2 Teil 1 has no guest-book post');
      if (!(Array.isArray(set.checklist) && set.checklist.some((item) => item?.criterion === 'aufbau' && /Kohärenz/.test(item.tr || '')))) fail('Goethe B2 checklist needs a Kohärenz item with B2 connectors');
      if (!(Array.isArray(set.redemittel) && set.redemittel.some((g) => /Kohärenz/.test(g?.group || '')))) fail('Goethe B2 Redemittel need a Kohärenz group');
    }
  }
  // Goethe-Zertifikat C1 (modular Modellsatz, 2. Auflage Februar 2024): Schreiben 75 minutes, start with either part;
  // Teil 1 Diskussionsbeitrag for an online forum (~230 words, suggested 50 min, four Sprachfunktionen, no post to answer),
  // Teil 2 (semi-)formal message (~120 words, 25 min, four Sprachfunktionen). Criteria Aufgabenerfüllung, Kohärenz, Wortschatz,
  // Strukturen (Teil 1 14/14/16/16, Teil 2 4 × 10 = 100); under 50 % of the words or off topic = 0 points for that part.
  if (set.exam === 'goethe' && set.level === 'c1') {
    const C1 = { 1: { textType: 'forum', min: 200, target: 230, max: 270, zero: 115, minutes: 50, words: 'circa 230 Wörter' },
      2: { textType: 'email-semiformal', min: 100, target: 120, max: 145, zero: 60, minutes: 25, words: 'circa 120 Wörter' } }[set.teil];
    if (!C1) fail('Goethe C1 Schreiben has Teil 1 and Teil 2 only');
    else {
      if (set.textType !== C1.textType) fail(`Goethe C1 Teil ${set.teil} needs textType "${C1.textType}"`);
      if (set.points?.length !== 4) fail('Goethe C1 writing tasks have exactly four content points (Sprachfunktionen)');
      if (set.words?.min !== C1.min || set.words?.target !== C1.target || set.words?.max !== C1.max || set.words?.zeroBelow !== C1.zero) fail(`Goethe C1 Teil ${set.teil} needs words ${C1.min}–${C1.max} (target ${C1.target}) and zeroBelow ${C1.zero}`);
      if (set.minutes !== C1.minutes || set.sharedMinutes !== 75 || set.anyOrder !== true) fail(`Goethe C1 Teil ${set.teil} needs minutes ${C1.minutes}, sharedMinutes 75 and anyOrder`);
      if (!String(set.instructions || '').includes(`Schreiben Sie ${C1.words}.`) || !/wie gut die Sätze und Abschnitte sprachlich miteinander verknüpft sind/.test(set.instructions || '')) fail(`Goethe C1 Teil ${set.teil} instructions need the official assessment sentence and "Schreiben Sie ${C1.words}."`);
      if (set.post !== undefined) fail('Goethe C1 Teil 1 has no post to answer');
      if (set.teil === 1 && !/^Für das Internetforum „[^“]+“ verfassen Sie einen Diskussionsbeitrag zu diesem Thema:$/.test(set.situation || '')) fail('Goethe C1 Teil 1 situation: "Für das Internetforum „…“ verfassen Sie einen Diskussionsbeitrag zu diesem Thema:"');
      const model = String(set.model?.text || '');
      if (set.teil === 2 && !(/^Sehr geehrte[r]? (Frau|Herr) /.test(model) && /\nMit freundlichen Grüßen\n/.test(model))) fail('Goethe C1 Teil 2 model answer needs "Sehr geehrte(r) Frau/Herr …" and "Mit freundlichen Grüßen"');
      const n = countWords(model), [lo, hi] = set.teil === 1 ? [215, 245] : [110, 130];
      if (n < lo || n > hi) fail(`Goethe C1 Teil ${set.teil} model answer should have ${lo}–${hi} words (has ${n})`);
      const list = Array.isArray(set.checklist) ? set.checklist : [];
      if (!list.some((item) => item?.criterion === 'aufbau' && /^Kohärenz:/.test(item.tr || ''))) fail('Goethe C1 checklist needs a "Kohärenz: …" item');
      if (!(set.redemittel || []).some((g) => /^Kohärenz/.test(g?.group || ''))) fail('Goethe C1 Redemittel need a Kohärenz group');
      if (set.teil === 2 && !list.some((item) => item?.criterion === 'aufgabe' && /^Register:/.test(item.tr || ''))) fail('Goethe C1 Teil 2 checklist needs a "Register: …" item (Aufgabenerfüllung includes register)');
      if (!list.some((item) => new RegExp(`${C1.zero}'(ın|in) altı sınavda 0 puan`).test(item?.tr || ''))) fail(`Goethe C1 checklist must say that under ${C1.zero} words the part scores 0`);
    }
  }
  // telc Deutsch C1 Hochschule (Übungstest 1, 3. Auflage 2021): Schriftlicher Ausdruck one text, 70 minutes, 48 points (22.5 %);
  // choose one of two topics; Seminararbeit on a topic "aus unterschiedlichen Perspektiven", two quotations for orientation (other
  // aspects allowed); argue convincingly, give examples, Einleitung/Hauptteil/Schluss; at least 350 words (site: 350–450).
  // Criteria Aufgabengerechtheit, Korrektheit, Repertoire, Kommunikative Gestaltung, A 12 / B 8 / C 4 / D 0; "Thema verfehlt" = D in all four.
  if (set.exam === 'telc' && set.level === 'c1') {
    if (set.teil !== 1 || set.minutes !== 70) fail('telc C1 Hochschule Schreiben has one Teil of 70 minutes');
    if (set.textType !== 'essay' || set.examChoice !== 'thema') fail('telc C1 needs textType "essay" and "examChoice": "thema"');
    if (set.points?.length || set.quotes?.length !== 2) fail('telc C1 tasks have no content points and exactly two quotations');
    if (set.situation !== `In einer Seminararbeit sollen Sie das Thema „${set.title}“ aus unterschiedlichen Perspektiven beleuchten. Sie können die unten stehenden Zitate zur Orientierung verwenden, aber auch andere Aspekte des Themas darlegen.`) fail('telc C1 situation: official Seminararbeit sentence with the title as Thema');
    if (set.task !== 'Argumentieren Sie überzeugend, führen Sie Beispiele an und gliedern Sie Ihren Text in Einleitung, Hauptteil und Schluss.') fail('telc C1 task: official sentence (Argumentieren Sie überzeugend …)');
    if (!/eigenen Standpunkt dazu erarbeiten und argumentativ darlegen\. Ihr Text soll mindestens 350 Wörter umfassen\.$/.test(set.instructions || '')) fail('telc C1 instructions need the official sentence and "mindestens 350 Wörter"');
    if (set.words?.min !== 350 || set.words?.target !== 400 || set.words?.max !== 450 || set.words?.atLeast !== true || set.words?.zeroBelow !== undefined) fail('telc C1 needs words 350–450 (target 400), "atLeast" and no zeroBelow');
    const model = String(set.model?.text || ''), n = countWords(model);
    if (n < 360 || n > 440) fail(`telc C1 model answer should have 360–440 words (has ${n})`);
    if (model.split('\n').filter(Boolean).length < 4) fail('telc C1 model answer needs paragraphs (Einleitung, Hauptteil, Schluss)');
    if (!['dafür', 'dagegen', 'bedingt'].includes(set.model?.stance)) fail('telc C1 "model.stance" must be dafür, dagegen or bedingt');
    else telcC1Stances.push(set.model.stance);
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    for (const [criterion, start] of [['aufgabe', 'Aufgabengerechtheit: '], ['aufgabe', 'Karşı görüşü de ciddiye al ve çürüt'], ['aufbau', 'Kommunikative Gestaltung: '], ['aufbau', 'Kohärenz: '], ['sprache', 'Korrektheit: '], ['sprache', 'Repertoire: ']]) {
      if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`telc C1 checklist needs a ${criterion} item "${start}…"`);
    }
    if (!list.some(item => /„Thema verfehlt“/.test(item?.tr || '') && /en az 350 kelime/i.test(item.tr))) fail('telc C1 checklist needs the item with "en az 350 kelime" and „Thema verfehlt“');
    if (!(set.redemittel || []).some(g => /^Kohärenz/.test(g?.group || ''))) fail('telc C1 Redemittel need a Kohärenz group');
  }
  // TestDaF digital (official demo, teacher's reading of it): Schreiben two tasks of 30 minutes on different topics.
  // Aufgabe 1: a post for a seminar discussion on the learning platform, no text or chart; discuss positive and negative aspects
  // with reasons, one extra point ("Gehen Sie dabei auch auf … ein."), "Schreiben Sie mindestens 200 Wörter." (site: 200–280).
  // Aufgabe 2: summarise a reading text and a chart along one question (causes/consequences or developments/reasons), in your own
  // words ("Benutzen Sie eigene Formulierungen. Das Abschreiben von Textpassagen ist nicht erlaubt."), ca. 100–150 words.
  if (set.exam === 'testdaf' && set.level === 'digital') {
    if (set.minutes !== 30 || ![1, 2].includes(set.teil)) fail('TestDaF digital Schreiben has Aufgabe 1 and 2 of 30 minutes each');
    if (set.points?.length) fail('TestDaF digital writing tasks have no content points (the task sentence says what to write)');
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    const need = (criterion, start) => { if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`TestDaF digital checklist needs a ${criterion} item "${start}…"`); };
    const model = String(set.model?.text || ''), n = countWords(model);
    if (set.teil === 1) {
      if (set.textType !== 'seminar' || set.reading || set.chart) fail('TestDaF digital Aufgabe 1 needs textType "seminar" and no reading text or chart');
      if (!/^Sie nehmen an dem Seminar „[^“]+“ teil\. Auf der Lernplattform des Seminars diskutieren die Teilnehmenden die Frage: „[^“]+\?“ Schreiben Sie einen Beitrag zu dieser Diskussion\.$/.test(set.situation || '')) fail('TestDaF digital Aufgabe 1 situation: "Sie nehmen an dem Seminar „…“ teil. Auf der Lernplattform … die Frage: „…?“ Schreiben Sie einen Beitrag zu dieser Diskussion."');
      if (!/^Erläutern und begründen Sie, welche positiven und negativen Aspekte .+\. Gehen Sie dabei auch auf .+ ein\.$/.test(set.task || '')) fail('TestDaF digital Aufgabe 1 task: "Erläutern und begründen Sie, welche positiven und negativen Aspekte … Gehen Sie dabei auch auf … ein."');
      if (set.instructions !== 'Schreiben Sie mindestens 200 Wörter.') fail('TestDaF digital Aufgabe 1 instructions: "Schreiben Sie mindestens 200 Wörter."');
      if (set.words?.min !== 200 || set.words?.target !== 230 || set.words?.max !== 280 || set.words?.atLeast !== true || set.words?.zeroBelow !== undefined) fail('TestDaF digital Aufgabe 1 needs words 200–280 (target 230), "atLeast" and no zeroBelow');
      if (n < 205 || n > 260) fail(`TestDaF digital Aufgabe 1 model answer should have 205–260 words (has ${n})`);
      if (model.split('\n').filter(Boolean).length < 3) fail('TestDaF digital Aufgabe 1 model answer needs paragraphs (introduction, both sides, conclusion)');
      if (!['dafür', 'dagegen', 'bedingt'].includes(set.model?.stance)) fail('TestDaF digital Aufgabe 1 "model.stance" must be dafür, dagegen or bedingt');
      else testdafStances.push(set.model.stance);
      for (const [criterion, start] of [['aufgabe', 'Olumlu ve olumsuz yönler: '], ['aufgabe', 'Gerekçe ve örnek: '], ['aufgabe', 'Ek koşul: '], ['aufbau', 'Giriş ve sonuç: '], ['sprache', 'Üslup: ']]) need(criterion, start);
      const extra = String(set.task || '').match(/Gehen Sie dabei auch auf (.+) ein\.$/)?.[1];
      if (extra && !list.some(item => String(item?.tr || '').startsWith('Ek koşul: ') && item.tr.includes(`„${extra}“`))) fail('TestDaF digital Aufgabe 1: the "Ek koşul: …" item must quote the extra point „…“ from the task');
    }
    if (set.teil === 2) {
      if (set.textType !== 'summary' || !set.reading || !set.chart) fail('TestDaF digital Aufgabe 2 needs textType "summary", a reading text and a chart');
      const what = set.chart?.type === 'table' ? 'Tabelle' : 'Grafik';
      const question = String(set.task || '').match(new RegExp(`^Fassen Sie die Informationen aus dem Text und der ${what} zu folgender Frage zusammen: (.+\\?)$`))?.[1];
      if (!question) fail(`TestDaF digital Aufgabe 2 task: "Fassen Sie die Informationen aus dem Text und der ${what} zu folgender Frage zusammen: …?"`);
      else if (!(/Ursachen/.test(question) && /Folgen/.test(question)) && !(/Entwicklung|entwickel/.test(question) && /Gründe/.test(question))) fail('TestDaF digital Aufgabe 2 question asks for Ursachen und Folgen or Entwicklungen und Gründe');
      if (set.instructions !== 'Benutzen Sie eigene Formulierungen. Das Abschreiben von Textpassagen ist nicht erlaubt. Schreiben Sie ca. 100–150 Wörter.') fail('TestDaF digital Aufgabe 2 instructions: official sentences on own wording and "Schreiben Sie ca. 100–150 Wörter."');
      if (set.words?.min !== 100 || set.words?.target !== 125 || set.words?.max !== 150 || set.words?.atLeast !== undefined || set.words?.zeroBelow !== undefined) fail('TestDaF digital Aufgabe 2 needs words 100–150 (target 125), no atLeast and no zeroBelow');
      if (!/^Sie bereiten sich auf das Seminar „[^“]+“ vor\./.test(set.situation || '')) fail('TestDaF digital Aufgabe 2 situation starts with "Sie bereiten sich auf das Seminar „…“ vor."');
      const reading = (set.reading?.paragraphs || []).join(' '), rw = countWords(reading);
      if (rw < 120 || rw > 220) fail(`TestDaF digital Aufgabe 2 reading text should have 120–220 words (has ${rw})`);
      if (n < 110 || n > 145) fail(`TestDaF digital Aufgabe 2 model answer should have 110–145 words (has ${n})`);
      // The model answer must not copy: no sequence of five words from the reading text.
      const seq = value => (String(value).toLowerCase().match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || []);
      const source = seq(reading), grams = new Set(source.map((_, i) => source.slice(i, i + 5).join(' ')));
      const mine = seq(model), copied = mine.map((_, i) => mine.slice(i, i + 5)).filter(g => g.length === 5).map(g => g.join(' ')).filter(g => grams.has(g));
      if (copied.length) fail(`TestDaF digital Aufgabe 2 model answer copies from the reading text: "${copied[0]}"`);
      // The model answer uses figures from the chart (written as in the chart, e.g. 24,5).
      const figures = set.chart?.type === 'table' ? (set.chart.rows || []).flat().join(' ').match(/\d+(?:,\d+)?/g) || []
        : (set.chart?.series || []).flatMap(s => s.values || []).map(v => Number(v).toLocaleString('de-DE', { maximumFractionDigits: 2 }));
      const used = new Set(figures.filter(f => new RegExp(`(^|[^\\d,])${f.replace(',', '\\,')}(?![\\d]|,\\d)`).test(model)));
      if (used.size < 2) fail('TestDaF digital Aufgabe 2 model answer should name at least two figures from the chart');
      for (const [criterion, start] of [['aufgabe', 'Soru: '], ['aufgabe', 'Grafik: '], ['aufgabe', 'Metin: '], ['aufbau', 'Giriş ve bağlantı: '], ['sprache', 'Kendi sözlerinle: ']]) need(criterion, start);
      if (!list.some(item => String(item?.tr || '').startsWith('Kendi sözlerinle: ') && /cümle kopyala/.test(item.tr))) fail('TestDaF digital Aufgabe 2: the "Kendi sözlerinle: …" item must say not to copy sentences from the text (cümle kopyalama)');
      if (set.chart?.type !== 'table' && !list.some(item => String(item?.tr || '').startsWith('Grafik: ') && /fiktive Daten|uydurma/.test(item.tr))) fail('TestDaF digital Aufgabe 2: the "Grafik: …" item must say the data are invented (fiktive Daten)');
    }
  }
  // Paper TestDaF (Modelltest 02 SA Heft and Modellsatz 03 SA): Schriftlicher Ausdruck one task, 60 minutes plus 5 for the
  // instructions; two charts (or a chart and a table) to describe (max. 20 minutes), then the argument (max. 40 minutes): either
  // two statements to restate in one's own words and take a position on (Modelltest 02), or one opinion whose advantages and
  // disadvantages are weighed (Modellsatz 03); always the situation in one's home country. No word limit (site: suggested 250–350).
  // Criteria Gesamteindruck, Behandlung der Aufgabe, Sprachliche Realisierung; the opinion itself is not scored.
  if (set.exam === 'testdaf' && set.level === 'papier') {
    if (set.teil !== 1 || set.minutes !== 60) fail('paper TestDaF Schreiben has one task of 60 minutes');
    if (set.textType !== 'grafik') fail('paper TestDaF needs textType "grafik"');
    if (!(Array.isArray(set.charts) && set.charts.length === 2)) fail('paper TestDaF tasks have two charts (or a chart and a table), like both official model tests');
    if (set.situation !== 'Schreiben Sie einen Text zum folgenden Thema.') fail('paper TestDaF situation: "Schreiben Sie einen Text zum folgenden Thema."');
    if (set.context !== `„${set.title}“`) fail('paper TestDaF context: the topic „<title>“');
    const TIMING = ['Zeit: 60 Minuten', 'Zusätzlich 5 Minuten für die Anleitung', 'Beschreibung der Grafiken: Nehmen Sie sich maximal 20 Minuten.', 'Argumentation: Nehmen Sie sich nicht mehr als 40 Minuten.'];
    if (JSON.stringify(set.timing) !== JSON.stringify(TIMING)) fail('paper TestDaF timing: the four official time notes');
    if (set.words?.min !== 250 || set.words?.target !== 300 || set.words?.max !== 350 || set.words?.recommended !== true || set.words?.atLeast !== undefined || set.words?.zeroBelow !== undefined) fail('paper TestDaF needs words 250–350 (target 300) as "recommended" only');
    const p = set.points || [];
    const two = set.quotes?.length === 2;
    const lines = String(set.instructions || '').split('\n');
    if (two) {
      testdafPaperFormats.push('zwei');
      if (set.task !== 'Beschreiben Sie,' || p.length !== 2 || !/^wie sich .+ entwickelt hat und$/.test(p[0]) || !/^wie sich .+ entwickelt hat\.$/.test(p[1])) fail('paper TestDaF (two statements): "Beschreiben Sie," with "wie sich … entwickelt hat und" / "wie sich … entwickelt hat."');
      if (set.quotesLead !== undefined) fail('paper TestDaF (two statements) has no lead sentence before the statements');
      if (set.instructions !== 'Geben Sie beide Aussagen mit eigenen Worten wieder.\nNehmen Sie Stellung zu beiden Aussagen und begründen Sie Ihre Meinung.\nGehen Sie auch auf die Situation in Ihrem Heimatland ein.') fail('paper TestDaF (two statements): the three official instruction sentences');
    } else if (set.quotes?.length === 1) {
      testdafPaperFormats.push('eine');
      if (set.task !== 'Beschreiben und vergleichen Sie,' || p.length !== 2 || !/^wie sich .+ entwickelt hat und$/.test(p[0]) || !/^wie sich .+ unterscheide[nt]\.$/.test(p[1])) fail('paper TestDaF (one opinion): "Beschreiben und vergleichen Sie," with "wie sich … entwickelt hat und" / "wie sich … unterscheiden."');
      if (!/ Hierzu wird folgende Meinung vertreten:$/.test(set.quotesLead || '')) fail('paper TestDaF (one opinion): lead "… Hierzu wird folgende Meinung vertreten:"');
      if (lines.length !== 3 || lines[0] !== 'Nehmen Sie Stellung zu dieser Aussage und begründen Sie Ihre Stellungnahme.' || !/^Wägen Sie dabei die Vorteile und die Nachteile .+ ab\.$/.test(lines[1]) || lines[2] !== 'Gehen Sie auch auf die Situation in Ihrem Heimatland ein.') fail('paper TestDaF (one opinion): the three official instruction sentences (… Wägen Sie dabei die Vorteile und die Nachteile … ab. …)');
    } else fail('paper TestDaF needs two statements or one opinion in "quotes"');
    const model = String(set.model?.text || ''), n = countWords(model);
    if (n < 255 || n > 340) fail(`paper TestDaF model answer should have 255–340 words (has ${n})`);
    if (model.split('\n').filter(Boolean).length < 5) fail('paper TestDaF model answer needs paragraphs (charts, statements, position, home country, conclusion)');
    if (!/Heimatland|Türkei/.test(model)) fail('paper TestDaF model answer must compare with the home country (Türkei)');
    if (!['dafür', 'dagegen', 'bedingt'].includes(set.model?.stance)) fail('paper TestDaF "model.stance" must be dafür, dagegen or bedingt');
    else testdafPaperStances.push(set.model.stance);
    // Figures from both charts, written as in the charts; the statements are not copied (no five words in a row).
    const figuresOf = chart => chart?.type === 'table' ? (chart.rows || []).flat().join(' ').match(/\d+(?:,\d+)?/g) || []
      : (chart?.series || []).flatMap(s => s.values || []).map(v => Number(v).toLocaleString('de-DE', { maximumFractionDigits: 2 }));
    (set.charts || []).forEach((chart, i) => {
      if (!figuresOf(chart).some(f => new RegExp(`(^|[^\\d,])${f.replace(',', '\\,')}(?![\\d]|,\\d)`).test(model))) fail(`paper TestDaF model answer names no figure from chart ${i + 1}`);
    });
    const seq = value => (String(value).toLowerCase().match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || []);
    const grams = new Set((set.quotes || []).flatMap(q => { const w = seq(q); return w.map((_, i) => w.slice(i, i + 5)).filter(g => g.length === 5).map(g => g.join(' ')); }));
    const mine = seq(model), copied = mine.map((_, i) => mine.slice(i, i + 5)).filter(g => g.length === 5).map(g => g.join(' ')).filter(g => grams.has(g));
    if (copied.length) fail(`paper TestDaF model answer copies the statement: "${copied[0]}"`);
    const list = Array.isArray(set.checklist) ? set.checklist : [];
    for (const [criterion, start] of [['aufgabe', 'Grafikler: '], ['aufgabe', 'Görüşler: '], ['aufgabe', 'Kendi görüşüm: '], ['aufgabe', 'Heimatland: '], ['aufbau', 'Gesamteindruck: '], ['sprache', 'Sprachliche Realisierung: ']]) {
      if (!list.some(item => item?.criterion === criterion && String(item.tr || '').startsWith(start))) fail(`paper TestDaF checklist needs a ${criterion} item "${start}…"`);
    }
    if (!list.some(item => String(item?.tr || '').startsWith('Grafikler: ') && /fiktive Daten/.test(item.tr))) fail('paper TestDaF: the "Grafikler: …" item must say the data are invented (fiktive Daten)');
    if (!list.some(item => String(item?.tr || '').startsWith('Kendi görüşüm: ') && /puanlanmaz/.test(item.tr))) fail('paper TestDaF: the "Kendi görüşüm: …" item must say that the opinion itself is not scored (puanlanmaz)');
  }
  // DTZ (g.a.s.t. practice sets): one semi-formal or formal message, four content points, no subject line, no word limit.
  if (set.exam === 'dtz') {
    if (!['email-semiformal', 'email-formal'].includes(set.textType)) fail('DTZ writing tasks are semi-formal or formal (email-semiformal, email-formal)');
    if (set.points?.length !== 4) fail('DTZ writing tasks have exactly four content points');
    if (set.subjectLine) fail('DTZ writing tasks have no subject line');
    if (set.examChoice !== true || set.words?.recommended !== true) fail('DTZ writing tasks need "examChoice": true and "words.recommended": true');
    if (/^Betreff/i.test(String(set.model?.text))) fail('DTZ model answers start with the greeting, not with "Betreff"');
    if (!(Array.isArray(set.checklist) && set.checklist.some(item => /numaralamadım/.test(item?.tr || '')))) fail('DTZ checklist needs the item about not numbering the points (connected text)');
  }
  const w = set.words || {};
  if (!(Number.isInteger(w.min) && Number.isInteger(w.target) && Number.isInteger(w.max) && w.min > 0 && w.min <= w.target && w.target <= w.max)) fail('"words" needs min <= target <= max');
  const list = Array.isArray(set.checklist) ? set.checklist : [];
  if (list.length < 5 || !list.every(item => CRITERIA.includes(item?.criterion) && text(item.tr))) fail(`"checklist" needs at least 5 items with criterion (${CRITERIA.join(', ')}) and tr`);
  for (const c of CRITERIA) if (!list.some(item => item?.criterion === c)) fail(`"checklist" has no item for ${c}`);
  const groups = Array.isArray(set.redemittel) ? set.redemittel : [];
  if (groups.length < 3 || !groups.every(g => text(g?.group) && Array.isArray(g.items) && g.items.length && g.items.every(i => text(i?.de) && text(i?.tr)))) fail('"redemittel" needs at least 3 groups of { de, tr } items');
  if (!text(set.model?.text)) fail('"model.text" missing');
  else {
    const n = countWords(set.model.text);
    if (n < w.min || n > w.max) fail(`model answer has ${n} words, expected ${w.min}–${w.max}`);
  }
  if (!Array.isArray(set.model?.notes) || !set.model.notes.length || !set.model.notes.every(text)) fail('"model.notes" needs at least one note (Turkish)');
}

// Chart (TestDaF digital Aufgabe 2, js/writing-task.js): bar or line chart drawn as SVG with a table under "Tabloyu göster",
// or a table. Data are invented and must say so ("Quelle: fiktive Daten"). Category labels stay short (they sit beside the bars).
function checkChart(chart, fail) {
  const text = value => typeof value === 'string' && value.trim();
  if (!['bar', 'line', 'table'].includes(chart?.type)) { fail('"chart.type" must be bar, line or table'); return; }
  if (!text(chart.title) || (chart.unit !== undefined && !text(chart.unit))) fail('"chart" needs a title (unit optional)');
  if (chart.source !== 'Quelle: fiktive Daten') fail('"chart.source" must be "Quelle: fiktive Daten" (invented data)');
  if (chart.type === 'table') {
    const columns = chart.columns;
    if (!(Array.isArray(columns) && columns.length >= 2 && columns.every(text))) fail('table chart needs at least two "columns"');
    if (!(Array.isArray(chart.rows) && chart.rows.length >= 3 && chart.rows.every(row => Array.isArray(row) && row.length === columns?.length && row.every(text)))) fail('table chart needs at least three "rows" with one cell per column');
    return;
  }
  const cats = chart.categories;
  if (!(Array.isArray(cats) && cats.length >= 3 && cats.length <= 10 && cats.every(c => text(c) && c.length <= 18))) fail('chart "categories" needs 3–10 labels of at most 18 characters');
  if (!text(chart.categoryLabel)) fail('chart needs "categoryLabel" (first column of the table)');
  if (!(Array.isArray(chart.series) && chart.series.length >= 1 && chart.series.length <= 2 && chart.series.every(s => text(s?.name) && Array.isArray(s.values) && s.values.length === cats?.length && s.values.every(v => typeof v === 'number' && v >= 0)))) fail('chart needs one or two "series" { name, values } with one value per category');
}

// Form doldurma (kind "form", Goethe A1 Schreiben Teil 1; js/form-task.js): durum metni, görev, form satırları.
// Boşluklar 1'den başlayıp sırayla numaralı; her biri ya kabul edilen cevaplar (accept) ya da seçenekler + cevap içerir,
// dayanağı (evidence) durum metninde bir kez geçer ve çakışmaz, Türkçe açıklaması en az 40 karakter.
function checkForm(set, fail, teil, section) {
  const text = value => typeof value === 'string' && value.trim();
  for (const key of ['title', 'situation', 'task']) if (!text(set[key])) fail(`"${key}" missing`);
  // cards (telc A2): documents beside the text, { title, rows: [[label, value], …] }; evidence may be in a card value.
  const cards = set.cards === undefined ? [] : set.cards;
  if (!Array.isArray(cards) || !cards.every(card => text(card?.title) && Array.isArray(card.rows) && card.rows.length >= 2
    && card.rows.every(row => Array.isArray(row) && row.length === 2 && row.every(text)))) fail('"cards" must be a list of { title, rows: [[label, value], …] }');
  if (set.sharedMinutes !== undefined && !(Number.isInteger(set.sharedMinutes) && set.sharedMinutes > set.minutes)) fail('"sharedMinutes" must be an integer above "minutes"');
  if (set.sharedWith !== undefined && !(['lesen', 'aufgaben'].includes(set.sharedWith) && set.sharedMinutes)) fail('"sharedWith" must be "lesen" or "aufgaben" and needs "sharedMinutes"');
  // telc A2 (Übungstest 1): the details come from a short text and a document (ID card, bank card); Lesen + Schreiben 50 minutes.
  if (set.exam === 'telc' && set.level === 'a2' && (!cards.length || set.sharedMinutes !== 50 || set.sharedWith !== 'lesen')) fail('telc A2 Teil 1 needs "cards", "sharedMinutes": 50 and "sharedWith": "lesen"');
  const sources = [String(set.situation), ...(Array.isArray(cards) ? cards.flatMap(card => (card.rows || []).map(row => String(row?.[1] ?? ''))) : [])];
  const rows = Array.isArray(set.form?.rows) ? set.form.rows : [];
  if (!text(set.form?.title) || rows.length < 5) { fail('"form" needs a title and rows'); return; }
  const blanks = rows.filter(row => row.number !== undefined);
  blanks.forEach((row, i) => { if (row.number !== i + 1) fail(`blank numbers must be 1, 2, 3 …; found ${row.number}`); });
  // ÖSD A1 (Modellsatz SA 2026/08): 9 fields with 10 solutions (5 written, 3 single ticks of two boxes, 1 multiple tick of four
  // boxes with two right), the first written field is the first name (strict: case and ß/ss only); 5 minutes of 20 for both
  // Aufgaben; 10 solutions → 5 points (teil.official). Elsewhere a form has 5 blanks.
  const oesdA1 = set.exam === 'oesd' && set.level === 'a1';
  const solutions = blanks.reduce((sum, row) => sum + (row.multiple ? (row.answer?.length || 0) : 1), 0);
  if (oesdA1) {
    if (set.teil !== 1 || set.minutes !== 5 || set.sharedMinutes !== 20 || set.sharedWith !== 'aufgaben') fail('ÖSD A1 form: Aufgabe 1, minutes 5, sharedMinutes 20, sharedWith "aufgaben"');
    if (blanks.length !== 9 || solutions !== 10) fail(`ÖSD A1 form needs 9 fields with 10 solutions (found ${blanks.length} / ${solutions})`);
    if (blanks.filter(row => row.multiple).length !== 1) fail('ÖSD A1 form needs exactly one multiple-tick field');
    if (blanks.filter(row => row.choices && !row.multiple).length !== 3 || !blanks.filter(row => row.choices && !row.multiple).every(row => row.choices.length === 2)) fail('ÖSD A1 form needs three single-tick fields with two boxes each');
    if (!blanks[0]?.strict || blanks.filter(row => row.strict).length !== 1) fail('ÖSD A1 form: the first field (first name) and only it is "strict"');
    // Written fields: the name is strict, the birth date a "date", a month a "month", a number exact (digits or number word),
    // every other written field takes "typos" (official: spelling does not count while the meaning is clear).
    const isNumber = row => (row.accept || []).some(a => /^\d+$/.test(a));
    for (const row of blanks.filter(row => !row.choices && !row.strict)) {
      if (!row.date && !row.month && !isNumber(row) && !row.typos) fail(`ÖSD A1 form field ${row.number} (${row.label}): needs "typos", "date" or "month"`);
      if (isNumber(row) && row.typos) fail(`ÖSD A1 form field ${row.number} (${row.label}): a number field takes no "typos"`);
    }
    if (!blanks.some(row => row.date && /Geburtsdatum/.test(row.label))) fail('ÖSD A1 form needs the birth date as a "date" field');
    // A sentence starting with "Sie" (they / she) reads like the polite "Sie"; the situation names the person instead.
    if (/(^|[.!?] )Sie /.test(set.situation || '')) fail('ÖSD A1 form situation: no sentence starting with "Sie" (name the person or "Die Familie")');
  } else if (blanks.length !== 5) fail(`form needs 5 blanks, found ${blanks.length}`);
  if (teil?.official) {
    const steps = Array.isArray(teil.official.steps) ? teil.official.steps : [];
    const ok = steps.length >= 2 && steps.every(step => Array.isArray(step) && step.length === 2 && step.every(Number.isInteger))
      && steps.every((step, i) => !i || (step[0] < steps[i - 1][0] && step[1] < steps[i - 1][1]))
      && steps[0][1] === teil.official.max && steps.at(-1)[0] === 0 && steps.at(-1)[1] === 0 && steps[0][0] === solutions;
    if (!ok) fail(`official points: steps must fall from [${solutions} solutions, ${teil.official.max}] to [0, 0]`);
    if (!(section?.officialPass?.min > 0 && section.officialPass.max > section.officialPass.min)) fail('official points need the subtest pass mark ("officialPass" on the section)');
  }
  if (rows.filter(row => row.example).length !== 1) fail('form needs exactly one example row (0)');
  const spans = [];
  for (const row of rows) {
    if (!text(row.label)) fail('every row needs a label');
    if (row.number === undefined) { if (!text(row.value)) fail(`row "${row.label}" needs a value or a number`); continue; }
    const label = `blank ${row.number}`;
    if (row.strict !== undefined && (row.strict !== true || row.choices)) fail(`${label}: "strict" must be true on a written field`);
    // typos: one wrong letter counts as "right, but spelled …" also in short words (ÖSD: spelling does not count if the meaning
    // is clear); date: "YYYY-MM-DD", every common way of writing it counts; month: 1–12, its name or abbreviation (accept[0] is shown).
    if (row.typos !== undefined && (row.typos !== true || row.choices || row.strict || row.date || row.month)) fail(`${label}: "typos" must be true on a plain written field`);
    if (row.date !== undefined && !(typeof row.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date) && !isNaN(Date.parse(row.date)))) fail(`${label}: "date" must be "YYYY-MM-DD"`);
    if (row.month !== undefined && !(Number.isInteger(row.month) && row.month >= 1 && row.month <= 12)) fail(`${label}: "month" must be 1–12`);
    if (row.multiple !== undefined) {
      // Multiple ticks: exactly four boxes, two of them right; one wrong tick makes the field 0 (the explanation says so).
      const ok = row.multiple === true && Array.isArray(row.choices) && row.choices.length === 4 && row.choices.every(text) && new Set(row.choices).size === 4
        && Array.isArray(row.answer) && row.answer.length === 2 && new Set(row.answer).size === 2 && row.answer.every(a => row.choices.includes(a));
      if (!ok) fail(`${label}: a multiple-tick field needs exactly 4 "choices" and 2 different right ones in "answer"`);
      if (!/yanlış/.test(row.explanation || '') || !/0/.test(row.explanation || '')) fail(`${label}: the explanation must state the rule (one wrong tick = 0)`);
    } else if (row.choices) {
      if (!Array.isArray(row.choices) || row.choices.length < 2 || !row.choices.every(text) || !row.choices.includes(row.answer)) fail(`${label}: "choices" (2+) must include "answer"`);
    } else if (!Array.isArray(row.accept) || !row.accept.length || !row.accept.every(text)) fail(`${label}: "accept" needs at least one answer`);
    if (!Array.isArray(row.evidence) || !row.evidence.length) fail(`${label}: "evidence" missing`);
    for (const quote of row.evidence || []) {
      const hits = sources.flatMap((source, src) => { const found = []; for (let at = source.indexOf(quote); at >= 0; at = source.indexOf(quote, at + 1)) found.push({ src, at }); return found; });
      if (hits.length !== 1) { fail(`${label}: evidence "${quote}" must occur exactly once in "situation" and the cards`); continue; }
      const { src, at } = hits[0];
      if (spans.some(s => s.src === src && at < s.end && at + quote.length > s.at)) fail(`${label}: evidence "${quote}" overlaps another blank`);
      spans.push({ src, at, end: at + quote.length });
    }
    if (!text(row.explanation) || row.explanation.length < 40) fail(`${label}: Turkish "explanation" needs at least 40 characters`);
  }
}

for (const exam of data.exams) for (const level of exam.levels || []) for (const section of level.sections) {
  section.teile.forEach((teil, index) => {
    for (const entry of teil.exercises || []) {
      if (!entry?.set) continue;
      const teilNo = index + 1;
      const path = `data/exams/${exam.id}/${level.id}/${section.id}/teil-${teilNo}/${entry.set}.json`;
      if (!path.includes(only)) continue;
      const fail = message => errors.push(`${path}: ${message}`);
      if (!fs.existsSync(path)) { fail('file missing'); continue; }
      let set;
      try { set = JSON.parse(fs.readFileSync(path, 'utf8')); } catch (error) { fail(`invalid JSON (${error.message})`); continue; }
      sets++;

      const expect = { exam: exam.id, level: level.id, section: section.id, teil: teilNo, set: entry.set };
      for (const [key, value] of Object.entries(expect)) if (set[key] !== value) fail(`"${key}" is ${JSON.stringify(set[key])}, expected ${JSON.stringify(value)}`);
      if (!(set.minutes > 0)) fail('"minutes" must be a positive number');
      // Schreiben (kind "writing"): a task, a word target, a checklist, Redemittel and a model answer; no questions.
      // "instructions" is optional there (Goethe B1 Teil 2 has only the task line).
      if (section.id === 'schreiben') { if (set.kind === 'form') checkForm(set, fail, teil, section); else checkWriting(set, fail); writings++; continue; }
      if (!set.instructions) fail('"instructions" missing');
      if (set.reuseLabels !== undefined && set.reuseLabels !== true) fail('"reuseLabels" must be true or left out');
      if (!Array.isArray(set.groups) || !set.groups.length) { fail('"groups" missing'); continue; }
      // ÖSD Zertifikat A2 Lesen (Modellsatz ZA2): 30 minutes for both Aufgaben (sharedMinutes 30). Aufgabe 1: 10 headings A–K,
      // 5 short newspaper texts with a source line, no example, no reuse note; Aufgabe 2: one article, example + 5 A/B/C.
      if (set.exam === 'oesd' && set.level === 'a2' && section.id === 'lesen') {
        const group = set.groups[0] || {}, qs = group.questions || [];
        if (set.groups.length !== 1 || set.sharedMinutes !== 30 || set.reuseLabels) fail('ÖSD A2 Lesen: one group, "sharedMinutes": 30, no "reuseLabels"');
        if (set.teil === 1) {
          const heads = (group.texts || []).filter(t => t.label).map(t => t.label).join('');
          const texts = (group.texts || []).filter(t => !t.label);
          if (heads !== 'ABCDEFGHIK' || texts.length !== 5 || qs.length !== 5 || !qs.every(q => q.type === 'zuordnung' && !q.example)) fail('ÖSD A2 Aufgabe 1: headings A–K (no J), 5 texts, 5 matching questions without example');
          if (!texts.every(t => /^\[aus einer .+\]$/.test(t.byline || ''))) fail('ÖSD A2 Aufgabe 1: every text needs a source line "[aus einer … Zeitung]"');
          if (new Set(qs.map(q => q.answer)).size !== 5) fail('ÖSD A2 Aufgabe 1: five different headings are correct');
        } else if (set.teil === 2) {
          if ((group.texts || []).length !== 1 || qs.length !== 6 || !qs[0]?.example || !qs.every(q => q.type === 'abc' && Object.keys(q.options || {}).join('') === 'abc')) fail('ÖSD A2 Aufgabe 2: one article, example + 5 A/B/C questions');
        }
      }

      // pictures (ÖSD A1 Aufgabe 3): Bild 1, 2 … with a short German description and a simple SVG drawing
      // (only the elements and attributes js/html.js sanitizeSvg keeps; no text, links, scripts or styles).
      set.groups.forEach((group, g) => {
        if (group.pictures === undefined) return;
        const list = Array.isArray(group.pictures) ? group.pictures : [];
        if (list.length < 2 || list.some((picture, i) => picture?.label !== String(i + 1))) fail(`group ${g + 1}: pictures must be labelled 1, 2, 3 …`);
        for (const picture of list) {
          if (!(typeof picture?.alt === 'string' && picture.alt.trim().length >= 6)) fail(`group ${g + 1}: picture ${picture?.label} needs a German "alt" description`);
          const svg = String(picture?.svg || '');
          if (!svg.trim()) fail(`group ${g + 1}: picture ${picture?.label} has no "svg"`);
          for (const [, tag] of svg.matchAll(/<\/?([a-zA-Z]+)/g)) if (!['g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'].includes(tag)) fail(`group ${g + 1}: picture ${picture?.label} uses <${tag}>`);
          if (/\son\w+\s*=|href|url\(|javascript:|<!|&|style|class=/i.test(svg)) fail(`group ${g + 1}: picture ${picture?.label} contains content that is not allowed`);
        }
      });
      // ÖSD Zertifikat A1 Lesen (Modellsatz ZA1): 25 minutes for three Aufgaben (sharedMinutes 25, sharedParts 3), 16 items, 30 points.
      // Aufgabe 1: situations A–E, ads 1–6 (one too many); Aufgabe 2: three ads, two JA/NEIN questions each (1–6);
      // Aufgabe 3: short texts A–E, pictures 1–6 (one too many). No examples, no reuse note.
      if (set.exam === 'oesd' && set.level === 'a1' && section.id === 'lesen') {
        const qs = set.groups.flatMap(group => group.questions || []);
        if (set.sharedMinutes !== 25 || set.sharedParts !== 3 || set.reuseLabels || qs.some(q => q.example)) fail('ÖSD A1 Lesen: "sharedMinutes": 25, "sharedParts": 3, no example, no "reuseLabels"');
        const letters = qs.map(q => q.label).join('');
        if (set.teil === 1) {
          const group = set.groups[0] || {};
          const ads = (group.texts || []).map(t => t.label).join('');
          if (set.groups.length !== 1 || ads !== '123456' || qs.length !== 5 || letters !== 'ABCDE' || !qs.every(q => q.type === 'zuordnung') || group.none !== false) fail('ÖSD A1 Aufgabe 1: one group, ads 1–6, situations A–E (zuordnung, "none": false)');
          if (new Set(qs.map(q => q.answer)).size !== 5) fail('ÖSD A1 Aufgabe 1: five different ads are correct (one ad is left over)');
        } else if (set.teil === 2) {
          if (set.groups.length !== 3 || !set.groups.every(group => (group.texts || []).length === 1 && (group.questions || []).length === 2) || !qs.every(q => q.type === 'ja-nein') || letters) fail('ÖSD A1 Aufgabe 2: three ads, two JA/NEIN questions each');
          const ja = qs.filter(q => q.answer === 'ja').length;
          if (ja < 2 || ja > 4) fail('ÖSD A1 Aufgabe 2: two to four JA answers');
        } else if (set.teil === 3) {
          const group = set.groups[0] || {};
          const texts = (group.texts || []).map(t => t.label).join('');
          if (set.groups.length !== 1 || texts !== 'ABCDE' || (group.pictures || []).length !== 6 || qs.length !== 5 || letters !== 'ABCDE' || !qs.every(q => q.type === 'zuordnung')) fail('ÖSD A1 Aufgabe 3: one group, texts A–E, six pictures, five matching questions A–E');
          if (new Set(qs.map(q => q.answer)).size !== 5) fail('ÖSD A1 Aufgabe 3: five different pictures are correct (one picture is left over)');
        }
      }

      const numbers = [];
      const answers = {};
      const report = [];
      set.groups.forEach((group, g) => {
        const where = `group ${g + 1}`;
        if (!Array.isArray(group.texts) || !group.texts.length) fail(`${where}: no texts`);
        if (!Array.isArray(group.questions) || !group.questions.length) fail(`${where}: no questions`);
        const ids = new Set();
        for (const text of group.texts || []) {
          if (!text.id || ids.has(text.id)) fail(`${where}: text id missing or repeated (${text.id})`);
          ids.add(text.id);
          const cells = rows => Array.isArray(rows) && rows.length && rows.every(row => Array.isArray(row) && row.length >= 2 && row.every(cell => typeof cell === 'string' && cell.trim()));
          const valid = p => (typeof p === 'string' && p.trim()) || (p && typeof p === 'object' && ((typeof p.heading === 'string' && p.heading.trim()) || cells(p.rows)));
          if (!Array.isArray(text.paragraphs) || !text.paragraphs.some(p => typeof p === 'string' || p?.rows) || !text.paragraphs.every(valid)) fail(`${where}: text ${text.id} needs paragraphs (text, { heading } or { rows: [[…, …]] })`);
        }
        // "margin" (ÖSD B2 Aufgabe 3): one line per paragraph; a gap, if any, ends the line; lettered examples {{a=…}} only here.
        const lines = (group.texts || []).flatMap(text => (text.paragraphs || []).filter(p => typeof p === 'string'));
        if (group.layout === 'margin') {
          for (const line of lines) {
            const marks = line.match(/\{\{[^}]*\}\}/g) || [];
            if (marks.length > 1 || (marks.length === 1 && !/\{\{(\d+|[a-z]=[^}]+)\}\}$/.test(line))) fail(`${where}: a margin line has at most one gap, at its end: "${line}"`);
          }
          // A cut-off line ends inside a word; punctuation right after that word belongs to the missing part, i.e. to the
          // answer (ZB2 Modellsatz: solution "ie,"). When the next line starts a new sentence (a capitalised function word)
          // or the text ends, the answer must end with . ! ? : or ; (commas inside a sentence are checked by hand).
          lines.forEach((line, i) => {
            // {{7}} (answer in the question) or a filled example {{a=ro:}}
            const gap = line.match(/\{\{(\d+|[a-z])(?:=([^}]+))?\}\}$/);
            if (!gap) return;
            const answer = gap[2] ?? String((group.questions || []).find(q => String(q.number) === gap[1])?.answer || '');
            const next = lines[i + 1];
            const first = next === undefined ? '' : next.split(/\s+/)[0];
            if ((next === undefined || SENTENCE_START.has(first)) && !/[.!?:;]$/.test(answer)) fail(`${where}: gap ${gap[1]}: ${next === undefined ? 'the text ends' : `"${first}" starts a new sentence`} – the answer "${answer}" must end with a full stop (punctuation after the cut word belongs to the answer)`);
          });
        } else if (lines.some(line => /\{\{[a-z]=/.test(line))) fail(`${where}: lettered example gaps {{a=…}} belong to the "margin" layout`);
        if (group.none !== undefined && group.none !== false && (typeof group.none !== 'string' || !group.none.trim() || group.texts.some(text => text.label === group.none))) fail(`${where}: "none" must be false or a short label that is not an ad label`);
        // Gaps {{10}} (Goethe B2 Teil 2): every gap belongs to exactly one question of the group and vice versa.
        const gaps = group.texts.flatMap(text => pieces(text).flatMap(piece => [...piece.value.matchAll(/\{\{(\d+)\}\}/g)].map(m => Number(m[1]))));
        if (gaps.length) {
          const asked = (group.questions || []).filter(q => !q.example).map(q => q.number);
          if (gaps.length !== new Set(gaps).size) fail(`${where}: a gap number appears twice`);
          if (gaps.slice().sort((a, b) => a - b).join() !== asked.slice().sort((a, b) => a - b).join()) fail(`${where}: gaps ${gaps.join(',')} do not match questions ${asked.join(',')}`);
        }
        report.push(group.texts.map(text => `${text.label || text.id}:${words([text.title, ...pieces(text).map(piece => piece.value), ...(text.paragraphs || []).map(p => p?.heading || '')].join(' '))}`).join(' '));

        const spans = {};
        for (const question of group.questions || []) {
          const label = `question ${question.number}`;
          if (!question.example) numbers.push(question.number);
          questions += question.example ? 0 : 1;
          if (!TYPES[question.type]) { fail(`${label}: unknown type ${question.type}`); continue; }
          if (question.type === 'zuordnung' && !group.pictures && group.texts.filter(text => text.label).length < 2) fail(`${where}: zuordnung needs labelled texts to choose from`);
          // label: the letter printed on the paper instead of the number (ÖSD A1: Situation A–E, Text A–E).
          if (question.label !== undefined && !/^[A-Z]$/.test(question.label)) fail(`${label}: "label" must be one capital letter`);
          // a/b/c, or a/b/c/d for four-option gaps (Goethe C1 Teil 1)
          if (question.type === 'abc' && !['a,b,c', 'a,b,c,d'].includes(Object.keys(question.options || {}).join())) fail(`${label}: options must be a, b, c (or a, b, c, d)`);
          if (question.type === 'fehlerauswahl') {
            const keys = Object.keys(question.options || {});
            if (keys.join() !== 'abcdefghijklmnopqrstuvwxyz'.slice(0, keys.length).split('').join() || keys.length < 6) fail(`${label}: summary sentences must be a, b, c … (at least 6)`);
            if (!Array.isArray(question.answer) || question.answer.length !== 3 || new Set(question.answer).size !== 3) fail(`${label}: answer must list three different wrong sentences`);
            if ((question.breaks || []).some(key => !keys.includes(key))) fail(`${label}: breaks must be sentence letters`);
          }
          if (question.type === 'luecke') {
            const list = TYPES.luecke(question);
            if (!list.every(value => typeof value === 'string' && value.trim() && value === value.trim() && value.length <= 40)) fail(`${label}: answer and accept must be non-empty words (at most 40 characters)`);
            if (new Set(list.map(fillKey)).size !== list.length) fail(`${label}: accept repeats an answer (case and ß/ss do not count)`);
            if (question.accept !== undefined && !Array.isArray(question.accept)) fail(`${label}: accept must be a list`);
            const gap = group.texts.some(text => pieces(text).some(piece => piece.value.includes(`{{${question.number}}}`)));
            if (!question.example && !gap) fail(`${label}: no gap {{${question.number}}} in the text`);
          }
          if (question.type === 'reihenfolge' && !(Array.isArray(question.options) && question.options.length >= 3)) fail(`${label}: positions must be a list of at least three numbers`);
          if (![].concat(question.answer).every(value => TYPES[question.type](question, group).includes(value))) fail(`${label}: answer ${JSON.stringify(question.answer)} is not an option`);
          if (!question.explanation || question.explanation.length < 40) fail(`${label}: explanation missing or too short`);
          if (!question.example && question.type !== 'luecke') [].concat(question.answer).forEach(value => { answers[value] = (answers[value] || 0) + 1; });
          const evidence = question.evidence || [];
          // A typed gap is its own evidence: the explanation names the word and its trigger.
          if (!evidence.length && question.type !== 'luecke' && !(question.type === 'zuordnung' && question.answer === (group.none || '0'))) fail(`${label}: evidence missing`);
          for (const item of evidence) {
            const text = group.texts.find(entry => entry.id === item.text);
            if (!text) { fail(`${label}: evidence points to unknown text ${item.text}`); continue; }
            if (item.quote.includes('{{') || item.quote.includes('}}')) { fail(`${label}: a quote must not contain a gap marker`); continue; }
            const hits = pieces(text).flatMap(({ key: p, value }) => {
              const found = [];
              for (let at = value.indexOf(item.quote); at >= 0; at = value.indexOf(item.quote, at + 1)) found.push({ p, at });
              return found;
            });
            if (hits.length !== 1) { fail(`${label}: quote found ${hits.length}× in ${item.text}: "${item.quote}"`); continue; }
            const span = { ...hits[0], end: hits[0].at + item.quote.length, label };
            const list = spans[item.text] ||= [];
            const overlap = list.find(other => other.p === span.p && other.at < span.end && span.at < other.end);
            if (overlap) fail(`${label}: quote overlaps the quote of ${overlap.label}`);
            list.push(span);
          }
        }
      });
      // Text ids become element ids on the page, so they must be unique in the whole set (Goethe A1 Teil 2 has two texts per group).
      const textIds = set.groups.flatMap(group => (group.texts || []).map(text => text.id));
      if (textIds.length !== new Set(textIds).size) fail('a text id appears in more than one group');
      const examples = set.groups.flatMap(group => group.questions).filter(question => question.example);
      // One example numbered 0, or two numbered "01" and "02" (TestDaF).
      const exampleNumbers = examples.map(question => String(question.number)).join();
      if (examples.length && !['0', '01', '01,02'].includes(exampleNumbers)) fail(`examples must be 0, or "01" and "02" (found ${exampleNumbers})`);
      const real = numbers;
      if (real.some((n, i) => i && n !== real[i - 1] + 1)) fail(`numbers are not consecutive: ${real.join(',')}`);
      // teil.official (ÖSD Lesen): the official conversion table, highest step first, down to [0, 0]; its first step
      // cannot need more right answers than the set has, and its points are the maximum.
      if (teil.official) {
        const steps = Array.isArray(teil.official.steps) ? teil.official.steps : [];
        const ok = steps.length >= 2 && steps.every(step => Array.isArray(step) && step.length === 2 && step.every(Number.isInteger))
          && steps.every((step, i) => !i || (step[0] < steps[i - 1][0] && step[1] < steps[i - 1][1]))
          && steps[0][1] === teil.official.max && steps.at(-1)[0] === 0 && steps.at(-1)[1] === 0 && steps[0][0] <= real.length;
        if (!ok) fail(`official points: steps must fall from [≤ ${real.length} right, ${teil.official.max}] to [0, 0]`);
        if (!(section.officialPass?.min > 0 && section.officialPass.max > section.officialPass.min)) fail('official points need the subtest pass mark ("officialPass" on the section)');
      }
      console.log(`${path.padEnd(48)} ${String(real.length).padStart(2)} Aufgaben | Lösungen ${Object.entries(answers).sort().map(([k, v]) => `${k}×${v}`).join(' ')} | Wörter ${report.join(' / ')}`);
    }
  });
}

if (oesdC1Conclusions.length) {
  const many = [...new Set(oesdC1Conclusions)].filter(c => oesdC1Conclusions.filter(x => x === c).length > 2);
  if (many.length || oesdC1Conclusions.some(c => !['dafür', 'dagegen', 'bedingt', 'positiv', 'kritisch'].includes(c))) errors.push(`ÖSD C1 Aufgabe 2 conclusions: at most two sets each of dafür, dagegen, bedingt, positiv, kritisch (found ${oesdC1Conclusions.join(', ')})`);
}
if (telcC1Stances.length) {
  const count = stance => telcC1Stances.filter(s => s === stance).length;
  if (count('dafür') < 2 || count('dagegen') < 2 || count('bedingt') < 1) errors.push(`telc C1 model answers: need at least 2 dafür, 2 dagegen and 1 bedingt (found ${telcC1Stances.join(', ')})`);
}

if (testdafStances.length) {
  const count = stance => testdafStances.filter(s => s === stance).length;
  if (count('dafür') < 2 || count('dagegen') < 2 || count('bedingt') < 1) errors.push(`TestDaF digital Aufgabe 1 model answers: need at least 2 dafür, 2 dagegen and 1 bedingt (found ${testdafStances.join(', ')})`);
}

if (testdafPaperStances.length) {
  const count = (list, x) => list.filter(s => s === x).length;
  if (count(testdafPaperStances, 'dafür') < 2 || count(testdafPaperStances, 'dagegen') < 2 || count(testdafPaperStances, 'bedingt') < 1) errors.push(`paper TestDaF model answers: need at least 2 dafür, 2 dagegen and 1 bedingt (found ${testdafPaperStances.join(', ')})`);
  if (count(testdafPaperFormats, 'zwei') < 3 || count(testdafPaperFormats, 'eine') < 2) errors.push(`paper TestDaF: need 3 tasks with two statements and 2 with one opinion (found ${testdafPaperFormats.join(', ')})`);
}

if (errors.length) {
  console.error(`\nFAIL: ${errors.length} problem(s)\n` + errors.map(error => ' - ' + error).join('\n'));
  process.exit(1);
}
console.log(`\nPASS: ${sets} sets, ${questions} questions, ${writings} writing tasks`);
