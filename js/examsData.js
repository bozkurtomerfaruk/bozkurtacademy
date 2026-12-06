/* Sınav Hazırlığı (#exams): every exam, level, section and Teil shown on the page comes from this file.
   js/exams.js builds the cards and the #exams/... addresses from it; nothing about the exams is written in index.html.

   Texts in three languages are written as { tr, de, en }. A plain string is used for all languages.

   Adding exercises to a Teil (the only change needed, the "Başla" button appears by itself):

     { title: null, exercises: [] }, // Teil 1
   becomes
     {
       title: { tr: 'Kısa mesajlar', de: 'Kurze Nachrichten', en: 'Short messages' },   // optional, shown under "Teil 1"
       exercises: [
         { title: { tr: 'Set 1', de: 'Set 1', en: 'Set 1' }, href: '#exercises/B1/konnektoren' },
         { title: 'Modelltest', href: 'https://example.com/modelltest.pdf' }
       ]
     }, // Teil 1

   href is either an address on this site starting with # or a full https:// address.
   A set played on this site is written as { set: 'set-1', title: 'Neu im Dorf' }: its file is
   data/exams/<exam>/<level>/<section>/teil-<n>/set-1.json (format: docs/sinav-setleri.md) and its address
   #exams/<exam>/<level>/<section>/<n>/set-1.
   An empty exercises list shows the Teil as "Yakında" (coming soon) with a disabled button.
   Teil numbers come from the order in the list; do not write them yourself.

   A new exam: add an entry to `exams`. `comingSoon: true` shows a disabled card without levels.
   A level with `comingSoon: true` (and `sections: []`) shows a disabled "Yakında" card on the level step.
   A level with `redirect: { exam, level, note, action }` (ÖSD B1 → Goethe B1, the same joint exam) has no sets of its own:
   its card links to that exam's level, and an address such as #exams/oesd/b1/lesen opens #exams/goethe/b1/lesen.
   `skipLevel: true` (DTZ) skips the level step, so its address is #exams/dtz/lesen.
   `levelStep: 'format'` (TestDaF) turns the level step into a format step; such a level entry carries its
   own code, name, description and optional tag instead of using `levels` below.
   `levelRange: 'B2–C1'` is shown on the exam card instead of the list of levels.
   `partLabel: 'aufgabe'` names the parts "Aufgabe 1, 2 …"; without it they are "Teil 1, 2 …".
   A part with `label: 'Schreibaufgabe'` (ÖSD A2: a single writing task) uses that German name instead.
   `official: { max, steps: [[min right answers, points] …] }` on a part and `officialPass: { min, max }` on a section
   (ÖSD Lesen): the result shows the points of the official conversion table and the pass mark of the subtest. */
