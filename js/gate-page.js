// Öğrenci kapısının tanıtım sayfası (/almanca-alistirmalari/, /de/deutsch-uebungen/, /en/german-exercises/).
// ?devam=<adres>: girişten sonra dönülecek alıştırma (js/student-gate.js → safeDevam); giriş bağlantılarına next olarak eklenir.
// ?durum=onay-bekliyor: kapı onay bekleyen öğrenciyi gönderdi. Daha önce giriş yapılmışsa (baAccount) durum Firebase'den
// tekrar okunur (js/account/gate-status.js); ziyaretçide Firebase yüklenmez. Durum kutusu öğrenciye "du/sen" der.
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
      open: ['Hesabın açık', 'Alıştırmalar ve sınav setleri sana açık. İyi çalışmalar!', null, 'Alıştırmaya devam et']
    },
    de: {
      pending: ['Dein Konto wartet auf die Freischaltung', 'Deine Registrierung ist bei mir angekommen. Sobald ich dein Konto freischalte, sind die Übungen und Prüfungssets für dich offen. Bei Fragen schreib mir gern.'],
      parent: ['Die Zustimmung deiner Eltern fehlt noch', 'Weil du unter 16 bist, wird dein Konto nach der Zustimmung eines Elternteils freigeschaltet. Ich melde mich dazu bei deinen Eltern; bei Problemen schreib mir.'],
      inactive: ['Dein Konto ist gerade pausiert', 'Die Übungen und Prüfungssets sind wieder offen, sobald dein Konto aktiv ist. Schreib mir dazu gern.'],
      none: ['Deine Registrierung ist nicht abgeschlossen', 'Du hast ein Konto, aber die Registrierung fehlt noch. Schließ sie ab, dann schalte ich dich frei.', '/kayit.html', 'Registrierung abschließen'],
      open: ['Dein Konto ist freigeschaltet', 'Die Übungen und Prüfungssets sind für dich offen. Viel Erfolg!', null, 'Weiter zur Übung']
    },
    en: {
      pending: ['Your account is waiting for approval', 'I have received your registration. As soon as I approve your account, the exercises and exam sets open for you. Write to me if anything is unclear.'],
      parent: ['Waiting for your parent’s consent', 'Because you are under 16, your account opens after a parent has agreed. I will get in touch with your parent; write to me if there is a problem.'],
      inactive: ['Your account is paused', 'The exercises and exam sets open again once your account is active. Write to me about it.'],
      none: ['Your registration is not complete', 'You have an account, but the registration is missing. Complete it and I will approve you.', '/kayit.html', 'Complete registration'],
      open: ['Your account is open', 'The exercises and exam sets are open for you. Enjoy practising!', null, 'Continue to the exercise']
    }
  }[lang];

  // Giriş bağlantıları tıklanan alıştırmaya döner (js/account/login.js → next).
  if (devam) document.querySelectorAll('[data-gt-login]').forEach(a => { a.href = '/giris.html?next=' + encodeURIComponent('/' + devam); });

  function show(state) {
    const text = TEXT[state];
    if (!box) return;
    if (!text) { box.hidden = true; box.replaceChildren(); return; }
    const [title, body, href, label] = text;
    const strong = document.createElement('strong');
    strong.textContent = title;
    const p = document.createElement('p');
    p.textContent = body;
    box.replaceChildren(strong, p);
    const target = state === 'open' ? '/' + (devam || '#exercises') : href;
    if (target && label) {
      const a = document.createElement('a');
      a.className = 'btn primary';
      a.href = target;
      a.textContent = label;
      box.append(a);
    }
    box.dataset.state = state;
    box.hidden = false;
  }

  if (params.get('durum') === 'onay-bekliyor') show('pending');
  let hint = null;
  try { hint = localStorage.getItem('baAccount'); } catch (_) {}
  if (hint === 'student' || hint === 'teacher') {
    import('/js/account/gate-status.js?v=1')
      .then(m => m.accountStatus())
      .then(state => { if (state) show(state === 'visitor' ? null : state); })
      .catch(error => console.warn(error));
  }
})();
