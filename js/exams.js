// Sınav Hazırlığı (#exams): exam → level → section → Teil, built entirely from js/examsData.js.
// Addresses: #exams, #exams/goethe, #exams/goethe/b1, #exams/goethe/b1/lesen (DTZ: #exams/dtz/lesen),
// and one exam set: #exams/goethe/b1/lesen/1/set-1 (Teil 1, set-1), played by js/exam-task.js
// (Schreiben sets, e.g. #exams/goethe/b1/schreiben/1/set-1, by js/writing-task.js).
// Cards are ordinary links, so the browser keeps the history; this file only listens for the hash.
(() => {
  'use strict';

  // app.js shortens the address to "#exams" on load; keep the full one to restore it.
  const initialHash = location.hash;
  const data = window.BA_EXAMS;
  let focusNext = false;
  let rendered = '';
  let renderedRoute = '';
  let openedDirectly = false;

  const t = key => window.BA?.t ? window.BA.t(key) : key;
  const fill = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  const lang = () => window.BA?.lang || 'tr';
  const loc = value => (value && typeof value === 'object') ? (value[lang()] ?? value.tr ?? '') : (value ?? '');

  // Ortak kaçışlayıcı: js/html.js (bu dosyadan önce yüklenir).
  function escapeHtml(value) { return window.baHtml.escapeHtml(value); }
  // html-safe-names: inner body top badges content cards stars() renderSteps() exerciseLink() heading()

  function decodePart(value) {
    try { return decodeURIComponent(value).toLowerCase(); }
    catch (_) { return ''; }
  }

  const hashFor = (...parts) => '#' + ['exams', ...parts.filter(Boolean)].map(encodeURIComponent).join('/');

  // Reads the address and keeps only the parts that exist in the data, so an old or mistyped link
  // opens the nearest valid step instead of an empty page.
  function parseRoute(hash) {
    const parts = String(hash || '').replace(/^#/, '').split('/').filter(Boolean).map(decodePart);
    const route = { exam: null, level: null, section: null, teil: null, set: null };
    if (parts[0] !== 'exams' || !data) return route;

    const exam = data.exams.find(item => item.id === parts[1] && !item.comingSoon);
    if (!exam) return route;
    route.exam = exam;

    let rest = parts.slice(2);
    if (exam.skipLevel) {
      route.level = exam.levels[0] || null;
    } else {
      route.level = exam.levels.find(item => item.id === rest[0] && !item.comingSoon) || null;
      rest = rest.slice(1);
    }
    if (!route.level) return route;
    // ÖSD B1 is the Goethe B1 exam: #exams/oesd/b1/lesen/1/set-1 opens #exams/goethe/b1/lesen/1/set-1.
    const redirect = route.level.redirect;
    if (redirect) return parseRoute(hashFor(redirect.exam, redirect.level, ...rest));

    route.section = route.level.sections.find(item => item.id === rest[0]) || null;
    if (!route.section) return route;

    // An exam set: Teil number (from 1) and the set id listed in that Teil's exercises.
    const teil = route.section.teile[Number(rest[1]) - 1];
    const set = (teil?.exercises || []).find(item => item?.set && item.set === rest[2]);
    if (set) { route.teil = Number(rest[1]); route.set = set; }
    return route;
  }

  function routeHash(route) {
    if (!route.exam) return hashFor();
    const level = route.exam.skipLevel ? null : route.level?.id;
    if (!route.exam.skipLevel && !route.level) return hashFor(route.exam.id);
    return hashFor(route.exam.id, level, route.section?.id, route.set ? String(route.teil) : null, route.set?.set);
  }

  // data/exams/goethe/b1/lesen/teil-1/set-1.json
  const setPath = route => `data/exams/${route.exam.id}/${route.level.id}/${route.section.id}/teil-${route.teil}/${route.set.set}.json`;
  const setTitle = (set, index) => loc(set.title) || fill('examSetFallback', { n: index + 1 });

  function step(route) {
    if (!route.exam) return 1;
    if (!route.level) return 2;
    if (!route.section) return 3;
    return 4;
  }

  // A level entry may carry its own code, name, description and tag (TestDaF formats);
  // otherwise they come from the shared `levels` list.
  function levelMeta(level) {
    const shared = data.levels[level.id] || { code: level.id.toUpperCase(), name: '', description: '' };
    const own = Object.fromEntries(['code', 'name', 'description', 'tag', 'difficulty']
      .filter(key => level[key] !== undefined).map(key => [key, level[key]]));
    return { ...shared, ...own };
  }
  const levelCode = level => loc(levelMeta(level).code);
  // Levels that are still "Yakında" are left out of the exam card's badges.
  const levelBadges = exam => exam.levelRange ? [exam.levelRange] : exam.levels.filter(level => !level.comingSoon).map(levelCode);

  // Exam-level options: a format step instead of levels (TestDaF), "Aufgabe" instead of "Teil".
  const isFormat = exam => exam?.levelStep === 'format';
  const isAufgabe = exam => exam?.partLabel === 'aufgabe';
  const partKey = (exam, teilKey, aufgabeKey) => isAufgabe(exam) ? aufgabeKey : teilKey;
  // A part may carry its own German name (ÖSD A2 Schreiben: the single task is called "Schreibaufgabe").
  const partName = (exam, n, section) => section?.teile?.[n - 1]?.label || `${isAufgabe(exam) ? 'Aufgabe' : 'Teil'} ${n}`;

  function partCount(exam, n) {
    const key = n === 1 ? partKey(exam, 'examTeilCountOne', 'examAufgabeCountOne') : partKey(exam, 'examTeilCountMany', 'examAufgabeCountMany');
    return fill(key, { n });
  }

  // "Goethe-Zertifikat B1", "Dijital TestDaF" or "DTZ"
  function examTitle(exam, level) {
    if (exam.skipLevel) return exam.name;
    if (isFormat(exam)) return loc(levelMeta(level).name);
    return `${exam.name} ${levelCode(level)}`;
  }

  /* Step indicator: Sınav › Seviye (or Format) › Bölüm › Teil (or Aufgabe). Finished steps show the choice and link back. */
  function renderSteps(route) {
    const current = step(route);
    const exam = route.exam;
    const items = [
      { label: t('examStepExam'), value: exam?.name, href: hashFor() },
      {
        label: t(isFormat(exam) ? 'examStepFormat' : 'examStepLevel'),
        value: route.level ? levelCode(route.level) : '',
        // DTZ has a single level: shown, but there is nothing to choose.
        href: exam?.skipLevel ? null : (exam ? hashFor(exam.id) : null)
      },
      {
        label: t('examStepSection'),
        value: route.section ? (data.sections[route.section.id]?.name || route.section.id) : '',
        href: route.level ? routeHash({ ...route, section: null }) : null
      },
      {
        label: t(partKey(exam, 'examStepTeil', 'examStepAufgabe')),
        // With a set open, the step shows "Teil 1 · title" and links back to the list of Teile.
        value: route.set ? `${partName(exam, route.teil, route.section)} · ${setTitle(route.set, route.section.teile[route.teil - 1].exercises.indexOf(route.set))}` : '',
        href: route.set ? routeHash({ ...route, teil: null, set: null }) : null
      }
    ];

    return `<ol class="exam-steps">${items.map((item, index) => {
      const number = index + 1;
      const state = number < current ? 'done' : number === current ? 'current' : 'todo';
      const inner = `<span class="exam-step-no" aria-hidden="true">${Number(number)}</span><span class="exam-step-text"><span class="exam-step-label">${escapeHtml(item.label)}</span>${item.value ? `<strong>${escapeHtml(item.value)}</strong>` : ''}</span>`;
      const body = (state === 'done' || route.set) && item.href
        ? `<a href="${escapeHtml(item.href)}" aria-label="${escapeHtml(fill('examStepBack', { step: item.label, value: item.value || '' }))}">${inner}</a>`
        : `<span class="exam-step-static">${inner}</span>`;
      return `<li class="exam-step is-${escapeHtml(state)}"${state === 'current' ? ' aria-current="step"' : ''}>${body}</li>`;
    }).join('')}</ol>`;
  }

  function heading(title, sub, backHref) {
    return `
      <div class="exam-flow-head">
        ${backHref ? `<a class="btn ghost exam-back" href="${escapeHtml(backHref)}">← <span>${escapeHtml(t('examBack'))}</span></a>` : ''}
        <h2 id="examFlowTitle" tabindex="-1">${escapeHtml(title)}</h2>
        <p class="sub">${escapeHtml(sub)}</p>
      </div>`;
  }

  function stars(difficulty) {
    if (!difficulty) return '';
    const text = fill('examDifficulty', { n: difficulty });
    return `<span class="exam-stars" role="img" aria-label="${escapeHtml(text)}" title="${escapeHtml(text)}">${escapeHtml('★'.repeat(difficulty))}<span class="exam-stars-off">${escapeHtml('★'.repeat(5 - difficulty))}</span></span>`;
  }

  /* Step 1 */
  function renderExams() {
    const cards = data.exams.map(exam => {
      const badges = exam.comingSoon ? '' : `
        <div class="exam-card-meta">
          <span class="exam-card-meta-label">${escapeHtml(t(exam.skipLevel || exam.levelRange ? 'examLevelSingle' : 'examLevelsLabel'))}</span>
          <span class="exam-chips">${levelBadges(exam).map(code => `<span class="exam-chip">${escapeHtml(code)}</span>`).join('')}</span>
        </div>`;
      const top = exam.fullName || exam.comingSoon ? `
        <span class="exam-card-top">
          <span class="exam-card-kicker">${escapeHtml(exam.fullName || '')}</span>
          ${exam.comingSoon ? `<span class="exam-badge">${escapeHtml(t('examSoon'))}</span>` : ''}
        </span>` : '';
      const content = `${top}
        <h3>${escapeHtml(exam.name)}</h3>
        <p>${escapeHtml(loc(exam.description))}</p>
        ${badges}
        <span class="exam-card-action">${escapeHtml(t(exam.comingSoon ? 'examSoon' : (exam.skipLevel ? 'examViewSections' : (isFormat(exam) ? 'examViewFormats' : 'examViewLevels'))))}${exam.comingSoon ? '' : ' <span aria-hidden="true">→</span>'}</span>`;
      if (exam.comingSoon) {
        return `<li><div class="exam-card is-soon" aria-disabled="true" aria-label="${escapeHtml(fill('examSoonLabel', { name: exam.name }))}">${content}</div></li>`;
      }
      return `<li><a class="exam-card" href="${escapeHtml(hashFor(exam.id))}" aria-label="${escapeHtml(fill('examChooseLabel', { name: exam.fullName ? `${exam.name} (${exam.fullName})` : exam.name }))}">${content}</a></li>`;
    }).join('');
    return heading(t('examChooseExam'), t('examChooseExamSub'), null) + `<ul class="exam-grid" role="list">${cards}</ul>`;
  }

  /* Step 2 for TestDaF: the exam format */
  function renderFormats(exam) {
    const cards = exam.levels.map(level => {
      const meta = levelMeta(level);
      const tag = loc(meta.tag);
      return `<li><a class="exam-card exam-format-card" href="${escapeHtml(hashFor(exam.id, level.id))}" aria-label="${escapeHtml(fill('examChooseLabel', { name: loc(meta.name) + (tag ? ` (${tag})` : '') }))}">
        ${tag ? `<span class="exam-card-top"><span class="exam-tag">${escapeHtml(tag)}</span></span>` : ''}
        <h3>${escapeHtml(loc(meta.name))}</h3>
        <p>${escapeHtml(loc(meta.description))}</p>
        <span class="exam-card-action">${escapeHtml(t('examViewSections'))} <span aria-hidden="true">→</span></span>
      </a></li>`;
    }).join('');
    return heading(t('examChooseFormat'), fill('examChooseFormatSub', { exam: exam.name }), hashFor())
      + `<ul class="exam-grid" role="list">${cards}</ul>`;
  }

  /* Step 2 */
  function renderLevels(exam) {
    if (isFormat(exam)) return renderFormats(exam);
    const cards = exam.levels.map(level => {
      const meta = levelMeta(level);
      const code = loc(meta.code);
      const redirect = level.redirect;
      const action = level.comingSoon ? t('examSoon') : (redirect ? loc(redirect.action) : t('examViewSections'));
      const body = `
        <span class="exam-level-badge">${escapeHtml(code)}</span>
        <div class="exam-level-body">
          ${level.comingSoon ? `<span class="exam-card-top"><span></span><span class="exam-badge">${escapeHtml(t('examSoon'))}</span></span>` : ''}
          <h3>${escapeHtml(loc(meta.name))}</h3>
          ${level.officialName ? `<span class="exam-card-kicker">${escapeHtml(level.officialName)}</span>` : ''}
          <p>${escapeHtml(redirect ? loc(redirect.note) : loc(meta.description))}</p>
          <span class="exam-card-foot">${stars(meta.difficulty)}<span class="exam-card-action">${escapeHtml(action)}${level.comingSoon ? '' : ' <span aria-hidden="true">→</span>'}</span></span>
        </div>`;
      if (level.comingSoon) {
        return `<li><div class="exam-card exam-level-card is-soon" aria-disabled="true" aria-label="${escapeHtml(fill('examSoonLabel', { name: `${exam.name} ${code}` }))}">${body}</div></li>`;
      }
      const href = redirect ? hashFor(redirect.exam, redirect.level) : hashFor(exam.id, level.id);
      const label = redirect ? `${code} – ${loc(redirect.action)}` : fill('examChooseLabel', { name: `${code} – ${loc(meta.name)}` });
      return `<li><a class="exam-card exam-level-card" href="${escapeHtml(href)}" aria-label="${escapeHtml(label)}">${body}</a></li>`;
    }).join('');
    return heading(t('examChooseLevel'), fill('examChooseLevelSub', { exam: exam.name }), hashFor())
      + `<ul class="exam-grid" role="list">${cards}</ul>`;
  }

  /* Step 3 */
  function renderSections(route) {
    const { exam, level } = route;
    const cards = level.sections.map(section => {
      const info = data.sections[section.id] || { name: section.id, translation: '', description: '' };
      const translation = loc(info.translation);
      const showTranslation = translation && translation !== info.name;
      return `<li><a class="exam-card" href="${escapeHtml(routeHash({ ...route, section }))}" aria-label="${escapeHtml(fill('examChooseLabel', { name: showTranslation ? `${info.name} (${translation})` : info.name }) + ', ' + partCount(exam, section.teile.length))}">
        <span class="exam-card-top"><span class="exam-card-kicker">${escapeHtml(partCount(exam, section.teile.length))}</span></span>
        <h3><span lang="de">${escapeHtml(info.name)}</span>${showTranslation ? ` <span class="exam-translation">${escapeHtml(translation)}</span>` : ''}</h3>
        <p>${escapeHtml(loc(info.description))}</p>
        <span class="exam-card-action">${escapeHtml(t(partKey(exam, 'examViewTeile', 'examViewAufgaben')))} <span aria-hidden="true">→</span></span>
      </a></li>`;
    }).join('');
    return heading(t('examChooseSection'), fill('examChooseSectionSub', { exam: examTitle(exam, level) }), exam.skipLevel ? hashFor() : hashFor(exam.id))
      + `<ul class="exam-grid" role="list">${cards}</ul>`;
  }

  function exerciseLink(exercise, teilLabel, index, route, teilNumber) {
    const title = setTitle(exercise, index);
    // A set of this site opens in the exam player; otherwise href is an address of this site or a full URL.
    // Veriden gelen adres yalnızca https: ya da göreli olabilir (javascript:, data:, http: → bağlantı boş kalır).
    const href = exercise.set ? routeHash({ ...route, teil: teilNumber, set: exercise }) : window.baHtml.safeUrl(exercise.href);
    const external = /^https:\/\//i.test(href) && !href.startsWith(location.origin);
    return `<li class="exam-set">
      <span class="exam-set-title">${escapeHtml(title)}</span>
      <a class="btn primary exam-start" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}
        aria-label="${escapeHtml(fill('examStartLabel', { name: `${teilLabel} – ${title}` }) + (external ? ` (${t('examNewTab')})` : ''))}">${escapeHtml(t('examStart'))}</a>
    </li>`;
  }

  /* Step 4 */
  function renderTeile(route) {
    const { exam, level, section } = route;
    const info = data.sections[section.id] || { name: section.id, translation: '' };
    const translation = loc(info.translation);
    const name = translation && translation !== info.name ? `${info.name} (${translation})` : info.name;
    const cards = section.teile.map((teil, index) => {
      const label = partName(exam, index + 1, section);
      const title = loc(teil.title);
      const exercises = (teil.exercises || []).filter(item => item && (item.href || item.set));
      const body = exercises.length
        ? `<ul class="exam-sets" role="list">${exercises.map((item, i) => exerciseLink(item, label, i, route, index + 1)).join('')}</ul>`
        : `<p class="exam-teil-empty">${escapeHtml(t(partKey(exam, 'examNoExercises', 'examNoExercisesAufgabe')))}</p>
           <button class="btn exam-start" type="button" disabled aria-label="${escapeHtml(fill('examStartSoonLabel', { name: label }))}">${escapeHtml(t('examStart'))}</button>`;
      return `<li><article class="exam-card exam-teil${exercises.length ? '' : ' is-soon'}" aria-labelledby="exam-teil-${index + 1}">
        <div class="exam-card-top">
          <h3 id="exam-teil-${index + 1}" lang="de">${escapeHtml(label)}</h3>
          ${exercises.length ? '' : `<span class="exam-badge">${escapeHtml(t('examSoon'))}</span>`}
        </div>
        ${title ? `<p class="exam-teil-title">${escapeHtml(title)}</p>` : ''}
        ${body}
      </article></li>`;
    }).join('');
    return heading(fill(partKey(exam, 'examChooseTeil', 'examChooseAufgabe'), { section: info.name }),
      fill(partKey(exam, 'examChooseTeilSub', 'examChooseAufgabeSub'), { exam: examTitle(exam, level), section: name }), routeHash({ ...route, section: null }))
      + `<ul class="exam-grid exam-teil-grid" role="list">${cards}</ul>`;
  }

  /* What comes after a checked set: the next set of the same Teil, then the first set of the following
     Teile (Teil 1 set 1 → … → last set → Teil 2 set 1). Only sets played here count; links to other pages are skipped.
     After the last set of the section: a closing note with links to the section list and the Teil list. */
  function nextStep(route) {
    const { exam, section } = route;
    for (let n = route.teil; n <= section.teile.length; n++) {
      const sets = (section.teile[n - 1].exercises || []).filter(item => item?.set);
      const from = n === route.teil ? sets.indexOf(route.set) + 1 : 0;
      const set = sets[from];
      if (set) {
        const index = section.teile[n - 1].exercises.indexOf(set);
        return { next: { href: routeHash({ ...route, teil: n, set }), label: `${partName(exam, n, section)} · ${setTitle(set, index)}` } };
      }
    }
    return { finished: { sections: routeHash({ ...route, section: null, teil: null, set: null }), teile: routeHash({ ...route, teil: null, set: null }), teileLabel: partKey(exam, 'taskBackToTeile', 'taskBackToAufgaben') } };
  }

  /* The official points of a part (ÖSD Lesen): the conversion table of the part (teil.official) and the pass mark of
     the whole subtest (section.officialPass); js/exam-task.js shows them under the score. */
  function officialFor(route) {
    const official = route.section?.teile?.[route.teil - 1]?.official;
    if (!official) return null;
    return { ...official, pass: route.section.officialPass || null, section: data.sections[route.section.id]?.name || route.section.id };
  }

  /* One exam set: the heading from here, the task itself from js/exam-task.js */
  function renderTask(route) {
    const { exam, level, section } = route;
    const info = data.sections[section.id] || { name: section.id, translation: '' };
    const index = section.teile[route.teil - 1].exercises.indexOf(route.set);
    return heading(`${partName(exam, route.teil, section)} · ${setTitle(route.set, index)}`,
      `${examTitle(exam, level)} · ${info.name}`, routeHash({ ...route, teil: null, set: null }))
      + `<div class="exam-task" id="examTask"></div>`;
  }

  function render() {
    const root = document.getElementById('examFlow');
    if (!root || !data) return;
    const route = parseRoute(location.hash);

    // Keep the address tidy when it pointed to something that does not exist (or to ÖSD B1, which is Goethe B1).
    if (location.hash.startsWith('#exams/') && routeHash(route) !== location.hash) {
      history.replaceState({ ...(history.state || {}), baPage: 'exams' }, '', routeHash(route));
    }

    // A hash link fires both hashchange and popstate (and app.js answers popstate with ba:pagechange);
    // drawing the same step twice would drop the focus moved to its heading.
    const key = routeHash(route) + '|' + lang();
    if (key === rendered) return;
    rendered = key;
    // Same address, other language: an open set keeps its answers.
    const sameRoute = renderedRoute === routeHash(route);
    renderedRoute = routeHash(route);

    const current = step(route);
    const views = [null, renderExams, () => renderLevels(route.exam), () => renderSections(route),
      () => route.set ? renderTask(route) : renderTeile(route)];
    root.querySelector('#examSteps').innerHTML = renderSteps(route);
    root.querySelector('#examView').innerHTML = views[current]();
    root.dataset.step = route.set ? 'task' : String(current);
    // Schreiben sets are writing tasks (js/writing-task.js); every other section plays questions (js/exam-task.js).
    const player = route.section?.id === 'schreiben' ? window.BAWritingTask : window.BAExamTask;
    // Öğrenci kapısı (js/student-gate.js): set dosyası yalnızca onaylı öğrenciye ve öğretmene indirilir; diğerleri tanıtım sayfasına gider.
    if (route.set) {
      const task = root.querySelector('#examTask');
      const options = { path: setPath(route), preserve: sameRoute, nav: nextStep(route), official: officialFor(route) };
      const open = window.BA_GATE?.ensure ? window.BA_GATE.ensure(routeHash(route)) : Promise.resolve(false);
      open.then(ok => { if (ok && task.isConnected) player?.render(task, options); });
    }

    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (focusNext) {
      focusNext = false;
      const title = root.querySelector('#examFlowTitle');
      title?.focus({ preventScroll: true });
      const top = root.getBoundingClientRect().top;
      // A set starts well below the hero: bring its heading to the top.
      if (route.set && !sameRoute) title?.scrollIntoView({ behavior, block: 'start' });
      else if (top < 0 || top > window.innerHeight * .6) root.scrollIntoView({ behavior, block: 'start' });
    } else if (route.set && openedDirectly) {
      root.querySelector('#examFlowTitle')?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    openedDirectly = false;
  }

  function setup() {
    const root = document.getElementById('examFlow');
    if (!root || !data) return;

    // Clicks on step links and cards change the hash; move focus to the new heading afterwards.
    // Links to #exercises/... and #grammar/... are opened by exercise-links.js and grammar.js.
    root.addEventListener('click', event => {
      // "Sonraki alıştırma" and the links after the last set also move focus to the new heading.
      const link = event.target.closest('a[href^="#exams"]');
      if (link && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) focusNext = true;
    });

    if (initialHash.startsWith('#exams/')) {
      history.replaceState({ ...(history.state || {}), baPage: 'exams' }, '', initialHash);
    }
    // app.js has already drawn the page for "#exams"; draw the restored address once more.
    rendered = '';
    openedDirectly = true;
    render();
  }

  window.addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#exams')) return;
    if (!document.getElementById('page-exams')?.classList.contains('active')) {
      window.BA?.showPage('exams', { historyMode: 'none', scroll: false });
    }
    render();
  });
  window.addEventListener('ba:pagechange', event => { if (event.detail?.page === 'exams') render(); });
  // On another page, draw again in the new language only when the exams page is opened.
  window.addEventListener('ba:languagechange', () => {
    if (location.hash.startsWith('#exams')) render(); else { rendered = ''; renderedRoute = ''; }
  });
  document.addEventListener('DOMContentLoaded', setup);
})();