window.BA_EXAMS = {
  // Level badges shared by all exams. difficulty is 1–5 stars.
  levels: {
    a1: {
      code: 'A1', difficulty: 1,
      name: { tr: 'Başlangıç', de: 'Anfänger', en: 'Beginner' },
      description: {
        tr: 'Tanıdık günlük ifadeleri ve çok basit cümleleri anlama ve kullanma.',
        de: 'Vertraute Alltagsausdrücke und ganz einfache Sätze verstehen und verwenden.',
        en: 'Understand and use familiar everyday expressions and very simple sentences.'
      }
    },
    a2: {
      code: 'A2', difficulty: 2,
      name: { tr: 'Temel', de: 'Grundlegende Kenntnisse', en: 'Elementary' },
      description: {
        tr: 'Alışveriş, aile, iş gibi sık karşılaşılan konularda basit iletişim kurma.',
        de: 'Sich in häufigen Situationen wie Einkauf, Familie oder Arbeit einfach verständigen.',
        en: 'Communicate simply about frequent topics such as shopping, family and work.'
      }
    },
    b1: {
      code: 'B1', difficulty: 3,
      name: { tr: 'Orta', de: 'Fortgeschrittene Sprachverwendung', en: 'Intermediate' },
      description: {
        tr: 'İş, okul ve boş zamanla ilgili metinlerde ana fikri anlama, deneyimlerini anlatma.',
        de: 'Hauptpunkte zu Arbeit, Schule und Freizeit verstehen und über Erfahrungen berichten.',
        en: 'Understand the main points about work, school and leisure, and describe experiences.'
      }
    },
    b2: {
      code: 'B2', difficulty: 4,
      name: { tr: 'Orta-üstü', de: 'Selbstständige Sprachverwendung', en: 'Upper intermediate' },
      description: {
        tr: 'Karmaşık metinlerin ana fikrini anlama, ayrıntılı ve akıcı biçimde görüş bildirme.',
        de: 'Komplexe Texte verstehen und sich detailliert und fließend äußern.',
        en: 'Understand complex texts and express opinions in detail and fluently.'
      }
    },
    c1: {
      code: 'C1', difficulty: 5,
      name: { tr: 'İleri', de: 'Fachkundige Sprachkenntnisse', en: 'Advanced' },
      description: {
        tr: 'Uzun ve zor metinleri anlama, eğitimde ve işte dili esnek biçimde kullanma.',
        de: 'Lange, anspruchsvolle Texte verstehen und die Sprache in Studium und Beruf flexibel nutzen.',
        en: 'Understand long, demanding texts and use the language flexibly in study and work.'
      }
    },
    'a2-b1': {
      code: 'A2–B1', difficulty: null,
      name: { tr: 'Temel – Orta', de: 'A2 bis B1', en: 'Elementary – Intermediate' },
      description: {
        tr: 'Tek sınav; sonuca göre A2 veya B1 belgesi verilir.',
        de: 'Eine Prüfung; je nach Ergebnis wird A2 oder B1 bescheinigt.',
        en: 'One exam; the result certifies A2 or B1.'
      }
    }
  },

  // Sections (Prüfungsteile). name is German; translation is shown next to it.
  sections: {
    hoeren: {
      name: 'Hören',
      translation: { tr: 'Dinleme', de: 'Hören', en: 'Listening' },
      description: {
        tr: 'Duyuru, konuşma ve röportajlarda ana bilgiyi ve ayrıntıları anlama.',
        de: 'Hauptinformationen und Details in Durchsagen, Gesprächen und Interviews verstehen.',
        en: 'Understand key information and details in announcements, conversations and interviews.'
      }
    },
    lesen: {
      name: 'Lesen',
      translation: { tr: 'Okuma', de: 'Lesen', en: 'Reading' },
      description: {
        tr: 'Kısa notlardan uzun metinlere kadar farklı metin türlerini anlama.',
        de: 'Verschiedene Textsorten von kurzen Notizen bis zu längeren Texten verstehen.',
        en: 'Understand different kinds of text, from short notes to longer articles.'
      }
    },
    sprachbausteine: {
      name: 'Sprachbausteine',
      translation: { tr: 'Dil Yapıları', de: 'Sprachbausteine', en: 'Language elements' },
      description: {
        tr: 'Metindeki boşluklara uygun kelimeyi ve dil bilgisi yapısını seçme.',
        de: 'Passende Wörter und grammatische Strukturen für Lücken in einem Text wählen.',
        en: 'Choose the right word and grammatical structure for gaps in a text.'
      }
    },
    schreiben: {
      name: 'Schreiben',
      translation: { tr: 'Yazma', de: 'Schreiben', en: 'Writing' },
      description: {
        tr: 'Görev yönergesine uygun form, mesaj, e-posta veya metin yazma.',
        de: 'Formulare, Nachrichten, E-Mails oder Texte passend zur Aufgabenstellung schreiben.',
        en: 'Write forms, messages, emails or texts that follow the task instructions.'
      }
    },
    sprechen: {
      name: 'Sprechen',
      translation: { tr: 'Konuşma', de: 'Sprechen', en: 'Speaking' },
      description: {
        tr: 'Kendini tanıtma, bir konuyu anlatma ve karşılıklı konuşma görevleri.',
        de: 'Sich vorstellen, über ein Thema sprechen und gemeinsam etwas aushandeln.',
        en: 'Introduce yourself, talk about a topic and take part in a conversation.'
      }
    }
  },

  // Exams in the order they are shown. Each level lists its sections in exam order.
  exams: [
    {
      id: 'goethe',
      name: 'Goethe-Zertifikat',
      description: {
        tr: 'Goethe-Institut’un dünya genelinde tanınan Almanca sınavları.',
        de: 'Die weltweit anerkannten Deutschprüfungen des Goethe-Instituts.',
        en: 'The internationally recognised German exams of the Goethe-Institut.'
      },
      levels: [
        {
          id: 'a1',
          officialName: 'Goethe-Zertifikat A1: Start Deutsch 1',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Kısa mesajlar · richtig/falsch', de: 'Kurze Nachrichten · richtig/falsch', en: 'Short messages · true/false' },
                exercises: [
                  { set: 'set-1', title: 'Grüße aus dem Urlaub' },
                  { set: 'set-2', title: 'Einladung zum Essen' },
                  { set: 'set-3', title: 'Die neue Wohnung' },
                  { set: 'set-4', title: 'Meine Familie' },
                  { set: 'set-5', title: 'Treffen in der Stadt' },
                ]
              }, // Teil 1
              {
                title: { tr: 'İki ilan · a/b', de: 'Zwei Anzeigen · a/b', en: 'Two adverts · a/b' },
                exercises: [
                  { set: 'set-1', title: 'Einkaufen in der Stadt' },
                  { set: 'set-2', title: 'Freizeit und Termine' },
                  { set: 'set-3', title: 'Essen und Trinken' },
                  { set: 'set-4', title: 'Wohnen und Möbel' },
                  { set: 'set-5', title: 'Reisen und Urlaub' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Tabelalar ve notlar · richtig/falsch', de: 'Schilder und Aushänge · richtig/falsch', en: 'Signs and notices · true/false' },
                exercises: [
                  { set: 'set-1', title: 'In der Stadt' },
                  { set: 'set-2', title: 'Schule und Arztpraxis' },
                  { set: 'set-3', title: 'Supermarkt und Restaurant' },
                  { set: 'set-4', title: 'Im Wohnhaus' },
                  { set: 'set-5', title: 'Unterwegs' },
                ]
              }, // Teil 3
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Form doldurma · 5 bilgi', de: 'Formular ausfüllen · 5 Angaben', en: 'Fill in a form · 5 details' },
                kind: 'form', // js/form-task.js: otomatik kontrol; ödevde ve sonuçlarda "sınav seti" (yazma görevi değil)
                exercises: [
                  { set: 'set-1', title: 'Anmeldung zum Deutschkurs' },
                  { set: 'set-2', title: 'Beim Arzt' },
                  { set: 'set-3', title: 'Wohnung anmelden beim Bürgeramt' },
                  { set: 'set-4', title: 'Schifffahrt im Urlaub' },
                  { set: 'set-5', title: 'Im Sportverein' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Kısa mesaj · yaklaşık 30 kelime', de: 'Kurze Mitteilung · circa 30 Wörter', en: 'Short message · about 30 words' },
                exercises: [
                  { set: 'set-1', title: 'Zusammen kochen' },
                  { set: 'set-2', title: 'Kino absagen' },
                  { set: 'set-3', title: 'Krank im Deutschkurs' },
                  { set: 'set-4', title: 'Fenster kaputt' },
                  { set: 'set-5', title: 'Schwimmkurs für Kinder' },
                ]
              }, // Teil 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'a2',
          officialName: 'Goethe-Zertifikat A2',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
              { title: null, exercises: [] }, // Teil 4
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Gazete haberi · a/b/c', de: 'Zeitungsartikel · a/b/c', en: 'Newspaper article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Die jüngste Bäckerin der Stadt' },
                  { set: 'set-2', title: 'Flohmarkt im Hinterhof' },
                  { set: 'set-3', title: 'Der älteste Läufer im Park' },
                  { set: 'set-4', title: 'Kinoabend im Dorf' },
                  { set: 'set-5', title: 'Die Taxifahrerin mit drei Sprachen' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Bilgi panosu · a/b/c', de: 'Informationstafel · a/b/c', en: 'Information board · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Im Kaufhaus' },
                  { set: 'set-2', title: 'Im Klinikum' },
                  { set: 'set-3', title: 'Am Bahnhof' },
                  { set: 'set-4', title: 'Im Einkaufszentrum' },
                  { set: 'set-5', title: 'In der Volkshochschule' },
                ]
              }, // Teil 2
              {
                title: { tr: 'E-posta · a/b/c', de: 'E-Mail · a/b/c', en: 'Email · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Grüße aus dem Sprachkurs' },
                  { set: 'set-2', title: 'Die neue Wohnung' },
                  { set: 'set-3', title: 'Geburtstag im Park' },
                  { set: 'set-4', title: 'Krank im Bett' },
                  { set: 'set-5', title: 'Ein neues Hobby' },
                ]
              }, // Teil 3
              {
                title: { tr: 'İlanlar · eşleştirme', de: 'Anzeigen · Zuordnung', en: 'Adverts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Essen gehen' },
                  { set: 'set-2', title: 'Hilfe im Alltag' },
                  { set: 'set-3', title: 'Sport und Bewegung' },
                  { set: 'set-4', title: 'Wohnen auf Zeit' },
                  { set: 'set-5', title: 'Gebraucht kaufen' },
                ]
              }, // Teil 4
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Arkadaşa SMS · 3 madde · 20–30 kelime', de: 'SMS an einen Freund · 3 Punkte · 20–30 Wörter', en: 'Text message to a friend · 3 points · 20–30 words' },
                exercises: [
                  { set: 'set-1', title: 'Ich komme zu spät' },
                  { set: 'set-2', title: 'Meine neue Wohnung' },
                  { set: 'set-3', title: 'Ich bin krank' },
                  { set: 'set-4', title: 'Hilfe beim Einkaufen' },
                  { set: 'set-5', title: 'Danke für das Geschenk' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Yarı resmî e-posta · 3 madde · 30–40 kelime', de: 'Halbformelle E-Mail · 3 Punkte · 30–40 Wörter', en: 'Semi-formal email · 3 points · 30–40 words' },
                exercises: [
                  { set: 'set-1', title: 'Einladung vom Chef' },
                  { set: 'set-2', title: 'Später im Hotel' },
                  { set: 'set-3', title: 'Termin beim Arzt' },
                  { set: 'set-4', title: 'Fahrrad kaufen' },
                  { set: 'set-5', title: 'Deutschkurs wechseln' },
                ]
              }, // Teil 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'b1',
          officialName: 'Goethe-Zertifikat B1',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
              { title: null, exercises: [] }, // Teil 4
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Blog yazısı veya e-posta · richtig/falsch', de: 'Blogbeitrag oder E-Mail · richtig/falsch', en: 'Blog post or email · true/false' },
                exercises: [
                  { set: 'set-1', title: 'Neu im Dorf' },
                  { set: 'set-2', title: 'Ferien im Tierheim' },
                  { set: 'set-3', title: 'Radtour am Fluss' },
                  { set: 'set-4', title: 'Neue Stelle am Meer' },
                  { set: 'set-5', title: 'Schwimmen mit 40' },
                ]
              }, // Teil 1
              {
                title: { tr: 'İki gazete haberi · a/b/c', de: 'Zwei Zeitungsartikel · a/b/c', en: 'Two newspaper articles · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Bibliothek und Gemüsekiste' },
                  { set: 'set-2', title: 'Schulgarten und Nachtbus' },
                  { set: 'set-3', title: 'Reparatur-Café und Handykurs' },
                  { set: 'set-4', title: 'Dorfladen und Müllsammler' },
                  { set: 'set-5', title: 'Schulzirkus und Inklusionshotel' },
                ]
              }, // Teil 2
              {
                title: { tr: 'İlanlar · eşleştirme', de: 'Anzeigen · Zuordnung', en: 'Adverts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Freizeit und Kurse' },
                  { set: 'set-2', title: 'Wohnen, Arbeit und Hilfe' },
                  { set: 'set-3', title: 'Reisen und Ausflüge' },
                  { set: 'set-4', title: 'Gesundheit und Wohlbefinden' },
                  { set: 'set-5', title: 'Feste und Veranstaltungen' },
                ]
              }, // Teil 3
              {
                title: { tr: 'Okur yorumları · ja/nein', de: 'Leserkommentare · ja/nein', en: 'Reader comments · yes/no' },
                exercises: [
                  { set: 'set-1', title: 'Einkaufen am Sonntag?' },
                  { set: 'set-2', title: 'Handys in der Schule?' },
                  { set: 'set-3', title: 'Autofreie Innenstadt?' },
                  { set: 'set-4', title: 'Homeoffice für alle?' },
                  { set: 'set-5', title: 'Ein Pflichtjahr für alle?' },
                ]
              }, // Teil 4
              {
                title: { tr: 'Kurallar ve bilgiler · a/b/c', de: 'Regeln und Informationen · a/b/c', en: 'Rules and information · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Die Hausordnung' },
                  { set: 'set-2', title: 'Kurse im Sportzentrum' },
                  { set: 'set-3', title: 'Auf dem Campingplatz' },
                  { set: 'set-4', title: 'Mit dem Fernbus unterwegs' },
                  { set: 'set-5', title: 'Termin im Bürgeramt' },
                ]
              }, // Teil 5
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Arkadaşa e-posta · yaklaşık 80 kelime', de: 'E-Mail an einen Freund · circa 80 Wörter', en: 'Email to a friend · about 80 words' },
                exercises: [
                  { set: 'set-1', title: 'Neue Wohnung' },
                  { set: 'set-2', title: 'Geburtstag verpasst' },
                  { set: 'set-3', title: 'Neue Arbeit' },
                  { set: 'set-4', title: 'Zurück vom Urlaub' },
                  { set: 'set-5', title: 'Abendkurs' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Forum yazısı: görüşünü yaz · yaklaşık 80 kelime', de: 'Diskussionsbeitrag · circa 80 Wörter', en: 'Discussion post: give your opinion · about 80 words' },
                exercises: [
                  { set: 'set-1', title: 'Kinder und Smartphones' },
                  { set: 'set-2', title: 'Arbeiten im Homeoffice' },
                  { set: 'set-3', title: 'Einkaufen im Internet' },
                  { set: 'set-4', title: 'Leben auf dem Land' },
                  { set: 'set-5', title: 'Hunde in der Mietwohnung' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Tanıdık birine yarı resmî e-posta · yaklaşık 40 kelime', de: 'Halbformelle E-Mail · circa 40 Wörter', en: 'Semi-formal email to someone you know · about 40 words' },
                exercises: [
                  { set: 'set-1', title: 'Termin mit dem Vermieter' },
                  { set: 'set-2', title: 'Teambesprechung' },
                  { set: 'set-3', title: 'Einladung der Nachbarin' },
                  { set: 'set-4', title: 'Arbeitsblätter aus dem Kurs' },
                  { set: 'set-5', title: 'Spiel am Sonntag' },
                ]
              }, // Teil 3
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'b2',
          officialName: 'Goethe-Zertifikat B2',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
              { title: null, exercises: [] }, // Teil 4
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Forum görüşleri · eşleştirme', de: 'Meinungen im Forum · Zuordnung', en: 'Forum opinions · matching' },
                exercises: [
                  { set: 'set-1', title: 'Digitale Auszeit' },
                  { set: 'set-2', title: 'Lernen im Alter' },
                  { set: 'set-3', title: 'Sprachen lernen mit Apps' },
                  { set: 'set-4', title: 'Mehrgenerationenhäuser' },
                  { set: 'set-5', title: 'Weniger Fleisch essen?' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Boşluklu metin · cümle yerleştirme', de: 'Lückentext · Sätze einsetzen', en: 'Gapped text · inserting sentences' },
                exercises: [
                  { set: 'set-1', title: 'Ein Dorf macht seinen Strom selbst' },
                  { set: 'set-2', title: 'Roboter in der Pflege' },
                  { set: 'set-3', title: 'Die Rückkehr der Nachtzüge' },
                  { set: 'set-4', title: 'Ein Museum ohne Eintritt' },
                  { set: 'set-5', title: 'Unverpackt-Läden in der Krise' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Gazete makalesi · a/b/c', de: 'Zeitungsartikel · a/b/c', en: 'Newspaper article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Warum wir Dinge aufschieben' },
                  { set: 'set-2', title: 'Stadtbäume in der Hitze' },
                  { set: 'set-3', title: 'Die Kunst des Zuhörens' },
                  { set: 'set-4', title: 'Wie Städte leiser werden' },
                  { set: 'set-5', title: 'Das Comeback der Handschrift' },
                ]
              }, // Teil 3
              {
                title: { tr: 'Okur görüşleri · eşleştirme', de: 'Leserbriefe · Zuordnung', en: 'Reader comments · matching' },
                exercises: [
                  { set: 'set-1', title: 'Die Vier-Tage-Woche' },
                  { set: 'set-2', title: 'Kostenloser Nahverkehr' },
                  { set: 'set-3', title: 'Programmieren als Pflichtfach?' },
                  { set: 'set-4', title: 'Haustiere im Büro?' },
                  { set: 'set-5', title: 'Schulnoten abschaffen?' },
                ]
              }, // Teil 4
              {
                title: { tr: 'Kurallar · başlık eşleştirme', de: 'Regeln · Überschriften zuordnen', en: 'Rules · matching headings' },
                exercises: [
                  { set: 'set-1', title: 'Regeln im Gemeinschaftsbüro' },
                  { set: 'set-2', title: 'Das Pflichtpraktikum' },
                  { set: 'set-3', title: 'Hinweise für die Ferienwohnung' },
                  { set: 'set-4', title: 'Teilnahme am Stadtlauf' },
                  { set: 'set-5', title: 'Regeln in der offenen Werkstatt' },
                ]
              }, // Teil 5
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Forum yazısı · 4 madde · yaklaşık 150 kelime', de: 'Forumsbeitrag · 4 Punkte · circa 150 Wörter', en: 'Forum post · 4 points · about 150 words' },
                exercises: [
                  { set: 'set-1', title: 'Weniger Fleisch essen' },
                  { set: 'set-2', title: 'Fliegen oder Bahn fahren' },
                  { set: 'set-3', title: 'Tablets im Unterricht' },
                  { set: 'set-4', title: 'Ehrenamt' },
                  { set: 'set-5', title: 'Stadt oder Land' },
                ]
              }, // Teil 1
              {
                title: { tr: 'İş yerinde mesaj · 4 madde · yaklaşık 100 kelime', de: 'Nachricht · 4 Punkte · circa 100 Wörter', en: 'Message · 4 points · about 100 words' },
                exercises: [
                  { set: 'set-1', title: 'Bericht verspätet' },
                  { set: 'set-2', title: 'Weiterbildung beantragen' },
                  { set: 'set-3', title: 'Prüfung verpasst' },
                  { set: 'set-4', title: 'Präsentation übernehmen' },
                  { set: 'set-5', title: 'Gleitzeit vorschlagen' },
                ]
              }, // Teil 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
            ] },
          ]
        },
        {
          id: 'c1',
          officialName: 'Goethe-Zertifikat C1',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
              { title: null, exercises: [] }, // Teil 4
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Boşluklu metin · a/b/c/d', de: 'Lückentext · a/b/c/d', en: 'Gapped text · a/b/c/d' },
                exercises: [
                  { set: 'set-1', title: 'Schlaf und Gedächtnis' },
                  { set: 'set-2', title: 'Die Sprache der Wale' },
                  { set: 'set-3', title: 'Mikroben im Darm' },
                  { set: 'set-4', title: 'Wie Bäume sich verständigen' },
                  { set: 'set-5', title: 'Die Psychologie des Aufschiebens' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Dergi makalesi · a/b/c', de: 'Zeitschriftenartikel · a/b/c', en: 'Magazine article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Die neue Lust am Reparieren' },
                  { set: 'set-2', title: 'Wenn Algorithmen Bewerbungen lesen' },
                  { set: 'set-3', title: 'Das stille Comeback der Nachtzüge' },
                  { set: 'set-4', title: 'Vom Wert der Langeweile' },
                  { set: 'set-5', title: 'Wer bezahlt den Lokaljournalismus?' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Yorum yazısı · cümle yerleştirme', de: 'Kommentar · Sätze einfügen', en: 'Commentary · inserting sentences' },
                exercises: [
                  { set: 'set-1', title: 'Weniger Parkplätze, mehr Stadt' },
                  { set: 'set-2', title: 'Das Ende der Hausaufgaben?' },
                  { set: 'set-3', title: 'Warum das Bargeld bleiben sollte' },
                  { set: 'set-4', title: 'Volkshochschule ohne Gebühren' },
                  { set: 'set-5', title: 'Die Stadt gehört nicht den Touristen' },
                ]
              }, // Teil 3
              {
                title: { tr: 'Uzman görüşleri · eşleştirme', de: 'Fachbeiträge · Zuordnung', en: 'Expert contributions · matching' },
                exercises: [
                  { set: 'set-1', title: 'Arbeiten im Homeoffice' },
                  { set: 'set-2', title: 'Noten an Hochschulen' },
                  { set: 'set-3', title: 'Künstliche Intelligenz im Unterricht' },
                  { set: 'set-4', title: 'Mehrsprachigkeit in der Kita' },
                  { set: 'set-5', title: 'Wissenschaft und Öffentlichkeit' },
                ]
              }, // Teil 4
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Forum yazısı · 4 madde · yaklaşık 230 kelime', de: 'Diskussionsbeitrag · 4 Punkte · circa 230 Wörter', en: 'Forum contribution · 4 points · about 230 words' },
                exercises: [
                  { set: 'set-1', title: 'Tempolimit auf Autobahnen?' },
                  { set: 'set-2', title: 'Werbeverbot für Kinderprodukte?' },
                  { set: 'set-3', title: 'Lebensmittel retten – Pflicht für Supermärkte?' },
                  { set: 'set-4', title: 'Influencer als Traumberuf?' },
                  { set: 'set-5', title: 'Bezahlbares Wohnen in Großstädten' },
                ]
              }, // Teil 1
              {
                title: { tr: '(Yarı) resmî mesaj · 4 madde · yaklaşık 120 kelime', de: '(Halb-)formelle Nachricht · 4 Punkte · circa 120 Wörter', en: '(Semi-)formal message · 4 points · about 120 words' },
                exercises: [
                  { set: 'set-1', title: 'Überstunden ungleich verteilt' },
                  { set: 'set-2', title: 'Jobticket wird gestrichen' },
                  { set: 'set-3', title: 'Neue Software ohne Schulung' },
                  { set: 'set-4', title: 'Kantine wird geschlossen' },
                  { set: 'set-5', title: 'Urlaubssperre im Sommer' },
                ]
              }, // Teil 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
            ] },
          ]
        },
      ]
    },
    {
      id: 'telc',
      name: 'telc Deutsch',
      description: {
        tr: 'telc gGmbH’nin Almanca sınavları. B1 ve üzeri seviyelerde ayrıca Sprachbausteine bölümü vardır.',
        de: 'Die Deutschprüfungen der telc gGmbH. Ab B1 gibt es zusätzlich den Teil Sprachbausteine.',
        en: 'The German exams of telc gGmbH. From B1 upwards they also include Sprachbausteine.'
      },
      levels: [
        {
          id: 'a1',
          officialName: 'telc Deutsch A1 · Start Deutsch 1',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Kısa mesajlar · richtig/falsch', de: 'Kurze Nachrichten · richtig/falsch', en: 'Short messages · true/false' },
                exercises: [
                  { set: 'set-1', title: 'Ein neuer Kollege' },
                  { set: 'set-2', title: 'Ein Kindergeburtstag' },
                  { set: 'set-3', title: 'Der Sprachkurs' },
                  { set: 'set-4', title: 'Besuch am Wochenende' },
                  { set: 'set-5', title: 'Ein Tag am See' },
                ]
              }, // Teil 1
              {
                title: { tr: 'İki ilan · a/b', de: 'Zwei Anzeigen · a/b', en: 'Two adverts · a/b' },
                exercises: [
                  { set: 'set-1', title: 'Sport im Verein' },
                  { set: 'set-2', title: 'Kinder und Familie' },
                  { set: 'set-3', title: 'Arbeit und Jobs' },
                  { set: 'set-4', title: 'Kleidung und Geschäfte' },
                  { set: 'set-5', title: 'Bus und Bahn' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Tabelalar ve notlar · richtig/falsch', de: 'Schilder und Aushänge · richtig/falsch', en: 'Signs and notices · true/false' },
                exercises: [
                  { set: 'set-1', title: 'Bibliothek und Museum' },
                  { set: 'set-2', title: 'Bank und Post' },
                  { set: 'set-3', title: 'Im Hotel' },
                  { set: 'set-4', title: 'Apotheke und Friseur' },
                  { set: 'set-5', title: 'Im Büro' },
                ]
              }, // Teil 3
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Form doldurma · 5 bilgi', de: 'Formular ausfüllen · 5 Angaben', en: 'Fill in a form · 5 details' },
                kind: 'form', // js/form-task.js: otomatik kontrol; ödevde ve sonuçlarda "sınav seti" (yazma görevi değil)
                exercises: [
                  { set: 'set-1', title: 'Anmeldung in der Kita' },
                  { set: 'set-2', title: 'Termin bei der Ausländerbehörde' },
                  { set: 'set-3', title: 'Ein Konto eröffnen' },
                  { set: 'set-4', title: 'Eine Wohnung mieten' },
                  { set: 'set-5', title: 'Neu bei der Arbeit' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Kısa mesaj · yaklaşık 30 kelime', de: 'Kurze Mitteilung · circa 30 Wörter', en: 'Short message · about 30 words' },
                exercises: [
                  { set: 'set-1', title: 'Kind krank: Kita' },
                  { set: 'set-2', title: 'Termin verschieben' },
                  { set: 'set-3', title: 'Bankkarte verloren' },
                  { set: 'set-4', title: 'Hilfe beim Umzug' },
                  { set: 'set-5', title: 'Schicht tauschen' },
                ]
              }, // Teil 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'a2',
          officialName: 'telc Deutsch A2 · Start Deutsch 2',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Gazete haberi · a/b/c', de: 'Zeitungsmeldung · a/b/c', en: 'News report · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Ein Fest für alle Nachbarn' },
                  { set: 'set-2', title: 'Neue Busse in der Stadt' },
                  { set: 'set-3', title: 'Schwimmkurse für Erwachsene' },
                  { set: 'set-4', title: 'Eine Leihoma für die Familie' },
                  { set: 'set-5', title: 'Mit dem Zug in den Urlaub' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Basın metni · richtig/falsch', de: 'Pressetext · richtig/falsch', en: 'Press text · true/false' },
                exercises: [
                  { set: 'set-1', title: 'Kochen in der Schule' },
                  { set: 'set-2', title: 'Ein Sommer auf dem Bauernhof' },
                  { set: 'set-3', title: 'Ein Kochkurs für Männer' },
                  { set: 'set-4', title: 'Vogelhäuser für den Stadtpark' },
                  { set: 'set-5', title: 'Jugendliche reparieren Fahrräder' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Durumlar ve ilanlar · eşleştirme', de: 'Situationen und Anzeigen · Zuordnung', en: 'Situations and adverts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Freizeit am Wochenende' },
                  { set: 'set-2', title: 'Wohnung und Umzug' },
                  { set: 'set-3', title: 'Kurse und Lernen' },
                  { set: 'set-4', title: 'Essen und Feiern' },
                  { set: 'set-5', title: 'Arbeit und Nebenjobs' },
                ]
              }, // Teil 3
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Form doldurma · 5 bilgi', de: 'Formular ausfüllen · 5 Angaben', en: 'Fill in a form · 5 details' },
                kind: 'form', // js/form-task.js: metin + belge (kimlik, kart); otomatik kontrol
                exercises: [
                  { set: 'set-1', title: 'Anmeldung im Sportverein' },
                  { set: 'set-2', title: 'Ausweis für die Bibliothek' },
                  { set: 'set-3', title: 'Im Hotel: der Meldeschein' },
                  { set: 'set-4', title: 'Neu beim Zahnarzt' },
                  { set: 'set-5', title: 'Fahrräder mieten' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Mektup · 4 maddeden 3’ü, yaklaşık 40 kelime', de: 'Brief · 3 von 4 Punkten, circa 40 Wörter', en: 'Letter · 3 of 4 points, about 40 words' },
                exercises: [
                  { set: 'set-1', title: 'Grillfest im Garten' },
                  { set: 'set-2', title: 'Umzug einer Kollegin' },
                  { set: 'set-3', title: 'Besuch am Wochenende' },
                  { set: 'set-4', title: 'Ausflug an den See' },
                  { set: 'set-5', title: 'Die Katze vom Nachbarn' },
                ]
              }, // Teil 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'b1',
          officialName: 'telc Deutsch B1 · Zertifikat Deutsch',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Kısa metinler ve başlıklar · eşleştirme', de: 'Kurztexte und Überschriften · Zuordnung', en: 'Short texts and headlines · matching' },
                exercises: [
                  { set: 'set-1', title: 'Kurznachrichten aus der Region' },
                  { set: 'set-2', title: 'Meldungen aus Alltag und Freizeit' },
                  { set: 'set-3', title: 'Neues aus der Stadt' },
                  { set: 'set-4', title: 'Kurz gemeldet' },
                  { set: 'set-5', title: 'Aus Verein und Nachbarschaft' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Gazete makalesi · a/b/c', de: 'Zeitungsartikel · a/b/c', en: 'Newspaper article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Ein Dorf rettet seinen Laden' },
                  { set: 'set-2', title: 'Großeltern im Internet' },
                  { set: 'set-3', title: 'Ein Jahr ohne Auto' },
                  { set: 'set-4', title: 'Ausbildung mit 40' },
                  { set: 'set-5', title: 'Ein Hobby wird zum Beruf' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Durumlar ve ilanlar · eşleştirme', de: 'Situationen und Anzeigen · Zuordnung', en: 'Situations and adverts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Kurse und Freizeit' },
                  { set: 'set-2', title: 'Wohnen und Dienstleistungen' },
                  { set: 'set-3', title: 'Reisen und Ausflüge' },
                  { set: 'set-4', title: 'Gesundheit und Sport' },
                  { set: 'set-5', title: 'Arbeit und Weiterbildung' },
                ]
              }, // Teil 3
            ] },
            { id: 'sprachbausteine', teile: [
              {
                title: { tr: 'Mektupta boşluk · a/b/c', de: 'Lückentext im Brief · a/b/c', en: 'Gapped letter · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Eine Bewerbung' },
                  { set: 'set-2', title: 'Ein Brief an die Gastfamilie' },
                  { set: 'set-3', title: 'Eine Beschwerde an den Reiseveranstalter' },
                  { set: 'set-4', title: 'Kündigung im Fitnessstudio' },
                  { set: 'set-5', title: 'Eine Anfrage an die Stadtbibliothek' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Kelime listesiyle boşluk doldurma', de: 'Lückentext mit Wortliste', en: 'Gapped text with word list' },
                exercises: [
                  { set: 'set-1', title: 'Bericht über ein Firmenfest' },
                  { set: 'set-2', title: 'Nachricht an die Vermieterin' },
                  { set: 'set-3', title: 'Aushang im Treppenhaus' },
                  { set: 'set-4', title: 'E-Mail an eine Kollegin' },
                  { set: 'set-5', title: 'Bericht über einen Ausflug' },
                ]
              }, // Teil 2
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'E-postaya cevap · 4 madde · önerilen ~120 kelime', de: 'Auf eine E-Mail antworten · 4 Leitpunkte', en: 'Reply to an email · 4 points · about 120 words suggested' },
                exercises: [
                  { set: 'set-1', title: 'Ein Freund zieht in Ihre Stadt' },
                  { set: 'set-2', title: 'Einladung zur Hochzeit' },
                  { set: 'set-3', title: 'Tipps zum Deutschlernen' },
                  { set: 'set-4', title: 'Kursausflug' },
                  { set: 'set-5', title: 'Abschied einer Kollegin' },
                  { set: 'set-6', title: 'Hoffest im Haus' },
                ]
              }, // Teil 1
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'b2',
          officialName: 'telc Deutsch B2',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Kısa metinler ve başlıklar · eşleştirme', de: 'Kurztexte und Überschriften · Zuordnung', en: 'Short texts and headlines · matching' },
                exercises: [
                  { set: 'set-1', title: 'Meldungen aus Wissenschaft und Gesellschaft' },
                  { set: 'set-2', title: 'Nachrichten aus der Arbeitswelt' },
                  { set: 'set-3', title: 'Neues aus Umwelt und Technik' },
                  { set: 'set-4', title: 'Meldungen aus Bildung und Kultur' },
                  { set: 'set-5', title: 'Kurzberichte aus Medizin und Ernährung' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Gazete makalesi · a/b/c', de: 'Zeitungsartikel · a/b/c', en: 'Newspaper article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Eine Auszeit vom Beruf' },
                  { set: 'set-2', title: 'Das Leben als Fernpendler' },
                  { set: 'set-3', title: 'Ein Jahr Freiwilligendienst' },
                  { set: 'set-4', title: 'Die Rückkehr der Mundart' },
                  { set: 'set-5', title: 'Leere Läden, neue Ideen' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Durumlar ve ilanlar · eşleştirme', de: 'Situationen und Anzeigen · Zuordnung', en: 'Situations and adverts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Weiterbildung und Beruf' },
                  { set: 'set-2', title: 'Kultur und Reisen' },
                  { set: 'set-3', title: 'Haushalt und Finanzen' },
                  { set: 'set-4', title: 'Freizeit und Ehrenamt' },
                  { set: 'set-5', title: 'Medien und Technik' },
                ]
              }, // Teil 3
            ] },
            { id: 'sprachbausteine', teile: [
              {
                title: { tr: 'Mektupta boşluk · a/b/c', de: 'Lückentext im Brief · a/b/c', en: 'Gapped letter · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Eine Reklamation' },
                  { set: 'set-2', title: 'Anfrage an eine Hochschule' },
                  { set: 'set-3', title: 'Bewerbung um ein Praktikum' },
                  { set: 'set-4', title: 'Beschwerde bei der Hausverwaltung' },
                  { set: 'set-5', title: 'Antrag auf Bildungsurlaub' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Kelime listesiyle boşluk doldurma', de: 'Lückentext mit Wortliste', en: 'Gapped text with word list' },
                exercises: [
                  { set: 'set-1', title: 'Rundschreiben an die Belegschaft' },
                  { set: 'set-2', title: 'Leserbrief zur Stadtplanung' },
                  { set: 'set-3', title: 'Bericht über eine Fachtagung' },
                  { set: 'set-4', title: 'Mitteilung des Elternbeirats' },
                  { set: 'set-5', title: 'Offener Brief eines Vereins' },
                ]
              }, // Teil 2
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Yarı resmî e-posta · bilgi isteme ya da şikâyet · en az 150 kelime', de: 'Halbformelle E-Mail · Bitte um Informationen oder Beschwerde · mindestens 150 Wörter', en: 'Semi-formal email · request for information or complaint · at least 150 words' },
                exercises: [
                  { set: 'set-1', title: 'Coworking am Hafen' },
                  { set: 'set-2', title: 'Carsharing statt eigenes Auto' },
                  { set: 'set-3', title: 'Ein Beet im Gemeinschaftsgarten' },
                  { set: 'set-4', title: 'Ärger beim Open-Air-Festival' },
                  { set: 'set-5', title: 'Reparaturservice ohne Reparatur' },
                ]
              }, // Teil 1
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
        {
          id: 'c1',
          officialName: 'telc Deutsch C1 Hochschule',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'Metni yeniden kurma · cümle yerleştirme', de: 'Textrekonstruktion · Sätze einsetzen', en: 'Text reconstruction · inserting sentences' },
                exercises: [
                  { set: 'set-1', title: 'Wie Zugvögel ihren Weg finden' },
                  { set: 'set-2', title: 'Die Geschichte der Kartografie' },
                  { set: 'set-3', title: 'Wie Vulkane das Klima beeinflussen' },
                  { set: 'set-4', title: 'Die Wissenschaft des Humors' },
                  { set: 'set-5', title: 'Korallenriffe im Wandel' },
                ]
              }, // Teil 1
              {
                title: { tr: 'Seçici okuma · eşleştirme', de: 'Selektives Lesen · Zuordnung', en: 'Selective reading · matching' },
                exercises: [
                  { set: 'set-1', title: 'Forschungsprojekte im Überblick' },
                  { set: 'set-2', title: 'Neue Studiengänge vorgestellt' },
                  { set: 'set-3', title: 'Sommerschulen im Ausland' },
                  { set: 'set-4', title: 'Neue Promotionsprogramme' },
                  { set: 'set-5', title: 'Angebote für Studienanfänger' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Akademik metin · richtig/falsch/nicht im Text', de: 'Wissenschaftlicher Text · richtig/falsch/nicht im Text', en: 'Academic text · true/false/not in text' },
                exercises: [
                  { set: 'set-1', title: 'Macht Musizieren klüger?' },
                  { set: 'set-2', title: 'Wiesen unter Wasser' },
                  { set: 'set-3', title: 'Lassen sich Erdbeben vorhersagen?' },
                  { set: 'set-4', title: 'Kooperation im Tierreich' },
                  { set: 'set-5', title: 'Die Psychologie des Wartens' },
                ]
              }, // Teil 3
            ] },
            { id: 'sprachbausteine', teile: [
              {
                title: { tr: 'Boşluklu akademik metin · a/b/c/d', de: 'Wissenschaftlicher Lückentext · a/b/c/d', en: 'Academic gap text · a/b/c/d' },
                exercises: [
                  { set: 'set-1', title: 'Die Entstehung der Universitäten' },
                  { set: 'set-2', title: 'Plagiate in der Wissenschaft' },
                  { set: 'set-3', title: 'Die Geschichte der Statistik' },
                  { set: 'set-4', title: 'Peer-Review in der Kritik' },
                  { set: 'set-5', title: 'Die Entwicklung des Mikroskops' },
                ]
              }, // Teil 1
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Seminer yazısı · kendi görüşünü savunma · en az 350 kelime', de: 'Seminararbeit · Standpunkt argumentativ darlegen · mindestens 350 Wörter', en: 'Seminar paper · arguing your own position · at least 350 words' },
                exercises: [
                  { set: 'set-1', title: 'Wahlrecht ab 16' },
                  { set: 'set-2', title: 'Schuluniformen' },
                  { set: 'set-3', title: 'Privates Silvesterfeuerwerk' },
                  { set: 'set-4', title: 'Zoos und Artenschutz' },
                  { set: 'set-5', title: 'Bedingungsloses Grundeinkommen' },
                ]
              }, // Teil 1
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
            ] },
          ]
        },
      ]
    },
    {
      id: 'dtz',
      name: 'DTZ',
      fullName: 'Deutsch-Test für Zuwanderer',
      skipLevel: true,
      description: {
        tr: 'Uyum kursunun sonunda yapılan sınav. Tek sınavda sonuç A2 veya B1 olarak belirlenir.',
        de: 'Die Abschlussprüfung des Integrationskurses. Eine Prüfung, Ergebnis A2 oder B1.',
        en: 'The final exam of the integration course. One exam with an A2 or B1 result.'
      },
      levels: [
        {
          id: 'a2-b1',
          officialName: 'Deutsch-Test für Zuwanderer (DTZ)',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
              { title: null, exercises: [] }, // Teil 4
            ] },
            { id: 'lesen', teile: [
              {
                title: { tr: 'İçindekiler · a/b/c', de: 'Inhaltsverzeichnis · a/b/c', en: 'Table of contents · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Ratgeber für Neuangekommene' },
                  { set: 'set-2', title: 'Infomappe der Kita' },
                  { set: 'set-3', title: 'Wegweiser im Rathaus' },
                  { set: 'set-4', title: 'Mappe für neue Patienten' },
                  { set: 'set-5', title: 'Handbuch für neue Mitarbeiter' },
                ]
              }, // Teil 1
              {
                title: { tr: 'İlanlar · eşleştirme', de: 'Anzeigen · Zuordnung', en: 'Adverts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Eine Wohnung finden' },
                  { set: 'set-2', title: 'Arbeit finden' },
                  { set: 'set-3', title: 'Familie und Kinderbetreuung' },
                  { set: 'set-4', title: 'Kurse und Beratung' },
                  { set: 'set-5', title: 'Hilfe im Alltag' },
                ]
              }, // Teil 2
              {
                title: { tr: 'Kısa bilgi metinleri · richtig/falsch ve a/b/c', de: 'Kurze Informationstexte · richtig/falsch und a/b/c', en: 'Short information texts · true/false and a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Neues aus dem Stadtteil' },
                  { set: 'set-2', title: 'Schule und Gesundheit' },
                  { set: 'set-3', title: 'Aus dem Rathaus' },
                  { set: 'set-4', title: 'Arbeit und Ausbildung' },
                  { set: 'set-5', title: 'Rund ums Wohnen' },
                ]
              }, // Teil 3
              {
                title: { tr: 'Bilgi broşürü · a/b/c', de: 'Informationsbroschüre · a/b/c', en: 'Information leaflet · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Ihr Mietvertrag' },
                  { set: 'set-2', title: 'Anmeldung in der Grundschule' },
                  { set: 'set-3', title: 'Der Integrationskurs' },
                  { set: 'set-4', title: 'Krank im Job' },
                  { set: 'set-5', title: 'Hausordnung der Wohnanlage' },
                ]
              }, // Teil 4
              {
                title: { tr: 'Mektupta boşluk doldurma · a/b/c', de: 'Lückentext im Brief · a/b/c', en: 'Gapped letter · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Ein Brief an die Hausverwaltung' },
                  { set: 'set-2', title: 'Eine Nachricht an die Lehrerin' },
                  { set: 'set-3', title: 'Eine E-Mail an das Jobcenter' },
                  { set: 'set-4', title: 'Eine Nachricht an die Nachbarin' },
                  { set: 'set-5', title: 'Eine E-Mail an die Arztpraxis' },
                ]
              }, // Teil 5
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Yarı resmî ya da resmî e-posta · 4 madde · önerilen ~80 kelime', de: 'Halbformelle oder formelle Mitteilung · 4 Leitpunkte', en: 'Semi-formal or formal message · 4 points · about 80 words suggested' },
                exercises: [
                  { set: 'set-1', title: 'Die Heizung funktioniert nicht' },
                  { set: 'set-2', title: 'Elternabend in der Schule' },
                  { set: 'set-3', title: 'Schwimmkurs für Ihre Tochter' },
                  { set: 'set-4', title: 'Falsche Lieferung' },
                  { set: 'set-5', title: 'Ein freier Tag' },
                  { set: 'set-6', title: 'Geburtstagsfeier im Haus' },
                ]
              }, // Teil 1
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Teil 1
              { title: null, exercises: [] }, // Teil 2
              { title: null, exercises: [] }, // Teil 3
            ] },
          ]
        },
      ]
    },
    {
      id: 'testdaf',
      name: 'TestDaF',
      fullName: 'Test Deutsch als Fremdsprache',
      // One exam from B2 to C1: the card shows this instead of a list of levels.
      levelRange: 'B2–C1',
      // The second step chooses a format instead of a level.
      levelStep: 'format',
      // Parts are called "Aufgabe 1, 2 …" instead of "Teil 1, 2 …".
      partLabel: 'aufgabe',
      description: {
        tr: 'Almanya’da üniversitede okumak isteyenler için akademik Almanca sınavı. Her bölümün sonucu TDN 3, 4 veya 5 olarak verilir.',
        de: 'Die Prüfung für akademisches Deutsch, vor allem für ein Studium in Deutschland. Jeder Prüfungsteil wird mit TDN 3, 4 oder 5 bewertet.',
        en: 'The academic German exam, mainly for studying in Germany. Each section is rated TDN 3, 4 or 5.'
      },
      levels: [
        {
          id: 'digital',
          code: { tr: 'Dijital', de: 'Digital', en: 'Digital' },
          name: { tr: 'Dijital TestDaF', de: 'Digitaler TestDaF', en: 'Digital TestDaF' },
          tag: { tr: 'Yaygın format', de: 'Gängiges Format', en: 'Most common format' },
          description: {
            tr: 'Sınav bir test merkezinde bilgisayarda yapılır.',
            de: 'Die Prüfung wird in einem Testzentrum am Computer abgelegt.',
            en: 'The exam is taken on a computer at a test centre.'
          },
          sections: [
            { id: 'lesen', teile: [
              {
                title: { tr: 'Boşluklu metin · a/b/c/d', de: 'Lückentext · a/b/c/d', en: 'Gapped text · a/b/c/d' },
                exercises: [
                  { set: 'set-1', title: 'Ein Preis für junge Forschende' },
                  { set: 'set-2', title: 'Studieren mit Kind' },
                  { set: 'set-3', title: 'Neue Regeln für Abschlussarbeiten' },
                  { set: 'set-4', title: 'Ein Lernzentrum für alle' },
                  { set: 'set-5', title: 'Ein Forschungsschiff kehrt zurück' },
                ]
              }, // Aufgabe 1
              {
                title: { tr: 'Paragrafları sıralama', de: 'Textabschnitte ordnen', en: 'Ordering paragraphs' },
                exercises: [
                  { set: 'set-1', title: 'Die Erforschung der Tiefsee' },
                  { set: 'set-2', title: 'Wie neue Sprachen entstehen' },
                  { set: 'set-3', title: 'Die Geschichte der Narkose' },
                  { set: 'set-4', title: 'Die Vermessung der Erde' },
                  { set: 'set-5', title: 'Bakterien als Baumeister' },
                ]
              }, // Aufgabe 2
              {
                title: { tr: 'Makale · a/b/c', de: 'Artikel · a/b/c', en: 'Article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Die Ökonomie des Teilens' },
                  { set: 'set-2', title: 'Wie Ameisen Wege planen' },
                  { set: 'set-3', title: 'Die Wiederentdeckung des Lehms' },
                  { set: 'set-4', title: 'Wie Kinder Zahlen begreifen' },
                  { set: 'set-5', title: 'Arzneimittel im Wasser' },
                ]
              }, // Aufgabe 3
              {
                title: { tr: 'Dil eylemleri · eşleştirme', de: 'Sprachhandlungen · Zuordnung', en: 'Speech acts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Brauchen wir mehr Präsenzlehre?' },
                  { set: 'set-2', title: 'Offene Daten in der Forschung' },
                  { set: 'set-3', title: 'Pflichtpraktika für alle?' },
                  { set: 'set-4', title: 'Englisch als Wissenschaftssprache' },
                  { set: 'set-5', title: 'Gebühren für Langzeitstudierende' },
                ]
              }, // Aufgabe 4
              {
                title: { tr: 'Kategoriler · eşleştirme', de: 'Kategorien · Zuordnung', en: 'Categories · matching' },
                exercises: [
                  { set: 'set-1', title: 'Drei Wege, Wasserstoff zu speichern' },
                  { set: 'set-2', title: 'Modelle der Studienfinanzierung' },
                  { set: 'set-3', title: 'Drei Methoden der Altersbestimmung' },
                  { set: 'set-4', title: 'Drei Strategien gegen Plastik im Meer' },
                  { set: 'set-5', title: 'Drei Modelle der Hochschulzulassung' },
                ]
              }, // Aufgabe 5
              {
                title: { tr: 'Kavram çifti · a/b', de: 'Begriffspaar · a/b', en: 'Pair of terms · a/b' },
                exercises: [
                  { set: 'set-1', title: 'Gelenke aus dem Drucker' },
                  { set: 'set-2', title: 'Mikroalgen als Nahrungsquelle' },
                  { set: 'set-3', title: 'Versalzene Böden' },
                  { set: 'set-4', title: 'Rätselhafte Kugelblitze' },
                  { set: 'set-5', title: 'Wärme aus Rechenzentren' },
                ]
              }, // Aufgabe 6
              {
                title: { tr: 'Özetteki hatalı cümle', de: 'Fehler in der Zusammenfassung', en: 'Errors in the summary' },
                exercises: [
                  { set: 'set-1', title: 'Pflegeroboter im Test' },
                  { set: 'set-2', title: 'Die Rückkehr der Wölfe' },
                  { set: 'set-3', title: 'Wie Kinder lesen lernen' },
                  { set: 'set-4', title: 'Fleisch aus dem Labor' },
                  { set: 'set-5', title: 'Die Erfindung des Kalenders' },
                ]
              }, // Aufgabe 7
            ] },
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
              { title: null, exercises: [] }, // Aufgabe 4
              { title: null, exercises: [] }, // Aufgabe 5
              { title: null, exercises: [] }, // Aufgabe 6
              { title: null, exercises: [] }, // Aufgabe 7
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Seminer tartışmasına katkı · olumlu ve olumsuz yönler · en az 200 kelime', de: 'Beitrag zur Seminardiskussion · positive und negative Aspekte · mindestens 200 Wörter', en: 'Seminar discussion post · pros and cons · at least 200 words' },
                exercises: [
                  { set: 'set-1', title: 'Open-Book-Klausuren' },
                  { set: 'set-2', title: 'Tierversuche in der Forschung' },
                  { set: 'set-3', title: 'Stiftungsprofessuren' },
                  { set: 'set-4', title: 'Hochschulrankings' },
                  { set: 'set-5', title: 'Studium generale als Pflicht' },
                ]
              }, // Aufgabe 1
              {
                title: { tr: 'Metin ve grafikten özet · yaklaşık 100–150 kelime', de: 'Informationen aus Text und Grafik zusammenfassen · ca. 100–150 Wörter', en: 'Summary of a text and a chart · about 100–150 words' },
                exercises: [
                  { set: 'set-1', title: 'Organspende in Europa' },
                  { set: 'set-2', title: 'Zucker im Alltag Jugendlicher' },
                  { set: 'set-3', title: 'Gaming und E-Sport' },
                  { set: 'set-4', title: 'Studienabbruch' },
                  { set: 'set-5', title: 'Theater und ihr Publikum' },
                ]
              }, // Aufgabe 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
              { title: null, exercises: [] }, // Aufgabe 4
              { title: null, exercises: [] }, // Aufgabe 5
              { title: null, exercises: [] }, // Aufgabe 6
              { title: null, exercises: [] }, // Aufgabe 7
            ] },
          ]
        },
        {
          id: 'papier',
          code: { tr: 'Kâğıt', de: 'Papier', en: 'Paper' },
          name: { tr: 'Kâğıt tabanlı TestDaF', de: 'Papierbasierter TestDaF', en: 'Paper-based TestDaF' },
          description: {
            tr: 'Okuma, dinleme ve yazma görevleri kâğıt üzerinde cevaplanır.',
            de: 'Lesen, Hören und Schreiben werden auf Papier bearbeitet.',
            en: 'Reading, listening and writing are answered on paper.'
          },
          sections: [
            { id: 'lesen', teile: [
              {
                title: { tr: 'Kısa metinler · eşleştirme', de: 'Kurztexte · Zuordnung', en: 'Short texts · matching' },
                exercises: [
                  { set: 'set-1', title: 'Sommerschulen für Studierende' },
                  { set: 'set-2', title: 'Beratung an der Hochschule' },
                  { set: 'set-3', title: 'Stipendien und Förderprogramme' },
                  { set: 'set-4', title: 'Angebote der Universitätsbibliothek' },
                  { set: 'set-5', title: 'Praktika in der Forschung' },
                ]
              }, // Aufgabe 1
              {
                title: { tr: 'Makale · a/b/c', de: 'Artikel · a/b/c', en: 'Article · a/b/c' },
                exercises: [
                  { set: 'set-1', title: 'Grüne Dächer gegen Hitze' },
                  { set: 'set-2', title: 'Wie wir Gesichter erkennen' },
                  { set: 'set-3', title: 'Wenn Gletscher Wasser speichern' },
                  { set: 'set-4', title: 'Die Mathematik des Vogelschwarms' },
                  { set: 'set-5', title: 'Warum wir uns verhören' },
                ]
              }, // Aufgabe 2
              {
                title: { tr: 'Bilimsel metin · Ja/Nein/Text sagt dazu nichts', de: 'Fachtext · Ja/Nein/Text sagt dazu nichts', en: 'Academic text · yes/no/not given' },
                exercises: [
                  { set: 'set-1', title: 'Bakterien als Baustoff' },
                  { set: 'set-2', title: 'Wenn Sprachen verstummen' },
                  { set: 'set-3', title: 'Das Gedächtnis der Böden' },
                  { set: 'set-4', title: 'Placebo ohne Täuschung' },
                  { set: 'set-5', title: 'Wie Städte nachts leuchten' },
                ]
              }, // Aufgabe 3
            ] },
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'İki grafiği açıklama ve tartışma · görüşler, kendi görüşün, kendi ülken · önerilen 250–350 kelime', de: 'Zwei Grafiken beschreiben und argumentieren · Aussagen, Stellungnahme, Heimatland · empfohlen 250–350 Wörter', en: 'Describing two charts and arguing · statements, your opinion, your home country · suggested 250–350 words' },
                exercises: [
                  { set: 'set-1', title: 'Feste Lesezeiten an Schulen?' },
                  { set: 'set-2', title: 'Frauen in MINT-Studiengängen' },
                  { set: 'set-3', title: 'Rente mit 70?' },
                  { set: 'set-4', title: 'Billige Mode teurer machen?' },
                  { set: 'set-5', title: 'Landarztquote im Medizinstudium?' },
                ]
              }, // Aufgabe 1
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
              { title: null, exercises: [] }, // Aufgabe 4
              { title: null, exercises: [] }, // Aufgabe 5
              { title: null, exercises: [] }, // Aufgabe 6
              { title: null, exercises: [] }, // Aufgabe 7
            ] },
          ]
        }
      ]
    },
    {
      id: 'oesd',
      name: 'ÖSD',
      fullName: 'Österreichisches Sprachdiplom Deutsch',
      partLabel: 'aufgabe',
      description: {
        tr: 'Avusturya Dil Diploması sınavları. ÖSD B1, Goethe B1 ile aynı sınavdır; diğer seviyeler adım adım ekleniyor.',
        de: 'Die Prüfungen des Österreichischen Sprachdiploms. ÖSD B1 ist dieselbe Prüfung wie Goethe B1; weitere Niveaus folgen nach und nach.',
        en: 'The Austrian German Language Diploma exams. ÖSD B1 is the same exam as Goethe B1; more levels are being added step by step.'
      },
      levels: [
        {
          // ÖSD Zertifikat A1 (Modellsatz ZA1 2026/08, Durchführungsbestimmungen 10/2023, Gesamtbogen 3.0): Lesen 25 min for three
          // Aufgaben, 16 items, 30 points (10 each by the conversion table), pass 6; Hören 3, Schreiben 2, Sprechen 3 Aufgaben.
          // Schreiben (Modellsatz SA 2026/08, Auswertungsbogen 6.0): see the schreiben section below.
          id: 'a1',
          officialName: 'ÖSD Zertifikat A1',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
            ] },
            { id: 'lesen', officialPass: { min: 6, max: 30 }, teile: [
              {
                official: { max: 10, steps: [[5, 10], [4, 8], [3, 6], [2, 4], [1, 2], [0, 0]] },
                title: { tr: 'Durumlar ve ilanlar · eşleştirme', de: 'Situationen und Anzeigen · zuordnen', en: 'Situations and ads · matching' },
                exercises: [
                  { set: 'set-1', title: 'Umzug, Kinder und Kurse' },
                  { set: 'set-2', title: 'Geschenk, Computer und Tanzen' },
                  { set: 'set-3', title: 'Hund, Nachhilfe und Handy' },
                  { set: 'set-4', title: 'Möbel, Turnen und Blumen' },
                  { set: 'set-5', title: 'Konzert, Gitarre und Flughafen' }
                ]
              }, // Aufgabe 1
              {
                official: { max: 10, steps: [[6, 10], [5, 8], [4, 6], [3, 4], [2, 2], [0, 0]] },
                title: { tr: 'Üç ilan · JA / NEIN', de: 'Drei Anzeigen · JA / NEIN', en: 'Three ads · JA / NEIN' },
                exercises: [
                  { set: 'set-1', title: 'Bus, Malkurs und Zimmer' },
                  { set: 'set-2', title: 'Stadtführung, Fahrräder und Erste Hilfe' },
                  { set: 'set-3', title: 'Sommerfest, Nachtbus und Babysitter' },
                  { set: 'set-4', title: 'Feuerwehr, Seilbahn und Möbel' },
                  { set: 'set-5', title: 'Tierarzt, Fußball und Handys' }
                ]
              }, // Aufgabe 2
              {
                official: { max: 10, steps: [[5, 10], [4, 8], [3, 6], [2, 4], [1, 2], [0, 0]] },
                title: { tr: 'Kısa metinler ve resimler · eşleştirme', de: 'Kurze Texte und Bilder · zuordnen', en: 'Short texts and pictures · matching' },
                exercises: [
                  { set: 'set-1', title: 'Am Bahnhof' },
                  { set: 'set-2', title: 'Im Sportzentrum' },
                  { set: 'set-3', title: 'In der Sprachschule' },
                  { set: 'set-4', title: 'Im Park und im Wald' },
                  { set: 'set-5', title: 'Im Supermarkt' }
                ]
              }, // Aufgabe 3
            ] },
            // Schreiben 20 min for both Aufgaben, 15 points, pass 4: Aufgabe 1 form (10 solutions → 5 points), Aufgabe 2 reply e-mail (~30 words, 10 points).
            { id: 'schreiben', officialPass: { min: 4, max: 15 }, teile: [
              {
                official: { max: 5, steps: [[10, 5], [8, 4], [6, 3], [4, 2], [2, 1], [0, 0]] },
                title: { tr: 'Form doldurma', de: 'Formular ausfüllen', en: 'Filling in a form' },
                exercises: [
                  { set: 'set-1', title: 'Radverleih am Wörthersee' },
                  { set: 'set-2', title: 'Bibliotheksausweis in Graz' },
                  { set: 'set-3', title: 'Sommercamp in Tirol' },
                  { set: 'set-4', title: 'Jahreskarte für den Tierpark' },
                  { set: 'set-5', title: 'Verloren in der Straßenbahn' }
                ]
              }, // Aufgabe 1
              {
                title: { tr: 'Arkadaşa e-posta · cevap', de: 'E-Mail an eine Freundin / einen Freund · Antwort', en: 'E-mail to a friend · reply' },
                exercises: [
                  { set: 'set-1', title: 'Picknick am Sonntag' },
                  { set: 'set-2', title: 'Meine neue Wohnung' },
                  { set: 'set-3', title: 'Ein Tag in Salzburg' },
                  { set: 'set-4', title: 'Baden am See' },
                  { set: 'set-5', title: 'Ein Wochenende mit Bello' },
                  { set: 'set-6', title: 'Auf den Bauernmarkt' },
                  { set: 'set-7', title: 'Ein neues Handy' },
                  { set: 'set-8', title: 'Auf den Christkindlmarkt' },
                  { set: 'set-9', title: 'Kannst du mich abholen?' },
                  { set: 'set-10', title: 'Wandern auf den Schöckl' }
                ]
              }, // Aufgabe 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
            ] },
          ]
        },
        {
          // ÖSD Zertifikat A2 (Modellsatz ZA2, Durchführungsbestimmungen 10/2023): Lesen 30 min for both Aufgaben, 10 items
          // (Aufgabe 1: 3 points each = 15, Aufgabe 2: 2 points each = 10; 25 points, pass 5); Hören 3, Schreiben 1, Sprechen 2.
          id: 'a2',
          officialName: 'ÖSD Zertifikat A2',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
            ] },
            { id: 'lesen', officialPass: { min: 5, max: 25 }, teile: [
              {
                official: { max: 15, steps: [[5, 15], [4, 12], [3, 9], [2, 6], [1, 3], [0, 0]] },
                title: { tr: 'Kısa gazete metinleri · başlık eşleştirme', de: 'Kurze Zeitungstexte · Überschriften zuordnen', en: 'Short newspaper texts · matching headings' },
                exercises: [
                  { set: 'set-1', title: 'Eis, Bahn und Küche' },
                  { set: 'set-2', title: 'Berge, Tanz und Nachbarn' },
                  { set: 'set-3', title: 'Feste, Müll und Ferien' },
                  { set: 'set-4', title: 'Musik, Hunde und Sport' },
                  { set: 'set-5', title: 'Markt, Sprachen und Schnee' }
                ]
              }, // Aufgabe 1
              {
                official: { max: 10, steps: [[5, 10], [4, 8], [3, 6], [2, 4], [1, 2], [0, 0]] },
                title: { tr: 'Gazete makalesi · A/B/C', de: 'Zeitungsartikel · A/B/C', en: 'Newspaper article · A/B/C' },
                exercises: [
                  { set: 'set-1', title: 'Der Briefträger, der Gedichte schreibt' },
                  { set: 'set-2', title: 'Ein Dorf rettet sein Gasthaus' },
                  { set: 'set-3', title: 'Der Hund, der allein Bus fährt' },
                  { set: 'set-4', title: 'Mit 83 an der Uni' },
                  { set: 'set-5', title: 'Die Bergbäuerin und ihr Käse' }
                ]
              }, // Aufgabe 2
            ] },
            { id: 'schreiben', teile: [
              {
                label: 'Schreibaufgabe',
                title: { tr: 'Arkadaşa e-posta cevabı · 4 soru', de: 'Antwort-E-Mail an einen Freund · 4 Fragen', en: 'Reply e-mail to a friend · 4 questions' },
                exercises: [
                  { set: 'set-1', title: 'Ein Sonntag im Museum' },
                  { set: 'set-2', title: 'Spieleabend bei Jonas' },
                  { set: 'set-3', title: 'Zurück aus dem Schnee' },
                  { set: 'set-4', title: 'Tobias wird 30' },
                  { set: 'set-5', title: 'Blumen auf dem Balkon' },
                  { set: 'set-6', title: 'Endlich den Führerschein' },
                  { set: 'set-7', title: 'Julias neues Café' },
                  { set: 'set-8', title: 'Prüfung bestanden' },
                  { set: 'set-9', title: 'Endlich Frühling' },
                  { set: 'set-10', title: 'Florian spielt Theater' }
                ]
              }, // Schreibaufgabe
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
            ] },
          ]
        },
        {
          id: 'b1',
          officialName: 'ÖSD Zertifikat B1',
          // ÖSD, Goethe-Institut and Universität Freiburg/Schweiz developed this exam together; it is offered as
          // Goethe-Zertifikat B1 or ÖSD Zertifikat B1 (ÖSD folder ZB1 06-2025, ZB1 Modellsatz). No separate sets.
          redirect: {
            exam: 'goethe', level: 'b1',
            note: {
              tr: 'Goethe-Zertifikat B1 ile aynı ortak sınav: Goethe B1 setleriyle çalış.',
              de: 'Gemeinsame Prüfung mit dem Goethe-Zertifikat B1: Übe mit den Goethe-B1-Sets.',
              en: 'The same joint exam as the Goethe-Zertifikat B1: practise with the Goethe B1 sets.'
            },
            action: { tr: 'Goethe B1 setlerine git', de: 'Zu den Goethe-B1-Sets', en: 'Go to the Goethe B1 sets' }
          },
          sections: []
        },
        {
          // ÖSD Zertifikat B2 (Modellsatz 2026/08, Durchführungsbestimmungen 10/2023): Lesen 90 min, 4 Aufgaben,
          // 40 items converted to 5 points each (20 points, pass 10); Schreiben 90 min, 2 Aufgaben of 15 points.
          id: 'b2',
          officialName: 'ÖSD Zertifikat B2',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
            ] },
            { id: 'lesen', officialPass: { min: 10, max: 20 }, teile: [
              {
                official: { max: 5, steps: [[5, 5], [4, 4], [3, 3], [2, 2], [1, 1], [0, 0]] },
                title: { tr: 'Gazete makalesi · A/B/C', de: 'Zeitungsartikel · A/B/C', en: 'Newspaper article · A/B/C' },
                exercises: [
                  { set: 'set-1', title: 'Würfeln statt Wischen' },
                  { set: 'set-2', title: 'Stau am Gipfel' },
                  { set: 'set-3', title: 'Honig vom Dach' },
                  { set: 'set-4', title: 'Singen ohne Vorsingen' },
                  { set: 'set-5', title: 'Mit Pfote im Unterricht' }
                ]
              }, // Aufgabe 1
              {
                official: { max: 5, steps: [[5, 5], [4, 4], [3, 3], [2, 2], [1, 1], [0, 0]] },
                title: { tr: 'Kısa metinler · başlık eşleştirme', de: 'Kurze Texte · Überschriften zuordnen', en: 'Short texts · matching headings' },
                exercises: [
                  { set: 'set-1', title: 'Meldungen aus dem Alltag' },
                  { set: 'set-2', title: 'Neues aus Stadt und Land' },
                  { set: 'set-3', title: 'Kurz berichtet' },
                  { set: 'set-4', title: 'Meldungen der Woche' },
                  { set: 'set-5', title: 'Aus Kultur und Alltag' }
                ]
              }, // Aufgabe 2
              {
                official: { max: 5, steps: [[18, 5], [15, 4], [11, 3], [7, 2], [4, 1], [0, 0]] },
                title: { tr: 'Kenarı kesik metin · kelime parçası yazma', de: 'Abgeschnittener Text · Wortteile ergänzen', en: 'Cut-off text · completing word parts' },
                exercises: [
                  { set: 'set-1', title: 'Ohren statt Augen' },
                  { set: 'set-2', title: 'Zu Fuß ins Büro' },
                  { set: 'set-3', title: 'Mit den Händen sprechen' },
                  { set: 'set-4', title: 'Wie riecht Geschichte?' },
                  { set: 'set-5', title: 'Abends ins Freibad' }
                ]
              }, // Aufgabe 3
              {
                official: { max: 5, steps: [[9, 5], [7, 4], [5, 3], [3, 2], [1, 1], [0, 0]] },
                title: { tr: 'Boşluklu mektup · tek kelime yazma', de: 'Brief mit Lücken · ein Wort ergänzen', en: 'Letter with gaps · one word per gap' },
                exercises: [
                  { set: 'set-1', title: 'Arbeiten im Stiegenhaus' },
                  { set: 'set-2', title: 'Tag der offenen Tür' },
                  { set: 'set-3', title: 'Neuer Kursbeginn' },
                  { set: 'set-4', title: 'Antwort auf eine Beschwerde' },
                  { set: 'set-5', title: 'Neu in der Bibliothek' }
                ]
              }, // Aufgabe 4
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Resmî şikâyet e-postası · ilan ve notlar', de: 'Formelles Beschwerde-E-Mail · Anzeige und Notizen', en: 'Formal complaint e-mail · advert and notes' },
                exercises: [
                  { set: 'set-1', title: 'Sprachreise nach Wien' },
                  { set: 'set-2', title: 'Umzug mit Hindernissen' },
                  { set: 'set-3', title: 'Schnelles Internet?' },
                  { set: 'set-4', title: 'Kochen wie in der Toskana' },
                  { set: 'set-5', title: 'Sommercamp am See' }
                ]
              }, // Aufgabe 1
              {
                title: { tr: 'Görüş yazısı · görüşler ya da manşetler', de: 'Meinungsäußerung · Äußerungen oder Schlagzeilen', en: 'Opinion text · statements or headlines' },
                exercises: [
                  { set: 'set-1', title: 'Fitness-Apps: gesund oder gestresst?' },
                  { set: 'set-2', title: 'Liebe per App' },
                  { set: 'set-3', title: 'Zeitumstellung abschaffen?' },
                  { set: 'set-4', title: 'Kultur gratis im Netz?' },
                  { set: 'set-5', title: 'Kassieren ohne Kassierer' }
                ]
              }, // Aufgabe 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
            ] },
          ]
        },
        {
          // ÖSD Zertifikat C1 (Modellsatz 2026/08, Durchführungsbestimmungen 10/2023): Lesen 90 min, 4 Aufgaben,
          // 30 items converted to 5 points each (20 points, pass 10); Schreiben 90 min, 2 Aufgaben.
          id: 'c1',
          officialName: 'ÖSD Zertifikat C1',
          sections: [
            { id: 'hoeren', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
            ] },
            { id: 'lesen', officialPass: { min: 10, max: 20 }, teile: [
              {
                official: { max: 5, steps: [[5, 5], [4, 4], [3, 3], [2, 2], [1, 1], [0, 0]] },
                title: { tr: 'Uzun makale · A/B/C', de: 'Langer Artikel · A/B/C', en: 'Long article · A/B/C' },
                exercises: [
                  { set: 'set-1', title: 'Flüsterpost im Netz' },
                  { set: 'set-2', title: 'Räume, die guttun' },
                  { set: 'set-3', title: 'Die Kunst des Schenkens' },
                  { set: 'set-4', title: 'Goldener Boden' },
                  { set: 'set-5', title: 'Wenn nichts mehr geht' }
                ]
              }, // Aufgabe 1
              {
                official: { max: 5, steps: [[5, 5], [4, 4], [3, 3], [2, 2], [1, 1], [0, 0]] },
                title: { tr: 'Uzman metinleri · başlık eşleştirme', de: 'Fachtexte · Überschriften zuordnen', en: 'Specialist texts · matching headings' },
                exercises: [
                  { set: 'set-1', title: 'Gesundheitsvorsorge' },
                  { set: 'set-2', title: 'Sprache und Gehirn' },
                  { set: 'set-3', title: 'Wohnen in der Stadt' },
                  { set: 'set-4', title: 'Pilze – das unterschätzte Reich' },
                  { set: 'set-5', title: 'Archäologie heute' }
                ]
              }, // Aufgabe 2
              {
                official: { max: 5, steps: [[5, 5], [4, 4], [3, 3], [2, 2], [1, 1], [0, 0]] },
                title: { tr: 'Paragraf yerleştirme · 7 paragraftan 5', de: 'Abschnitte einfügen · 5 aus 7', en: 'Inserting paragraphs · 5 of 7' },
                exercises: [
                  { set: 'set-1', title: 'Das Auge isst mit' },
                  { set: 'set-2', title: 'Der Mythos vom Lügendetektor im Kopf' },
                  { set: 'set-3', title: 'Bitte, danke – und was noch?' },
                  { set: 'set-4', title: 'Warum ist der Himmel blau?' },
                  { set: 'set-5', title: 'Wenn die Ferne schmerzt' }
                ]
              }, // Aufgabe 3
              {
                official: { max: 5, steps: [[15, 5], [12, 4], [9, 3], [6, 2], [3, 1], [0, 0]] },
                title: { tr: 'Reklam metninde boşluk · tek kelime yazma', de: 'Werbetext mit Lücken · ein Wort ergänzen', en: 'Advertising text with gaps · one word per gap' },
                exercises: [
                  { set: 'set-1', title: 'Kaffee mit Charakter' },
                  { set: 'set-2', title: 'Glas mit Geschichte' },
                  { set: 'set-3', title: 'Theater unter Sternen' },
                  { set: 'set-4', title: 'Räder nach Maß' },
                  { set: 'set-5', title: 'Auszeit im Bregenzerwald' }
                ]
              }, // Aufgabe 4
            ] },
            { id: 'schreiben', teile: [
              {
                title: { tr: 'Resmî cevap e-postası · gelen e-posta ve notlar', de: 'Formelles Antwortschreiben · E-Mail und Notizen', en: 'Formal reply · e-mail and notes' },
                exercises: [
                  { set: 'set-1', title: 'Die Wohnung in der Kaiserstraße' },
                  { set: 'set-2', title: 'Der Platz in der Kinderkrippe' },
                  { set: 'set-3', title: 'Mein Vortrag auf der Tagung' },
                  { set: 'set-4', title: 'Die Gruppenreise nach Salzburg' },
                  { set: 'set-5', title: 'Mein Platz im Abendkurs' }
                ]
              }, // Aufgabe 1
              {
                title: { tr: 'Seminer yazısı · üç temadan biri', de: 'Text für ein Seminar · eines von drei Themen', en: 'Seminar text · one of three topics' },
                exercises: [
                  { set: 'set-1', title: 'Woher wir unsere Nachrichten beziehen' },
                  { set: 'set-2', title: 'Erste Hilfe: alle fünf Jahre Pflicht?' },
                  { set: 'set-3', title: 'Gerüchte im Netz' },
                  { set: 'set-4', title: 'Warum Beschäftigte die Stelle wechseln' },
                  { set: 'set-5', title: 'Gratis-Krippe für alle?' },
                  { set: 'set-6', title: 'Das Handwerk im Aufwind' }
                ]
              }, // Aufgabe 2
            ] },
            { id: 'sprechen', teile: [
              { title: null, exercises: [] }, // Aufgabe 1
              { title: null, exercises: [] }, // Aufgabe 2
              { title: null, exercises: [] }, // Aufgabe 3
            ] },
          ]
        }
      ]
    }
  ]
};
