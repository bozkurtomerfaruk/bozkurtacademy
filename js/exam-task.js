// Sınav görevleri: plays one exam set (data/exams/<exam>/<level>/<section>/teil-<n>/<set>.json) inside the
// exams page. js/exams.js decides when a set is open (#exams/goethe/b1/lesen/1/set-1) and calls render().
// The file format is described in docs/sinav-setleri.md. Interface texts live in js/app.js (task…).
(() => {
  'use strict';

  const t = key => window.BA?.t ? window.BA.t(key) : key;
  const fill = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  const lang = () => window.BA?.lang || 'tr';
  const esc = value => window.baHtml.escapeHtml(value); // ortak kaçışlayıcı: js/html.js
  // html-safe-names: mark() paragraphs status solution evidence outcome badge prompt note locked options result navActions() also notesHtml() fillResultHtml() fillHtml() picturesHtml(group) officialHtml(path, correct)

  // Answer words stay German in every interface language, as on the exam paper.
  const FIXED_OPTIONS = {
    'richtig-falsch': [['richtig', 'Richtig'], ['falsch', 'Falsch']],
    'ja-nein': [['ja', 'Ja'], ['nein', 'Nein']],
    'ja-nein-nichts': [['ja', 'Ja'], ['nein', 'Nein'], ['nichts', 'Text sagt dazu nichts']],
    'richtig-falsch-nichts': [['richtig', 'Richtig'], ['falsch', 'Falsch'], ['nichts', 'Nicht im Text']]
  };

  const files = {};   // path -> Promise of the set
  const states = {};  // path -> { answers: {number: value}, checked }
  const navs = {};    // path -> what comes after this set, from js/exams.js: { next: {href, label} } or { finished: {sections, teile} }
  // path -> the official points of this part, from js/examsData.js (ÖSD Lesen): { max, steps: [[min correct, points] …], pass: { min, max }, section }
  const officials = {};

  function load(path) {
    files[path] ||= fetch(path, { cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error(response.status); return response.json(); })
      .catch(error => { delete files[path]; throw error; });
    return files[path];
  }

  const questionsOf = set => set.groups.flatMap(group => group.questions.map(question => ({ question, group })));
  const scored = set => questionsOf(set).filter(({ question }) => !question.example);
  // fehlerauswahl (TestDaF digital Aufgabe 7): several wrong sentences are chosen in one summary; each one is a point.
  const multi = question => question.type === 'fehlerauswahl';
  // luecke (ÖSD B2 Aufgabe 3 and 4): a word or word part typed into a gap in the text. As in the ÖSD rules,
  // upper/lower case and ß/ss do not count, umlauts do (a/ä, o/ö, u/ü). A hyphen or punctuation mark at the end
  // ("ent-", "nte.") is optional: in the cut-off text it belongs to the missing part (ÖSD: missing hyphens and
  // punctuation are not mistakes).
  const isFill = question => question.type === 'luecke';
  const fillKey = value => String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('de').replace(/ß/g, 'ss').replace(/[.,;:!?]+$/, '').replace(/-$/, '');
  const accepted = question => [question.answer, ...(question.accept || [])];
  const fillRight = (question, given) => fillKey(given) !== '' && accepted(question).some(value => fillKey(value) === fillKey(given));
  const weight = question => multi(question) ? question.answer.length : 1;
  const points = (question, given) => multi(question)
    ? (Array.isArray(given) ? given.filter(value => question.answer.includes(value)).length : 0)
    : isFill(question) ? (fillRight(question, given) ? 1 : 0)
    : given === question.answer ? 1 : 0;
  const isEmpty = given => given == null || (Array.isArray(given) && !given.length) || (typeof given === 'string' && !given.trim());
  const total = set => scored(set).reduce((sum, { question }) => sum + weight(question), 0);

  function optionsFor(question, group) {
    if (FIXED_OPTIONS[question.type]) return FIXED_OPTIONS[question.type].map(([value, label]) => ({ value, label }));
    // fehlerauswahl: the sentences of a summary, some of them wrong (TestDaF digital Aufgabe 7).
    if (question.type === 'abc' || multi(question)) return Object.entries(question.options).map(([value, label]) => ({ value, label }));
    // reihenfolge: the position numbers a paragraph can take (TestDaF digital Aufgabe 2).
    if (question.type === 'reihenfolge') return question.options.map(value => ({ value: String(value), label: String(value) }));
    // pictures (ÖSD A1 Aufgabe 3): the options are the pictures (Bild 1–6), not the texts.
    if (group.pictures) return group.pictures.map(picture => ({ value: picture.label, label: `Bild ${picture.label}` }));
    // zuordnung: every labelled text of the group (ads a–j, sentences a–h) plus the "no text fits" option
    // (group.none: 0 by default, X at A2, false when there is none, e.g. Goethe B2)
    const options = group.texts.filter(text => text.label).map(text => ({ value: text.label, label: text.label }));
    return group.none === false ? options : [...options, { value: noneOf(group), label: noneOf(group) }];
  }

  const noneOf = group => group.none || '0';
  const pairTitle = (group, label) => group.texts.find(text => text.label === label)?.title || '';

  function answerText(question, group, value) {
    if (isFill(question)) return `„${value}“`;
    if (question.type === 'abc') return `${value}) ${question.options[value]}`;
    if (multi(question)) return [].concat(value).map(item => `„${question.options[item]}“`).join(' · ');
    if (question.type === 'reihenfolge') return `Position ${value}`;
    if (question.type === 'zuordnung') {
      if (group.none !== false && value === noneOf(group)) return `${value.toUpperCase()} (${t('taskNoMatch')})`;
      const picture = group.pictures?.find(item => item.label === value);
      if (picture) return `Bild ${value} – ${picture.alt}`;
      const text = group.texts.find(item => item.label === value);
      // Short texts without a title (sentences for a gap, headings) are shown in full.
      const short = !text?.title && text?.paragraphs?.length === 1 && typeof text.paragraphs[0] === 'string' && text.paragraphs[0].length <= 160 ? text.paragraphs[0] : '';
      return text?.title ? `${value} – ${text.title}` : short ? `${value} – ${short}` : value;
    }
    return FIXED_OPTIONS[question.type].find(([key]) => key === value)?.[1] || value;
  }

  /* Texts, with the sentences that answers rely on wrapped so they can be highlighted after checking. */
  // A typed gap (luecke) inside the text: number, input and, after checking, the solution next to a wrong answer.
  function fillHtml(question, state) {
    const number = String(question.number);
    const given = state.answers[number] ?? '';
    const done = state.checked;
    const outcome = !done ? '' : isEmpty(given) ? ' is-empty' : fillRight(question, given) ? ' is-right' : ' is-wrong';
    const size = Math.max(4, ...accepted(question).map(value => String(value).length + 2));
    const solution = done && !fillRight(question, given) ? `<span class="task-fill-solution" lang="de"><span class="visually-hidden">${esc(t('taskFillSolution'))} </span>${esc(question.answer)}</span>` : '';
    return `<span class="task-fill${outcome}" data-fill="${esc(number)}"><span class="task-gap-no" aria-hidden="true">${esc(number)}</span><input class="task-fill-input" type="text" size="${Number(size)}" maxlength="40" value="${esc(given)}" data-task-answer="${esc(number)}" aria-label="${esc(fill('taskFillLabel', { n: number }))}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next"${done ? ' disabled' : ''}>${solution}</span>`;
  }

  function textHtml(text, group, state) {
    const fills = new Map(group.questions.filter(isFill).map(question => [String(question.number), question]));
    const marks = group.questions.flatMap(question => (question.evidence || [])
      .filter(item => item.text === text.id)
      .map((item, index) => ({ quote: item.quote, number: question.number, id: `task-ev-${question.number}-${index}` })));
    const mark = paragraph => {
      const found = marks
        .map(mark => ({ ...mark, at: paragraph.indexOf(mark.quote) }))
        .filter(mark => mark.at >= 0)
        .sort((a, b) => a.at - b.at);
      let html = '', from = 0;
      for (const mark of found) {
        if (mark.at < from) continue;
        html += esc(paragraph.slice(from, mark.at));
        html += `<span class="task-evidence" id="${esc(mark.id)}" data-q="${esc(mark.number)}" tabindex="-1">${esc(mark.quote)}</span>`;
        from = mark.at + mark.quote.length;
      }
      // {{10}} is a numbered gap (Goethe B2 Teil 2), {{0=…}} the example gap that is already filled in.
      // The replacements run on text that esc() has already escaped; sentence and number need no second escape.
      return (html + esc(paragraph.slice(from)))
        .replace(/\{\{0=(.+?)\}\}/g, (all, sentence) => `<span class="task-gap is-example"><span class="task-gap-no">0</span> ${sentence}</span>`) /* html-safe: zaten esc() edilmiş metin */
        // {{a=ren}}: a lettered example of a typed gap (ÖSD B2 Aufgabe 3), already filled in.
        .replace(/\{\{([a-z])=(.+?)\}\}/g, (all, letter, value) => `<span class="task-fill is-example"><span class="task-gap-no">${letter}</span><span class="task-fill-example">${value}</span></span>`) /* html-safe: zaten esc() edilmiş metin */
        .replace(/\{\{(\d+)\}\}/g, (all, number) => fills.has(String(Number(number))) ? fillHtml(fills.get(String(Number(number))), state) : `<span class="task-gap" data-gap="${Number(number)}"><span class="task-gap-no">${Number(number)}</span><span class="visually-hidden"> ${esc(t('taskGap'))}</span><span class="task-gap-pick"></span></span>`);
    };
    const paragraphs = text.paragraphs.map(paragraph => {
      // { "heading": "Ruhezeiten" } is a subheading inside the text (rules, notices).
      if (paragraph.heading) return `<h4 class="task-subhead">${esc(paragraph.heading)}</h4>`;
      // { "rows": [["3. Stock", "Spielwaren, Bücher"], …] } is a board or directory, e.g. the floors of a department store.
      if (paragraph.rows) return `<table class="task-table"><tbody>${paragraph.rows.map(row =>
        `<tr>${row.map((cell, index) => index ? `<td>${mark(cell)}</td>` : `<th scope="row">${mark(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
      return `<p>${mark(paragraph)}</p>`;
    }).join('');
    return `<article class="task-text" id="task-text-${esc(text.id)}">
      ${text.label ? `<span class="task-text-label" aria-hidden="true">${esc(text.label)}</span>` : ''}
      ${text.title ? `<h3>${text.label ? `<span class="visually-hidden">${esc(text.label)}: </span>` : ''}${esc(text.title)}</h3>` : ''}
      ${text.byline ? `<p class="task-byline">${esc(text.byline)}</p>` : ''}
      ${paragraphs}
    </article>`;
  }

  function fillResultHtml(question, given) {
    const right = fillRight(question, given);
    const status = `<p class="task-result-status">${esc(t(isEmpty(given) ? 'taskUnanswered' : right ? 'taskRight' : 'taskWrong'))}</p>`;
    const solution = right ? '' : `<p class="task-solution">${esc(fill('taskCorrectAnswer', { answer: `„${question.answer}“` }))}</p>`;
    const others = accepted(question).filter(value => fillKey(value) !== fillKey(right ? given : question.answer));
    const also = others.length ? `<p class="task-also">${esc(fill(right ? 'taskFillAlsoRight' : 'taskFillAlso', { list: others.map(value => `„${value}“`).join(', ') }))}</p>` : '';
    return `<div class="task-result">${status}${solution}${also}<p class="task-explanation" lang="tr">${esc(question.explanation)}</p></div>`;
  }

  function resultHtml(question, group, given) {
    const right = points(question, given) === weight(question);
    const partial = multi(question) && !right && !isEmpty(given) ? ` (${points(question, given)} / ${weight(question)})` : '';
    const status = question.example ? '' : `<p class="task-result-status">${esc(t(isEmpty(given) ? 'taskUnanswered' : right ? 'taskRight' : 'taskWrong'))}${esc(partial)}</p>`;
    const solution = right && !question.example ? '' : `<p class="task-solution">${esc(fill('taskCorrectAnswer', { answer: answerText(question, group, question.answer) }))}</p>`;
    const evidence = (question.evidence || []).length
      ? `<button class="task-show" type="button" data-task-show="${esc(question.number)}">${esc(t('taskShowInText'))}</button>` : '';
    return `<div class="task-result">${status}${solution}<p class="task-explanation" lang="tr">${esc(question.explanation)}</p>${evidence}</div>`;
  }

  function questionHtml(question, group, state) {
    const number = String(question.number);
    // A typed gap is answered in the text; here only its result appears after checking.
    if (isFill(question)) {
      if (!state.checked) return '';
      const given = state.answers[number];
      const outcome = isEmpty(given) ? ' is-empty' : fillRight(question, given) ? ' is-right' : ' is-wrong';
      return `<div class="task-q task-q--luecke${outcome}" data-q="${esc(number)}">
        <p class="task-q-head"><span class="task-q-no">${esc(number)}</span>${isEmpty(given) ? '' : `<span class="task-q-prompt" lang="de">${esc(fill('taskFillGiven', { answer: String(given).trim() }))}</span>`}</p>
        ${fillResultHtml(question, given)}
      </div>`;
    }
    const given = question.example ? question.answer : state.answers[number];
    const done = state.checked;
    const outcome = !done || question.example ? '' : isEmpty(given) ? ' is-empty' : points(question, given) === weight(question) ? ' is-right' : ' is-wrong';
    const locked = question.example || done ? ' disabled' : '';
    const badge = question.example
      ? `<span class="task-q-no is-example">${esc(t('taskExample'))}</span>`
      : `<span class="task-q-no">${esc(question.label || number)}</span>`;
    const prompt = question.prompt ? `<span class="task-q-prompt" lang="de">${esc(question.prompt)}</span>` : '';
    const note = question.example ? `<p class="task-example-note">${esc(t('taskExampleNote'))}</p>` : '';
    const result = done || question.example ? resultHtml(question, group, given) : '';
    const name = `task-q-${number}`;

    // A choice between two texts without a "none" option (Goethe A1 Teil 2: a or b) is shown as radio buttons.
    const pair = question.type === 'zuordnung' && group.none === false && group.texts.filter(text => text.label).length === 2;
    if (question.type === 'zuordnung' && !pair) {
      const options = optionsFor(question, group).map(option =>
        `<option value="${esc(option.value)}"${given === option.value ? ' selected' : ''}>${esc(group.none !== false && option.value === noneOf(group) ? `${option.value.toUpperCase()} – ${t('taskNoMatch')}` : option.label)}</option>`).join('');
      return `<div class="task-q task-q--select${question.example ? ' is-example' : ''}${outcome}" data-q="${esc(number)}">
        <label class="task-q-head" for="${esc(name)}">${badge}${prompt}</label>
        ${note}
        <select id="${esc(name)}" data-task-answer="${esc(number)}"${locked}>
          <option value=""${given == null ? ' selected' : ''}>${esc(t('taskChoose'))}</option>${options}
        </select>
        ${result}
      </div>`;
    }

    // fehlerauswahl: checkboxes, at most as many as there are wrong sentences; "breaks" starts a new summary paragraph.
    const chosen = value => multi(question) ? [].concat(given || []).includes(value) : given === value;
    const full = multi(question) && [].concat(given || []).length >= weight(question);
    const options = optionsFor(question, group).map(option => `${multi(question) && (question.breaks || []).includes(option.value) ? '<span class="task-break" aria-hidden="true"></span>' : ''}
      <label class="task-option${chosen(option.value) ? ' is-chosen' : ''}${done && [].concat(question.answer).includes(option.value) ? ' is-answer' : ''}">
        <input type="${multi(question) ? 'checkbox' : 'radio'}" name="${esc(name)}" value="${esc(option.value)}" data-task-answer="${esc(number)}"${chosen(option.value) ? ' checked' : ''}${locked || (full && !chosen(option.value) ? ' disabled' : '')}>
        ${multi(question) ? '' : `<span class="task-option-key">${esc(question.type === 'abc' || pair ? option.value : option.label)}</span>`}
        ${question.type === 'abc' || multi(question) ? `<span class="task-option-text" lang="de">${esc(option.label)}</span>` : ''}
        ${pair && pairTitle(group, option.value) ? `<span class="task-option-text" lang="de">${esc(pairTitle(group, option.value))}</span>` : ''}
      </label>`).join('');
    return `<fieldset class="task-q task-q--${pair ? 'pair' : esc(question.type)}${question.example ? ' is-example' : ''}${outcome}" data-q="${esc(number)}">
      <legend class="task-q-head">${badge}${prompt}</legend>
      ${note}
      <div class="task-options">${options}</div>
      ${result}
    </fieldset>`;
  }

  // Pictures to choose from (ÖSD A1 Aufgabe 3): simple pictograms drawn as SVG in the set file. Only the allowed SVG
  // elements stay (js/html.js → sanitizeSvg); each picture has a short German description for screen readers.
  function picturesHtml(group) {
    if (!group.pictures) return '';
    return `<ul class="task-pics" role="list" aria-label="${esc(t('taskPicturesLabel'))}">${group.pictures.map(picture => `<li class="task-pic">
      <span class="task-text-label" aria-hidden="true">${esc(picture.label)}</span>
      <svg viewBox="0 0 100 100" role="img" aria-label="${esc(`Bild ${picture.label}: ${picture.alt}`)}" focusable="false">${window.baHtml.sanitizeSvg(picture.svg)}</svg>
    </li>`).join('')}</ul>`;
  }

  function groupHtml(group, state) {
    return `<section class="task-group task-group--${esc(group.layout || 'article')}">
      <div class="task-texts" lang="de" aria-label="${esc(t('taskTextsLabel'))}">${group.texts.map(text => textHtml(text, group, state)).join('')}${picturesHtml(group)}</div>
      <div class="task-questions" aria-label="${esc(t('taskQuestionsLabel'))}">
        ${group.question ? `<p class="task-stem" lang="de">${esc(group.question)}</p>` : ''}
        ${group.questions.map(question => questionHtml(question, group, state)).join('')}
      </div>
    </section>`;
  }

  const correctOf = (set, state) => scored(set).reduce((sum, { question }) => sum + points(question, state.answers[String(question.number)]), 0);

  // The official points for this many right answers (ÖSD conversion table) and the pass mark of the whole subtest.
  function officialHtml(path, correct) {
    const official = officials[path];
    const step = official?.steps?.find(([min]) => correct >= min);
    if (!step) return '';
    const pass = official.pass ? ` ${fill('taskOfficialPass', { section: official.section, min: official.pass.min, max: official.pass.max })}` : '';
    return `<p class="task-official" data-task-official>${esc(fill('taskOfficial', { points: step[1], max: official.max }))}${esc(pass)}</p>`;
  }

  function summaryHtml(set, state, path) {
    if (!state.checked) return '';
    const correct = correctOf(set, state);
    return `<div class="task-summary" tabindex="-1">
      <p class="task-score">${esc(fill('taskScore', { correct, total: total(set) }))}</p>
      ${officialHtml(path, correct)}
      <p>${esc(t('taskResultHint'))}</p>
      ${navs[path]?.finished ? `<p class="task-finished">${esc(t('taskFinished'))}</p>` : ''}
      ${navs[path]?.next ? `<p class="task-summary-next"><a class="ba-link" href="${esc(navs[path].next.href)}">${esc(fill('taskNextShort', { name: navs[path].next.label }))} <span aria-hidden="true">→</span></a></p>` : ''}
    </div>`;
  }

  // After checking: "Sonraki alıştırma" (next set), or after the last set of the section the way back.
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

  // Gaps in a text show the sentence letter chosen for them.
  function syncGaps(container, state, set) {
    container.querySelectorAll('.task-gap[data-gap]').forEach(gap => {
      const given = state.answers[gap.dataset.gap];
      const question = set && questionsOf(set).find(({ question }) => String(question.number) === gap.dataset.gap)?.question;
      // A gap answered with a/b/c words (DTZ Teil 5) or with a word from a list (telc Sprachbausteine Teil 2)
      // shows the chosen word; a gap filled with a sentence shows its letter.
      const group = set && questionsOf(set).find(({ question }) => String(question.number) === gap.dataset.gap)?.group;
      const word = group?.texts.find(text => text.label === given && !text.title)?.paragraphs?.[0];
      gap.querySelector('.task-gap-pick').textContent = given ? (question?.type === 'abc' ? question.options[given] || given
        : typeof word === 'string' && word.length <= 24 ? word : given) : '';
      gap.classList.toggle('is-right', !!(state.checked && question && given === question.answer));
      gap.classList.toggle('is-wrong', !!(state.checked && question && given !== question.answer));
    });
  }

  // Short notes for the learner under the instructions (interface language): the ÖSD spelling rule for typed gaps,
  // "reuseLabels" when one heading may fit more than one text (ÖSD B2 Aufgabe 2) and the shared official time.
  function notesHtml(set) {
    const notes = [];
    if (questionsOf(set).some(({ question }) => isFill(question))) notes.push(t('taskFillHint'), t('taskFillTolerance'));
    if (set.groups.some(group => group.layout === 'margin' && group.questions.some(isFill))) notes.push(t('taskFillPunctuation'));
    if (set.reuseLabels) notes.push(t('taskReuseLabels'));
    // sharedMinutes (ÖSD A2 Lesen): the official 30 minutes cover both Aufgaben; the set shows its own estimate.
    // sharedParts (ÖSD A1 Lesen): the shared time covers three Aufgaben.
    if (set.sharedMinutes) notes.push(set.sharedParts ? fill('taskSharedParts', { n: set.sharedMinutes, k: set.sharedParts }) : fill('wtSharedAufgaben', { n: set.sharedMinutes }));
    return notes.length ? `<ul class="task-notes">${notes.map(note => `<li>${esc(note)}</li>`).join('')}</ul>` : '';
  }

  function draw(container, set, path) {
    const state = states[path];
    const meta = [fill('taskMinutes', { n: set.minutes }), fill('taskQuestionCount', { n: total(set) })];
    if (lang() !== 'tr') meta.push(t('taskExplanationsTr'));
    container.innerHTML = `<div class="task${state.checked ? ' is-checked' : ''}">
      <div class="task-head">
        <p class="task-meta">${meta.map(item => `<span>${esc(item)}</span>`).join('')}</p>
        ${set.context ? `<p class="task-context" lang="de">${esc(set.context)}</p>` : ''}
        <p class="task-instructions" lang="de">${esc(set.instructions)}</p>
        ${notesHtml(set)}
        <div aria-live="polite">${summaryHtml(set, state, path)}</div>
      </div>
      ${set.groups.map(group => groupHtml(group, state)).join('')}
      <div class="task-actions">
        ${state.checked
          ? `${navActions(path)}<button class="btn ${navs[path] ? 'ghost' : 'primary'}" type="button" data-task-retry>${esc(t('taskRetry'))}</button>`
          : `<button class="btn primary" type="button" data-task-check>${esc(t('taskCheck'))}</button>`}
      </div>
    </div>`;
    syncGaps(container, state, set);
  }

  function bind(container, set, path) {
    if (container.dataset.taskBound) return;
    container.dataset.taskBound = '1';
    const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    container.addEventListener('change', event => {
      const input = event.target.closest('[data-task-answer]');
      const state = states[container.dataset.taskPath];
      if (!input || !state || state.checked) return;
      if (input.type === 'checkbox') {
        // Several sentences of one summary (fehlerauswahl): keep the chosen ones, at most as many as there are errors.
        const question = questionsOf(set).find(({ question }) => String(question.number) === input.dataset.taskAnswer)?.question;
        const list = [].concat(state.answers[input.dataset.taskAnswer] || []).filter(value => value !== input.value);
        if (input.checked) list.push(input.value);
        state.answers[input.dataset.taskAnswer] = list;
        const options = input.closest('.task-options');
        options?.querySelectorAll('.task-option').forEach(option => option.classList.toggle('is-chosen', option.querySelector('input').checked));
        const full = question && list.length >= weight(question);
        options?.querySelectorAll('input').forEach(box => { if (!box.checked) box.disabled = !!full; });
        return;
      }
      if (input.value === '') delete state.answers[input.dataset.taskAnswer];
      else state.answers[input.dataset.taskAnswer] = input.value;
      syncGaps(container, state, set);
      if (input.type === 'radio') {
        input.closest('.task-options')?.querySelectorAll('.task-option').forEach(option =>
          option.classList.toggle('is-chosen', option.contains(input)));
      }
    });
    // Typed gaps keep their answer while typing; Enter moves to the next gap (the last one to "Kontrol et").
    container.addEventListener('input', event => {
      const input = event.target.closest('input.task-fill-input[data-task-answer]');
      const state = states[container.dataset.taskPath];
      if (!input || !state || state.checked) return;
      if (input.value.trim() === '') delete state.answers[input.dataset.taskAnswer];
      else state.answers[input.dataset.taskAnswer] = input.value;
    });
    container.addEventListener('keydown', event => {
      const input = event.target.closest('input.task-fill-input');
      if (!input || event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      const all = [...container.querySelectorAll('input.task-fill-input:not([disabled])')];
      const next = all[all.indexOf(input) + 1] || container.querySelector('[data-task-check]');
      next?.focus();
    });
    container.addEventListener('click', event => {
      const current = container.dataset.taskPath;
      const state = states[current];
      if (!state) return;
      if (event.target.closest('[data-task-check]')) {
        state.checked = true;
        load(current).then(data => {
          draw(container, data, current);
          const summary = container.querySelector('.task-summary');
          summary?.focus({ preventScroll: true });
          container.querySelector('.task-head')?.scrollIntoView({ behavior: smooth(), block: 'start' });
          // Giriş yapmış öğrencide js/account/session.js sonucu kaydeder (konu "sinav"); ziyaretçide hiçbir şey olmaz.
          // Sadece puan: hangi sorunun yanlış olduğu kaydedilmez. Dil değişince yeniden çizilir ama olay tekrar gelmez.
          window.dispatchEvent(new CustomEvent('ba:exercise-finished', { detail: {
            level: data.level, topic: 'sinav', exercise: `${data.exam}-${data.level}-${data.section}-${data.teil}-${data.set}`,
            score: correctOf(data, state), total: total(data), noteIn: '#examTask .task-summary'
          } }));
        });
      }
      if (event.target.closest('[data-task-retry]')) {
        states[current] = { answers: {}, checked: false };
        load(current).then(data => {
          draw(container, data, current);
          container.querySelector('.task-head')?.scrollIntoView({ behavior: smooth(), block: 'start' });
          container.querySelector('[data-task-answer]:not([disabled])')?.focus({ preventScroll: true });
        });
      }
      const show = event.target.closest('[data-task-show]');
      if (show) {
        const marks = [...container.querySelectorAll(`.task-evidence[data-q="${CSS.escape(show.dataset.taskShow)}"]`)];
        if (!marks.length) return;
        marks[0].scrollIntoView({ behavior: smooth(), block: 'center' });
        marks.forEach(mark => { mark.classList.remove('is-flash'); void mark.offsetWidth; mark.classList.add('is-flash'); });
        marks[0].focus({ preventScroll: true });
      }
    });
  }

  // preserve: keep the answers (used when only the interface language changed).
  function render(container, { path, preserve = false, nav = null, official = null } = {}) {
    container.dataset.taskPath = path;
    if (nav) navs[path] = nav; else delete navs[path];
    if (official) officials[path] = official; else delete officials[path];
    if (!preserve || !states[path]) states[path] = { answers: {}, checked: false };
    container.innerHTML = `<p class="task-status" role="status">${esc(t('taskLoading'))}</p>`;
    return load(path).then(set => {
      if (!container.isConnected || container.dataset.taskPath !== path) return;
      draw(container, set, path);
      bind(container, set, path);
    }).catch(() => {
      if (!container.isConnected || container.dataset.taskPath !== path) return;
      container.innerHTML = `<p class="task-status" role="alert">${esc(t('taskLoadError'))}</p>
        <button class="btn primary" type="button" data-task-reload>${esc(t('taskReload'))}</button>`;
      container.querySelector('[data-task-reload]').addEventListener('click', () => render(container, { path, preserve: true }));
    });
  }

  window.BAExamTask = { render, load };
})();
