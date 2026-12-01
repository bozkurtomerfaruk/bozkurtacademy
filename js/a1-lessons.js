(() => {
 'use strict';
 // Status and error texts live in js/app.js (grammarLesson…, grammarComment…); the lesson itself is Turkish.
 const t = key => window.BA?.t ? window.BA.t(key) : key;
 // Ortak kaçışlayıcı ve adres denetimi: js/html.js (bu dosyadan önce yüklenir; statik sayfa üretiminde de).
 // html-safe-names: cls body caption figure() section() tiles()
 const h = value => window.baHtml.escapeHtml(value);
 const safeUrl = value => window.baHtml.safeUrl(value);
 const dataPromises={};
 function load(level='A1') {
   if (!/^[AB][12]$/.test(level)) return Promise.reject(Error('Geçersiz seviye'));
   if (!dataPromises[level]) dataPromises[level] = fetch('/data/'+level.toLowerCase()+'-grammar.json?v=9').then(r=>{if(!r.ok)throw Error('Dersler yüklenemedi');return r.json();}).catch(e=>{delete dataPromises[level];throw e;});
   return dataPromises[level];
 }
 const tiles = (items,cls='') => `<div class="lesson-diagram-tiles ${cls}">${items.map(([main,sub])=>`<div><strong lang="de">${h(main)}</strong><span>${h(sub)}</span></div>`).join('')}</div>`;
 function figure(f) {
   let body='',caption='';
   if(f.type==='sentence') {body=tiles(f.parts.map((p,i)=>[p,f.labels[i]]),'sentence-tiles');caption='Cümleyi parçalara ayır: her kutu bir görevi gösterir.';}
   if(f.type==='articles') {body=tiles([['der Tisch','maskulin'],['die Tasche','feminin'],['das Buch','neutral']]);caption='İsmi ve artikelini tek bir öğrenme birimi olarak düşün.';}
   if(f.type==='plural') {body=tiles([['das Buch','bir kitap'],['→','tekilden çoğula'],['die Bücher','birden fazla kitap']]);caption='Hem artikel hem ismin biçimi değişebilir.';}
   if(f.type==='ownership') {body=tiles([['Paul → sein-','Sahip kökü seçtirir'],['die Tasche → -e','İsim eki seçtirir'],['seine Tasche','İki bilgiyi birleştir']]);caption='Kök ve ek iki farklı sorunun cevabıdır.';}
   if(f.type==='timeline') {body=tiles([['vor einem Jahr','Şimdiden bir yıl önce'],['seit einem Jahr → jetzt','O zaman başladı, şimdi sürüyor'],['in einem Jahr','Şimdiden bir yıl sonra']],'timeline-tiles');caption='vor / seit / in: aynı süre, üç farklı zaman anlamı.';}
   if(f.type==='clock') {body=`<svg viewBox="0 0 240 240" role="img" aria-label="Saat dokuz buçuk: Almancada halb zehn"><circle cx="120" cy="120" r="98"/><text x="120" y="43">12</text><text x="203" y="126">3</text><text x="120" y="211">6</text><text x="37" y="126">9</text><path d="M120 120 L120 188 M120 120 L66 104"/><circle cx="120" cy="120" r="5"/></svg><p lang="de"><strong>09:30 = halb zehn</strong></p>`;caption='Yarım saatten sonraki saati söyle: 09.30 için zehn.';}
   if(f.type==='space') {body=`<svg viewBox="0 0 560 190" role="img" aria-label="Kutu içindeki top konumu, kutuya doğru ok hedefi, kutudan çıkan ok kökeni gösterir"><g><rect x="34" y="20" width="110" height="110"/><circle cx="89" cy="75" r="18"/><text x="89" y="164">Wo? · in dem</text></g><g><rect x="225" y="20" width="110" height="110"/><path d="M178 75 H272 m-12 -12 12 12 -12 12"/><text x="280" y="164">Wohin? · in das</text></g><g><rect x="416" y="20" width="110" height="110"/><path d="M465 75 H550 m-12 -12 12 12 -12 12"/><text x="470" y="164">Woher? · aus dem</text></g></svg>`;caption='Konum, hedef ve köken: önce hangi soruyu cevapladığını belirle.';}
   if(f.type==='tiles') {body=tiles(f.items);caption=f.caption;}
   if(f.type==='reflexive') {body='<svg viewBox="0 0 420 150" role="img" aria-label="Eylem özneye geri döner: ich wasche mich"><circle cx="65" cy="55" r="25"/><path d="M45 90 Q65 70 85 90 L100 128 H30 Z M120 55 H330 Q370 55 370 90 Q370 125 330 125 H130 m15 -10 -15 10 15 10"/><text x="240" y="35">wasche</text><text x="240" y="105">mich → aynı kişi</text></svg>';caption='Özne ve dönüşlü zamir aynı kişiyi gösterir: Ich wasche mich.';}
   if(f.type==='comparison') {body='<svg viewBox="0 0 480 230" role="img" aria-label="Üç sütun: klein, kleiner, am kleinsten"><rect x="40" y="35" width="90" height="125"/><rect x="195" y="75" width="90" height="85"/><rect x="350" y="115" width="90" height="45"/><text x="85" y="195">klein</text><text x="240" y="195">kleiner</text><text x="395" y="195">am kleinsten</text></svg>';caption='Soldan sağa boy küçülür: küçük → daha küçük → en küçük.';}
   return body?`<figure class="a1-figure ${h(f.type)}">${body}<figcaption>${h(caption)}</figcaption></figure>`:'';
 }
 function section(s,i,H='h3') {
   return `<section class="a1-section" id="a1-step-${i}"><${H}>${h(s.title)}</${H}>${s.paragraphs.map(p=>`<p>${h(p)}</p>`).join('')}${s.table?`<div class="a1-table-wrap" tabindex="0" role="region" aria-label="${h(s.title)} tablosu"><table><thead><tr>${s.table.headers.map(x=>`<th scope="col">${h(x)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map(row=>`<tr>${row.map((x,j)=>j===0?`<th scope="row">${h(x)}</th>`:`<td>${h(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}${s.figure?figure(s.figure):''}${s.box?`<aside class="a1-box"><strong>${h(s.box.title)}</strong>${s.box.paragraphs.map(p=>`<p>${h(p)}</p>`).join('')}</aside>`:''}${s.examples?`<div class="a1-examples">${s.examples.map(e=>`<div class="a1-example"><p lang="de">${h(e.de)}</p><p>${h(e.tr)}</p>${e.note?`<small>${h(e.note)}</small>`:''}</div>`).join('')}</div>`:''}</section>`;
 }

 // Lesson pages: the SPA (#grammar, render) and the static pages /almanca-gramer/<level>/<id>/ built by
 // scripts/build-pages.mjs share this template, so both show the same text from data/<level>-grammar.json.
 // opts.static: H1 title, H2 section headings, real page links, no in-article breadcrumb (the page has one).
 // related: aynı seviyedeki ders kimliği ("passiv") veya başka seviyedeki ders ("B1/passiv").
 const relatedRef=(ref,level)=>String(ref).includes('/')?String(ref).split('/'):[level,ref];
 const lessonPath=(level,id)=>'/almanca-gramer/'+String(level).toLowerCase()+'/'+(id?id+'/':'');
 function articleHtml(lesson,data,level,opts={}) {
   const S=Boolean(opts.static),H=S?'h2':'h3',id=lesson.id,key=level+'/'+id;
   return `<article class="a1-article${S?' a1-article--static':''}" lang="tr"${S?` data-static-lesson="${h(key)}" data-title="${h(lesson.title)}"`:''}>
     ${S?'':`<div class="a1-breadcrumb"><button type="button" data-a1-back>Gramer</button><span>› ${h(level)} › ${h(lesson.title)}</span></div>`}
     <header class="a1-article-header">${S?`<h1>${h(lesson.title)}</h1>`:`<h2 tabindex="-1">${h(lesson.title)}</h2>`}<p class="a1-lead">${h(lesson.lead)}</p></header>
     <nav class="a1-contents" aria-label="Bu anlatımda"><strong>Bu anlatımda</strong>${lesson.sections.map((s,i)=>`<a href="#a1-step-${i}" data-a1-scroll="a1-step-${i}">${h(s.title)}</a>`).join('')}<a href="#a1-faq" data-a1-scroll="a1-faq">Sık sorulan sorular</a></nav>
     ${lesson.sections.map((s,i)=>section(s,i,H)).join('')}
     <section class="a1-section a1-summary"><${H}>Kısa tekrar</${H}><ul>${lesson.summary.map(x=>`<li>${h(x)}</li>`).join('')}</ul><details class="a1-check"><summary>Kendini kontrol et: ${h(lesson.check.question)}</summary><p><strong lang="de">${h(lesson.check.answer)}</strong></p><p>${h(lesson.check.why)}</p></details></section>
     <section class="a1-practice"><${H}>Konuyu alıştırmalarla pekiştir</${H}><p>Örnekleri anladıysan kısa sorularla devam et. Yanlış yaptığında cevap açıklamasını okuyup bu anlatıma dönebilirsin.</p><p class="a1-practice-gate"><span class="ba-lock"><svg class="ba-lock-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor"/></svg><span>Öğrencilere özel</span></span> Alıştırma paketleri onayladığım öğrencilerime açık. Öğrencimsen giriş yapınca açılır; değilsen <a href="/almanca-alistirmalari/">nasıl öğrencim olacağını</a> oku.</p><a class="btn primary" data-a1-practice href="${S?'/':''}#exercises/${h(level)}/${h(id)}">${h(lesson.title)} alıştırmaları →</a><p class="a1-practice-status" role="status"></p></section>
     <section class="a1-section" id="a1-faq"><${H}>Sık sorulan sorular</${H}>${lesson.faq.map(f=>`<details class="a1-faq"><summary>${h(f.question)}</summary><p>${h(f.answer)}</p></details>`).join('')}</section>
     <section class="a1-section"><${H}>Benzer ve bağlantılı konular</${H}><div class="a1-related">${lesson.related.map(ref=>{const [lv,key]=relatedRef(ref,level);const item=(lv===level?data:opts.levels?.[lv])?.lessons.find(l=>l.id===key);if(!item)return '';return `<a href="${S?h(lessonPath(lv,key)):`#grammar/${h(lv)}/${h(key)}`}"${lv===level?` data-a1-related="${h(key)}"`:''}>${lv===level?'':`<span class="a1-related-level">${h(lv)}</span> `}${h(item.title)} <span aria-hidden="true">→</span></a>`}).join('')}</div></section>
     <aside class="a1-author"><picture><source type="image/webp" srcset="/images/omer-faruk-avatar.webp"><img src="/images/omer-faruk-avatar.jpg" width="84" height="84" loading="lazy" decoding="async" alt="Almanca eğitmeni Ömer Faruk Bozkurt" data-picture-fallback></picture><div><${H}>Ömer Faruk Bozkurt</${H}><p class="a1-author-role">Almanca eğitmeni</p><p>Almanya’da yaşıyor, online Almanca dersleri veriyorum. Derslerimde konuları açık örnekler, düzenli tekrar ve günlük kullanım üzerinden ele alıyorum.</p><a href="/hakkimda/">Hakkımda daha fazla bilgi →</a></div></aside>
     ${safeUrl(lesson.reading)?`<p class="a1-reading">Ek okuma: <a href="${h(safeUrl(lesson.reading))}" target="_blank" rel="noopener noreferrer">${h(lesson.readingTitle || 'Deutsch mit Anna · '+lesson.title)}</a> (Almanca). Bu sayfadaki Türkçe anlatım ve örnekler Bozkurt Academy için hazırlanmıştır.</p>`:''}
     <section class="a1-section a1-comments-published" hidden><${H}>Öğrenci yorumları</${H}><div class="a1-comment-list"></div></section>
     <section class="a1-section a1-comments"><${H}>Soru ve yorumlar</${H}><p>Konuda takıldığın yeri veya öğrenme deneyimini paylaşabilirsin. Yorumlar incelemeden sonra yayımlanır; e-posta adresin gösterilmez.</p>
       <form class="a1-comment-form" novalidate><div class="a1-comment-fields"><label>Adın<input name="name" autocomplete="name" maxlength="60" required></label><label>E-posta adresin<input name="email" type="email" autocomplete="email" maxlength="254" required></label></div><label>Yorumun<textarea name="comment" rows="5" minlength="10" maxlength="2000" required></textarea></label><div class="a1-honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><label class="a1-consent"><input name="consent" type="checkbox" required><span>Yorumumun incelenip adımla bu konuda yayımlanmasını kabul ediyorum. E-posta adresim yalnızca yorumum hakkında iletişim için kullanılabilir.</span></label><button class="btn primary" type="submit">Yorumu gönder</button><p class="a1-comment-status" role="status" aria-live="polite"></p></form>
     </section>${S?`<a class="btn ghost" href="${h(lessonPath(level))}">← ${h(level)} gramer konularına dön</a>`:`<button class="btn ghost" type="button" data-a1-back>← ${h(level)} gramer konularına dön</button>`}
   </article>`;
 }
 async function render(container,id,openRelated,level='A1') {
   const data=await load(level);const lesson=data.lessons.find(l=>l.id===id);
   if(container.dataset.lesson!==level+'/'+id)return null;
   if(!lesson)throw Error('Konu bulunamadı');
   const others=[...new Set(lesson.related.map(ref=>relatedRef(ref,level)[0]).filter(lv=>lv!==level))];
   const levels=Object.fromEntries(await Promise.all(others.map(async lv=>[lv,await load(lv).catch(()=>null)])));
   if(container.dataset.lesson!==level+'/'+id)return null;
   container.innerHTML=articleHtml(lesson,data,level,{levels});
   container.querySelectorAll('[data-a1-related]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();openRelated(link.dataset.a1Related);}));
   container.querySelectorAll('[data-a1-scroll]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();container.querySelector('#'+link.dataset.a1Scroll)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}));
   container.querySelector('[data-a1-practice]').addEventListener('click',async e=>{
     e.preventDefault();const status=container.querySelector('.a1-practice-status');
     try {await window.BAQuiz.openTopic(level,id);}catch(_){status.textContent=t('grammarLessonPracticeError');}
   });
   setupComments(container,lesson,level);
   return lesson;
 }
 // Comments: approved ones come from Firestore (js/comments.js), loaded only when the visitor scrolls near the
 // comment section. Every value is written with textContent, never as HTML. Without approved comments the
 // "Öğrenci yorumları" section stays hidden. New comments are saved as "pending" and approved at /yonetim/yorumlar/.
 const COMMENTS_MODULE='/js/comments.js?v=3';
 const MONTHS=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
 const formatDate=d=>d instanceof Date && !Number.isNaN(d.getTime())?`${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`:'';
 const isoDate=d=>d instanceof Date && !Number.isNaN(d.getTime())?d.toISOString().slice(0,10):'';
 function commentElement(row){
   const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
   const article=el('article','a1-comment');const header=el('header');header.append(el('strong','',String(row.name||'')));
   if(row.date){const time=el('time','',formatDate(row.date));time.dateTime=isoDate(row.date);header.append(' ',time);}
   article.append(header,el('p','',String(row.comment||'')));
   if(row.reply){const reply=el('div','a1-comment-reply');reply.append(el('strong','','Ömer Faruk Bozkurt'),el('p','',String(row.reply)));article.append(reply);}
   return article;
 }
 function lessonLink(level,id){return 'https://bozkurtacademy.com'+lessonPath(level,id);}
 async function setupComments(container,lesson,level) {
   const published=container.querySelector('.a1-comments-published');const list=published.querySelector('.a1-comment-list');
   const commentsSection=container.querySelector('.a1-comments');
   const key=level+'/'+lesson.id;let loaded=false;
   const show=async()=>{
     if(loaded)return;loaded=true;
     try{
       const {loadApproved}=await import(COMMENTS_MODULE);const rows=await loadApproved(key);
       if(container.dataset.lesson!==key||!rows.length)return;
       list.replaceChildren(...rows.map(commentElement));published.hidden=false;
     }catch(error){console.warn('Onaylı yorumlar yüklenemedi:',error);}
   };
   if('IntersectionObserver' in window){
     const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();show();}},{rootMargin:'600px 0px'});
     observer.observe(commentsSection);
   } else show();
   const form=container.querySelector('.a1-comment-form');const status=container.querySelector('.a1-comment-status');
   // Bot önlemleri (App Check'e ek): gizli "website" alanı (a1-honeypot) ve süre tuzağı. Form açıldıktan sonraki
   // ilk 3 saniyede gelen ya da gizli alanı dolu gönderim hiçbir yere gönderilmez, ama bota başarı gibi görünür.
   let submitting=false,lastSent=0;const shownAt=Date.now();
   form.addEventListener('submit',async event=>{
     event.preventDefault();if(submitting)return;
     const values=new FormData(form);const name=String(values.get('name')||'').trim(),email=String(values.get('email')||'').trim(),comment=String(values.get('comment')||'').trim();
     status.className='a1-comment-status';
     if(values.get('website') || Date.now()-shownAt<3000){form.reset();status.textContent=t('grammarCommentSent');status.classList.add('success');return;}
     if(!name || name.length>60 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || comment.length<10 || comment.length>2000 || !values.get('consent')){status.textContent=t('grammarCommentInvalid');status.classList.add('error');return;}
     if(Date.now()-lastSent<60000){status.textContent=t('grammarCommentWait');return;}
     submitting=true;const button=form.querySelector('[type="submit"]');button.disabled=true;status.textContent=t('grammarCommentSending');
     try {
       const {submitComment}=await import(COMMENTS_MODULE);
       await submitComment({lesson:key,title:lesson.title,link:lessonLink(level,lesson.id),name,email,comment});
       form.reset();lastSent=Date.now();status.textContent=t('grammarCommentSent');status.classList.add('success');
     }catch(error){console.error('[yorum] Yorum gönderilemedi'+(error?.step?' ('+error.step+')':'')+':',error?.code||'',error);status.textContent=t('grammarCommentSendError');status.classList.add('error');}
     finally{submitting=false;button.disabled=false;}
   });
 }
 // Static lesson pages: the article is already in the HTML; wire the contents links and the comments.
 function enhanceStatic(){
   const article=document.querySelector('[data-static-lesson]');if(!article)return;
   const [level,id]=article.dataset.staticLesson.split('/');
   article.dataset.lesson=article.dataset.staticLesson;
   article.querySelectorAll('[data-a1-scroll]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();const target=article.querySelector('#'+link.dataset.a1Scroll);if(!target)return;target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});history.replaceState(null,'','#'+link.dataset.a1Scroll);}));
   setupComments(article,{id,title:article.dataset.title},level);
   // Arama sonucundan veya eski #grammar/A1/artikel/3 bağlantısından gelindiyse o bölümün başlığına odaklan.
   const target=/^#a1-(step-\d{1,2}|faq)$/.test(location.hash)?article.querySelector(location.hash):null;
   const heading=target?.querySelector('h2,h3');
   // Tarayıcı yükleme sonunda adresteki bölüme kendisi kaydırır ve odağı sıfırlar; bu yüzden yüklemeden sonra odaklanılır.
   if(heading){const go=()=>setTimeout(()=>{heading.tabIndex=-1;target.scrollIntoView({block:'start'});heading.focus({preventScroll:true});},0);if(document.readyState==='complete')go();else window.addEventListener('load',go,{once:true});}
 }
 if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhanceStatic);else enhanceStatic();}
 window.BAA1Lessons={load,render,articleHtml,lessonPath};
})();
