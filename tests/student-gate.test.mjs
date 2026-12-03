// Öğrenci kapısının saf kuralları (js/student-gate.js): hangi adres kapının arkasında, girişten sonra nereye dönülür,
// tanıtım sayfasının adresi. Çalıştırma: node --test tests/student-gate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

await import('../js/student-gate.js');
const G = globalThis.BA_GATE;

test('#exercises, #exams ve #seviye-sonu altındaki her adres kapının arkasında (vitrin yok)', () => {
  for (const h of ['#exercises', '#exercises/A1', '#exercises/A1/artikel', '#exercises/A1/artikel/kontext-1', '#exercises/B2/konjunktiv-i/x/q3',
    '#exams', '#exams/oesd', '#exams/goethe', '#exams/goethe/b1', '#exams/goethe/b1/lesen', '#exams/goethe/b1/lesen/1/set-1',
    '#exams/dtz/lesen/2/set-3', '#exams/telc/a1/schreiben/1/set-2', '#seviye-sonu', '#seviye-sonu/A1'])
    assert.equal(G.isGatedHash(h), true, h);
  for (const h of ['', '#home', '#seviye-testi', '#artikel-evleri', '#grammar', '#grammar/A1/artikel', '#exercises-x', '#examsx', '#yonetim'])
    assert.equal(G.isGatedHash(h), false, h);
  assert.deepEqual(G.GATED_PAGES, ['exercises', 'exams', 'seviye-sonu']);
});

test('girişten sonra yalnızca site içi kapı adreslerine dönülür', () => {
  assert.equal(G.safeNext('/#exercises/A1/artikel'), '/#exercises/A1/artikel');
  assert.equal(G.safeNext('/#exams/goethe/b1/lesen/1/set-1'), '/#exams/goethe/b1/lesen/1/set-1');
  assert.equal(G.safeNext('/#seviye-sonu/A2'), '/#seviye-sonu/A2');
  assert.equal(G.safeNext('/#exercises/A1/stra%C3%9Fe'), '/#exercises/A1/stra%C3%9Fe');
  for (const bad of ['', 'panel.html', '//evil.example/#exercises', 'https://evil.example/#exercises/A1', 'javascript:alert(1)',
    '/#exercises/A1/<script>', '/#exercises/A1/a"b', '/#exercises/../../x?y', '/#yonetim/x', '/yonetim/yorumlar/', '/#exercises/' + 'a'.repeat(400)])
    assert.equal(G.safeNext(bad), '', bad);
});

test('tanıtım sayfasının adresi dile göre, devam ve durum güvenli', () => {
  assert.equal(G.gateUrl('tr'), '/almanca-alistirmalari/');
  assert.equal(G.gateUrl('de'), '/de/deutsch-uebungen/');
  assert.equal(G.gateUrl('en'), '/en/german-exercises/');
  assert.equal(G.gateUrl('xx'), '/almanca-alistirmalari/');
  assert.equal(G.gateUrl('tr', { devam: '#exercises/A1/artikel' }), '/almanca-alistirmalari/?devam=%23exercises%2FA1%2Fartikel');
  assert.equal(G.gateUrl('de', { devam: '#seviye-sonu/B1', durum: 'onay-bekliyor' }), '/de/deutsch-uebungen/?devam=%23seviye-sonu%2FB1&durum=onay-bekliyor');
  assert.equal(G.gateUrl('tr', { devam: 'javascript:alert(1)', durum: 'x' }), '/almanca-alistirmalari/');
  assert.equal(G.safeDevam('#exercises/A1/artikel'), '#exercises/A1/artikel');
  assert.equal(G.safeDevam('//evil'), '');
  assert.equal(G.gateUrl('tr', { devam: '#exams' }), '/almanca-alistirmalari/?devam=%23exams');
  assert.equal(G.gateUrl('en', { devam: '#exams/oesd' }), '/en/german-exercises/?devam=%23exams%2Foesd');
});
