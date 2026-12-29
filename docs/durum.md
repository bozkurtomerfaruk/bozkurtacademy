# Durum

Öğrenci sistemi çalışmasının güncel durumu. Plan: `docs/plan-ogrenci-sistemi.md`.

## 2026-12-22 · İçerik sayıları verilerden (dal `claude/optimistic-fermat-oly5dy`)

- **Yeni sayılar (bilgi sayfası TR/DE/EN):** soru 9.500+ → 9.700+ (9.762, yalnız gramer), paket 950+ → 970+ (972), yeni kutu „Sınav sorusu“ 2.400+ (2.440: 2.320 okuma/Sprachbausteine sorusu + 120 form boşluğu; örnekler ve 138 yazma görevi hariç). 54 konu, 500+ set (503) ve 4 seviye sonu sınavı aynı.
- **Kural (öğretmen onayı):** 1.000 ve üstü aşağı yüze, altı aşağı ona.
- **Kod:** `scripts/site-counts.mjs` tek kaynak; `build-pages` konu kartlarındaki sayıları ve `levelExamInfo`'yu `data/catalog.json`'a yazar; seviye sonu testi ve seviye testi metinleri sayıyı yüklenen veriden alır (seviye testi: 5 bölüm × 10 soru doğrulandı: 7 soru + 3 okuma sorusu). Kullanılmayan `quizSub` silindi.
- **CI:** `scripts/check-counts.mjs` (Static pages) uyuşmayan ve elle yazılmış sayıları yakalar. Sürümler: app.js v70, quiz.js v37, level-exam.js v8, placement.js v12, gate.css v4 (sayı kutuları masaüstünde 4+4).

## 2026-12-06 · ÖSD A1 Schreiben: 15 set (dal `claude/oesd-a1-schreiben`)

**Pilot onayından sonraki düzeltmeler (öğretmen):** form set 1 durumu „Die Familie fährt mit dem Auto.“ (dayanak güncellendi; `check-exams` cümleye „Sie “ ile başlamayı yasaklar). Ad dışındaki yazma alanlarına 1 harflik hata toleransı **eklendi** (açıklamadaki cümle kaldırılmadı): düz alanlar `typos` (en az 3 harf, rakamlar aynı), ay alanları `month` (başka bir aya yakın hata kabul edilmez), sayı alanlarında tolerans yok, ad alanında yok. Ad alanında ä/ö/ü → ae/oe/ue kabul (Juergen doğru, Jurgen yanlış). Tarih alanları `date` ile normalize edilir (iki haneli yıl, boşluklu yazım, ay adı/kısaltması). Sürümler: form-task.js v5, examsData.js v40.
- **Kalan setler:** Aufgabe 1: „Bibliotheksausweis in Graz“ (Özlem Kaya), „Sommercamp in Tirol“ (Ömer, Murat Demir'in oğlu), „Jahreskarte für den Tierpark“ (Tierpark Linz, Bärbel Wolf), „Verloren in der Straßenbahn“ (Jörg Bauer). Aufgabe 2: „Meine neue Wohnung“, „Ein Tag in Salzburg“, „Baden am See“, „Ein Wochenende mit Bello“, „Auf den Bauernmarkt“, „Ein neues Handy“, „Auf den Christkindlmarkt“, „Kannst du mich abholen?“, „Wandern auf den Schöckl“.
- **Yapay zekâ:** `LEVEL_NOTES['ÖSD A1 ·']` (basılı açılış eksik sayılmaz, A1 cümleleri süslenmez; fiil yeri, çekim, ayrılabilen fiil, modal + mastar, haben/sein, Akk/Dat, büyük harf; uzunluk ve soru kapsamı değerlendirilmez), `tests/worker.test.mjs`'te test. Deneme metinleri `tests/ai-deneme/oesd-a1-teil2.json` (6 metin, 12 hata, b ve e temiz; eşik ≥ 9/12, en fazla 1 yanlış alarm). **Deneme (2026-12-07, öğretmen onayıyla, gündüz, 6 metin): 12/12 hata bulundu, 1 beklenmeyen (eşik: en az 9/12, en fazla 1 yanlış alarm → geçti). Yanlış alarm: oesda1-a „einen Kuchen und Saft“ → „einen Kuchen und einen Saft“ (sayılamayan isim artikelsiz doğru; metinde `clean` olarak işaretli). Hatasız iki metinde (oesda1-b, oesda1-e) hiçbir şey işaretlenmedi; hitapsız başlangıç ve basılı açılış eksik sayılmadı. Kota: 203 Neuron (6 çağrı, tam tur yok). PROMPT ve LEVEL_NOTES değiştirilmedi.**

### Pilotlar

**Plan (onaylı, değişikliklerle):** Aufgabe 1 form 5 set, Aufgabe 2 e-posta 10 set; çok seçimli alanda tam 4 seçenek, 2 doğru, bir yanlış işaret = alan 0 (açıklamada yazar); ad alanında büyük-küçük harf ve ß/ss kabul, umlaut kabul edilmez; sayaç resmî kesintileri gösterir (24–20 −1, 19–15 −2, 15 altı 0 puan); Aufgabe 1'de resmî puan satırı ve Schreiben geçme sınırı 4/15. Konu değişiklikleri: form set 4 (Konzerthaus) ve e-posta set 6 (Fahrradtour) yerine yeni konular; iki ek e-posta konusu Goethe/telc A1 ve ÖSD A2 ile çakışmayacak.
- **Pilotlar:** Aufgabe 1 „Radverleih am Wörthersee“ (Jürgen Haas, ad strict; çok seçim Kindersitz + Schloss), Aufgabe 2 „Picknick am Sonntag“ (Lena, üç soru).
- **Kod:** `js/form-task.js` çok seçimli kutu (`multiple`), `strict` ad alanı, çözüm sayısıyla skor, resmî puan satırı, „9 alan, 10 çözüm“ etiketi; `js/writing-task.js` `penalty` basamakları ve form setine `official` aktarımı; `js/examsData.js` ÖSD A1 Schreiben (`official`, `officialPass`); `check-exams` ÖSD A1 form ve e-posta kuralları. Test `tests/exams/oesd-a1-schreiben.mjs`. Sürümler: app.js v69, form-task.js v4, writing-task.js v17, examsData.js v39.

## 2026-12-05 · ÖSD A1 Lesen: 15 set (dal `claude/oesd-a1-lesen`)

**Plan (onaylı):** Lesen 25 dk, üç Aufgabe (durum–ilan eşleştirme 5/6, üç ilan × 2 JA/NEIN, kısa metin–resim eşleştirme 5/6), 30 puan, geçme 6; her Aufgabe için 5 set; Aufgabe 3 sade SVG piktogramlar, açık/koyu temada okunur, Almanca alt metinli; sonuçta resmî puan satırı ve Lesen geçme sınırı (diğer ÖSD Lesen setlerinde de); tekrar seçme notu yok (öğretmen kararları).
- **Pilotlar:** Aufgabe 1 „Umzug, Kinder und Kurse“ (cevaplar A3 B6 C1 D5 E2, fazla ilan 4 Trafik), Aufgabe 2 „Bus, Malkurs und Zimmer“ (nein ja ja nein nein ja), Aufgabe 3 „Am Bahnhof“ (A5 B2 C1 D4 E6, fazla resim 3 Kaffeetasse).
- **Kalan 12 set (pilot onayından sonra):** Aufgabe 1: „Geschenk, Computer und Tanzen“ (A5 B1 C4 D2 E6, fazla 3 Möbelhaus), „Hund, Nachhilfe und Handy“ (A2 B4 C6 D1 E3, fazla 5 Tierhandlung), „Möbel, Turnen und Blumen“ (A6 B3 C5 D1 E4, fazla 2 Gartenmarkt), „Konzert, Gitarre und Flughafen“ (A1 B5 C3 D2 E4, fazla 6 Reisebüro). Aufgabe 2 (JA sayısı 2/4/3/2): „Stadtführung, Fahrräder und Erste Hilfe“, „Sommerfest, Nachtbus und Babysitter“, „Feuerwehr, Seilbahn und Möbel“, „Tierarzt, Fußball und Handys“. Aufgabe 3 (24 yeni piktogram): „Im Sportzentrum“ (A3 B6 C1 D5 E2, fazla Hantel), „In der Sprachschule“ (A1 B5 C3 D6 E4, fazla Laptop), „Im Park und im Wald“ (A4 B6 C2 D1 E3, fazla Parkbank), „Im Supermarkt“ (A2 B1 C4 D3 E5, fazla Apfel). Set 1 Bild 6 öğretmenin isteğiyle yeniden çizildi: tren solda, dikey sarı çizgi ortada, kişi sağda ve çizgiden uzakta. Test her Aufgabe 3 setinin resimlerini açık/koyu temada çeker (`oesd-a1-bilder-set<n>-1280-<tema>.png`).
- **Sözlükte olmayan kelimeler** (karar gereği eklenmedi): pilotlarda Anfängerin, Babysitterin, Ding, Fahrkartenautomat, Gepäck, Jugendzentrum, Kinderarzt, Kinderarztpraxis, Malkurs, Radkarte, Ruhebereich, Schließfach, Sprachschule, Trafik, Umgebung, Untergeschoss, Velowerkstatt; yeni setlerde 70'i aşkın kelime (ör. Autowerkstatt, Buchhandlung, Einkaufswagen, Fundbüro, Garderobe, Handtuch, Nachhilfe, Seilbahn, Sekretariat, Turnhalle; tam liste PR açıklamasında).
- **Kod:** `js/exam-task.js` resimli seçenekler (`pictures`), soru `label` rozeti, `sharedParts`, resmî puan satırı; `js/exams.js` `officialFor`; `js/examsData.js` ÖSD A1 açıldı, A1/A2/B2/C1 Lesen'e `official` ve `officialPass`; `check-exams` ÖSD A1 Lesen, resim ve resmî tablo kuralları. Test `tests/exams/oesd-a1.mjs`; `oesd.mjs` ve `oesd-b2.mjs` A1'in açılmasına göre. Sürümler: app.js v68, exam-task.js v16, exam-task.css v11, exams.js v12, examsData.js v38.

## 2026-12-05 · ÖSD A2 Schreiben: 10 set (dal `claude/oesd-a2-schreiben`)

**Plan (onaylı):** tek Schreibaufgabe, arkadaşa e-posta cevabı (4 soru + selam, ~50 kelime, 30 dk, 15 puan); 10 set; `replyStart` sabit ve kelime sayısına girmiyor; görev adı „Schreibaufgabe“ (öğretmen kararları). Konu değişiklikleri: Kochkurs → Museum, Flohmarkt → Theatergruppe, Konzert → Spieleabend (ÖSD A2 Lesen S4 konser haberiyle aynı sınavda tekrar), Kino → Führerschein (Goethe Lesen „Kinoabend im Dorf“), Wetter/Schnee → Frühling (set 3 ile çakışma); set 3'te eislaufen yerine Christkindlmarkt. Geburtstag kalıyor (Goethe A2'de de var; öğretmen kararı). „Wie geht es dir?“ sadece set 3 ve 7'de.
- **Setler:** 1 Ein Sonntag im Museum (Nina, Wien) · 2 Spieleabend bei Jonas (Wels) · 3 Zurück aus dem Schnee (Sabine, Schladming) · 4 Tobias wird 30 (Klagenfurt) · 5 Blumen auf dem Balkon (Anna, Graz) · 6 Endlich den Führerschein (Markus, St. Pölten) · 7 Julias neues Café (Salzburg) · 8 Prüfung bestanden (David, Linz) · 9 Endlich Frühling (Eva, Bregenz) · 10 Florian spielt Theater (Eisenstadt). Örnek cevaplar 54–62 kelime (hazır giriş hariç).
- **Kod:** `js/writing-task.js` `replyStart` ve `words.penalty`; `js/exams.js` Teil düzeyinde `label` („Schreibaufgabe“); `check-exams` ÖSD A2 Schreiben kuralları; test `tests/exams/oesd-a2-schreiben.mjs`. Sürümler: app.js v67, writing-task.js v16, writing-task.css v14, examsData.js v37, exams.js v11.
- **Yapay zekâ:** `LEVEL_NOTES['ÖSD A2 ·']` (hazır basılı hitap ve teşekkür eksik sayılmaz, ilk kelimenin büyük harfi hata değil; Goethe A2 satırındaki A2 kuralları burada tekrar; PROMPT değişmedi). Örnek metinler `tests/ai-deneme/oesd-a2.json`: 6 metin, 12 hata, 2 hatasız (oesda2-b, oesda2-e). **Deneme (2026-12-05, öğretmen onayıyla, 6 metin): 12/12 hata bulundu, 0 beklenmeyen (eşik: en az 9/12, en fazla 1 yanlış alarm); hatasız iki metinde (oesda2-b, oesda2-e) hiçbir şey işaretlenmedi; hitapsız başlangıç ve ilk kelimenin büyük harfi hata sayılmadı. Kota: 215 Neuron (6 çağrı).**

## 2026-12-04 · ÖSD A2 Lesen: 10 set (dal `claude/oesd-a2-lesen`, #175)

**Format (onaylı):** Lesen 30 dk, Aufgabe 1 başlık eşleştirme (A–K, 5 kısa gazete metni), Aufgabe 2 gazete makalesi A/B/C (örnek + 5); 25 puan, geçme 5. Aynı başlığın tekrar seçilmesi için not yok (öğretmen kararı). Pilotlar onaylı; „auswendig lernen“ ve „erschienen“ kalıyor; yeni isimler sözlüğe eklenmiyor (öğretmen kararı).
- **Aufgabe 1:** Eis, Bahn und Küche (C F B K E); Berge, Tanz und Nachbarn (D B G I F); Feste, Müll und Ferien (K C E A G); Musik, Hunde und Sport (G B E H D); Markt, Sprachen und Schnee (E I A C G). Metinler 39–51 kelime, AT/DE/CH kaynak satırlı; her sette üç konu grubu (2/2/1) ve konuya yakın çeldiriciler.
- **Aufgabe 2:** Der Briefträger, der Gedichte schreibt (Zillertal); Ein Dorf rettet sein Gasthaus (Steiermark); Der Hund, der allein Bus fährt (Kiel); Mit 83 an der Uni (Graz); Die Bergbäuerin und ihr Käse (Salzburger Lungau, öğretmen isteği: Avusturya). 181–202 kelime; doğru harfler setten sete karışık (abcacb, bcabba, cacbac, bbacca, acbabc; örnek dahil).
- **Kod:** `js/exam-task.js` Lesen'de `sharedMinutes` notu; `check-exams` ÖSD A2 Lesen kuralları; A2 kartı açıldı. Test `tests/exams/oesd-a2.mjs`; `oesd.mjs` ziyaretçi kontrolü #174'teki kapı kuralına göre. Sürümler: exam-task.js v15, examsData.js v36.

## 2026-12-03 · ÖSD C1 Schreiben: 11 set (dal `claude/oesd-c1-schreiben`, birleştirildi (#171))

**Durum:** Pilotlar onaylı. Aufgabe 1: 5 set, Aufgabe 2: 6 set (Thema A 2, B 2, C 2). Yapay zekâ denemesi yapıldı (2026-12-04, öğretmen onayıyla): 9/12 hata bulundu, 0 beklenmeyen madde; eşik (%75, en çok 1 yanlış alarm) karşılandı.
- **Aufgabe 1 set 2–5:** Der Platz in der Kinderkrippe (süre ve hatırlatma), Mein Vortrag auf der Tagung (geç gönderilen özet), Die Gruppenreise nach Salzburg (kapora, iptal), Mein Platz im Abendkurs (kaçırılan seviye testi). Örnek cevaplar 155–165 kelime; talepler setten sete farklı.
- **Aufgabe 2 set 2–6:** B „Erste Hilfe: alle fünf Jahre Pflicht?“ (dafür), C „Gerüchte im Netz“ = Lesen A1 set 1 „Flüsterpost im Netz“ (bedingt), A „Warum Beschäftigte die Stelle wechseln“ (kritisch), B „Gratis-Krippe für alle?“ (dagegen), C „Das Handwerk im Aufwind“ = Lesen A1 set 4 „Goldener Boden“ (dafür); set 1 positiv. Örnek cevaplar 278–292 kelime, makaleden 5 kelimelik dizi yok. `model.conclusion`: aynı sonuç en çok iki sette (betik denetler).
- **Thema B/C görünümü:** Thema B makalesi durum cümlesinin hemen altında (`readingFirst`); Thema C'de Lesen makalesinin tamamı (alt başlık ve ara başlıklarla) görevin altında; `reading.source` ile betik metni Lesen dosyasıyla birebir karşılaştırır.
- **Yapay zekâ deneme metinleri:** `tests/ai-deneme/oesd-c1-teil1.json` ve `-teil2.json`: 6 metin, 12 hata (dört metinde üçer), 2 hatasız metin (oesdc1-1b: Konjunktiv II, Passiv, das E-Mail, Jänner, heuer, Herr Dr.; oesdc1-2b: Nominalstil, Konjunktiv I, Konjunktiv II yerine geçen biçimler, Passiv, heuer). Tam tur 106 metin (tahmin ~3.700 Neuron, sınır 4.000); yalnız ÖSD C1: `scripts/ai-deneme.mjs oesd-c1-teil1 oesd-c1-teil2`.
- **Deneme sonucu (2026-12-04, 232 Neuron, 6 çağrı):** Aufgabe 1 5/6, Aufgabe 2 4/6, toplam 9/12, beklenmeyen 0. İki hatasız metinde (oesdc1-1b, oesdc1-2b) hiçbir şey işaretlenmedi: Konjunktiv I/II, Passiv, Nominalstil, das E-Mail, Jänner, heuer ve Herr Dr. yanlış alarm vermedi. Kaçanlar: oesdc1-1a „auf Ihre Warteliste stehen“ (stehen + Dativ), oesdc1-2a „mehr sinnvoll“ (sinnvoller), oesdc1-2c „den 41 Prozent“ (ilgi zamiri das). Talimat ve LEVEL_NOTES değiştirilmedi.

**İlk pilot notu:** Aufgabe 1 set 1 ve Aufgabe 2 set 1 (Thema A).

- **Format (onaylı):** ZC1 Modellsatz 2026/08, Auswertungsbogen Vers. 3.0, Mustertexte 2024 (geçme sınırı PDF'ten doğrulandı: „Schreiben 1: mindestens 7 Punkte · Schreiben 2: mindestens 7 Punkte · Schreiben insgesamt: mindestens 15 Punkte“). 90 dk (sitede 45 + 45). Aufgabe 1: gelen resmî e-postaya cevap, adayın 6 notu („➩ …“), resmî kelime sınırı yok (sitede önerilen 150–200, `words.recommended`). Aufgabe 2: üç temadan biri (A istatistik + sunumun yazılı hâli, B makaleye Stellungnahme, C Lesen Aufgabe 1 makalesine Kommentar), en az 250 kelime (−1 … −4 puan basamakları, 170 altı n. b.; sitede 250–350, `zeroBelow` 170). Ölçütler: A, K 3/2, T 2/3, L 5, F 5.
- **Yeni alanlar:** `mail.notes` (gelen e-postanın altında „Ihre Notizen:“, ➩), `examChoice: "thema3"` (üç tema notu, TR/DE/EN). Mevcut: `emailHead`, `chart` (tablo), `textType` `grafik` (Thema A), `essay` (Thema B/C), `words.recommended`, `atLeast`, `zeroBelow`.
- **Thema C (öğretmen isteği):** yorumlanan Lesen makalesi görev sayfasında tam metin olarak okunacak (resmî modelde de „Sie finden ihn noch einmal auf den folgenden Seiten“); Thema C setleriyle eklenecek.
- **Aufgabe 2 set sayısı (öğretmen kararı):** 6 set, her temadan 2; sonuçlar setlere dağıtılacak.
- **Yapay zekâ:** `LEVEL_NOTES['ÖSD C1 ·']` (Konjunktiv I/II, Passiv, Nominalstil, das E-Mail, Frau Mag. …, istatistik sayıları doğru; uzunluk ve içerik değerlendirilmez), Worker testi. Örnek metinler (en az 6) setlerle eklenecek; deneme öğretmen onayıyla.
- **Pilotlar:** A1 „Die Wohnung in der Kaiserstraße“ (Hausverwaltung, belgeler eksik); A2 Thema A „Woher wir unsere Nachrichten beziehen“ (yaş gruplarına göre haber kaynakları, fiktive Daten). Örnek cevaplar 169 ve 286 kelime.
- **Test:** `tests/exams/oesd-c1-schreiben.mjs`, `npm run test:worker`. Sürümler: app.js v66, writing-task.js v15, writing-task.css v13, examsData.js v35.

## 2026-12-03 · ÖSD C1 Lesen: 20 set (dal `claude/oesd-c1-lesen`, birleştirildi (#167))

**Durum:** Aufgabe başına 5 set (20 set, 150 madde). Pilot kabul listesi onaylı (ekleme yok: ausbreiten, besichtigen, bewirten kabul edilmiyor). Set 2–5'in Aufgabe 4 kabul listeleri onaylı, dört öğretmen eklemesiyle: S3/7 weiterhin, S4/2 bei (bei dem), S4/14 bauen, S5/1 entkommen; sınır kararlar (S2/10 Pflicht kabul, S5/11 Preise ve S5/12 unter ret) onaylı.
- **Set 2–5:** A1 Räume, die guttun; Die Kunst des Schenkens; Goldener Boden (Handwerk); Wenn nichts mehr geht (Burnout) – 456–499 kelime. A2 Sprache und Gehirn; Wohnen in der Stadt; Pilze – das unterschätzte Reich; Archäologie heute – metinler 79–96 kelime, doğru harfler setten sete karışık. A3 Der Mythos vom Lügendetektor im Kopf; Bitte, danke – und was noch?; Warum ist der Himmel blau?; Wenn die Ferne schmerzt – fazla paragraflar doğru paragraflar kadar uzun (pilotta G de uzatıldı). A4 Glas mit Geschichte (Waldviertel); Theater unter Sternen; Räder nach Maß; Auszeit im Bregenzerwald – deyim boşluklarında tek cevap (der Funke springt über, auf dem Programm stehen, für das leibliche Wohl ist gesorgt, sich etwas nicht entgehen lassen, Wert legen auf, freie Wahl haben, willkommen sein).

### ÖSD Zertifikat C1 Lesen: format tablosu (onaylı)

Kaynak: ZC1 Modellsatz (2026/08, tam PDF), Durchführungsbestimmungen 10/2023, Folder 06-2025 („Fachtexte, Zeitungsartikel und Werbetexte“). Lesen 90 dk, 4 Aufgabe, 30 madde → 20 puan (her Aufgabe 5), geçme 10; Lesen Schreiben'den önce; sözlük serbest. Sitede süreler tahmini 30/20/20/20.

| Aufgabe | Görev | Madde → puan | Sitede |
|---|---|---|---|
| 1 | Uzun makale (~650 kelime), A/B/C + Beispiel 0 | 5 → 5 | `abc` |
| 2 | 10 başlık (A–K), aynı konuda 5 uzman metni; „Pro Text passt nur eine Überschrift“ | 5 → 5 | `zuordnung`, `gaps` (reuseLabels notu yok) |
| 3 | 7 paragraftan (A–G) 5'ini metne yerleştirme, 2'si fazla | 5 → 5 | `zuordnung`, `gaps`, `none: false` |
| 4 | Reklam metni, 15 boşluk + Beispiel 0, tek kelime | 15 → 5 (15 / 14–12 / 11–9 / 8–6 / 5–3) | `luecke` |

- Yeni görev türü yok. Resmî konular kullanılmadı: Die Diktatur der Uhr (zaman), Artenschutz, Kleider machen Erfolg, Zotter Schokolade; resmî deyim boşlukları (auf den Grund gehen, gerecht werden, im Sortiment haben) da kullanılmadı.
- **Deyim boşlukları (öğretmen kararı):** kabul listesi yalnızca anlamca ve dilbilgisi olarak gerçekten uyanlar; sabit deyimlerde tek cevap (unter die Lupe nehmen, auf seine Kosten kommen, neue Wege gehen).
- **Konular:** A1 Wie Gerüchte entstehen (pilot „Flüsterpost im Netz“), Architektur und Wohlbefinden, Die Kunst des Schenkens, Die Rückkehr des Handwerks, Erschöpft im Beruf; A2 Gesundheitsvorsorge (pilot), Sprache und Gehirn, Wohnen in der Stadt, Pilze – das unterschätzte Reich, Archäologie heute (öğretmen: „Mobilität der Zukunft“ ve „Arbeit und Digitalisierung“ Carsharing/Homeoffice setlerine yakın, değiştirildi); A3 Farben und Geschmack (pilot „Das Auge isst mit“), Lügen erkennen, Höflichkeit in verschiedenen Kulturen, Warum Kinder Fragen stellen, Heimweh; A4 Kaffeerösterei in Graz (pilot „Kaffee mit Charakter“), Glasbläserei im Waldviertel, Theaterfestival, Fahrradmanufaktur, Wanderhotel in Vorarlberg.
- **Test:** `tests/exams/oesd-c1.mjs` (her Aufgabe; A3 anahtarı 5/5; A4 çözümler ve alternatifler 15/15; yanlış kelime, umlaut hatası, boş; Enter; notlar; 390 px açık/koyu). examsData.js v34; tanıtım sayfası „ÖSD (B1, B2, C1)“.

## 2026-12-01 · ÖSD B2 Schreiben: 10 set, yapay zekâ denemesi 11/12 (dal `claude/oesd-b2-schreiben`, birleştirildi (#163); Worker otomatik yayınla canlıda)

**Durum:** Aufgabe başına 5 set (10 set). Pilotlar onaylı; Fitness-Apps örnek cevabında iki öğretmen düzeltmesi („dass Krankenkassen Menschen für ihre App-Daten belohnen“, „Inzwischen geht sie wieder ohne Handy spazieren.“). Konu değişiklikleri onaylı: Zeitumstellung abschaffen? (Rente mit 70 yerine), Wochenend-Kochkurs, Sommercamp für Kinder, Selbstbedienungskassen im Supermarkt.
- **Set 2–5:** Aufgabe 1 Umzug mit Hindernissen (Graz), Schnelles Internet?, Kochen wie in der Toskana (Salzburg), Sommercamp am See (Wörthersee); örnek cevaplarda talepler farklı: kısmi iade, montaj iadesi + hasar, masrafsız fesih, ücretsiz yeni tarih, açıklama + kısmi iade. Aufgabe 2 Liebe per App (B), Zeitumstellung abschaffen? (A), Kultur gratis im Netz? (B), Kassieren ohne Kassierer (A); sonuçlar dağıtıldı: kısmen (Fitness), lehte (Dating, Zeitumstellung), aleyhte (Kultur gratis, SB-Kassen). Örnek cevaplar 115–134 kelime.
- **Yapay zekâ denemesi (3 Aralık, öğretmen onayıyla, gündüz):** `node scripts/ai-deneme.mjs oesd-b2-teil1 oesd-b2-teil2`, 6 metin, 224 Neuron (6 çağrı, tam tur yok). Sonuç **11/12 hata bulundu (%92), beklenmeyen 0** → eşik (≥ %75, en fazla 1 yanlış alarm) geçildi. Teil 1: 5/6 (kaçan: oesdb2-1a „mit dem Bus und die U-Bahn“ → der U-Bahn); Teil 2: 6/6. İki hatasız metinde hiçbir şey işaretlenmedi: das E-Mail, Jänner, heuer, Konjunktiv II (hätte … erwartet, würde … bitten, wäre) ve Passiv (wurden … versprochen, wird … genutzt) doğru bırakıldı. Bu ortamda Node'un fetch'i proxy'yi ancak `NODE_USE_ENV_PROXY=1` ile kullanıyor (ilk deneme „fetch failed“ ile durdu, model çağrısı ve kota harcaması olmadı).

- **Format (onaylı):** Folder ZB2 06-2025 „ein formelles Beschwerde-E-Mail mit Vorgaben und eine schriftliche Meinungsäußerung zu einem ausgewählten Thema“; 90 dk (sitede 45 + 45, ortak süre notu); Aufgabe 1 ilan + adayın notları → kuruma şikâyet e-postası, ~120 kelime; Aufgabe 2 üç görüş (A) ya da üç manşet (B), biri seçilir, dört resmî madde, ~120 kelime, yarısından kısa = n. b.; sitede 100–150 kelime. Ölçütler (Vers. 3.0): Aufgabe 0/−1/−2/−3/n. b., Angemessenheit 3 (A1) / 2 (A2), Textaufbau 2 / 3, Lexik 5, Formale Richtigkeit 5 = 15; kontrol listesi bu beş ölçütle.
- **Yeni alanlar (`docs/sinav-setleri.md`):** `ad.notes` („Ihre Notizen:“ kutusu), `emailHead` (An / Betreff), `quotesFirst`, `sharedWith: "aufgaben"`, metin türü `meinung`.
- **Yapay zekâ:** Worker'da sınav adı `osd` → `oesd` (sitedeki kimlik; önce ÖSD yazıları „Sınav B2“ adıyla giderdi), `TEXT_TYPES.meinung`, `LEVEL_NOTES['ÖSD B2 ·']` (Aufgabe 1 baştan sona Sie, „das E-Mail“ ve hitaptan sonra küçük harf doğru; Aufgabe 2 hitap/selam gerekmez; Avusturya kelimeleri doğru; uzunluk/içerik değerlendirilmez). `scripts/ai-deneme.mjs`'e `oesd`; örnek metinler `tests/ai-deneme/oesd-b2-teil1.json` ve `-teil2.json` (2'şer; biri hatasız). Gerçek model denemesi yapılmadı (öğretmen onayı bekliyor).
- **Konular:** „Rente mit 70?“ kâğıt TestDaF'ta var → yerine öneri „Zeitumstellung abschaffen?“ (sitede yok). Karşılaştırmada ayrıca çakışma: „Probemonat im Fitnessstudio“ ↔ telc B1 Sprachbausteine „Kündigung im Fitnessstudio“, „Ferienwohnung am See“ ↔ Goethe B1 Lesen „Hinweise für die Ferienwohnung“, „Nebenjob“ ↔ telc A2 Lesen „Arbeit und Nebenjobs“ (öğretmene soruldu). Pilotlar: A1 „Sprachreise nach Wien“, A2 „Fitness-Apps: gesund oder gestresst?“ (Variante A).
- **Test:** `tests/exams/oesd-b2-schreiben.mjs` (notlar, An/Betreff, görüşler görevden önce, dört madde, ortak süre ve seçim notu, 60 kelime uyarısı, metin türü ipucu, 1280/390 açık/koyu taşma); `npm run test:worker` (ÖSD notu testi). Sürümler: app.js v63, writing-task.js v14, writing-task.css v12, examsData.js v33.

## 2026-12-01 · ÖSD B2 Lesen: yeni serbest yazım türü + 20 set (dal `claude/oesd-b2-lesen`, birleştirildi (#161))

**Durum:** Aufgabe başına 5 set (20 set, 200 madde). Pilot set-1'lerin kabul listeleri onaylandı (Aufgabe 3 olduğu gibi; Aufgabe 4: 8'den Geduld/Nachsicht çıktı (dişil, „um Ihr …“ nötr ister), Entgegenkommen eklendi; 3 „gegen“ ve 4 „dem“ kabul edilmiyor, açıklamada bis + Akk. / ab + Dat.; 5'e stark ve teilweise eklendi). Set 2–5'in Aufgabe 3 ve 4 kabul listeleri öğretmen onayında.
- **Set 2–5 konuları:** A1 Stau am Gipfel (Alpen), Honig vom Dach (Stadtimkerei), Singen ohne Vorsingen (offene Chöre), Mit Pfote im Unterricht (Schulhunde); A2 Neues aus Stadt und Land, Kurz berichtet, Meldungen der Woche, Aus Kultur und Alltag (je 5 Meldungen); A3 Zu Fuß ins Büro, Mit den Händen sprechen (Gebärdensprache), Wie riecht Geschichte? (Duftmuseum), Abends ins Freibad; A4 Tag der offenen Tür (Sprachschule), Neuer Kursbeginn (VHS), Antwort auf eine Beschwerde (Hotel), Neu in der Bibliothek.
- **Kesik metinde noktalama (öğretmen düzeltmesi):** set 2–5'te kesik kelimeden sonra gelen nokta/virgül eksikti, cümleler birbirine karışıyordu. Resmî ZB2'deki gibi (çözüm „ie,“; „Fehlende Trennstriche und Satzzeichen werden nicht als Fehler gewertet“) noktalama cevaba eklendi (16 boşluk), yazılması isteğe bağlı; not: „Kesik kenardaki nokta ve virgüller de eksik kısma aittir …“. `check-exams`: sonraki satır büyük harfli bir işlev kelimesiyle başlıyorsa ya da metin bitiyorsa cevap noktalamayla bitmeli.
- **Yazım notu:** „Gerçek sınav bazı küçük yazım hatalarında daha toleranslıdır.“ eklendi (TR/DE/EN); ÖSD'nin diğer toleransları bilerek uygulanmıyor (öğretmen kararı).

### ÖSD Zertifikat B2 Lesen: format tablosu (onaylı)

Kaynak: ZB2 Modellsatz (2026/08: LV ve tam ZIP), Durchführungsbestimmungen 10/2023. Lesen 90 dk, 4 Aufgabe, 40 madde; her Aufgabe 5 puana çevrilir (toplam 20, geçme 10; 10'un altı = yazılı modülün tamamı geçilmez). Sözlük serbest. Sitede bölüm adı „Aufgabe“ (`partLabel: 'aufgabe'`), süreler tahmini (25/20/20/15).

| Aufgabe | Görev | Madde → puan | Sitede |
|---|---|---|---|
| 1 | Uzun gazete makalesi, A/B/C (+ Beispiel 0) | 5 → 5 | `abc`, örnek 0 |
| 2 | 5 kısa metin, 10 başlık (A–K, J yok); aynı başlık birden fazla metne verilebilir | 5 → 5 | `zuordnung`, `gaps`, `none: false`, `reuseLabels: true` |
| 3 | Sağ kenarı kesik makale; örnekler a, b, c; her boşluk en fazla 3 harf | 20 → 5 (20–18 = 5, 17–15 = 4, 14–11 = 3, 10–7 = 2, 6–4 = 1) | yeni `luecke` + `margin` düzeni |
| 4 | Mektupta boşluk, örnek (0); her boşluk tek kelime; anlamca ve dilbilgisi olarak uyan her cevap doğru | 10 → 5 (10–9 = 5, 8–7 = 4 …) | yeni `luecke` |

- **Yazım kuralı (öğretmen kararı, aynen):** büyük-küçük harf ve ß/ss kabul, a/ä, o/ö, u/ü kabul değil. ÖSD'nin resmî listesindeki diğer toleranslar (çift ünsüz, k/ck, ai/ei, v/f, d/t …) otomatik uygulanmıyor; gerekirse `accept` listesine yazılır. Sondaki kısa çizgi isteğe bağlı. Kural ve Enter notu talimatın altında (TR/DE/EN).
- **Aufgabe 2 notu:** „Aynı başlık birden fazla metne verilebilir; her metin ayrı puanlanır.“ (`reuseLabels`).
- **Oynatıcı (`js/exam-task.js`):** metin içinde yazma kutusu (`aria-label` „Boşluk n“), Enter bir sonraki boşluğa, son boşlukta „Kontrol et“e (kendisi kontrol etmez); kontrolden sonra kutu yeşil/kırmızı, yanlışın yanında çözüm, sağ sütunda öğrencinin cevabı, diğer kabul edilenler, Türkçe açıklama. Dil değişince yazılanlar kalır. Puan sitede madde sayısı olarak (ör. 17 / 20); ÖSD puan çevirisi gösterilmiyor.
- **Kontrol (`scripts/check-exams.mjs`):** `luecke` cevap/`accept` boş olamaz, tekrar edemez (aynı kuralla karşılaştırılır), boşluk metinde olmalı; `margin` satırında en fazla bir boşluk ve satır sonunda; harfli örnek yalnızca `margin`'de. Biçim: `docs/sinav-setleri.md`.
- **Pilot setler (resmî ve sitedeki konular tekrarlanmadı):** A1 „Würfeln statt Wischen“ (Brettspiele bei Erwachsenen; cevaplar a, c, c, a, b); A2 „Meldungen aus dem Alltag“ (Hitze in Schulen, Ehrenamt-Studie, Fahrradreservierung, Tiroler Bergdorf-Prämie, handyfreie Konzerte; D, A, H, K, F); A3 „Ohren statt Augen“ (Hörbücher); A4 „Arbeiten im Stiegenhaus“ (Hausverwaltung). Metinler Avusturya/Almanya/İsviçre kaynaklı gibi işaretli (ÖSD'deki gibi).
- **ÖSD B2 kartı açık:** Lesen'de pilot setler; Hören, Schreiben, Sprechen „Yakında“. Tanıtım sayfaları: „ÖSD (B1, B2)“ (veriden).
- **Test:** `tests/exams/oesd-b2.mjs` (Aufgabe 3 ve 4'ün her setinde çözümler ve her alternatif tam puan; yanlış/doğru/boş, büyük harf, ß, umlaut, Enter, dil değişimi, tekrar çöz, Aufgabe 2'de aynı başlık, 390 px açık/koyu), `tests/exams/oesd.mjs`, `next.mjs`, `player.mjs`; `check-exams`, `check-html-escape`, `check-versions`, `build-pages --check`. Sürümler: app.js v62 (main de v61 kullandığı için), exam-task.js v14, exam-task.css v10, examsData.js v32.

## 2026-12-01 · ÖSD PR 1: B1 → Goethe B1 yönlendirmesi (dal `claude/oesd-b1-yonlendirme`, birleştirildi (#159))

ÖSD planı (onaylı): her seviye/bölüm ayrı dal ve PR; sıra B1 yönlendirmesi → B2 → C1 → A2 → A1, her seviyede önce Lesen, sonra Schreiben. Resmî Modellsätze `osd.at`'tan (ortamın izin listesine `osd.at` ve `www.osd.at` eklendi).

- **Doğrulama:** ÖSD broşürü ZB1 06-2025 („Die modulare Prüfung ZB1, entwickelt vom ÖSD, von der Universität Freiburg/Schweiz und vom Goethe-Institut“), önceki broşür („… weltweit unter den Bezeichnungen Goethe-Zertifikat B1 oder ÖSD Zertifikat B1 angeboten“) ve ZB1 Modellsatz (kapakta ÖSD + GOETHE). Lesen 5 Teil / 65 dk (10/20/10/15/10), Schreiben 3 Aufgabe / 60 dk (20/25/15; 80/80/40 kelime): sitedeki Goethe B1 ile aynı. Ayrı set yazılmadı.
- **Site:** ÖSD kartı açık; seviye adımında A1, A2, B2, C1 "Yakında" (tıklanmaz), B1 kartı „Goethe-Zertifikat B1 ile aynı ortak sınav“ notuyla `#exams/goethe/b1`'e gider. `#exams/oesd/b1/…` adresleri aynı Goethe B1 adresine çevrilir; yakında olan seviyenin adresi ÖSD seviye adımına döner. examsData.js'te seviye başına `comingSoon` ve `redirect` (açıklama dosyanın başında). Kartta yalnızca açık seviye (B1) rozeti.
- **Test:** `tests/exams/oesd.mjs` (kartlar, yönlendirmeler, DE metinleri, 390 px açık/koyu taşma; ziyaretçide kapı: ÖSD B1 set adresi tanıtım sayfasına gider, `devam` Goethe B1 adresi), `next.mjs` ve diğer kontroller geçti. main'deki öğrenci kapısı (#157) dala alındı; `exams.js` v10.
- **Sonraki:** B2 Lesen (format tablosu onaylı: Aufgabe 1 abc, 2 başlık eşleştirme, 3 kesik metin ve 4 mektup boşluğu serbest yazım, yeni soru türü). Önce 1 pilot set, kabul edilen cevaplar öğretmen onayına.

## 2026-12-01 · Öğrenci kapısı: alıştırmalar ve sınav setleri yalnızca onaylı öğrencilere (dal `claude/brave-hopper-c5dtey`, PR açık, birleştirilmedi)

- **Kapı (`js/student-gate.js`):** `#exercises` ve `#exams` altındaki her adres (seviye/konu listeleri, paketler, sınav listesi, seviye/bölüm/Teil kartları, setler; Schreiben ve form dahil) ve seviye sonu sınavı (`#seviye-sonu…`) yalnızca öğretmene ve aktif öğrenciye (16 yaş altında veli onayıyla) açılır. Vitrin yok (Aralık 2026 kararı): ziyaretçi bu sayfaların hiçbirini görmez, menüdeki "Alıştırmalar" ve "Sınav Hazırlığı" ona doğrudan tanıtım sayfasını açar; sınav hazırlık ders sayfası (`/almanca-sinav-hazirlik/`) alt bilgide kalır. Ziyaretçi `<head>` içinde, sayfa çizilmeden ve Firebase yüklenmeden tanıtım sayfasına gider; daha önce giriş yapılmışsa `session.js` durumu bildirir (`BA_GATE.settle`). Soru indiren her yer (`quiz.js`, `exams.js`, `level-exam.js`) önce `BA_GATE.ensure` bekler.
- **Tanıtım sayfası:** `/almanca-alistirmalari/`, `/de/deutsch-uebungen/` ("Sie"), `/en/german-exercises/`; sayılar veriden (`<!-- ba:gate-stats -->`), sitemap ve hreflang otomatik. Onay bekleyen öğrenciye "Hesabın öğretmen onayı bekliyor" (du), veli onayı / kapalı hesap / eksik kayıt için ayrı mesaj, onaylı öğrenciye "Hesabın açık" + devam bağlantısı. Giriş bağlantıları `giris.html?next=/#…` ile tıklanan alıştırmaya döner (yalnızca kapı adresleri kabul edilir).
- **Metinler:** menüde ve alt bilgide kilit, alıştırma/sınav sayfalarında "öğrencilere özel" notu, gramer derslerindeki alıştırma kutusu, ana sayfa, kurs/ders/SSS sayfaları (TR/DE/EN), blog yazıları ve gizlilik metni (yeni veri yok; yalnızca onay durumunun okunması) güncellendi. "Ücretsiz deneme dersi" kaldı, fiyat bilgisi yok.
- **Testler:** `node --test tests/student-gate.test.mjs` (npm test'e eklendi), `npm run test:kapi` (ziyaretçi, onay bekleyen, veli onayı bekleyen, onaylı, öğretmen; derin bağlantılar; 390/1440 açık/koyu TR/DE/EN). Ziyaretçi olarak alıştırma açan eski tarayıcı testleri `tests/gate-open.mjs` ile kapıyı açık başlatır (yalnızca testte; sitede atlatma ayarı yok).
- **Bilmen gereken:** Kapı arayüzde. `data/*.json` (sorular ve cevaplar) GitHub Pages'te ve herkese açık depoda indirilebilir kalıyor.
- **İleride değerlendirilebilir (yapılmadı): gerçek koruma.** Sorular Firestore'a taşınır, kurallar yalnızca aktif öğrenciye ve öğretmene okuma izni verir. Tahmini Spark kullanımı: ~1.340 belge (956 paket, ~380 set, 4 seviye sonu havuzu), ~15 MB (en büyük dosya 357 KB < 1 MiB). Paket açma = 1 okuma + kuraldaki `get()` için 1 okuma; 50 öğrenci × günde 30 paket ≈ 3.000 okuma (günlük 50.000'in %6'sı), 300 öğrencide ≈ %36. Çıkış ayda ~1 GB (10 GiB'ın ~%10'u). İlk yükleme ~1.340 yazma (günlük 20.000'in %7'si). Engeller: depo herkese açık olduğu için sorular ayrı, gizli bir veri deposuna taşınmalı (geçmişte yayımlanan sürümler geri alınamaz); yükleme ya öğretmen tarayıcısından (kural: yalnızca öğretmen yazar) ya da GitHub Actions'ta yeni bir servis hesabı rolüyle; Hören ses dosyaları Firebase Storage olmadan açık kalır; içerik denetim betikleri yeni kaynağa uyarlanır.

## 2026-12-01 · TestDaF dijital Schreiben: Aufgabe 1 + Aufgabe 2, 10 set (dal `claude/great-allen-6ixsha`, PR 1, birleştirilmedi)

## 2026-12-01 · Kâğıt TestDaF Schreiben: iki grafik + tartışma, 5 set (dal `claude/great-allen-6ixsha`, PR 2, birleştirilmedi)

Eksik Schreiben sınavları sırası: telc A2 ✓ → telc B2 ✓ → Goethe C1 ✓ → telc C1 ✓ → TestDaF dijital ✓ (#156) → **TestDaF kâğıt (PR 2)**. Bununla bütün sınavların Schreiben bölümleri tamamlanıyor.

- **Kaynak:** resmî kâğıt TestDaF **Modelltest 02 SA Heft** ve **Modellsatz 03 SA**; yönerge ve zaman cümlelerini öğretmen belgelerden aynen verdi (bu ortamdan indirilemedi). Tek görev, „Zeit: 60 Minuten“ + „Zusätzlich 5 Minuten für die Anleitung“; „Beschreibung der Grafiken: Nehmen Sie sich maximal 20 Minuten.“ „Argumentation: Nehmen Sie sich nicht mehr als 40 Minuten.“ İki resmî örnekte de iki grafik var. Modelltest 02 (iki görüş): „Schreiben Sie einen Text zum folgenden Thema.“ „Beschreiben Sie, – wie sich … entwickelt hat und – wie sich … entwickelt hat.“ „Geben Sie beide Aussagen mit eigenen Worten wieder.“ „Nehmen Sie Stellung zu beiden Aussagen und begründen Sie Ihre Meinung.“ „Gehen Sie auch auf die Situation in Ihrem Heimatland ein.“ Modellsatz 03 (tek görüş): „Beschreiben und vergleichen Sie, – wie sich … entwickelt hat und – wie sich … unterscheiden.“ „… Hierzu wird folgende Meinung vertreten: …“ „Nehmen Sie Stellung zu dieser Aussage und begründen Sie Ihre Stellungnahme.“ „Wägen Sie dabei die Vorteile und die Nachteile … ab.“ + Heimatland cümlesi. Kelime sınırı yok; ölçütler Gesamteindruck, Behandlung der Aufgabe, Sprachliche Realisierung; görüşün kendisi puanlanmaz. Resmî konular (Wahl des Hochschulorts, Studium oder Berufsausbildung) kullanılmadı.
- **5 set (konular onaylı; hepsinde iki grafik ya da grafik + tablo, kararın):**
  - İki görüş (3): Feste Lesezeiten an Schulen? (çizgi + çubuk; lehte), Frauen in MINT-Studiengängen (çubuk + tablo; koşullu, dengeli), Billige Mode teurer machen? (çizgi + çubuk; lehte).
  - Tek görüş, Vor- und Nachteile abwägen (2): Rente mit 70? (çizgi + çubuk; aleyhte, dengeli: artılar ayrı bölümde, karşı tarafın amacı kabul ediliyor), Landarztquote im Medizinstudium? (çizgi + çubuk; aleyhte).
  - Sonuçlar 2 lehte, 2 aleyhte, 1 koşullu (isteğin). Örnek cevaplar 257–306 kelime, 6 paragraf: grafikler, geçiş + görüşler kendi sözleriyle, kendi görüş, Türkiye, sonuç. Türkiye hakkında sayı uydurulmadı; genel ve doğru bilgiler, emin olunmayanda „Soweit ich weiß“ / „unter bestimmten Bedingungen“. Bütün veriler uydurma („Quelle: fiktive Daten“), ülke adı yok.
- **Görev sayfası:** resmî giriş, konu „…“, „Beschreiben (und vergleichen) Sie,“ + iki madde, (tek görüşte) giriş cümlesi + „Hierzu wird folgende Meinung vertreten:“, görüş(ler) kutusu, üç resmî yönerge cümlesi ayrı satırlarda, dört zaman notu, iki grafik (geniş ekranda yan yana). Sayaç sadece öneri: „Önerilen uzunluk: yaklaşık 300 kelime (resmî sınır yok)“, 250–350 iyi, altında kırmızı uyarı yok. Kontrol listesi resmî üç ölçüte göre: „Grafikler“ (fiktive Daten), „Görüşler“, „Kendi görüşüm“ („Görüşün kendisi puanlanmaz“), „Heimatland“, „Gesamteindruck“ (20/40 dk), „Sprachliche Realisierung“, „Kendi sözlerinle“.
- **Kod:** `js/writing-task.js`: `charts` (birden çok grafik), `quotesLead`, `timing`; yönerge satırları `pre-line`. `scripts/check-exams.mjs`: yeni `textType` `grafik`, `quotes` en az 1 (telc C1 kendi kuralıyla 2), kâğıt TestDaF kuralları (60 dk, iki grafik, resmî cümleler biçime göre, zaman notları, 250–350 öneri, örnek cevap 255–340 kelime ve en az 5 paragraf, Türkiye karşılaştırması, her iki grafikten sayı, görüşlerden 5 kelimelik kopya yok, zorunlu kontrol listesi maddeleri, setler arası 3 iki görüş + 2 tek görüş ve 2/2/1 sonuç). Bozma denemesiyle (tek grafik, eksik Heimatland maddesi, eksik zaman notu, yanlış giriş cümlesi, görüşten kopya, sonuç dağılımı) hepsinin yakaladığı görüldü. `docs/sinav-setleri.md` güncellendi.
- **Ödev:** C1 → "Schreiben (sınav hazırlığı)" 30 görev (+ „TestDaF Kâğıt · Teil 1 · …“); öğretmenin "Sınava göre ayar" listesinde „TestDaF Kâğıt“.
- **Yapay zekâ (Worker değişti, genel PROMPT değişmedi):** `TEXT_TYPES.grafik`; `LEVEL_NOTES['TestDaF PAPIER ·']`: hitap gerekmez, doğru ileri yapılara dokunma (Konjunktiv I aktarma, Konjunktiv II), sayılar/ondalık virgül/yüzdeler/ülke adları doğru, uzunluk/içerik/sayıların grafikle uyumu/ülke bilgisi/görüş değerlendirilmez. Deneme metinleri `tests/ai-deneme/testdaf-papier.json`: 5 metin, 13 kasıtlı hata; tdp-4 bilerek kısa, tdp-5 hatasız; tuzaklar: „solle“, „sei“, „Zwang zerstöre“, „wäre … würde“, 21,8 / 64,6, 31-mal, mastar grubuyla başlayan cümle. Worker'ın kesin kuralları 5 metinde ve 5 örnek cevapta yerelde hiçbir madde eklemedi. **Eşik (kararın):** 13 hatanın en az 10'u bulunur ve en fazla 1 yanlış alarm çıkarsa kâğıt TestDaF "Açık", altında "Taslak".
  - **Deneme (1 Aralık, öğretmenin onayıyla gündüz, sadece `--ids tdp-1…5`; dijital denemede eşleştirilen token, doğrulama: ID `c50d0a76…b9e3`, aktif, bitiş 08.12.2026; değer görülmedi; `NODE_USE_ENV_PROXY=1`):** betiğin sayımı 11/13, beklenmeyen 1, okunamayan 0; **195 Neuron** (5 çağrı, tam tur değil; günün toplamı 437).
  - Elle okuma: betiğin "kaçan" ve "beklenmeyen" saydığı tdp-3 maddesi aslında bulundu (`weil die Umwelt sehr leidet unter der Produktion` → `… unter der Produktion sehr leidet`); model "sehr"i fiilin önüne aldı, beklentideki `fix` sadece „unter der Produktion leidet“ idi. `fix` listesine „Produktion sehr leidet“ eklendi (iki sıra da doğru). **Gerçek sonuç: 12/13, yanlış alarm 0.**
  - Bulunanlar: tdp-1 4/4 (von den älteren Mitarbeitern, weil … haben, Deshalb bin ich, trifft), tdp-2 2/3 (in technischen Fächern, Familien denken), tdp-3 3/3 (weil … leidet, kauft man, unter schwierigen Bedingungen), tdp-4 3/3 (sind, möchte, Deshalb finde ich). Kaçan: tdp-2 „weil meine Schwester studiert Informatik“ (weil-cümlesinde fiil sonda). Açıklamalar Türkçe ve hâl adları doğru.
  - Doğru yapılar korundu: hatasız tdp-5'te hiçbir madde yok („Zwang zerstöre“, „würden … profitieren“, sofern); tdp-1'de „solle“, „wäre … würde“, 21,8 / 64,6; tdp-2'de „sei“ ve mastar grubuyla başlayan cümle; tdp-3'te „31-mal“ işaretlenmedi; bilerek kısa tdp-4'te uzunluk işaretlenmedi.
  - **Sonuç: eşiğin içinde. Kâğıt TestDaF "Açık" kalıyor** (genel "Anında göster"). Talimat ve LEVEL_NOTES bu denemeden sonra değiştirilmedi.
- **Testler:** `tests/schreiben.mjs` (yeni 6m: liste, iki görüşlü biçim ve resmî cümleler, üç yönerge satırı, dört zaman notu, iki grafik, kontrol listesi, 100/250/350/351 sayaç kırmızı uyarısız, örnek cevap ve sonraki set, grafik + tablo seti, tek görüşlü biçim ve „Hierzu wird folgende Meinung vertreten:“, ondalık değerler, biçim ve sonuç dağılımı; 390/1440 açık/koyu taşma) ALL PASSED; `test:sinav` (C1 Schreiben 30), `test:schreiben-ai` („TestDaF Kâğıt“ listede), `test:schreiben`, `test:odev`, `test:csp`, `test:odev-asistani` ALL PASSED; `test:worker` 54/54, `npm test` 293/293; check-exams (392 set, 112 yazma görevi), check-versions, build-pages --check, build-search-index --check, check-html-escape, check-grammar PASS. Önbellek: examsData 30, writing-task.js 13, writing-task.css 11.

## 2026-12-01 · TestDaF dijital Schreiben: Aufgabe 1 + Aufgabe 2, 10 set (dal `claude/great-allen-6ixsha`, birleştirildi (#156))

Eksik Schreiben sınavları sırası: telc A2 ✓ → telc B2 ✓ → Goethe C1 ✓ → telc C1 ✓ → **TestDaF dijital (PR 1)** → TestDaF kâğıt (PR 2, PR 1 birleşince).

- **Kaynak:** resmî TestDaF belgeleri bu ortamdan indirilemedi (testdaf.de vekilde engelliydi; izin listesine eklendikten sonra indirme bu oturumun izin denetiminde reddedildi, aşılmadı). Biçimi öğretmen resmî belgelerden okudu (doğrulanmış): **Dijital** Aufgabe 1 = öğrenme platformunda seminer tartışmasına Beitrag, metin/grafik yok, olumlu ve olumsuz yönleri gerekçeli tartış, „mindestens 200 Wörter“, 30 dk; Aufgabe 2 = okuma metni + grafikten bir soruya göre bilgi özetleme („Benutzen Sie eigene Formulierungen. Das Abschreiben von Textpassagen ist nicht erlaubt.“), „ca. 100–150 Wörter“, 30 dk; iki görevin konusu farklı (demo: Berufliche Mobilität / Bienensterben). **Kâğıt:** tek görev, 60 dk + 5 dk; önce grafik/tablo açıklama (≤20 dk önerilir), sonra iki karşıt görüşü kendi sözlerinle aktar, kendi görüşünü gerekçelendir, kendi ülkendeki durumla karşılaştır; kelime sınırı yok; ölçütler Gesamteindruck, Behandlung der Aufgabe, Sprachliche Realisierung; görüşün kendisi puanlanmaz (Modellsatz 02: Wahl des Hochschulorts; 03: Studium oder Berufsausbildung).
- **İkisini sitede ele alış (onayın):** iki ayrı PR. PR 1 dijital: Aufgabe 1 ve Aufgabe 2 ayrı görevler. PR 2 kâğıt: 5 set (grafik/tablo + iki karşıt görüş + kendi görüş + Heimatland), sayaç sadece bilgi (önerilen 250–350). Grafikler SVG + „Tabloyu göster“ + „fiktive Daten“.
- **Aufgabe 1 (5 set, konular onaylı):** Open-Book-Klausuren (lehte), Tierversuche in der Forschung (koşullu), Stiftungsprofessuren (aleyhte), Hochschulrankings (aleyhte; resmî "Hochschulort" konusuna kaymasın diye üniversitenin stratejisi açısından), Studium generale als Pflicht (lehte). Görev cümlesi resmî kalıpla: „Erläutern und begründen Sie, welche positiven und negativen Aspekte … Gehen Sie dabei auch auf … ein.“ + „Schreiben Sie mindestens 200 Wörter.“ Durum cümlesi bizim (≈): „Sie nehmen an dem Seminar „…“ teil. Auf der Lernplattform des Seminars diskutieren die Teilnehmenden die Frage: „…?“ Schreiben Sie einen Beitrag zu dieser Diskussion.“ Kontrol listesi (isteğin): olumlu VE olumsuz yönler, her biri gerekçe/örnekle, ek koşul (görevdeki ifade „…“ içinde), giriş ve sonuç, seminere uygun nesnel üslup; ayrıca Kohärenz ve bir dil maddesi. Örnek cevaplar 207–221 kelime, 5 paragraf, ek nokta ayrı paragrafta.
- **Aufgabe 2 (5 set):** Organspende in Europa (çizgi grafik, iki seri; Entwicklungen + Gründe), Zucker im Alltag Jugendlicher (çubuk, tek seri; Ursachen + Folgen), Gaming und E-Sport (çubuk, 2018/2024; Entwicklung + Gründe), Studienabbruch (tablo; Ursachen + Folgen), Theater und ihr Publikum (çubuk, 2010/2024; Entwicklung + Gründe). Okuma metinleri 125–149 kelime (≈; demo uzunluğu bilinmiyor, 30 dk'ya sığsın diye kısa), örnek cevaplar 114–124 kelime. Kontrol listesinde „Kendi sözlerinle: Metinden cümle kopyalamadım …“ (isteğin) ve eş anlamlı örnekler; „Soru“, „Grafik“ (fiktive Daten), „Metin“, „Görüş yok“, „Giriş ve bağlantı“. Ülke adı kullanılmadı („Länder mit Widerspruchslösung“ gibi gruplar), bütün veriler uydurma ve öyle yazıyor.
- **Grafik (yeni, `js/writing-task.js`):** veriler set dosyasında (`chart`), çizim sayfada: çubuk ve çizgi SVG (`role="img"`, başlık `aria-label`), değerler sayıyla (çubuk sonu; çizginin ilk/son noktası), 2. seri kesikli çizgi + kare işaret ve çizgili açıklama (sadece renge dayanmaz), renkler `--ba-accent` / `--ba-der` (koyu temada açık tonlar), altında kapalı „Tabloyu göster“ (gerçek tablo, `th scope`); `table` türü doğrudan tablo, telefonda Almanca heceleme ile sığıyor. Okuma metni ve grafik geniş ekranda yan yana, telefonda alt alta.
- **Kontrol (`scripts/check-exams.mjs`):** yeni `textType` `seminar`, `summary`; `reading`, `chart` denetimi (tür, „Quelle: fiktive Daten“, etiket uzunluğu, seri/değer sayısı); TestDaF dijital kuralları (30 dk, resmî cümleler, kelime aralıkları, zorunlu kontrol listesi maddeleri, Aufgabe 1 sonuç dağılımı 2/2/1, Aufgabe 2 örnek cevabında okuma metninden 5 kelimelik kopya yok ve grafikten en az iki sayı). Bozma denemesiyle (kopya cümle, uzun etiket, eksik madde, „ein.“ olmayan görev, sonuç dağılımı) hepsinin yakaladığı görüldü. `docs/sinav-setleri.md` güncellendi.
- **Ödev:** C1 → "Schreiben (sınav hazırlığı)" 25 görev (Goethe C1 10 + telc C1 5 + TestDaF dijital 10). Görev adı „TestDaF DIGITAL · …“ çıkıyordu; Lesen setleri gibi „TestDaF Dijital · Teil N · …“ olarak düzeltildi (`js/account/common.js` `writingTasks`). Öğretmenin "Sınava göre ayar" listesinde „TestDaF Dijital“ kendiliğinden var (varsayılan Açık).
- **Yapay zekâ (Worker değişti, genel PROMPT değişmedi):** `TEXT_TYPES.seminar`, `TEXT_TYPES.summary`; `LEVEL_NOTES['TestDaF DIGITAL ·']`: hitap gerekmez, akademik dil doğru, doğru ileri yapılara dokunma (Konjunktiv II varsayım, Konjunktiv I aktarma, Nominalstil, Funktionsverbgefüge), sayılar ve ondalık virgül doğru, uzunluk/içerik/sayıların grafikle uyumu/görüş değerlendirilmez. `scripts/ai-deneme.mjs` TestDaF görev adını tanıyor. Deneme metinleri `tests/ai-deneme/testdaf-digital-teil1.json` ve `-teil2.json`: 6 metin, 14 kasıtlı hata; tdd1-3 ve tdd2-3 hatasız, tdd2-2 bilerek kısa; yanlış alarm tuzakları (hätten/könnten aktarma, mastar grubuyla başlayan cümle, „Wichtig sei auch“, 19,5 / 25,8). Worker'ın kesin kuralları 6 metinde ve 10 örnek cevapta yerelde hiçbir madde eklemedi. **Eşik (kararın):** 14 hatanın en az 11'i bulunur ve 6 metinde en fazla 1 yanlış alarm çıkarsa TestDaF dijital "Açık" kalır; altında kalırsa "Taslak".
  - **Deneme (1 Aralık, öğretmenin onayıyla gündüz, sadece `--ids tdd1-1…3,tdd2-1…3`; yeni geçici token güvenli formla, doğrulama: ID `c50d0a76…b9e3`, aktif, bitiş 08.12.2026, öğretmen Cloudflare listesinden eşleştirdi; değer görülmedi; `NODE_USE_ENV_PROXY=1`):** **14/14**, beklenmeyen 0, okunamayan 0; **242 Neuron** (6 çağrı, tam tur değil).
  - Bulunanlar: tdd1-1 4/4 (Stattdessen'den sonra fiil, sie … müssen, während + Genitiv, deshalb'tan sonra fiil), tdd1-2 3/3 (an guten Ergebnissen, wenn-cümlesinden sonra wird er, von der Wirtschaft), tdd2-1 4/4 (über der Empfehlung, enthält, weil-cümlesinden sonra entscheiden sie, erwachsen), tdd2-2 3/3 (informiert haben, in einem anderen Studiengang, deshalb brechen sie). Açıklamalar Türkçe ve hâl adları doğru; tek küçük kusur: "über der Empfehlung" açıklamasında gereksiz "liegen mit + Dativ" ifadesi (sonuç doğru).
  - Doğru yapılar korundu: hatasız tdd1-3 ve tdd2-3'te hiçbir madde yok (Passiv, Konjunktiv II, indem, sofern, „Wichtig sei auch“, 19,5 / 25,8); tdd1-2'de aktarmadaki hätten/könnten ve mastar grubuyla başlayan cümle işaretlenmedi; bilerek kısa tdd2-2'de uzunluk işaretlenmedi.
  - **Sonuç: eşiğin içinde. TestDaF dijital "Açık" kalıyor** (genel "Anında göster"). Talimat ve LEVEL_NOTES bu denemeden sonra değiştirilmedi.
- **Ayrıca düzeltildi:** telc B2 ilan başlığı açık temada görünmüyordu (`.wt-task p` alan rengi kâğıt rengi kartın üstünde: yazı ve arka plan aynı renk, tarayıcıda ölçüldü); `.wt-post p.wt-ad-title` ve `.wt-post-site` kendi rengini alıyor.
- **Testler:** `tests/schreiben.mjs` (yeni 6l bölümü: liste, A1 görev kalıbı ve ek koşul, 30 dk, 199/200/280/281 sayaç, Enter yeni satır, kısa metinle gönderim, örnek cevap ve sonraki set; A2 soru ve kopyalama cümleleri, okuma metni, çizgi grafik iki seri/kesikli/işaretler/aria-label/uç değerler/fiktive Daten, kapalı tablo ve 7 satır, kontrol listesi, 99/100/150/151 sayaç, çubuk tek/iki seri ve iki token rengi, tablo görevi, başlık rengi, DE/EN; 390/1440 açık/koyu taşma) ALL PASSED; `test:sinav` (C1 Schreiben 25 görev, TestDaF adı), `test:schreiben`, `test:schreiben-ai` (TestDaF Dijital ayar listesinde), `test:odev`, `test:csp`, `test:odev-asistani` ALL PASSED; `test:worker` 53/53 (yeni TestDaF notu testi), `npm test` 289/289; check-exams (387 set, 107 yazma görevi), check-versions, build-pages --check, build-search-index --check, check-html-escape, check-grammar PASS. Önbellek: app 59, examsData 29, writing-task.js 12, writing-task.css 10.

## 2026-12-01 · Otomatik yayın: paneldeki Worker ayarları ve action güncellemesi (dal `claude/nice-einstein-pyps9c`, PR açık, birleştirilmedi)

- İlk elle `kontrol` çalıştırması: test ve rules yeşil; worker beklendiği gibi durdu (tahminî değerler). Paneldeki değerler `worker/wrangler.jsonc`'a kondu: `compatibility_date` 2026-11-08, `preview_urls` false, observability (logs açık, invocation logs, persist; traces kapalı, `redact_query_string` false). Bu değerlerle yayın öncesi karşılaştırma sorunsuz.
- Node 20 ve setup-java v4 uyarıları: bütün workflow'larda `actions/setup-node` v4.4.0 → v7.1.0, `actions/setup-java` v4.9.1 → v6.2.0 (ikisi de node24, SHA ile sabit). Kırıcı değişiklikler (registry-url/always-auth, otomatik önbellek) bizim kullanımı etkilemiyor; yayın işlerinde `package-manager-cache: false`.
- Testler: `npm run test:deploy` 13/13, `wrangler deploy --dry-run`, actionlint temiz.
- **Sıradaki:** birleşince Actions → "Otomatik yayın" → `ikisi` + `kontrol` (ikisi de yeşil olmalı), sonra `yayinla` (telc C1 Worker güncellemesi de gider), sonra `OTOMATIK_YAYIN = acik`.

## 2026-11-30 · A1 Satzbau: ders + 20 paket (200 soru), konu hazır (dal `claude/wonderful-goodall-docq13`, birleştirildi (#152))

- **Kapsam (isteğin, sadece A1, Nebensatz yok):** fiil 2. sırada; zaman/yerle başlayan cümlede özne fiilden sonra ("Heute ich gehe", "Ich morgen nach Berlin fahre" hatalarına özel kutu); Ja/Nein- ve W-soruları; Satzklammer (modal fiil + mastar, ayrılabilen fiilin ön eki, Perfekt'te Partizip); und/aber/oder/denn (0. sıra); Imperativ; önce zaman sonra yer, nicht'in temel yeri (Negation dersine bağlantı).
- **Ders (`data/a1-grammar.json` → satzbau, 10 bölüm):** 1 Türkçe–Almanca karşılaştırma (tablo) · 2 sıra = öge · 3 Heute gehe ich … + "Dikkat: Türk öğrencilerin en sık hatası" kutusu · 4 sorular (tablo) · 5 Satzklammer (tablo + şema) · 6 çerçeve her cümle türünde · 7 und/aber/oder/denn (virgül, denn ≠ weil) · 8 Imperativ · 9 zaman → yer, nicht · 10 sık hatalar + "A2'de: weil ve dass ile fiil sona gider" kutusu. İlgili konular: negation, w-fragen, trennbare-verben. SEO metni, statik sayfa, sitemap, A1 kurs sayfaları (TR/DE/EN, "Cümle kurma" kartı).
- **Pilot paketler (`data/a1/satzbau.json`):** 1 Fiil 2. sırada · 2 Heute gehe ich …: zaman ya da yerle başla · 3 Sorular · 4 Cümle çerçevesi · 5 und, aber, oder, denn (27 seçmeli, 23 yazılı: sıralama, hata düzeltme, verilen kelimelerle Türkçe → Almanca; her sorunun kendi TR/DE/EN açıklaması). Birden fazla doğru sıra olan sorularda hepsi kabul ediliyor (ör. "Die Kinder spielen im Garten" / "Im Garten spielen die Kinder"), diğerlerinde cümlenin nasıl başlayacağı soruda veriliyor; aber/denn cevapları virgüllü ve virgülsüz kabul. Pilot sırasında katalogda `"status": "soon"` idi.
- **Pilot onaylandı (düzeltmelerin):** 5.9'a virgüllü "Bleiben wir zu Hause, oder gehen wir ins Kino", 2.6'ya "Ich sehe einen Film am Abend" eklendi; virgül kuralı açıklamalarda kalıyor, virgülsüz cevap da doğru.
- **Paket 6–20 (plan onaylandı):** 6 Imperativ · 7 Satzklammer: Modalverben · 8 Satzklammer: trennbare Verben · 9 Satzklammer: Perfekt · 10 Zeit vor Ort · 11 nicht · 12 Tipik hata: Heute ich gehe … · 13 Satzanfang + Satzklammer · 14 Fragen mit Satzklammer · 15 Türkçe → Almanca 1 · 16 Türkçe → Almanca 2 (çerçeve) · 17 Wörter ordnen · 18 Fehler korrigieren · 19 Alltag: Pauls Tag · 20 Master Challenge (150 soru: 65 seçmeli, 85 yazılı). Türkçe → Almanca soruları serbest çeviri değil: seçmeli ya da verilen kelimelerle. Birden fazla doğru sıra varsa hepsi kabul (ör. bitte başta ya da fiilden sonra, Mach/Mache, nesne–zaman sırası). Aynı doğru cevap iki pakette tekrar etmiyor.
- **Hazır:** katalogda `"status": "ready"`, açıklamalar "20 Übung, 200 soru", arama dizini yenilendi (956 paket). Önbellek: catalog 11 (grammar.js, level-exam.js), gramer verisi 9, arama dizini 2; grammar.js 25, quiz.js 34, level-exam.js 6, a1-lessons.js 22.
- **Kelime listesi:** Yeni kelime yok; 200 sorudaki bütün isimler sözlükte onaylı.
- **Test:** `LEVEL=A1 ONLY=satzbau node tests/gramer-b2.mjs` (ders, statik sayfa, alıştırmaya geçiş, eski bağlantılar) ve `LEVEL=A1 node tests/alistirma-b2-yeni.mjs satzbau` (200 soru, her pakette yanlış seçmeli ve Enter ile yanlış yazılı, 39 yanlış cevap; 390/1440 açık/koyu taşma yok) ALL PASSED. Ayrıca 85 yazılı sorunun kabul edilen bütün cevapları tarayıcıda (büyük harf + noktayla) doğru, 10 tipik yanlış sıra ("Heute ich koche …", "Ich will kaufen …", "Du mach bitte …", "Ich nicht kann …" vb.) yanlış sayılıyor: 174 deneme, hepsi geçti. check-grammar, sozluk --check, build-pages --check, build-search-index --check, check-versions, check-html-escape, check-level-exams, `tests/html.test.mjs`, `tests/search.mjs` (pilotta `tests/vocab.mjs` da) geçti.

## 2026-11-26 · Otomatik yayın: Worker ve Firestore kuralları (dal `claude/nice-einstein-pyps9c`, PR açık, birleştirilmedi)

- **Ne:** `.github/workflows/deploy.yml`. main'e birleşince, testler yeşilse `worker/` değiştiyse Worker (wrangler 4.158.0, `worker/wrangler.jsonc`), `firestore.rules` değiştiyse kurallar (Firebase Rules API, `scripts/deploy-rules.mjs`) yayınlanır. Değişmeyen kısım yayınlanmaz. Elle tetikleme: `hedef` (ikisi/worker/kurallar), `mod` (kontrol/yayinla).
- **Korumalar:** `keep_vars: true`, dosyada vars/secret yok (wrangler secret'ları her zaman korur; kaynak kodunda doğrulandı), `ai.binding "AI"`, observability açıkça yazılı. `scripts/worker-deploy-guard.mjs`: yayın öncesi ayar fotoğrafı (uyumluluk tarihi, bayraklar, log ayarı, workers.dev/önizleme, bağlantılar; uyuşmazsa yayın yok, paneldeki değerler yapıştırılacak hâliyle Summary'de), yayın sonrası "hiçbir ad kaybolmadı", canlı kontrol (OPTIONS 204 + belirteçsiz POST 401; mevcut canlı Worker'da PASS). Kurallar: ruleset derlenir, sürüm çevrilir, canlı metin doğrulanır.
- **Güvenlik:** sadece bu depo + main; PR'larda çalışmaz; secret'lar GitHub ortamı `production`'da (sadece main). Cloudflare token'ı yalnızca Workers Scripts: Edit. Google: Workload Identity Federation (anahtar dosyası yok), koşul repository_id + owner_id + main + production, servis hesabı yalnızca Firebase Rules Admin, belirteç 5 dk. Push ile yayın `OTOMATIK_YAYIN = acik` olana kadar kapalı.
- **Testler:** yeni `tests/deploy.test.mjs` (`npm run test:deploy`, sahte Cloudflare/Firebase yanıtları), mevcut CI'a `test:deploy` ve `wrangler deploy --dry-run` eklendi.
- **Senin yapacakların:** `docs/otomatik-yayin.md` Adım 1–6. `worker/wrangler.jsonc`'taki uyumluluk tarihi ve log örnekleme oranı tahminî; ilk elle `kontrol` çalıştırması paneldeki değerleri yazıp yayın yapmadan durur, değerleri ben koyarım. İlk gerçek yayın (elle, `yayinla`) canlıya henüz yapıştırılmamış telc C1 Worker güncellemesini de getirir.

## 2026-11-24 · telc C1 Hochschule Schreiben: Seminararbeit, en az 350 kelime (dal `claude/friendly-dijkstra-1t57w2`, birleştirildi (#138))

Eksik Schreiben sınavları sırası: telc A2 ✓ → telc B2 ✓ → Goethe C1 ✓ → **telc C1** → TestDaF (dijital, kâğıt).

- **Kaynak ve düzeltme:** İlk plan genel telc Deutsch C1 Übungstest 1'e (2. baskı 2021, 5029-B00-010101) göreydi; sitedeki telc C1 sınavı ise **telc Deutsch C1 Hochschule** (Lesen ve Sprachbausteine setleri de akademik). Öğretmene soruldu, Hochschule biçimi seçildi. Kaynak: resmî telc Deutsch C1 Hochschule Übungstest 1 (3. baskı 2021, 5032-B00-010301, shop.telc.net'te ücretsiz). Schriftlicher Ausdruck tek görev, 70 dk, 48 puan (%22,5); iki temadan biri; Seminararbeit „aus unterschiedlichen Perspektiven“, iki Zitat yön verir (başka yönler de olur); „Argumentieren Sie überzeugend, führen Sie Beispiele an und gliedern Sie Ihren Text in Einleitung, Hauptteil und Schluss.“; **mindestens 350 Wörter**. Ölçütler Aufgabengerechtheit, Korrektheit, Repertoire, Kommunikative Gestaltung, A 12 / B 8 / C 4 / D 0; „Thema verfehlt“ dört ölçütte D. Geçme: toplam 128/214, yazılı 99/166 ve sözlü 29/48; Schreiben'e ayrı baraj yok. Resmî konular (Literatur, Gruppenarbeit; genel C1'de Geld spenden, Überwachungssoftware) kullanılmadı.
- **5 set (onayın; her sette tek tema, sınavda iki temadan biri notu):** Wahlrecht ab 16 (lehte), Schuluniformen (aleyhte), Privates Silvesterfeuerwerk (koşullu orta yol), Zoos und Artenschutz (lehte), Bedingungsloses Grundeinkommen (aleyhte). Örnek cevaplar 368–391 kelime, 5–6 paragraf; Wahlrecht ab 16 ve Grundeinkommen'de karşı taraf ayrı paragrafta adil aktarılıyor, haklı yanı kabul ediliyor (isteğin). Konular sitedeki bütün Lesen/Schreiben setleriyle karşılaştırıldı, tekrar yok.
- **Görev sayfası:** Seminararbeit durumu, resmî görev cümlesi, iki alıntı kutusu (`quotes`, italik), resmî yönerge; 70 dk, "En az 350 kelime (resmî alt sınır)"; not: "Gerçek sınavda iki temadan (Thema 1 ya da Thema 2) birini seçersin … Alıntılar sadece fikir verir" (TR/DE/EN, `examChoice: "thema"`). Sayaç 350–450 iyi, 350'nin altı resmî alt sınır uyarısı (0 puan denmiyor: resmî kural yok). Kontrol listesi dört telc ölçütüne göre + "Karşı görüşü de ciddiye al ve çürüt: …" (isteğin) + „Thema verfehlt“ ve 350 kelime maddesi; Redemittel'de "Gegenargumente ernst nehmen und entkräften" ve Kohärenz grupları.
- **Kontrol (`scripts/check-exams.mjs`):** yeni `textType` `essay` (neutral), `examChoice: "thema"`, `quotes`; telc C1 kuralları (70 dk, resmî durum/görev/yönerge cümleleri, iki alıntı, madde yok, 350–450 + atLeast, örnek cevap 360–440 ve en az 4 paragraf, zorunlu kontrol listesi maddeleri, Kohärenz grubu) ve setler arası sonuç dağılımı (`model.stance`: en az 2 dafür, 2 dagegen, 1 bedingt). Bozma denemesiyle iki kuralın yakaladığı görüldü. `docs/sinav-setleri.md` güncellendi.
- **Ödev:** C1 → "Schreiben (sınav hazırlığı)" altında 15 görev (Goethe C1 10 + telc C1 5).
- **Yapay zekâ (Worker değişti, genel PROMPT değişmedi):** `TEXT_TYPES.essay` = "Seminer yazısı (akademik görüş yazısı)"; `LEVEL_NOTES['telc C1 ·']`: hitap/imza gerekmez, akademik dil doğru, doğru ileri yapılara dokunma (Konjunktiv I ve onun yerine II, Nominalstil, Partizipialattribut, Funktionsverbgefüge, nesneyle başlayan cümle), uzunluk/içerik/savunulan görüş değerlendirilmez. Goethe C1 notu aynı. Deneme metinleri `tests/ai-deneme/telc-c1.json`: 5 metin, 13 kasıtlı hata; telcc1-4 bilerek çok kısa, telcc1-5 hatasız; yanlış alarm tuzakları (seien, befänden yerine II, "Den Wettbewerb … verhindert eine Uniform nicht", "so die Gegner, treffe …"). Worker'ın kesin kuralları 5 metinde ve 5 örnek cevapta yerelde hiçbir madde eklemedi. **Eşik (kararın):** 13 hatanın en az 10'u bulunur ve 5 metinde en fazla 1 yanlış alarm çıkarsa telc C1 "Açık" kalır; altında kalırsa "Taslak".
  - **Deneme (26 Kasım, öğretmenin onayıyla gündüz, sadece `--ids telcc1-1…5`; ortamdaki token öğretmene doğrulatıldı: ID `315d2de1…8d58`, hesaba bağlı aktif token, bitiş 01.12.2026; vekil token'ı kendisi ekliyor, değer görülmedi; `NODE_USE_ENV_PROXY=1`):** **13/13**, beklenmeyen 1, okunamayan 0; **206 Neuron** (5 çağrı, tam tur değil).
  - Bulunanlar: telcc1-1 4/4 (desto'dan sonra fiil, eine Rolle spielen, weil'de fiil sonda, des Interesses), telcc1-2 3/3 (aller Schüler, vom Einkommen, diesem Argument), telcc1-3 4/4 (berichten, dass, auf das Feuerwerk, wenn'den sonra wäre es), telcc1-4 2/2 (die Tiere, die; wären). Açıklamalar Türkçe ve hâl adları doğru.
  - Doğru yapılar korundu: hatasız telcc1-5'te hiçbir madde yok (Konjunktiv I nehme/schaffe/könne, Konjunktiv II erhielten/bräuchten, "Diesen Argumenten sollte man …", "Die seit Jahren steigenden Mieten", "Rechnung tragen", "in Anspruch nehmen"); telcc1-1'de "Jugendliche seien …" ve "Einen Teil dieser Bedenken teile ich", telcc1-2'de nesneyle başlayan "Den Wettbewerb … verhindert eine Uniform nicht", Partizipialattribut ve "hänge … ab", telcc1-3'te "so die Gegner, treffe …" işaretlenmedi. Bilerek kısa telcc1-4'te uzunluk işaretlenmedi.
  - Yanlış alarm (1): telcc1-4'te doğru "würden oft krank" (werden'in tam fiil olarak Konjunktiv II'si, "hastalanırlarmış") için "würden oft krank werden" önerisi; iki biçim de doğru, öneri anlamı bozmuyor.
  - **Sonuç: eşiğin içinde (13/13, 1 yanlış alarm). Öneri: telc C1 için Açık** (genel "Anında göster"); yanlış alarm öğrencide "yanlış görünüyor" ile işaretlenebilir. Talimat ve LEVEL_NOTES bu denemeden sonra değiştirilmedi.
- **Testler:** `check-exams` PASS (377 set, 97 yazma görevi), `tests/schreiben.mjs` (telc C1 bölümü: liste ve Teil adı, Seminararbeit durumu, iki alıntı, iki tema notu, 70 dk, dört ölçüt + karşı görüş + Thema verfehlt maddeleri, 349/350/450/451 sayaç, Enter yeni satır, 120 kelimeyle gönderim, örnek cevap ve sonraki set, sonuç dağılımı, DE/EN, 390/1440 açık/koyu taşma) ALL PASSED; `test:sinav` (C1 Schreiben 15 görev), `test:schreiben`, `test:schreiben-ai` (telc C1 sınav ayarı listesinde kendiliğinden), `test:odev`, `test:csp` ALL PASSED; `test:worker` 52/52, `npm test` 273/273; check-versions, build-pages --check, build-search-index --check, check-html-escape, check-grammar PASS. Önbellek: app 58, examsData 28, writing-task.js 11, writing-task.css 9.

## 2026-11-23 · Goethe C1 Schreiben + sınava özel yapay zekâ ayarı (dal `claude/ecstatic-dijkstra-5rwp81`, birleştirildi (#137))

Eksik Schreiben sınavları sırası: telc A2 ✓ → telc B2 ✓ → **Goethe C1** → telc C1 → TestDaF (dijital, kâğıt).

- **Kaynak:** resmî Goethe-Zertifikat C1 modüler Modellsatz (2. baskı Şubat 2024, durum Nisan 2026; goethe.de sayfaları bu ortamda 403 verdi, PDF doğrudan indirildi). Schreiben 75 dk, iki Teil, istenen Teil ile başlanır. Teil 1: internet forumuna Diskussionsbeitrag, ~230 kelime, önerilen 50 dk, 4 dil işlevi (erklären, Beispiel, Gegengründe, Alternative), cevaplanacak yazı yok. Teil 2: (yarı) resmî mesaj, ~120 kelime, 25 dk, 4 dil işlevi (Modellsatz: amire şikâyet). Ölçütler Aufgabenerfüllung (Register dahil), Kohärenz, Wortschatz, Strukturen; Teil 1 14/14/16/16, Teil 2 4 × 10 = 100; modülde geçme 60. İstenen kelimenin yarısının altı ya da konu dışı → o Teil 0 puan. Modellsatz konuları (Studienwahl; ortak ofis şikâyeti) kullanılmadı.
- **10 set (onayın; ilk listedeki Teil 1 konularının hepsi ve Teil 2'de iki konu sitedeki Lesen setlerinde vardı, değiştirildi):**
  - Teil 1: Tempolimit auf Autobahnen?, Werbeverbot für Kinderprodukte?, Lebensmittel retten – Pflicht für Supermärkte?, Influencer als Traumberuf?, Bezahlbares Wohnen in Großstädten (örnek cevaplar 221–233 kelime).
  - Teil 2: Überstunden ungleich verteilt, Jobticket wird gestrichen, Neue Software ohne Schulung, Kantine wird geschlossen, Urlaubssperre im Sommer (117–128 kelime).
- **Görev sayfası:** Teil 1 50 dk, Teil 2 25 dk, "toplam 75 dakika, istediğin görevle başlayabilirsin". Sayaç: Teil 1 200–270 iyi, 115'in altı "sınavda 0 puan"; Teil 2 100–145, 60'ın altı aynı uyarı. Resmî yönerge cümlesi ve "Schreiben Sie circa 230/120 Wörter." Kontrol listesinde "Kohärenz: …" (zumal, insofern, wohingegen, nichtsdestotrotz …), Teil 2'de "Register: …", C1 dil maddeleri (Konjunktiv I, Nominalstil, Partizipialattribut, Funktionsverbgefüge); Redemittel'de Kohärenz grubu. TR/DE/EN Teil adları.
- **Kontrol (`scripts/check-exams.mjs`):** Goethe C1 kuralları (textType, 4 madde, kelime aralıkları ve `zeroBelow`, 50/25 dk + 75 + anyOrder, resmî yönerge, forum durumu cümlesi, Teil 2 hitap/selam, örnek cevap uzunluğu, Kohärenz/Register/0 puan maddeleri). `docs/sinav-setleri.md` güncellendi.
- **Ödev (düzeltmen):** katalogda olmayan seviyeler ödev formunda ayrı satırda; adı "C1 · sadece sınav setleri" yerine **"C1 · sadece sınav hazırlığı"**. C1 seçilince konu listesinde "Schreiben (sınav hazırlığı)" (10 görev) ve "Sınav setleri" (C1 Lesen) var; satır artık yazma görevlerinden de türetiliyor (`js/account/teacher-assign.js`, sürüm 9). Test: `npm run test:sinav` (C1 satır adı, iki konu, 10 Schreiben görevi, Schreiben + Lesen ödevi kaydı, öğrencinin Ödevlerim'inde iki bağlantı, 390 px taşma) ALL PASSED.
- **Sınava özel yapay zekâ ayarı (isteğin, genel):** öğretmen ana sayfasında "Schreiben yapay zekâ kontrolü" kutusunda "Sınava göre ayar": Schreiben görevi olan her sınav `examsData.js`'ten kendiliğinden listelenir (telc C1, TestDaF eklenince onlar da çıkar); her biri **Açık (genel ayara göre)** / **Taslak: ben onaylarım** / **Kapalı**. Varsayılan Açık. Kayıt `settings/ai.exams` (`{ 'goethe-c1': 'draft' | 'off' }`; Açık = anahtar yok); genel mod değişince silinmez (`merge`).
  - Worker: Kapalı → model çağrılmaz, metne `aiSkip: 'exam-off'` (öğretmen sayacına düşer), cevap `exam-off`; Taslak → "Anında göster" modunda bile sonuç sadece `aiDrafts`. Ayar sadece daha sıkı olabilir: genel Kapalı her sınavda kapalı.
  - `firestore.rules`: `aiFeedback` sadece sınav ayarı Açık iken; Kapalı sınavda taslak da yazılamaz; `aiSkip` listesine `exam-off`.
  - Öğrenci: "Metnin kaydedildi. Bu sınavda yapay zekâ kontrolü kapalı; öğretmenin okuyup geri bildirim yazacak …" (TR/DE/EN). Öğretmenin öğrenci sayfasında neden: "bu sınavda yapay zekâ kapalı".
- **Yapay zekâ notu:** `LEVEL_NOTES`'a sadece "Goethe C1 ·" için C1 notu (genel PROMPT değişmedi): doğru ileri yapılara dokunma (Nominalstil, Konjunktiv I, Partizipialattribut, Funktionsverbgefüge, nesneyle başlayan cümle), sadece gerçek hatalar; Teil 2'de Sie; uzunluk ve madde seçimi değerlendirilmez.
- **Deneme metinleri:** `tests/ai-deneme/goethe-c1-teil1.json` ve `goethe-c1-teil2.json`: 10 metin, 26 kasıtlı hata; isteğin üzerine bilerek doğru ileri yapılar (yanlış alarm sınavı). c1t1-3 ve c1t2-5 hatasız, c1t1-4 bilerek 79 kelime. Worker'ın kesin kuralları 10 metinde ve 10 örnek cevapta yerelde hiçbir madde eklemedi.
- **Eşik (kararın):** kasıtlı hataların %75'inden azı (26'da 20'den az) bulunursa ya da 10 metinde 2'den fazla yanlış alarm çıkarsa C1 için "Taslak" ya da "Kapalı" önerilecek.
- **Deneme (24 Kasım, öğretmenin onayıyla gündüz, sadece `--ids` ile 10 C1 metni; öğretmenin yeni geçici Workers AI token'ı güvenli formla, doğrulama: hesaba bağlı aktif token, bitiş 01.12.2026; Node'un fetch'i için `NODE_USE_ENV_PROXY=1`):** betiğin sayımı **24/26**, beklenmeyen 2, okunamayan 0; **412 Neuron** (10 çağrı, tam tur değil).
  - Elle okuma: betiğin "kaçan" ve "beklenmeyen" saydığı c1t1-5 virgülü aslında bulundu (`Handeln der Politik, wird sich … → … Politik wird sich …`); model daha kısa bir parça işaretlediği için beklentideki uzun `wrong` ile örtüşmedi. `wrong` "der Politik, wird" olarak kısaltıldı (beklenen düzeltme aynı); kayıtlı cevapla yerelde yeniden sayıldı, bulundu sayılıyor. **Gerçek sonuç: 25/26 (%96), 1 yanlış alarm.**
  - Kaçan: c1t1-1 "eine Entscheidung machen" (Funktionsverbgefüge, doğrusu treffen).
  - Yanlış alarm: c1t2-2 doğru nesneyle başlayan cümle "Besonders die Kollegen …, die weniger verdienen, wird das hart treffen" → model "werden" önerdi (özneyi "die Kollegen" sandı; özne "das"). Bu, istenen ileri yapı tuzağı.
  - Doğru ileri yapılar korunuyor: hatasız c1t1-3 ve c1t2-5'te hiçbir madde yok (Konjunktiv I "habe sich bewährt und sei", Partizipialattribut "die meist ehrenamtlich arbeitenden Tafeln", "Meinen bereits im Januar beantragten und genehmigten Urlaub", Funktionsverbgefüge "Einfluss nehmen", "vor ein Problem stellen", "einen Beitrag leisten"); c1t1-1/2/5'teki doğru Konjunktiv I, Nominalstil ve Partizipialattribut işaretlenmedi. Bilerek kısa c1t1-4'te (79 kelime) uzunluk işaretlenmedi, iki hata bulundu.
  - **Eşik:** %75 (26'da 20) ve en fazla 2 yanlış alarm → 25/26 ve 1 yanlış alarm, eşiğin içinde. **Öneri: C1 için Açık** (genel "Anında göster"). Yanlış alarm öğrencide "yanlış görünüyor" ile işaretlenebilir; işaretlenenler öğretmen sayacına düşer.
  - Talimat ve LEVEL_NOTES bu denemeden sonra değiştirilmedi.
- **Testler:** `check-exams` PASS (372 set, 92 yazma görevi), `tests/schreiben.mjs` (C1 bölümü: liste, görev, 114/115/200/270/271 ve 59/60/100/145/146 sayaç, 90 kelimeyle gönderim, Enter yeni satır, örnek cevap, sonraki set, DE/EN, 390/1440 açık/koyu taşma) ALL PASSED; `npm test` 272/272 (main ile birleştirdikten sonra; yeni kural testi dahil), `test:worker` 51/51, `test:schreiben-ai` (sınav ayarı: liste, Kapalı → exam-off, Taslak → taslak, Açık anahtarı siler, genel mod ayarı silmez, 390/1440 açık/koyu taşma) ALL PASSED, `test:schreiben`, `test:odev`, `test:csp` ALL PASSED; check-versions, build-pages --check, build-search-index --check, check-html-escape, check-grammar PASS. Önbellek: app 57, examsData 27, session.js 6, teacher.js 9, teacher-assign.js 9, account.css 10.
- **Birleştikten sonra:** `worker/schreiben-kontrol.js` Cloudflare'e yeniden yapıştırılmalı (Edit code → yapıştır → Deploy) ve `firestore.rules` Firebase Console'da yayınlanmalı. Sıra fark etmez: ayar Açık kaldıkça her şey eskisi gibi çalışır. Sınava göre Taslak ya da Kapalı seçmeden önce ikisinin de güncellenmiş olması gerekir.

## 2026-11-23 · Yardımcı kaynaklar: PDF ve çok öğrenciye (dal `claude/elegant-newton-qz9tkr`, PR açık, birleştirilmedi)

- **Ad:** "Kaynaklar" → "Yardımcı kaynaklar" (öğretmenin öğrenci sayfası, öğrenci paneli); DE "Hilfreiche Materialien", EN "Helpful resources"; boş liste metni üç dilde, "du".
- **Form (`ogretmen-ogrenci.html#kaynaklar`):** Tür "Bağlantı" (https) ya da "PDF yükle". PDF ödevlerdeki akışla (`js/account/drive.js`, yalnızca `drive.file`, "bağlantıya sahip olan görüntüleyebilir", en çok 20 MB) ayrı "Bozkurt Academy Kaynaklar" klasörüne bir kez yüklenir. Öğrenci seçimi (açık olan öğrenci işaretli, "Hepsini seç"); her öğrenciye ayrı kopya, tek toplu yazmayla, ortak `groupId`. Öğretmen listesinde "X öğrenciye verildi". Düzenleme yok; silme yalnızca o öğrencinin kopyasını siler, PDF Drive'da kalır.
- **Veri (`js/account/resources.js`):** yeni alanlar `kind` ('link'/'pdf'), `fileId`, `fileName`, `groupId`. Eski kayıtlar (kind yok) bağlantı olarak görünür, yeniden yazılmaz. Listede PDF simgesi, yeni sekme (noopener noreferrer).
- **Drive:** `uploadPdf(file, { folderName })`; varsayılan klasör yine "Bozkurt Academy Ödevler". Klasör kimliği klasör başına ayrı saklanır (`baGdriveFolder`, `baGdriveFolder:<ad>`).
- **Kurallar değişmedi** (öğretmenin genel yetkisi yeni alanları kapsıyor) → yayınlama gerekmiyor. Yeni kural testi: PDF kaynağı iki öğrenciye kopya; öğrenci yalnızca kendi kopyasını okur, yazamaz.
- **Gizlilik:** `privacy.html` (TR/DE/EN) ve `docs/privacy-policy.md` Drive bölümüne "Bozkurt Academy Kaynaklar" eklendi.
- **Testler:** yeni `npm run test:kaynak` (40 kontrol, Drive taklidi, 390/1440 açık/koyu); `npm test` 269, `test:odev`, `test:csp`, `test:ders-defteri`, hesap çevirisi, sayfa/sürüm kontrolleri geçti.

## 2026-11-23 · Ders defteri: yapışkan araç çubuğu ve tablo ızgarası (dal `claude/elegant-newton-qz9tkr`, PR açık, birleştirilmedi)

- **Yapışkan çubuk:** Araç çubuğu ve kayıt durumu tek bir çubukta (`#noteSticky`); sitenin üst menüsünün hemen altına yapışıyor (yükseklik JS ile ölçülüyor, `--note-top`). Önceki sürümde çubuk `top:0`'a yapışıp üst menünün (72 px) arkasında kalıyordu; kayıt durumu da başlıkta olduğu için aşağı inince görünmüyordu. İmleç çubuğun altında kalmasın diye sayfanın `scroll-padding`'i çubuk yüksekliği kadar (Quill bunu dikkate alıyor). Tam ekranda kartın en üstüne yapışıyor. Telefonda çubuk tek satır, yana kayıyor.
- **Kaydırma:** Sitenin genel `scroll-behavior:smooth` kuralı imleci takip eden kaydırmayı her tuşta yeniden başlatıp geride bırakıyordu; ders defteri sayfalarında kaydırma anlık.
- **"Kaydediliyor…":** Takılı kalmıyordu, ama yazmaya başlandığı andan yazma bittikten ~1,6 sn sonrasına kadar görünüyordu (gerçek kayıt ~50–80 ms). Artık yazarken "Kaydedilmeyi bekliyor", yalnızca sunucuya yazılırken "Kaydediliyor…" (testte ~50 ms), sonra "Kaydedildi ✓".
- **Tablo:** "Tablo" düğmesi 10 × 8 kare ızgara açıyor; fareyle boyanıyor, altında "sütun × satır"; tıklayınca ekleniyor. Klavye: Enter ile açılır (odak ızgarada), oklar, Enter ekler, Esc kapatır. Satır/sütun ekle-sil "Tabloyu düzenle" menüsünde, yalnızca imleç tablodayken açılır. Tablo artık hep kendi satırına ekleniyor (dolu satırın ortasındayken satırı bölmüyor, hemen üstündeki tabloyla birleşmiyor).
- **Testler:** `npm run test:ders-defteri` 153 kontrol (uzun notta çubuk ve durum görünür, imleç satırı görünür, tam ekran, koyu tema, 390 px; ızgaradan klavyeyle 2 × 2 ve fareyle 3 × 4 tablo); `tests/csp.mjs` ızgaradan tablo ekliyor.

## 2026-11-23 · Ders defteri (dal `claude/elegant-newton-qz9tkr`, birleştirildi (#134))

- **Ne:** Google Docs yerine dersi siteden işlemek. Öğretmen: öğrenci sayfasında "Derse başla" (bugün takvimde ders varsa o derse bağlanır; varsa "Bugünün notunu aç" + "Yeni sayfa"), takvimdeki ders penceresinde "Ders defteri". Sayfa `ogretmen-ders.html`; başlık varsayılan "23.11.2026 – Ders", tıklayınca düzenlenir. Öğrenci: `ders-notlarim.html` (TR/DE/EN, "du"), panelde "Ders notlarım" (son 3); açık not canlı ve salt okunur, "Canlı" rozeti (son 3 dk).
- **Veri:** `users/{uid}/lessonNotes/{id}` (title, day, lessonId, content = Quill Delta JSON, bytes, rev, createdAt, updatedAt). Kurallar: yalnızca öğretmen yazar/siler; onaylı öğrenci kendi notlarını okur. Öğrenci silinince notlar da silinir (`SUBCOLLECTIONS`).
- **Editör:** Quill 2.0.3 (BSD-3) depoda (`js/vendor/quill/`), CDN yok. Kalın, italik, altı çizili, üstü çizili, 6 yazı rengi, 4 vurgu (sınıf olarak, koyu temada ayrı tonlar), başlık/alt başlık, madde/numaralı liste (Tab girinti), tablo (satır/sütun ekle-sil), http/https bağlantı (yeni sekme, noopener noreferrer), geri al/yinele, Google Docs kısayolları. A−/A+ (yalnız görünüm, `baNotBoyut`), tam ekran, yazdır/PDF.
- **Kayıt:** 1,5 sn sessizlikten sonra; durmadan yazarken en geç 10 sn; iki kayıt arası en az 2 sn; sayfadan çıkarken ve başlık değişince hemen. Kaydedilene kadar yedek öğretmenin tarayıcısında (`baDersDefteri:…`); bağlantı yokken kapanan sekmenin değişiklikleri tekrar açınca "Geri yükle" ile kaydedilir. İkinci sekme salt okunur ("Burada düzenle"); başka cihazda değişmişse üzerine yazmadan sorar.
- **Kota hesabı (Spark, günde 20.000 yazma / 50.000 okuma):** testte 25 sn kesintisiz yazma = 3 yazma (≈ 400/saat). Normal ders (duraklamalı) ≈ 150–250 yazma/saat; üst sınır 1.800/saat (2 sn kuralı). Öğrencinin canlı görünümü yazma başına ≈ 1 okuma. Günde 5 ders en kötü durumda 9.000 yazma.
- **Boyut:** 700 KB'ta "Not büyüyor", 900 KB'ta "Yeni sayfa aç", 1.000.000 baytın üstünde sunucuya yazılmaz (yerel yedekte kalır).
- **Güvenlik:** İçerik hem yapıştırırken hem öğrencide gösterirken izin listesinden geçer (`js/account/note-format.js`); HTML, resim, stil, javascript:/data: bağlantıları atılır. Yapıştırılan `onerror=` CSP'ye de takılıyor.
- **Google Docs'tan yapıştırma (sınandı):** basit tablolar, kalın, listeler, başlıklar, https bağlantıları doğru geliyor; renkler en yakın palet rengine çevriliyor. Sınırlar: hücrede birden çok paragraf → aynı hücrede " / " ile birleşiyor; birleşik hücre (colspan) birleşik kalmıyor (metin ilk hücrede, yanına boş hücre); resimler alınmıyor.
- **Gizlilik:** `privacy.html` (TR/DE/EN), `docs/privacy-policy.md`, `docs/veli-onay-formu.md` güncellendi.
- **Testler:** `npm run test:ders-defteri` (17 birim + 133 tarayıcı kontrolü, 390/1440 açık/koyu), `npm test` (6 yeni kural testi), `npm run test:csp`, `npm run test:odev`, `tests/takvim-baglanti.mjs` geçti.
## 2026-11-23 · telc B2 Schreiben: ilana göre bilgi isteme ya da şikâyet e-postası (dal `claude/nifty-gates-d34ddv`)

- **Kaynak:** resmî telc Deutsch B2 Übungstest 1 (gözden geçirilmiş baskı 2019, 5023-B00-010201) ve telc "Tipps zur Prüfungsvorbereitung" B2 (puanlama tablosu). Schriftlicher Ausdruck tek Teil, 30 dk, 45 puan (%15). İki görevden biri: Aufgabe A Bitte um Informationen, Aufgabe B Beschwerde; ilana göre yarı resmî e-posta; 4 Leitpunkt: 3'ü ya da 2'si + kendi konu; Betreff/Anrede/Einleitung/Schluss; en az 150 kelime. Ölçütler I–III, A 5 / B 3 / C 1 / D 0, ×3.
- **5 set (öğretmenin onayı: 3 bilgi isteme + 2 şikâyet):** Coworking am Hafen, Carsharing statt eigenes Auto, Ein Beet im Gemeinschaftsgarten (A); Ärger beim Open-Air-Festival, Reparaturservice ohne Reparatur (B). Örnek cevaplar 169–178 kelime; set-2 ve set-5 ikinci yolu (2 madde + kendi konu) kullanıyor.
- **Görev sayfası (yeni alanlar):** `ad` (ilan kartı), `context`, `ownAspect` (notta iki yol açıkça: "4 maddeden 3 tanesini yaz ya da 2 madde + duruma uygun kendi seçtiğin bir konu"), `words.atLeast` (sayaç: 150'nin altında "resmî alt sınır" uyarısı, 150–220 iyi, 221+ uzun; göndermeyi engellemez). Aufgabe A/B notu (`examChoice`). TR/DE/EN. Kontrol listesinde "Maddeleri ayrı ayrı sıralama; bağlaçlarla birbirine bağla …" (Kommunikative Gestaltung'da B için şart), iki yol ve Kohärenz maddeleri.
- **Kontrol (`scripts/check-exams.mjs`):** telc B2 kuralları (30 dk, `email-formal`, Betreff, ilan, 4 madde, `choosePoints` 3 + `ownAspect`, görevde iki yol, "mindestens 150 Wörter", 150–220, örnek cevapta 3 madde ya da 2 + `model.own`, zorunlu kontrol listesi maddeleri). `model.skipped` artık liste de olabilir.
- **Ödev:** B2 → Schreiben altında 15 görev (Goethe B2 10 + telc B2 5).
- **Yapay zekâ (Worker değişti):** `LEVEL_NOTES`'a sadece "telc B2 ·" görevleri için B2 notu eklendi (genel PROMPT değişmedi; Worker testi bunu denetliyor). Deneme metinleri `tests/ai-deneme/telc-b2.json`: 5 metin, 11 kasıtlı hata; telcb2-4 bilerek 76 kelime (uzunluk işaretlenmemeli), telcb2-5 hatasız. Worker'ın kesin kuralları yeni metinlerde ve 5 örnek cevapta yerelde yanlış alarm vermedi. **Deneme (23 Kasım, öğretmenin onayıyla gündüz, sadece 5 metin `--ids telcb2-1…5`, öğretmenin yeni geçici Workers AI token'ı; doğrulama: hesaba bağlı aktif token, bitiş 30.11.2026):** **9/11**, beklenmeyen 1, okunamayan 0; 194 Neuron (5 çağrı, tam tur değil).
  - telcb2-1 3/3 (sich interessieren für, wo/ob yan cümlede fiil sonda), telcb2-4 2/2: 76 kelimelik metinde uzunluk ya da madde hiç işaretlenmedi, sadece iki dil hatası (obwohl, Relativsatz); telcb2-5 0/0: hatasız metinde yanlış alarm yok.
  - Kaçanlar: "mit meinem Mann und unsere Kinder" (mit + Dativ çoğul, bağlaçtan sonraki ikinci isim) ve "ohne Erklärung absagt" (Passiv'de Partizip II abgesagt).
  - Beklenmeyen: telcb2-2'de doğru "bei StadtMobil Kundin zu werden" için sıra değişikliği önerisi (iki sıra da doğru; yanlış alarm).
  - Talimat ve LEVEL_NOTES bu denemeden sonra değiştirilmedi (değişiklik yeni deneme ve onay gerektirir); beklentiler değiştirilmedi.
- **Testler:** `tests/schreiben.mjs` (telc B2 bölümü: ilan, iki yol notu, A/B notu, 149/150/220/221 sayaç, 76 kelimeyle gönderim, Enter yeni satır, örnek cevap ve atlanan madde, set-5 ikinci yol, DE/EN, 390/1440 açık/koyu taşma) ALL PASSED; `test:schreiben` (ödev listesi 15), `test:schreiben-ai`, `test:odev`, `test:csp`, `test:worker` 49/49, `npm test` 245/245; check-exams, check-html-escape, check-versions, build-pages --check, build-search-index --check, check-grammar PASS. Önbellek: app 56, examsData 26, writing-task.js 10, writing-task.css 8.
- **Birleştikten sonra:** Worker değiştiği için `worker/schreiben-kontrol.js` Cloudflare'e yeniden yapıştırılmalı (Edit code → yapıştır → Deploy).

## 2026-11-23 · telc A2 Schreiben: Teil 1 form + Teil 2 mektup (dal `claude/dazzling-galileo-k4j6gp`)

Eksik Schreiben sınavları sırası: **telc A2** → telc B2 → Goethe C1 → telc C1 → TestDaF (dijital, kâğıt). Her sınav ayrı dal ve ayrı PR; öğretmen "birleştir" demeden birleştirilmez.

- **Kaynak:** resmî telc Deutsch A2 Übungstest 1 (Aralık 2024 baskısı, 5090-B00-010107; bu kez PDF'e erişildi). Lesen + Schreiben 50 dk; Schreiben 15 puan. Teil 1 form (5 bilgi, 1'er puan; bilgiler kısa metinde ve bir belgede, örnek satır 0; yazım hatası genelde sayılmaz, rakam tam doğru). Teil 2 tanıdığa mektup: 4 anahtar kelimeden 3'ü, her birine 1–2 cümle, hitap ve selam, ca. 40 kelime; seçilen madde başına 3 / 1,5 / 0 + Kommunikative Gestaltung 1 / 0,5 / 0 = 10.
- **Öğretmenin onayı ve ekleri:** 35–55 kelime aralığı ve konular plandaki gibi; Teil 2 kontrol listesinde "Dördüncü maddeyi de yazmak ek puan getirmez; 3 maddeyi iyi yazmak yeterli."; örnek cevabın notunda atlanan madde; bir deneme metninde dört maddenin hepsi yazılı (hata sayılmamalı).
- **Teil 1 (5 set, `kind: "form"`):** Anmeldung im Sportverein (pasaport), Ausweis für die Bibliothek (öğrenci kartı), Im Hotel: der Meldeschein (kimlik), Neu beim Zahnarzt (sağlık kartı), Fahrräder mieten (kredi kartı). Yeni: `cards` (metnin üstünde belge kutusu; dayanak kartta da işaretlenir, "Metinde göster" oraya gider).
- **Teil 2 (5 set):** Grillfest im Garten (du), Umzug einer Kollegin (Sie), Besuch am Wochenende (du), Ausflug an den See (Sie), Die Katze vom Nachbarn (du; öğretmenin isteğiyle bisiklet seti yerine, Goethe A2 „Fahrrad kaufen“e çok yakındı). Yeni: `choosePoints: 3` (anahtar kelime kutuları + "4 maddeden 3'ünü seç" notu), `model.covers` / `model.skipped`; `sharedWith: "lesen"` ("Lesen ve Schreiben için birlikte 50 dakikan var"). Örnek cevaplar 41–45 kelime.
- **Kontrol (`scripts/check-exams.mjs`):** telc A2 Teil 1'de kart ve 50 dk zorunlu, dayanak metin + kartlarda tam bir kez; Teil 2'de 4 madde, `choosePoints` 3, 35–55 (hedef 40), atlanan maddenin notta adıyla geçmesi, öğretmenin kontrol listesi maddesi.
- **Ödev:** Teil 2 setleri öğretmenin ödev ekranında A2 → Schreiben altında (21 görev), Teil 1 form setleri "Sınav setleri" altında seçilebiliyor.
- **Yapay zekâ:** `tests/ai-deneme/telc-a2-teil2.json` (5 metin: 4 kasıtlı hatalı, telca2-5 hatasız ve dört maddenin hepsini yazıyor). LEVEL_NOTES eklenmedi (Goethe A2 denemelerde 16/16; görev adı ve metin dışında bir şey gönderilmiyor, madde sayısı modele gitmiyor). - **Deneme (23 Kasım, öğretmenin onayıyla gündüz, sadece 5 metin `--ids telca2-1…5`, öğretmenin geçici Workers AI token'ı):** **8/10**, beklenmeyen 0, okunamayan 0; 153 Neuron (5 çağrı, tam tur değil).
  - telca2-1 2/2 (mitbringen ayrılması, Dürfen), telca2-2 2/2 (helfen + Ihnen, fiil ikinci sırada), telca2-3 2/3, telca2-4 2/3, telca2-5 0/0: dört maddeyi yazan hatasız metinde hiçbir şey işaretlenmedi, "çok uzun" ya da güzelleştirme önerisi yok.
  - Kaçanlar: "Ich hole dich am Bahnhof" (ab eksik; ama "jemanden holen" konuşma dilinde tek başına da kullanılıyor, kesin hata değil) ve "Hallo Frau Hartmann" (kurs öğretmenine; bugün yaygın ve telc'te en fazla Kommunikative Gestaltung'da yarım puan). İkisi de tartışmalı örnekler; model zayıflığı sayılmadı, LEVEL_NOTES eklenmedi. Beklentiler değiştirilmedi (öğretmene soruldu).
- **Testler:** `tests/schreiben.mjs` (telc A2 bölümü: kart, tek harf yazım hatası, rakam sırası, Enter, karttaki dayanak, 4 kutu, 35/55 sınırları, örnek cevap notu, TR/DE/EN, 390/1440 açık/koyu taşma), `test:schreiben` (ödev listesi 21), `test:schreiben-ai`, `test:worker`, `test:odev`, `test:csp`, check-exams, check-html-escape, check-versions, build-pages --check.
- **Önbellek:** `app.js?v=55` (bütün sayfalar, `scripts/build-pages.mjs`), `examsData.js?v=25` (index.html ve `js/account/common.js`), `writing-task.js?v=9`, `form-task.js?v=3`, `writing-task.css?v=7`.

## 2026-11-23 · Ödev e-postası canlıda çalışıyor (#130); takip metni düzeltildi (dal `claude/eposta-takip-anonim`)

- #130 birleştirildi (main alındı, testler ve CI yeniden geçti).
- **Öğretmenin canlı denemesi (23 Kasım): e-posta info@bozkurtacademy.com'dan geldi.** Brevo, Worker ve kurallar kurulu.
- **Takip:** Brevo kayıtlarında açılma ve tıklama olayları yine görünüyor, ama alıcı "Anonymisiert" olarak kaydediliyor: `contactPixelTrackingConsent: false` çalışıyor; ücretsiz planda takibi tamamen kapatmak mümkün değil.
- **Düzeltme:** "Açılma ve tıklama takibi yapılmaz" cümlesi yerine anlamca "E-posta hizmeti açılma ve tıklamaları yalnızca anonim olarak sayar; bunlar öğrenciye ya da veliye bağlanmaz ve tarafımızdan kullanılmaz" yazıldı: `privacy.html` (TR/DE/EN), `docs/veli-onay-formu.md` (TR/DE), `docs/privacy-policy.md`. `docs/odev-eposta-kurulum.md`'ye bu durum ve Brevo ayarlarının neden açık kalması gerektiği eklendi. Worker'da sadece iki açıklama satırı değişti, kod aynı; Worker'ı yeniden yüklemen gerekmiyor.

## 2026-11-23 · B1 lassen + Infinitiv: ders + 200 soru, konu "hazır" (dal `claude/b1-lassen-infinitiv`)

- **Plan (onaylandı, eklemelerle):** Ders 9 bölüm; 20 paket × 10 soru. Öğretmenin eklemeleri: "Lass uns …" (öneri) 1. bölümde ayrı anlam ve 5. pakette ayrı sorular, "Lass mich …" (izin) ile karşılaştırmalı; 15. paket (Türkçe → Almanca) serbest çeviri değil, çoktan seçmeli ve verilen kelimelerle cümle (birden fazla doğru sıra varsa hepsi kabul); 1. paketteki anlam sorularında bağlam anlamı tek kılacak kadar açık. Pilot (ders + 5 paket) öğretmen tarafından onaylandı. B1 seviye sonu sınavına dokunulmadı (ayrı iş).
- **Ders (`data/b1-grammar.json` → lassen-infinitiv):** 1 dört anlam (yaptırmak, izin, bırakmak, Lass uns) · 2 Präsens çekimi ve fiil sırası (zu yok; istisna notu: vorhaben/versuchen + … streichen zu lassen, öğretmenin isteği) · 3 kim yaptırıyor / kim yapıyor (Akkusativ), Lass mich / Lass uns / Lassen Sie tablosu · 4 sich + lassen (Akkusativ nesne varsa mir/dir, yoksa mich/dich) · 5 Perfekt: çift mastar / gelassen · 6 yan cümle (… habe reparieren lassen) · 7 modal fiiller ve Präteritum (ließ) + "B2'ye bakış: sich lassen" kutusu · 8 Türkçe -dır-/-t- karşılaştırması · 9 sık hatalar. İlgili konular: infinitiv-zu, passiv, A1/modalverben. SEO metni, statik sayfa, sitemap, B1 kurs sayfaları (TR/DE/EN).
- **Paketler (`data/b1/lassen-infinitiv.json`, 20 × 10, 138 seçmeli / 62 yazılı):** 1 Welche Bedeutung hat lassen? · 2 Präsens · 3 Satzbau · 4 Wer macht was? · 5 Lass mich / Lass uns / Lassen Sie · 6 sich etwas machen lassen · 7 Perfekt: … reparieren lassen · 8 Perfekt: gelassen · 9 lassen oder gelassen? · 10 Nebensatz · 11 Modalverben · 12 Präteritum · 13 Zeitformen · 14 lassen, verlassen oder machen? · 15 Türkçe → Almanca · 16 Fragen und Verneinung · 17 Umformung · 18 Fehlerkorrektur · 19 Alltag · 20 Master Challenge. Her sorunun kendi TR/DE/EN açıklaması var.
- **Tek doğru cevap:** liegen/stehen lassen gibi Perfekt'te iki biçimin de doğru olduğu birleşimler yalnızca yazılı sorularda (7.10, 9.10, 20.10) ve iki cevap da kabul ediliyor; seçmelilerde ikinci fiil olarak yalnızca yaptırma fiilleri (reparieren, schneiden, streichen …) var. Dönüşlü zamir seçeneklerinde "für sich selbst" gibi bağlam notu var. 3.6 ("die Küche streichen zu lassen") öğretmenin isteğiyle 20. pakete taşındı; açıklama zu'nun vorhaben'dan geldiğini anlatıyor, 3. pakete zu'suz basit bir soru kondu.
- **Kelime listesi:** Friseur ve 7 yeni isim (Anzug, Nagel, Fachmann, Schneiderin, Bremse, Amt, Grippe) öğretmen tarafından onaylandı ("kontrol edildi"); Nagel'in tırnak/çivi notu kaldı. Konu "hazır"; arama dizini 936 paket.
- **Öğretmenin soru kontrolü sonrası düzeltmeler:** 7.1 açıklaması (repariert = Partizip II, lassen'in yanında mastar gerekir), 17.3'e "Mit lassen:", 17.8 ve 17.10'a "von einem Maler / von einem Techniker" cevapları, 18.10 açıklamasına "zu lange'deki zu mastarın zu'su değildir" notu.
- **Yazılı cevaplar (bütün alıştırmalar, `js/quiz.js` `normalizeWritten`):** ä/ae, ö/oe, ü/ue, ß/ss artık karşılaştırmada eşit; karışık yazım da kabul ("wir ließen die tuer offen"). Umlaut'u atlamak ("tur") yine yanlış. Tarayıcıda denendi; B1 lassen (200) ve B2 konnektoren-b2 + funktionsverbgefuege (400) soruları yeniden geçti.
- **Test:** `tests/gramer-b2.mjs` ve `tests/alistirma-b2-yeni.mjs` artık `LEVEL` (ve gramer testinde `ONLY`) alıyor; varsayılan B2. `LEVEL=B1 ONLY=lassen-infinitiv node tests/gramer-b2.mjs`, `LEVEL=B1 node tests/alistirma-b2-yeni.mjs lassen-infinitiv` (200 soru), `tests/gramer-b2.mjs` (B2), `tests/vocab.mjs`, `tests/search.mjs`, `npm test`, check-grammar, sozluk, build-pages --check, build-search-index --check, check-versions.
- **Önbellek:** `js/grammar.js` catalog `?v=9`, `js/a1-lessons.js` gramer verisi `?v=8`, `js/quiz.js` sözlük `?v=3`; üç dosyanın sayfalardaki sürümü artırıldı.

## 2026-11-23 · Ödev e-postası (dal `claude/odev-eposta`, PR açık, birleştirilmedi)

- **Kararların:** 16 yaş altı: öğrenci + veli; mevcut "veliyi de ekle" anahtarı ödev e-postalarını da kapsıyor (veli onay formuna eklendi). Düzenlemede "değişikliği bildir" varsayılan işaretsiz. Öğrencinin seçtiği dil profile yazılıyor. Aynı Worker'da yeni adres `/odev-bildirim`.
- **Worker (`worker/schreiben-kontrol.js`, Schreiben kontrolüne dokunulmadı):** Tarayıcı sadece `{kind, items:[{uid,id}]}` gönderir. Worker belirteci Firebase'e sordurur (`TEACHER_UID` değilse 401). Profil, dil, veli ve ödevin başlığı/teslim tarihi Firestore'dan **öğretmenin kendi belirteciyle** okunur. Brevo transactional API ile info@ adına gönderilir (yanıt adresi info@).
  - E-postada sadece başlık, teslim (Berlin) ve `odevlerim.html#odev-…` bağlantısı var; TR/DE/EN, veliye ayrı metin; HTML kaçışlı.
  - "Yeni ödev" bir kez (`mailNewAt`). "Güncellendi" ödev başına günde bir kez ve aynı gün "yeni ödev" gittiyse gitmez (`mailUpdateAt`).
  - Günde en fazla 100 (`mailLimits/_global`, veliye giden de sayılır).
- **Arayüz:** Formda "Öğrencilere e-posta ile bildir" (yeni: işaretli; düzenleme: "Değişikliği mevcut öğrencilere e-postayla bildir" işaretsiz, "Yeni eklediğin öğrencilere e-posta gönder" işaretli). Ödev listesinde sonuç bildirimi, öğrenci başına "E-posta gönderildi · tarih" ya da "E-posta gönder" (tekrar dene). Öğrenci detayında "Yeni ödevlerde e-posta gönder" (`homeworkMail`). E-posta gitmese de ödev kayıtlı kalır.
- **Dil:** Kayıtta ve öğrenci paneli/Ödevlerim açılınca ya da dil değişince `users/{uid}.lang` (tr/de/en). `firestore.rules`: öğrenci sadece `emailVerified` ve `lang` değiştirebilir; kayıtta `lang` isteğe bağlı. **Kuralları Firebase Console'da yayınlaman gerekiyor.**
- **Gizlilik:** `privacy.html` 8. bölüm "Hatırlatma ve ödev e-postaları" (TR/DE/EN, tarih 23 Kasım 2026); `docs/veli-onay-formu.md` (TR/DE: veriler, amaç, Brevo, kutu); `docs/privacy-policy.md` Brevo API satırı.
- **Takip yok (senin araştırman, 23 Kasım):** Brevo ücretsiz planında genel kapatma ayarı yok (sadece Enterprise'da talep üzerine). Worker her alıcıya (öğrenci ve veli) `contactPixelTrackingConsent: false` gönderiyor; birim ve uçtan uca testte kontrol ediliyor. Rehber: Brevo → Settings → Contacts → "Per-contact pixel tracking consent" = Yes, "Track contacts whose consent is unknown" = No. Gizlilik metnine (TR/DE/EN) ve veli formuna "ödev e-postalarında açılma ve tıklama takibi yapılmaz" eklendi (sonra düzeltildi: takip yalnızca anonim, yukarıdaki not). `TEACHER_UID` değeri `firestore.rules` → `teacherUid()` ve `js/account/config.js` → `TEACHER_UID` ile aynı.
- **Ek düzeltme:** Öğrenci detayında geçmiş ders yokken "Dersler" altında görünen "null" yazısı kaldırıldı (önceden vardı).
- **Testler:** Yeni `tests/odev-eposta-worker.test.mjs` (18, Brevo taklit), yeni `npm run test:odev-eposta` (emülatör + Node'da Worker + sahte Brevo; 390/1440 açık/koyu ve e-posta HTML'i). Kural testleri (`lang`, `homeworkMail`, `mailLimits`, e-posta işaretleri) dahil `npm test` 245/245. `test:odev`, `test:csp`, `test:schreiben-ai`, `test:schreiben`, `test:sinav`, `test:level-exam`, `test:placement` (gizlilik tarihi güncellendi), takvim, hesap çevirileri, statik kontroller geçti.
- **Birleştirmeden sonra senin yapacakların:** `docs/odev-eposta-kurulum.md`: Brevo API anahtarı ve Authorised IPs, gönderen ve takip ayarı, Worker kodu ve değişkenleri (`TEACHER_UID`, `BREVO_API_KEY` Secret, `MAIL_DAILY_LIMIT`), Firestore kurallarını yayınlama, canlı deneme.

## 2026-11-23 · Ödev PDF'leri canlıda çalışıyor (#128)

- #128 birleştirildi (main alındı, testler yeniden geçti). GitHub'daki "Static pages" işi `apt-get install ffmpeg` adımında takıldı; bu PR'la ilgisi yok, o işin adımları yerelde geçti.
- **Öğretmenin canlı denemesi (23 Kasım): PDF yükleme çalışıyor.** İzin, "Bozkurt Academy Ödevler" klasörüne yükleme, paylaşım ve ödevdeki PDF bağlantısı canlıda doğrulandı.
- Ödevler işi (Classroom düzeni + PDF) tamamlandı. Sıradaki: ödev e-posta bildirimi (plan aşamasında).

## 2026-11-23 · Ödevler: PDF'i Google Drive'a yükleme (PR 2/2)

- **PR 1 (#127) birleştirildi** (onayınla; main alındı, testler yeniden geçti, CodeQL uyarısı düzeltildi: testte URL'nin `includes` ile denetlenmesi tam eşitliğe çevrildi).
- **Senin Google Cloud ayarların (23 Kasım):** Drive API etkin, `drive.file` kapsamı eklendi (hassas olmayan izin). Uygulama "In Produktion", doğrulamaya gönderilmedi. `drive.file` hassas olmadığı için doğrulama gerekmiyor; takvimin `calendar.events` izni hassas olduğu için izin penceresinde "Google bu uygulamayı doğrulamadı" uyarısı görünebilir; uygulamayı sadece sen kullandığın için sorun değil.
- **Akış (`js/account/drive.js`):** Formda **PDF ekle** → ilk seferde Google izin penceresi (Google Identity Services, sadece `drive.file`) → **PDF seç** → denetim (uzantı/tür PDF, içerik `%PDF-` ile başlıyor, en çok 20 MB) → "Bozkurt Academy Ödevler" klasörü bulunur ya da oluşturulur → resumable yükleme (ilerleme çubuğu) → "bağlantıya sahip olan herkes görüntüleyebilir" izni → `https://drive.google.com/file/d/<id>/view` ödeve `kind: 'pdf'` bağlantı olarak eklenir. Yükleme sürerken ödev kaydedilemez. Ödev silinince PDF Drive'da kalır (kararın).
- **Belirteç:** Takvimdeki gibi bellekte ve aynı sekmede `sessionStorage` (`baGdriveSession`), sadece öğretmen sayfalarında; çıkışta silinir. `localStorage`'da sadece klasörün kimliği (`baGdriveFolder`). CSP değişmedi (`www.googleapis.com` zaten izinli). Spark planında; ücret yok.
- **Gizlilik:** `privacy.html` 7. bölüm "Google Calendar, Google Meet ve Google Drive" oldu; TR/DE/EN Drive paragrafı (PDF'ler öğretmenin materyali, öğrenci verisi konmaz, `drive.file`, bağlantı açılınca Google'ın sayfası yüklenir, diğer bağlantılar yeni sekmede, gömülü içerik yok). `docs/privacy-policy.md` tablosuna Drive satırı.
- **Testler:** `test:csp` canlı kökende gerçek kod yolu (sadece `drive.file` isteniyor; klasör arama/oluşturma, resumable yükleme, paylaşım izninin gövdesi, her istekte belirteç, sahte/büyük/PDF olmayan dosya reddi, `drive-mock.js` canlıda yüklenmiyor) geçti; `test:odev` arayüz akışı (izin reddi, bağlanma, 3 hatalı dosya, yükleme hatası, başarılı yükleme, öğrencinin PDF bağlantısını görmesi, ekran matrisi) geçti; `npm test` 220/220, `test:sinav`, `test:level-exam`, `test:schreiben`, takvim bağlantısı testi, hesap çevirileri ve statik kontroller geçti.
- **Canlıda senin denemen:** Birleştirip yayınlandıktan sonra `ogretmen-odev.html` → PDF ekle → izin → küçük bir PDF yükle; Drive'ında klasörü ve paylaşımı, öğrenci hesabında bağlantının açıldığını kontrol et. (Geliştirme ortamından gerçek Google'a bağlanılamadığı için bu adım test edilemedi.)

## 2026-11-23 · Ödevler: Classroom düzeni (PR 1/2)

- **Plan onaylandı (kararların):** teslim tarihi isteğe bağlı; ödev verildikten sonra düzenlenebilir; ödev silinince Drive'daki PDF kalır; bağlantı denetimi formda, öğretmen kuralı daraltılmadı. PDF yükleme (Google Drive, `drive.file`) PR 2'de.
- **Öğretmen, `ogretmen-odevler.html` (yeni):** Üstte öğrenci seçimi ("Tüm öğrenciler" ya da tek öğrenci), sağda "+ Oluştur". Ödevler verildiği günün tarihi başlığı altında (Berlin), en yenisi üstte. Kartta teslim tarihi, durum rozetleri ("2/21 çözüldü", "Tamamladı", "Süresi geçti"); "Ayrıntılar"da açıklama, bağlantılar, paketler ve puanları, öğrenciler, "Düzenle" ve "Sil / Bu öğrenciden kaldır". Öğretmen panelindeki "Ödevler" sekmesi ve öğrenci detayı artık kısa özet + bu sayfaya bağlantı.
- **Form, `ogretmen-odev.html`:** Başlık varsayılan olarak bugünün tarihi ("23.11.2026"), açıklama/not, isteğe bağlı teslim tarihi ("1 hafta sonra", "Teslim tarihi yok"). Bir ödeve en çok 10 bağlantı (http/https; YouTube, Docs, Drive, PDF, web türü otomatik), Google Docs/Sheets/Slides için "her öğrenciye kopya" (/copy). "Bu konunun tamamını ekle" (konuya sonradan eklenen paketler de görünür), tek tek paket, sınav setleri, Schreiben görevleri ve seviye sonu sınavı. Birden fazla öğrenci. `?duzenle=<groupId>` ile düzenleme: içerik bütün kopyalara yazılır, öğrencinin işaretleri korunur, yeni öğrenci aynı gruba eklenebilir.
- **Öğrenci, `odevlerim.html` (yeni, TR/DE/EN):** Aynı tarih başlıklı düzen; açık ödevler açık gelir. Bağlantılar yeni sekmede, her paketin "Çözüldü · 8/10 / Henüz çözülmedi" durumu, kendi Docs linki, "Tamamladım / Geri al". Panelde sadece açık ödevlerin kısa listesi ve "Bütün ödevlerim".
- **Veri (`js/account/assignments.js`):** Yol aynı (`users/{uid}/assignments`, ortak `groupId`). Yeni alanlar `links[]`, `topics[]`, `schemaVersion: 2`, `dueAt` null olabilir, düzenlemede `updatedAt`. **Eski ödevler taşınmadı, okunurken çevriliyor:** `docUrl` + `copyPerStudent` tek bir bağlantı olarak görünür; öğretmen eski bir ödevi düzenleyip kaydederse o ödev yeni biçime geçer (`docUrl` silinir, işaretler korunur).
- **Kurallar:** `firestore.rules` değişmedi (öğrenci yine sadece `done`, `doneAt`, `studentDocUrl`). Yeni kural testleri: yeni biçimde tamamlama, bağlantı/konu/not/sürüm değiştirememe, başkasının ödevi, öğretmenin eski→yeni düzenlemesi. Spark planında; yeni hizmet yok.
- **Testler:** `npm test` 220/220; yeni `npm run test:odev` (emülatörde uçtan uca, eski ödev, form, geçersiz bağlantılar ve Enter, düzenleme, öğrenci görünümü, DE/EN, onaysız hesap, 3 sayfa × 390/1440 × açık/koyu taşma denetimi); `test:sinav`, `test:level-exam`, `test:schreiben` yeni sayfalara uyarlandı ve geçti; `test:csp` (yeni sayfalar dahil) ve `tests/hesap-ceviri.mjs` geçti; `check-grammar`, `build-pages --check`, `check-versions`, `check-html-escape`, `check-exams` PASS.
- **Sıradaki:** PR 2, PDF'i Drive'a yükleme. Önce senin Google Cloud adımların (Drive API'yi aç, `drive.file` kapsamını ekle).

## 2026-11-19 · Schreiben genişletmesi tamamlandı (madde 7)

- **Kapanış:** #124 (Goethe B2) birleştirilince 9 Kasım'da başlayan Schreiben genişletmesi bitti. Sınavlar ve setler:

| Sınav | Teil | Görev | Set |
|---|---|---|---|
| Goethe A1 | 1 / 2 | Form doldurma (otomatik kontrol) / kısa mesaj ~30 kelime | 5 + 5 |
| Goethe A2 | 1 / 2 | Arkadaşa SMS 20–30 / yarı resmî e-posta 30–40 | 5 + 5 |
| Goethe B1 | 1 / 2 / 3 | Arkadaşa e-posta ~80 / Gästebuch görüşü ~80 / yarı resmî e-posta ~40 | 5 + 5 + 5 |
| Goethe B2 | 1 / 2 | Forum yazısı ~150 / iş yerinde mesaj ~100 | 5 + 5 |
| telc A1 (Start Deutsch 1) | 1 / 2 | Form doldurma / kısa mesaj ~30 | 5 + 5 |
| telc B1 | 1 | E-postaya cevap, Betreff, ~120 | 6 |
| DTZ | 1 | Yarı resmî / resmî yazı ~80 | 6 |

- **Ortak altyapı:** kelime sayacı (hedef aralık, "çok kısa" ve "sınavda 0 puan" uyarıları), toplam süre ve sınav seçimi notları, kontrol listesi, Redemittel, örnek cevap, ödev ekranında seviyeye göre seçim (DTZ hem A2 hem B1).
- **Yapay zekâ kontrolü:** "Anında göster" (öğrenci hemen görür), "yanlış görünüyor" bildirimi, düzeltilmiş hâl, 16 yaş altı onay sürümü. Seviye notları kullanıcı mesajında (`LEVEL_NOTES`). Kesin kurallar: hitaptan sonra küçük harf, Du/du, du→Sie açıklaması, JSON onarımı, teilnehmen an + Dativ, kapanış virgülü.
- **Deneme seti:** `tests/ai-deneme/` altında 11 dosya, 58 metin, 101 hata. Son tam tur (19 Kasım): 100/101, 1 yanlış alarm. Deneme kuralı: öğretmene sor, onaydan sonra gündüz; günde en fazla 4.000 Neuron ve 2 tam tur (`scripts/ai-deneme-kota.mjs`).
- **Senin yapacakların:** Worker'ı Cloudflare'de #124'ün koduyla güncelle; deneme token'ını sil (yapmadıysan).
- **Sıradaki (9 Kasım öncelik sırası):** e-posta (madde 9) 18 Kasım'da kapandı; sırada Sprechen (madde 8) ve Kayıp Harf Treni var.

## 2026-11-19 · Yapay zekâ denemeleri: gece görevleri bırakıldı (kararın)

- **Ne oldu:** 18 Kasım'da gece denemesi için her seferinde yeni oturum açan zamanlanmış görev kurulmuştu. 19 Kasım 01:30'da çalıştı ama yeni oturum depoya erişemedi; deneme yapılmadı. Daha önce de (18 Kasım) aynı oturuma kurulan hatırlatmanın turu tamamlanamamıştı.
- **Kalıcı karar:** Gece/zamanlanmış deneme görevi yok. Deneme gerektiğinde (talimat ya da `cleanResult` değişince) öğretmene sorulur; onay verirse gündüz, çalışılan oturumda çalıştırılır. Zamanlanmış gece görevi silindi.
- **Koruma (`scripts/ai-deneme-kota.mjs`):** Saat sınırı ve `--saat-disi` kaldırıldı. Günde en fazla 4.000 Neuron ve 2 tam tur sınırı aynen geçerli; betik aşacaksa hiçbir istek göndermeden durur. AGENTS.md buna göre güncellendi.
- **Seviye notları:** Seviyeye özel yapay zekâ notları genel talimata değil kullanıcı mesajına eklenir (`LEVEL_NOTES`); kural AGENTS.md'de.
- **Düzeltme:** Kota kayıt dosyası `.ai-deneme-kullanim.json` telc A1 dalında `.gitignore` kuralı yokken yanlışlıkla depoya girmişti (#117 ile main'e geldi; içinde sadece tarih ve Neuron sayıları vardı). Depodan çıkarıldı; yerel kopya ve `.gitignore` kuralı duruyor.

## 2026-11-17 · Schreiben genişletme 7: Goethe B2

- **Format (resmî Goethe-Zertifikat B2 Modellsatz Erwachsene, 2. baskı Ağustos 2025):** Schreiben 75 dk, iki Teil; adaylar istedikleri görevle başlayabiliyor.
  - Teil 1: Forumsbeitrag, ~150 kelime, önerilen 50 dk, 4 madde (görüş, nedenler, alternatifler, avantajlar), giriş ve sonuç.
  - Teil 2: Nachricht (amire ya da iş arkadaşına), ~100 kelime, önerilen 25 dk, 4 madde, hitap ve selam, sıra serbest.
  - Ölçütler: Aufgabenerfüllung, Kohärenz, Wortschatz, Strukturen. İstenen uzunluğun yarısının altı ya da konu dışı yazı 0 puan.
- **10 set (kararların):**
  - Teil 1: Weniger Fleisch essen, Fliegen oder Bahn fahren, Tablets im Unterricht, Ehrenamt, Stadt oder Land (örnek cevaplar 140–159 kelime). Gästebuch kartı yok (B1'den farklı).
  - Teil 2: Bericht verspätet, Weiterbildung beantragen, Prüfung verpasst, Präsentation übernehmen, Gleitzeit vorschlagen (93–104 kelime).
- **Görev sayfası:** Teil 1 50 dk, Teil 2 25 dk; altında "Gerçek sınavda iki Teil için toplam 75 dakikan var. İstediğin görevle başlayabilirsin." (`anyOrder`). Sayaç: Teil 1 130–180 iyi, 75'in altı "sınavda 0 puan"; Teil 2 85–125, 50'nin altı aynı uyarı. TR/DE/EN. Toplam süre notu genel hâle getirildi (A2'deki "SMS ve e-posta" ifadesi çıkarıldı).
- **Kohärenz (ek isteğin):** Her setin kontrol listesinde B2 bağlaçlı Kohärenz maddeleri (Einerseits … andererseits, Zum einen … zum anderen, Darüber hinaus, Hinzu kommt, dass …, Abschließend lässt sich sagen, dass …; Teil 2'de deshalb, allerdings, jedoch, Mir ist bewusst, dass …) ve Redemittel'de "Kohärenz" grubu var. `scripts/check-exams.mjs` B2 setlerinde ikisini de zorunlu tutuyor.
- **Ödev ekranı:** B2 için 10 Schreiben görevi seçilebiliyor (test eklendi).
- **Yapay zekâ (Worker değişti):**
  - B2 notu (Konjunktiv II, Passiv, Relativsatz, Nominalisierung, bağlaçlar; Teil 2'de Sie) **genel talimatta değil**, sadece "Goethe B2 ·" görevlerinin kullanıcı mesajında (`LEVEL_NOTES`). Neden: talimata eklenen B2 satırı DTZ'deki dtz-6'yı her seferinde kaçırttı (satır varken 0/4, yokken 4/4; A2'de 15 Kasım'da aynı sorun olmuştu). Notu mesaja taşıyınca dtz-6 yeniden 2/2.
  - İki yeni kesin kural (Worker): "teilnehmen an + Dativ" hatası (an den Ausflug / an die Prüfung teilnehmen) modelden bağımsız ekleniyor (model bunu sürekli kaçırıyordu; Dativ çoğul "an den Kursen" ve doğru Dativ dokunulmuyor); kapanış selamına virgül ekleyen öneri (Bis bald → Bis bald,) atılıyor. Bütün deneme metinleri ve 67 örnek cevapta yerel kontrol: sadece kasıtlı üç hata işaretlendi.
  - Deneme metinleri: `tests/ai-deneme/goethe-b2-teil1.json` ve `goethe-b2-teil2.json` (10 metin, 18 hata, ikisi hatasız).
- **Deneme (18 Kasım, öğretmenin bir kerelik istisnası: gündüz, `--saat-disi`; Cloudflare kullanımı token izni olmadığı için okunamadı, öğretmen yerel kayda göre onayladı):**
  - Tur 1 (B2 satırı talimatta): 58 metin, 97/101, 2 yanlış alarm (Bis bald,; bringen → mitbringen). Kaçanlar: dtz-6, b2t1-3 (statt … zu), b2t2-3 ve telc-3 (teilnehmen an).
  - Tur 2 (kesin kurallardan sonra): 99/101, 1 yanlış alarm (bringen → mitbringen; modelin kendi açıklaması "hata sayılmayabilir" diyor). Kaçanlar: dtz-6 ve b2t1-3. B2 Teil 2 8/8, telc B1 9/9 (ilk kez).
  - Ardından dtz-6 ölçümü ve B2 notunun kullanıcı mesajına taşınması (yukarıda). Günlük toplam 3.919 Neuron (sınır 4.000), 2 tam tur.
  - **19 Kasım (öğretmenin onayıyla gündüz, B2 notu kullanıcı mesajında):** 58 metin, **100/101**, 1 yanlış alarm (telc A1: "bringen → mitbringen"; modelin kendi açıklaması "hata sayılmayabilir" diyor), okunamayan cevap yok. dtz-6 yeniden bulundu; eski sınavlarda gerileme yok (DTZ 16/16, Goethe A1 7/7, A2 16/16, B1 26/26, telc A1 9/9, telc B1 9/9). B2: Teil 1 9/10 (kaçan "statt … zu"), Teil 2 8/8. Kullanım 1.730 Neuron.

## 2026-11-18 · Madde 9 (e-posta) kapandı: iletişim adresi info@bozkurtacademy.com (dal `claude/compassionate-sagan-excdhp`)

- **Durum:** Tamamlandı. Gelen posta Cloudflare Email Routing ile Gmail'e, giden posta Gmail + Brevo SMTP; site bu adresi gösteriyor. Öğretmenin kararı: Web3Forms alıcısı değişmiyor, form ve yorum bildirimleri Gmail'e gelmeye devam ediyor.

- **Değişen:** Görünen bütün e-posta adresleri `bozkurtt.omerfaruk@gmail.com` yerine `info@bozkurtacademy.com`: ana sayfa, İletişim (TR/DE/EN), Impressum (DE/TR), gizlilik (TR/DE/EN, tarih 18 Kasım 2026), seviye testi metinleri (`js/placement.js`), iletişim formu hata bağlantısı (`js/app.js`), `.well-known/security.txt`, `docs/veli-onay-formu.md`, `docs/seviye-testi.md`, `js/account/config.js` → `TEACHER_EMAIL` (öğrencinin "verilerimi sil" bağlantısı). `app.js` v53, `placement.js` v11.
- **Gizlilik:** Doğrudan info@ adresine yazılan e-postalar için Cloudflare Email Routing (Gmail'e yönlendirme) ve yanıtlar için Brevo SMTP eklendi (TR/DE/EN ve `docs/privacy-policy.md`).
- **Apps Script:** `CONFIG.REPLY_TO = 'info@bozkurtacademy.com'`, `MailApp.sendEmail` artık `replyTo` alıyor; gönderen hesap aynı. Öğretmen yeni `Code.gs`'yi Apps Script'e yapıştırmalı (apps-script/README.md → Güncelleme).
- **Dokunulmayan:** Firebase öğretmen girişi, `firestore.rules`/`TEACHER_UID`, Web3Forms erişim anahtarı (alıcı adresi kodda değil, Web3Forms hesabında; bugün Gmail), Cloudflare hesabı adresi (`docs/yapay-zeka-kurulum.md`).
- **Test:** `npm test` (213 geçti, `apps-script.test.mjs` replyTo kontrolü), `npm run test:placement` (gizlilik tarihi ve 5 info@ bağlantısı), `node tests/dil-secimi.mjs`, check-versions, build-pages --check, check-html-escape; tarayıcıda 375 px açık/koyu: İletişim (3 dil), Impressum, gizlilik, ana sayfada eski adres yok, taşma yok; /de/kontakt/ form hatasında bağlantı mailto:info@bozkurtacademy.com.

## 2026-11-17 · B2 seviye sonu sınavı: 60 soruluk havuz, katalogda bağlı (dal `claude/b2-seviye-sonu`)

- **Durum:** Pilot (20 soru) öğretmen tarafından onaylandı; 40 soru eklendi (havuz 60: Konjunktiv I 8, Konnektoren 8, diğerleri 6, Partizip I ve je … desto 4). #120 ve #121 birleştikten sonra `data/catalog.json` → B2 `levelExam` eklendi; `check-level-exams` geçti (4 sınav, 240 soru). `js/level-exam.js` catalog `?v=10`, sürüm 5.
- **Test:** `tests/level-exam.mjs` artık B2'yi de deniyor (kart, 30 soru ve dağılım, 18/30 geçti, konu tablosu; 390/1440 açık/koyu ekran görüntüsü ve taşma A1 ve B2 için). "Sınavı olmayan seviye" notu, bütün seviyelerin sınavı olduğu için katalogun bir kopyasında B2'nin sınavı çıkarılarak deneniyor. TR/DE/EN başlık (B2 seviye sonu sınavı / Abschlusstest B2 / B2 end-of-level test). `npm run test:level-exam`, `npm test`, check-grammar, check-versions geçti.
- **Plan (onaylandı):** Her denemede 30 soru, geçme %60, havuz 60 soru (her konu için dağılımın iki katı), 4 seçenek ve her soruda kendi Türkçe açıklaması. Dağılım: Konjunktiv I 4, İleri Konnektoren 4, Passiv mit Modalverben 3, Nominalisierung 3, Partizip II 3, Präpositionen mit Genitiv 3, Funktionsverbgefüge 3, Adjektivdeklination vertieft 3, Partizip I 2, je … desto 2.

## 2026-11-17 · B2 Adjektivdeklination vertieft: ders + 200 soru, konu "hazır" (dal `claude/b2-adjektivdeklination`)

- **Kapsam (öğretmenin isteği: A2/B1 tekrarı yok):** A2'deki temel tablolar (der/ein/kein/artikelsiz, edatlar) yeniden çalışılmıyor. Paketler: 1 Genitiv mit Artikel · 2 Genitiv ohne Artikel (trotz starken Regens) · 3 Mehrere Adjektive · 4 alle, diese, welche, die beiden · 5 einige, viele, wenige, mehrere · 6 viel, wenig, etwas, mehr · 7 dessen/deren + Adjektiv · 8 dunkel, teuer, hoch · 9 lila, rosa, Berliner · 10 Komparativ/Superlativ als Attribut · 11 Zahlwörter · 12 Nominalisierte Adjektive in Gruppen · 13 Partizipien als Attribute · 14 Lange Nominalgruppen · 15 Apposition und als-Gruppen · 16 Genitivattribute · 17 Fehlerkorrektur · 18 Anzeigen und Beschreibungen · 19 B2 Mix · 20 Master Challenge.
- **Tek doğru cevap:** Duden'e göre iki ekin de mümkün olduğu kelimelerle (beide, solche, manche, sämtliche; wenig + çoğul) seçmeli soru yok; derste SSS'de açıklanıyor. Virgül kuralı gri alanda kaldığı için virgül sorusu çıkarıldı. Yazılı sorularda iki doğru yazım kabul ediliyor (neuestem/neustem, achtziger/80er, lila/lilafarbene).
- **Ders:** `data/b2-grammar.json` → adjektivdeklination-b2 (8 bölüm: "Kasus'u kim gösteriyor?" + A2 kutusu, Genitiv tablosu, birden fazla sıfat, alle–viele tablosu, değişmeyen kelimeler, dessen/deren + Apposition + als (B1 kutusu), özel biçimler ve uzun gruplar, sık hatalar). Legacy listesinden çıktı; SEO; kurs sayfası (TR/DE) bağlantısı. Arama dizini 896 paket.
- **Kelime listesi:** 36 yeni isim; öğretmen hepsini onayladı ("kontrol edildi"), emin olmadığım 3 kelime (Gehalt, Leiter, Single) dahil. Möbel ve Deutschkenntnisse çoğul (öğrenciye "(sadece çoğul)" etiketiyle görünür); Möbel anlamına "tekili: das Möbelstück" eklendi, notlarda "çoğul" açıklaması var. Gehalt ve Leiterin, Funktionsverbgefüge dalındakiyle aynı tanımla eklendi (birleştirmede çakışma tek satırlık olacak).
- **Test:** `tests/alistirma-b2-yeni.mjs adjektivdeklination-b2` (200 soru), `tests/gramer-b2.mjs`, `tests/vocab.mjs`, `tests/search.mjs`, `npm test`, check-grammar, sozluk, build-search-index, check-versions geçti.

## 2026-11-17 · B2 Funktionsverbgefüge: ders + 200 soru, konu "hazır" (dal `claude/b2-funktionsverbgefuege`)

- **Paketler (`data/b2/funktionsverbgefuege.json`, 20 × 10):** 1 Welches Verb passt? · 2 treffen / stellen · 3 nehmen · 4 bringen / kommen · 5 stehen / stellen / setzen · 6 finden / leisten / geben · 7 Welche Präposition? · 8 zur, zum, ins · 9 FVG → einfaches Verb · 10 einfaches Verb → FVG · 11 kein oder nicht? · 12 Wortstellung · 13 Perfekt und Modalverben · 14 Passivbedeutung · 15 Beginn, Verlauf, Ende · 16 Bedeutung erkennen · 17 Fehlerkorrektur · 18 Arbeit und Beruf · 19 Medien und Politik · 20 Master Challenge. Her sorunun kendi TR/DE/EN açıklaması var.
- **İki doğru cevap riski (öğretmenin uyarısı):** "Welches Verb passt?" ve "Bedeutung" sorularında seçeneklere, o isimle de kullanılabilen ikinci bir fiil konmadı. İki fiilin de doğru olduğu kalıplar (eine Entscheidung treffen/fällen, Maßnahmen treffen/ergreifen, Auskunft geben/erteilen, in Gang setzen/bringen, Stellung nehmen/beziehen) yalnızca yazılı sorularda var ve ikisi de kabul ediliyor. in Frage stellen (şüphe etmek) ile in Frage kommen (mümkün olmak) ayrı sorularda ve derste karşılaştırılıyor.
- **Ders:** `data/b2-grammar.json` → funktionsverbgefuege (8 bölüm: tanım, sık fiiller tablosu, stellen–stehen / bringen–kommen çiftleri, edilgen anlam, başlangıç–süreç–son, edat/artikel ve fiil sırası, kein/nicht, karıştırılanlar ve sık hatalar). Legacy listesinden çıktı (geriye yalnızca adjektivdeklination-b2 kaldı); SEO metni; kurs sayfası (TR/DE) ve seviye testi bağlantısı (`placement.js` 10). Arama dizini 896 paket.
- **Kelime listesi:** 60 yeni isim; öğretmen hepsini onayladı ("kontrol edildi"), emin olmadığım 6 kelime (Artikel, Bau, Flut, Gehalt, Können, Schalter) dahil.
- **Test:** `tests/alistirma-b2-yeni.mjs funktionsverbgefuege` (200 soru), `tests/gramer-b2.mjs`, `tests/vocab.mjs`, `tests/search.mjs` (gramer aramasında "olumsuz" artık 3 bölüm buluyor; yeni dersin "Olumsuzluk" bölümü nedeniyle test güncellendi), `npm test`, check-grammar, sozluk, build-search-index, check-versions geçti.

## 2026-11-16 · Schreiben genişletme 6: telc A1 (Start Deutsch 1)

- **Format (resmî telc Start Deutsch 1 Übungstest 1, shop.telc.net'te ücretsiz):** Goethe A1 ile aynı (sınavı birlikte geliştirdiler).
  - Schreiben ~20 dk (Lesen + Schreiben toplam 45 dk). Teil 1: form, 5 eksik bilgi (bilgi başına 1 puan). Teil 2: kısa mesaj, 3 madde, her maddeye 1–2 cümle (~30 kelime), "passender Anfang und Gruß"; 10 puan (madde başına 3 + biçim 1).
  - Tek fark: telc'in örnek Teil 2 görevi bir kuruma (Touristeninformation) resmî yazı.
- **10 set (kararın: Goethe A1 konularını tekrarlamadan, günlük hayat ve aile birleşimi):**
  - Teil 1 (form, otomatik kontrol, yapay zekâ yok): Anmeldung in der Kita, Termin bei der Ausländerbehörde, Ein Konto eröffnen, Eine Wohnung mieten, Neu bei der Arbeit.
  - Teil 2 (kısa mesaj, yapay zekâ kontrollü): Kind krank: Kita (yarı resmî), Termin verschieben (Ausländerbehörde, resmî), Bankkarte verloren (resmî), Hilfe beim Umzug (arkadaşa du), Schicht tauschen (iş arkadaşına du). Örnek cevaplar 31–37 kelime.
- **Ödev ekranı:** A1'de Schreiben altında Goethe ve telc kısa mesajları (10 görev), "Sınav setleri" altında Goethe ve telc form setleri seçilebiliyor (sınav verisinden kendiliğinden geliyor; test eklendi).
- **Yapay zekâ:** Talimat değişmedi (A1 kuralları "A1" geçen görev adlarında zaten geçerli). Deneme metinleri: `tests/ai-deneme/telc-a1-teil2.json` (5 metin, 9 hata, biri hatasız).
- **Deneme (17 Kasım 01:30 Almanya saati, kota kuralına göre; Goethe A2 dalındaki son talimat ve kota koruması ile):** 9/9 hata bulundu, hatasız metinde yanlış alarm yok, okunamayan cevap yok. Kullanım 147 Neuron. Örnekler: Sie haben Fieber → Sie hat Fieber, Kannst du mich helfen? → Kannst du mir helfen?, Hallo/Tschüss → Sehr geehrte Damen und Herren / Mit freundlichen Grüßen. Goethe A2 PR'ı birleşince main bu dala tekrar alınacak (kota koruması ve son talimat main'e A2 ile geliyor; examsData ve app sürümleri yeniden kontrol edilecek).
- **Testler:** `node tests/schreiben.mjs` (21 yeni telc A1 kontrolü: liste, form 5/5 ve 0/5, dayanaklar, Teil 2 uzunluk sınırları, örnek cevap), `npm run test:schreiben` (ödev ekranı); 390/1440 açık/koyu, taşma yok.

## 2026-11-15 · Schreiben genişletme 5: Goethe A2

- **Format (resmî Goethe-Zertifikat A2 Modellsatz ve Übungssatz 01):** Schreiben iki Teil, toplam 30 dk.
  - Teil 1: arkadaşa SMS (du), 3 madde, 20–30 kelime. Teil 2: yarı resmî e-posta (Sie; şef, otel), 3 madde, 30–40 kelime.
  - Ölçütler: Aufgabenerfüllung (3 madde, uygun hitap düzeyi) ve Sprache. İstenen uzunluğun yarısının altı (Teil 1: 10, Teil 2: 15 kelime) 0 puan.
- **10 set (kararın: 5 + 5):**
  - Teil 1: Ich komme zu spät, Meine neue Wohnung, Ich bin krank, Hilfe beim Einkaufen, Danke für das Geschenk (örnek cevaplar 24–28 kelime).
  - Teil 2: Einladung vom Chef, Später im Hotel, Termin beim Arzt, Fahrrad kaufen, Deutschkurs wechseln (35–38 kelime).
- **Görev sayfası (kararların):** "Tahmini süre: 15 dk" ve altında "Gerçek sınavda iki Teil (SMS ve e-posta) için toplam 30 dakikan var." notu (`sharedMinutes`). 10/15 kelimenin altında "sınavda bu görev 0 puan alır" uyarısı (`words.zeroBelow`); göndermeyi engellemiyor. TR/DE/EN. `scripts/check-exams.mjs` Goethe A2 kurallarını denetliyor.
- **Ödev ekranı:** A2 için Goethe A2 ve DTZ yazma görevleri seçilebiliyor. Düzeltilen hata: DTZ'nin seviye kodu "A2-B1" olduğu için DTZ yazma görevleri ödev ekranında hiç çıkmıyordu; artık A2'de ve B1'de çıkıyor (B1: 27 görev).
- **Yapay zekâ (Worker değişti):**
  - Kısa bir A2 kuralı (sadece "Goethe A2 ·" görevleri): basit doğru cümleyi güzelleştirme, Konjunktiv II/Passiv/Genitiv önerme; weil/dass/wenn, Perfekt ve modal fiil hatalarını işaretle; SMS'te "Bis gleich!" ve özne düşmesi doğru.
  - İlk, uzun A2 bölümü DTZ'yi ("A2-B1") de etkileyip dtz-6'daki hatayı her turda kaçırttı; bölüm kısaltılınca 4/4 bulundu.
  - Açıklama alanı zorunlu yapıldı. Model bazen açıklamayı atlıyordu ve Worker açıklamasız maddeyi attığı için a1t2-3'teki du→Sie hatası kayboluyordu; du→Sie düzeltmesine Worker artık kendi açıklamasını ekliyor.
  - "…" ile kısaltılmış düzeltme yasak ("Ich komme erst … an" yerine tam cümle).
  - Okunamayan cevap: model bazen JSON'da `"erklaerung "` yazıp iki noktayı unutuyor. Worker bunu onarıyor; yine okunamazsa modeli bir kez daha soruyor (ücretsiz kotadan).
- **Deneme (gerçek Gemma 4, bütün sınavlar birlikte; 43 metin, 74 hata):**
  - Goethe A2 Teil 1 ve 2 (beşer metin, ikisinde hatasız metin): bütün turlarda 16/16, yanlış alarm yok.
  - Ara talimatlarla 9 tam tur: 69–72/74. Kaçanlar: dtz-6 (A2 bölümü yüzünden, düzeltildi), a1t2-3 (açıklamasız madde, düzeltildi), okunamayan cevaplar (düzeltildi), "an den Ausflug teilnehmen" (bilinen sınır).
  - **Son talimatla (bütün sınavlar, 43 metin, 74 hata): 73/74, yanlış alarm yok, okunamayan cevap yok.**
    - 15 Kasım (yarıda durdurulan tur): 34 metin, 48/48 (DTZ 16/16, Goethe A1 7/7, Goethe A2 16/16, Goethe B1 Teil 1'in ilk 4 metni 9/9). Önceki mesajımda bunu yanlışlıkla "51/51" ve "12/12" yazmıştım.
    - 17 Kasım 01:30 (Almanya saati, kota kuralına göre): kalan 16 metin, 25/26 (Goethe B1 Teil 1'in son metni 0/0, Teil 2 9/9, Teil 3 8/8, telc B1 8/9). Kaçan tek hata yine "an den Ausflug teilnehmen" (bilinen sınır). Kullanım: 503 Neuron.
  - **Kota:** 15 Kasım'da yaklaşık 580 model çağrısı yapıldı (çağrı başına 16–34 Neuron). Senin kontrolün (16 Kasım): plan "Free", Workers AI maliyeti $0; ücret çıkmadı.
- **Deneme kuralları (kararın, 16 Kasım):** Denemeler öğrencilerle aynı ücretsiz kotayı kullanıyor (günde 10.000 Neuron, gün UTC 00:00'da başlar).
  - Bir günde en fazla 2 tam tur ve en fazla 4.000 Neuron (öğrencilere en az 6.000 kalır).
  - Almanya saatiyle 01:00–07:00 arasında (19 Kasım'da kaldırıldı: deneme öğretmenin onayıyla gündüz).
  - `scripts/ai-deneme.mjs` çalışmadan önce o günün kayıtlı kullanımını ve bu çalıştırmanın tahminini (metin başına en az 35 Neuron) hesaplıyor; 4.000'i aşacaksa, o gün 2 tam tur çalıştıysa ya da saat aralık dışındaysa hiçbir istek göndermeden duruyor. Mantık `scripts/ai-deneme-kota.mjs`'te, testi `npm test`'te.
  - `--saat-disi` (19 Kasım'da kaldırıldı); tek tek metinler için `--ids`. Kullanım depoya girmeyen `.ai-deneme-kullanim.json`'a yazılıyor (sadece bu bilgisayarın denemeleri; öğrencilerin kullanımı Cloudflare panelinde). Kural AGENTS.md'ye de yazıldı.
- **Senin yapacakların (birleştirmeden sonra):** Worker'ı güncelle. Firestore kuralları değişmedi.

## 2026-11-16 · B2 gramer dersleri, PR 3: Partizip II, Genitivpräpositionen, je … desto (dal `claude/b2-dersler-2`)

- **Dersler (`data/b2-grammar.json`):** Partizip II (7 bölüm: oluşum + A1–A2 Perfekt kutusu, ayrılabilen/ayrılamayan/-ieren, edilgen ve bitmiş anlam, dört Kasus'ta çekim, Relativsatz → Partizip II + B1 Passiv kutusu, genişletilmiş gruplar, sık hatalar) · Präpositionen mit Genitiv (7 bölüm: Genitiv tekrarı + B1 kutusu, sebep/karşıtlık, zaman, yer, anstatt/anstelle/mittels, günlük dilde Dativ, sık hatalar) · je … desto (7 bölüm: yapı, Komparativ + A2 kutusu, fiil sırası, mehr/weniger, umso ve sıra değişimi, modal/dönüşlü/ayrılabilen fiiller, sık hatalar). Bölümler mevcut 20'şer paketle uyumlu.
- Üçü `grammar-legacy.json`'dan çıkarıldı; SEO metinleri; B2 kurs sayfası (TR/DE) ve seviye testi sonucu derslere bağlı (`placement.js` 9). Yeni kelime yok.
- **Test:** `tests/gramer-b2.mjs` (dört ders, 390/1440 açık/koyu), `tests/search.mjs`, check-grammar, check-versions geçti.


## 2026-11-16 · B2 gramer dersleri, PR 2: Passiv mit Modalverben, Nominalisierung, Partizip I (dal `claude/b2-dersler-1`)

- **Dersler (`data/b2-grammar.json`):** Passiv mit Modalverben (8 bölüm: temel kalıp + "B1'den hatırlatma" kutusu, modal fiil anlamları, aktif → Passiv, Dativ fiilleri ve öznesiz Passiv, Präteritum, Perfekt/Plusquamperfekt ve çift mastar, Futur ve hätte … werden müssen, sık hatalar) · Nominalisierung (8 bölüm: das + mastar, beim/zum/vom, der Kranke – ein Kranker, etwas/alles + sıfat, das Neue ve renkler, büyük-küçük harf, cümleden isim öbeğine, sık hatalar) · Partizip I (8 bölüm: oluşum, Partizip I/II farkı, sıfat çekimi, zarf kullanımı, genişletilmiş grup, Relativsatz dönüşümü + B1 kutusu, der Reisende, sık hatalar). Bölümler mevcut 20'şer paketle uyumlu.
- Üçü `grammar-legacy.json`'dan çıkarıldı; SEO metinleri; B2 kurs sayfası (TR/DE) ve seviye testi sonucu artık derslere bağlı (`placement.js` 8). Yeni kelime yok (dersler kelime listesi kullanmıyor).
- **Test:** `tests/gramer-b2.mjs` (dört ders, 390/1440 açık/koyu), `tests/search.mjs`, check-grammar, check-versions geçti.

## 2026-11-16 · B2 İleri Konnektoren: ders + 200 soru, konu "hazır" (dal `claude/b2-konnektoren`)

- **Paketler (`data/b2/konnektoren-b2.json`, 20 × 10 soru):** 1 Konnektortyp und Verbstellung · 2 wohingegen / während · 3 demgegenüber / hingegen / dagegen · 4 insofern (als) · 5 sofern / soweit · 6 indem / dadurch, dass · 7 obgleich / wenngleich · 8 zwar … aber / nichtsdestotrotz · 9 sodass / so …, dass · 10 folglich / infolgedessen · 11 es sei denn / vorausgesetzt, dass / angenommen, dass · 12 zumal / umso mehr, als · 13 je nachdem · 14 ohne dass / anstatt dass · 15 Welcher Konnektor passt? · 16 Sätze verbinden · 17 Satzbau · 18 Fehlerkorrektur · 19 Konnektoren in Sachtexten · 20 Master Challenge. Seçmeli sorular 3 seçenekli; her sorunun kendi TR/DE/EN açıklaması (bağlaç türü, özne, fiilin yeri, anlam ipucu). Pilot (1–5) öğretmen tarafından onaylandı; 4.2'de "in dieser Hinsicht" seçeneği "im Gegenteil" ile değiştirildi.
- **Ders:** `data/b2-grammar.json` → konnektoren-b2 (8 bölüm: üç bağlaç türü ve fiilin yeri + "B1'den hatırlatma: iki parçalı bağlaçlar" kutusu, karşıtlık, insofern/sofern/soweit, es sei denn/vorausgesetzt/angenommen, indem/ohne/anstatt, taviz ve zumal, sonuç ve je nachdem, sık hatalar). `grammar-legacy.json`'dan çıkarıldı; SEO metni; B2 kurs sayfası (TR/DE) bağlantısı. Katalogda "ready", yeni açıklama; arama dizini 876 paket. Sürüm: `grammar.js` 23 (catalog `?v=8`).
- **Tek doğru cevap:** Seçmeli sorularda yanlış seçenekler ya fiil sırasını bozuyor ya da anlamca uymuyor; aynı boşluğa iki bağlacın uyabildiği durumlarda (soweit/sofern, insofern/insoweit, hingegen/dagegen, obgleich/wenngleich) soru yazılı yapıldı ve hepsi kabul ediliyor (öğretmen onayladı). "Insofern …?" yankı sorusu riski olan soru dolaylı soruya (klären, inwiefern) çevrildi.
- **Kelime listesi:** Pilotun 20 kelimesi öğretmen onayıyla "kontrol edildi". 6–20. paketlerde 22 yeni isim eklendi ve öğretmen onayıyla hepsi "kontrol edildi" (Stadtrand anlamı "şehrin kenarı, şehrin dış mahalleleri" olarak düzeltildi). Öğretmen düzeltmesi: 15.5 artık iki sebepli bir zumal cümlesi (weil … , zumal …). Öğretmenin isteğiyle (onaylandı) artık yalnızca kontrol edilmiş kelimeler gösteriliyor (`js/quiz.js` → vocabHtml; önceden "emin değilim" olmayan kelimeler kontrol beklemeden görünüyordu). Mevcut 1249 kelimenin hepsi kontrol edilmiş olduğu için görünen listeler değişmedi. AGENTS.md ve `scripts/sozluk.mjs` açıklamaları buna göre güncellendi. Sürümler: `quiz.js` 32, `sozluk.json?v=2`.
- **Test:** yeni `tests/alistirma-b2-yeni.mjs` (200 sorunun hepsi tarayıcıda: her paketin ilk seçmeli ve ilk yazılı sorusu yanlış, yazılı Enter ile, kendi açıklaması; diğerleri doğru cevapla kabul; kelime listesinde yalnızca kontrol edilmiş kelimeler; DE/EN açıklama; 390/1440 açık/koyu taşma). `tests/vocab.mjs` yeni kurala göre güncellendi ve geçti. `tests/gramer-b2.mjs` (iki ders), `tests/search.mjs`, `npm test`, sozluk --check, check-grammar, build-search-index --check, check-versions geçti.

## 2026-11-16 · Seviye testi testi: gizlilik tarihi

- `npm run test:placement` main'de 6 hata veriyordu: gizlilik sayfasının tarihi 12 Kasım 2026'ya güncellenmiş, test (`tests/seviye-testi/placement.mjs`) hâlâ 11 Kasım'ı bekliyordu (TR/DE/EN × 2 ekran). Beklenen tarih güncellendi; test geçiyor. Gizlilik metni bir daha güncellenirse bu satırlar da güncellenmeli.

## 2026-11-16 · B2 gramer dersleri, pilot: B2 seviyesi açıldı + Konjunktiv I dersi

- **Plan (onaylandı):** B2'nin 10 konusu için ders; hazırlanmakta olan 3 konu (İleri Konnektoren, Funktionsverbgefüge, Adjektivdeklination vertieft) için ders + 20 paket × 10 soru. Sıra: bu pilot → Passiv mit Modalverben, Nominalisierung, Partizip I dersleri → Partizip II, Genitivpräpositionen, je … desto dersleri → her yeni konu ayrı PR. Sonra B2 seviye sonu sınavı planı. Öğretmenin değişikliği: Konnektoren paket 11 = es sei denn / vorausgesetzt, dass / angenommen, dass; paket 12 = zumal / umso mehr, als; weder … noch ve benzerleri derste yalnızca kısa "B1'den hatırlatma" kutusunda.
- **Ders:** `data/b2-grammar.json` → Konjunktiv I (9 bölüm: aktarma, kök + -e, sein ve yedek biçim kuralı, modal fiiller, werde + mastar, geçmiş, ob/W-soruları ve solle/möge, zamir-zaman-fiil sırası, Türk öğrencilerin sık hataları; 5 maddelik kısa tekrar, kendini kontrol, 3 SSS). `data/grammar-index.json`'a B2 eklendi; `data/grammar-legacy.json`'dan konjunktiv-i çıkarıldı (liste sadece küçülüyor). SEO metni `data/grammar-seo.json`.
- **Statik sayfalar:** `/almanca-gramer/b2/` ve `/almanca-gramer/b2/konjunktiv-i/`; sitemap otomatik (gramer tarihi 2026-11-16). Gramer ana sayfası artık "A1–B2". B2 dersleri B2 kurs sayfasına bağlı (`scripts/grammar-pages.mjs` → COURSE).
- **Şablon (`js/a1-lessons.js`):** (1) Benzer konular başka seviyedeki dersi gösterebilir: `"related": ["B1/indirekte-fragen"]` (seviye etiketiyle, gerçek sayfa bağlantısı); `scripts/check-grammar.mjs` bunları da denetler. (2) Bölümde isteğe bağlı hatırlatma kutusu: `"box": {"title", "paragraphs"}` (`.a1-box`, `css/a1-lessons.css`, açık/koyu tema token'larıyla).
- **Yönlendirme:** `#grammar/B2/...` adresleri artık statik B2 sayfalarına gidiyor (`js/legacy-hash.js`, `js/app.js` → baGrammarUrl). Dersi henüz olmayan B2 konularına sitede `#grammar/B2/<konu>` bağlantısı yok (kartlar "hazırlanıyor" gösteriyor, "Konuyu çalış" yalnızca dersi olan konularda çıkıyor).
- **İç bağlantılar:** B2 kurs sayfası (TR, DE) Konjunktiv I satırı derse gidiyor; seviye testi sonucunda Konjunktiv I artık derse bağlı (`js/placement.js`).
- **Sürümler:** `a1-lessons.js` 20, `a1-lessons.css` 9, `grammar.js` 22, `app.js` 51, `legacy-hash.js` 2, `placement.js` 7; ders verisi `?v=7`, grammar-index `?v=3`.
- **Test:** yeni `tests/gramer-b2.mjs` (bütün B2 dersleri: bölümler, kutu, benzer konular ve sayfaların açılması, alıştırmaya geçiş, `#grammar/B2/<ders>/3` derin bağlantısı, B2 sekmesi, seviye sayfası, sitemap, "Konuyu çalış", 390/1440 px açık/koyu taşma + ekran görüntüsü). check-grammar, check-versions, build-search-index --check, check-html-escape, `tests/search.mjs`, `npm test` geçti.
- **Bilinen (bu işten bağımsız):** `npm run test:placement` main'de de 6 adımda düşüyor: gizlilik sayfasının tarihi 12 Kasım'a güncellenmiş, test 11 Kasım bekliyor.

## 2026-11-16 · Öğretmen takvimi: Google Calendar bağlantısı yenilemede korunuyor

- **Sorun:** Erişim belirteci (access token, ~1 saat) yalnızca bellekteydi; sayfa yenilenince bağlantı kayboluyordu.
- **Şimdi (`js/account/calendar.js`):** Belirteç süresi dolana kadar sessionStorage'da (`baGcalSession`; sekme kapanınca silinir), yalnızca öğretmen sayfalarında (`/ogretmen*.html`) saklanır ve geri yüklenir. Hiçbir sunucuya gönderilmez (yalnızca Google Calendar API'ye), loglanmaz. localStorage'da yalnızca "daha önce bağlandı" işareti (`baGcalConnected`), belirteç değil.
- **Otomatik yenileme:** Süre dolmuşsa ya da yeni sekmedeyse bir takvim işleminde (ders ekleme/taşıma/iptal, "Tekrar dene", katılımcı güncelleme) öğretmenin tıklamasıyla `requestAccessToken({ prompt: '' })` sessizce yeniler. Google 401 dönerse belirteç silinir, bir sonraki işlemde yenilenir.
- **Rozet:** "Google Calendar bağlı (yaklaşık N dk)" · "Bağlantı süresi doldu, bir sonraki işlemde otomatik yenilenecek" (düğme: "Şimdi yenile") · "Google Calendar bağlı değil". Yarım dakikada bir güncellenir.
- **Bağlantıyı kes:** Belirteci Google'dan iptal eder (`https://oauth2.googleapis.com/revoke`, CSP'ye eklendi) ve sessionStorage + işareti siler. Öğretmen çıkış yapınca da belirteç ve işaret silinir.
- **Test:** `tests/takvim-baglanti.mjs` (sahte takvim: bağlan → yenile → hâlâ bağlı; süre dolunca rozet ve ders eklerken otomatik yenileme; bağlantıyı kes; yeni sekme; çıkış; 390/1440 açık/koyu). `tests/csp.mjs` gerçek kod yolunda yenileme ve iptal isteğini sınar. Sürümler: `teacher-calendar.js` 2, `teacher.js` 7, `teacher-assign.js` 3, `teacher-student.js` 5.
- **Karar bekliyor:** Kalıcı bağlantı (Cloudflare Worker'da refresh token) kodlanmadı; artı/eksi notu PR açıklamasında.

## 2026-11-16 · Dil sürümleri, Aşama 2 / PR 4: SSS (DE/EN) – Aşama 2 tamamlandı

- **Yeni sayfalar:** `/de/faq/` ("Sie"; ayrıca "Schule und Eltern" bölümü) ve `/en/faq/`. FAQPage şeması `<details>` bloklarından otomatik. `/sss/`'e hreflang eklendi.
- **Temizlik:** `js/app.js` → `langNoteTarget` içinde artık çalışmayan İletişim satırı kaldırıldı. Sürüm: `app.js` 50 (Giriş bağlantısı PR'ından sonra).
- **Test:** `tests/dil-secimi.mjs` – "karşılığı olmayan Türkçe sayfa" senaryoları artık 404 sayfasını kullanıyor; /sss/ → /de/faq/ notu ve iki yeni sayfada 390 px taşma eklendi.
- **Aşama 2 sonucu – üç dilde olan sayfalar (12):** online ders, özel ders, grup dersi, sınav hazırlık, A1, A2, B1, B2, Hakkımda, İletişim, SSS. **Sadece Türkçe kalanlar:** 45 gramer dersi, blog (ana sayfa ve 6 yazı), Almanca alfabe oyunu (bilerek ertelendi), 404; ana sayfa (`/`) tek adres, içerik dil düğmesiyle JavaScript ile değişiyor. Impressum iki dilli (DE + TR).

## 2026-11-16 · Menüdeki "Giriş" bağlantısı her sayfada görünür

- **Bağlantı (#navAccount):** "Quiet launch" gizlemesi kaldırıldı; üretilen bütün sayfalarda (TR/DE/EN), ana sayfada ve elle yazılmış sayfalarda görünür, mobil menüde de.
- **Yazı:** Ziyaretçide "Giriş / Anmelden / Sign in". Daha önce giriş yapmış öğrencide "Panelim", öğretmende "Öğretmen paneli". `js/app.js` → `accountNav` bunu yalnızca tarayıcıdaki ipucundan (`baAccount`) okur; adresler mutlak (`/panel.html`, `/ogretmen.html`), /de/ ve /en/ altında da çalışır. Ana sayfada `js/account/session.js` durumu Firebase ile ayrıca doğrulamaya devam ediyor.
- **Firebase:** Ziyaretçide yine yalnızca giriş/kayıt sayfası açılınca yükleniyor. (Öğretmenin `/yonetim/yorumlar/` sayfası giriş gerektirdiği için Firebase'i zaten kendisi yüklüyordu; değişmedi.)
- **Menü sığması:** Bağlantı eklenince Almanca menü masaüstünde taşıyordu. Almanca menü etiketleri kısaltıldı ("Unterricht", "Prüfungen"; sayfa başlıkları değişmedi), masaüstü menü aralıkları `css/base.css`'te yeniden ayarlandı; TR/DE/EN, ziyaretçi/öğretmen, 1024–1700 px'te taşma yok.
- **Test:** `tests/giris-baglantisi.mjs` (görünürlük, dil, rol, mobil menü, Firebase isteği yok, masaüstü menü taşması). `tests/hesap-notu.mjs` artık bağlantının görünür olmasını bekliyor. Sürümler: `app.js` 49, `base.css` 14.
- **Bilinen (bu işten bağımsız):** `tests/schreiben-account.mjs` main'de de ara sıra "kaydedildi notu" adımında düşüyor (yapay zekâ servisine erişilemeyen ortamda zamanlama); CI'da çalışmıyor.

## 2026-11-16 · Dil sürümleri, Aşama 2 / PR 3: A1–B2 kurs sayfaları (DE/EN)

- **Yeni sayfalar:** `/de/deutschkurs-a1/` … `/de/deutschkurs-b2/`, `/en/german-course-a1/` … `/en/german-course-b2/` (8 sayfa). Türkçe sayfalar değişmedi; hreflang ve sitemap otomatik.
- **Seviye kartları:** `/de/online-deutschunterricht/` ve `/en/online-german-lessons/` sayfasındaki A1–B2 kartları artık kurs sayfalarına bağlı.
- **İçerik:** Almanca sürümde gramer konuları Türkçe anlatımlara bağlanır ("auf Türkisch" notuyla); A1'de Türkiye'deki eş için Familiennachzug bağlamı. İngilizce sürümde gramer anlatımları Türkçe olduğu için konu listeleri bağlantısız. Resmî şartlar için her yerde "ilgili kurumdan kontrol et" uyarısı korundu.
- **Düzeltme:** Alıştırma açıklamaları Türkçe; İngilizce sayfalardaki "every answer comes with an explanation" ifadeleri ve Almanca sayfalardaki ilgili cümleler buna göre düzeltildi.
- **Şema:** `course()` dile göre `inLanguage` ve konu adı alıyor.
- **Hesap ekranı:** Giriş/kayıt notunun Almancası "du" ile (hesap alanının geri kalanı ve onay hatırlatması gibi). Sürümler: `app.js` 48, `i18n-boot.js` 3.
- **Sırada:** PR 4 – SSS (/de/faq/, /en/faq/).

## 2026-11-16 · Dil sürümleri, Aşama 2 / PR 2: ders sayfaları (DE/EN)

- **Yeni sayfalar:** `/de/online-deutschunterricht/`, `/de/deutsch-einzelunterricht/`, `/de/deutsch-gruppenkurs/`, `/de/pruefungsvorbereitung-deutsch/`, `/en/online-german-lessons/`, `/en/private-german-lessons/`, `/en/german-group-lessons/`, `/en/german-exam-preparation/`. Türkçe karşılıkları değişmedi; hreflang ve sitemap otomatik.
- **İçerik:** Türkçe sayfadaki bilgiler (50 dk, Zoom/Google Meet, grup en fazla 6 kişi, ilk ders ücretsiz, 24 saat iptal kuralı, sınav listesi) korundu. Almanca sürümde okul desteği ve Türkçe açıklama öne çıkıyor ("Sie"); İngilizce sürümde açıklamalar İngilizce. Seviye kartları (A1–B2) PR 3'e kadar bağlantısız; gramer anlatımlarına yalnızca Almanca sayfalardan "auf Türkisch" notuyla bağlantı var.
- **Şema:** `service()` artık dile göre iletişim adresi ve `inLanguage` alıyor.
- **Düzeltme:** `build-pages --check`'teki "Türkçe adresle bağlantı" kontrolü artık yalnızca elle yazılan içeriği tarıyor (alt bilgi sayılmıyor).
- **Test:** `tests/dil-secimi.mjs` genişletildi (ders sayfalarında menü, sayfa yolu, alt bilgi, dil düğmesiyle geçiş, 390 px taşma). Sürüm: `app.js` 47.
- **Sırada:** PR 3 – A1–B2 kurs sayfaları; ardından PR 4 – SSS.

## 2026-11-16 · Giriş ve kayıt: "hesaplar yalnızca öğrencilerim için" notu

- **giris.html, kayit.html:** Formun üstünde sade bir kutu (solda vurgu çizgisi, `.acc-notice`). Metin TR/DE/EN (`js/account/i18n.js` → `accOnlyStudents…`); "iletişime geç" seçilen dilin iletişim sayfasına gider (/iletisim/, /de/kontakt/, /en/contact/; `js/app.js` → `localizeLinks`).
- **Panel, onay bekleyen hesap:** "Öğretmenin kaydını onaylayınca giriş yapabileceksin." (`panelPendingReminder`, `#stateNote`).
- Menüdeki "Giriş" bağlantısı genel sayfalarda gizli kalıyor (değiştirilmedi).
- **Test:** `tests/hesap-notu.mjs` (emülatörle; not metni ve bağlantısı her dilde, formun üstünde, panel hatırlatması, 390/1440 açık/koyu taşma). Sürümler: `account.css` 8, `i18n-boot.js` 2, `student.js` 5.

## 2026-11-16 · Dil sürümleri, Aşama 2 / PR 1: altyapı + Kontakt + Über mich

- **Yeni sayfalar:** `/de/kontakt/`, `/de/ueber-mich/` (hedef kitle: Almanya'da büyüyen Türk kökenli öğrenciler ve veliler, Almanya'ya sonradan gelenler; "Sie"), `/en/contact/`, `/en/about/` (İngilizce konuşan öğrenciler). Birebir çeviri değil; Türkçe sayfa değişince bunlar da gözden geçirilmeli.
- **Kayıt:** `scripts/site-pages.mjs` → `lang` ve `group` (aynı grup = aynı sayfanın dil sürümleri; tr, de, en hepsi zorunlu). Türkçe adresler değişmedi.
- **Üretilen:** hreflang (tr, de, en, x-default = Türkçe), kendi canonical'ı, `og:locale` + `og:locale:alternate`, şemada `inLanguage`, sitemap. Almanca/İngilizce sayfaların menüsü, alt bilgisi ve sayfa yolu doğrudan o dilde yazılır; metinler tek kaynaktan, `js/app.js` → `translations`.
- **Dil düğmesi:** Sürümü olan sayfada aynı sayfanın o dildeki sürümüne gider; yoksa sayfada kalır ve Aşama 1 notu çıkar. DE seçiliyken Türkçe sürümü olan sayfaya gelen kullanıcı yönlendirilmez; "Diese Seite gibt es auch auf Deutsch" notu çıkar. `/de/…` açılınca seçim `de` olur.
- **Site içi bağlantılar:** Seçilen dil DE/EN ise "İletişim", "Hakkımda", "Ücretsiz bilgi al" gibi bağlantılar JavaScript ile o dilin sürümüne gider (Google'ın gördüğü HTML değişmez). Liste `js/app.js` → `BA_ALTS`, `build-pages.mjs` üretir; değişince app.js sürümü artırılmalı.
- **Kontroller (`build-pages --check`):** eksik dil sürümü, yanlış `<html lang>`, Almanca/İngilizce içerikte o dilde sürümü olan sayfaya Türkçe adresle bağlantı.
- **İletişim formu:** Sayfa kendi mesajlarını `data-msg-*` ile verir ("Sie"); e-posta konusuna sayfa dili eklenir: "(DE)", "(EN)".
- **Test:** `node tests/dil-secimi.mjs` genişletildi (sürümler arası geçiş, notlar, bağlantılar, DE form gönderimi). Sürüm: `app.js` 46 (Impressum ile birlikte).
- **Sırada:** PR 2 – Online-Unterricht, Einzelunterricht, Gruppenkurs, Prüfungsvorbereitung.

## 2026-11-16 · Impressum (künye) sayfası

- **Sayfa:** `/impressum/` (Almanca yasal metin + Türkçe çeviri, tek sayfa). Arama motorlarında listelenmez (`noindex`), sitemap'e girmez. Bağlantı her sayfanın alt bilgisinde "Yasal bilgiler" bölümünde: TR "Künye (Impressum)", DE "Impressum", EN "Legal notice (Impressum)".
- **İçerik:** § 5 DDG bilgileri, iletişim, vergi numaraları (varsa), § 18 Abs. 2 MStV sorumlu kişi, tüketici hakem kurulu açıklaması. AB çevrim içi uyuşmazlık platformu (OS-Plattform) Temmuz 2025'te kapandığı için ona bağlantı yok.
- **Bilgiler:** Ad, adres (Neuss), e-posta ve iletişim formu. Telefon, USt-IdNr. ve W-IdNr. verilmedi; bölümleri kaldırıldı (eklenirse iki dile de yazılmalı).
- **Koruma:** Köşeli parantezli yer tutucu kalırsa `node scripts/build-pages.mjs --check` hata veriyor (`noPlaceholders`).
- Sürüm: `app.js` 45.

## 2026-11-16 · Giriş, kayıt ve panel: çeviriler Firebase'den bağımsız

- **Sorun:** Bu üç sayfanın DE/EN metinleri (`js/account/i18n.js`) Firebase ile aynı modül zincirinde yükleniyordu. Firebase yüklenemezse (reklam engelleyici, kötü bağlantı) zincir hiç çalışmıyor, sayfa seçilen dil yerine Türkçe kalıyordu.
- **Şimdi:** Yeni `js/account/i18n-boot.js` sadece metinleri yükler; `giris.html`, `kayit.html`, `panel.html` onu ana modülden önce ayrıca yükler. Firebase yüklenemese de metinler seçilen dilde görünür.
- **Test:** `node tests/hesap-ceviri.mjs` (dış istekler engelliyken DE/EN/TR başlıkları).
- **Bilinen:** Firebase hiç yüklenemezse panel "Wird geladen…" durumunda kalıyor (artık doğru dilde). Hata mesajı göstermek ayrı bir iş.

## 2026-11-16 · Dil seçimi, Aşama 1: sabit Türkçe sayfalarda not ve çalışan dil düğmesi

- **Sorun:** 4–5 Kasım SEO çalışmasıyla gelen statik sayfalarda (`data-ba-fixed-lang="tr"`: 12 menü/kurs sayfası, 45 gramer dersi, blog, 404) dil düğmesi yoktu ve menü Türkçeye dönüyordu. Kayıtlı seçim (`baLang`) silinmiyordu ama ana sayfaya dönünce dil yeniden değişiyordu; "dil kayboluyor" gibi görünüyordu. PR #29 bu sayfalardan önce yapıldığı için bunu kapsamıyordu.
- **Şimdi:** Dil düğmesi bütün statik sayfalarda (öğretmenin `/yonetim/yorumlar/` sayfası hariç). Seçim her sayfada kaydediliyor. Menü, alt bilgi ve "Ücretsiz bilgi al" seçilen dilde; sayfa içeriği (iletişim formu ve yorum formu dahil) Türkçe kalıyor; `<html lang="tr">` değişmiyor, ortak parçalara kendi `lang` değeri veriliyor.
- **Not:** DE/EN seçilince menünün altında "Diese Seite gibt es vorerst nur auf Türkisch." / "This page is currently only available in Turkish." Bağlantı: sınav hazırlık → `/#exams`, gramer dersleri → `/#exercises`, kurs sayfaları, Hakkımda, SSS, 404 → ana sayfa; iletişimde "bize Almanca/İngilizce yazabilirsin"; blog ve alfabe oyununda sadece not. Not JavaScript ile ekleniyor (Google'ın gördüğü HTML'de yok). × ile kapatılınca o dil için oturum boyunca çıkmıyor; başka dil seçilince yeniden çıkıyor.
- **Ana sayfa alt bilgisi** de artık çevriliyor (grup başlıkları ve bağlantılar Türkçe kalıyordu).
- `window.BA.lang` sayfa içeriğinin dilini, yeni `window.BA.uiLang` seçilen dili verir.
- **Test:** `node tests/dil-secimi.mjs` (DE seç → statik sayfa → EN → TR → geri dön; not bağlantıları; kapatma; yönetim sayfası; 390 px taşma). Sürümler: `app.js` 44, `base.css` 13.
- **Sırada:** Giriş/kayıt/panel çevirilerinin Firebase yüklenemediğinde de uygulanması (ayrı PR); sonra Aşama 2 (12 sayfanın `/de/` ve `/en/` sürümleri) için plan.

## 2026-11-14 · Schreiben genişletme 4: DTZ (Deutsch-Test für Zuwanderer)

- **Format (resmî: g.a.s.t. Übungssatz 1 ve 2, Ekim 2026; g.a.s.t. "DTZ auf einen Blick" ve öğretmen SSS'si):** Schreiben 30 dk, 20 puan (B1 15–20, A2 7–14).
  - Tek görev; sınavda iki seçenekten biri seçiliyor (Aufgabe A ya da B).
  - Yarı resmî ya da resmî e-posta/mektup; gayriresmî kişisel mektup sorulmuyor. Kısa durum + 4 madde, sıra serbest.
  - Hitap ve selam zorunlu; Betreff, tarih, adres istenmiyor. Kelime sınırı yok ("Schreiben Sie möglichst viel"); 40 kelimenin altında B1 neredeyse imkânsız.
  - Ölçütler: Inhalt, Kommunikative Gestaltung, Ausdruck, Korrektheit. Maddeleri numaralamak ya da "her maddeye bir cümle" yazmak puan düşürüyor.
- **6 set (kararın: 6 ayrı görev):** Die Heizung funktioniert nicht (ev sahibi), Elternabend in der Schule (öğretmen), Schwimmkurs für Ihre Tochter (spor kulübü), Falsche Lieferung (firma), Ein freier Tag (şef), Geburtstagsfeier im Haus (komşu).
  - Örnek cevaplar 91–102 kelime, hitapla başlıyor, Betreff yok.
  - Kontrol listesinde (kararın): "Maddeleri numaralamadım ve her maddeye tek cümle yazıp geçmedim; metnim bağlantılı." `scripts/check-exams.mjs` DTZ setlerinde bunu zorunlu tutuyor.
- **Görev sayfası:**
  - "Gerçek sınavda iki görevden (Aufgabe A ya da B) birini seçersin; burada her görev ayrı bir alıştırmadır." notu (`examChoice`).
  - "Önerilen uzunluk: yaklaşık 80 kelime (resmî sınır yok)"; sayaç 60–120 arasını iyi sayıyor.
  - 40 kelimenin altında "B1 için çok kısa" uyarısı (`words.veryShort`); göndermeyi engellemiyor. TR/DE/EN.
- **Yapay zekâ talimatı (Worker değişti):**
  - DTZ: Betreff yoksa hata sayılmıyor, eklenmesi önerilmiyor; komşuya ya da iş arkadaşına baştan sona du ile yazmak hata değil, kuruma ve firmaya du hata.
  - Bütün metin türleri: Du/Dich/Dir büyük ya da küçük yazılabilir. Sadece bu harfi değiştiren öneri Worker'da kesin kuralla atılıyor.
  - Deneme sırasında eklenen genel kurallar: soru kelimeli sorularda fiil 2. sırada; isim kein ile olumsuz yapılır ("keine Lampe"); her dass/weil/wenn/ob cümlesi tek tek kontrol edilir ve açıklamada doğru bağlaç söylenir; özel isimlerde iyelik -s'si kesme işaretsiz (Emres Noten).
- **Deneme (8 DTZ metni, 16 hata; gerçek Gemma 4):**
  - İlk tam tur: 15/16 gibi görünen sonuçta bir yanlış kural çıktı ("Dich → dich") ve dass cümlesindeki fiil yeri kaçtı. Neden: "Du büyük yazılabilir, asla dokunma" kuralı o cümledeki asıl hatayı da bastırıyordu.
  - Kural yeniden yazıldıktan sonra: art arda 5 turun hepsinde 16/16. Bunların birinde tek yanlış alarm çıktı ("Emres Noten" için kesme işareti); kural eklendi, son 3 turda yanlış alarm yok.
  - Betreff'siz metin, Betreff'li metin, büyük harfli Du ve hatasız metin hata sayılmadı.
- **Regresyon (bütün sınavlar birlikte, gerçek Gemma 4):** Goethe B1 Teil 1, 2, 3, Goethe A1 Teil 2 ve telc B1 için beşer metin yazıldı (her birinde en az biri hatasız). Toplam 33 metin, 58 kasıtlı hata.
  - main'deki eski talimat aynı metinlerde: 54/59 hata, 2 yanlış alarm (ölçüm, iki belirsiz deneme maddesi düzeltilmeden önce yapıldı).
  - Bu PR'daki son talimat: art arda 3 turda 57/58 hata, yanlış alarm yok. Yani gerileme yok, iyileşme var.
  - Kaçan tek hata üç turda da aynı: "Ich nehme gern an den Ausflug teil" (teilnehmen an + Dativ, fiil ayrılmış). Talimata kural ve örnek eklendi ama model bu cümlede yine görmüyor; "an die Besprechung teilnehmen" ise bulunuyor. Bilinen sınır.
  - Model turdan tura biraz farklı cevap veriyor (ara turlarda 55–58 arası sonuçlar ve tek tük yanlış alarm görüldü). Bunun için eklenenler: sabit edatlı fiiller listesi; "Dann/Deshalb + fiil" kuralı; "doğru cümleye kelime ekleme"; "her maddede sadece hatalı kısım".
  - Worker'da iki yeni kesin kural: açıklamasında "hata değildir / hata sayılmaz" diyen madde atılıyor; model hitaptan sonraki satırı başka bir hata için düzeltip büyük harfi bıraktıysa aynı maddenin düzeltmesi küçük harfle başlatılıyor.
- **Kural (bundan sonra):** Talimat ya da `cleanResult` her değiştiğinde `node scripts/ai-deneme.mjs` ad vermeden çalıştırılır; bütün sınavların metinleri birlikte denenir. Metinler `tests/ai-deneme/` altında: `dtz`, `goethe-a1-teil2`, `goethe-b1-teil1`, `goethe-b1-teil2`, `goethe-b1-teil3`, `telc-b1`. Token depoya yazılmaz.
- **Öğretmen paneli:** Mod seçim kutusunun altındaki "null" yazısı düzeltildi (Worker adresi kayıtlıyken boş öğe yazıya dönüşüyordu).
- **Testler:** `npm test` (Worker testleri 24), `node tests/schreiben.mjs` (20 yeni DTZ kontrolü), `test:schreiben`, `test:schreiben-ai`, `test:csp`; 390/1440 açık/koyu, taşma yok.
- **Senin yapacakların (birleştirmeden sonra):**
  1. Worker'ı Cloudflare'de güncelle. Firestore kuralları değişmedi.
  2. Deneme token'ını sil (21.11.2026'ya kadar geçerli).
- **Sıradaki:** Goethe A2 → Goethe B2 Schreiben; sonra e-posta (madde 9), sonra Sprechen (madde 8). (19 Kasım: Schreiben tamamlandı, yukarıdaki kapanış girişine bak.)

## 2026-11-14 · Schreiben: öğrenci geri bildirimi hemen görüyor ("Anında göster" varsayılan)

- **Ne değişti:** Yapay zekâ geri bildirimi artık öğretmen onayını beklemeden, gönderdikten birkaç saniye sonra aynı görev sayfasında görünüyor.
  - Hatalı yerler metnin içinde işaretli; işarete tıklayınca (ya da Enter) Türkçe açıklaması öne çıkıyor. Altında düzeltilmiş metin, ardından örnek cevap.
  - Kontrol sürerken "Yapay zekâ kontrol ediyor…" göstergesi var; örnek cevap kontrol bitince açılıyor.
  - Etiket: "Yapay zekâ geri bildirimi – nadiren hata yapabilir" (TR/DE/EN). Geçmiş geri bildirimler öğrenci panelinde duruyor.
- **"Bu açıklama yanlış görünüyor":** Her maddenin altında. Basınca madde numarası yazıya kaydediliyor (`aiFlags`) ve öğretmen paneline düşüyor.
  - Öğretmen öğrenci sayfasında işaretli maddeyi görüyor, düzeltiyor ya da çıkarıyor, not yazıyor.
  - Öğrenci düzeltilen maddede "Öğretmenin düzeltti" etiketini, çıkarılan maddeleri ve notu görüyor (karar 2).
- **Öğretmen sayacı:** Artık sadece (1) işaretlenen maddeleri ve (2) yapay zekânın kontrol edemediği yazıları sayıyor. Kontrol edilmiş yazılar "Yapay zekâ kontrol etti" rozetiyle kapalı duruyor; açıp not eklenebiliyor.
  - Kontrol edilemeyen yazıda neden yazıyor: yapay zekâ onayı yok / günlük sınır dolmuştu / servis hatası (`aiSkip`, Worker yazar).
- **Düzeltilmiş hâl (karar 3):** "Düzeltilmiş hâlini yaz" yeni bir yazı kaydediyor (`revisionOf`), günlük 10 yazı ve günlük 3 yapay zekâ kontrolü sınırına dahil. Panelde "2. deneme" olarak ilk yazının altında.
  - Sınır dolunca: "Bugünkü yapay zekâ kontrolün bitti (günde 3 metin), yarın tekrar dene; metnin öğretmenine iletildi."
- **16 yaş altı (karar 1):** Veli yapay zekâ onayına sürüm eklendi (`aiConsent.version`). Sürüm 2 = yeni form ("geri bildirim doğrudan gösterilir").
  - Onay eski formla alınmışsa sonuç, mod ne olursa olsun taslak olarak öğretmene gidiyor (Worker + kural). Öğrenci sayfasında uyarı ve "Veli yeni formu onayladı: kaydet" var.
  - Onay hiç yoksa yapay zekâ çalışmıyor; akış eskisi gibi (kontrol listesi + örnek cevap + öğretmen).
- **Modlar:** Varsayılan "Anında göster"; "Taslak" ve "Kapalı" öğretmen panelinde duruyor.
- **Worker (değişti):** Sonucu cevabında döndürüyor; `aiSkip` yazıyor; onay sürümüne bakıyor. Model, sınırlar ve yapay zekâya giden veri (metin + görev adı + metin türü) aynı.
- **Firestore kuralları (değişti):** `revisionOf`, `aiFlags` + `aiFlaggedAt` (öğrenci sadece ekler; öğretmen yazdıktan sonra ekleyemez), `aiSkip` (sadece yapay zekâ hesabı, bir kez), 16 yaş altında `aiFeedback` için onay sürümü 2, taslak "Anında göster" modunda da yazılabiliyor. Yeni koleksiyon yok.
- **Yeni dosyalar:** `js/account/writing-feedback.js` (görev sayfası ve panel aynı görünümü kullanır; sadece giriş yapmış öğrencide yüklenir), `css/writing-feedback.css`.
- **Gizlilik metni (TR/DE/EN, 6a) ve veli onay formu (TR/DE, 3a):** geri bildirimin öğretmen onayı olmadan doğrudan gösterildiği, "yanlış görünüyor" bildirimi, kontrol yapılamazsa akış, düzeltilmiş hâl, eski formla verilmiş onay. Hukuki kontrol senin sorumluluğunda (form hâlâ "taslak" notu taşıyor).
- **Testler:** `npm test` (kural testleri: işaretleme, `aiSkip`, `revisionOf`, onay sürümü; Worker testleri 20), `npm run test:schreiben-ai` (uçtan uca: gönder → aynı sayfada geri bildirim → "yanlış görünüyor" öğretmen panelinde → öğretmen düzeltir → düzeltilmiş hâl → sınır mesajı → 16 yaş altı eski onay/onaysız → ziyaretçide Firebase yüklenmez), 390/1440 açık/koyu, taşma yok.
- **Senin yapacakların (birleştirmeden sonra, bu sırayla):**
  1. Firestore kurallarını yayınla.
  2. Worker'ı Cloudflare'de güncelle (`docs/yapay-zeka-kurulum.md`, "Kod değişirse").
  3. Öğretmen panelinde modu **Anında göster** yap (sende "Taslak" kayıtlı; kendiliğinden değişmez).
  4. 16 yaş altı öğrencilerin velilerine yeni formu gönder; onaylayanları öğrenci sayfasında kaydet.

## 2026-11-12 · Schreiben genişletme 3: telc Deutsch B1

- **Format (resmî telc Deutsch B1 · Zertifikat Deutsch, Übungstest 1):** Schriftlicher Ausdruck 30 dk, 45 puan (%15).
  - Görev: arkadaştan ya da tanıdık birinden gelen e-postaya gayriresmî veya yarı resmî cevap; 4 madde (Leitpunkt), sırayı öğrenci seçiyor.
  - Betreff, hitap, giriş ve kapanış isteniyor. Kelime sınırı yok.
  - Kriterler: Aufgabenbewältigung, Kommunikative Gestaltung (resmiyet derecesi, bağlaçlar, cümlelerin çoğunun Ich/Wir ile başlamaması), Formale Richtigkeit.
- **6 set (kararın: 3 gayriresmî + 3 yarı resmî):**
  - Gayriresmî: Ein Freund zieht in Ihre Stadt, Einladung zur Hochzeit, Tipps zum Deutschlernen.
  - Yarı resmî: Kursausflug, Abschied einer Kollegin, Hoffest im Haus.
  - Örnek cevaplar 101–107 kelime ve Betreff ile başlıyor.
- **Görev sayfası:**
  - Gelen e-posta kartı (gönderen, konu, metin).
  - Metin alanı ipucu "Betreff: …" ile başlıyor (kararın: Betreff ilk satırda).
  - "Önerilen uzunluk: yaklaşık 120 kelime (resmî sınır yok)" yazıyor (kararın); sayaç 100–150 arasını iyi sayıyor, engellemiyor.
- **Yapay zekâ:**
  - Talimata eklendi: Betreff satırı doğru sayılıyor; hitaptan sonraki küçük harf kuralı Betreff varken de geçerli; gün ve ay adları özne olunca artikelle kullanılabiliyor.
  - Yeni kesin kural (Worker): hitaptan sonraki satır büyük harfle başlıyorsa ve ilk kelime isim olamayacak sık bir kelimeyse (danke, ich, leider …) öneri ekleniyor. Sie, Ihr, Ihre ve isimlere dokunulmuyor.
  - Deneme (8 telc metni, 14 hata): ilk tur 12/14 ve bir yanlış kural ("Der Samstag" için "günlerden önce artikel olmaz"). Düzeltmeden sonra 13/14 ve yanlış alarm yok; kaçan: "an den Ausflug teilnehmen" (teilnehmen an + Dativ).
  - Regresyon: B1 Teil 2/3 23/23, A1 13/13.
- **Senin yapacakların (birleştirmeden sonra):**
  1. Worker'ı güncelle.
  2. Geçici token'ı sil (19.11.2026'ya kadar geçerli).

## 2026-11-11 · Almanca Alfabe: G'nin çocuk örneği "die Gabel"

- "die Giraffe" (G /ʒ/ okunuyor, öğretici değil) yerine "die Gabel 🍴 çatal" (/ɡaːbəl/, okunuş "gaabel"). Ses üretildi; Giraffe klibi ve üç alternatifi kaldırıldı.

## 2026-11-11 · Almanca Alfabe: öğretmenin ses kontrolü uygulandı

- Kontrol sonucu (sürüm da13b1d9136a): 15 harfin `sesMetni` değişti (B, C, F, G, I, K, M, N, Q, R, U, Z, Ö, Ü, ß); bunlarla birlikte S, V, W, Ä'da da seçilen alternatif çekimin kendisi oyuna alındı (`--alternatif`, 19 klip).
- Giraffe yeniden üretildi ve üç alternatif eklendi (sonra G örneği Gabel ile değiştirildi; kelime alternatifleri desteği duruyor).
- Sırada: değişen harflerin ve Gabel'in yeniden dinlenmesi (`tools/audio-check-offline.html`).

## 2026-11-10 · Almanca Alfabe: sesler ücretsiz ve yerel (Piper + Chatterbox)

- Google yerine varsayılan `yerel`: Almanca Piper `de_DE-thorsten-medium` (CC0), Türkçe Chatterbox Multilingual (MIT); Whisper birkaç adaydan en iyi anlaşılanı seçiyor. Kurulum `scripts/alfabe-ses/kur.sh` / `kur.ps1`, modeller `.tts-modeller/` (git'e girmez).
- 125 klibin hepsi üretildi ve commit edildi. Lisans kontrolü: `audio/alfabe/LISANS.md` (Piper'ın Türkçe sesi ve lessac/ryan'dan türetilenler ticari olmadığı için kullanılmadı).
- Harf adları `data/alfabe.json` → `sesMetni` (ör. V "Fau.", Y `[[ ˈʏpsilɔn ]]`), alternatifleri `tools/audio-check.html`'de yan yana.
- **Öğretmenin kulak onayı bekleniyor** (özellikle harf adları, Ä/Ö/Ü/ß, Türkçe talimatlar).

## 2026-11-09 · Almanca Alfabe: önceden üretilmiş ses dosyaları

- Seslendirilen 125 klip (30 harf, 60 kelime, 3 işaret, 11 soru, 11 cevap, 10 sabit cümle) `js/alfabe-logic.js` → `audioClips` ile tek listede; dosyalar `audio/alfabe/<dil>/<ad>.mp3`.
- `scripts/generate-alfabe-audio.mjs`: Google (varsayılan), Azure ya da ElevenLabs ile üretim; anahtar sadece `.env`'de; eksik/metni değişen klipler; ffmpeg ile 48 kbit/sn mono; kendi kayıtların korunur. Henüz ses üretilmedi (anahtar yok): oyun şimdilik cihaz sesiyle çalışıyor.
- `js/alfabe-audio.js`: HTMLAudioElement, tek ses, ilk dokunuştan önce sessiz, yavaş 0,75, dosya yoksa cihaz sesi (en iyi yerel ses).
- Kontrol sayfası `tools/audio-check.html` (yayına girmez). Gizlilik metni (TR/DE/EN) ses dosyaları için güncellendi.

## 2026-11-08 · Almanca Alfabe: alıştırma kartı, sade okunuşlar, hesapta ilerleme

- Alıştırmalar (A1) "Çocuklar için" bölümünde Artikel Evleri'nin yanında "Almanca Alfabe" kartı (TR/DE/EN). `quiz.js` v31, `app.js` v37, `artikel-evleri.css` v2.
- `data/alfabe.json`: okunuşlar fonetik işaretsiz (uzun ünlü çift harf: "foogel", "tsebra"); `alfabe.json?v=2`.
- Giriş yapmış onaylı öğrencinin ilerlemesi `users/{uid}/progress/alfabe` belgesinde (`js/account/alfabe-sync.js`); girişte yerel ilerleme en iyi değerlerle birleşir. Kurallar + 5 kural testi, öğrenci silinince belge de siliniyor. Gizlilik metni (TR/DE/EN) madde 5 ve localStorage maddesi güncellendi.
- Testler: `npm run test:alfabe-account` (emülatör, 16 kontrol), `tests/alfabe.mjs` kart kontrolleri.
- **Yayından önce:** `firestore.rules` Firebase Console'da yayınlanmalı; yoksa canlıda hesaba yazma reddedilir (oyun yerelde çalışmaya devam eder).

## 2026-11-08 · Almanca Alfabe oyunu (`/almanca-alfabe/`)

- Yeni statik sayfa: profil seçimi (Çocuk / Yetişkin, ilerleme ayrı), beş mod (Harfleri Keşfet, Duy ve Seç, İlk Harf, Buchstabieren, Sıraya Diz), 10 soruluk tur, 1–3 yıldız, "Zor harflerimi çalış", yetişkinde Zamana Karşı ve seri puanı.
- Veri `data/alfabe.json`, mantık `js/alfabe-logic.js`, arayüz `js/alfabe.js`, stil `css/alfabe.css`. Ayrıntı ve yeni kelime ekleme: `docs/alfabe-oyunu.md`.
- Bağlantılar: footer "Ücretsiz çalış" grubu ve A1 kurs sayfası (Temeller).
- Gizlilik metni (TR/DE/EN): localStorage `baAlfabe` ve cihazdaki sesle okuma eklendi.
- Testler: `tests/alfabe-logic.test.mjs` (CI) ve `tests/alfabe.mjs` (tarayıcı; 320/390/1280 px, açık/koyu, ses yok, depolama kapalı).

## 2026-11-11 · Sınav seti sonuçları hesaba kaydediliyor

- **Ne kaydediliyor:** Giriş yapmış ve onaylı öğrenci bir sınav setinde "Kontrol et"e basınca puan `users/{uid}/results`'a yazılıyor.
  - Kapsanan setler: Lesen, Hören, Sprachbausteine ve form doldurma.
  - Kayıt alanları: konu `sinav`, seviye sınavın kimliği (`a1`, `a2-b1`, `papier` …), alıştırma `goethe-a1-lesen-1-set-1`, doğru sayısı / toplam, zaman.
  - Hangi sorunun nasıl cevaplandığı kaydedilmiyor.
  - Dil değişince ikinci kez kaydedilmiyor; "Tekrar çöz" yeni bir deneme sayılıyor.
  - Öğrenciye "Sonucun paneline kaydedildi" notu çıkıyor.
- **Ziyaretçi ve öğretmen:** Ziyaretçide Firebase yüklenmiyor, hiçbir şey gönderilmiyor. Öğretmen hesabı ve onaysız hesap sonuç yazmıyor.
- **Ödev (kararın):**
  - Ödev ekranında her seviyede "Sınav setleri (Lesen, Hören, form doldurma …)" konusu var.
  - DTZ hem A2 hem B1'de görünüyor. C1 ve TestDaF için ayrı bir "C1 · sadece sınav setleri" seviyesi var.
  - Öğrenci seti ödev verildikten sonra çözünce ödevde "Çözüldü · puan" çıkıyor.
  - Form setleri artık "Schreiben" konusunda değil, sınav setlerinde.
- **Sonuç listeleri:** Öğretmenin öğrenci sayfasında ve öğrenci panelinde sınav sonuçları "Goethe A1 · Lesen · Teil 1 · …" adıyla ve sınavın seviyesiyle görünüyor. Ayrı özet yok (kararın).
- **Kural:** `results`'ta konu `sinav` ise seviye `^[a-z0-9-]{1,20}$`, diğer konularda A1–C2.
- **Gizlilik metni (TR/DE/EN) ve veli onay formu (TR/DE):** Sonuçlara "sınav hazırlığı setleri dahil; tek tek cevaplar kaydedilmez" eklendi. Tarih 11 Kasım 2026.
- **Ayrıca düzeltildi:** Hesap sayfaları `examsData.js`'i eski sürümle yüklüyordu. `check-versions` artık `js/account/common.js`'teki sürümü de denetliyor.
- **Senin yapacağın (birleştirmeden sonra):** Firestore kurallarını yayınla.

## 2026-11-11 · Schreiben genişletme 2: Goethe A1 (Start Deutsch 1)

- **Format (resmî Start Deutsch 1 Modellsatz, Übungssatz 01 ve 02 ile karşılaştırıldı):** Schreiben toplam ~20 dk.
  - Teil 1: kısa bir durum metnindeki bir arkadaşın bilgilerini forma yazma; 5 bilgi, her biri 1 puan.
  - Teil 2: kısa mesaj; ~30 kelime, 3 madde, hitap ve kapanış. Arkadaşa du, tanıdık birine ya da kuruma Sie.
- **Teil 1, form doldurma (yeni görev türü `js/form-task.js`, yapay zekâ yok):**
  - Setler: Anmeldung zum Deutschkurs, Beim Arzt, Wohnung anmelden beim Bürgeramt (kararın: kütüphane kartı yerine), Schifffahrt im Urlaub, Im Sportverein.
  - Otomatik kontrol: büyük-küçük harf, boşluk, sondaki nokta, ß/ss ve ä/ae önemsiz.
  - Tek harflik yazım hatası "doğru sayıldı, ama yazımı: …" olarak gösteriliyor (harfler en az 5, sayılar aynı olmalı).
  - Kontrolden sonra her cevabın dayanağı metinde boşluk numarasıyla işaretleniyor; her boşluğun kendi Türkçe açıklaması ve "Metinde göster" düğmesi var.
  - Enter bir sonraki alana geçiyor, son alanda kontrol ediyor. 5 dk.
  - Şimdilik hiçbir şey kaydedilmiyor (diğer sınav setleri gibi). Puanların kaydedilmesi ayrı madde (kararın).
- **Teil 2, kısa mesaj (5 set, 15 dk, sayaç 25–40):**
  - Zusammen kochen, Kino absagen (du)
  - Krank im Deutschkurs, Fenster kaputt (Sie, yarı resmî)
  - Schwimmkurs für Kinder (resmî)
- **Yapay zekâ:**
  - Talimata A1 notları eklendi: sadece açık hatalar, basit doğru cümleleri güzelleştirmeme, A1 dışı yapıları önermeme, tek cümlelik basit Türkçe açıklama. Kelime sırası, hâl ekleri, du/Sie, hitap/kapanış ve hitaptan sonraki küçük harf A1'de de hata sayılıyor.
  - Worker'ın süzgeci artık hitaptan sonraki doğru küçük harfi büyüten öneriyi atıyor.
  - Deneme (10 A1 metni, 13 hata): ilk tur 11/13; düzeltmeden sonra 13/13. Hatasız 2 metinde yanlış alarm yok. B1 Teil 2/3 denemesi yeni talimatla da 23/23.
- **Senin yapacakların (birleştirmeden sonra):**
  1. Worker'ı güncelle (Edit code → yapıştır → Deploy).
  2. Geçici token'ı sil (18.11.2026'ya kadar geçerli).

## 2026-11-09 · Schreiben genişletme 1: Goethe B1 Teil 2 ve 3

- **Format (resmî Goethe B1 Modellsatz ile karşılaştırıldı):**
  - Teil 2: televizyondaki bir tartışma programının Gästebuch'undaki görüşe cevap; kendi görüşünü yaz, ~80 kelime, 25 dk; madde yok.
  - Teil 3: tanıdık birine (kurs öğretmeni, şef, ev sahibi, komşu, antrenör) yarı resmî e-posta; özür, sebep, öneri ya da rica; ~40 kelime, 15 dk; hitap ve kapanış şart.
- **Setler (özgün):**
  - Teil 2: Kinder und Smartphones, Arbeiten im Homeoffice, Einkaufen im Internet, Leben auf dem Land, Hunde in der Mietwohnung.
  - Teil 3: Termin mit dem Vermieter, Teambesprechung, Einladung der Nachbarin, Arbeitsblätter aus dem Kurs, Spiel am Sonntag.
  - Her sette Türkçe kontrol listesi, Redemittel, örnek cevap (Teil 2: 73–87, Teil 3: 43–48 kelime) ve notlar var.
- **Görev sayfası:**
  - Gästebuch görüşü kart olarak görünüyor; maddesiz görevler destekleniyor.
  - Metin alanı ipucu metin türüne göre değişiyor.
  - Teil 1'in son setinden Teil 2'ye geçiliyor.
- **Veri:** Yeni `textType` alanı (`email-informal`, `sms`, `email-semiformal`, `email-formal`, `forum`) eklendi; `check-exams` bunu `register` ile birlikte denetliyor.
- **Yapay zekâ:**
  - Worker artık görev adı ve metnin yanında **metin türünü** de gönderiyor; ad, e-posta, uid yine gitmiyor.
  - Talimata her metin türü için kurallar eklendi: hitap ve kapanış, hitaptan sonra küçük harf, du/Sie tutarlılığı, Sie'nin büyük yazılması, resmiyet derecesi, forumda hitap gerekmemesi.
  - Deneme (Gemma 4, 10 yeni metin, 23 hata): ilk turda 22/23, talimat düzeltmesinden sonra 23/23. Hatasız iki metinde yanlış alarm yok; yanlış kural öğreten açıklama yok.
  - Teil 1 regresyonu (28 eski metin): 31/34, hatasız 8 metinde yanlış alarm yok. Kapanış kuralı netleştirilince "Grüße" yanlış alarmı kalktı.
  - Bilinen sınırlar sürüyor: E8 "die helfen dort", E13 "gefallen"; "nächstes Mal" iki denemenin birinde işaretlendi. Taslak modu bunları yakalıyor.
  - Metin başına 14–23 Neuron harcanıyor (önce 9–12); günlük ücretsiz kota yaklaşık 450–500 metne yetiyor.
- **Senin yapacakların (birleştirmeden sonra):**
  1. Cloudflare'de Worker'ı güncelle: Edit code → `worker/schreiben-kontrol.js` → yapıştır → Deploy.
  2. Deneme bitince geçici Workers AI token'ını sil.

## 2026-11-09 · Madde 7 Aşama B canlıda; yeni öncelik sırası

- **Canlı deneme başarılı (senin denemen):**
  - Firestore kuralları yayınlandı.
  - Deneme öğrencisinin metni için taslak öğretmen paneline geldi.
  - Taslak onaylandı; öğrenci panelinde işaretli hatalar göründü.
- **Güvenlik:** Araştırmada kullanılan Cloudflare deneme API token'ı silindi. Worker bu token'ı kullanmıyor.
- **Yeni öncelik sırası (2026-11-09):**
  1. Schreiben'i genişletmek:
     - önce Goethe B1 Teil 2 ve 3;
     - sonra telc B1, DTZ, Goethe A2 ve Goethe B2;
     - her sınav/seviye ayrı PR;
     - yapay zekâ talimatı görev türüne uygun (resmî / yarı resmî / gayriresmî e-posta, forum yazısı).
     - Önce plan onaya sunuluyor.
  2. Madde 9: info@bozkurtacademy.com için Cloudflare Email Routing → Gmail ve Gmail'den bu adresle gönderme rehberi.
  3. Sonra madde 8 (Sprechen) ve Kayıp Harf Treni.

## 2026-11-08 · Madde 7 Aşama B: Worker bağlandı

- Kurulumu sen yaptın: Worker (`schreiben-kontrol.bozkurtt-omerfaruk.workers.dev`), Workers AI bağlantısı, yapay zekâ hesabı, değişkenler.
- `firestore.rules`: `aiUid` = yapay zekâ hesabının UID'si. `js/account/config.js` → `AI_WORKER_URL`, `scripts/csp.mjs` → `AI_WORKER_ORIGIN` (sayfalar yeniden üretildi).
- Dışarıdan kontrol: izinli kökenler (bozkurtacademy.com, www) 204; yabancı köken 403; belirteçsiz ve sahte belirteçli istek 401. Worker ayakta ve CORS ayarı doğru. Firebase anahtarı, yapay zekâ hesabının şifresi ve AI bağlantısı ancak gerçek bir öğrenci gönderimiyle (rehberin 8. adımı) denenebilir.
- **Sıradaki:** Kuralları yayınla → rehberin 8. adımındaki deneme → deneme API token'ını sil.

## 2026-11-07 · Madde 7 Aşama B: Schreiben yapay zekâ kontrolü (Gemma 4, Cloudflare Workers AI, Free plan)

- **Nasıl çalışıyor:** Onaylı öğrenci metni gönderince (Aşama A) tarayıcı Cloudflare Worker'a (`worker/schreiben-kontrol.js`) sadece metnin kimliğini bildiriyor. Worker:
  1. öğrencinin Firebase oturumunu doğruluyor;
  2. ayrı bir "yapay zekâ hesabı" ile Firestore'dan modu, öğrencinin iznini ve metni okuyor;
  3. Gemma 4 26B'ye (düşünme kapalı) **sadece metni ve görev adını** gönderiyor; ad, e-posta, uid gitmiyor;
  4. sonucu denetliyor (yanlış kısım metinde geçmek zorunda; uydurma öneriler eleniyor) ve kaydediyor.
- **Mod (öğretmen paneli, `settings/ai`):** Kapalı / **Taslak (varsayılan)** / Anında göster.
  - Taslak: öneriler `aiDrafts/<uid>_<metin>` belgesine gidiyor. Öğrenci bunu hiçbir zaman göremiyor (kural + test). Öğretmen öğrenci sayfasında her öneriyi düzeltip ya da çıkarıp **Onayla ve öğrenciye gönder** diyor ya da **Taslağı sil**iyor. Kendisi de yazabiliyor.
  - Anında göster: öğrenci öneriyi hemen "Otomatik öneri (öğretmenin henüz bakmadı)" etiketiyle görüyor; öğretmenin geri bildirimi yine bekleniyor.
- **Öğrenci paneli:** Onaylanan geri bildirimde hatalı yerler metinde numarayla işaretli; altında "yanlış → doğru + Türkçe açıklama" listesi, öğretmenin notu, "öğretmenin kontrol edip onayladı/düzeltti" etiketi ve açılır düzeltilmiş metin var (TR/DE/EN).
- **16 yaş altı (kararın):** Velinin ayrı ve isteğe bağlı yapay zekâ onayı olmadan kontrol yapılmıyor. Öğretmen öğrenci sayfasında **Velinin yapay zekâ onayı alındı** (tarih, yöntem) ya da **geri çekti** diyebiliyor. Yetişkinlerde açık; öğrenci istemezse öğretmen kapatabiliyor.
- **Sınırlar (kararın):** Öğrenci başına günde 3, site genelinde günde 600 kontrol (Berlin günü, `aiLimits`). Workers AI'ın ücretsiz kotası (günde 10.000 Neuron, yaklaşık 800 metin) dolarsa Free planda istek duruyor, ücret çıkmıyor.
- **Talimat:** Hâl adları sözlüğü (Akkusativ = -i hâli …), fiil sırası kuralları, gösterme zamiri der/die/das kuralı, çok anlamlı kelimelerde bağlam kuralı.
- **Veli onay formu (TR/DE):** Yazma görevi metinleri veri listesine eklendi; yeni 3a maddesi (Cloudflare, sadece metin ve görev adı, eğitim yok, saklama yok, AB dışı DPF/SCC) ve ayrı onay kutusu.
- **Gizlilik metni (TR/DE/EN):** Yeni 6a bölümü (`privacy.html#yapay-zeka`): hizmet, gönderilenler, eğitim/saklama, taslak, sınırlar, 16 yaş altı, hukuki dayanak.
- **Silme:** Öğrenci silinince taslakları ve günlük sayacı da siliniyor.
- **Kurulum:** `docs/yapay-zeka-kurulum.md` — kart istemeyen 9 adım. Kurulana kadar (`AI_WORKER_URL` boş) site Aşama A gibi çalışıyor.
- **Kurallar:** `aiUid` (şimdilik yer tutucu `YAPAY-ZEKA-HESABI-UID`), `aiDrafts`, `aiLimits`, `settings`, metne `aiFeedback` (sadece Anında modunda, bir kez).
- **Testler:**
  - `npm test`: 159/159 (kural testleri + Worker testleri 12 + diğerleri).
  - `npm run test:schreiben-ai` (emülatör, Worker Node'da, sahte yapay zekâ): bütün akış; 390/1440 açık/koyu taşma yok.
  - `npm run test:schreiben`, `tests/schreiben.mjs`, `test:csp`, `test:placement` tekrar geçti.
- **Senin yapacakların (birleştirmeden sonra):** Kurulum rehberindeki adımlar; bana yapay zekâ hesabının UID'sini ve Worker adresini gönder; kuralları yayınla; deneme başarılı olunca deneme API token'ını sil.

## 2026-11-07 · Madde 7 Aşama A: Schreiben (yapay zekâsız), pilot Goethe B1 Teil 1

- **Görevler:** `#exams/goethe/b1/schreiben/1/set-1` … `set-5`; sınav hazırlığında Goethe B1 › Schreiben › Teil 1. Beş özgün görev:
  - Neue Wohnung
  - Geburtstag verpasst
  - Neue Arbeit
  - Zurück vom Urlaub
  - Abendkurs
- **Her görevde:**
  - Almanca durum ve 3 madde; "circa 80 Wörter" talimatı.
  - Canlı kelime sayacı: 70–100 arası iyi; altında ve üstünde uyarı verir ama göndermeyi engellemez.
  - Sınav kriterlerine göre Türkçe kontrol listesi (görevi yerine getirme, metnin düzeni, kelime ve dil bilgisi); kaydedilmez.
  - Konuya özel Redemittel (Almanca ve Türkçe).
  - Gönderince açılan örnek cevap (73–80 kelime) ve kısa Türkçe notlar.
  - Yazım denetimi kapalı (sınavdaki gibi). Taslak, sayfa kapanırsa kaybolmasın diye bu cihazda (`baWriting:…`) duruyor.
- **Ziyaretçi:** Görevi çözüp örnek cevabı görebiliyor; Firebase hiç yüklenmiyor, metin hiçbir yere gitmiyor; "kaydedilmedi, giriş yap" notu çıkıyor.
- **Giriş yapmış ve onaylı öğrenci:** Metni `users/{uid}/writings`'e kaydediliyor.
  - Kayıtta görev, metin, kelime sayısı ve sunucu zamanı var. Metin en fazla 4.000 karakter.
  - Gönderilen metin değiştirilemez ve silinemez; öğrenci sadece "geri bildirimi gördüm" zamanını işaretleyebilir.
  - Her gönderim ayrı bir deneme olarak kaydediliyor.
  - Günde en fazla 10 gönderim: ilk gönderimden başlayan 24 saatlik pencerede 10 metin (`users/{uid}/limits/writing`). Kurallar sunucunun takvim gününü bilemediği için sınır 24 saatlik pencere olarak uygulanıyor; öğrenci "bugünlük sınır doldu" mesajını görüyor.
  - Onaylanmamış hesapta metin kaydedilmiyor; bilgi notu çıkıyor.
- **Öğretmen:**
  - Panelin üstünde "Geri bildirim bekleyen N yazı (M öğrenci)" yazıyor.
  - Öğrenci satırında "N geri bildirim bekliyor" işareti var; işaret detaydaki **Yazma görevleri** bölümüne gidiyor.
  - Detayda metin olduğu gibi görünüyor. Geri bildirim yazılıp kaydedilebiliyor ya da sonradan güncellenebiliyor (en fazla 2.000 karakter). Öğrenci okuyunca "Öğrenci okudu" çıkıyor.
- **Öğrenci paneli:** Yeni geri bildirim gelince panelin üstünde "Öğretmeninden N yeni geri bildirim var" yazıyor; bölüm başlığında sayaç, metnin yanında kırmızı nokta görünüyor. Öğrenci açınca işaret kalkıyor.
- **Ödev:** Ödev ekranında B1 için "Schreiben (sınav hazırlığı)" konusu çıkıyor ve 5 görev seçilebiliyor. Öğrencinin ödevindeki bağlantı doğrudan göreve gidiyor.
- **Saklama (kararın):** Metinler ve geri bildirimler, öğrencinin diğer verileriyle birlikte son dersten 12 ay sonra siliniyor. Öğretmen panelindeki "Silinmesi gereken kayıtlar" ile öğrenci silindiğinde `writings` ve `limits` de siliniyor.
- **Gizlilik metni (TR/DE/EN):** Yazma görevleri öğrenci hesabı verilerine, saklama süresine ve tarayıcıda tutulanlara (`baWriting:…`) eklendi. Tarih 7 Kasım 2026.
- **Kurallar:** `firestore.rules`'a `writings` ve `limits` eklendi. Kural testleri 138/138 geçti; bunların 14'ü yeni.
- **Testler:**
  - `tests/schreiben.mjs` (ziyaretçi): 39/39.
  - `npm run test:schreiben` (emülatörde hesap akışı): 29/29.
  - Önceki testler de geçti: seviye sonu sınavı hesabı ve seviye testi.
- **Denetim:** `check-exams` Schreiben setlerini de denetliyor:
  - görev ve kelime hedefi;
  - kontrol listesi kriterleri;
  - Redemittel'in Almanca ve Türkçe karşılıkları;
  - örnek cevabın 70–100 kelime aralığında olması.
- **Önbellek:**
  - `app.js` v36, `account.css` v5, `session.js` v3 (bütün sayfalarda);
  - `examsData.js` v16, `exams.js` v8;
  - yeni dosyalar `writing-task.js` v1 ve `writing-task.css` v1.
- **Durum:** PR açık. Birleştirildikten sonra **Firestore kurallarının Firebase Console'da yayınlanması** gerekiyor; o zamana kadar canlıda kayıt reddedilir, öğrenci "kaydedilemedi" notunu görür.

## 2026-11-06 · Yeni öncelik sırası ve madde 6 (yapay zekâ araştırması, Schreiben)

**Öncelik sırası (öğretmenin kararı, 2026-11-06).** Her iş yine ayrı dal ve ayrı PR olarak yapılıyor; öğretmen onaylamadan birleştirilmiyor.

1. Yarım kalan iş varsa önce o bitirilecek. Bu, madde 6 denemesiydi; bu PR'la tamamlandı.
2. Madde 6 şimdilik sadece Schreiben'e bakıyor; Sprechen (ses tanıma) sonraya kaldı.
3. Madde 7, sınav hazırlığında Schreiben, iki aşamada yapılacak:
   - **Aşama A (yapay zekâsız):** Önce Goethe B1 Teil 1 pilotu.
     - Görev metni, kelime sayacı, kendi kendini kontrol listesi, gönderince açılan örnek cevap ve kalıp ifadeler olacak.
     - Giriş yapmış öğrencinin metni Firestore'a kaydedilecek. Öğretmen öğrenci detayında okuyup geri bildirim yazacak; öğrenci bunu kendi panelinde görecek. Görev ödev olarak da verilebilecek.
     - Giriş yapmamış ziyaretçi görevi çözüp örnek cevabı görebilecek; metni kaydedilmeyecek.
     - Spark planında kalınacak; kurallar ve testleri güncellenecek; metin boyutuna sınır konacak.
     - Kodlamadan önce görev formatı, ekran taslağı ve veri yapısı onaya sunulacak.
   - **Aşama B (yapay zekâ kontrolü):** Madde 6'da kurallara uyan ve kalitesi yeterli bir çözüm çıkarsa Aşama A'nın üstüne eklenecek: hatalar metin içinde işaretli, Türkçe açıklama, düzeltilmiş metin. Çıkmazsa Aşama A öğretmenin elle verdiği geri bildirimle devam edecek.
4. Bunlardan sonra Sprechen (madde 8) ve Kayıp Harf Treni gelecek. E-posta (madde 9) bağımsız; araya girebilir.

**Madde 6 sonucu (ayrıntı: `docs/yapay-zeka-arastirma.md`):**

- **Kurallara uyan servisler:**
  - Cloudflare Workers AI: günde 10.000 Neuron ücretsiz; kota dolunca hata verip duruyor; veriyi eğitimde kullanmıyor ve saklamıyor.
  - Groq (yedek): ücretsiz katman kart istemiyor; veriyi kullanmıyor; veri ABD'de; şartlarda 18 yaş maddesi var.
- **Elenenler:**
  - Gemini: ücretsiz katmanda veriyi eğitimde kullanıyor ve 18 yaş altına yönelik sitelerde kullanılamıyor.
  - Mistral: ücretsiz modda veriyi varsayılan olarak eğitimde kullanıyor.
- **Kalite:** Bu ortamda denenebilen ücretsiz modeller (gpt-oss-20b, Gemma 3 12B) ve LanguageTool **yetersiz**. Hataları büyük ölçüde buluyorlar, ama Türkçe açıklamalar yanlış ya da tutarsız; hatasız metinde hata uydurabiliyorlar.
- **Asıl karar için:** Cloudflare'in ücretsiz katmanındaki büyük modeller (gpt-oss-120b, Llama 3.3 70B, Mistral Small 3.1, Gemma 4 26B) bu makineye sığmadı. Öğretmenin açacağı ücretsiz bir Cloudflare hesabıyla aynı beş metinde denenmeli.
- **Sprechen için not:** Whisper bazı ek hatalarını yazıya geçirirken kendiliğinden düzeltiyor ("mein Freund" → "meinen Freund").
- **Ağ:** Bu oturum "bozkurtacademy" ortamına taşındı. Ortamın izinli adreslerine resmî belge siteleri ve Hugging Face eklendi (öğretmen onayıyla).
- **Durum:** Belge PR'ı açık, onay bekliyor. Madde 7 Aşama A tasarımı onaya sunuldu.

## 2026-11-06 · Artikel Evleri: kayıtlı ses dosyaları

- **Ne değişti:** Kelimeler önce sitenin kendi MP3 dosyalarıyla okunuyor. Dosya yoksa ya da çalınamazsa cihazın Almanca sesine, o da yoksa sessiz moda geçiliyor. İnternet üzerinden çalışan sesler (Google Deutsch vb.) kararın gereği kapalı.
- **Ses ve lisans:**
  - Ses Thorsten-Voice'tan (Thorsten Müller); kayıtların lisansı CC0, yani kamu malı.
  - Model Coqui TTS'nin Thorsten modelleri (VITS; bazı kelimelerde Tacotron2 + HiFi-GAN); lisansları Apache 2.0, kaynak Coqui'nin resmî model listesi.
  - Ticari kullanım serbest; atıf ve lisans metni `data/cocuk/ses/LISANS.md` ve `LICENSE-Apache-2.0.txt` dosyalarında. Oyunun altında kısa bir atıf satırı var (TR/DE/EN).
  - Kullanılmayanlar: Piper'ın Almanca sesleri (ticari kullanımı yasak Ryan sesinden türetilmiş ya da lisansı doğrulanamadı), pavoque, XTTS ve YourTTS (ticari kullanım yasak).
- **Dosyalar:**
  - `data/cocuk/ses/` klasöründe her kelime için iki dosya var: "hund.mp3" (Dinle düğmesi) ve "der-hund.mp3" (doğru cevaptan sonra).
  - 96 dosya, yaklaşık 427 KB; seslerin hepsi en fazla 6 KB. Dosyalar kelime ekrana gelince yükleniyor.
  - Hangi kelimenin dosyası olduğu `data/cocuk/sesler.json` listesinde; bu listeyi `node scripts/kids-audio.mjs` üretiyor ve `check-kids-games` CI'da denetliyor.
- **Sorunlu 7 kelime (Wasser, Tisch, Stuhl, Uhr, Ball, Puppe, Tasche):**
  - İlk sürümleri beğenmedin. 238 aday ürettim: noktalama, "Das ist der Tisch." cümlesinden kesme, yavaş konuşma, Tacotron2 ve Puppe için doğru okunuş ("pʊpə").
  - Her biri için en iyi iki adayı dinledin ve seçtin. Tisch'te taşıyıcı cümleden kesilen sürümü, diğerlerinde B'yi aldın: çoğu Tacotron2, Uhr/Ball/Tasche artikelli hâli yavaş VITS, Tasche tek başına cümleden kesilmiş. Ayrıntı `scripts/cocuk-ses/README.md`'de.
  - Böylece 48 kelimenin 96 sesinin hepsi dosyadan çalıyor (toplam 427 KB); cihaz sesi sadece yedek.
- **Üretim betikleri:** `scripts/cocuk-ses/` (README'de kurulum, modellerin adresleri ve yöntem). Seslerin hiçbiri sitede üretilmiyor.
- **Gizlilik:** Oyunun dosyaları bu siteden (GitHub Pages) yüklendiği ve cihaz sesinin sadece yedek olduğu yazıldı (TR/DE/EN); tarih 6 Kasım 2026. Yeni bir veri ya da üçüncü taraf yok.
- **Test:**
  - `tests/artikel-evleri.mjs` 107 kontrolün hepsini geçti. Yeni kontroller:
    - dosya çalıyor ve Dinle artikeli söylemiyor;
    - dosyası olmayan ya da bozuk dosyada cihaz sesine geçiliyor;
    - cihaz sesi yokken dosya yine çalıyor;
    - dosyalar sadece bu siteden yükleniyor;
    - atıf satırı görünüyor.
  - `test:placement` geçti. Gizlilik sayfasındaki bağlantı kontrolü artık kaydırmanın bitmesini bekliyor; Almanca metin uzayınca telefonda 600 ms yetmiyordu.
- **Önbellek:** `app.js` v35, `artikel-evleri.js` v2.
- **Durum:** Seçtiğin 14 ses eklendi; PR #61 birleştirildi (2026-11-06). **Madde 5'in ilk oyunu tamamlandı.**

## 2026-11-05 · Çocuklar için: Artikel Evleri (madde 5, ilk oyun)

- **Sayfa:** `#artikel-evleri`. Alıştırmalar sayfasında A1 konu listesinin sonunda "Çocuklar için" kartı var. Bir konu seçilince `#artikel-evleri/<konu>` açılıyor; bu bağlantı doğrudan paylaşılabiliyor.
- **Oyun:** Resim, kelime (artikelsiz) ve Türkçe anlamı ekranda. Çocuk der, die ya da das evine dokunuyor.
  - Doğru cevapta o evin bir penceresi yanıyor ve "Evet! der Hund – köpek" yazıyor.
  - Yanlış cevapta ev sallanıyor, "der değil. Başka bir ev dene." yazıyor ve o ev kapanıyor.
- **Skor (kararın):** Sadece ilk denemede doğru bilinen kelimeler sayılıyor. Bitiş ekranında "12 kelimeden 9'unu ilk denemede bildin." yazıyor. Konu başına en iyi skor bu sayıya göre tutuluyor; daha iyi bir oyunda "Yeni rekor!" çıkıyor.
- **Dinle (kararın):** Düğme sadece kelimeyi okuyor. Artikel ancak doğru cevaptan sonra okunuyor ("der Hund").
- **Ses:**
  - Sesi tarayıcının cihazdaki Almanca sesi üretiyor; ses açma/kapama düğmesi var ve ayar saklanıyor.
  - Sadece cihazda çalışan sesler kullanılıyor. İnternet üzerinden çalışan sesler (ör. bilgisayardaki Chrome'un "Google Deutsch" sesi) okunacak kelimeyi Google'a gönderdiği için kullanılmıyor.
  - Almanca ses yoksa küçük bir not çıkıyor, "Dinle" düğmesi gizleniyor ve oyun sessiz, hatasız devam ediyor.
- **Kelimeler (kararın):** 4 konu, her biri 12 kelime ve 4 der / 4 die / 4 das.
  - Yiyecekler: Apfel, Kuchen, Käse, Salat · Banane, Erdbeere, Tomate, Pizza · Brot, Ei, Eis, Wasser
  - Evde: Tisch, Stuhl, Schrank, Fernseher · Lampe, Tür, Uhr, Kerze · Haus, Bett, Fenster, Sofa
  - Okul ve oyun: Ball, Bleistift, Rucksack, Computer · Puppe, Gitarre, Schule, Tasche · Buch, Heft, Bild, Geschenk
  - Dışarıda: Hund, Vogel, Baum, Bus · Katze, Blume, Sonne, Brücke · Auto, Flugzeug, Schiff, Fahrrad
  - Hepsi kontrol ettiğin sözlükten geliyor. Artikel ve anlam `data/sozluk.json`'dan okunuyor; birden çok anlamı olan kelimede ilk anlam gösteriliyor (Eis → dondurma).
  - Sözlükte die ile biten hayvan sadece Katze olduğu için "Hayvanlar" yerine "Dışarıda" konusu yapıldı. Sözlüğe yeni kelime eklenmedi. Schwein, aileler için hassas olabileceği için alınmadı.
- **Resimler:** 48 kelimenin hepsi elle çizilmiş sade SVG; emoji yok. Resimler `data/cocuk/resimler.json`'da, Kayıp Harf Treni için Fisch de hazır.
- **Kontrol:** `node scripts/check-kids-games.mjs` (CI'da da çalışıyor) şunları denetliyor:
  - her kelime sözlükte var, kontrol edilmiş, "emin değilim" değil ve tek artikelli;
  - her konuda der/die/das sayısı eşit;
  - her kelimenin resmi var ve resimlerde sadece çizim var.
- **Veri:**
  - Hesap yok, form yok, sunucuya gönderim yok.
  - Tarayıcıda sadece `baKelimeOyunlari` (ses ayarı ve konu başına en iyi skor) duruyor.
  - "Hesap yok, form yok…" notu oyunun altında duruyor.
- **Gizlilik metni:** localStorage listesine `baKelimeOyunlari` ve cihazdaki sesle okuma eklendi (TR/DE/EN). Madde 4'te eksik kalan `baLevelExam:…` (yarım kalan sınav denemesi) da eklendi. Tarih 5 Kasım 2026 oldu.
- **Telefon:** Evler en az 88×88 px. Sitenin alttaki "Ücretsiz bilgi al" çubuğu oyunda ve seviye sonu sınavında artık gizli, çünkü "Sonraki kelime" düğmesinin üstüne biniyordu.
- **Renkler:** der/die/das renkleri `css/base.css`'e token olarak eklendi (`--ba-der`, `--ba-die`, `--ba-das`, açık ve koyu tema).
- **Önbellek:**
  - `app.js` v32, `base.css` v10 ve `analytics.js` v7 (bütün sayfalarda);
  - `quiz.js` v28;
  - yeni dosyalar `artikel-evleri.js` v1 ve `artikel-evleri.css` v1.
- **Test:** `tests/artikel-evleri.mjs`, 75 kontrol, hepsi geçti. Kapsadıkları:
  - kart, konular, ilk deneme skoru ("11'ini", "12'sini", "3'ünü"), en iyi skor ve rekor;
  - Dinle, ses kapalı, ses yok;
  - derin bağlantı, kayıt yazılamazken oyun, dışarıya gönderim yok;
  - TR/DE/EN, 390/1440 açık/koyu, taşma.
- **Seviye testi testi:** `npm run test:placement` gramer yorumları değişikliğinden (`3fc5be1`) beri gizlilik bölümünde 18 kontrolde kalıyordu ("İki istisna" cümlesi, yorum silme için eklenen 5. e-posta bağlantısı). Beklentiler metnin bugünkü hâline göre düzeltildi; 233 kontrol geçti.
- **Durum:** PR #54 birleştirildi (2026-11-06). Kayıp Harf Treni sonra ikinci oyun olarak eklenecek.

## 2026-11-04 · Seviye sonu sınavı: B1 (madde 4'ün son adımı)

- **Sayfa:** `#seviye-sonu/B1`, B1 konu listesinin sonundaki karttan açılıyor. Kod ve kural değişikliği yok; ekran, kayıt, öğretmen detayı ve ödev A1/A2 gibi çalışıyor.
- **Dağılım (onayladığın):** Relativsätze, Passiv, Konjunktiv II, Konnektoren 3'er; Kausalsätze, Infinitiv mit zu, Genitiv, N-Deklination, Präteritum vertieft, Plusquamperfekt, Indirekte Fragen, Pronominaladverbien, Satzstellung 2'şer.
- **Havuz:** `data/seviye-sonu/b1.json`, 60 soru (dağılımın iki katı), her birinde kendi Türkçe açıklaması var.
- **İkinci doğru cevap kontrolü:**
  - **Konjunktiv II:** Hiçbir soruda hem "würde + Infinitiv" hem "hätte/wäre" doğru değil (würde sadece "an deiner Stelle … schlafen" tavsiyesinde; "Würden Sie …?" kibar soruda şık değil). "als ob + Indikativ" konuşma dilinde kabul edildiği için o tür soru konmadı.
  - **Konnektoren:** Aynı soruda eş anlamlı bağlaç (deshalb/deswegen/darum) yok. Her soruda fiilin yeri ya da çift bağlacın ikinci parçası tek seçeneğe indiriyor.
  - **Kausalsätze:** denn / weil / da fiilin yeriyle ayrılıyor; aynı soruda weil ile da birlikte doğru olamıyor.
  - **Relativsätze:** Hâli yan cümledeki fiil ya da edat belirliyor (helfen → der, mit → denen, in + Wo → der); "wo" ve "welche" şık değil.
  - **Passiv:** Zustandspassiv'in de savunulabileceği şıklar (ist … geliefert, muss … übersetzt sein) çıkarıldı.
  - **Indirekte Fragen:** ob/wann karışmasın diye her soruda asıl soru ya da cevap veriliyor.
  - **Pronominaladverbien:** "Wovon sprecht ihr?" de doğru olduğu için o şık çıkarıldı.
  - **Präteritum / Plusquamperfekt:** Şimdiki zamanın ya da Perfekt'in de kabul edilebileceği cümlelere zaman belirteci eklendi; konuşma dilinde kabul edilen "weil sie schlecht geschlafen hat" şıkkı çıkarıldı.
- **Önbellek:** `level-exam.js` v3 (katalog v9).
- **Test:** `tests/level-exam.mjs` B1'i de kapsıyor (kart, 30 soru ve dağılım, 18/30 geçer; toplam 46 kontrol, hepsi geçti). `check-level-exams` (3 sınav, 180 soru), `check-grammar`, `build-pages --check`, `sozluk --check` geçti.
- **Madde 4:** Bu PR birleşince A1, A2 ve B1 sınavları tamam. B2 sınavını, kararın gereği B2 gramer dersleri tamamlanınca yapacağız.
- **Durum:** Soruları kontrol ettin, hepsi uygun. PR #51 birleştirildi (2026-11-04); **madde 4 tamamlandı.**

## 2026-11-04 · Seviye sonu sınavı: A2

- **Sayfa:** `#seviye-sonu/A2`, A2 konu listesinin sonundaki karttan açılıyor. Ekran, kayıt, öğretmen detayı ve ödev A1'deki gibi çalışıyor; kod ve kural değişikliği yok.
- **Dağılım (onayladığın):** Dativ, Adjektivdeklination, Nebensätze, Präteritum, Wechselpräpositionen, Verben mit Präpositionen, Reflexive Verben, Komparativ & Superlativ 3'er; Konjunktiv II, Verben mit Dativ und Akkusativ, Futur I 2'şer.
- **Havuz:** `data/seviye-sonu/a2.json`, 60 soru (dağılımın iki katı), her birinde kendi Türkçe açıklaması var.
- **İkinci doğru cevap kontrolü (senin işaret ettiklerin ve fazlası):**
  - **Wechselpräpositionen:** Her soruda fiil Wo/Wohin'i belirliyor (legen/liegen, stellen, gehen, schlafen, hängt). "Hängst du das Bild an …" sorusu çıkarıldı, çünkü "an der Wand aufhängen" da kullanılıyor; yerine stellen geldi.
  - **Nebensätze:** Ana fiil bağlacı tek seçeneğe indiriyor: fragen → ob, hoffen → dass, koşul → wenn. "Weil das Wetter morgen schön ist" de olabileceği için o soruda weil yerine obwohl seçeneği var.
  - **Adjektivdeklination:** Bütün isimler tekil ve artikel açık (einen, ein, die …, fiil ist). Tek çoğul soru (mit guten Freunden) çoğulluğu isimle belli ediyor.
  - **Ek olarak bulunan:** Dönüşlü fiillerde "Wir treffen euch", "Du putzt mir die Zähne", "Er erinnert ihn …" da doğru cümleler kuruyordu. Bu şıklar kesin yanlış olanlarla değiştirildi (wir, unser, deine, er, sein …).
  - **Präteritum:** Şimdiki zamanın da doğru olabileceği iki cümleye zaman belirteci eklendi (früher, gestern Abend). Konjunktiv II'de "Können Sie …?" da doğru olduğu için o şık çıkarıldı.
- **Önbellek:** `level-exam.js` v2 (katalog v8).
- **Test:** `tests/level-exam.mjs` genişletildi (A2: kart, 30 soru ve dağılım, 18/30 geçer; toplam 43 kontrol, hepsi geçti). `check-level-exams` (2 sınav, 120 soru), `check-grammar`, `build-search-index --check`, `sozluk --check`, `build-pages --check`, `tests/vocab.mjs` geçti.
- **Düzeltme (senin kontrolünden sonra):** a2-futur-i-1'de („Morgen ___ es bestimmt regnen.“) "würde" koşul bağlamında savunulabildiği için yerine "wurde" geldi.
- **Durum:** PR #49 birleştirildi (2026-11-04).

## 2026-11-04 · Seviye testi tarayıcı testi yeni sayfa yapısına uyarlandı

- **Neden:** "Dersler" ve "İletişim" ayrı sayfalara taşındı (`/online-almanca-dersi/`, `/iletisim/`); `npm run test:placement` hâlâ eski `#lessons` ve `#contact` bölümlerine bakıp duruyordu. Gizlilik sayfasının tarihi de (Web3Forms değişikliği) 4 Kasım oldu.
- **Değişen:** Sadece `tests/seviye-testi/placement.mjs`.
  - Ders ve iletişim sayfalarındaki `/#seviye-testi` bağlantıları deneniyor; eski `#contact` adresinin `/iletisim/`'e yönlendiği de kontrol ediliyor.
  - Testin küçük sunucusu klasör adreslerinde `index.html`'i açıyor.
  - Sayaç kontrolü ana sayfadan açılışın hemen ardına alındı.
  - Gizlilik tarihleri güncellendi.
- **Test:** `npm run test:placement` tamamen geçti.

## 2026-11-04 · Seviye sonu sınavı: A1 (madde 4)

- **Sayfa:** `#seviye-sonu/A1`. Alıştırmalar sayfasında A1 konu listesinin sonunda bir kart var ("A1 seviyesini bitirdin mi?").
  - Giriş ekranı: 30 soru, geçme sınırı %60 (18 doğru), süre yok.
  - 30 soru tek sayfada; her soruda 4 seçenek, "Bilmiyorum" yok. Cevapsız soru kalırsa sınav bitmiyor, cevapsızlar işaretleniyor.
  - Yarım kalan deneme tarayıcıda saklanıyor (`baLevelExam:A1`); sayfa kapanırsa kaldığı yerden devam ediliyor.
- **Soru havuzu:** `data/seviye-sonu/a1.json`, 60 soru. Her konu için dağılımdaki sayının iki katı soru var ve her sorunun kendi Türkçe açıklaması var.
  - Her denemede aynı dağılımla rastgele 30 soru seçiliyor, seçeneklerin sırası da karışıyor. Böylece ikinci denemede öğrenci cevapları ezberden bilemez.
  - Dağılım (onayladığın): Präsens 3; sein & haben, Artikel, Plural, Akkusativ, Negation, W-Fragen, Modalverben, Trennbare Verben, Perfekt, Zahlen/Uhrzeit/Datum, Temporale Präpositionen 2'şer; Personalpronomen (Akk./Dat.), Possessivartikel, Imperativ, Lokale Präpositionen 1'er.
  - `node scripts/check-level-exams.mjs` havuzu denetliyor (GitHub'da da çalışıyor): dağılım toplamı 30, her konuda en az iki kat soru, 4 farklı seçenek, doğru cevap seçeneklerde, açıklama var.
- **Sonuç ekranı (onayladığın taslak):** puan, yüzde ve sınır, "Geçtin / Henüz geçemedin" etiketi.
  - 17 konunun tablosu; hatalı konular üstte. Yanlarında "Konu anlatımı" ve "Alıştırmalar" bağlantıları var; telefonda bunlar konu adının altına geliyor.
  - Yanlış cevaplar: öğrencinin cevabı, doğru cevap ve açıklama.
  - Alt kısımda "alıştırma sınavı" notu ve şu düğmeler: Tekrar çöz (yeni sorularla), Zayıf konulara git, Alıştırmalara dön.
  - Giriş yapmamış ziyaretçiye "sonucun kaydedilmedi" notu çıkıyor.
- **Kayıt:** Giriş yapmış ve onaylı öğrencide `users/{uid}/results`'a şu bilgiler yazılıyor: `level: A1`, `topic: seviye-sonu`, `exercise: a1`, puan, 30 ve `topicErrors` (ör. `perfekt:2,akkusativ:1`). Hangi soruların çıktığı yazılmıyor. Dil değiştirmek ya da sayfayı yenilemek sonucu ikinci kez yazmıyor.
- **Öğretmen detayı:** Sonuç tablosuna "İlk skor" sütunu eklendi (bütün alıştırmalar için). Sınav satırında deneme sayısı, ilk, son ve en iyi puan ile "Son denemedeki hatalar: Perfekt 2, …" görünüyor.
- **Ödev:** Ödev ekranında A1'in konuları arasında "Seviye sonu sınavı" var. Öğrenci panelindeki ödev bağlantısı sınavı açıyor. `#exercises/A1/seviye-sonu` gibi eski biçimli bağlantılar da sınava yönleniyor.
- **Kurallar:** `firestore.rules` → `validResult()` isteğe bağlı `topicErrors` alanını kabul ediyor; bu alan sadece `topic == 'seviye-sonu'` ise geçerli, en fazla 600 karakter ve "konu:sayı" biçiminde olmak zorunda. Kural testleri: `npm test` 106/106 (2 yeni).
- **Diller:** Yeni metinler TR/DE/EN. Sorular Almanca, açıklamalar Türkçe (DE/EN arayüzde "Açıklamalar Türkçedir" notu var).
- **Önbellek sürümleri:** `app.js` v31 (bütün sayfalar), `quiz.js` v27, `exercise-links.js` v6, `grammar.js` v18, `analytics.js` v6, `session.js` v2; yeni `level-exam.js` v1, `level-exam.css` v1. Sayaç sınavı `/#seviye-sonu/A1` olarak ayrı sayıyor.
- **Test:**
  - Yeni `tests/level-exam.mjs` (40 kontrol, hepsi geçti): dağılım, rastgelelik, devam etme, puan ve sınır (17 → geçemedi, 18 → geçti), konu hataları, yanlışlar, diller, eski bağlantı, 390/1440 px açık/koyu.
  - Yeni `npm run test:level-exam` (emülatörde uçtan uca, 11 kontrol, hepsi geçti): öğrenci iki kez çözüyor → kayıtlar doğru → öğretmen detayında ilk 15/30, son 25/30, 2 deneme → ödev veriliyor → panel bağlantısı sınavı açıyor.
  - `tests/vocab.mjs`, `tests/search.mjs`, `tests/result-message.mjs`, `tests/exams/next.mjs`, `check-grammar`, `check-exams`, `build-search-index --check`, `sozluk --check` geçti.
- **Bilinen sınırlar:** Seviye testinde olduğu gibi, sorular ve cevaplar herkese açık bir dosyada ve puan tarayıcıda hesaplanıyor.
- **Benden önce bozulmuş bir test:** `npm run test:placement` ilk bölümünde duruyor. Başka bir oturumun değişikliğiyle (#39/#43) "Dersler" ve "İletişim" ayrı sayfalara taşındı; testin bu bölümü hâlâ eski yerlerine bakıyor. Testin geri kalanını geçici bir kopyayla çalıştırdım, hepsi geçti. Ayrı küçük bir işte düzeltilmeli.
- **Düzeltme (senin kontrolünden sonra):** a1-possessivartikel-2'de („Frau Demir sucht ___ Schlüssel.“) "ihre" seçeneği çoğul okumayla (ihre Schlüssel) doğru olabiliyordu; yerine "ihrem" geldi. Diğer 59 soru aynı belirsizlik için tarandı: tekil/çoğul aynı yazılan isim geçen 4 soruda (Fenster ×2, Löffel, Mädchen) fiil ya da artikel tekili belli ediyor.
- **Durum:** PR #46 birleştirildi (2026-11-04).
- **Senin yapman gerekenler:**
  1. ✔ PR birleştirildi.
  2. ✔ Kuralları yayınladın (2026-11-04). Yayınlamadan önce kaydedilen sınav sonuçları kurallarca reddedilir; öğrenci "Sonuç paneline kaydedilemedi" notunu görür.
  3. Sonra A2 ve B1 için onayın.

## 2026-11-04 · Kelime listesi: B2 (7 konu)

- **Kapsam:** B2'nin alıştırması olan 7 konusu (Konjunktiv I, Passiv-Varianten, Nominalisierung, Partizip I, Partizip II, Genitivpräpositionen, je … desto). B2'deki 1400 sorunun 1160'ında artık kelime listesi var. Hazırlanmakta olan 3 B2 konusunda henüz alıştırma olmadığı için liste de yok. Böylece kelime listesi alıştırması olan bütün konularda (A1–B2) var.
- **Sözlük:** 286 yeni kelime, toplam 1249. Önceden kontrol edilen 963 kelimeye dokunulmadı.
- **Kontrol tablosu bu PR için:** `docs/sozluk-bekleyen.csv` (sadece bu 286 kelime; emin olmadığım en üstte).
  - **Emin olmadığım 1 kelime (öğrenciye gizli):** Bedenken (çoğu zaman çoğul die Bedenken; tekili das Bedenken da var).
  - **İki artikelli girişler (der/die, sıfattan türemiş isimler):** Alte, Ältere, Jüngere, Angestellte, Arbeitslose, Bekannte, Beteiligte, Betroffene, Deutsche, Fremde, Kranke, Mitarbeitende, Obdachlose, Studierende, Teilnehmende, Unbekannte, Unzufriedene, Verantwortliche, Verdächtige; ayrıca "der/die Junge – genç (kişi)" (die Jungen und die Alten). der Junge = erkek çocuk ayrı giriş olarak kalıyor.
  - **Renkler ve fiilden isimler:** das Blau, das Grün …; das Betreten, das Verlassen, das Warten … (sadece önlerinde artikel/edat varsa).
- **Ayıklama:** Önceki kurallar aynen. Ek olarak "etwas Neues / alles Gute / das Wesentliche" gibi soyut sıfat-isimleri, cümle başındaki sıfat-fiiller (Lachende Kinder …) ve dil bilgisi terimleri (Konjunktiv, Partizip, Modalverb …) alınmıyor.
- **Değişmeyenler:** Sorularda sadece `vocab` eklendi (7 dosya otomatik karşılaştırıldı). Sınav setlerinde liste yok.
- **Test:** `tests/vocab.mjs` (kelime listesi olan 48 konunun ilk sorusu tarayıcıda), `check-grammar`, `check-exams`, `build-search-index --check`, `sozluk --check` geçti; herkese açık sayfalarda konsol hatası yok.
- **Durum:** Tabloyu kontrol ettin (2026-11-04), hepsi uygun. Bedenken "die Bedenken (sadece çoğul) – endişeler, kaygılar" olarak görünüyor; Datenbasis'in anlamı "veri temeli, dayanak alınan veriler" oldu. 1249 kelimenin hepsi `checked: true`. PR #42 birleştirildi; **madde 3 tamamlandı.**

## 2026-11-04 · Kelime listesi: B1'in kalan 12 konusu

- **Kapsam:** B1'in Relativsätze dışındaki 12 konusu. B1'deki 2274 sorunun 1847'sinde artık kelime listesi var.
- **Sözlük:** 290 yeni kelime, toplam 963. Önceden kontrol edilen 673 kelimeye dokunulmadı.
- **Kontrol tablosu bu PR için:** `docs/sozluk-bekleyen.csv` (sadece bu 290 kelime; emin olmadıklarım en üstte).
  - **Emin olmadığım 2 kelime (öğrenciye gizli):** Bube (cümlede iskambildeki vale; güneyde "oğlan"), Marathon (der; das da kullanılıyor).
  - **İki artikelli girişler (der/die):** Reisende, Verletzte (sıfattan türemiş isim; Jugendliche ile aynı not biçimi).
  - **Not düştüğüm:** der Pole = Polonyalı erkek (die Polin = kadın).
  - N-Deklination konusundaki tamlayan ve çoğul biçimler sözlük biçimine çevrildi (des Präsidenten → der Präsident, des Herzens → das Herz, des Willens → der Wille).
- **Ayıklama:** Önceki kurallar aynen. Ek olarak "Tipp: …" ipuçları, "Aktiv:/Passiv:/Direkt:" etiketleri, "→ Passiv/von-Form", "Ausgangssatz:", "Behalte/Verschiebe/Nenne/Forme …" yönergeleri ve "Berichte. Beginne: …" alınmıyor; "Wissen Sie …" ve "Zahlen Sie …" gibi kullanımlar isim sayılmıyor.
- **Değişmeyenler:** Sorularda sadece `vocab` eklendi (12 dosya otomatik karşılaştırıldı). Sınav setlerinde liste yok.
- **Test:** `tests/vocab.mjs` (kelime listesi olan 41 konunun ilk sorusu tarayıcıda), `check-grammar`, `check-exams`, `build-search-index --check`, `sozluk --check` geçti; herkese açık sayfalarda konsol hatası yok.
- **Durum:** Tabloyu kontrol ettin (2026-11-04), hepsi uygun. Bube "der Bube – vale (iskambil)", Marathon der olarak görünüyor; Akku'nun anlamı "şarjlı pil, batarya" oldu. 963 kelimenin hepsi `checked: true`. PR #41 birleştirildi.

## 2026-11-04 · Kelime listesi: A2'nin kalan 10 konusu

- **Kapsam:** A2'nin Dativ dışındaki 10 konusu. A2'deki 1710 sorunun 1469'unda artık kelime listesi var.
- **Sözlük:** 164 yeni kelime, toplam 673. Önceden kontrol edilen 509 kelimeye dokunulmadı.
- **Kontrol tablosu bu PR için:** `docs/sozluk-bekleyen.csv` (sadece bu 164 kelime; emin olmadıklarım en üstte).
  - **Emin olmadığım 4 kelime (öğrenciye gizli):** Golf (cümlede VW Golf araba; spor olarak das Golf), Jugendliche (der/die, sıfattan isim; cümlede çoğul), Sandwich (das/der), Service (der/das; das Service = yemek takımı).
  - **Not düştüklerim (görünüyor):** Rückenschmerz (çoğu zaman çoğul), Gericht (yemek; mahkeme), Pension (pansiyon; emekli maaşı), Strom (elektrik; akıntı), Decke (battaniye; tavan).
- **Ayıklama:** A1'deki kurallar aynen. Ek olarak "Ja/Nein-Frage:", "W-Frage:", "Gib einen Rat:" yönergeleri ve dil bilgisi terimleri (Subjekt, Akkusativ, Kasus, Hauptsatz, Futur I, Gegenwart/Vergangenheit/Zukunft …) alınmıyor.
- **Değişmeyenler:** Sorularda sadece `vocab` eklendi (10 dosya otomatik karşılaştırıldı). Sınav setlerinde liste yok.
- **Test:** `tests/vocab.mjs` (kelime listesi olan 29 konunun ilk sorusu tarayıcıda), `check-grammar`, `check-exams`, `build-search-index --check`, `sozluk --check` geçti; herkese açık sayfalarda konsol hatası yok.
- **Durum:** Tabloyu kontrol ettin (2026-11-04), hepsi uygun. Golf, Sandwich, Service önerilen artikellerle görünüyor. Jugendliche "der/die Jugendliche – genç" olarak gösteriliyor (sözlükte artık iki artikelli giriş yazılabiliyor: `"article": "der/die"`); notu düzeltildi. 673 kelimenin hepsi `checked: true`. PR #40 birleştirildi.

## 2026-11-04 · Kelime listesi: A1'in kalan 16 konusu

- **Kapsam:** A1'in Artikel dışındaki 16 konusu (3098 soru). 2429 A1 sorusunda artık kelime listesi var; kalan sorularda isim yok (ör. sadece zamir, sayı ya da fiil soruları).
- **Sözlük:** 236 yeni kelime, toplam 509. Pilottaki 273 kelimeye dokunulmadı.
- **Kontrol tablosu bu PR için:** `docs/sozluk-bekleyen.csv`. Sadece henüz kontrol edilmemiş, yani bu PR'da gelen 236 kelime var; emin olmadıklarım en üstte. Bütün sözlük yine `docs/sozluk-kontrol.csv`'de.
  - **Emin olmadığım 2 kelime:** Bonbon ve Poster (das/der); kontrolden sonra das olarak görünüyor.
  - **Not düştüklerim (görünüyor):** die Leiter = merdiven (der Leiter = yönetici), Kopfschmerz ve Nudel (çoğu zaman çoğul), Viertel (çeyrek; semt), Schloss (şato; kilit).
- **Ayıklama kuralları (pilottan farklı olarak eklenenler):**
  - Türkçe durum ve çeviri cümleleri ("Durum: …", "Telefonun yeni. Onu her gün kullanıyorsun.") listeye girmiyor; içlerindeki Almanca alıntılar („…“) giriyor.
  - "Korrigiere"/"Hatalı" sorularında sadece doğru cümleye bakılıyor, yanlış biçimler alınmıyor.
  - "Herr/Frau + soyadı" (Frau Keller, Herr Koch) listeye girmiyor; soyadı da unvan da alınmıyor.
  - Essen, Lesen, Morgen gibi kelimeler sadece önlerinde artikel veya edat varsa isim sayılıyor ("beim Kochen", "jeden Morgen"); "Lesen Sie …" ve "Morgen habt ihr Zeit" alınmıyor.
  - Emir kipleri, kişi ve şehir adları, artikelsiz ülkeler, dil adları (Englisch, Spanisch) alınmıyor.
- **Değişmeyenler:** Sorularda sadece `vocab` eklendi; başka hiçbir alan değişmedi (16 dosya otomatik karşılaştırıldı). Sınav setlerinde liste yok.
- **Test:** `tests/vocab.mjs` genişletildi: kelime listesi olan her konunun ilk sorusu tarayıcıda kontrol ediliyor (19 konu); hepsi geçti. `tests/search.mjs`, `check-grammar`, `check-exams`, `build-search-index --check`, `sozluk --check` de geçti.
- **Durum:** Tabloyu kontrol ettin (2026-11-04), hepsi uygun. Bonbon ve Poster das olarak gösteriliyor; Bonbon'un notu düzeltildi ("Duden: der oder das; ikisi de doğru. Avusturya'da das kullanılır."). 509 kelimenin hepsi `checked: true`. PR #38 birleştirildi.

## 2026-11-04 · Alıştırma sonuç ekranı: konuya uyan övgü metni

- **Hata:** Sonuç ekranı her konuda "Harika! Artikel konusunda çok iyi gidiyorsun." diyordu; düşük puanda da artık olmayan "soldaki kısa özet"e yönlendiriyordu.
- **Yeni metinler (TR/DE/EN):**
  - %90 ve üstü: „{konu adı}“ konusunda çok iyi gidiyorsun.
  - %70–89: Yanlış yaptığın soruların açıklamalarını aşağıda bir kez daha oku.
  - %70'in altı: Aşağıdaki açıklamaları oku, sonra alıştırmayı yeniden çöz.
  - DE/EN'deki "Diese Wörter solltest du wiederholen" / "Review these words" başlığı da konudan bağımsız oldu: "Das solltest du wiederholen" / "Worth reviewing".
- **Önbellek sürümleri:** `app.js` v27, `quiz.js` v26.
- **Test:** Yeni `tests/result-message.mjs` (14 kontrol, hepsi geçti): üç puan aralığı, üç dil, metinlerde "Artikel"/"soldaki özet" kalmaması, 390/1440 px açık/koyu. `tests/vocab.mjs`, `tests/search.mjs`, `check-grammar` de geçti.
- **Durum:** PR #37 birleştirildi (2026-11-04).

## 2026-11-02 · Alıştırmalarda kelime listesi: pilot (madde 3)

- **Ne değişti:** Pilot konularda (A1 Artikel, A2 Dativ, B1 Relativsätze; 54 paket, 540 soru) her soru kontrol edilince, doğru da olsa yanlış da olsa, altında "Bu sorudaki kelimeler" çıkıyor: ör. **der** Bahnhof – tren istasyonu. Sonuç ekranında "Bu alıştırmadaki kelimeler" paketin bütün kelimelerini gösteriyor (tekrarsız, cümlelerdeki sırayla).
  - Sadece alıştırmalarda; sınav setlerinde yok.
  - DE/EN arayüzde de anlam Türkçe; başlık o dilde ve altında "Anlamlar Türkçe" notu.
  - Sadece çoğul kullanılan isimler işaretli: die Eltern (sadece çoğul) – anne baba.
  - Sözlük (`data/sozluk.json`, ~30 KB) sadece kelime listesi olan bir alıştırma açılınca yükleniyor. Yüklenemezse alıştırma listesiz çalışıyor.
- **Veri formatı (onayladığın):** Merkezi sözlük + sorularda anahtar.
  - `data/sozluk.json`: `"Bahnhof": { "article": "der", "tr": "tren istasyonu", "checked": false }`. İsteğe bağlı alanlar: `pluralOnly`, `unsure`, `note`. Aynı yazılışlı iki isim için `"See|die"` gibi bir anahtar ve `"word": "See"`.
  - Sorularda: `"vocab": ["Bahnhof", "Hotel"]`. Cümledeki çekimli ve çoğul biçimler sözlük biçimine çevrildi (den Kindern → das Kind, die Bücher → das Buch).
  - Alınmayanlar: Almanca yönergelerdeki kelimeler (Satz, Variante, Frage passt …), kişi ve şehir adları, artikelsiz ülkeler (Spanien, Österreich), "nach Hause" gibi kalıplar. Artikelli ülkeler (die Schweiz, die Türkei) listede.
  - Sorulardaki başka hiçbir alan değişmedi (otomatik karşılaştırmayla doğrulandı).
- **Sözlük:** 273 kelime, artikel ve anlamları ben yazdım; hepsi `checked: false`.
  - **Emin olmadığım 3 kelime (öğrenciye gizli, kontrolünü bekliyor):** Bank (banka mı bank mı), Karte (bilet / kart / harita), Laptop (der ve das ikisi de doğru). Kontrol edince görünür olurlar.
  - Not düştüğüm diğerleri (görünüyor): See (der See = göl, die See = deniz), Fräulein (eskimiş).
- **Kontrol tablosu:** `docs/sozluk-kontrol.csv` (Excel'de açılır; noktalı virgülle ayrılmış, Türkçe harfler doğru). Emin olmadıklarım en üstte. Sütunlar: Kelime, Artikel, Türkçe anlam, Sadece çoğul, Emin değilim, Not, Kontrol edildi, Soru sayısı, Konular, Örnek cümle.
  - **Düzeltme yolu:** Tabloda Artikel, Türkçe anlam, Not ve evet/hayır sütunlarını değiştirip bana geri gönder. `node scripts/sozluk.mjs --import tablo.csv` sözlüğe işler.
  - `node scripts/sozluk.mjs --check` GitHub'da çalışıyor: sözlükte olmayan anahtar, yanlış artikel veya eski tablo hata veriyor.
- **Diller:** Yeni metinler TR/DE/EN. **Önbellek sürümleri:** `app.js` v26, `quiz.js` v25, `exercises-hub.css` v7.
- **Test:** Yeni `tests/vocab.mjs` (24 kontrol, hepsi geçti): doğru ve yanlış cevap, Enter ile yazmalı yanlış cevap, dil değişimi, sonuç listesi, gizli kelimeler, sadece çoğul, sınav setinde liste olmaması, sözlük yüklenemezse çalışma, 390/1440 px açık/koyu. `tests/search.mjs`, `tests/exams/next.mjs`, `check-grammar`, `check-exams`, `build-search-index --check`, `sozluk --check`, `npm run test:placement` de geçti.
- **Durum:** Tabloyu kontrol ettin (2026-11-04): Bank, Karte, Laptop doğru; 273 kelimenin hepsi `checked: true`, emin olunmayanlar artık görünüyor. PR #36 birleştirildi.
- **Fark ettiğim ama dokunmadığım:** Sonuç ekranındaki övgü metinleri (`resultPerfect` vb.) her konuda "Artikel konusunda çok iyi gidiyorsun" diyor ve kapalı olan "soldaki özet"ten bahsediyor. Ayrı küçük bir iş.

## 2026-11-02 · Alt başlıklarda arama (madde 2)

- **Alıştırmalar:** Arama artık konuların yanında alıştırma paketlerinin başlıklarında da arıyor. Eşleşen paketler konu kartlarının altında "Alıştırma paketleri" başlığıyla listeleniyor (seviye, paket adı, hangi konuda olduğu). Tıklayınca alıştırma ilk sorusuyla doğrudan açılıyor; geri tuşu listeye döndürüyor.
  - Paket başlıkları küçük bir dizinde: `data/search-index.json` (856 paket, ~100 KB). Sadece arama kutusuna yazmaya başlayınca yükleniyor. Dizin yüklenemezse konular yine aranıyor, kısa bir not çıkıyor.
  - **Yeni paket eklenince:** `node scripts/build-search-index.mjs` çalıştırılmalı. GitHub'daki "Grammar coverage" kontrolü dizin eskiyse hata veriyor (`--check`). AGENTS.md'ye de yazıldı.
- **Gramer:** Arama ders bölümlerinin başlıklarında da arıyor ("Ders bölümleri"). Tıklayınca ders o bölümden açılıyor ve bölüm başlığı odaklanıyor. Yeni adres biçimi: `#grammar/A1/artikel/3` (3. bölüm). Eski `#grammar/A1/artikel` adresleri aynen çalışıyor. B2'de henüz yazılı ders olmadığı için B2 bölümü yok.
- **Kararlar:**
  - Konusu zaten eşleşen paketler/bölümler ayrıca listelenmiyor (ör. "artikel" araması Artikel konusunun 12 paketini tekrar göstermiyor); o konuya kartından gidiliyor. Liste en fazla 40 sonuç gösteriyor, kalanı için "aramayı daralt" notu var.
  - Büyük/küçük harf, Almanca ve Türkçe özel harfler fark etmiyor ("baglam" = "bağlam", "ubung" = "Übung", "İsim" = "isim"). Alt başlık sonuçlarında eşleşme kelime başında aranıyor; yoksa "isim" araması "değişim"i de buluyordu.
  - Arama kutularının metni: "Konu veya alıştırma ara…" ve "Konu veya ders bölümü ara…". Yeni metinler TR/DE/EN.
- **Önbellek sürümleri:** `base.css` v8 (bütün sayfalar), `app.js` v25, `quiz.js` v24, `grammar.js` v17.
- **Test:** Yeni `tests/search.mjs` (36 kontrol, hepsi geçti). `check-grammar`, `check-exams`, `build-search-index --check`, `tests/exams/next.mjs` ve `npm run test:placement` de çalıştırıldı.
- **Durum:** PR #35 birleştirildi (2026-11-02).

## 2026-11-02 · Seviye testi: her gün otomatik silme (GitHub Actions, madde 7)

- **Durum:** PR #34 birleştirildi (2026-11-02). Kuralları yayınladın, elle çalıştırılan ilk deneme başarılı (yeşil ✓). 3 Kasım'daki zamanlanmış çalışma, kurallar o sırada henüz yayınlanmadığı için hata vermişti; bundan sonra her gün çalışacak.
- **Neden:** Silme şu ana kadar sadece yönetim sayfası açılınca oluyordu. Senin isteğinle artık senden bağımsız.
- **Nasıl:** `.github/workflows/placement-cleanup.yml` her gün 03:23 UTC'de `scripts/placement-cleanup.mjs`'i çalıştırır; `expireAt` tarihi geçmiş sonuçları siler.
  - **Servis hesabı anahtarı yok.** Servis hesabı kurallardan geçmediği ve Firestore'da tek bir koleksiyonla sınırlanamadığı için, sızarsa bütün öğrenci verisi açılırdı. Onun yerine Firebase Authentication'da ayrı bir "temizlik hesabı" var; script bu hesapla giriş yapıyor ve kurallardan geçiyor.
  - **Kurallar (`cleanupUid()`):** Bu hesap sadece `expireAt <= şimdi` ile sınırlı sorgu yapıp süresi dolmuş sonucu silebilir. Tek belge okuma, değiştirme, süresi dolmamış sonucu silme, öğrenci verisi okuma, profil ya da seviye testi sonucu oluşturma yok.
  - **Kişisel veri GitHub'a gelmiyor:** Sorgu sadece belge kimliklerini istiyor; ad ve e-posta indirilmiyor. Günlükte sadece silinen sayı var.
  - **Yedek:** Yönetim sayfasındaki silme duruyor.
- **Gizlilik metni:** Değişmedi ("6 ay sonra otomatik olarak silinir"). Kurulum bitince bu ifade doğru olacak; kurulum bitene kadar silme yine sadece yönetim sayfasında oluyor.
- **Test:** `npm test` 104/104 (4 yeni kural testi), yeni `npm run test:cleanup` 8/8 (emülatörde uçtan uca: 205 sonuç 200'lük gruplarla siliniyor, süresi dolmamışlar kalıyor, sorgu cevabında kişisel veri yok, yanlış şifrede hata kodu, secrets boşken hata yok), `npm run test:placement` geçti. GitHub'daki kural testleri iş akışına `test:cleanup` eklendi.
- **Senin yapman gerekenler** (ayrıntı: `docs/seviye-testi.md` → "6 ay sonra silme"):
  1. ✔ Temizlik hesabı açıldı; UID `EUQMPh6R4SM8SKDuxZyZodvCBp43` `firestore.rules` → `cleanupUid()`'e yazıldı.
  2. ✔ GitHub Secrets: `CLEANUP_EMAIL` ve `CLEANUP_PASSWORD` eklendi.
  3. Kuralları Firebase Console → Firestore → Kurallar'da **yayınla** (PR #34 birleştikten sonra).
  4. GitHub → Actions → "Seviye testi otomatik silme" → **Run workflow** ile ilk deneme.

## 2026-11-02 · Sınav setlerinde "Sonraki alıştırma" (madde 1)

- **Ne değişti:** Bir set kontrol edilince sonuç kutusunda ve sayfa sonunda "Sonraki alıştırma" çıkıyor; altında sıradaki setin adı yazıyor (ör. "Teil 1 · Ferien im Tierheim").
  - Sıra: aynı Teil içinde set sırasıyla, son setten sonra bir sonraki Teil'in ilk seti (Teil 1 set 1 → … → set 5 → Teil 2 set 1). Sadece sitede çözülen setler sayılıyor; dışarıya giden bağlantılar atlanıyor.
  - Bölümün son setinde: "Bu bölümün son setine geldin…" notu, "Bölüm listesine dön" ve "Teil listesine dön" (TestDaF'ta "Aufgabe listesine dön").
  - "Tekrar çöz" duruyor, ikincil düğme oldu. Kontrol etmeden önce sonraki bağlantısı görünmüyor.
  - Bütün sınavlarda ve bölümlerde çalışıyor: Lesen, telc Sprachbausteine, DTZ (seviye adımı yok), TestDaF.
- **Diller:** Yeni metinler TR/DE/EN (`task…` anahtarları, `js/app.js`).
- **Önbellek sürümleri:** `app.js` v24 (index.html ve privacy.html), `exam-task.js` v11, `exams.js` v6, `exam-task.css` v9.
- **Test:** Yeni `tests/exams/next.mjs` (32 kontrol, hepsi geçti): sıra, Teil geçişi, bölüm sonu, Sprachbausteine, DTZ, TestDaF, dil değişimi, odak, sayfa yenilenmemesi, geri tuşu, 390/1440 px açık/koyu taşma. Mevcut sınav testleri, `check-grammar` ve `check-exams` de çalıştırıldı (sonuçlar PR'da).
- **Durum:** PR #33 birleştirildi (2026-11-02).

## 2026-10-27 · Seviye testi: TTL yerine yönetim sayfasında silme

- **Neden:** Firestore TTL faturalandırma istiyor; proje Spark planında. Yukarıdaki "TTL politikası oluştur" adımı geçersiz.
- **Yeni yöntem:**
  - Yönetim sayfası her açıldığında `expireAt ≤ şimdi` olan sonuçları siliyor (sorgu 200'erli gruplar hâlinde, batch ile).
  - Sayfanın üstünde kısa bir bilgi çıkıyor: kaç sonuç silindi, silinecek sonuç yoksa "yok", hata olursa uyarı.
  - Silmeye kurallar zaten sadece öğretmene izin veriyor; kural değişikliği yok.
- **`expireAt`:** Kayıtlarda kalıyor; faturalandırma açılırsa TTL politikası doğrudan çalışır (`docs/seviye-testi.md`).
  - `firestore.indexes.json`'daki TTL ayarı çıkarıldı. O ayar `expireAt` indeksini kapatıyordu, bu da silme sorgusunu canlıda bozardı. Ayrıca Spark planında yayınlanamazdı.
- **Hata düzeltmesi:** Testi atlayan ("Hiç Almanca bilmiyorum") öğrencinin yönetim detayında, boş bölümler yüzünden ekrana "null" yazısı çıkıyordu; düzeltildi.
- **Önbellek sürümleri:** `placement.js` v3, `placement.css` v2, `placement-admin.js` v2.
- **Test:** `npm run test:placement` 232 kontrol, hepsi geçti. Yeni kontroller:
  - süresi dolmuş 2 kaydın silinmesi ve bilgi notunun sayfanın en üstünde görünmesi,
  - süresi 1 saat sonra dolacak kaydın kalması,
  - kalan kayıtlarda `expireAt`'in durması,
  - "yok" bilgisi,
  - "null" hatası.
- **Bekliyor:** Gizlilik metnindeki saklama süresi ifadesi ve testteki onay kutusu ("en fazla 6 ay"). Önerim sana iletildi; onayını bekliyor.

## 2026-10-27 · Gizlilik politikasından adres kaldırıldı

- **Senin isteğinle:** `privacy.html`'in "Sorumlu" bölümünden posta adresi üç dilde de kaldırıldı. Kalan iletişim bilgisi: ad ve e-posta.
- **Son güncelleme:** 27 Ekim 2026.
- **Test:** `npm run test:placement` 223 kontrol, hepsi geçti; sayfada adres olmadığı da kontrol ediliyor.
- **Kalıcı karar (senin isteğin):** Ev adresin hiçbir yerde yayınlanmayacak.
  - `docs/veli-onay-formu.md`'den de (TR ve DE) kaldırıldı; orada da sadece ad ve e-posta kaldı.
  - Depodaki dosyalarda (PDF ve görseller dahil) adres artık geçmiyor.
  - İleride bir Impressum yapılırsa ev adresi değil, tebligat alınabilen bir hizmet adresi (Impressum-Service / c/o) kullanılacak.
- **Git geçmişi temizlendi (onayınla, 27.10.2026):**
  - `git filter-repo --replace-text` ile adres bütün geçmişten silindi; main ve 33 `claude/…` dalı `--force-with-lease` ile gönderildi. Dal silinmedi.
  - Bugünkü dosyalar birebir aynı; main'in dosya ağacı değişmedi.
  - Bütün commit kimlikleri değişti. Bu belgede ve eski raporlarda geçen kısa commit kimlikleri (ör. 444f4eb, 5e80ce3) artık eski geçmişe ait.
- **Hâlâ kalan:** GitHub'ın PR'lar için sakladığı eski kopyalar. Şu PR'larda adres var: #16, #18–25, #27–31. Eski commit'ler kimlikleriyle (ör. `9e363ad`) GitHub'da açılabiliyor. Bunları ancak GitHub Destek silebilir; talep adımları sana iletildi.

## 2026-10-26 · Gizlilik politikası tamamen TR/DE/EN; Impressum kontrolü

- **Diller:** `privacy.html`'deki metnin tamamı üç dilde, üç ayrı blokta (`data-privacy-lang`). Dil düğmesine göre yalnızca biri görünüyor. Sayfa başlığı ve açıklaması da dile göre değişiyor. JavaScript kapalıyken Türkçe görünüyor.
- **Metinler:**
  - Türkçe metin değişmedi.
  - Almanca resmî Datenschutzerklärung dilinde, „Sie“ hitabıyla; hukuki dayanaklar „Art. 6 Abs. 1 lit. … DSGVO“ biçiminde.
  - İngilizce „Art. 6(1)(…) GDPR“ biçiminde.
  - „şifrelenmiş özet“ ifadesi DE/EN'de teknik olarak doğru karşılığıyla çevrildi: „Hashwert“ / „hash“.
- **Bağlantılar:** `privacy.html#seviye-testi` gibi bağlantılar hangi dil seçiliyse o dildeki 5a bölümüne gidiyor (`data-anchor`, `js/privacy.js` v2).
- **Testler:** `npm run test:placement` 217 kontrol, hepsi geçti; gizlilik sayfası için 71 kontrol (üç dil, iki tema, 390 px, tek dil görünürlüğü, bağlantılar, JavaScript kapalı).
- **Impressum:** Sitede yok. Gerekli bilgilerin listesi sana iletildi. Bilgiler gelene kadar sayfa oluşturulmayacak.
- **Hukuki kontrol:** „Bu metin hukuki olarak kontrol edilmektedir“ notu üç dilde de duruyor. Almanca ve İngilizce metinler de hukuki kontrolden geçmeli.

## 2026-10-26 · Gizlilik politikası: seviye testi bölümü (TR/DE/EN)

- **Senin onayınla `privacy.html`'e eklenenler:**
  - Yeni bölüm „5a. Seviye testi“: hangi veriler, amaç, Firebase (Google) ve ABD aktarımı, hukuki dayanak, 6 ay saklama, e-postayla silme talebi.
  - Bölüm 2'de yeni localStorage maddesi (`baPlacement`, `baPlacementSent`).
  - Bölüm 3'te GoatCounter sayfa listesine seviye testi.
  - Bölüm 6'da "öğrenci ve seviye testi verileri".
  - Bölüm 11'de silme talebi.
  - Son güncelleme: 26 Ekim 2026.
- **Firebase cümlesi:** "Giriş yapmamış ziyaretçiler için Firebase yüklenmez" yerine, seviye testinde "Sonucu gönder"e basınca yüklendiğini söyleyen cümle geldi.
- **Diller:**
  - Değişen ve yeni kısımlar dil düğmesine göre TR/DE/EN değişiyor. Metinler `js/privacy.js`'de; `data-privacy` işaretli öğelere yazılıyor, çünkü `app.js`'in çevirisi bağlantı ve `<code>` içeren metinleri düz yazıya çevirirdi.
  - Sayfanın geri kalanı eskisi gibi sadece Türkçe. DE/EN seçildiğinde sayfa karışık dilde görünüyor; bütün sayfanın çevirisi ayrı bir iş.
- **Diğer:**
  - Testteki onay kutusunun bağlantısı artık doğrudan `privacy.html#seviye-testi`'ye gidiyor (`placement.js` v2).
  - `privacy.html` artık `app.js` v23'ü yüklüyor.
- **Test:** `npm run test:placement` 203 kontrol, hepsi geçti; bunların 57'si gizlilik sayfası için (üç dil, iki tema, 390 px, tarih, bağlantılar, dil değiştirme).

## 2026-10-26 · Seviye tespit sınavı (#seviye-testi) ve yönetim sayfası

**Canlıda çalışması için senin yapman gerekenler** (ayrıntılar: `docs/seviye-testi.md`):
1. Firebase Console → Authentication → Sign-in method → **Anonim**'i aç.
2. `firestore.rules`'u yayınla.
3. `placementTests` / `expireAt` için **TTL politikası** oluştur.

1 ve 2 yapılmadan sonuç gönderilemez. Öğrenci "gönderilemedi" mesajını ve e-posta adresini görür.

**Adresler:**
- Test: `https://bozkurtacademy.com/#seviye-testi`
- Yönetim: `https://bozkurtacademy.com/#yonetim/seviye-testleri`; önce `giris.html`'den öğretmen hesabıyla giriş.

**Yapılanlar:**
- **Soru bankası** (`data/seviye-testi/sorular.json`): 5 blok (A1, A2, B1, B2, C1). Her blokta 7 dilbilgisi/kelime sorusu (çoğu seçenekli boşluk doldurma, birkaçı çoktan seçmeli) ve bir okuma metniyle 3 soru, toplam 50 soru. Her sorunun `id`, `topic` (sitedeki konu kimlikleri) ve bloğu üzerinden seviyesi var.
- **Akış:**
  - Giriş ekranı → A1 → … Bir blokta ≥ 6/10 doğru yapan sonraki bloğa geçer, yapamayanda test biter.
  - Sonrasında isteğe bağlı yazma görevi; seviyeye göre beklenen uzunluk gösteriliyor.
  - Sonuç ekranı: tahmini seviye, açıklama, bloklara göre doğru sayısı, zorlandığı konular ve bağlantıları, "tahmini sonuç" notu.
  - Ardından form → teşekkür ekranı.
  - "Hiç Almanca bilmiyorum" testi atlayıp A0 ile doğrudan forma geçiyor.
- **Bağlantılar:**
  - Dersler sayfasının altında kart.
  - İletişim sayfasında "Almanca seviyen" maddesinin yanında not. İletişim formunda ayrı bir seviye alanı olmadığı için, seviyenin sorulduğu yer bu madde.
  - Ana sayfada, butonların altında küçük "Seviyeni ölç".
  - Menüde öğe yok.
- **Yönetim sayfası:**
  - Liste: tarih, ad, seviye, hedef; en yeni üstte, okunmamışlar "Yeni" işaretli ve solda yeşil çizgi.
  - Arama (ad/e-posta) ve seviye filtresi.
  - Detay: form bilgileri, bloklar, konu bazında hatalar, yanlış sorular (soru metni, öğrencinin cevabı, doğru cevap), yazma metni, süre, otomatik silinme tarihi.
  - Okundu/okunmadı, kendi notun, onaylı silme.
- **Firestore:** `placementTests` ve `placementLimits` kuralları, 18 yeni kural testi (`npm test` 100/100). TTL için `firestore.indexes.json`'a `fieldOverrides` eklendi.
- **Sayaç:** Test `/#seviye-testi` olarak ayrı sayılıyor, `#yonetim/…` hiç sayılmıyor (`js/analytics.js`).
- **Testler:** `npm run test:placement` (Playwright + emülatör, 146 kontrol, hepsi geçti). Mevcut testler: kural testleri, `check-grammar`, `check-exams`, `tests/exams/*` geçti.
- **Önbellek sürümleri:** `app.js` v23, `analytics.js` v4; yeni dosyalar v1.

**Kör çözüm ve seviye değerlendirmesi** (bağlamsız alt ajan, cevapsız ve karışık kopya):
- 50/50 uyuştu.
- Ajan her soruya ve metne ayrıca kendi tahmini CEFR seviyesini verdi; bloklar A1 → C1 düzgün basamaklanıyor.
- Ajanın işaretleriyle değiştirilenler:
  - A2-perfekt'te Plusquamperfekt olabilen „waren“, B1-passiv'de „ist“ ve C1-satzstellung'da bölgesel varyantlar çıkarıldı.
  - Dünya bilgisiyle çözülen A1/A2 kelime soruları değişti (Glas → Wasser, Ärztin → Rezept).
  - B1 okuma başlığı ilk soruyu ele veriyordu („Ausleihen statt kaufen“ → „Ein Laden der anderen Art“).
  - B2'de B1 düzeyinde kalan Partizip I, je–desto ve Nominalisierung soruları zorlaştırıldı.
  - B1'deki B2 kelimesi „Zweck“ çıkarıldı.
- Değişen 9 soru yeniden kör çözüldü: 9/9.
- Doğru cevabın belirgin biçimde en uzun olduğu okuma seçenekleri dengelendi.

**Kararlar ve gerekçeler:**
- **Sayfa yapısı:** Test ve yönetim `index.html` içinde hash sayfası olarak duruyor (`BA_PAGES`'e eklendi), çünkü istenen adresler bunlardı. Firebase sadece "Sonucu gönder"de (`js/account/placement-submit.js`) ve yönetim sayfasında yükleniyor; ziyaretçi için gizlilik metnindeki "Firebase yüklenmez" durumu teste kadar korunuyor.
- **"Bilmiyorum" seçeneği:** Her soruda var ve yanlış sayılıyor. Tahmini azaltır, sonuç daha doğru olur.
- **Seviye hesabı:** Geçilen en yüksek blok. Geçilemeyen blokta 4–5 doğru varsa "X – Y'ye yakın". Hiçbir blok geçilmezse A0.
- **Yazma görevinde beklenen uzunluk:** A0/A1 20–40, A2 40–70, B1 80–120, B2 120–160, C1 150–200 kelime.
- **Seçenek sırası:** Her yeni denemede karışıyor. Aynı deneme içinde yenilemede sıra korunuyor, yoksa seçilen cevap yer değiştirirdi.
- **Süre:** Sayaç gösterilmiyor. Sadece test ekranı açık ve görünürken sayılıyor (sekme arka plandayken veya ertesi gün devam edilirse bekleme süresi eklenmiyor); en fazla 6 saat.
- **Yanlış cevaplar ve konu hataları neden metin alanı:** Kurallar liste/harita içindeki değerleri tek tek denetleyemiyor. Metin olunca biçim (regex) ve boyut sınırı kesin uygulanıyor. Yönetim sayfası bunları ayrıştırıyor.
- **expireAt:** Tarayıcı sunucu saatini bilemediği için kurallar `createdAt` (= sunucu saati) + 183 gün ± 1 gün kontrol ediyor; testte fark 183,00 gün çıktı.
- **Bekleme süresi:** Sonuç ile `placementLimits/{uid}` aynı batch'te yazılmak zorunda. Bekleme belgesi sonucun kimliğini taşıdığı için tek batch'te iki sonuç yazılamıyor; belge 10 dakikadan önce güncellenemiyor.
- **Yönetim sayfası dili:** Öğretmen paneli gibi sadece Türkçe. "Erişimin yok" mesajı üç dilde.
- **Yetki:** Mevcut `isTeacher()` (UID) kullanıldı; ayrı bir admin rolü (custom claim) eklenmedi, çünkü Admin SDK gerektirir.
- **CI:** Tarayıcı testleri CI'a eklenmedi (Playwright tarayıcısı ve emülatör ister). Kural testleri mevcut iş akışında çalışıyor.

**Bilinen sınırlar:**
- **Anonim hesaplar ve bekleme süresi:** Anonim hesaplar sınırsız açılabildiği için kararlı biri her gönderimde yeni anonim hesap açarak 10 dakikalık bekleme süresini aşabilir. Kurallar alan ve boyut sınırlarını yine uygular. Gerekirse ileride **Firebase App Check** (reCAPTCHA Enterprise) eklenebilir; şimdilik eklenmedi.
- **Soru bankası herkese açık:** `data/seviye-testi/sorular.json` cevaplarla birlikte açık; statik sitede başka yolu yok. Seviye testi için kabul edilebilir.
- **Gizlilik metni:** `privacy.html` değiştirilmedi. Önerilen ekler `docs/seviye-testi.md` sonunda: Firebase'de (Google) işleme, 6 ay saklama, e-postayla silme talebi, localStorage anahtarları, GoatCounter listesi. `docs/privacy-policy.md` (olgu listesi) güncellendi.

## 2026-10-26 · Lesen son tur: TestDaF Aufgabe 7 gerçek formatta, telc C1 cevap biçimi

- **TestDaF dijital Aufgabe 7:** Her set artık tek özet (14 cümle, üç paragraf) ve içinde üç yanlış cümle. Öğrenci üç cümle seçer, en fazla üç seçilebilir; her doğru seçim 1 puan (soru 32 = 32–34). Yanlış cümlelerin yeri setlere göre değişiyor; bazı setlerde ikisi aynı paragrafta. `fehlersatz` tipi yerine çoklu seçimli `fehlerauswahl` geldi (oynatıcı, puanlama, `check-exams` ve testler güncellendi).
- **Tahmin edilebilir yanlış cümleler:** Genel bilgiyle ya da özetin başka bir cümlesiyle anlaşılan yanlışlar kaldırıldı. Yeni yanlışlar tek bir somut ayrıntıyı (miktar, malzeme, kişi, katılımcı grubu, neden) değiştiriyor ve ancak metne bakınca anlaşılıyor.
- **telc C1 Hochschule soru 24:** Doğru cevap 1, 3 ve 5. setlerde kısa ve tek parçalı, 2 ve 4. setlerde iki parçalı. Her sette bir çeldirici daha uzun ve iki parçalı; doğru cevap hiçbir sette en uzun değil, yalnız birinde en kısa. Yalnız çeldiricilerde görülen „daher“ bağlacı azaltıldı.
- **Yeni kural (`docs/sinav-setleri.md`):** Doğru cevap biçim ve uzunluk bakımından öne çıkmaz (tüm seviyeler, tüm seçmeli görevler).
- **Kör çözüm:** Aufgabe 7 15/15, telc C1 soru 24 ve set soruları 60/60. Kör çözücü biçim stratejileriyle (en kısa / en uzun) doğruya ulaşamadı. Değişen set-4 özeti ayrıca yeniden kör çözüldü (3/3).
- **Not:** Aufgabe 7 set-5'teki bir yanlış yıl (1700) metinsiz de uzmanlık bilgisiyle bulunabilir; sıradan öğrenci için metin gerekli.

## 2026-10-26 · Lesen ekleri: TestDaF dijital Aufgabe 2 ve 7, telc C1 ana fikir soruları, telc A2 set değişikliği

- **TestDaF dijital Aufgabe 2 (Textabschnitte ordnen):** 5 set. Giriş paragrafı sabit; A–D paragraflarına sıra numarası (2–5) seçilir. Yeni soru tipi `reihenfolge`: sayı düğmeleri en az 44 px, telefonda tek satır.
- **TestDaF dijital Aufgabe 7 (Fehler in der Zusammenfassung):** 5 set. Özet üç paragrafa bölündü; her paragraftaki cümleler akan metin olarak tıklanır, öğrenci yanlış olanı seçer. Yeni soru tipi `fehlersatz`. Resmî sınavda özetteki üç yanlış cümle tek metinde aranıyor (≈); bizde her paragrafta bir tane.
- **telc C1 Hochschule Teil 3, soru 24:** beş setteki çeldiriciler aşırı genellemeler yerine metinle ilişkili ama ana fikri kaçıran ifadelerle değiştirildi (ikincil ayrıntı, eleştirmenin görüşü, metnin çürüttüğü ilk varsayım, vurguyu kaydıran sonuç).
- **telc A2 Teil 2 set-4:** köy sineması yerine „Vogelhäuser für den Stadtpark“ (bir sınıfın parka kuş evi yapması); anahtar aynı.
- **İnceleme ve kör çözüm:** TestDaF Aufgabe 2 ve 7 için 35/35, değişen telc C1 ve A2 soruları için 66/66 uyuştu. İnceleyiciler Aufgabe 2 set-4'te olası ikinci sıralamayı kapattı, Aufgabe 7'de doğru sayılan ama metinde olmayan çıkarımları düzeltti. Kör çözücü bazı özetlerde yanlış cümlenin başka bir özet cümlesiyle ele verildiğini buldu; bu cümleler değiştirildi (set-2, set-3, set-5) ve yeniden kör çözümde tutarlı çıktı. Seçili cümle koyu temada görünmüyordu; CSS düzeltildi.
- **Düzeltmediğim notlar:** Aufgabe 7'deki bazı yanlış cümleler genel bilgiyle tahmin edilebiliyor (ör. koyun sahiplerinin kurtları „sevinçle karşılaması“, jülyen yılının „çok kısa“ olması). C1 ana fikir sorularında doğru seçenek genellikle iki parçalı ve dengeli; birkaç çeldirici de öyle yazıldı.

## 2026-10-19 · Lesen tamamlama: 8 aşama (Goethe C1 → TestDaF kâğıt → TestDaF dijital → telc B1, A1, A2, B2, C1 Hochschule)

### Kaldığım yer
- Aşama 1, Goethe C1: bitti, main'e birleştirildi (813927f).
- Aşama 2, TestDaF kâğıt: bitti, main'e birleştirildi.
- Aşama 3, TestDaF dijital: bitti, main'e birleştirildi (00feb1c; Aufgabe 2 ve 7 atlandı). Modelltest PDF'leri çalışma alanından silindi.
- Aşama 4, telc B1: bitti, main'e birleştirildi (49db897).
- Aşama 5, telc A1: bitti, main'e birleştirildi (7c9acb2).
- Aşama 6, telc A2: bitti, main'e birleştirildi (cfb9104).
- Aşama 7, telc B2: bitti, main'e birleştirildi (3e625fc).
- Aşama 8, telc C1 Hochschule: bitti, main'e birleştirildi. **8 aşamanın hepsi tamamlandı.**

### telc Deutsch A1 (Start Deutsch 1) Lesen: format tablosu
Start Deutsch 1, Goethe-Institut ile telc'in ortak geliştirdiği sınav; telc A1 ile Goethe A1'in formatı aynı (✔). Bu yüzden tablo Goethe A1 tablomuzla aynı; içerik tamamen yeni (Goethe A1'in hiçbir konusu, durumu, adı veya tabelası tekrar edilmiyor).

| Teil | Metin | Görev | Soru | Süre |
|---|---|---|---|---|
| 1 | İki kısa kişisel metin (e-posta, not, SMS) (✔) | richtig/falsch, örnek 0 (✔) | 1–5 (✔) | ~8 dk (≈) |
| 2 | Her soru için iki kısa ilan/web sayfası a ve b (✔) | Duruma uyan ilan: a veya b, örnek 0 (✔) | 6–10 (✔) | ~8 dk (≈) |
| 3 | Kısa tabela, duyuru, not (✔) | richtig/falsch, örnek 0 (✔) | 11–15 (✔) | ~9 dk (≈) |

Toplam ~25 dk (✔).

**Aşama 5 bitti: 3 Teil × 5 set (15 set, 75 soru).** İçerik Goethe A1'den tamamen bağımsız; konular, durumlar, adlar ve tabelalar tekrar edilmiyor.
- Kör çözüm pilotta 30/30, set 3–5'te 50/50 uyuştu (değişen pilot T3 set-1 de yeniden çözüldü).
- İnceleyiciler A1 üstü kelimeleri sadeleştirdi (Minigolf, Fitnessstudio, PIN, Spielsachen, Kellner …), kelime gibi görünen süslü işletme adlarını basit adlarla değiştirdi, yer belirleyiciyse iki ilanda da yer adı geçirdi, kısmen doğru olabilen yanlış ifadeleri netleştirdi („In den Räumen vom Museum …“).
- İki başlık sitede zaten vardı, değiştirildi: „Ein Kindergeburtstag“, „Sport im Verein“.

**Düzeltmediğim notlar:** Zirkus, Größe, Rezept gibi birkaç kelime A1 sınırında; Türkçe açıklamada çevrildikleri için bırakıldı. Bazı Teil 3 ifadeleri (ör. çocuklar daha az öder) genel bilgiyle tahmin edilebiliyor.

### telc Deutsch A2 (Start Deutsch 2) Leseverstehen: format tablosu
Kaynak: telc Übungstest açıklamaları ve hazırlık sitelerinin özetleri (arama sonuçları; resmî PDF'lere ağdan erişilemedi). ✔ = birden çok kaynakta doğrulandı, ≈ = tahmin veya bizim kararımız. Lesen ve Schreiben birlikte 50 dk (✔).

| Teil | Metin | Görev | Soru | Süre |
|---|---|---|---|---|
| 1 | Kısa gazete metni (✔), ~170–210 kelime (≈) | a/b/c, metin sırasıyla (✔) | 1–5 (✔) | ~10 dk (≈) |
| 2 | Basın metni, ~150 kelime (≈ tek kaynak) | richtig/falsch, metin sırasıyla (≈) | 6–10 (✔) | ~10 dk (≈) |
| 3 | 8 ilan a–h (✔) | Örnek 0 + 5 durum; bir durum için ilan yok: x; üç ilan artar (✔) | 11–15 (✔) | ~10 dk (≈) |

- **Bizim kararlarımız (≈):** Teil 1 ve 2'de örnek yok; Teil 3'te x tuzağı her sette başka bir koşula dayanıyor (yaş, tarih …).
- **Oynatıcı:** yeni eklenti gerekmedi (a/b/c, richtig/falsch, `"none": "x"` ve örnek 0 zaten var).

**Aşama 6 bitti: 3 Teil × 5 set (15 set, 75 soru).**
- Kör çözüm pilotta 30/30, set 3–5'te 45/45 uyuştu.
- İnceleyiciler A2 üstü kelimeleri sadeleştirdi (Chatgruppe, Einzelfahrt, Klinik, Kursgebühr, Konditorei, Umfragen …), yalnızca „metinde yok“ olan çeldiricileri metinle çelişen çeldiricilere çevirdi, bütçeleri sayıyla verdi, gerçek marka adlarını ve paralel dallarla çakışan adları değiştirdi.
- Teil 3'te x tuzakları her sette başka bir koşula dayanıyor: yaş, tarih, kendi ekipmanı, grup büyüklüğü, saat ücreti.

**Düzeltmediğim notlar:**
- Bazı Teil 3 durumları ilanla aynı anahtar kelimeyi paylaşıyor (Gitarre, Grill, Sonntag); çeldirici ilanlar yine de okumayı gerektiriyor.
- Konu yakınlıkları: yetişkin yüzme kursu (Goethe B1'de bir cümle), aşçıyla yemek kursu (telc A2 T2 set-1'e yakın), yeniden açılan köy sineması (Goethe A2 „Kinoabend im Dorf“a yakın; başlık değiştirildi: „Das alte Kino ist wieder offen“).
- T1 set-4 metni ~229 kelime, hedefin biraz üstünde.

### telc Deutsch B2 Leseverstehen + Sprachbausteine: format tablosu
Kaynak: hazırlık sitelerinin ve telc ipucu belgelerinin özetleri (arama sonuçları; resmî PDF'lere ağdan erişilemedi). ✔ = birden çok kaynakta doğrulandı, ≈ = tahmin veya bizim kararımız. Görev türleri telc B1 ile aynı, metinler daha uzun ve dil daha zor. Lesen ve Sprachbausteine birlikte ~90 dk (✔).

| Bölüm | Metin | Görev | Soru | Süre |
|---|---|---|---|---|
| Lesen Teil 1 | 10 başlık a–j, 5 metin (✔), metin başına ~90–140 kelime (≈) | Her metne bir başlık, beş başlık artar (✔) | 1–5 (✔) | ~15 dk (✔) |
| Lesen Teil 2 | Uzun makale, ~550–650 kelime (≈; kaynaklar 500–900 arası veriyor) | a/b/c (✔) | 6–10 (✔) | ~20 dk (✔) |
| Lesen Teil 3 | 12 ilan a–l (≈) | 10 durum; bir durum için ilan yok: x (≈) | 11–20 (✔) | ~30 dk (≈) |
| Sprachbausteine Teil 1 | Resmî mektup, ~200–260 kelime (≈) | Her boşluk için a/b/c, dil bilgisi (✔ bir kaynak; diğeri farklı) | 21–30 (✔) | ~12 dk (≈) |
| Sprachbausteine Teil 2 | Rapor, duyuru, okur mektubu (≈) | 15 kelimelik listeden 10 boşluk (✔) | 31–40 (✔) | ~13 dk (≈) |

**Aşama 7 bitti: Lesen 3 Teil + Sprachbausteine 2 Teil, her biri 5 set (25 set, 200 soru).**
- Kör çözüm pilotta 80/80 (bir yanlış çözücünün kendi dikkatsizliğiydi, sorulunca düzeltti), set 3–5'te 120/120.
- İnceleyiciler birbirine veya gerçek yerlere benzeyen 20'yi aşkın uydurma yer adını değiştirdi, başlıklardaki metin kelimelerini kaldırdı, Sprachbausteine'de ikinci doğru olabilecek seçenekleri değiştirdi („über die“, „allerdings“, „wodurch“, „entweder“), aynı sınavda iki kez geçen Plattdeutsch konusunu satranç dersiyle değiştirdi.
- Teil 3'teki x tuzakları her sette farklı: zorunlu meslek eğitimi, grup büyüklüğü, sözleşme süresi, erişilebilirlik, cihaz şartı.

**Düzeltmediğim notlar:** Vejetaryen kantin ve „ne istersen öde“ tiyatrosu Goethe B2'deki bazı konulara yakın (farklı bakış açısıyla). Sprachbausteine Teil 1 doğası gereği çoğunlukla bağlamdan bağımsız dil bilgisi.

### telc Deutsch C1 Hochschule Leseverstehen + Sprachbausteine: format tablosu
Kaynak: telc'in C1 Hochschule el kitabının özeti (arama sonuçları; resmî PDF'e ağdan erişilemedi). ✔ = kaynaklarda doğrulandı, ≈ = tahmin veya bizim kararımız. Leseverstehen ve Sprachbausteine birlikte 90 dk; bölüm süreleri yalnızca öneri (✔).

| Bölüm | Metin | Görev | Soru | Süre |
|---|---|---|---|---|
| Lesen Teil 1 · Textrekonstruktion | Akademik/popüler bilim metni ~450–550 kelime (≈) | Metinden çıkarılmış 6 cümle yerine konur (✔); 8 cümleden 2'si artar (≈) | 1–6 (✔) | ~20 dk (≈) |
| Lesen Teil 2 · Selektives Lesen | 4 kısa metin a–d (≈) | 6 ifade metinlere eşleşir (✔); bir metin birden çok kez seçilebilir (≈) | 7–12 (✔) | ~15 dk (≈) |
| Lesen Teil 3 · Detail- und Globalverstehen | Uzun akademik metin ~750–900 kelime (≈) | 11 ifade richtig/falsch/nicht im Text + 1 ana fikir sorusu (✔), ana fikir a–d (≈) | 13–24 (✔ sayı) | ~30 dk (≈) |
| Sprachbausteine | Tek metin (✔), ~380–450 kelime (≈) | 22 boşluk, her biri 4 seçenek, dil bilgisi ve sözcük (✔) | 25–46 (≈ numara) | ~25 dk (≈) |

- **Oynatıcı eklentisi:** yeni soru tipi `richtig-falsch-nichts` (Richtig / Falsch / Nicht im Text).

**Aşama 8 bitti: Lesen 3 Teil + Sprachbausteine, her biri 5 set (20 set, 230 soru).**
- Kör çözüm pilotta 91/92 (SB set-2 boşluk 29'daki ikinci okunabilen seçenek değiştirildi, yeniden çözümde doğru), set 3–5'te 157/157 (değişen pilot set de dahil).
- İnceleyiciler Goethe'deki konuları tekrar eden iki pilot metni (erteleme, can sıkıntısı) tamamen yeniden yazdı, ikinci okunabilen Sprachbausteine seçeneklerini değiştirdi („über die“, „allerdings“, „dessen“, „als“, „schauen“ …), uydurma kelimeli çeldiricileri gerçek kelimelerle değiştirdi, tarihsel ve bilimsel ifadeleri yumuşattı (Tambora, Pinatubo, Graunt 1662, Leeuwenhoek, Abbe).
- Başlık değişiklikleri: „Der Wert der Langeweile“ → „Wiesen unter Wasser“, „Prokrastination unter Studierenden“ → „Macht Musizieren klüger?“.

**Düzeltmediğim notlar:**
- Teil 3'teki ana fikir sorusunda (24) çeldiriciler aşırı genellemelerle elenebiliyor.
- Teil 2 set-3 („Sommerschulen im Ausland“) TestDaF'taki yaz okulu ilanlarıyla aynı metin türünde; konular farklı.
- Bazı popüler bilim arka planları gerçek araştırma alanlarını anımsatıyor (yön bulma deneyleri, lagün mercanları); veriler ve adlar uydurma.

### telc Deutsch B1 (Zertifikat Deutsch) Leseverstehen + Sprachbausteine: format tablosu
Kaynak: telc'in yayımladığı sınav yapısı ve örnek sınav açıklamaları (arama sonuçları). ✔ = kaynaklarda doğrulandı, ≈ = tahmin veya bizim kararımız. Lesen ve Sprachbausteine birlikte 90 dk (✔).

| Bölüm | Metin | Görev | Soru | Süre |
|---|---|---|---|---|
| Lesen Teil 1 | 10 başlık a–j, 5 kısa gazete metni (✔), metin başına ~60–90 kelime (≈) | Her metne bir başlık, beş başlık artar (✔) | 1–5 (✔) | 15 dk (≈) |
| Lesen Teil 2 | ~400 kelimelik gazete/dergi makalesi (≈) | a/b/c, metin sırasıyla (✔) | 6–10 (✔) | 20 dk (≈) |
| Lesen Teil 3 | 12 ilan a–l (✔), ~30–50 kelime (≈) | 10 durum ilanlara eşleşir; bir durum için ilan yok: x (✔) | 11–20 (✔) | 30 dk (≈) |
| Sprachbausteine Teil 1 | Yarı resmî/resmî mektup (✔), ~200 kelime (≈) | Her boşluk için a/b/c, dil bilgisi (✔) | 21–30 (✔) | 12 dk (≈) |
| Sprachbausteine Teil 2 | Mektup/rapor/duyuru (✔) | 15 kelimelik listeden 10 boşluk, beş kelime artar (✔) | 31–40 (✔) | 13 dk (≈) |

- **Oynatıcı eklentisi:** kelime listeli boşlukta seçilen kısa kelime boşluğun içinde görünüyor; testler Lesen dışındaki bölümleri (`sprachbausteine`) de dolaşıyor.
- **Bizim kararlarımız (≈):** örnek soru yok; Teil 3'te x tuzağı her sette başka bir nedene dayanıyor (yaş, yer, tarih, üyelik, dil).

**Aşama 4 bitti: Lesen 3 Teil + Sprachbausteine 2 Teil, her biri 5 set (25 set, 200 soru).**
- Kör çözüm pilotta 80/80, set 3–5'te 120/120 uyuştu.
- Çözücü SB2 set-4/39'da „damit“ yanında „darüber“ çeldiricisini de tartıştı; çeldirici „darauf“ ile değiştirildi, yeniden kör çözümde tek cevap çıktı.
- İnceleyiciler gerçek yer/marka adlarını (Ostheide, Kesselbrink, Hornsee, Rossmeier vb.) ve sitede tekrar eden adları değiştirdi, B1 üstü belirleyici kelimeleri açıkladı (vorverlegt, Gabelstapler, Belastungs-EKG), cümle başındaki „Ihr/Sie“yi kaldırdı.

**Düzeltmediğim notlar:**
- SB2 set-3 (su boruları, anahtar bırakma) konu olarak SB2 set-2'ye (su sızıntısı) yakın.
- Lesen T2 set-4 ve set-5 ikisi de meslek değiştirme portresi.
- Sprachbausteine Teil 1 soruları doğası gereği çoğunlukla bağlamdan bağımsız dil bilgisi.

### Ekteki TestDaF modelltestleri
Beş PDF'in hepsi **kâğıt tabanlı** TestDaF:
- Modelltest 01: Leseverstehen, Schriftlicher Ausdruck, Hörverstehen.
- Modelltest 02: Leseverstehen, Schriftlicher Ausdruck.

**Dijital modelltest yok.** Belgeler yalnızca format için kullanılıyor; depoya eklenmiyor, TestDaF aşamalarından sonra silinecek.

### TestDaF kâğıt tabanlı Leseverstehen: format tablosu
Kaynak: ekteki Modelltest 01 ve 02 (Leseverstehen). ✔ = belgelerde doğrulandı, ≈ = tahmin veya bizim kararımız.

| Bölüm | Metin | Görev | Soru | Süre |
|---|---|---|---|---|
| Lesetext 1 | Bir durum açıklaması ve 8 kısa metin A–H (✔). Biz: her biri ~55–85 kelime (≈) | 10 kişi/ihtiyaç metinlere eşleştirilir, her metin en fazla bir kez, uygun metin yoksa I (✔); iki örnek: 01 → A, 02 → I (✔) | 1–10 (✔) | ~10 dk (✔) |
| Lesetext 2 | ~600–700 kelimelik makale (✔ ~85 satır) | 10 çoktan seçmeli soru A/B/C, örnek 0, metin sırasıyla; son soru metnin bütünü hakkında (✔) | 11–20 (✔) | ~20 dk (✔) |
| Lesetext 3 | ~650–750 kelimelik daha akademik metin (✔ ~90 satır) | 10 ifade: Ja / Nein / Text sagt dazu nichts, iki örnek (01, 02), metin sırasıyla (✔) | 21–30 (✔) | ~20 dk (✔) |

Toplam 60 dk, cevap kâğıdına 10 dk aktarma dahil (✔).
- **Bizim kararlarımız (≈):** Lesetext 1'de A örnekte kullanılıyor; B–H birer kez, üç soru I. Lesetext 3'te ~4 ja / 3 nein / 3 nichts.
- **Oynatıcı eklentisi:** `ja-nein-nichts` tipi, iki örnek (`"01"`, `"02"`), `"none": "I"`.

**Aşama 2 bitti: 3 Lesetext × 5 set (15 set, 150 soru).** Pilot ve set 3–5 incelendi; kör çözüm pilotta 60/60, set 3–5'te 90/90 uyuştu. İnceleyiciler şunları düzeltti:
- metinle ortak anahtar kelimeler;
- gerçek araştırma bulgularının uydurma araştırmacılara mal edilmesi (sığırcık sürüleri, fonem tamamlama vb.);
- gerçek yer adları;
- tekrar eden adlar.

Çözücünün şüphe duyduğu 1.3/2'de F ilanının hedef kitlesi „in den ersten beiden Semestern“ olarak netleştirildi.

**Düzeltmediğim notlar:**
- Lesetext 2'nin bazı genel sorularında çeldiriciler kolayca eleniyor.
- 3.4/26 ve 3.4/30 nichts sınırında; çözücü yine de doğru cevabı verdi.
- „Grüne Dächer gegen Hitze“ konusu B2'deki „Stadtbäume in der Hitze“ setine yakın.

### TestDaF dijital Lesen: format ve karar tablosu
Dijital modelltest ekte yoktu. Kaynak: testdaf.de'deki test yapısı ve demo görevlerinin açıklamaları (arama sonuçları). Toplam 7 görev, 34 soru, ~55 dk (✔). Görev ayrıntıları ve süreler kısmen tahmin (≈).

| Aufgabe | Görev (kaynak) | Soru | Bizim çözümümüz |
|---|---|---|---|
| 1 | Lückentext ergänzen: her boşluk için verilen seçeneklerden biri (✔), 4 seçenek (≈) | 5 | Var olan a/b/c/d boşluk soruları (C1 Teil 1 gibi). Yapılabilir |
| 2 | Textabschnitte ordnen: paragrafları sürükleyerek sıralama (✔) | 4 | Sürükle-bırak yerine her paragrafa sıra numarası (2–5) seçilir; telefonda da rahat sayı düğmeleri (`reihenfolge`). Eklendi (2026-10-26) |
| 3 | Multiple Choice, uzun metin (✔) | 7 | a/b/c. Yapılabilir |
| 4 | Sprachhandlungen zuordnen: metindeki bölümlere dil eylemi (eleştirmek, örneklemek …) atama (≈ ayrıntı) | 4 | Metinde numaralı bölümler, seçenekler etiketli kısa metinler (zuordnung). Yapılabilir |
| 5 | Aussagen Kategorien zuordnen (✔ ad), kategori sayısı (≈ 3) | 7 | Kategoriler etiketli metin, her ifade için açılır liste. Yapılabilir |
| 6 | Aussagen einem Begriffspaar zuordnen (✔ ad) | 4 | İki kategorili eşleştirme; A1 Teil 2'deki a/b düğmeleriyle. Yapılabilir |
| 7 | Fehler in Zusammenfassung erkennen: özetteki 3 yanlış cümleye tıklama (✔) | 3 | Özet üç paragrafa bölünür, her paragraftaki cümleler tıklanır ve yanlış olan seçilir (`fehlersatz`). Eklendi (2026-10-26) |

**Aşama 3 bitti: 5 Aufgabe × 5 set (25 set, 135 soru).** Aufgabe 1, 3, 4, 5 ve 6 yapıldı.

**Atlanan görevler (sonradan eklendi):** Aufgabe 2 ve 7 ilk turda atlanmıştı; 2026-10-26'da basit yöntemlerle eklendi (aşağıdaki not).

**Kör çözüm:** pilotta 54/54, set 3–5'te 81/81 uyuştu. Çözücünün işaretlediği üç soru netleştirildi ve yeniden kör çözümde 3/3 uyuştu:
- 1.3/2: „hingegen“ için açık bir karşıtlık eklendi (başka üniversiteler yasakladı).
- 3.4/13: karşılaştırma grubu artık aynı sayılarla daire biçimli tahtada oynuyor; tek fark diziliş.
- 3.3/12a: daha az iddialı yazıldı.

**Düzeltmediğim notlar:**
- Aufgabe 6'da neden/sonuç ve fırsat/risk ifadelerinin bir kısmı dilden tahmin edilebiliyor.
- Aufgabe 4'te artan iki dil eylemi işaretsiz komşu cümlelerde duruyor.

### Goethe-Zertifikat C1 (modüler) Lesen: format tablosu
Kaynak: Goethe-Institut el kitabı ve Modellsatz açıklamaları (arama sonuçları üzerinden). PDF'ler bu ortamdan açılamadı (403).

| Teil | Metin | Görev | Soru | Süre | Durum |
|---|---|---|---|---|---|
| 1 | Popüler bilim metni | 8 boşluk, her birine 4 seçenek (a–d), örnek 0 | 1–8 | ~10 dk | Doğrulandı. Örnek ve süre tahmin |
| 2 | Dergi makalesi | 7 çoktan seçmeli soru (a/b/c), örnek 0 | 9–15 | ~20 dk | Doğrulandı. Örnek tahmin |
| 3 | Yorum / köşe yazısı | 8 boşluğa cümle yerleştirme. Biz: örnek 0 metinde dolu, 10 cümle (a–j), 2 artan | 16–23 | ~20 dk | 8 boşluk doğrulandı. Cümle sayısı tahmin |
| 4 | Beş yazarın akademik görüşü (A–E) | 7 ifade yazara eşleştirilir; ikisi hiçbir yazara uymaz (`0`), örnek 0 | 24–30 | ~15 dk | 5 yazar, 7 ifade, 2 eşleşmesiz doğrulandı. Örnek tahmin |

Toplam 30 soru, 65 dk (cevap kâğıdına aktarma dahil; bazı kaynaklar 70 dk diyor).

**Pilot (2 set × 4 Teil):** İki inceleyici ad tekrarlarını, deyim hâline gelmiş çeldiricileri (ör. „von großem Ausmaß sein“), aynı bağlacın iki boşlukta geçmesini ve B2 ile konu tekrarlarını düzeltti. Kör çözüm 60/60 uyuştu. Çözücünün düzeltmediğim notu: Teil 1 boşluklarının çoğu sabit söz öbekleriyle çözülüyor; set 3–5 brief'ine her sette en az üç içerik boşluğu kuralını ekledim. Teil 3 yorumları (doldurulmuş cümleler hariç) 400–425 kelime.

**Aşama 1 bitti: her Teil için 5 set (20 set, 150 soru).** Set 3–5'te iki inceleyici şunları düzeltti: gerçek ad ve yer adları (Ostheide, Lyon, Rastenfeld, Malmquist vb.), deyimleşmiş çeldiriciler, B2 ile çakışan argümanlar. Teil 3 set 4 B2'deki müze setinin konusunu tekrarlıyordu; „Volkshochschule ohne Gebühren“ olarak aynı anahtarla yeniden yazıldı. Kör çözüm 90/90 uyuştu. Çözücünün şüphelendiği 1.3/2 ve 1.4/2 boşlukları düzeltildi ve yeniden doğrulandı (16/16).

**Düzeltmediğim notlar:**
- „Die Psychologie des Aufschiebens“ (Teil 1 set 5) ve „Das stille Comeback der Nachtzüge“ (Teil 2 set 3) B2'deki birer setle aynı konuda. Argümanlar farklı, başlıkları ben seçmiştim.
- Teil 1'deki bazı boşluklar yalnızca sabit söz öbekleriyle çözülüyor; her sette en az beş içerik boşluğu var.
- „zumal“ ve „während“ iki farklı sette doğru cevap. **Oynatıcı:** a/b/c/d seçenekleri için küçük eklenti. Teil 3, B2 Teil 2'deki boşluk düzeniyle; Teil 4, B2 Teil 1'deki yorum düzeni ve `"none": "0"` ile çalışıyor.

## 2026-10-19 · Goethe A1 Lesen (Start Deutsch 1)

**Format:** Senin verdiğin format kullanıldı (3 Teil, 1–15, her Teil'de örnek 0). Resmi Übungssatz PDF'i bu ortamdan açılamadı (vekil sunucu 403); bildiğim resmi formatla çelişen bir nokta yok.

**Kararlar:**
- Süreler 8/8/9 dakika (toplam 25).
- Teil 1'de iki metin ayrı gruplarda: 0–2 birinci metne, 3–5 ikinci metne ait.
- Teil 2'de her soru kendi grubunda iki ilanla (`a`/`b`, `"none": false`). Oynatıcı bu soruları açılır liste yerine a/b düğmeleriyle ve ilan başlıklarıyla gösteriyor (küçük eklenti). check-exams metin id'lerinin bütün sette tekil olmasını denetliyor.
- Teil 3'te her tabela ve ifade ayrı grupta.
- examsData.js önbellek sürümü v=4'e çıkarıldı; önceki birleştirmelerde artırılmamıştı.

**Pilot:** Her Teil için 2 set; inceleyici A1 üstü kelimeleri ve gerçek yer adlarını değiştirdi, kör çözüm 30/30 uyuştu. Kör çözücünün notlarından 2.2/9 ("Guten Morgen" ipucu), 3.2/11 (metni tekrarlayan ifade) ve 3.2/14 ("buchen") düzeltildi.

**Kör çözücünün düzeltmediğim notları (pilot):** 2.1/9'da doğru ilan durumdaki yer adıyla bulunuyor; yer ayrıntısı bu sorunun çeldirici mantığı. 2.2/8 ve 2.2/10 çok kolay. 1.1/5'te „die Briefe … nehmen“ biraz kaba ama A1'de doğru.

**5 sete tamamlama:** Her Teil'e 3 set daha (toplam 15 set). İnceleyici 9 sette tekrar eden kalıpları, tek kelimeyle bulunan cevapları, A1 üstü kelimeleri ve sitede tekrar eden adları düzeltti. Kör çözüm 45/45 uyuştu. Çözücünün dil notlarından 1.4/3, 1.5 („nach links“, 4. soru) ve 3.3/15 düzeltildi.

**Kör çözücünün düzeltmediğim notları (set 3–5):** 2.4/10'da doğru ilan yer adıyla (Kleetal) bulunuyor; iki ilanda da yer adı var ve yer ayrıntısı bu sorunun çeldirici mantığı. „maximal“, „Mülltonne“, „Feier“ A1/A2 sınırında. 2.5/7'de a ilanı kendi bisikletini istiyor, durum bunu söylemiyor; b saat yüzünden açıkça eleniyor.

## 2026-10-19 · DTZ Lesen 5 sete tamamlandı

**Yapılanlar:** Teil 1 (yakın çeldirici) ve Teil 5 (dilbilgisi + anlam boşlukları karışık) kuralları docs/sinav-setleri.md'ye eklendi. Pilotta 1.1/23, 1.1/25, 1.2/25 yeniden yazıldı; 2.1/28'de ilan çamaşır makinesini açıkça söylüyor. Her Teil'e 3 yeni set (toplam 15) yazıldı, iki inceleyici düzeltti, bağlamsız alt ajan kör çözdü: 51/51 uyuşma. Tarayıcı testleri `tests/exams/` altına taşındı; ekran görüntüleri `$S` yoksa repo dışında geçici bir klasöre kaydediliyor, `.gitignore`'da `undefined/` var.

**Kararlar:** Teil 2'de X sebepleri setler arasında farklı: yer, saat (pilot), hedef kitle/yaş, süre, hizmet türü. Yer adları yalnızca kurgusal Lindbrück, Hagenwald, Wehrheide; kişi ve firma adları sitede tekrarlanmıyor.

**Kör çözücünün düzeltmediğim notları:** Teil 1'de bazı doğru satırlar tek bir anahtar kelimeyle (Führungszeugnis, Geburtsurkunde, Folgerezept, Jobticket) bulunuyor; durum bu kelimeyi kullanmıyor ama kelimeyi bilen kolay çözüyor. 4.3/38, 4.4/37, 4.5/38'in doğru cevabı Almanya'da yaşayan biri için gündelik bilgiyle tahmin edilebilir; çeldiriciler metinle çürütülüyor.

## 2026-10-18 · DTZ Lesen pilotu

**Kararlar:** Teil 2'de X seçeneği var, Teil 4 a/b/c (senin kararın). Resmi Übungssatz bu ortamdan açılamadığı için geri kalanlar kaynak taramasına göre: numaralar 21–45; Teil 1 içindekiler tablosu + a/b/c (örneksiz); Teil 2'de 8 ilan, örnek + 5 durum, bir X; Teil 3'te üç kısa metin, her birine bir richtig/falsch + bir a/b/c; Teil 4 broşür + 3 a/b/c; Teil 5 mektupta 6 boşluk, her boşluğa a/b/c. Süreler 8/10/12/7/8 dakika (toplam 45). Oynatıcıda a/b/c boşluklarında seçilen kelime görünüyor.

## 2026-10-18 · Goethe B2 Lesen: boşluklu metin eklentisi ve pilot

**Kendi verdiğim kararlar (Modellsatz bu ortamdan açılamadığı için):**
- Teil 2: 6 boşluk (10–15), 8 cümle (a–h), örnek cümle (0) zaten metinde ve seçeneklerden biri değil; 2 cümle artıyor.
- Teil 5: 4 bölüm (0, 28, 29, 30), 6 başlık (a–f); örnek bir başlığı kullanıyor; 2 başlık artıyor.
- Teil 1: 4 kişi (a–d), örnek + 9 ifade; kişiler birden çok kez seçilebilir. Teil 4: 8 yorum (a–h), örnek + 6 ifade; bir yorum artıyor. B2'de „uygun ilan yok“ seçeneği yok (`"none": false`).
- Süreler: 18 / 12 / 12 / 12 / 6 dakika.
- Boşluklar metne `{{10}}`, örnek `{{0=…}}` olarak yazılıyor; oynatıcı boşlukta seçilen harfi gösteriyor ve kontrol sonrası doğru/yanlış renklendiriyor.

## 2026-10-18 · Sınav setleri: sen yokken otomatik çalışma

**Sıra:** (1) B1 ikinci tur + iş akışı, (2) A2 eklentileri + A2 Teil 1–4 ikişer set pilot, (3) A2'yi her Teil için 5 sete tamamlama, (4) Goethe B2 Lesen format tablosu (yalnızca tablo, içerik yok). Her aşama ayrı commit olarak main'e; testler geçmeden birleştirme yok.

### Kaldığım yer

- **Dört aşamanın hepsi bitti.** main: `f6d5a7c` (B1 ikinci tur), `5843374` (A2 eklentileri + pilot), `d408569` (A2 5 set), ardından bu B2 tablosu commit'i. Sıradaki iş senin onayın: B2 formatı (aşağıda).
- **Bakman gerekenler:** (1) A2 kör çözücünün notu: A2 Teil 1/3'te doğru şık metindeki cümleyi çoğu zaman neredeyse aynen tekrarlıyor (A2'de olağan, ama istersen ikinci turda zorlaştırılabilir); A2 Teil 4'teki X tuzakları üç sette de tek bir sayıya dayanıyor (yaş, süre, fiyat). (2) B1 Teil 4'te birkaç küçük kalıp tekrarı kaldı (Karl/Bernd ve Cem/Erik „kabul + aber“; „başkaları X düşünüyor“ kalıbı dört sette) – kural sınırları içinde. (3) GitHub'daki sınav setleri kontrolünün sonucunu bu oturum göremiyor (GitHub API erişimi yok); main'de yerelde PASS: 45 set, 250 soru.

- **Ek iş (A2 ikinci tur) bitti:** Teil 1/3'te doğru şıklar metni tekrar etmeden yeniden ifade edildi; Teil 4'te X tuzakları her sette farklı sebebe dayanıyor (gün, hizmet türü, hedef kitle, yer, fiyat). İki kural `docs/sinav-setleri.md`'de. Kör çözüm 75/75, hepsi emin.

### Kendi verdiğim kararlar

- İş akışında `pull_request` tetikleyicisi bırakıldı: PR açılmadığı için yedek dallarda çalışmıyor; ileride PR açılırsa kontrol yine çalışır.
- „Keine Lösung" seçeneği grup düzeyinde `none` alanıyla ayarlanıyor (varsayılan `0`, A2 Teil 4'te `x`, ekranda büyük X); B1 dosyalarında değişiklik gerekmiyor.
- Teil 2 panosu ayrı bir düzen yerine metin içinde `{ "rows": [...] }` tablo paragrafı olarak tasarlandı: her metin türünde kullanılabilir, alıntı vurgusu hücrelerde de çalışıyor.
- A2 Teil 1 ve Teil 3'te örnek soru (0) yok, Teil 2 ve Teil 4'te var: araştırmada Teil 2/4 örnekleri kesin, Teil 1/3 için örnek bulunamadı.
- A2 süreleri (oynatıcıda gösterilen): Teil 1: 8, Teil 2: 6, Teil 3: 8, Teil 4: 8 dakika (toplam 30).
- A2 pilot konuları: T1 „Die jüngste Bäckerin der Stadt", „Flohmarkt im Hinterhof"; T2 „Im Kaufhaus", „Im Klinikum"; T3 „Grüße aus dem Sprachkurs", „Die neue Wohnung"; T4 „Essen gehen", „Hilfe im Alltag".
- Limit için: `send_later` ile güvenlik mesajı zamanlandı (18.10.2026 12:59 UTC, kimlik `trig_019zcyQujcHFGhS1Ew6fhedh`): „docs/durum.md'deki Kaldığım yer bölümünü oku; iş bitmediyse devam et, bittiyse sadece özet ver."
- A2 pilotundaki tarihler 2026 takvimine göre düzeltildi (12. September Samstag, 11. Oktober Sonntag, 7. November Samstag).


### Goethe-Zertifikat B2 Lesen: format tablosu (onayını bekliyor, içerik yazılmadı)

Kaynak: goethe.de bu ortamdan açılamıyor; resmi Modellsatz'tan (2018/2019) alıntı yapan arama sonuçları ve yayınevi/kurs kaynakları. Kaynaklar arasında küçük farklar var; emin olmadıklarım „?“ ile işaretli.

**Toplam:** 65 dakika, 5 Teil, 30 soru; modül 100 puan, geçme 60.

| Teil | Metin türü | Uzunluk (yakl.) | Sorular | Soru tipi | Örnek 0 | Önerilen süre |
|---|---|---|---|---|---|---|
| 1 | Forum/blogda 4 kişinin bir konu hakkındaki görüşleri (a–d) | her biri ~100–150 kelime | 1–9 | Eşleştirme: „Wer …?“ ifadesi hangi kişiye ait; kişiler birden çok kez seçilebilir | evet | 18 dk |
| 2 | Gazete haberi, metinde 6 boşluk | ~400–450 kelime | 10–15 | Boşluğa cümle yerleştirme: 8 cümle (a–h), örnek bir tanesini kullanır, 1–2 cümle artar (?) | evet | 12 dk |
| 3 | Uzun gazete/dergi makalesi | ~500–550 kelime | 16–21 | a/b/c (çıkarım gerektiren ayrıntı soruları) | hayır (?) | 12 dk |
| 4 | Bir dergide okur görüşleri (kısa yorumlar, a–h) | her biri ~50–80 kelime | 22–27 | Eşleştirme: ifade/başlık hangi yoruma uyuyor; bir yorum artar | evet | 12 dk |
| 5 | Kurallar/yönetmelik (ör. işyeri, kurs, bina düzeni), bölümlere ayrılmış | ~250–300 kelime | 28–30 | Eşleştirme: bölüm başlığı (a–h) hangi bölüme uyuyor (?) | evet | 6 dk |

**Oynatıcı için:** Yeni soru tipi gerekmiyor; Teil 1, 4 ve 5 mevcut `zuordnung` ile yapılabilir (Teil 1'de aynı kişi birden çok kez cevap olabilir, check-exams buna izin veriyor). Teil 2 için küçük bir eklenti gerekir: metnin içinde numaralı boşluklar (ör. `{ "gap": 10 }` paragraf parçası) ve cümle seçeneklerini gösteren bir düzen. Teil 5'te başlık seçenekleri de aynı düzenle gösterilebilir.

**Senden beklenen:** Tabloyu onaylaman veya düzeltmen; onaydan sonra B2 pilotuna başlanır.

Kaynaklar: [Goethe B2 Modellsatz Erwachsene](https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf), [Goethe B2 Online-Modellsatz Lesen](https://bfu.goethe.de/b2_mod_2MX6/lesen.php), [Klett Modellprüfung B2 (Auszug)](https://www.klett-sprachen.de/downloads/19048/Probeauszug_5FGoethe_2DZertifikat_5FB2/pdf), [Faust Academy: Goethe B2 Lesen](https://www.faustacademy.com/goethe-b2-lesen), [swiss exams: B2 Modellsatz](https://res.cloudinary.com/swiss-exams/image/upload/v1702051250/B2_adults_Set_of_model_exercises_PDF_3dcc54de5d.pdf).

## 2026-10-17 · Ayrı iş: Sınav görevi oynatıcısı ve Goethe B1 Lesen pilotu

**Yapılan:** Sınav bölümündeki "Başla" artık setleri sitenin içinde açıyor (`#exams/goethe/b1/lesen/1/set-1`). Oynatıcı `js/exam-task.js`, setler `data/exams/…/teil-N/set-N.json`, format `docs/sinav-setleri.md`, kontrol `node scripts/check-exams.mjs` (GitHub'da da çalışıyor). Pilot: Goethe B1 Lesen Teil 1–5, her biri 2 set (60 soru, 0 numaralı örnekler dahil), tamamen orijinal.

**Senden beklenen:** Setleri kontrol edip diğer bölümler için onay vermen.

## 2026-10-17 · Ayrı iş: Alıştırma dil bilgisi denetimi birleştirildi ve yayında

**PR:** https://github.com/bozkurtomerfaruk/bozkurtacademy/pull/27 (dal: `alistirma-duzeltmeleri`, birleştirildi ve silindi). GitHub Pages yayını başarıyla tamamlandı.

**Yapılan:** 48 konudaki 8528 sorunun tamamı denetlendi, 1442 soru düzeltildi (yalnızca içerik: soru, şık, cevap, kabul edilen yazılı cevaplar, açıklamalar; kod, veri yapısı, ID'ler ve sıralama aynı). Başlıca düzeltmeler: soruya uymayan şablon açıklamalar, "Kaynakta…" gibi gerekçesiz açıklamalar, Türkçe alandaki Almanca/İngilizce metinler, birden fazla doğru şıkkı olan sorular, bozuk veriler (liste olarak kaydedilmiş cevaplar, cümleyi tekrarlayan şıklar) ve reddedilen doğru yazılı cevaplar. Onaya sunulan 80 maddeden 77'si kararına göre uygulandı, 3'ü olduğu gibi bırakıldı. Ayrıntılar ve her değişikliğin eski/yeni hali: `ALISTIRMA_DUZELTMELERI.md`.

**Bilmen gerekenler:** Soru metni tek dilli bir alan olduğu için Konjunktiv II nezaket sorularındaki yönerge soru metnine Almanca, açıklamalara TR/DE/EN olarak eklendi. `b2/genitivpraepositionen` zeit-12 alıştırması "zeit … Lebens" kalıbıyla yeniden yazıldı. `check-grammar` PASS.

**Senden beklenen:** Bir şey yok.

## 2026-10-16 · Ayrı iş: TestDaF eklendi

**Yapılan:** Sınav seçimine TestDaF (B2–C1, tek sınav) eklendi. Seviye yerine format seçiliyor: Dijital (önce, "Yaygın format" etiketli) ve Kâğıt tabanlı; adresler `#exams/testdaf/digital/lesen`, `#exams/testdaf/papier/lesen`. Parçalar "Aufgabe" olarak adlandırılıyor (`partLabel: 'aufgabe'`). Hero metnine TestDaF eklendi.

## 2026-10-16 · Ayrı iş: Sınav Hazırlığı adım adım seçim

**Yapılan:** `#exams` bölümü Sınav › Seviye › Bölüm › Teil akışına dönüştü (Goethe, telc, DTZ; ÖSD "Yakında"). Tüm veriler `js/examsData.js` içinde, arayüz ve adresler `js/exams.js` tarafından üretiliyor. Adresler paylaşılabilir (`#exams/goethe/b1/lesen`, DTZ'de `#exams/dtz/lesen`). Dört beceri şeridi kaldırıldı; çalışma planı ve iletişim kartı yerinde. "Başla" ve diğer `#exercises/...` bağlantıları sayfa yenilenmeden açılıyor; özel linkle açılan alıştırmadan tek geri tuşu geldiğin sayfaya döndürüyor (elle gezinmede adım adım geri gitme aynı).

**Senden beklenen:** Teil'lere alıştırma eklemek için `js/examsData.js` başındaki açıklamaya bak; `exercises` dizisine `{ title, href }` eklemen yeterli.

## 2026-10-16 · Ayrı iş: Yan yardım paneli kapatıldı, "Konuyu çalış" eklendi

**PR:** https://github.com/bozkurtomerfaruk/bozkurtacademy/pull/25 (dal: `claude/konuyu-calis`). Senin onayınla 2026-10-16'da birleştirildi (aeb2a15). GitHub Pages yayını ("pages build and deployment") başarıyla bitti.

**Yapılan:** Alıştırmalardaki soldaki konu paneli artık hiçbir alıştırmada görünmüyor; hepsi tam genişlikte. Panel kodu ve JSON'lardaki `lesson` içeriği duruyor: geri açmak için `js/quiz.js`'de `SHOW_LESSON_PANEL` değerini `true` yapman yeterli. "Yardım kapalı / Ohne Hilfe / No help" etiketi kaldırıldı. Soru ekranında ("Alıştırmalara dön"ün yanında) ve sonuç ekranında "Konuyu çalış" butonu var; konunun gramer sayfasını aynı sekmede açıyor. Gramer sayfasının üstünde ve "alıştırmalarla pekiştir" bölümünde "Alıştırmaya dön" butonu çıkıyor ve öğrenciyi kaldığı soruya geri getiriyor; verdiği cevaplar ve sonuç ekranı korunuyor, sonuç ikinci kez kaydedilmiyor. Buton sadece `data/grammar-index.json` ve `data/<seviye>-grammar.json`'da anlatımı olan konularda görünüyor (B2'de görünmüyor).

**Bilmen gerekenler:** Gramer sayfası yenilenirse "Alıştırmaya dön" butonu kayboluyor (ölü bağlantı kalmasın diye). Tarayıcının geri tuşu da alıştırmaya aynı şekilde dönüyor.

**Senden beklenen:** Canlı sitede bir alıştırmada "Konuyu çalış" → "Alıştırmaya dön" akışını bir kez denemen. Geliştirme ortamından bozkurtacademy.com'a erişilemediği için canlı kontrolü ben yapamadım.

## 2026-10-16 · Ayrı iş: Yeni logo PR'ı açıldı

**Yapılan:** Seçilen logo (açık kitap + Almanya bayrağı renklerinde ayraç) uygulandı. `images/logo.svg`, `logo-dark.svg`, `logo-mark.svg`, `logo-mark-dark.svg`, adaptif `favicon.svg`, yeni favicon seti, `images/logo-email.png` eklendi. Header ve footer'da tüm sayfalarda yeni işaret; koyu temada açık renkli varyant. `site.webmanifest` renkleri `--ba-ground` (#ddd6c6) oldu.

**Bilmen gerekenler:** Bayrak renkleri (#000000, #dd0000, #ffce00) sadece ayraçta, senin onayınla; paletin geri kalanı `--ba-*`. Kullanılmayan eski PNG'ler (`images/Logo.png`, `images/logo-transparent.png`, kökteki `logo-transparent.png`) ve `mailfoto.jpg` 4 Kasım 2026'da silindi.

**Senden beklenen:** PR'ı inceleyip "birleştir" demen.

## 2026-10-15 · Ayrı iş: GoatCounter PR açıldı

**PR:** https://github.com/bozkurtomerfaruk/bozkurtacademy/pull/17 (dal: `claude/goatcounter`, main'den). Birleştirilmedi.

- count.js (GoatCounter v2.7.0, ISC) `js/vendor/count.js` olarak sitenin kendisinden yükleniyor. Tek değişiklik: localStorage kullanan `#toggle-goatcounter` özelliği çıkarıldı. Kendi ziyaretlerini saymamak için GoatCounter → Settings → "Ignore IPs" kullanabilirsin.
- Sadece `index.html`'de. Her hash sayfası ayrı sayılıyor, soru numaraları atılıyor. localhost'ta sayım yok. Çerez ve localStorage yok.
- Test: konsol hatası yok, dersler ve alıştırmalar çalışıyor, `check-grammar` PASS.
- Not: `gc.zgo.at` geliştirme ortamında engelli olduğu için dosya GoatCounter'ın GitHub'daki v2.7.0 etiketinden alındı.
- İki PR de birleşince taslak `privacy.html`'ye GoatCounter bölümü eklenmeli.

## 2026-10-15 · Aşama 1 bitti, PR açıldı, onay bekleniyor

**PR:** https://github.com/bozkurtomerfaruk/bozkurtacademy/pull/16 (dal: `claude/asama-1-ogrenci-girisi`). Birleştirilmedi.

**Yapılan:** Giriş ve kayıt (16 yaş altı için veli bilgileri, Google sadece 16+), öğretmen onayı ve veli onayı, alıştırma sonuçlarının kaydı, öğrenci paneli, öğretmen paneli (öğrenciler, onay bekleyenler, veli onayı bekleyenler, silinmesi gereken kayıtlar + uyarı), öğrenci detayı, silme akışı, taslak `privacy.html`, taslak veli onay formu (TR/DE), kurulum belgesi. Kararlarının hepsi uygulandı.

**Testler:** 45/45 Firestore kural testi, `check-grammar` PASS, emülatörde uçtan uca akışlar geçti, herkese açık sayfalar giriş yapmadan çalışıyor, 390 ve 1440px açık/koyu ekran görüntüleri paylaşıldı.

**Bilmen gerekenler:**
- Google ile giriş penceresi geliştirme ortamında test edilemedi (`apis.google.com` engelli). Canlıda denenmeli.
- Dersler Aşama 3'te geleceği için "son dersten 12 ay" kuralı şimdilik onay tarihine bakıyor. Aşama 3'te dersler otomatik hesaba katılacak.
- `privacy.html` sadece Türkçe ve köşeli parantezli yerler (adres, hukuki dayanak, denetim makamı, formların saklandığı yer) doldurulmalı.
- Öğretmen sayfalarında dil düğmesi yok (öğretmen paneli sadece Türkçe).

**Senden beklenenler:**
1. `privacy.html` hukuki kontrolü, sonra PR'ı birleştirmek için "birleştir" demen.
2. Birleştirdikten sonra: `giris.html`'de Google ile giriş yapıp ekranda görünen **UID'ini** göndermen. Ardından `firestore.rules` dosyasını Firebase Console'da yayınlaman (`docs/kurulum.md`).
3. Aşama 2'ye (ödevler ve kaynaklar) geçmek için onayın.


## 2026-10-15 · Plan kaydedildi, onay bekleniyor

**Yapılan:** Plan `docs/plan-ogrenci-sistemi.md` dosyasına yazıldı. Henüz kod yazılmadı.

**Senden beklenen kararlar** (ayrıntılar planın 0. bölümünde):

1. **Yaş hesabı:** `bu yıl − doğum yılı ≤ 16` ise veli onayı istensin mi? (Önerim: evet.)
2. **Haftalık tekrar:** Google'da tek tekrarlayan etkinlik mi, yoksa her ders ayrı etkinlik mi? (Önerim: tek tekrarlayan etkinlik.)
3. **Dil:** Öğrenci sayfalarına Almanca ve İngilizce çeviri de eklensin mi? (Önerim: öğrenci sayfalarına evet; öğretmen paneli ve e-postalar sadece Türkçe.)
4. **privacy.html:** Aşama 1'de taslak gizlilik sayfası hazırlansın mı? (Önerim: evet, hukuki kontrolden sonra yayına alınsın.)
5. **Saklama süresi:** Son dersten 12 ay sonra silme, onaylanmayan kayıtlar için 30 gün uygun mu?

**Sonraki adım:** Planı onaylayıp bu kararları verince Aşama 1'e başlanacak. PR açmadan önce Firebase `firebaseConfig` bilgisi gerekiyor (planın 9.A bölümü).
