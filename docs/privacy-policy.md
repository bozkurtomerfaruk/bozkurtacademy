# Privacy policy: what the site does with personal data

The footer links to `privacy.html`. Its details are filled in (controller name and email — the owner's home address is deliberately not published anywhere, legal bases,
supervisory authority LDI NRW, US transfers, consent form storage, GoatCounter); the text is being
legally checked. This file lists what the site
actually does today, so you can answer a privacy-policy generator correctly. It is a
checklist of facts, not the policy text itself.

Last checked: student accounts stage 1 (Firebase login, registration, teacher panel, email
verification) and GoatCounter visitor statistics on the public pages, and the placement test (`#seviye-testi`, section 5a of `privacy.html`, 26 October 2026).

## Third-party services that receive visitors' personal data

Not a visitor service: the German alphabet game's audio files (`audio/alfabe/`) are generated once by the site owner on their own computer with open models (Piper, Chatterbox; `scripts/generate-alfabe-audio.mjs`, no online service by default) and served from this site. Visitors never contact that service; without a file the game uses on-device voices only.

| Service | When | What it receives | Where to look in the code |
| --- | --- | --- | --- |
| **GitHub Pages** (GitHub Inc., hosting of bozkurtacademy.com) | Every page view | IP address, browser and device details, time and page requested (server logs) | Whole site; `CNAME` points the domain at GitHub Pages |
| **Web3Forms** (web3forms.com) | Only when someone sends the contact form | Name, email address, message text, plus IP address and browser details of the request | `js/app.js`, `fetch('https://api.web3forms.com/submit')` |
| **Web3Forms** (web3forms.com) | Only when someone sends a comment on a grammar lesson | Name, email address, comment text, the lesson and level, publication consent, plus IP address and browser details | `js/comments.js`, comment form (notification email to the teacher) |
| **Firebase (Auth + Firestore), grammar comments** (`comments`) | When a visitor sends a comment (anonymous session, closed right after) | Lesson key, name, comment text, server time, status `pending`; no email address | `js/comments.js`, rules in `firestore.rules` |
| **Cloud Firestore REST read** (`firestore.googleapis.com`) | When a visitor scrolls near the comment section of a grammar lesson | IP address and browser details (request only; no sign-in, no cookie) | `js/comments.js` `loadApproved` |
| **Gmail / Google** (Google Ireland Ltd.) | After Web3Forms forwards a form | Everything Web3Forms received, stored in the teacher's Gmail mailbox | Web3Forms delivers to the address its access key is registered to |
| **Cloudflare Email Routing** (Cloudflare, Inc.) | When someone writes directly to info@bozkurtacademy.com | The email (sender, subject, content); forwarded to the teacher's Gmail mailbox, content not stored by Cloudflare | Cloudflare dashboard, outside the code |
| **Brevo SMTP** (Sendinblue SAS, France) | When the teacher replies from info@bozkurtacademy.com in Gmail | The reply email (recipient, subject, content) | Gmail "Send mail as" setting, outside the code |
| **Brevo transactional API** (Sendinblue SAS, France) via the Cloudflare Worker `schreiben-kontrol` (`POST /odev-bildirim`) | When the teacher gives homework with "e-posta ile bildir" checked, or notifies a change, or presses "E-posta gönder" | Recipient address (student; for under-16s also the parent if "veliyi de ekle" is on), subject (assignment title), text/HTML with title, due date and the link to `odevlerim.html`. No assignment content, notes, links or student name. The browser sends only assignment ids; the Worker reads addresses, `lang` and title from Firestore with the teacher's own ID token after checking it belongs to `TEACHER_UID`. Max 100 emails per Berlin day (`mailLimits/_global`); send times stored on the assignment (`mailNewAt`, `mailUpdateAt`); per-student opt-out `homeworkMail: false`. Opens and clicks are counted by Brevo only anonymously: every recipient is sent with `contactPixelTrackingConsent: false` (Brevo → Settings → Contacts: per-contact pixel tracking consent = Yes, track unknown consent = No), so Brevo logs open/click events with the recipient shown as "Anonymisiert" (verified live on 23 Nov 2026); they are not linked to the student or parent and not used by us. The free plan has no setting to switch tracking off completely (Enterprise only, on request; `docs/odev-eposta-kurulum.md`) | `worker/schreiben-kontrol.js`, `js/account/homework-mail.js` |
| **GoatCounter** (bozkurtacademy.goatcounter.com) | Every page change on the public pages in `index.html` (home, lessons, grammar, exercises, exam prep, about, contact). Not on login, registration or panel pages, and never on localhost | Page address (path and hash, e.g. `/almanca-gramer/a1/artikel/` or `/#exercises/A1/artikel`; exercise question numbers are dropped), referrer (first page of a visit only), page title, browser details (user agent) and screen width, country derived from the IP address. GoatCounter does not store the IP address. No cookies, no localStorage | `js/analytics.js`, `js/vendor/count.js` (served from this site, not from gc.zgo.at) |
| **Firebase Authentication** (Google Ireland Ltd. / Google LLC) | When a student registers or signs in, and on every later visit of a signed-in student | Email address, password hash; with Google sign-in (16+ only) also the Google name, email and photo URL. Not region-bound: may be processed in the USA | `js/account/firebase.js`, `login.js`, `register.js` |
| **Cloud Firestore** (Google, europe-west3 Frankfurt) | Student accounts only | Name, email, birth year, account status, exercise results (level, topic, exercise, score, time); German alphabet game progress (`users/{uid}/progress/alfabe`: right/wrong per letter, best score per mode, stars, update time; local progress from before sign-in is merged in, `js/account/alfabe-sync.js`); for under-16s also parent name and email, consent date and method | `firestore.rules`, `js/account/*.js` |
| **gstatic.com** (Google, Firebase SDK files) | Only on login/registration/panel pages, and on `index.html` and the student-gate info pages (`/almanca-alistirmalari/`, `/de/deutsch-uebungen/`, `/en/german-exercises/`) only if the browser was signed in before (`baAccount`; the account status is read to open exercises and exam sets, nothing new is stored), when a placement-test result is sent, or when the admin page `#yonetim/…` is opened | IP address and browser details of the request | `js/account/firebase.js` |
| **Firebase (Auth + Firestore), placement test** (`#seviye-testi`) | Only when a visitor presses "Sonucu gönder" after the test (consent checkbox required) | Name, email, goal, exam name/date, learning duration, note, estimated level, correct answers per block, errors per topic, wrong answers (question id + chosen option), writing text, duration, date, interface language, an anonymous Firebase user id (temporary anonymous sign-in, signed out right after sending). Kept for 6 months (`expireAt`). On the free Spark plan there is no Firestore TTL, so expired results are deleted when the teacher opens the admin page (`js/account/placement-admin.js`). Only the teacher can read it | `js/placement.js`, `js/account/placement-submit.js`, `firestore.rules`, `docs/seviye-testi.md` |
| **Google Calendar / Meet** (Google, teacher's calendar) | When the teacher schedules, moves or cancels a lesson (from `ogretmen-takvim.html`) | Event with "Almanca dersi – student name", time, note, the student's email and, for under-16s when enabled, the parent's email as attendees; Google sends the invitations and updates and creates the Meet link. Only the teacher's browser talks to the Calendar API (scope `calendar.events`) | `js/account/calendar.js`, `js/account/lessons.js` |
| **accounts.google.com** (Google Identity Services script) | Teacher pages only, to get the Calendar and Drive permissions | Request details of the teacher's browser | `js/account/calendar.js`, `js/account/drive.js` |
| **Google Drive** (teacher's Drive) | When the teacher adds a PDF to an assignment (`ogretmen-odev.html`, "PDF ekle") or a helpful resource (`ogretmen-ogrenci.html`, "PDF yükle") | The PDF file (teacher's teaching material, max 20 MB) is uploaded to the folder "Bozkurt Academy Ödevler" (resources: "Bozkurt Academy Kaynaklar" and shared as "anyone with the link can view"; its Drive link is stored in the assignment. Only the teacher's browser talks to the Drive API (scope `drive.file`: only files the site created). Files stay in Drive when an assignment is deleted. Students who open the link load a drive.google.com page | `js/account/drive.js` |
| **Gmail via Google Apps Script** (teacher's Google account) | Daily 18:00–19:00 Berlin, once the teacher has installed the script | Reminder email for the next day's lesson to each invited student and parent (date, time, duration, Meet link, lesson note). The script reads only events marked `source=bozkurtacademy` and stores a SHA-256 hash of event + time + recipient address for 14 days to avoid duplicates | `apps-script/Code.gs` |

Guests who never sign in load nothing from Google, unless they send a placement-test result (row above). Apart from that, nothing else is loaded from another host while browsing. In particular:

- **No Google Fonts.** STIX Two Text and Albert Sans are served from `fonts/` on the site itself.
- No advertising, tracking pixels, social media widgets, embedded videos or maps. The only
  statistics are GoatCounter (above): no cookies, no localStorage, no banner needed.
- No cookies are set.

## Student accounts (stage 1)

- Registration asks for name, email, password and birth year only; under-16s (current year − birth
  year ≤ 16) also give a parent's name and email and cannot use Google sign-in.
- Accounts open only after teacher approval; for under-16s also after the teacher records the parent's
  consent (date and method: signed form or email). Enforced in `firestore.rules`.
- Registration with email/password sends a Firebase verification email; the profile stores
  `emailVerified` once the student has confirmed it (shown to the teacher).
- Retention shown in `privacy.html`: 12 months after the last lesson (or approval if there was no
  lesson), unapproved registrations 30 days. Deletion is manual from the teacher panel
  ("Silinmesi gereken kayıtlar"); the Firebase Authentication account must then be deleted in the
  Firebase Console.
- Parent consent form draft: `docs/veli-onay-formu.md`.

## Lessons (stage 3)

- Lessons are stored per student (`users/{uid}/lessons`): start time, duration, note, status, the
  Google Calendar event id and the Meet link. Students can only read their own.
- For under-16s the teacher can switch off adding the parent to invitations (`inviteParent`).
- Deleting a student also deletes their Calendar events (future ones with a cancellation notice).

## Lesson notebook (Ders defteri)

- The teacher writes notes during one-to-one lessons on `ogretmen-ders.html`; they are stored per student
  (`users/{uid}/lessonNotes`): title, lesson day, optional link to a calendar lesson, content (rich text as a
  Quill Delta: bold, italic, underline, strikethrough, a fixed colour/highlight palette, headings, lists,
  tables, http/https links; no images, no embedded content), size, revision number and timestamps.
- Only the teacher writes and deletes notes (`firestore.rules`); an approved student reads only their own,
  live while the teacher writes (`ders-notlarim.html`). Content is filtered against an allow-list before it is
  shown (`js/account/note-format.js`).
- Until a change is saved on the server, a copy is kept in the teacher's own browser (localStorage
  `baDersDefteri:<uid>:<noteId>`) and removed after saving. Students' chosen text size: `baNotBoyut`.
- Deleted with the other student data (12 months after the last lesson). Mentioned in `privacy.html`
  (TR/DE/EN, section 5) and in the parent consent form.
- Editor: Quill 2 (BSD-3-Clause), served from this site (`js/vendor/quill/`); no third-party request.

## Homework and resources (stage 2)

- Homework is stored per student (`users/{uid}/assignments`): title (default: the date it was given),
  description/note, optional due date, links added by the teacher (any http/https page, e.g. Google Docs,
  YouTube, Drive), chosen site exercises or whole topics, and the student's own fields (done, done time,
  an optional Google Docs/Drive link), plus `mailNewAt`/`mailUpdateAt` when a homework email was sent. Students can change only their own fields. Links open the external
  site in a new tab; nothing is embedded. Shown on `ogretmen-odevler.html` (teacher) and `odevlerim.html` (student).
- Target exam (`users/{uid}.targetExam = { exam, level }`, e.g. goethe/b1, dtz/a2-b1): set only by the teacher on
  `ogretmen-ogrenci.html`, not shown to the student; the homework assistant uses it with the student's results,
  writings and earlier homework to suggest the next Lesen set and Schreiben task. Deleted with the profile.
- Resource library (`library/{id}`, `ogretmen-kutuphane.html`): teacher only (no student rule). Per PDF: Drive `fileId`,
  `fileName`, title, level and topic tags, size, `shared`/`sharedAt` and timestamps; no student data. PDFs are uploaded
  unshared to the Drive folder "Bozkurt Academy Kütüphane"; "anyone with the link can view" is granted only when the
  teacher adds the PDF to homework (on approval, never for a draft) or to helpful resources, and is not revoked when it
  is removed again (another student may use it). Removing a record leaves the file in Drive. Format: `js/account/library.js`.
- Homework drafts (`homeworkDrafts/{id}`, homework assistant): the same content fields plus `uids` (the students it is
  for), `source` ('form' or 'ders-defteri'), for drafts started from the lesson notebook the `noteId` of that lesson
  note (the note itself is not copied; its topics are found in the teacher's browser) and timestamps. Teacher only (no student rule); approving writes the per-student copies and deletes the
  draft in one batch, and only then is the homework email sent. Deleting a student's data removes the student from every
  draft (a draft left without students is deleted). The assistant's suggestions are computed in the teacher's browser
  from the catalog, `data/search-index.json`, the student's results and earlier homework; nothing is sent elsewhere.
- Helpful resources (`users/{uid}/resources`, "Yardımcı kaynaklar"): title, https link and short note added by the
  teacher; new records also have `kind` ('link' or 'pdf'), for PDFs the Drive `fileId` and `fileName` (folder "Bozkurt
  Academy Kaynaklar"), and a `groupId` shared by the per-student copies when one resource is given to several students.
  Old records (no `kind`) are shown as links and never rewritten. Deleting removes only that student's copy; the PDF
  stays in Drive. Format: `js/account/resources.js`.
- Links to Google Docs open Google's site in a new tab; Google only receives data if the student
  opens them. No Google Drive API is used.

## Other things a generator usually asks about

- **Local storage in the browser (not cookies, nothing is sent anywhere):**
  - `ba-theme`: light or dark theme.
  - `baLang`: chosen language (TR/DE/EN).
  - `baBestScore:<level>:<topic>:<exercise>`: best score per exercise.

  - `baAccount`: `student` or `teacher` after signing in; decides whether `index.html` loads Firebase (and whether the student gate, `js/student-gate.js`, checks the account status instead of sending the visitor to the info page)
    and what the menu link says. No personal data.
  - `baEmulator`: only on localhost during development.
  - Firebase keeps the sign-in session in the browser's IndexedDB (technically necessary for login).

  These are only read by the page on the visitor's own device.
- **Published comments:** comments are stored in Firestore (`comments`) with status `pending`. Only
  the teacher can read pending comments and approve, answer, unpublish or delete them
  (`/yonetim/yorumlar/`). Approved comments are public: the lesson page shows the commenter's name,
  the date, the comment and the teacher's reply. Email addresses are never stored in Firestore or
  published; they only arrive in the Web3Forms notification email. The form asks for consent before sending.
- **Email links:** the `mailto:` links open the visitor's own email program. Nothing is sent
  through the site.
- **Links to other websites:** some grammar lessons link to deutsch-mit-anna.de and
  grammis.ids-mannheim.de. Those sites only receive data if the visitor clicks the link.
- **Lessons themselves:** the site says lessons take place on Zoom or Google Meet. If your
  policy should also cover students you teach (not just website visitors), add those services
  and how you keep lesson-related data such as email conversations.
- **Google Search Console:** `google4cc3144aaa693325.html` only proves site ownership to Google.
  It does not collect visitor data.

## What to select in a generator (e.g. eRecht24, Datenschutz-Generator.de)

- Hosting: GitHub Pages (provider outside the EU/EEA, USA).
- Contact form: yes, sent through a third-party form service (Web3Forms), delivered by email (Gmail).
- Comment function: yes, moderated, name and email required, name and comment published with consent.
- Cookies: none. Local storage: yes, for settings only (theme, language, scores), no tracking.
- Web fonts: locally hosted (no external font service).
- Analytics: GoatCounter, cookieless, without storing IP addresses (see the table above).
- Advertising, social plugins, embedded videos/maps: none.
- External links: yes.

## To finish

1. Finish the legal check of `privacy.html` (Turkish only so far). It says signed consent forms are
   kept on paper in a locked cupboard and, when they arrive digitally, in an encrypted folder.
2. Then remove the "Bu metin hukuki olarak kontrol edilmektedir" note and the `noindex` meta tag, and
   show the "Giriş" menu link in `index.html` again (it is `hidden` for the quiet launch).

`privacy.html` is available in Turkish, German and English (one block per language, `js/privacy.js`).

If you teach from Germany as a business, also check whether you need an Impressum; the same
footer nav can hold that link. (Checked 26 October 2026: the site has no Impressum yet; waiting for the owner's details.)
