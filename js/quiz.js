
  // html-safe-names: levelTabs cards subResults rules examples correctDisplay detailedExplanation
(() => {
  const $ = (id) => document.getElementById(id);
  const state = {
    catalog:null,
    level:null,
    topicMeta:null,
    topicData:null,
    exercise:null,
    pool:[],
    index:0,
    selected:'',
    checked:false,
    score:0,
    wrong:[],
    hubSearch:'',
    responses:{}
  };

  const lang = () => window.BA?.lang || 'tr';
  // Texts live in js/app.js (hub… for the exercise hub, quiz… for the question screen).
  const t = (key) => window.BA?.t(key) || key;
  const fill = (key, values) => t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '');
  const localize = (value) => {
    if(value == null) return '';
    if(typeof value === 'string') return value;
    return value[lang()] || value.tr || value.de || value.en || '';
  };

  // Search: case, accents and Turkish dotted/dotless i are ignored ("Übung" = "ubung", "İsim" = "isim").
  const fold = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('de-DE').replace(/ı/g, 'i').replace(/ß/g, 'ss');

  // Sub-results match at the start of a word, so that "isim" does not find "değişim" once letters are folded.
  const startsWord = (text, query) => { const at = text.indexOf(query); if (at < 0) return false;
    for (let i = at; i >= 0; i = text.indexOf(query, i + 1)) if (i === 0 || !/[a-z0-9]/.test(text[i - 1])) return true;
    return false; };
  // Exercise packages (sub-headings) for the search: data/search-index.json, built by
  // scripts/build-search-index.mjs and loaded only when the learner starts typing.
  const searchIndex = { status:'idle', exercises:[] };
  function loadSearchIndex(){
    if(searchIndex.status !== 'idle') return;
    searchIndex.status = 'loading';
    fetch('data/search-index.json?v=2')
      .then(response => { if(!response.ok) throw new Error(response.status); return response.json(); })
      .then(data => { searchIndex.exercises = data.exercises || []; searchIndex.status = 'ready'; })
      .catch(() => { searchIndex.status = 'failed'; })
      .finally(() => { if(state.hubSearch && state.catalog) renderLevelsKeepFocus(); });
  }
  // Redraw the hub without losing the cursor in the search box.
  function renderLevelsKeepFocus(){
    const active = document.activeElement?.id === 'exerciseHubSearch';
    const caret = active ? document.activeElement.selectionStart : null;
    renderLevels();
    if(active){
      const input = $('exerciseHubSearch');
      input?.focus();
      if(caret != null) input?.setSelectionRange(caret, caret);
    }
  }

  function packageMatches(query, matchedTopics){
    if(searchIndex.status !== 'ready') return [];
    const rows = [];
    for(const item of searchIndex.exercises){
      // A topic that already matched is shown as a card; its packages are reached from there.
      if(matchedTopics.has(item.level + '/' + item.topic)) continue;
      if(!startsWord(fold(localize(item.title)), query)) continue;
      const level = state.catalog.levels.find(l => l.id === item.level);
      const topic = level?.topics.find(tp => tp.id === item.topic && tp.status === 'ready');
      if(topic) rows.push({ ...item, topicTitle: localize(topic.title) });
    }
    return rows;
  }

  // Word list under each checked question and on the result screen: nouns with their article and Turkish
  // meaning (also in the German and English interface). Each question lists its words in "vocab"; the
  // entries are in data/sozluk.json (scripts/sozluk.mjs). Only words the teacher has checked are shown; new words
  // ("checked": false) stay hidden until the teacher approves them in docs/sozluk-bekleyen.csv.
  // Exam sets (js/exam-task.js) do not use this.
  const vocab = { status:'idle', words:{}, promise:null };
  function loadVocab(){
    if(vocab.status === 'idle'){
      vocab.status = 'loading';
      vocab.promise = fetch('data/sozluk.json?v=3')
        .then(response => { if(!response.ok) throw new Error(response.status); return response.json(); })
        .then(data => { vocab.words = data.words || {}; vocab.status = 'ready'; })
        .catch(() => { vocab.status = 'failed'; });
    }
    return vocab.promise || Promise.resolve();
  }
  const exerciseVocab = () => [...new Set((state.exercise?.questions || []).flatMap(q => q.vocab || []))];
  function vocabHtml(keys, titleKey){
    if(vocab.status !== 'ready' || !keys?.length) return '';
    const items = [...new Set(keys)].map(key => [key, vocab.words[key]]).filter(([, w]) => w?.checked);
    if(!items.length) return '';
    return `<div class="quiz-vocab" data-vocab>
      <strong>${escapeHtml(t(titleKey))}</strong>
      ${lang() !== 'tr' ? `<small>${escapeHtml(t('vocabTurkishNote'))}</small>` : ''}
      <ul>${items.map(([key, w]) => `<li><span lang="de"><b>${escapeHtml(w.article)}</b> ${escapeHtml(w.word || key.split('|')[0])}${w.pluralOnly ? ` <small>(${escapeHtml(t('vocabPluralOnly'))})</small>` : ''}</span> <span aria-hidden="true">–</span> <span lang="tr">${escapeHtml(w.tr)}</span></li>`).join('')}</ul>
    </div>`;
  }
  // The dictionary may arrive after the answer was checked or the result was shown: add the lists then.
  function fillVocab(){
    const q = state.pool[state.index];
    const feedback = $('quizFeedback');
    if(state.checked && q?.vocab && feedback && !feedback.querySelector('[data-vocab]')) feedback.insertAdjacentHTML('beforeend', vocabHtml(q.vocab, 'vocabQuestion'));
    const slot = document.querySelector('#quizResult [data-vocab-slot]');
    if(slot && !slot.innerHTML.trim()) slot.innerHTML = vocabHtml(exerciseVocab(), 'vocabExercise');
  }

  function normalizeWritten(value){
    return String(value ?? '')
      .normalize('NFC')
      .trim()
      .toLocaleLowerCase('de-DE')
      // ä/ae, ö/oe, ü/ue, ß/ss count as the same spelling, also when mixed in one answer.
      .replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
      .replace(/[.!?,;:]+$/g,'')
      .replace(/\s+/g,' ');
  }

  function acceptedAnswers(q){
    const list=Array.isArray(q.answers) && q.answers.length ? q.answers : [q.correct];
    return list.map(normalizeWritten);
  }

  function isWritten(q){
    return q?.type==='text' || (!q?.options && (q?.answers || q?.correct));
  }
  function shuffleOptions(options){
  const shuffled = [...options];

  for(let i = shuffled.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

  function responseFor(q){
    if(!q) return {selected:'',checked:false,correct:false};
    return state.responses[q._index] || {selected:'',checked:false,correct:false};
  }

  function syncScoreAndWrong(){
    state.score=0;
    state.wrong=[];
    state.pool.forEach(q=>{
      const response=responseFor(q);
      if(!response.checked) return;
      if(response.correct) state.score++;
      else state.wrong.push(q);
    });
  }

  function ensurePreviousButton(){
    if($('prevQuestionBtn')) return;
    const actions=document.querySelector('#exerciseQuizView .quiz-actions');
    const check=$('checkAnswerBtn');
    if(!actions || !check) return;
    const btn=document.createElement('button');
    btn.className='btn ghost';
    btn.type='button';
    btn.id='prevQuestionBtn';
    btn.textContent=t('quizPrevious');
    actions.insertBefore(btn, check);
    btn.addEventListener('click', previousQuestion);
  }

  function injectHubCss(){
    if(document.getElementById('exerciseHubCss')) return;
    const link=document.createElement('link');
    link.id='exerciseHubCss';
    link.rel='stylesheet';
    link.href='css/exercises-hub.css?v=8';
    document.head.appendChild(link);
  }

  // Öğrenci kapısı (js/student-gate.js): bir konunun soru dosyası yalnızca onaylı öğrenciye ve öğretmene indirilir.
  // Diğerleri tanıtım sayfasına gider; dönüş adresi #exercises/<seviye>/<konu>[/<paket>[/q<n>]].
  function gateOpen(level, topic, exercise, question){
    const ids=[level, topic, exercise, question ? 'q'+question : null].filter(Boolean).map(v=>encodeURIComponent(String(v)));
    return window.BA_GATE?.ensure ? window.BA_GATE.ensure('#'+['exercises',...ids].join('/')) : Promise.resolve(false);
  }

  async function loadJSON(path){
    const response = await fetch(path, {cache:'no-store'});
    if(!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return response.json();
  }

  function showOnly(id){
    ['exerciseLevelView','exerciseTopicView','exerciseSetView','exerciseQuizView'].forEach(view=>{
      const el = $(view);
      if(el) el.hidden = view !== id;
    });
    const err = $('exerciseLoadError');
    if(err) err.hidden=true;
  }

  function showError(error){
    console.error(error);
    const err = $('exerciseLoadError');
    if(!err) return;
    err.textContent = t('loadError');
    err.hidden=false;
  }

  function updateBreadcrumb(){
    const el = $('exerciseBreadcrumb');
    if(!el) return;

    if(!state.topicMeta && !state.exercise){
      el.innerHTML='';
      return;
    }

    const parts = [];
    parts.push(`<button type="button" data-crumb="levels">${t('navExercises')}</button>`);
    if(state.level){
      parts.push(`<span class="sep">›</span><button type="button" data-crumb="topics">${escapeHtml(state.level.id)}</button>`);
    }
    if(state.topicMeta){
      parts.push(`<span class="sep">›</span><button type="button" data-crumb="sets">${escapeHtml(localize(state.topicMeta.title))}</button>`);
    }
    if(state.exercise){
      parts.push(`<span class="sep">›</span><span>${escapeHtml(localize(state.exercise.title))}</span>`);
    }
    el.innerHTML = parts.join('');
    el.querySelectorAll('[data-crumb]').forEach(btn=>btn.addEventListener('click',()=>{
      const target=btn.dataset.crumb;
      if(target==='levels') goLevels(false);
      if(target==='topics') goTopics(false);
      if(target==='sets') goSets(false);
    }));
  }

  // Ortak kaçışlayıcı: js/html.js (bu dosyadan önce yüklenir).
  function escapeHtml(value){ return window.baHtml.escapeHtml(value); }
  // Öğrenci kapısı (js/student-gate.js): vitrindeki konu, paket ve seviye sonu kartlarında kilit rozeti.
  // Onaylı öğrenci ve öğretmende css/base.css gizler (html[data-ba-access="open"]).
  function lockBadge(){
    return `<span class="ba-lock"><svg class="ba-lock-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor"/></svg><span>${escapeHtml(t('gateLock'))}</span></span>`;
  }

  function exerciseHistoryState(view){
  return {
    baPage:'exercises',
    baExerciseView:view,
    level:state.level?.id || null,
    topic:state.topicMeta?.id || state.topicData?.id || null,
    exercise:state.exercise?.id || null,
    question:view === 'quiz' ? state.index + 1 : null
  };
}
  function syncCurrentQuestionHistory(){
  if(!state.exercise) return;

  const hs = history.state || {};

  if(
    hs.baPage !== 'exercises' ||
    hs.baExerciseView !== 'quiz'
  ){
    return;
  }

  const question = state.index + 1;

  history.replaceState(
    {
      ...hs,
      baPage:'exercises',
      baExerciseView:'quiz',
      level:state.level?.id || state.topicData?.level || null,
      topic:state.topicMeta?.id || state.topicData?.id || null,
      exercise:state.exercise?.id || null,
      question
    },
    '',
    location.hash
  );

  window.dispatchEvent(
    new CustomEvent('ba:exercise-question-change', {
      detail:{
        level:state.level?.id || state.topicData?.level || null,
        topic:state.topicMeta?.id || state.topicData?.id || null,
        exercise:state.exercise?.id || null,
        question
      }
    })
  );
}
  function pushExerciseHistory(view){
    if(!history.pushState) return;
    history.pushState(exerciseHistoryState(view), '', '#exercises');
  }

  function currentDepth(){
    if(state.exercise) return 3;
    if(state.topicMeta || state.topicData) return 2;
    if(state.level) return 1;
    return 0;
  }

  function goBackToDepth(targetDepth, fallback){
    const delta=targetDepth-currentDepth();
    if(delta<0 && history.length>1){
      history.go(delta);
    }else{
      fallback();
    }
  }

  function renderLevels(){
    if(!state.catalog) return;

    const view=$('exerciseLevelView');
    if(!view) return;

    if(!state.level){
      state.level=state.catalog.levels[0] || null;
    }

    const query=fold((state.hubSearch || '').trim());
    const rows=[];

    if(query){
      state.catalog.levels.forEach(level=>{
        level.topics.forEach(topic=>{
          const haystack=fold([
            level.id,
            localize(topic.title),
            localize(topic.description)
          ].join(' '));
          if(haystack.includes(query)) rows.push({level,topic});
        });
      });
      loadSearchIndex();
    }else if(state.level){
      state.level.topics.forEach(topic=>rows.push({level:state.level,topic}));
    }

   const levelTabs=state.catalog.levels.map(level=>{
  return `<button class="exercise-discovery-level ba-level-tab ${state.level?.id===level.id && !query?'active':''}" type="button" aria-pressed="${state.level?.id===level.id && !query}" data-hub-level="${escapeHtml(level.id)}">
    <span class="exercise-discovery-level-code ba-level-code">${escapeHtml(level.id)}</span>
    <span class="exercise-discovery-level-name ba-level-name">${escapeHtml(localize(level.title))}</span>
    <span class="exercise-discovery-level-meta ba-level-meta">${level.topics.length} ${escapeHtml(t('hubTotal'))}</span>
  </button>`;
}).join('');

    const SUB_LIMIT=40;
    const packages=query ? packageMatches(query, new Set(rows.map(({level,topic})=>level.id+'/'+topic.id))) : [];
    const subNote=query && searchIndex.status==='loading' ? t('hubPackagesLoading')
      : query && searchIndex.status==='failed' ? t('hubPackagesFailed') : '';
    const subResults=packages.length ? `
      <section class="ba-subresults" aria-labelledby="hubPackagesTitle">
        <div class="ba-subresults-head">
          <h3 id="hubPackagesTitle">${escapeHtml(t('hubPackagesTitle'))}</h3>
          <span>${packages.length} ${escapeHtml(t('hubPackagesCount'))}</span>
        </div>
        <p class="ba-subresults-sub">${escapeHtml(t('hubPackagesSub'))}</p>
        <div class="ba-toc">${packages.slice(0,SUB_LIMIT).map(item=>`
          <a class="ba-toc-item" href="#exercises/${encodeURIComponent(item.level)}/${encodeURIComponent(item.topic)}/${encodeURIComponent(item.id)}" data-hub-package>
            <span class="ba-toc-top"><span class="ba-toc-level">${escapeHtml(item.level)}</span>${lockBadge() /* html-safe: sabit SVG + escapeHtml */}</span>
            <h4>${escapeHtml(localize(item.title))}</h4>
            <p>${escapeHtml(item.topicTitle)}</p>
            <span class="ba-toc-action">${escapeHtml(t('hubPackageOpen'))}</span>
            <span class="ba-toc-arrow" aria-hidden="true">→</span>
          </a>`).join('')}
        </div>
        ${packages.length>SUB_LIMIT ? `<p class="ba-subresults-more">${escapeHtml(fill('hubPackagesMore',{n:packages.length-SUB_LIMIT}))}</p>` : ''}
      </section>` : '';

    const cards=rows.length ? rows.map(({level,topic})=>{
      const ready=topic.status==='ready';
      return `<button class="exercise-discovery-topic ba-toc-item ${ready?'ready':'soon'}" type="button"
        data-hub-topic="${escapeHtml(topic.id)}" data-hub-topic-level="${escapeHtml(level.id)}" ${ready?'':'disabled'}>
        <div class="exercise-discovery-topic-top ba-toc-top">
          <span class="exercise-discovery-topic-level ba-toc-level">${escapeHtml(level.id)}</span>
          ${ready ? lockBadge() : `<span class="exercise-discovery-status soon">${escapeHtml(t('hubSoon'))}</span>` /* html-safe: sabit SVG + escapeHtml */}
        </div>
        <h3>${escapeHtml(localize(topic.title))}</h3>
        <p>${escapeHtml(localize(topic.description))}</p>
        <div class="exercise-discovery-topic-action ba-toc-action">${ready?escapeHtml(t('hubOpen')):escapeHtml(t('hubSoon'))}</div>
        ${ready?'<span class="ba-toc-arrow" aria-hidden="true">→</span>':''}
      </button>`;
    }).join('') : packages.length ? '' : `<div class="exercise-discovery-empty ba-toc-empty">
      <strong>${escapeHtml(t('hubEmptyTitle'))}</strong>
      <p>${escapeHtml(t('hubEmptySub'))}</p>
    </div>`;

    const levelForHeading=state.level?.id || 'A1';
    view.innerHTML=`
      <div class="exercise-discovery-toolbar">
        <div>
          <h2>${escapeHtml(t('hubTitle'))}</h2>
          <p>${escapeHtml(t('hubSubtitle'))}</p>
        </div>
        <div class="exercise-discovery-search ba-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <path d="m20 20-3.5-3.5"></path>
          </svg>
          <input id="exerciseHubSearch" type="search" autocomplete="off"
            aria-label="${escapeHtml(t('hubSearch'))}" placeholder="${escapeHtml(t('hubSearch'))}" value="${escapeHtml(state.hubSearch || '')}">
          <button id="exerciseHubSearchClear" class="${state.hubSearch?'visible':''}" type="button" aria-label="Clear">×</button>
        </div>
      </div>

      <div class="exercise-discovery-levels ba-level-tabs">${levelTabs}</div>
      ${query?`<div class="exercise-discovery-search-note">${escapeHtml(t('hubAllLevels'))}</div>`:''}

      <div class="exercise-discovery-heading">
        <div>
          <h3>${escapeHtml(query ? t('hubTitle') : fill('hubLevelHeading', {level:levelForHeading}))}</h3>
          <p>${escapeHtml(query ? t('hubAllLevels') : fill('hubLevelSub', {level:levelForHeading}))}</p>
        </div>
        <span>${rows.length} ${escapeHtml(t('hubResult'))}</span>
      </div>

      ${cards ? `<div class="exercise-discovery-grid ba-toc">${cards}</div>` : ''}
      ${!query && state.level?.levelExam ? `<section class="le-card" aria-labelledby="leCardTitle">
        <div>
          <p class="le-card-kicker">${escapeHtml(fill('leCardKicker',{level:state.level.id}))} ${lockBadge() /* html-safe: sabit SVG + escapeHtml */}</p>
          <h3 id="leCardTitle">${escapeHtml(fill('leCardTitle',{level:state.level.id}))}</h3>
          <p>${escapeHtml(fill('leCardText',{level:state.level.id}))}</p>
        </div>
        <a class="btn primary" href="#seviye-sonu/${escapeHtml(state.level.id)}" data-level-exam>${escapeHtml(t('leCardButton'))} <span aria-hidden="true">→</span></a>
      </section>` : ''}
      ${!query && state.level?.id==='A1' ? `<section class="kids-card" aria-labelledby="kidsCardTitle">
        <div class="kids-card-houses" aria-hidden="true">${['der','die','das'].map(a=>`<svg class="is-${escapeHtml(a)}" viewBox="0 0 100 110"><path class="k-roof" d="M8 50L50 12l42 38z"/><rect class="k-wall" x="16" y="48" width="68" height="56"/><rect class="k-win" x="38" y="64" width="24" height="22" rx="3"/></svg>`).join('')}</div>
        <div>
          <p class="kids-card-kicker">${escapeHtml(t('kidsCardKicker'))}</p>
          <h3 id="kidsCardTitle">${escapeHtml(t('kidsCardTitle'))}</h3>
          <p>${escapeHtml(t('kidsCardText'))}</p>
        </div>
        <a class="btn primary" href="#artikel-evleri" data-kids-game>${escapeHtml(t('kidsCardButton'))} <span aria-hidden="true">→</span></a>
      </section>
      <section class="kids-card" aria-labelledby="alfabeCardTitle">
        <div class="kids-card-letters" aria-hidden="true">${['A','B','C'].map((l,i)=>`<span class="is-${escapeHtml(['der','die','das'][i])}">${escapeHtml(l)}</span>`).join('')}</div>
        <div>
          <p class="kids-card-kicker">${escapeHtml(t('alfabeCardKicker'))}</p>
          <h3 id="alfabeCardTitle">${escapeHtml(t('alfabeCardTitle'))}</h3>
          <p>${escapeHtml(t('alfabeCardText'))}</p>
        </div>
        <a class="btn primary" href="/almanca-alfabe/" data-alfabe-game>${escapeHtml(t('kidsCardButton'))} <span aria-hidden="true">→</span></a>
      </section>` : ''}
      ${subNote ? `<p class="ba-subresults-note" role="status">${escapeHtml(subNote)}</p>` : ''}
      ${subResults}
    `;

    view.querySelectorAll('[data-hub-level]').forEach(btn=>btn.addEventListener('click',()=>{
      const level=state.catalog.levels.find(item=>item.id===btn.dataset.hubLevel);
      if(!level) return;
      state.level=level;
      state.hubSearch='';
      renderLevels();
      updateBreadcrumb();
    }));

    const search=view.querySelector('#exerciseHubSearch');
    const clear=view.querySelector('#exerciseHubSearchClear');

    search?.addEventListener('input',()=>{
      state.hubSearch=search.value;
      renderLevels();
      const next=$('exerciseHubSearch');
      if(next){
        next.focus();
        next.setSelectionRange(next.value.length,next.value.length);
      }
    });

    clear?.addEventListener('click',()=>{
      state.hubSearch='';
      renderLevels();
      $('exerciseHubSearch')?.focus();
    });

    view.querySelectorAll('.exercise-discovery-topic.ready').forEach(btn=>btn.addEventListener('click',()=>{
      const level=state.catalog.levels.find(item=>item.id===btn.dataset.hubTopicLevel);
      if(!level) return;
      state.level=level;
      state.hubSearch='';
      openTopic(btn.dataset.hubTopic);
    }));
  }

  function openLevel(levelId, writeHistory=true){
    state.level = state.catalog.levels.find(l=>l.id===levelId) || state.catalog.levels[0] || null;
    state.topicMeta=null; state.topicData=null; state.exercise=null; state.hubSearch='';
    renderLevels();
    showOnly('exerciseLevelView');
    updateBreadcrumb();
    if(writeHistory && history.replaceState){
      history.replaceState({
        ...(history.state || {}),
        baPage:'exercises',
        baExerciseView:'topics',
        level:state.level?.id || null,
        topic:null,
        exercise:null
      }, '', '#exercises');
    }
    window.scrollTo({top:document.getElementById('page-exercises')?.offsetTop || 0, behavior:'smooth'});
  }

  function renderTopics(){
    renderLevels();
  }

  async function openTopic(topicId, writeHistory=true){
    try{
      const meta=state.level.topics.find(topic=>topic.id===topicId);
      if(!meta?.path) return;
      if(!await gateOpen(state.level?.id, topicId)) return;
      state.topicMeta=meta;
      state.topicData=await loadJSON(meta.path);
      state.exercise=null;
      renderSets();
      showOnly('exerciseSetView');
      updateBreadcrumb();
      if(writeHistory){
        if(history.replaceState){
          history.replaceState({
            ...(history.state || {}),
            baPage:'exercises',
            baExerciseView:'topics',
            level:state.level?.id || null,
            topic:null,
            exercise:null
          }, '', '#exercises');
        }
        pushExerciseHistory('sets');
      }
      window.scrollTo({top:document.getElementById('page-exercises')?.offsetTop || 0, behavior:'smooth'});
    }catch(error){ showError(error); }
  }

  function renderSets(){
    if(!state.topicData) return;
    const overview=$('topicOverview');
    if(overview){
      overview.innerHTML=`<h2>${escapeHtml(localize(state.topicData.title))}</h2>
        <p>${escapeHtml(localize(state.topicData.description))}</p>`;
    }
    const grid=$('exerciseSetGrid');
    if(!grid) return;
    const exercises=state.topicData.exercises || [];
    if(!exercises.length){
      grid.innerHTML=`<div class="empty">${t('noExercises')}</div>`;
      return;
    }
    grid.innerHTML=exercises.map(ex=>{
      const hasWritten=(ex.questions || []).some(q=>isWritten(q));
      return `<article class="exercise-set-card">
      <div class="exercise-set-copy">
      <div class="set-meta">
        <span class="set-chip">${escapeHtml(localize(ex.difficulty))}</span>
        <span class="set-chip">${ex.questions?.length || 0} ${t('questions')}</span>
        ${hasWritten?`<span class="set-chip">${escapeHtml(t('quizWrittenChip'))}</span>`:''}
      </div>
      <h3>${escapeHtml(localize(ex.title))}</h3>
      <p>${escapeHtml(localize(ex.description))}</p>
      </div>
      <button class="btn primary" type="button" data-exercise="${escapeHtml(ex.id)}">${t('openExercise')} <span aria-hidden="true">→</span></button>
    </article>`}).join('');
    grid.querySelectorAll('[data-exercise]').forEach(btn=>btn.addEventListener('click',()=>startExercise(btn.dataset.exercise)));
  }

  // The side lesson panel is off for every exercise. Set this to true to show it again;
  // an exercise can still opt out with hideLesson:true. Lesson data stays in the JSON files.
  const SHOW_LESSON_PANEL=false;

  function renderLesson(){
    const panel=$('dynamicLessonPanel');
    if(!panel || !state.topicData) return;

    const layout=panel.closest('.learn-layout');
    const hide=!SHOW_LESSON_PANEL || state.exercise?.hideLesson===true;
    panel.hidden=hide;
    layout?.classList.toggle('solo-quiz', hide);

    if(hide){
      panel.innerHTML='';
      return;
    }

    const lesson=state.topicData.lesson || {};
    const rules=(lesson.rules || []).map(rule=>`<div><strong>${escapeHtml(rule.label)}</strong><span>${escapeHtml(localize(rule.text))}</span></div>`).join('');
    const examples=(lesson.examples || []).map(item=>`<div class="example-line">${escapeHtml(item)}</div>`).join('');
    panel.innerHTML=`
      <h3 class="lesson-panel-title">${escapeHtml(localize(lesson.title))}</h3>
      <p class="sub">${escapeHtml(localize(lesson.intro))}</p>
      ${rules?`<div class="lesson-rule dynamic-rules">${rules}</div>`:''}
      ${examples?`<div class="lesson-content-block"><h4>${t('lessonExamples')}</h4><div class="example-list">${examples}</div></div>`:''}
      ${lesson.tip?`<p class="module-note"><strong>${t('lessonTip')}:</strong> ${escapeHtml(localize(lesson.tip))}</p>`:''}
    `;
  }

  // "Konuyu çalış": the topic's lesson comes from data/grammar-index.json and data/<level>-grammar.json.
  let grammarIndexPromise=null;
  const grammarLessonPromises={};
  function grammarLessonIds(level){
    grammarIndexPromise ||= loadJSON('data/grammar-index.json').catch(error=>{grammarIndexPromise=null;throw error;});
    return grammarLessonPromises[level] ||= grammarIndexPromise.then(index=>{
      const path=index.levels?.[level];
      return path ? loadJSON(path).then(data=>new Set((data.lessons || []).map(lesson=>lesson.id))) : new Set();
    }).catch(error=>{delete grammarLessonPromises[level];throw error;});
  }

  function currentIds(){
    return {
      level:state.topicData?.level || state.level?.id || null,
      topic:state.topicData?.id || state.topicMeta?.id || null,
      exercise:state.exercise?.id || null,
      question:state.index+1
    };
  }

  const grammarHash=(level,topic)=>`#grammar/${encodeURIComponent(level)}/${encodeURIComponent(topic)}`;

  function ensureStudyButton(){
    const toolbar=document.querySelector('#exerciseQuizView .hub-toolbar');
    if(!toolbar || $('studyTopicBtn')) return;
    const link=document.createElement('a');
    link.id='studyTopicBtn';
    link.className='btn ghost hub-study';
    link.hidden=true;
    link.dataset.studyTopic='';
    toolbar.appendChild(link);
  }

  async function updateStudyButtons(){
    ensureStudyButton();
    const {level,topic}=currentIds();
    const links=document.querySelectorAll('#exerciseQuizView [data-study-topic]');
    links.forEach(link=>{
      link.textContent=t('quizStudyTopic');
      link.hidden=true;
    });
    if(!level || !topic) return;
    let available=false;
    try{ available=(await grammarLessonIds(level)).has(topic); }
    catch(error){ console.warn('Gramer dizini yüklenemedi', error); }
    // Skip if the student moved to another topic while the lesson list was loading.
    const now=currentIds();
    if(!available || now.level!==level || now.topic!==topic) return;
    document.querySelectorAll('#exerciseQuizView [data-study-topic]').forEach(link=>{
      link.href=grammarHash(level,topic);
      link.hidden=false;
    });
  }

  function studyTopic(event){
    const link=event.target.closest?.('#exerciseQuizView [data-study-topic]');
    if(!link || link.hidden) return;
    // Let modified clicks open the lesson in a new tab.
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button>0) return;
    event.preventDefault();
    const {level,topic,exercise,question}=currentIds();
    if(!level || !topic) return;
    // Same tab: the quiz stays in memory, so coming back keeps its answers and result.
    // baReturn lets the grammar page offer "Alıştırmaya dön"; baReturnDepth counts entries back to the quiz.
    history.pushState({
      baPage:'grammar',
      grammarLevel:level,
      grammarTopic:topic,
      baReturn:{level,topic,exercise,question},
      baReturnDepth:1
    }, '', grammarHash(level,topic));
    window.BA?.showPage('grammar', {historyMode:'none'});
  }

  function startExercise(exerciseId, writeHistory=true){
    state.exercise=state.topicData.exercises.find(ex=>ex.id===exerciseId);
    if(!state.exercise) return;
    resetQuiz(state.exercise.questions || []);
    if(exerciseVocab().length) loadVocab().then(fillVocab);
    renderLesson();
    updateStudyButtons();
    showOnly('exerciseQuizView');
    updateBreadcrumb();
    if(writeHistory) pushExerciseHistory('quiz');
    window.scrollTo({top:document.getElementById('page-exercises')?.offsetTop || 0, behavior:'smooth'});
  }

  function bestScoreKey(){
    const level=state.topicData?.level || state.level?.id || 'level';
    const topic=state.topicData?.id || state.topicMeta?.id || 'topic';
    const ex=state.exercise?.id || 'exercise';
    return `baBestScore:${level}:${topic}:${ex}`;
  }

function updateBestScore(){
  const el=$('bestScore');
  if(!el) return;

  const best=Number(localStorage.getItem(bestScoreKey()) || 0);

  el.textContent=
    `${t('bestLabel')}: ${best ? best+'/'+state.pool.length : '—'}`;
}

 function resetQuiz(pool){
  state.pool=pool.map((q,i)=>({
    ...q,
    options:Array.isArray(q.options)
      ? shuffleOptions(q.options)
      : q.options,
    _index:i
  }));

  state.index=0;
  state.selected='';
  state.checked=false;
  state.score=0;
  state.wrong=[];
  state.responses={};
  renderQuiz();
}
  function renderQuiz(){
    const q=state.pool[state.index];
    if(!q) return;
    const result=$('quizResult'), view=$('quizView');
    if(!result || !view) return;

    ensurePreviousButton();

    result.hidden=true;
    view.hidden=false;
    $('quizCounter').textContent=`${t('questionLabelQuiz')} ${state.index+1} / ${state.pool.length}`;
    $('progressBar').style.width=`${(state.index/state.pool.length)*100}%`;
    $('quizQuestion').textContent=q.sentence;
    $('quizWord').textContent=`${state.topicData.level} · ${localize(state.topicData.title)} · ${q.word || ''}`;

    const response=responseFor(q);
    state.selected=response.selected || '';
    state.checked=Boolean(response.checked);

    const options=$('quizOptions');
    if(isWritten(q)){
      options.innerHTML=`
        <div class="written-answer-wrap">
          <label for="writtenAnswerInput">${escapeHtml(t('quizWrittenHint'))}</label>
          ${q.multiline
            ? `<textarea id="writtenAnswerInput" class="written-answer-input" rows="3" placeholder="${escapeHtml(t('quizWrittenPlaceholder'))}">${escapeHtml(state.selected)}</textarea>`
            : `<input id="writtenAnswerInput" class="written-answer-input" type="text" autocomplete="off" spellcheck="false" placeholder="${escapeHtml(t('quizWrittenPlaceholder'))}" value="${escapeHtml(state.selected)}">`
          }
        </div>`;
      const input=$('writtenAnswerInput');
      if(input){
        input.disabled=state.checked;
        input.addEventListener('keydown',event=>{
          if(event.key!=='Enter' || event.isComposing || event.keyCode===229) return;
          if(q.multiline && event.shiftKey) return;
          event.preventDefault();
          checkAnswer();
        });
        input.addEventListener('input',()=>{
          state.selected=input.value;
          state.responses[q._index]={...responseFor(q),selected:input.value};
        });
      }
    }else{
      options.innerHTML=(q.options || []).map((opt,i)=>`<button class="quiz-option" type="button" aria-pressed="${opt===state.selected}" data-answer="${escapeHtml(opt)}"><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${escapeHtml(opt)}</span></button>`).join('');
      options.querySelectorAll('.quiz-option').forEach(btn=>{
        btn.addEventListener('click',()=>selectAnswer(btn.dataset.answer));
        if(btn.dataset.answer===state.selected) btn.classList.add('selected');
        if(state.checked) btn.disabled=true;
      });
    }

    const feedback=$('quizFeedback');
    feedback.className='quiz-feedback';
    feedback.innerHTML='';

    const prev=$('prevQuestionBtn');
    if(prev){
      prev.hidden=state.index<=0;
      prev.textContent=t('quizPrevious');
    }

    $('nextQuestionBtn').textContent=state.index===state.pool.length-1?t('finishQuiz'):t('nextQuestion');

    if(state.checked){
      renderCheckedQuestion(q, response);
    }else{
      $('checkAnswerBtn').hidden=false;
      $('checkAnswerBtn').disabled=false;
      $('nextQuestionBtn').hidden=true;
    }

    updateBestScore(); 
    syncCurrentQuestionHistory();
  }

  function selectAnswer(answer){
    if(state.checked) return;
    const q=state.pool[state.index];
    state.selected=answer;
    state.responses[q._index]={...responseFor(q),selected:answer};
    document.querySelectorAll('#quizOptions .quiz-option').forEach(btn=>{
      const on=btn.dataset.answer===answer;
      btn.classList.toggle('selected',on);
      btn.setAttribute('aria-pressed',String(on));
    });
  }

function renderCheckedQuestion(q, response){
  const feedback=$('quizFeedback');

  const detailedExplanation =
    escapeHtml(localize(q.explanations));

  const correctDisplay =
    escapeHtml(q.correct || (q.answers?.[0] || ''));

  if(response.correct){

    feedback.className='quiz-feedback show good';

    feedback.innerHTML=`
      <strong>${t('correctTitle')}</strong>
      <div class="correct-short-feedback">
        ${escapeHtml(t('quizCorrectShort'))}
      </div>
    `;

  }else{

    feedback.className='quiz-feedback show bad';

    feedback.innerHTML=`
      <strong>${t('wrongTitle')}</strong>

      ${
        correctDisplay
          ? `<div class="correct-answer-line">
               ${escapeHtml(t('quizCorrectAnswer'))}:
               <b>${correctDisplay}</b>
             </div>`
          : ''
      }

      ${
        detailedExplanation
          ? `<div class="wrong-explanation">
               <strong>${escapeHtml(t('quizWhyWrong'))}</strong>
               <p>${detailedExplanation}</p>
             </div>`
          : ''
      }
    `;
  }

  if(q.vocab) feedback.insertAdjacentHTML('beforeend', vocabHtml(q.vocab, 'vocabQuestion'));

  if(isWritten(q)){
    const input=$('writtenAnswerInput');
    if(input) input.disabled=true;
  }else{
    document
      .querySelectorAll('#quizOptions .quiz-option')
      .forEach(btn=>{
        btn.disabled=true;
        btn.classList.remove('selected');

        btn.querySelector('.option-state')?.remove();
        if(btn.dataset.answer===q.correct){
          btn.classList.add('correct');
          btn.insertAdjacentHTML('beforeend',`<span class="option-state"><span aria-hidden="true">✓</span> ${escapeHtml(t('quizCorrectAnswer'))}</span>`);
        }else if(btn.dataset.answer===response.selected){
          btn.classList.add('wrong');
          btn.insertAdjacentHTML('beforeend',`<span class="option-state"><span aria-hidden="true">✗</span> ${escapeHtml(t('quizYourAnswer'))}</span>`);
        }
      });
  }

  $('checkAnswerBtn').hidden=true;
  $('nextQuestionBtn').hidden=false;

  $('progressBar').style.width=
    `${((state.index+1)/state.pool.length)*100}%`;
}

  function checkAnswer(){
    if(state.checked) return;
    const q=state.pool[state.index];
    const feedback=$('quizFeedback');

    if(isWritten(q)){
      const input=$('writtenAnswerInput');
      state.selected=(input?.value || '').trim();
    }

    if(!state.selected){
      feedback.className='quiz-feedback show bad';
      feedback.innerHTML=`<strong>${t('selectAnswer')}</strong>`;
      return;
    }

    const correct=isWritten(q)
      ? acceptedAnswers(q).includes(normalizeWritten(state.selected))
      : state.selected===q.correct;

    state.responses[q._index]={
      selected:state.selected,
      checked:true,
      correct
    };
    state.checked=true;

    syncScoreAndWrong();
    renderCheckedQuestion(q, state.responses[q._index]);
  }

  function previousQuestion(){
    if(state.index<=0) return;
    state.index--;
    renderQuiz();
  }

function goToQuestion(number){
  if(!state.pool.length) return;

  let target = Number.parseInt(number, 10);

  if(!Number.isFinite(target)){
    target = 1;
  }

  target = Math.max(1, Math.min(target, state.pool.length));

  state.index = target - 1;
  renderQuiz();

  window.scrollTo({
    top: document.getElementById('page-exercises')?.offsetTop || 0,
    behavior:'auto'
  });
}

  function nextQuestion(){
    const q=state.pool[state.index];
    if(!responseFor(q).checked) return;
    if(state.index<state.pool.length-1){
      state.index++;
      renderQuiz();
    }else{
      syncScoreAndWrong();
      showResult();
      // Only a real finish is reported (showResult also runs again on language change).
      // js/account/session.js saves it for signed-in students; guests are unaffected.
      window.dispatchEvent(new CustomEvent('ba:exercise-finished', {detail:{
        level:state.topicData?.level || state.level?.id,
        topic:state.topicData?.id || state.topicMeta?.id,
        exercise:state.exercise?.id,
        score:state.score,
        total:state.pool.length
      }}));
    }
  }
  function getNextExercise(){
  const exercises = state.topicData?.exercises || [];
  const currentIndex = exercises.findIndex(
    ex => ex.id === state.exercise?.id
  );

  if(
    currentIndex < 0 ||
    currentIndex >= exercises.length - 1
  ){
    return null;
  }

  return exercises[currentIndex + 1];
}

function startNextExercise(){
  const nextExercise = getNextExercise();

  if(!nextExercise) return;

  startExercise(nextExercise.id, true);
}

  function showResult(){
    syncScoreAndWrong();
    const view=$('quizView'), result=$('quizResult');
    if(!view || !result) return;
    view.hidden=true; result.hidden=false;
    const total=state.pool.length;
    const percent=Math.round((state.score/total)*100);
    const currentBest=Number(localStorage.getItem(bestScoreKey()) || 0);
    if(state.score>currentBest) localStorage.setItem(bestScoreKey(), String(state.score));
    // The topic title goes into the message; the texts must fit every topic (js/app.js result…).
    const message=fill(percent>=90?'resultPerfect':percent>=70?'resultGood':'resultPractice', {topic:localize(state.topicData?.title || state.topicMeta?.title)});
    const nextExercise=getNextExercise();
    const wrongHtml=state.wrong.length
      ? `<div class="wrong-summary"><strong>${t('wrongAnswersTitle')}</strong>${state.wrong.map(q=>`<div><strong>${escapeHtml(q.correct || q.answers?.[0] || '')} ${escapeHtml(q.word || '')}</strong><br><small>${escapeHtml(localize(q.explanations))}</small></div>`).join('')}</div>`
      : `<div class="notice result-notice">${t('noWrongAnswers')}</div>`;
    result.innerHTML=`<div class="result-box">
      <h3>${escapeHtml(localize(state.exercise.title))}</h3>
      <div class="result-score"><div><strong>${Number(state.score)}/${Number(total)}</strong><span>${Number(percent)}% ${t('scoreLabel')}</span></div></div>
      <p class="result-message">${escapeHtml(message)}</p>
      ${wrongHtml}
      <div data-vocab-slot>${vocabHtml(exerciseVocab(), 'vocabExercise')}</div>
      <div class="quiz-actions result-actions">
  <button class="btn primary" type="button" id="restartQuizBtn">
    ${t('restartQuiz')}
  </button>

  ${state.wrong.length
    ? `<button class="btn gold" type="button" id="retryWrongBtn">
         ${t('retryWrong')}
       </button>`
    : ''
  }

  <button class="btn ghost" type="button" id="resultBackBtn">
    ${t('backToExercises')}
  </button>

  <a class="btn ghost" id="resultStudyTopicBtn" data-study-topic hidden>${escapeHtml(t('quizStudyTopic'))}</a>

  ${nextExercise
    ? `<button class="btn gold" type="button" id="nextExerciseBtn">
         ${escapeHtml(t('quizNextExercise'))}
       </button>`
    : ''
  }
</div>
    </div>`;
    $('restartQuizBtn')?.addEventListener('click',()=>resetQuiz(state.exercise.questions || []));
    $('retryWrongBtn')?.addEventListener('click',()=>resetQuiz(state.wrong.map(q=>({...q}))));
    $('resultBackBtn')?.addEventListener('click',()=>goBackToDepth(2, ()=>goSets(false)));
    $('nextExerciseBtn')?.addEventListener('click', startNextExercise);
    updateStudyButtons();
  }

  function goLevels(writeHistory=false){
    state.level=state.catalog?.levels?.[0] || null;
    state.topicMeta=null; state.topicData=null; state.exercise=null; state.hubSearch='';
    showOnly('exerciseLevelView');
    renderLevels();
    updateBreadcrumb();
    if(writeHistory) pushExerciseHistory('levels');
  }
  function goTopics(writeHistory=false){
    if(!state.level) state.level=state.catalog?.levels?.[0] || null;
    state.topicMeta=null; state.topicData=null; state.exercise=null; state.hubSearch='';
    renderLevels();
    showOnly('exerciseLevelView');
    updateBreadcrumb();
    if(writeHistory) pushExerciseHistory('topics');
  }
  function goSets(writeHistory=false){
    if(!state.topicData){ goTopics(); return; }
    state.exercise=null;
    renderSets();
    showOnly('exerciseSetView');
    updateBreadcrumb();
    if(writeHistory) pushExerciseHistory('sets');
  }

  // fresh: a deep link (exercise-links.js) always starts the exercise anew, even if it is still in memory.
  async function restoreHistoryState(histState, {fresh=false}={}){
    if(!state.catalog) return;
    const page=histState?.baPage || (location.hash || '#home').slice(1).split('/')[0];
    if(page!=='exercises') return;

    const view=histState?.baExerciseView || 'levels';
    if(view==='levels'){
      const requested=state.catalog.levels.find(l=>l.id===histState?.level);
      state.level=requested || state.catalog.levels[0] || null;
      goTopics(false);
      return;
    }

    const level=state.catalog.levels.find(l=>l.id===histState.level);
    if(!level){
      goLevels(false);
      return;
    }
    state.level=level;

    if(view==='topics'){
      state.topicMeta=null; state.topicData=null; state.exercise=null; state.hubSearch='';
      renderLevels();
      showOnly('exerciseLevelView');
      updateBreadcrumb();
      return;
    }

    const meta=level.topics.find(topic=>topic.id===histState.topic);
    if(!meta?.path){
      goTopics(false);
      return;
    }

    // Back from the grammar page to the quiz that is still in memory: keep answers and the result screen.
    if(!fresh && view==='quiz' && state.exercise?.id===histState.exercise && state.topicData?.id===meta.id && state.pool.length){
      state.topicMeta=meta;
      showOnly('exerciseQuizView');
      updateBreadcrumb();
      if($('quizResult')?.hidden && histState.question && Number(histState.question)!==state.index+1){
        goToQuestion(histState.question);
      }else{
        window.scrollTo({top:document.getElementById('page-exercises')?.offsetTop || 0, behavior:'auto'});
      }
      return;
    }

    try{
      if(!await gateOpen(level.id, meta.id, view==='quiz' ? histState.exercise : null, view==='quiz' ? histState.question : null)) return;
      state.topicMeta=meta;
      state.topicData=await loadJSON(meta.path);
      state.exercise=null;

      if(view==='sets'){
        renderSets();
        showOnly('exerciseSetView');
        updateBreadcrumb();
        return;
      }

      if(view==='quiz'){
        const exercise=state.topicData.exercises?.find(ex=>ex.id===histState.exercise);
        if(!exercise){
          renderSets();
          showOnly('exerciseSetView');
          updateBreadcrumb();
          return;
        }
       startExercise(exercise.id, false);

if(histState.question){
  goToQuestion(histState.question);
}

return;
      }

      goLevels(false);
    }catch(error){
      showError(error);
    }
  }

  function rerenderForLanguage(){
    if(!state.catalog) return;
    if($('exerciseLevelView')?.hidden===false) renderLevels();
    if($('exerciseTopicView')?.hidden===false) renderLevels();
    if($('exerciseSetView')?.hidden===false) renderSets();
    if($('exerciseQuizView')?.hidden===false){
      renderLesson();
      if($('quizResult')?.hidden) renderQuiz();
      else showResult();
      updateStudyButtons();
    }
    updateBreadcrumb();
  }

  async function init(){
    try{
      injectHubCss();
      state.catalog=await loadJSON('data/catalog.json');
      state.level=state.catalog.levels[0] || null;
      renderLevels();
      updateBreadcrumb();
      $('backToLevelsBtn')?.addEventListener('click',()=>goBackToDepth(0, ()=>goLevels(false)));
      $('backToTopicsBtn')?.addEventListener('click',()=>goBackToDepth(1, ()=>goTopics(false)));
      $('backToSetsBtn')?.addEventListener('click',()=>goBackToDepth(2, ()=>goSets(false)));
      ensurePreviousButton();
      ensureStudyButton();
      $('exerciseQuizView')?.addEventListener('click', studyTopic);
      $('checkAnswerBtn')?.addEventListener('click',checkAnswer);
      $('nextQuestionBtn')?.addEventListener('click',nextQuestion);
      await restoreHistoryState(history.state);
    }catch(error){ showError(error); }
  }
  // What is on screen now, in the shape of an exercise history state.
  function currentView(){
    const ids=currentIds();
    const view=state.exercise ? 'quiz' : (state.topicData ? 'sets' : 'topics');
    return {view, level:state.level?.id || ids.level, topic:view==='topics' ? null : ids.topic, exercise:view==='quiz' ? ids.exercise : null, question:view==='quiz' ? ids.question : null};
  }

  window.BAQuiz = {
  ...(window.BAQuiz || {}),
  goToQuestion,
  isReady: () => Boolean(state.catalog),
  // Opens #exercises/<level>/<topic>/<exercise>/q<n> without writing history; the caller replaces the
  // current entry, so the back button returns to the page the link was opened from.
  openDeepLink: async ({level, topic, exercise, question}) => {
    if(!state.catalog) throw new Error('Exercise catalog is not ready');
    const view=exercise ? 'quiz' : (topic ? 'sets' : 'topics');
    await restoreHistoryState({baPage:'exercises', baExerciseView:view, level, topic, exercise, question}, {fresh:true});
    return currentView();
  },
  getCurrentQuestion: () => state.index + 1,
  openTopic: async (levelId, topicId) => {
    if(!state.catalog) throw new Error('Exercise catalog is not ready');
    const level=state.catalog.levels.find(item=>item.id===levelId);
    if(!level?.topics.some(item=>item.id===topicId && item.path)) throw new Error('Exercise topic not found');
    window.BA.showPage('exercises');
    state.level=level;
    await openTopic(topicId,true);
    // Öğrenci kapısı tanıtım sayfasına yönlendirdiyse hata gösterilmez.
    if(window.BA_GATE?.status!=='open') return;
    if(state.topicData?.id!==topicId) throw new Error('Exercise topic could not be loaded');
  }
};

  window.addEventListener('popstate', event=>restoreHistoryState(event.state));
  window.addEventListener('ba:pagechange', event=>{
    if(event.detail?.page==='exercises' && !history.state?.baExerciseView && state.catalog){
      goLevels(false);
    }
  });
  window.addEventListener('ba:languagechange',rerenderForLanguage);
  document.addEventListener('DOMContentLoaded',init);
})();
