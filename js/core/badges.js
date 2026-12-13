/* Abzeichen (ADR-9) – reine Logik ohne DOM, in Node testbar.
 * IDs sind fest wie Inhalts-IDs: nie ändern, nie wiederverwenden.
 * Verliehen = p.badges[schlüssel] = Zeitstempel; wird NIE entzogen (auch wenn neue Inhalte Prozente senken).
 * scope 'course': pro Kurs (Schlüssel „<kurs>:<id>“), scope 'all': kursübergreifend (Schlüssel „<id>“). */
(function (DT) {
  'use strict';

  // title/hint: [deutsche Oberfläche, türkische Oberfläche, englische Oberfläche]
  var LIST = [
    { id: 'first-step', scope: 'course', icon: '🌱', test: function (c) { return c.answered >= 1; },
      title: ['Erster Schritt', 'İlk adım', 'First Step'], hint: ['Beantworte deine erste Aufgabe.', 'İlk alıştırmanı çöz.', 'Answer your first exercise.'] },
    { id: 'first-topic', scope: 'course', icon: '📗', test: function (c) { return c.topicsDone >= 1; },
      title: ['Erstes Thema geschafft', 'İlk konu tamam', 'First Topic Done'], hint: ['Löse alle Aufgaben eines Themas richtig.', 'Bir konunun bütün alıştırmalarını doğru çöz.', 'Solve all exercises in a topic.'] },
    { id: 'topics-5', scope: 'course', icon: '📚', test: function (c) { return c.topicsDone >= 5; },
      title: ['Fünf Themen', 'Beş konu', 'Five Topics'], hint: ['Schließe fünf Themen ab.', 'Beş konuyu bitir.', 'Complete five topics.'] },
    { id: 'fixer-10', scope: 'course', icon: '🔧', test: function (c) { return c.fixed >= 10; },
      title: ['Fehler-Profi', 'Hata avcısı', 'Mistake Fixer'], hint: ['Verbessere zehn Aufgaben, die du zuerst falsch hattest.', 'İlk seferde yanlış yaptığın on alıştırmayı düzelt.', 'Fix ten exercises you missed on the first try.'] },
    { id: 'dialog-1', scope: 'course', icon: '💬', test: function (c) { return c.dialogsDone >= 1; },
      title: ['Erstes Gespräch', 'İlk sohbet', 'First Dialog'], hint: ['Beantworte alle Fragen zu einem Dialog richtig.', 'Bir diyaloğun bütün sorularını doğru cevapla.', 'Answer all questions of a dialog correctly.'] },
    { id: 'dialogs-all', scope: 'course', icon: '🗣️', test: function (c) { return c.dialogsAll > 0 && c.dialogsDone >= c.dialogsAll; },
      title: ['Alltag gemeistert', 'Gündelik hayat cepte', 'Everyday Mastered'], hint: ['Schließe alle A1-Alltagsdialoge ab.', 'A1’in bütün günlük diyaloglarını bitir.', 'Complete all A1 everyday dialogs.'] },
    { id: 'words-50', scope: 'course', icon: '🧩', test: function (c) { return c.wordsKnown >= 50; },
      title: ['50 Wörter sicher', '50 kelime oturdu', '50 Words Mastered'], hint: ['Bringe 50 Wörter ins Fach „sicher“.', '50 kelimeyi “oturdu” kutusuna taşı.', 'Master 50 vocabulary words.'] },
    { id: 'words-150', scope: 'course', icon: '🧠', test: function (c) { return c.wordsKnown >= 150; },
      title: ['150 Wörter sicher', '150 kelime oturdu', '150 Words Mastered'], hint: ['Bringe 150 Wörter ins Fach „sicher“.', '150 kelimeyi “oturdu” kutusuna taşı.', 'Master 150 vocabulary words.'] },
    { id: 'words-a1', scope: 'course', icon: '🏅', test: function (c) { return c.wordsTotal > 0 && c.wordsKnown >= c.wordsTotal; },
      title: ['Alle A1-Wörter', 'Bütün A1 kelimeleri', 'All A1 Words'], hint: ['Alle A1-Wörter sitzen sicher.', 'A1’in bütün kelimeleri otursun.', 'Master all A1 words.'] },
    { id: 'streak-3', scope: 'all', icon: '🔥', test: function (c) { return c.streak >= 3; },
      title: ['3 Tage am Stück', '3 gün üst üste', '3-Day Streak'], hint: ['Erreiche dein Tagesziel an 3 Tagen in Folge.', 'Günlük hedefine 3 gün üst üste ulaş.', 'Reach your daily goal 3 days in a row.'] },
    { id: 'streak-7', scope: 'all', icon: '⭐', test: function (c) { return c.streak >= 7; },
      title: ['Eine ganze Woche', 'Koca bir hafta', 'Full Week'], hint: ['7 Tage in Folge – Pausentag inklusive.', '7 gün üst üste – mola günü dahil.', '7 days in a row – rest day included.'] },
    { id: 'streak-30', scope: 'all', icon: '🏆', test: function (c) { return c.streak >= 30; },
      title: ['Ein Monat dabei', 'Bir ay boyunca', '30-Day Streak'], hint: ['30 Tage in Folge.', '30 gün üst üste.', '30 days in a row.'] },
    { id: 'goal-10', scope: 'all', icon: '🎯', test: function (c) { return c.goalDays >= 10; },
      title: ['Zehn Zieltage', 'On hedef günü', 'Ten Goal Days'], hint: ['Erreiche an 10 Tagen dein Tagesziel (egal wann).', '10 gün günlük hedefine ulaş (ne zaman olursa).', 'Reach your daily goal on 10 days.'] },
    { id: 'cert-A1', scope: 'course', icon: '🎓', test: function (c) { return !!(c.cert && c.cert.A1); },
      title: ['A1 abgeschlossen', 'A1 tamamlandı', 'A1 Completed'], hint: ['Erfülle die Bedingungen für das A1-Zertifikat.', 'A1 sertifikasının koşullarını yerine getir.', 'Meet the requirements for the A1 certificate.'] },
    // A2 (Phase 5, A2-Konzept §9): sanft, nur aus dem eigenen Fortschritt abgeleitet; c.a2 liefert badgeCtx() in app.js
    { id: 'a2-topic-1', scope: 'course', icon: '🌿', test: function (c) { return !!c.a2 && c.a2.topicsDone >= 1; },
      title: ['Erstes A2-Thema', 'İlk A2 konusu', 'First A2 Topic'], hint: ['Löse alle Aufgaben eines A2-Themas richtig.', 'Bir A2 konusunun bütün alıştırmalarını doğru çöz.', 'Solve all exercises in an A2 topic.'] },
    { id: 'a2-write-1', scope: 'course', icon: '✉️', test: function (c) { return !!c.a2 && c.a2.writesDone >= 1; },
      title: ['Erste Nachricht geschrieben', 'İlk mesajını yazdın', 'First Message Written'], hint: ['Schreib deine erste A2-Nachricht und geh die Checkliste durch.', 'İlk A2 mesajını yaz ve kontrol listesini tamamla.', 'Write your first A2 message and complete the checklist.'] },
    { id: 'a2-listen-10', scope: 'course', icon: '👂', test: function (c) { return !!c.a2 && c.a2.listenOk >= 10; },
      title: ['Gut zugehört', 'Kulağın alıştı', 'Good Listener'], hint: ['Beantworte 10 A2-Höraufgaben richtig.', '10 A2 dinleme sorusunu doğru cevapla.', 'Answer 10 A2 listening exercises correctly.'] },
    { id: 'a2-speak-5', scope: 'course', icon: '🎙️', test: function (c) { return !!c.a2 && c.a2.speakDone >= 5; },
      title: ['Mutig gesprochen', 'Cesurca konuştun', 'Spoken Out Loud'], hint: ['Mach 5 A2-Sprechübungen – laut, in deinem Tempo.', '5 A2 konuşma alıştırması yap – sesli ve kendi hızında.', 'Complete 5 A2 speaking exercises at your own pace.'] },
    { id: 'words-a2', scope: 'course', icon: '🎖️', test: function (c) { return !!c.a2 && c.a2.complete && c.a2.wordsTotal > 0 && c.a2.wordsKnown >= c.a2.wordsTotal; },
      title: ['Alle A2-Wörter', 'Bütün A2 kelimeleri', 'All A2 Words'], hint: ['Alle A2-Wörter sitzen sicher.', 'A2’nin bütün kelimeleri otursun.', 'Master all A2 words.'] },
    { id: 'cert-A2', scope: 'course', icon: '🎓', test: function (c) { return !!(c.cert && c.cert.A2); },
      title: ['A2 abgeschlossen', 'A2 tamamlandı', 'A2 Completed'], hint: ['Erfülle die Bedingungen für das A2-Zertifikat.', 'A2 sertifikasının koşullarını yerine getir.', 'Meet the requirements for the A2 certificate.'] },
    // B1 (Paket B1-Technik): wie A2 nur aus dem eigenen Fortschritt abgeleitet; c.b1 liefert badgeCtx() in app.js
    { id: 'b1-topics-5', scope: 'course', icon: '🪴', test: function (c) { return !!c.b1 && c.b1.topicsDone >= 5; },
      title: ['Fünf B1-Themen', 'Beş B1 konusu', 'Five B1 Topics'], hint: ['Löse alle Aufgaben von fünf B1-Themen richtig.', 'Beş B1 konusunun bütün alıştırmalarını doğru çöz.', 'Solve all exercises in five B1 topics.'] },
    { id: 'b1-write-3', scope: 'course', icon: '📝', test: function (c) { return !!c.b1 && c.b1.writesDone >= 3; },
      title: ['Meinung auf Papier', 'Düşünceni yazıya döktün', 'Opinion on Paper'], hint: ['Schreib drei B1-Texte und geh jeweils die Checkliste durch.', 'Üç B1 metni yaz ve her birinde kontrol listesini gez.', 'Write three B1 texts and complete each checklist.'] },
    { id: 'words-b1', scope: 'course', icon: '🎖️', test: function (c) { return !!c.b1 && c.b1.complete && c.b1.wordsTotal > 0 && c.b1.wordsKnown >= c.b1.wordsTotal; },
      title: ['Alle B1-Wörter', 'Bütün B1 kelimeleri', 'All B1 Words'], hint: ['Alle B1-Wörter sitzen sicher.', 'B1’in bütün kelimeleri otursun.', 'Master all B1 words.'] },
    { id: 'cert-B1', scope: 'course', icon: '🎓', test: function (c) { return !!(c.cert && c.cert.B1); },
      title: ['B1 abgeschlossen', 'B1 tamamlandı', 'B1 Completed'], hint: ['Erfülle die Bedingungen für das B1-Zertifikat.', 'B1 sertifikasının koşullarını yerine getir.', 'Meet the requirements for the B1 certificate.'] }
  ];

  function key(b, cid) { return b.scope === 'course' ? cid + ':' + b.id : b.id; }

  /** Neue Abzeichen vergeben. Gibt die Liste der neu verliehenen Abzeichen-Definitionen zurück. */
  function award(p, cid, ctx, now) {
    p.badges = p.badges || {};
    var fresh = [];
    LIST.forEach(function (b) {
      var k = key(b, cid);
      if (p.badges[k]) return;
      var ok = false;
      try { ok = !!b.test(ctx || {}); } catch (e) { ok = false; }
      if (ok) { p.badges[k] = now || Date.now(); fresh.push(b); }
    });
    return fresh;
  }

  /** Alle Abzeichen mit Status für die Anzeige. */
  function list(p, cid) {
    var have = (p && p.badges) || {};
    return LIST.map(function (b) { return { def: b, at: have[key(b, cid)] || 0 }; });
  }

  /** Zeitstempel des Zertifikats-Abzeichens „<kurs>:cert-<Niveau>“ (0 = nicht erworben).
   *  Einmal erworben = bleibt: Zertifikat bleibt gültig und herunterladbar, auch wenn erweiterte Inhalte die
   *  Live-Rechnung (CERT_RULES) später unter die Grenze drücken (A1-Aufrüstung Paket 0). Datum = dieser Zeitstempel. */
  function certAt(p, cid, lv) {
    var v = p && p.badges && p.badges[cid + ':cert-' + lv];
    return typeof v === 'number' && v > 0 ? v : (v ? 1 : 0);
  }

  DT.badges = { LIST: LIST, key: key, award: award, list: list, certAt: certAt };
})(window.DT = window.DT || {});
