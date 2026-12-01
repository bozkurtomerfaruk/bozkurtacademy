// Tanıtım sayfasındaki "Örnek soru dene" kutusu (/almanca-alistirmalari/ + DE/EN). Herkese açık; hesap, Firebase,
// sunucu isteği ya da kayıt yok. Sorular ve açıklamalar sayfanın HTML'inde, sayfaya özel sabit örneklerdir
// (alıştırma verisinden yüklenmez). Bu dosya yalnızca davranışı ekler, dile bağlı metinleri [data-gt-demo] kutusundan okur.
// Soru türleri ([data-gt-q]): choice (seçmeli, radyo), gap (boşluk; data-answer'da | ile ayrılmış kabul edilen cevaplar),
// order (kelime sırası; kelimelere dokunarak cümle kurulur). Enter formu gönderir. Cevaptan sonra [data-gt-cta] açılır.
(function () {
  'use strict';
  const box = document.querySelector('[data-gt-demo]');
  if (!box) return;
  const text = (key) => box.dataset[key] || '';
  const cta = box.querySelector('[data-gt-cta]');
  const norm = (s) => String(s || '').trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').toLowerCase();

  function setupOrder(form) {
    const line = form.querySelector('[data-gt-line]');
    const bank = form.querySelector('[data-gt-bank]');
    const placeholder = line.querySelector('[data-gt-placeholder]');
    const sync = () => { if (placeholder) placeholder.hidden = line.querySelector('[data-word]') !== null; };
    form.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-word]');
      if (!chip || chip.disabled) return;
      (chip.parentElement === bank ? line : bank).append(chip);
      chip.setAttribute('aria-pressed', String(chip.parentElement === line));
      sync();
      chip.focus();
    });
    form.addEventListener('reset', () => {
      for (const chip of [...form.querySelectorAll('[data-word]')].sort((a, b) => a.dataset.start - b.dataset.start)) {
        bank.append(chip);
        chip.setAttribute('aria-pressed', 'false');
      }
      sync();
    });
    form.querySelectorAll('[data-word]').forEach((chip, i) => { chip.dataset.start = String(i); chip.setAttribute('aria-pressed', 'false'); });
    sync();
  }

  function answerOf(form) {
    const type = form.dataset.gtQ;
    if (type === 'choice') return form.querySelector('input[type="radio"]:checked')?.value || '';
    if (type === 'gap') return form.querySelector('input[type="text"]')?.value || '';
    if (type === 'order') return [...form.querySelectorAll('[data-gt-line] [data-word]')].map((c) => c.dataset.word).join(' ');
    return '';
  }

  function lock(form, locked) {
    form.querySelectorAll('input, [data-word], [data-gt-check], [type="reset"]').forEach((el) => { el.disabled = locked; });
  }

  for (const form of box.querySelectorAll('form[data-gt-q]')) {
    const result = form.querySelector('[data-gt-result]');
    const verdict = form.querySelector('[data-gt-verdict]');
    const why = form.querySelector('[data-gt-why]');
    const retry = form.querySelector('[data-gt-retry]');
    if (form.dataset.gtQ === 'order') setupOrder(form);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const given = answerOf(form);
      result.hidden = false;
      if (!norm(given)) {
        result.dataset.state = 'empty';
        verdict.textContent = text(form.dataset.gtQ === 'order' ? 'emptyOrder' : 'empty');
        why.hidden = true;
        retry.hidden = true;
        return;
      }
      const accepted = form.dataset.answer.split('|').map(norm);
      const right = accepted.includes(norm(given));
      result.dataset.state = right ? 'right' : 'wrong';
      verdict.textContent = right ? text('right') : `${text('wrong')} ${form.dataset.solution || form.dataset.answer.split('|')[0]}`;
      why.hidden = false;
      retry.hidden = false;
      lock(form, true);
      if (cta) cta.hidden = false;
      result.focus({ preventScroll: true });
    });

    retry.addEventListener('click', () => {
      form.reset();
      lock(form, false);
      result.hidden = true;
      delete result.dataset.state;
      (form.querySelector('input:not([type="hidden"]), [data-word]'))?.focus();
    });
  }
})();
