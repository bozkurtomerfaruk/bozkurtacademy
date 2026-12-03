// Öğrenci kapısının tanıtım sayfası (/almanca-alistirmalari/, /de/deutsch-uebungen/, /en/german-exercises/).
// ?devam=<adres>: girişten sonra dönülecek alıştırma (js/student-gate.js → safeDevam); giriş bağlantılarına next olarak eklenir.
// ?durum=onay-bekliyor: kapı onay bekleyen öğrenciyi gönderdi. Daha önce giriş yapılmışsa (baAccount) ya da tarayıcıda bir
// Firebase oturumu kayıtlıysa (ipucu silinmiş olabilir) durum Firebase'den okunur (js/account/gate-status.js, ipucunu da yazar);
// oturum kaydı yalnızca cihazdaki depoya bakılarak aranır, ziyaretçide Firebase yüklenmez. Durum kutusu öğrenciye "du/sen" der.
// Hesap açıksa (öğretmen ya da onaylı öğrenci) ve devam adresi varsa oraya hemen geri gönderilir; geri gönderilemezse "Devam"
// düğmesi çıkar. Devam adresi yoksa (ör. alt bilgideki tanıtım bağlantısı) "Alıştırmalara git" (#exercises) ve
// "Sınav setlerine git" (#exams) düğmeleri, öğretmende ayrıca "Öğretmen paneli" çıkar.
// Aynı adrese kısa sürede ikinci kez geri gönderilmez (sessionStorage baGateBack): döngü olmaz, düğme görünür.
(function () {
  'use strict';
  const box = document.getElementById('gtStatus');
  const lang = ['de', 'en'].includes(document.documentElement.lang) ? document.documentElement.lang : 'tr';
  const params = new URLSearchParams(location.search);
  const devam = window.BA_GATE?.safeDevam(params.get('devam')) || '';
  const TEXT = {
    tr: {
      pending: ['Hesabın öğretmen onayı bekliyor', 'Kaydın elimde. Hesabını onayladığımda alıştırmalar ve sınav setleri sana açılır. Sorun olursa bana yazabilirsin.'],
      parent: ['Velinin onayı bekleniyor', '16 yaşından küçük olduğun için hesabın velinin onayından sonra açılır. Bunun için velinle iletişime geçeceğim; sorun olursa bana yaz.'],
      inactive: ['Hesabın şu an kapalı', 'Alıştırmalar ve sınav setleri, hesabın yeniden açıldığında kullanılabilir. Bunun için bana yazabilirsin.'],
      none: ['Kaydın tamamlanmamış', 'Hesabın var ama kaydın eksik. Kaydını tamamla, sonra hesabını onaylayayım.', '/kayit.html', 'Kaydı tamamla'],
      open: ['Hesabın açık', 'Alıştırmalar ve sınav setleri sana açık. İyi çalışmalar!', null, 'Alıştırmaya devam et'],
      openExam: 'Sınav setine devam et',
      teacher: ['Öğretmen hesabıyla giriş yaptın', 'Alıştırmalar ve sınav setleri sana açık.'],
      go: { exercises: 'Alıştırmalara git', exams: 'Sınav setlerine git', panel: 'Öğretmen paneli' }
    },
    de: {
      pending: ['Dein Konto wartet auf die Freischaltung', 'Deine Registrierung ist bei mir angekommen. Sobald ich dein Konto freischalte, sind die Übungen und Prüfungssets für dich offen. Bei Fragen schreib mir gern.'],
      parent: ['Die Zustimmung deiner Eltern fehlt noch', 'Weil du unter 16 bist, wird dein Konto nach der Zustimmung eines Elternteils freigeschaltet. Ich melde mich dazu bei deinen Eltern; bei Problemen schreib mir.'],
      inactive: ['Dein Konto ist gerade pausiert', 'Die Übungen und Prüfungssets sind wieder offen, sobald dein Konto aktiv ist. Schreib mir dazu gern.'],
      none: ['Deine Registrierung ist nicht abgeschlossen', 'Du hast ein Konto, aber die Registrierung fehlt noch. Schließ sie ab, dann schalte ich dich frei.', '/kayit.html', 'Registrierung abschließen'],
      open: ['Dein Konto ist freigeschaltet', 'Die Übungen und Prüfungssets sind für dich offen. Viel Erfolg!', null, 'Weiter zur Übung'],
      openExam: 'Weiter zum Prüfungsset',
      teacher: ['Du bist als Lehrkraft angemeldet', 'Die Übungen und Prüfungssets sind für dich offen.'],
      go: { exercises: 'Zu den Übungen', exams: 'Zu den Prüfungssets', panel: 'Lehrkraft-Bereich' }
    },
    en: {
      pending: ['Your account is waiting for approval', 'I have received your registration. As soon as I approve your account, the exercises and exam sets open for you. Write to me if anything is unclear.'],
      parent: ['Waiting for your parent’s consent', 'Because you are under 16, your account opens after a parent has agreed. I will get in touch with your parent; write to me if there is a problem.'],
      inactive: ['Your account is paused', 'The exercises and exam sets open again once your account is active. Write to me about it.'],
      none: ['Your registration is not complete', 'You have an account, but the registration is missing. Complete it and I will approve you.', '/kayit.html', 'Complete registration'],
      open: ['Your account is open', 'The exercises and exam sets are open for you. Enjoy practising!', null, 'Continue to the exercise'],
      openExam: 'Continue to the exam set',
      teacher: ['You are signed in as the teacher', 'The exercises and exam sets are open for you.'],
      go: { exercises: 'Go to the exercises', exams: 'Go to the exam sets', panel: 'Teacher dashboard' }
    }
  }[lang];

  // Giriş bağlantıları tıklanan alıştırmaya döner (js/account/login.js → next).
  if (devam) document.querySelectorAll('[data-gt-login]').forEach(a => { a.href = '/giris.html?next=' + encodeURIComponent('/' + devam); });

  function link(href, label, primary) {
    const a = document.createElement('a');
    a.className = primary ? 'btn primary' : 'btn ghost';
    a.href = href;
    a.textContent = label;
    return a;
  }

  // role: 'teacher' | 'student' | null (yalnızca 'open' durumunda kullanılır).
  function show(state, role = null) {
    if (!box) return;
    const teacher = state === 'open' && role === 'teacher';
    const text = teacher ? TEXT.teacher : TEXT[state];
    if (!text) { box.hidden = true; box.replaceChildren(); return; }
    const [title, body, href, label] = text;
    const strong = document.createElement('strong');
    strong.textContent = title;
    const p = document.createElement('p');
    p.textContent = body;
    box.replaceChildren(strong, p);
    if (state === 'open') {
      // Kaldığı adres varsa (geri gönderme döngü koruması yüzünden durduysa) önce o; her durumda iki ana hedef.
      const actions = document.createElement('div');
      actions.className = 'gt-status-actions';
      if (devam) actions.append(link('/' + devam, /^#exams/.test(devam) ? TEXT.openExam : TEXT.open[3], true));
      actions.append(
        link('/#exercises', TEXT.go.exercises, !devam),
        link('/#exams', TEXT.go.exams, !devam)
      );
      if (teacher) actions.append(link('/ogretmen.html', TEXT.go.panel, false));
      box.append(actions);
    } else if (href && label) {
      box.append(link(href, label, true));
    }
    box.dataset.state = state;
    if (teacher) box.dataset.role = 'teacher'; else delete box.dataset.role;
    box.hidden = false;
  }

  // Tarayıcıda kayıtlı Firebase oturumu var mı? Firebase yüklenmeden, yalnızca cihazdaki depoya bakılır
  // (firebaseLocalStorageDb, yoksa localStorage firebase:authUser:…). Veritabanı yoksa oluşturulmaz.
  const AUTH_KEY = /^firebase:authUser:/;
  function storedSession() {
    try { for (let i = 0; i < localStorage.length; i++) if (AUTH_KEY.test(localStorage.key(i) || '')) return Promise.resolve(true); } catch (_) {}
    return new Promise(resolve => {
      let req;
      try { req = indexedDB.open('firebaseLocalStorageDb'); } catch (_) { resolve(false); return; }
      req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (_) {} };
      req.onerror = event => { event.preventDefault?.(); resolve(false); };
      req.onblocked = () => resolve(false);
      req.onsuccess = () => {
        const db = req.result;
        const done = value => { try { db.close(); } catch (_) {} resolve(value); };
        try {
          if (!db.objectStoreNames.contains('firebaseLocalStorage')) { done(false); return; }
          const keys = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAllKeys();
          keys.onsuccess = () => done((keys.result || []).some(k => AUTH_KEY.test(String(k))));
          keys.onerror = () => done(false);
        } catch (_) { done(false); }
      };
    });
  }

  const readHint = () => { try { return localStorage.getItem('baAccount'); } catch (_) { return null; } };
  const BACK_KEY = 'baGateBack';
  function goBack() {
    // İpucu yazılamadıysa (depo kapalı) kapı yine ziyaretçi sayar: döngüye girmemek için geri gönderilmez.
    if (!devam || !['student', 'teacher'].includes(readHint())) return false;
    try {
      const last = JSON.parse(sessionStorage.getItem(BACK_KEY) || 'null');
      if (last && last.to === devam && Date.now() - last.at < 60000) return false;
      sessionStorage.setItem(BACK_KEY, JSON.stringify({ to: devam, at: Date.now() }));
    } catch (_) { return false; }
    location.replace('/' + devam);
    return true;
  }

  if (params.get('durum') === 'onay-bekliyor') show('pending');
  const hint = readHint();
  (hint === 'student' || hint === 'teacher' ? Promise.resolve(true) : storedSession())
    .then(signedIn => signedIn ? import('/js/account/gate-status.js?v=2').then(m => m.accountStatus()) : null)
    .then(state => {
      if (!state) return;
      if (state === 'open' && goBack()) return;
      show(state === 'visitor' ? null : state, readHint());
    })
    .catch(error => console.warn(error));
})();
