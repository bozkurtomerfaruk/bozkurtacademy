// Öğrenci kapısı: #exercises ve #exams altındaki her adres (seviye ve konu listeleri, paketler, sınav listesi, seviye/bölüm/Teil
// kartları, setler) ve seviye sonu sınavı (#seviye-sonu…) yalnızca onaylı öğrenciye ve öğretmene açılır; vitrin yoktur.
// Diğer herkes tanıtım sayfasına gider: /almanca-alistirmalari/
// (DE /de/deutsch-uebungen/, EN /en/german-exercises/), ?devam=<adres> ile; onay bekleyen öğrenci &durum=onay-bekliyor ile.
//
// Kapı ARAYÜZDEDİR: data/*.json dosyaları teknik olarak indirilebilir kalır (gerçek koruma: docs/durum.md).
// index.html <head> içinde defer'siz yüklenir: ipucu (baAccount) olmayan ziyaretçi sayfa çizilmeden yönlenir; ipucu varsa
// js/account/session.js Firebase'den durumu okuyup BA_GATE.settle(...) çağırır. Soru dosyası indiren her yer
// (js/quiz.js, js/exams.js, js/level-exam.js) önce BA_GATE.ensure(adres) bekler. giris.html (js/account/login.js) bu
// dosyayı modül olarak yükler ve yalnızca safeNext'i kullanır.
(function () {
  'use strict';
  const PAGES = { tr: '/almanca-alistirmalari/', de: '/de/deutsch-uebungen/', en: '/en/german-exercises/' };
  const TEXT = {
    tr: { checking: 'Erişim kontrol ediliyor…', error: 'Hesabın kontrol edilemedi. İnternet bağlantını kontrol edip tekrar dene.', retry: 'Tekrar dene' },
    de: { checking: 'Zugang wird geprüft …', error: 'Dein Konto konnte nicht geprüft werden. Prüfe deine Internetverbindung und versuche es noch einmal.', retry: 'Noch einmal versuchen' },
    en: { checking: 'Checking access…', error: 'Your account could not be checked. Check your internet connection and try again.', retry: 'Try again' }
  };
  const CHECK_TIMEOUT_MS = 20000;

  const parts = hash => String(hash || '').replace(/^#/, '').split('/').filter(Boolean);
  // Kapının arkasındaki sayfalar: #exercises…, #exams…, #seviye-sonu… (listeler dahil).
  const GATED_PAGES = ['exercises', 'exams', 'seviye-sonu'];
  const isGatedHash = hash => GATED_PAGES.includes(parts(hash)[0]);
  // Girişten sonra dönülecek adres: yalnızca bu sitenin kapı arkasındaki adresleri ("/#exercises/A1/artikel" gibi).
  // Başka site, //, javascript: ya da garip karakterler kabul edilmez.
  const NEXT_RE = /^\/#(exercises|exams|seviye-sonu)(\/[A-Za-z0-9%._~-]+)*$/;
  const safeNext = value => {
    const v = String(value || '');
    return v.length <= 300 && NEXT_RE.test(v) ? v : '';
  };
  // ?devam= değeri "#exercises/A1/artikel" biçiminde taşınır.
  const safeDevam = value => safeNext('/' + String(value || '')).slice(1);
  function gateUrl(lang, { devam = '', durum = '' } = {}) {
    const q = new URLSearchParams();
    const d = safeDevam(devam);
    if (d) q.set('devam', d);
    if (durum === 'onay-bekliyor') q.set('durum', durum);
    const s = q.toString();
    return (PAGES[lang] || PAGES.tr) + (s ? '?' + s : '');
  }

  const api = { PAGES, GATED_PAGES, isGatedHash, safeNext, safeDevam, gateUrl };
  globalThis.BA_GATE = api;
  if (typeof document === 'undefined' || typeof location === 'undefined') return; // node testleri
  // Yalnızca tek sayfa uygulamasında (index.html) çalışır; giris.html yalnızca yardımcıları kullanır.
  if (!/^\/(index\.html)?$/.test(location.pathname)) return;

  const store = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const hint = () => { const h = store('baAccount'); return h === 'student' || h === 'teacher' ? h : null; };
  const uiLang = () => { const l = store('baLang'); return PAGES[l] ? l : 'tr'; };
  const tx = key => (TEXT[uiLang()] || TEXT.tr)[key];

  // unknown → open | visitor | pending | error. İpucu yoksa Firebase hiç yüklenmez: ziyaretçi. Oturumu açık ama ipucu
  // silinmiş biri tanıtım sayfasına gider; orada oturum bulunur, ipucu yazılır ve en fazla bir kez geri gönderilir
  // (js/gate-page.js). Öğretmen ipucunda kapı beklemeden açılır ve Firebase'e ulaşılamasa da kapanmaz: kapı yalnızca
  // arayüzdür (dosyalar zaten indirilebilir); oturum kapanmışsa ya da hesap öğretmen değilse session.js durumu düzeltir.
  const teacherHint = hint() === 'teacher';
  let status = teacherHint ? 'open' : hint() ? 'unknown' : 'visitor';
  let waiters = [];
  const mark = () => { document.documentElement.dataset.baAccess = status === 'open' ? 'open' : 'closed'; };
  mark();

  function settle(next) {
    status = ['open', 'visitor', 'pending', 'error'].includes(next) ? next : 'error';
    if (teacherHint && status === 'error') status = 'open';
    mark();
    const list = waiters; waiters = [];
    list.forEach(resolve => resolve());
    // Durum gelmeden açılmış bir kapı sayfası (ör. menüden #exams; sayfa css ile gizliydi): şimdi tanıtım sayfasına.
    if (!list.length && (status === 'visitor' || status === 'pending') && isGatedHash(location.hash)) leave(location.hash);
  }

  let notice = null;
  function showNotice(kind) {
    if (!document.body) return;
    if (!notice) {
      notice = document.createElement('div');
      notice.className = 'ba-gate-notice';
      notice.setAttribute('role', 'status');
      document.body.append(notice);
    }
    notice.dataset.kind = kind;
    notice.replaceChildren(document.createTextNode(tx(kind)));
    if (kind === 'error') {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn ghost';
      button.textContent = tx('retry');
      button.addEventListener('click', () => location.reload());
      notice.append(' ', button);
    }
  }
  const hideNotice = () => { notice?.remove(); notice = null; };

  function leave(devam) {
    const url = gateUrl(uiLang(), { devam, durum: status === 'pending' ? 'onay-bekliyor' : '' });
    // Kapı adresinde duruluyorsa geçmişe yazılmaz (geri tuşu yeniden buraya getirmesin).
    if (isGatedHash(location.hash)) location.replace(url); else location.assign(url);
  }

  // true: içerik açılabilir. false: yönlendirildi ya da hata gösterildi; çağıran hiçbir şey indirmez.
  async function ensure(devam) {
    if (status === 'open') return true;
    if (status === 'unknown') {
      const timer = setTimeout(() => showNotice('checking'), 300);
      const timeout = setTimeout(() => { if (status === 'unknown') settle('error'); }, CHECK_TIMEOUT_MS);
      await new Promise(resolve => waiters.push(resolve));
      clearTimeout(timer); clearTimeout(timeout);
      hideNotice();
    }
    if (status === 'open') return true;
    if (status === 'error') { showNotice('error'); return false; }
    leave(devam);
    return false;
  }

  // status canlı okunur (Object.assign bir getter'ı yalnızca o anki değeriyle kopyalardı).
  Object.assign(api, { ensure, settle });
  Object.defineProperty(api, 'status', { get: () => status, enumerable: true });

  // Ziyaretçi doğrudan bağlantıyla ya da eski bir bağlantıyla geldi: sayfa çizilmeden tanıtım sayfasına.
  if (status === 'visitor' && isGatedHash(location.hash)) location.replace(gateUrl(uiLang(), { devam: location.hash }));
  // İpucu var ama durum henüz bilinmiyor: durum gelince açılır ya da (onay bekleyen, ziyaretçi) tanıtım sayfasına gidilir.
  else if (status === 'unknown' && isGatedHash(location.hash)) ensure(location.hash);
  // Sayfa içinden açılan kapı adresleri (menü, kart, geri tuşu, eski bağlantılar). js/app.js → showPage de aynı kontrolü yapar.
  window.addEventListener('hashchange', () => { if (status !== 'open' && isGatedHash(location.hash)) ensure(location.hash); });
})();
