// Schreiben (sınav hazırlığı): bir yazma görevi (data/exams/<sınav>/<seviye>/schreiben/teil-<n>/<set>.json).
// js/exams.js bir Schreiben seti açılınca render() çağırır (#exams/goethe/b1/schreiben/1/set-1). Biçim: docs/sinav-setleri.md.
// Görev, canlı kelime sayacı, kendi kendini kontrol listesi, Redemittel; gönderince örnek cevap (Musterlösung) açılır.
// Taslak sadece bu cihazda durur (localStorage baWriting:<sınav>-<seviye>-<teil>-<set>).
// Gönderim 'ba:writing-submitted' olayıyla js/account/session.js'e gider: giriş yapmış ve onaylı öğrencinin metni
// users/{uid}/writings'e kaydedilir. session.js her adımı 'ba:writing-status' olayıyla geri bildirir (kaydedildi, yapay zekâ
// kontrol ediyor, sonuç): yapay zekâ geri bildirimi aynı sayfada, metnin içinde işaretli görünür (js/account/writing-feedback.js),
// ardından örnek cevap açılır. "Düzeltilmiş hâlini yaz" yeni bir deneme gönderir (revisionOf). Kontrol yapılamazsa
// (16 yaş altı onaysız, günlük sınır, hata) öğretmen geri bildirim yazar. Ziyaretçide Firebase hiç yüklenmez, metin gönderilmez.
// Arayüz metinleri js/app.js'te (wt…); kontrol listesi, kalıpların açıklaması ve notlar Türkçe.
(() => {
  'use strict';

  const t = key => window.BA?.t ? window.BA.t(key) : key;
  const fill = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  const lang = () => window.BA?.lang || 'tr';
  const esc = value => window.baHtml.escapeHtml(value);
  // html-safe-names: status navActions() points pick groups notes head postHtml(set.post) mailHtml(set.mail) adHtml(set.ad) emailHeadHtml(set.emailHead) quotesHtml(set.quotes) context head legend source rows bars grid xLabels lines marks ends
  const MAX_CHARS = 4000; // firestore.rules ile aynı sınır

  // Harf ve rakam dizileri; "-" ya da "'" ile birleşenler tek kelime (B1-Prüfung). scripts/check-exams.mjs aynı kuralı kullanır.
  const countWords = value => (String(value).match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || []).length;
  const CRITERIA = ['aufgabe', 'aufbau', 'sprache'];

  const files = {};   // path -> Promise of the set
  // path -> { text, submitted, checks: {index: bool}, pending, note: {key, type}, savedId, feedback, flags: [index], revisionOf }
  const states = {};
  const PENDING_MS = 90000; // session.js bu sürede cevap vermezse örnek cevap yine açılır
  const navs = {};

  function load(path) {
    files[path] ||= fetch(path, { cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error(response.status); return response.json(); })
      .catch(error => { delete files[path]; throw error; });
    return files[path];
  }

  const draftKey = set => `baWriting:${set.exam}-${set.level}-${set.teil}-${set.set}`;
  function readDraft(set) {
    try { const value = JSON.parse(localStorage.getItem(draftKey(set)) || 'null'); return typeof value?.text === 'string' ? value.text : ''; }
    catch (_) { return ''; }
  }
  function writeDraft(set, text) {
    try {
      if (text.trim()) localStorage.setItem(draftKey(set), JSON.stringify({ text }));
      else localStorage.removeItem(draftKey(set));
    } catch (_) {}
  }
  const account = () => { try { return localStorage.getItem('baAccount'); } catch (_) { return null; } };

  // Kelime sayacının durumu: kısa / iyi / uzun (göndermeyi engellemez).
  function counterState(set, n) {
    const { min, max, veryShort, zeroBelow, atLeast } = set.words;
    // Goethe A2: resmî ölçütlere göre bu sayının altındaki metin (istenen uzunluğun yarısı) 0 puan alır.
    if (zeroBelow && n > 0 && n < zeroBelow) return { cls: 'is-short is-very-short', key: 'wtCountZero' };
    // words.penalty (ÖSD A2): below {min} words the exam deducts 1–3 points for length (Auswertungsbogen, Textlänge).
    // words.penalty as steps (ÖSD A1): [[from, points] …], e.g. [[20, 1], [15, 2]] = 24–20 words −1, 19–15 words −2.
    if (Array.isArray(set.words.penalty) && n > 0 && n < min) {
      const steps = set.words.penalty;
      const i = steps.findIndex(([from]) => n >= from);
      if (i >= 0) return { cls: 'is-short is-very-short', key: 'wtCountPenaltyPoints', vars: { hi: i ? steps[i - 1][0] - 1 : min - 1, lo: steps[i][0], points: steps[i][1] } };
    }
    if (set.words.penalty === true && n > 0 && n < min) return { cls: 'is-short is-very-short', key: 'wtCountPenalty' };
    // DTZ: 40 kelimenin altındaki metinde Korrektheit ve Wortschatz B1 sayılamıyor (g.a.s.t. SSS).
    if (veryShort && n > 0 && n < veryShort) return { cls: 'is-short is-very-short', key: 'wtCountVeryShort' };
    // words.atLeast (telc B2): "mindestens {min} Wörter" resmî alt sınırdır; altındaki metin için ayrı uyarı.
    if (atLeast && n > 0 && n < min) return { cls: 'is-short is-very-short', key: 'wtCountMinimum' };
    if (n < min) return { cls: 'is-short', key: n === 0 ? atLeast ? 'wtCountAtLeast' : (set.words.recommended ? 'wtCountRecommended' : 'wtCountTarget') : 'wtCountShort' };
    if (n <= max) return { cls: 'is-ok', key: 'wtCountOk' };
    return { cls: 'is-long', key: 'wtCountLong' };
  }

  // Görev: durum, (forum görevlerinde) Gästebuch'taki görüş, görev cümlesi, varsa içerik maddeleri ve yönerge.
  function postHtml(post) {
    if (!post) return '';
    const head = [post.author, post.time].filter(Boolean).map(esc).join(' · ');
    return `<figure class="wt-post">
      ${post.site ? `<p class="wt-post-site">${esc(post.site)} · Gästebuch</p>` : ''}
      <blockquote><p>${esc(post.text)}</p></blockquote>
      <figcaption>${head}</figcaption>
    </figure>`;
  }

  // Gelen e-posta (telc B1 vb.): gönderen, konu ve metin; öğrenci buna cevap yazar.
  // notes (ÖSD C1 Aufgabe 1): the candidate's quick notes on the e-mail (➩ …); the answer takes up all of them.
  function mailHtml(mail) {
    if (!mail) return '';
    const notes = mail.notes?.length ? `<div class="wt-ad-notes"><p class="wt-ad-notes-title">Ihre Notizen:</p><ul class="wt-mail-notes">${mail.notes.map(note => `<li>${esc(note)}</li>`).join('')}</ul></div>` : '';
    return `<figure class="wt-post wt-mail">
      <p class="wt-post-site">${esc(t('wtMailFrom'))}: ${esc(mail.from)}${mail.subject ? ` · ${esc(t('wtMailSubject'))}: ${esc(mail.subject)}` : ''}</p>
      <blockquote><p>${esc(mail.text)}</p></blockquote>
      ${notes}
    </figure>`;
  }

  // İlan (telc B2): başlık, metin, iletişim; öğrenci ilana göre bilgi ister ya da şikâyet eder.
  // notes (ÖSD B2 Aufgabe 1): the candidate's handwritten notes on the advert; the e-mail answers all of them.
  // The label stays German, as on the exam paper.
  function adHtml(ad) {
    if (!ad) return '';
    const notes = ad.notes?.length ? `<div class="wt-ad-notes"><p class="wt-ad-notes-title">Ihre Notizen:</p><ul>${ad.notes.map(note => `<li>${esc(note)}</li>`).join('')}</ul></div>` : '';
    return `<figure class="wt-post wt-ad">
      <p class="wt-ad-title">${esc(ad.title)}</p>
      <blockquote><p>${esc(ad.text)}</p></blockquote>
      ${ad.contact ? `<figcaption>${esc(ad.contact)}</figcaption>` : ''}
      ${notes}
    </figure>`;
  }

  // emailHead (ÖSD B2 Aufgabe 1): recipient and subject as printed on the answer sheet.
  function emailHeadHtml(head) {
    if (!head) return '';
    return `<p class="wt-email-head"><span>An: ${esc(head.to)}</span><span>Betreff: ${esc(head.subject)}</span></p>`;
  }

  // replyStart (ÖSD A2): the opening printed on answer sheet 2 (salutation, thanks, "Zu deinen Fragen:").
  // It is shown above the text box, before the student's text and before the model answer; it never counts as words.
  function replyStartHtml(set, label = true) {
    if (!set.replyStart) return '';
    return `<div class="wt-reply-start" data-wt-reply-start>${label ? `<p class="wt-muted">${esc(t('wtReplyStart'))}</p>` : ''}<p lang="de">${esc(set.replyStart)}</p></div>`;
  }

  // Alıntılar (telc C1 Hochschule): görüşe yön veren iki Zitat; kullanmak zorunlu değil, başka yönler de yazılabilir.
  function quotesHtml(quotes) {
    if (!quotes?.length) return '';
    return `<figure class="wt-post wt-quotes">${quotes.map(quote => `<blockquote><p>${esc(quote)}</p></blockquote>`).join('')}</figure>`;
  }

  // Okuma metni (TestDaF dijital Aufgabe 2): başlık ve paragraflar; öğrenci metin ve grafikten bir soruya göre özet yazar.
  // ÖSD C1 Aufgabe 2 Thema B (kısa gazete makalesi) ve Thema C (Lesen'deki makalenin tamamı): alt başlık (byline) ve ara
  // başlıklar ({ heading }) de olabilir. readingFirst (Thema B): makale resmî modeldeki gibi durum cümlesinin hemen altında.
  function readingHtml(reading) {
    if (!reading) return '';
    return `<figure class="wt-post wt-reading">
      <p class="wt-ad-title">${esc(reading.title)}</p>
      ${reading.byline ? `<p class="wt-reading-byline">${esc(reading.byline)}</p>` : ''}
      ${reading.paragraphs.map(paragraph => typeof paragraph === 'object' ? `<p class="wt-reading-heading">${esc(paragraph.heading)}</p>` : `<p>${esc(paragraph)}</p>`).join('')}
    </figure>`;
  }

  // Grafik (TestDaF dijital Aufgabe 2): veriler set dosyasında (chart), çizim burada. Çubuk (bar) ve çizgi (line) SVG olarak,
  // tablo (table) gerçek <table> olarak çizilir. Renkler css/writing-task.css'teki --ba-* sınıflarından gelir (koyu tema
  // kendiliğinden); her değer sayıyla da yazılır, ikinci seri kesikli çizgi ve kare işaretle ayrılır (sadece renge dayanmaz).
  // Çubuk ve çizgide verilerin tamamı "Tabloyu göster" altında tablo olarak da var (ekran okuyucu ve telefon için).
  const num = value => Number(value).toLocaleString('de-DE', { maximumFractionDigits: 2 });
  function niceMax(max) {
    const raw = max / 4;
    const power = 10 ** Math.floor(Math.log10(raw || 1));
    const step = [1, 2, 2.5, 5, 10].map(f => f * power).find(s => s >= raw) || raw;
    return { step, top: step * Math.ceil(max / step) };
  }
  function barChartHtml(chart) {
    const series = chart.series;
    const W = 300, labelW = 104, x0 = labelW + 6, room = W - x0 - 34;
    const barH = 14, inner = 3, gap = 14;
    const groupH = series.length * barH + (series.length - 1) * inner;
    const H = chart.categories.length * (groupH + gap) - gap + 8;
    const max = Math.max(...series.flatMap(s => s.values));
    const rows = chart.categories.map((label, c) => {
      const top = 4 + c * (groupH + gap);
      const bars = series.map((s, k) => {
        const y = top + k * (barH + inner), w = Math.max(1, s.values[c] / max * room);
        return `<rect class="wt-c-s${k + 1}" x="${Number(x0)}" y="${Number(y)}" width="${Number(w.toFixed(1))}" height="${Number(barH)}" rx="2"></rect>
          <text class="wt-c-value" x="${Number((x0 + w + 4).toFixed(1))}" y="${Number((y + barH - 3).toFixed(1))}">${esc(num(s.values[c]))}</text>`;
      }).join('');
      return `<text class="wt-c-label" x="${Number(labelW)}" y="${Number((top + groupH / 2 + 4).toFixed(1))}" text-anchor="end">${esc(label)}</text>${bars}`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(chart.title)}" focusable="false">
      <line class="wt-c-axis" x1="${Number(x0)}" y1="0" x2="${Number(x0)}" y2="${Number(H)}"></line>${rows}</svg>`;
  }
  function lineChartHtml(chart) {
    const series = chart.series, cats = chart.categories;
    const W = 320, H = 220, left = 34, right = 14, top = 14, bottom = 28;
    const { step, top: yMax } = niceMax(Math.max(...series.flatMap(s => s.values)));
    const x = i => left + (cats.length === 1 ? 0 : i * (W - left - right) / (cats.length - 1));
    const y = v => top + (1 - v / yMax) * (H - top - bottom);
    const every = cats.length > 8 ? 2 : 1;
    const grid = Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step).map(v => `<line class="wt-c-grid" x1="${Number(left)}" y1="${Number(y(v).toFixed(1))}" x2="${Number(W - right)}" y2="${Number(y(v).toFixed(1))}"></line>
      <text class="wt-c-tick" x="${Number(left - 6)}" y="${Number((y(v) + 4).toFixed(1))}" text-anchor="end">${esc(num(v))}</text>`).join('');
    const xLabels = cats.map((label, i) => i % every && i !== cats.length - 1 ? '' : `<text class="wt-c-tick" x="${Number(x(i).toFixed(1))}" y="${Number(H - 10)}" text-anchor="middle">${esc(label)}</text>`).join('');
    const lines = series.map((s, k) => {
      const points = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      const marks = s.values.map((v, i) => k ? `<rect class="wt-c-s${k + 1}" x="${Number((x(i) - 3.5).toFixed(1))}" y="${Number((y(v) - 3.5).toFixed(1))}" width="7" height="7"></rect>`
        : `<circle class="wt-c-s${k + 1}" cx="${Number(x(i).toFixed(1))}" cy="${Number(y(v).toFixed(1))}" r="3.8"></circle>`).join('');
      // İlk ve son değer sayıyla yazılır; ikinci seri çizginin altına, birinci üstüne.
      const ends = [0, s.values.length - 1].map(i => `<text class="wt-c-value" x="${Number(x(i).toFixed(1))}" y="${Number((y(s.values[i]) + (k ? 16 : -8)).toFixed(1))}" text-anchor="${i ? 'end' : 'start'}">${esc(num(s.values[i]))}</text>`).join('');
      return `<polyline class="wt-c-line wt-c-l${k + 1}" points="${points}"></polyline>${marks}${ends}`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(chart.title)}" focusable="false">${grid}${xLabels}${lines}</svg>`;
  }
  function tableHtml(columns, rows) {
    return `<div class="wt-table-wrap"><table class="wt-table">
      <thead><tr>${columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row => `<tr>${row.map((cell, i) => i ? `<td>${esc(cell)}</td>` : `<th scope="row">${esc(cell)}</th>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }
  function chartHtml(chart) {
    if (!chart) return '';
    const head = `<p class="wt-ad-title">${esc(chart.title)}</p>${chart.unit ? `<p class="wt-post-site">${esc(chart.unit)}</p>` : ''}`;
    const source = `<figcaption>${esc(chart.source)}</figcaption>`;
    if (chart.type === 'table') return `<figure class="wt-post wt-chart">${head}${tableHtml(chart.columns, chart.rows)}${source}</figure>`;
    const legend = chart.series.length > 1 ? `<ul class="wt-legend">${chart.series.map((s, k) => `<li><span class="wt-key wt-key-${k + 1}" aria-hidden="true"></span>${esc(s.name)}</li>`).join('')}</ul>` : '';
    const rows = chart.categories.map((label, c) => [label, ...chart.series.map(s => num(s.values[c]))]);
    return `<figure class="wt-post wt-chart">${head}${legend}
      <div class="wt-chart-plot">${chart.type === 'line' ? lineChartHtml(chart) : barChartHtml(chart)}</div>
      <details class="wt-chart-data" lang="${esc(lang())}"><summary>${esc(t('wtChartTable'))}</summary><div lang="de">${tableHtml([chart.categoryLabel, ...chart.series.map(s => s.name)], rows)}</div></details>
      ${source}</figure>`;
  }

  // Resmî zaman notları (kâğıt TestDaF: "Zeit: 60 Minuten", "Zusätzlich 5 Minuten für die Anleitung", Grafik ≤ 20, Argumentation ≤ 40).
  function timingHtml(timing) {
    if (!timing?.length) return '';
    return `<ul class="wt-timing">${timing.map(line => `<li>${esc(line)}</li>`).join('')}</ul>`;
  }

  function taskHtml(set) {
    // choosePoints (telc A2 Teil 2): maddeler anahtar kelime kutularıdır, öğrenci bunlardan birkaçını seçer.
    // ownAspect (telc B2): maddeler cümledir; "3 madde ya da 2 madde + kendi konun" notu çıkar.
    const points = set.points?.length ? `<ul class="wt-points${set.choosePoints && !set.ownAspect ? ' is-keywords' : ''}">${set.points.map(point => `<li>${esc(point)}</li>`).join('')}</ul>` : '';
    const pick = set.choosePoints ? `<p class="wt-muted wt-choice" data-wt-pick>${esc(fill(set.ownAspect ? 'wtChoosePointsOwn' : 'wtChoosePoints', { n: set.choosePoints, total: set.points.length, m: set.choosePoints - 1 }))}</p>` : '';
    const context = set.context ? `<p>${esc(set.context)}</p>` : '';
    // chart (TestDaF dijital Aufgabe 2) ya da charts (kâğıt TestDaF: iki grafik ya da grafik + tablo).
    const charts = set.charts || (set.chart ? [set.chart] : []);
    return `<div class="wt-task" lang="de">
      <p>${esc(set.situation)}</p>
      ${postHtml(set.post)}${mailHtml(set.mail)}${adHtml(set.ad)}${set.quotesFirst ? quotesHtml(set.quotes) : ''}${set.readingFirst ? readingHtml(set.reading) : ''}
      ${context}<p><strong>${esc(set.task)}</strong></p>
      ${points}${set.quotesFirst ? '' : `${set.quotesLead ? `<p>${esc(set.quotesLead)}</p>` : ''}${quotesHtml(set.quotes)}`}${emailHeadHtml(set.emailHead)}
      ${set.instructions ? `<p class="wt-instructions">${esc(set.instructions)}</p>` : ''}
      ${timingHtml(set.timing)}
      ${(set.reading && !set.readingFirst) || charts.length ? `<div class="wt-material">${set.readingFirst ? '' : readingHtml(set.reading)}${charts.map(chartHtml).join('')}</div>` : ''}
    </div>${pick}${set.examChoice ? `<p class="wt-muted wt-choice" data-wt-choice>${esc(t(set.examChoice === 'thema' ? 'wtExamChoiceThema' : set.examChoice === 'thema3' ? 'wtExamChoiceThema3' : 'wtExamChoice'))}</p>` : ''}${set.sharedMinutes ? `<p class="wt-muted wt-choice" data-wt-shared>${esc(fill(set.sharedWith === 'lesen' ? 'wtSharedLesen' : set.sharedWith === 'aufgaben' ? 'wtSharedAufgaben' : 'wtSharedMinutes', { n: set.sharedMinutes }))}${set.anyOrder ? ` ${esc(t('wtAnyOrder'))}` : ''}</p>` : ''}`;
  }

  // Metin alanındaki ipucu, metin türüne göre (data: textType).
  const PLACEHOLDERS = {
    'email-informal': 'Liebe …, / Lieber …,', sms: 'Hallo …,',
    'email-semiformal': 'Liebe Frau …, / Sehr geehrter Herr …,', 'email-formal': 'Sehr geehrte Damen und Herren,',
    forum: 'Ich finde, …', essay: 'Einleitung … / Hauptteil … / Schluss …',
    seminar: 'Zu der Frage, ob …', summary: 'Der Text und die Grafik zeigen, …', grafik: 'Die erste Grafik zeigt, …',
    meinung: 'Ich halte … für …'
  };

  function checklistHtml(set, state) {
    const groups = CRITERIA.map(criterion => {
      const items = set.checklist.map((item, index) => ({ item, index })).filter(({ item }) => item.criterion === criterion);
      if (!items.length) return '';
      return `<li class="wt-crit">${esc(t(`wtCrit_${criterion}`))}</li>` + items.map(({ item, index }) => `<li>
        <input type="checkbox" id="wt-c-${index}" data-wt-check="${index}"${state.checks[index] ? ' checked' : ''}>
        <label for="wt-c-${index}" lang="tr">${esc(item.tr)}</label></li>`).join('');
    }).join('');
    return `<section class="wt-card wt-checklist" aria-labelledby="wtCheckTitle">
      <h3 id="wtCheckTitle">${esc(t('wtCheckTitle'))}</h3>
      <ul class="wt-checks">${groups}</ul>
      <p class="wt-muted">${esc(t('wtCheckNote'))}</p>
    </section>`;
  }

  function redemittelHtml(set) {
    const groups = set.redemittel.map(group => `<dl><dt lang="de">${esc(group.group)}</dt>${group.items.map(item =>
      `<dd><span lang="de">${esc(item.de)}</span> <span class="wt-tr" lang="tr">· ${esc(item.tr)}</span></dd>`).join('')}</dl>`).join('');
    return `<details class="wt-redemittel"><summary>${esc(t('wtRedemittel'))}</summary><div class="wt-rm">${groups}</div></details>`;
  }

  function editorHtml(set, state) {
    const n = countWords(state.text);
    const c = counterState(set, n);
    const who = account();
    const note = who === 'student' ? t('wtNoteStudent') : who === 'teacher' ? t('wtNoteTeacher') : t('wtNoteVisitor');
    return `<div class="wt-grid">
      <section class="wt-card wt-editor" aria-labelledby="wtTextLabel">
        <h3 id="wtTextLabel"><label for="wtText">${esc(t('wtYourText'))}</label></h3>
        ${replyStartHtml(set)}
        <textarea id="wtText" lang="de" spellcheck="false" autocomplete="off" autocapitalize="sentences" maxlength="${MAX_CHARS}"
          aria-describedby="wtCount wtCountState" placeholder="${esc(set.replyStart ? '…' : (set.subjectLine ? 'Betreff: …\n' : '') + (PLACEHOLDERS[set.textType] || (set.register === 'du' ? 'Liebe …, / Lieber …,' : 'Sehr geehrte …,')))}">${esc(state.text)}</textarea>
        <p class="wt-counter"><span id="wtCount" data-wt-count>${esc(fill('wtWords', { n }))}</span>
          <span class="wt-pill ${esc(c.cls)}" id="wtCountState" aria-live="polite" data-wt-state>${esc(fill(c.key, { min: set.words.min, max: set.words.max, target: set.words.target, short: set.words.veryShort, zero: set.words.zeroBelow, ...c.vars }))}</span></p>
        <p class="wt-error" role="alert" data-wt-error hidden></p>
        <p class="wt-muted">${esc(t('wtDraftNote'))}</p>
        <div class="wt-actions"><button class="btn primary" type="button" data-wt-submit>${esc(t('wtSubmit'))}</button></div>
        <p class="wt-muted" data-wt-who>${esc(note)}</p>
        ${state.revisionOf ? `<p class="wt-muted" data-wt-revision>${esc(t('wtReviseNote'))}</p>` : ''}
      </section>
      ${checklistHtml(set, state)}
    </div>
    ${redemittelHtml(set)}`;
  }

  function navActions(path) {
    const nav = navs[path];
    if (nav?.next) {
      return `<a class="btn primary task-next" href="${esc(nav.next.href)}" aria-label="${esc(fill('taskNextLabel', { name: nav.next.label }))}">
        <span class="task-next-text"><span>${esc(t('taskNext'))}</span><small>${esc(nav.next.label)}</small></span> <span aria-hidden="true">→</span></a>`;
    }
    if (nav?.finished) {
      return `<a class="btn primary" href="${esc(nav.finished.sections)}">${esc(t('taskBackToSections'))}</a>
        <a class="btn ghost" href="${esc(nav.finished.teile)}">${esc(t(nav.finished.teileLabel || 'taskBackToTeile'))}</a>`;
    }
    return '';
  }

  function resultHtml(set, state, path) {
    const who = account();
    // Ziyaretçi ve öğretmen: hemen bilgi notu. Öğrenci: js/account/session.js kaydedip notu buraya yazar.
    const note = state.note || { key: 'wtSaving', type: '' };
    const noteType = ['success', 'error'].includes(note.type) ? ` ${note.type}` : '';
    const status = who === 'student' ? `<p class="notice wt-status${esc(noteType)}${state.pending ? ' is-pending' : ''}" role="status" data-wt-status>${esc(t(note.key))}</p>`
      : who === 'teacher' ? `<p class="notice wt-status" role="status" data-wt-status>${esc(t('wtTeacherNotSaved'))}</p>`
      : `<p class="notice wt-status" role="status" data-wt-status>${esc(t('wtVisitorNotSaved'))} <a class="ba-link" href="giris.html">${esc(t('wtLoginLink'))}</a></p>`;
    const notes = set.model.notes.map(note => `<li lang="tr">${esc(note)}</li>`).join('');
    return `<div class="wt-result" tabindex="-1" data-wt-result>
      <div class="wt-saved" id="wtSaved">${status}</div>
      <div class="wt-cols${state.feedback ? ' wt-stack' : ''}">
        <section class="wt-card" aria-labelledby="wtMineTitle">
          <h3 id="wtMineTitle">${esc(fill('wtMine', { n: countWords(state.text) }))}</h3>
          ${state.feedback ? '' : replyStartHtml(set, false)}<div class="wt-text" lang="de" data-wt-mine${state.feedback ? ' hidden' : ''}>${esc(state.text)}</div>
          <div data-wt-ai></div>
        </section>
        ${state.pending ? `<section class="wt-card" aria-labelledby="wtModelTitle" data-wt-model-later>
          <h3 id="wtModelTitle">${esc(t('wtModelTitle'))}</h3>
          <p class="wt-muted">${esc(t('wtModelLater'))}</p>
        </section>` : `<section class="wt-card" aria-labelledby="wtModelTitle" data-wt-model>
          <h3 id="wtModelTitle">${esc(fill('wtModel', { n: countWords(set.model.text) }))}</h3>
          ${replyStartHtml(set, false)}<div class="wt-text" lang="de">${esc(set.model.text)}</div>
          <ul class="wt-notes">${notes}</ul>
          <p class="wt-muted">${esc(t('wtModelNote'))}</p>
        </section>`}
      </div>
      <div class="task-actions">
        ${navActions(path)}
        <button class="btn ${navs[path] ? 'ghost' : 'primary'}" type="button" data-wt-again${state.pending ? ' disabled' : ''}>${esc(t(who === 'student' && state.savedId ? 'wtRevise' : 'wtAgain'))}</button>
      </div>
    </div>`;
  }

  function draw(container, set, path) {
    const state = states[path];
    // words.recommended: sınavda resmî kelime sınırı yok (telc B1, DTZ); hedef sadece öneri.
    const meta = [fill('taskMinutes', { n: set.minutes }), set.words.atLeast ? fill('wtAtLeastMeta', { n: set.words.min }) : fill(set.words.recommended ? 'wtRecommendedMeta' : 'wtTargetMeta', { n: set.words.target })];
    if (lang() !== 'tr') meta.push(t('wtTurkishNote'));
    container.innerHTML = `<div class="task wt${state.submitted ? ' is-submitted' : ''}">
      <div class="task-head"><p class="task-meta">${meta.map(item => `<span>${esc(item)}</span>`).join('')}</p></div>
      ${taskHtml(set)}
      ${state.submitted ? resultHtml(set, state, path) : editorHtml(set, state)}
    </div>`;
    mountFeedback(container, state);
  }

  // Yapay zekâ geri bildirimi: görünümü session.js yükler (window.BAWritingFeedback); ziyaretçide hiç yoktur.
  function mountFeedback(container, state) {
    const box = container.querySelector('[data-wt-ai]');
    const api = window.BAWritingFeedback;
    if (!box || !state.submitted || !state.feedback || !api) return;
    const id = state.savedId;
    box.replaceChildren(api.view({
      text: state.text, feedback: state.feedback, flags: state.flags || [], t,
      onFlag: id ? index => api.flag(id, index).then(() => { state.flags = [...(state.flags || []), index]; }) : null
    }));
  }

  // session.js'ten: { path, key, type, pending, id, feedback }. Durum saklanır; dil değişse de aynı not ve geri bildirim çizilir.
  let mounted = null;
  window.addEventListener('ba:writing-status', event => {
    const d = event.detail || {};
    const state = states[d.path];
    if (!state || !state.submitted) return;
    state.note = { key: d.key, type: d.type };
    state.pending = Boolean(d.pending);
    if (d.id) state.savedId = d.id;
    if (d.feedback) { state.feedback = d.feedback; state.flags = []; }
    const container = mounted;
    if (!container?.isConnected || container.dataset.taskPath !== d.path) return;
    load(d.path).then(set => {
      if (container.dataset.taskPath !== d.path || !state.submitted) return;
      const active = document.activeElement;
      const again = active?.matches?.('[data-wt-again]');
      draw(container, set, d.path);
      if (again) container.querySelector('[data-wt-again]')?.focus({ preventScroll: true });
    });
  });

  function updateCounter(container, set, text) {
    const n = countWords(text);
    const c = counterState(set, n);
    const count = container.querySelector('[data-wt-count]');
    const pill = container.querySelector('[data-wt-state]');
    if (count) count.textContent = fill('wtWords', { n });
    if (pill) {
      const label = fill(c.key, { min: set.words.min, max: set.words.max, target: set.words.target, short: set.words.veryShort, zero: set.words.zeroBelow, ...c.vars });
      pill.className = `wt-pill ${c.cls}`;
      if (pill.textContent !== label) pill.textContent = label; // aria-live: only when the state changes
    }
  }

  function bind(container) {
    if (container.dataset.wtBound) return;
    container.dataset.wtBound = '1';
    const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    container.addEventListener('input', event => {
      if (event.target.id !== 'wtText') return;
      const path = container.dataset.taskPath;
      const state = states[path];
      if (!state) return;
      state.text = event.target.value.slice(0, MAX_CHARS);
      load(path).then(set => { writeDraft(set, state.text); updateCounter(container, set, state.text); });
      const error = container.querySelector('[data-wt-error]');
      if (error && !error.hidden && countWords(state.text)) error.hidden = true;
    });
    container.addEventListener('change', event => {
      const box = event.target.closest('[data-wt-check]');
      const state = states[container.dataset.taskPath];
      if (box && state) state.checks[box.dataset.wtCheck] = box.checked;
    });
    container.addEventListener('click', event => {
      const path = container.dataset.taskPath;
      const state = states[path];
      if (!state) return;
      if (event.target.closest('[data-wt-submit]')) {
        if (!countWords(state.text)) {
          const error = container.querySelector('[data-wt-error]');
          error.textContent = t('wtEmpty');
          error.hidden = false;
          container.querySelector('#wtText')?.focus();
          return;
        }
        load(path).then(set => {
          state.submitted = true;
          // Öğrenci: session.js kaydedip sonucu bildirene kadar "bekliyor"; örnek cevap kontrol bitince açılır.
          const student = account() === 'student';
          state.pending = student;
          state.note = student ? { key: 'wtSaving', type: '' } : null;
          state.feedback = null;
          state.flags = [];
          state.savedId = null;
          const revisionOf = state.revisionOf || null;
          state.revisionOf = null;
          const token = state.token = {};
          if (student) setTimeout(() => {
            if (state.token !== token || !state.pending) return;
            window.dispatchEvent(new CustomEvent('ba:writing-status', { detail: { path, key: 'wtAiTimeout', type: 'error', pending: false } }));
          }, PENDING_MS);
          draw(container, set, path);
          const result = container.querySelector('[data-wt-result]');
          result?.focus({ preventScroll: true });
          result?.scrollIntoView({ behavior: smooth(), block: 'start' });
          window.dispatchEvent(new CustomEvent('ba:writing-submitted', { detail: {
            exam: set.exam, level: set.level, teil: set.teil, set: set.set,
            text: state.text.slice(0, MAX_CHARS), words: Math.min(countWords(state.text), 1000), noteIn: '#wtSaved',
            path, ...(revisionOf ? { revisionOf } : {})
          } }));
        });
      }
      if (event.target.closest('[data-wt-again]')) {
        if (state.pending) return;
        // Kaydedilmiş bir metinden sonra: düzeltilmiş hâl yeni deneme olarak o metne bağlanır.
        state.revisionOf = account() === 'student' && state.savedId ? state.savedId : null;
        state.submitted = false;
        load(path).then(set => {
          draw(container, set, path);
          const area = container.querySelector('#wtText');
          area?.focus({ preventScroll: true });
          area?.scrollIntoView({ behavior: smooth(), block: 'center' });
        });
      }
    });
  }

  // preserve: keep the text and the checks (used when only the interface language changed).
  function render(container, { path, preserve = false, nav = null, official = null } = {}) {
    container.dataset.taskPath = path;
    mounted = container;
    if (nav) navs[path] = nav; else delete navs[path];
    container.innerHTML = `<p class="task-status" role="status">${esc(t('taskLoading'))}</p>`;
    return load(path).then(set => {
      if (!container.isConnected || container.dataset.taskPath !== path) return;
      // Form doldurma (Goethe A1 Teil 1) js/form-task.js'te.
      if (set.kind === 'form') { window.BAFormTask?.render(container, set, { path, preserve, nav, official }); return; }
      if (!preserve || !states[path]) states[path] = { text: readDraft(set), submitted: false, checks: {} };
      draw(container, set, path);
      bind(container);
    }).catch(() => {
      if (!container.isConnected || container.dataset.taskPath !== path) return;
      container.innerHTML = `<p class="task-status" role="alert">${esc(t('taskLoadError'))}</p>
        <button class="btn primary" type="button" data-task-reload>${esc(t('taskReload'))}</button>`;
      container.querySelector('[data-task-reload]').addEventListener('click', () => render(container, { path, preserve: true }));
    });
  }

  window.BAWritingTask = { render, load, countWords };
})();
