/* ClearLang – App-Logik (Vanilla JS, keine Abhängigkeiten).
 * Fortschritt wird pro Profil im localStorage gespeichert (Schlüssel „dt-data“, Format & Migration: js/core/storage.js).
 */
(function () {
  'use strict';
  var K = window.KOPRU;
  var STORE = 'dt-data';            // Hauptspeicher (eigener Präfix „dt-“, gleiche Domain wie andere GitHub-Pages-Seiten)
  var BACKUP = 'dt-backup';          // Kopie vor jedem App-Update / jeder Migration
  var LEGACY_KEYS = ['kopru.v1'];    // frühere Schlüssel, werden einmalig übernommen
  var DT = window.DT;
  var SCHEMA = DT.storage.SCHEMA;    // Version des Speicherformats (Migrationen nur in js/core/storage.js)
  var APP_VERSION = '2026-12-13.3';  // bei jedem Release erhöhen (auch in index.html ?v=…)
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var app = document.getElementById('app');

  /* ================= Texte der Oberfläche (de = deutsche UI, tr = türkische UI) ================= */
  var T = {
    dashboard: ['Dashboard', 'Ana sayfa'],
    lessons: ['Lektionen', 'Dersler'],
    gaps: ['Meine Lücken', 'Eksiklerim'],
    overview: ['Gesamtüberblick', 'Genel bakış'],
    settings: ['Einstellungen', 'Ayarlar'],
    hello: ['Hallo', 'Merhaba'],
    bannerRestored: ['Dein Speicherstand war beschädigt – wir haben deine letzte Sicherung geladen. Die beschädigte Kopie bleibt aufbewahrt.', 'Kayıtlı verin bozulmuştu – son yedeğini yükledik. Bozuk kopya saklanmaya devam ediyor.'],
    bannerCorrupt: ['Dein Speicherstand war beschädigt und es gab keine Sicherung. Eine Kopie bleibt aufbewahrt (dt-corrupt) – bitte melde dich über „Rechtliches“, dann helfen wir.', 'Kayıtlı verin bozulmuştu ve yedek yoktu. Bir kopyası saklanıyor (dt-corrupt) – lütfen “Yasal bilgiler” sayfasındaki bağlantıdan bize yaz, yardımcı olalım.'],
    micNoLang: ['Dein Browser erkennt diese Sprache leider nicht – sag den Satz einfach laut.', 'Tarayıcın bu dili maalesef tanımıyor – cümleyi sadece sesli söyle.'],
    back: ['Zurück', 'Geri'],
    certBuilding: ['{lv} ist noch im Aufbau – das Zertifikat gibt es, sobald alle Themen da sind. Dein Fortschritt zählt schon jetzt mit.', '{lv} henüz hazırlanıyor – tüm konular tamamlanınca sertifikayı alabilirsin. İlerlemen şimdiden sayılıyor.'],
    building: ['im Aufbau · {a}/{n} Themen', 'hazırlanıyor · {a}/{n} konu'],
    buildingHint: ['Neue Themen kommen nach und nach dazu. Dein Fortschritt bleibt erhalten; die Prozente beziehen sich auf die Themen, die es schon gibt.', 'Yeni konular adım adım ekleniyor. İlerlemen korunur; yüzdeler şu an mevcut olan konulara göre hesaplanır.'],
    charsLabel: ['Fehlt auf deiner Tastatur?', 'Klavyende yok mu?'],
    charInsert: ['„{c}“ einfügen', '“{c}” ekle'],
    tabHome: ['Start', 'Ana sayfa'],
    tabWords: ['Wörter', 'Kelimeler'],
    tabGaps: ['Lücken', 'Eksikler'],
    tabOverview: ['Überblick', 'Genel bakış'],
    navLabel: ['Hauptnavigation', 'Ana menü'],
    skipToContent: ['Zum Inhalt springen', 'İçeriğe geç'],
    srRight: ['richtige Lösung', 'doğru cevap'],
    srYours: ['deine Antwort', 'senin cevabın'],
    srDone: ['richtig gelöst', 'doğru çözüldü'],
    srNotYet: ['noch nicht richtig', 'henüz doğru değil'],
    speakOptional: ['Sprechübung (freiwillig)', 'Konuşma alıştırması (isteğe bağlı)'],
    exercisesShort: ['Üben', 'Alıştırma'],
    reviewShort: ['Wiederholen', 'Tekrar'],
    stillOpenTitle: ['Noch {n} Aufgaben offen', '{n} alıştırma seni bekliyor'],
    skippedSome: ['Du hast {n} übersprungen – kein Problem, sie warten auf dich.', '{n} tanesini atladın – sorun değil, seni bekliyorlar.'],
    solveOpen: ['Offene Aufgaben lösen', 'Kalanları çöz'],
    gapsEmptyNew: ['Hier sammeln wir Aufgaben, die dir noch schwerfallen – im Moment ist nichts offen.', 'Zorlandığın alıştırmalar burada toplanır – şu an açık bir şey yok.'],
    plannedLevels: ['in Vorbereitung', 'hazırlanıyor'],
    levelTabsLabel: ['Niveau wählen', 'Seviye seç'],
    levelTabDone: ['alles gelöst', 'hepsi çözüldü'],
    levelTabSoon: ['in Vorbereitung', 'hazırlanıyor'],
    placeOfferLink: ['Schon Vorkenntnisse? Einstufungstest', 'Biraz biliyor musun? Seviye testi'],
    voiceShort: ['Fast alles hörst du mit den Aufnahmen der Seite. Für einzelne Texte ohne Aufnahme bleibt es still.', 'Neredeyse her şeyi sitenin kayıtlarıyla dinlersin. Kaydı olmayan birkaç metin sessiz kalır.'],
    courseSwitched: ['Kurs gewechselt: {c}', 'Kurs değişti: {c}'],
    dashIntro: ['Hier siehst du, wie weit du auf jedem Niveau bist.', 'Her seviyede ne kadar ilerlediğini burada görürsün.'],
    levelProgress: ['Fortschritt nach Niveau', 'Seviyelere göre ilerleme'],
    continueLearning: ['Weiterlernen', 'Devam et'],
    startHere: ['Hier geht es los', 'Buradan başla'],
    start: ['Starten', 'Başla'],
    allDone: ['Alle verfügbaren Themen sind erledigt – stark! Neue Inhalte folgen.', 'Mevcut tüm konular tamam – harika! Yeni içerikler geliyor.'],
    tasks: ['Aufgaben', 'alıştırma'],
    solved: ['richtig gelöst', 'doğru çözüldü'],
    accuracy: ['Trefferquote 1. Versuch', 'İlk denemede başarı'],
    openMistakes: ['Zum Wiederholen', 'Tekrar edilecekler'],
    correct: ['richtig', 'doğru'],
    wrong: ['falsch', 'yanlış'],
    open: ['offen', 'açık'],
    comingSoon: ['Inhalte folgen', 'İçerik yakında'],
    planned: ['in Vorbereitung', 'hazırlanıyor'],
    explanation: ['Erklärung', 'Konu anlatımı'],
    exercises: ['Übungen', 'Alıştırmalar'],
    review: ['Fehler wiederholen', 'Hataları tekrarla'],
    vocab: ['Wortschatz', 'Kelimeler'],
    examples: ['Beispiele', 'Örnekler'],
    toExercises: ['Zu den Übungen →', 'Alıştırmalara geç →'],
    check: ['Lösung prüfen', 'Cevabı kontrol et'],
    next: ['Weiter →', 'Devam →'],
    finish: ['Abschließen', 'Bitir'],
    skip: ['Überspringen', 'Atla'],
    yourAnswer: ['Deine Antwort', 'Senin cevabın'],
    rightAnswer: ['Richtige Lösung', 'Doğru cevap'],
    whyWrong: ['Warum ist deine Antwort falsch?', 'Cevabın neden yanlış?'],
    whyRight: ['Warum ist das die richtige Lösung?', 'Doğru cevap neden bu?'],
    great: ['Richtig! 🎉', 'Doğru! 🎉'],
    notQuite: ['Noch nicht ganz', 'Tam olmadı'],
    specialChars: ['Fast! Achte auf die türkischen Sonderzeichen (ı, ş, ç, ğ, ö, ü) und den Apostroph.', 'Neredeyse! Almancadaki özel harflere dikkat et (ä, ö, ü, ß).'],
    caseHint: ['Fast! Achte auf Groß- und Kleinschreibung – z. B. Satzanfang, Eigennamen und den Unterschied zwischen İ/i und I/ı.', 'Neredeyse! Büyük-küçük harfe dikkat et – Almancada isimler ve cümle başı büyük harfle yazılır.'],
    punctHint: ['Fast! Achte auf die Satzzeichen (Komma, Punkt, Fragezeichen, Apostroph).', 'Neredeyse! Noktalama işaretlerine dikkat et (virgül, nokta, soru işareti, kesme işareti).'],
    casePunctHint: ['Fast! Achte auf Groß- und Kleinschreibung und auf die Satzzeichen (Komma, Punkt, Fragezeichen, Apostroph).', 'Neredeyse! Hem büyük-küçük harfe hem de noktalama işaretlerine dikkat et (virgül, nokta, soru işareti).'],
    strictNote: ['Groß- und Kleinschreibung sowie Satzzeichen zählen.', 'Büyük-küçük harf ve noktalama işaretleri de önemli.'],
    genericWrong: ['Deine Antwort passt nicht zur Regel – lies die Erklärung darunter genau.', 'Cevabın kurala uymuyor – aşağıdaki açıklamayı dikkatlice oku.'],
    typeHere: ['Antwort …', 'Cevap …'],
    orderHint: ['Tippe die Wörter in der richtigen Reihenfolge an. Antippen im Feld entfernt ein Wort wieder.', 'Kelimelere doğru sırayla dokun. Kutudaki kelimeye dokunursan geri alınır.'],
    orderEmpty: ['Hier entsteht dein Satz …', 'Cümlen burada oluşacak …'],
    matchHint: ['Wähle zu jedem Begriff die passende Übersetzung.', 'Her kelime için doğru karşılığı seç.'],
    clozeHint: ['Fülle jede Lücke aus. Mit Enter springst du zur nächsten Lücke.', 'Her boşluğu doldur. Enter tuşuyla bir sonraki boşluğa geçersin.'],
    clozeGapLabel: ['Lücke {n} von {m}', '{n}. boşluk ({m} boşluktan)'],
    clozeResult: ['Lücke {n}', '{n}. boşluk'],
    sortHint: ['Ordne jedes Wort einer Gruppe zu. Tippe dazu auf die passende Gruppe.', 'Her kelimeyi bir gruba yerleştir. Doğru gruba dokunman yeterli.'],
    sortNot: ['nicht {c}', '{c} değil'],
    choose: ['– wählen –', '– seç –'],
    question: ['Aufgabe', 'Alıştırma'],
    of: ['von', '/'],
    summaryTitle: ['Kapitel abgeschlossen', 'Bölüm tamamlandı'],
    reviewDoneTitle: ['Wiederholung beendet', 'Tekrar tamamlandı'],
    summaryText: ['{c} von {n} Aufgaben sind richtig.', '{n} alıştırmadan {c} tanesi doğru.'],
    stillOpen: ['{n} Aufgaben möchten noch einmal geübt werden.', '{n} alıştırma bir kez daha çalışılmak istiyor.'],
    reviewNow: ['Fehler jetzt wiederholen', 'Hataları şimdi tekrarla'],
    redoAll: ['Alle Aufgaben nochmal', 'Hepsini tekrar çöz'],
    backToLessons: ['Zur Lektionsübersicht', 'Ders listesine dön'],
    nextTopic: ['Nächstes Thema →', 'Sonraki konu →'],
    noMistakes: ['Keine offenen Fehler – super! 💪', 'Açık hata yok – harika! 💪'],
    noMistakesTopic: ['In diesem Kapitel gibt es keine offenen Fehler.', 'Bu bölümde açık hata yok.'],
    gapsIntro: ['Hier landet jede Aufgabe, die du falsch beantwortet hast – mit deiner Antwort und der richtigen Lösung. Sobald du sie richtig löst, verschwindet sie.', 'Yanlış cevapladığın her alıştırma burada toplanır – senin cevabın ve doğru cevapla birlikte. Doğru çözdüğünde listeden kalkar.'],
    practiceAll: ['Alle Fehler üben', 'Tüm hataları çalış'],
    practiceTopic: ['Üben', 'Çalış'],
    problemAreas: ['Hier lohnt sich Wiederholen', 'Tekrar etmeye değer konular'],
    problemIntro: ['Themen, bei denen du beim ersten Versuch am häufigsten falsch lagst.', 'İlk denemede en çok hata yaptığın konular.'],
    errorRate: ['Fehlerquote', 'Hata oranı'],
    lastWrong: ['Zuletzt', 'Son cevabın'],
    solution: ['Lösung', 'Doğrusu'],
    times: ['× falsch', '× yanlış'],
    overviewIntro: ['Alle Themen auf einen Blick: wie viel davon ist richtig, falsch oder noch offen.', 'Tüm konular bir bakışta: ne kadarı doğru, yanlış ya da açık.'],
    topic: ['Thema', 'Konu'],
    total: ['Gesamt', 'Toplam'],
    totalProgress: ['Fortschritt {lv}', '{lv} ilerlemesi'],
    theme: ['Darstellung', 'Görünüm'],
    light: ['☀️ Hell', '☀️ Açık'],
    dark: ['🌙 Dunkel', '🌙 Koyu'],
    system: ['🖥️ System', '🖥️ Sistem'],
    uiLangTitle: ['App-Sprache', 'Uygulama dili'],
    uiLangAuto: ['Automatisch (Kurs)', 'Otomatik (Kurs)'],
    uiLangHint: ['Wähle die Sprache für Menüs, Fragen und Erklärungen unabhängig von der Lernsprache.', 'Menü, soru ve açıklamaların dilini öğrendiğin dilden bağımsız seç.'],
    uiLangCourseNote: ['Hinweis: Die Lektionserklärungen in diesem Kurs sind aktuell auf {l}. Weitere Sprachpakete sind in Vorbereitung.', 'Not: Bu kurstaki ders açıklamaları şu an {l} dilindedir. Yeni dil paketleri hazırlanıyor.'],
    uiLangPackActive: ['✓ Erklärungen & Fragen in deiner Sprache aktiv für: {lv} (weitere Niveaus in Vorbereitung).', '✓ Seçtiğin dildeki açıklamalar ve sorular aktif: {lv} (diğer seviyeler hazırlanıyor).'],
    course: ['Kurs', 'Kurs'],
    profiles: ['Profile auf diesem Gerät', 'Bu cihazdaki profiller'],
    profilesIntro: ['Jedes Profil hat seinen eigenen Fortschritt – praktisch, wenn mehrere Personen dasselbe Gerät nutzen.', 'Her profilin kendi ilerlemesi vardır – aynı cihazı birden fazla kişi kullanıyorsa pratik.'],
    newProfile: ['Neues Profil', 'Yeni profil'],
    namePh: ['Name', 'İsim'],
    create: ['Anlegen', 'Oluştur'],
    switchTo: ['Wechseln', 'Geç'],
    del: ['Löschen', 'Sil'],
    active: ['aktiv', 'aktif'],
    data: ['Daten & Sicherung', 'Veriler ve yedek'],
    storageNote: ['Dein Fortschritt wird nur lokal in diesem Browser gespeichert. Export/Import ist eine Sicherung als Datei. Aufs Handy oder den PC bringst du ihn am einfachsten ganz oben (Link oder QR-Code).', 'İlerlemen sadece bu tarayıcıda saklanır. Dışa/içe aktarma, dosya olarak yedeklemedir. Telefona ya da bilgisayara taşımanın en kolay yolu en üstte (bağlantı ya da QR kod).'],
    gotoTransfer: ['📱⇄💻 Zum Übertragen (Link / QR-Code)', '📱⇄💻 Aktarmaya git (bağlantı / QR kod)'],
    exportBtn: ['⬇️ Exportieren', '⬇️ Dışa aktar'],
    importBtn: ['⬆️ Importieren', '⬆️ İçe aktar'],
    resetCourse: ['Fortschritt dieses Kurses löschen', 'Bu kursun ilerlemesini sil'],
    confirmReset: ['Wirklich den gesamten Fortschritt dieses Kurses löschen?', 'Bu kurstaki tüm ilerleme silinsin mi?'],
    confirmDelete: ['Profil „{n}“ wirklich löschen?', '“{n}” profili silinsin mi?'],
    clickAgain: ['→ zum Bestätigen nochmal klicken', '→ onaylamak için tekrar tıkla'],
    imported: ['Fortschritt importiert ✔', 'İlerleme içe aktarıldı ✔'],
    transferTitle: ['Fortschritt aufs andere Gerät', 'İlerlemeyi diğer cihaza taşı'],
    transferIntro: ['Dein Fortschritt liegt nur in diesem Browser. Mit einem Übertragungslink holst du ihn auf dein anderes Gerät – ohne Konto und ohne Server. Beim Einlesen wird zusammengeführt: pro Aufgabe gilt der neuere Stand, nichts wird gelöscht.', 'İlerlemen yalnızca bu tarayıcıda kayıtlıdır. Aktarım bağlantısıyla onu hesap ve sunucu olmadan diğer cihazına taşıyabilirsin. İçe aktarırken veriler birleştirilir: her görev için daha yeni olan durum geçerli olur, hiçbir şey silinmez.'],
    guideToPc: ['📱 → 💻 Vom Handy auf PC / Laptop', '📱 → 💻 Telefondan bilgisayara'],
    guideToPhone: ['💻 → 📱 Vom PC / Laptop auf Handy', '💻 → 📱 Bilgisayardan telefona'],
    guidePc1: ['Am Handy: Tippe unten auf „📤 Fortschritt aufs andere Gerät schicken“.', 'Telefonda: Aşağıdaki “📤 İlerlemeyi diğer cihaza gönder” düğmesine dokun.'],
    guidePc2: ['Wähle im Teilen-Fenster einen Weg und schicke den Link an dich selbst – zum Beispiel per WhatsApp (Chat mit „Du“), Telegram („Gespeicherte Nachrichten“) oder E-Mail an dich.', 'Paylaşma penceresinde bir yol seç ve bağlantıyı kendine gönder – örneğin WhatsApp (“Siz” sohbeti), Telegram (“Kayıtlı Mesajlar”) ya da kendi e-posta adresine.'],
    guidePc3: ['Am PC / Laptop: Öffne dieselbe Nachricht (WhatsApp Web, Telegram Web oder dein E-Mail-Postfach im Browser) und klicke auf den Link.', 'Bilgisayarda: Aynı mesajı aç (WhatsApp Web, Telegram Web ya da tarayıcıdaki e-posta kutun) ve bağlantıya tıkla.'],
    guidePc4: ['Die Seite öffnet sich und übernimmt den Stand automatisch – fertig. Mit „📤 Zurückschicken“ geht dein PC-Stand aufs Handy.', 'Sayfa açılır ve durumu kendiliğinden alır – bu kadar. “📤 Geri gönder” ile bilgisayardaki durum telefona gider.'],
    guideLap1: ['Am PC / Laptop: Klicke unten auf „📤 Fortschritt aufs andere Gerät schicken“ – der Link wird kopiert.', 'Bilgisayarda: Aşağıdaki “📤 İlerlemeyi diğer cihaza gönder” düğmesine tıkla – bağlantı kopyalanır.'],
    guideLap2: ['Füge den Link in einen Chat mit dir selbst ein (WhatsApp Web: Chat mit „Du“, Telegram: „Gespeicherte Nachrichten“).', 'Bağlantıyı kendinle olan bir sohbete yapıştır (WhatsApp Web’de “Siz” sohbeti, Telegram’da “Kayıtlı Mesajlar”).'],
    guideLap3: ['Am Handy: Öffne die Nachricht und tippe auf den Link.', 'Telefonda: Mesajı aç ve bağlantıya dokun.'],
    guideLap4: ['Der Stand wird automatisch übernommen – fertig.', 'Durum kendiliğinden alınır – bu kadar.'],
    guideNote: ['Wichtig: Der Fortschritt gehört zum Browser. Öffnet sich der Link in einem anderen Browser als sonst (z. B. Samsung Internet statt Chrome), landet der Stand dort. Kopiere den Link dann und füge ihn in deinem gewohnten Browser bei „Link oder Code einfügen“ ein.', 'Önemli: İlerleme tarayıcıya bağlıdır. Bağlantı her zaman kullandığından farklı bir tarayıcıda açılırsa (örneğin Chrome yerine Samsung Internet), durum orada kaydedilir. O zaman bağlantıyı kopyala ve alışık olduğun tarayıcıda “Bağlantıyı ya da kodu yapıştır” alanına yapıştır.'],
    guideFile: ['Alternative ohne Link: „⬇️ Exportieren“ → Datei per LocalSend, AirDrop, Quick Share, Kabel oder E-Mail aufs andere Gerät → dort „⬆️ Importieren“.', 'Bağlantı olmadan: “⬇️ Dışa aktar” → dosyayı LocalSend, AirDrop, Quick Share, kablo ya da e-postayla diğer cihaza gönder → orada “⬆️ İçe aktar”.'],
    transferMake: ['📤 Fortschritt aufs andere Gerät schicken', '📤 İlerlemeyi diğer cihaza gönder'],
    transferSteps1: ['Auf den Knopf tippen und den Link an dich selbst schicken – zum Beispiel per WhatsApp.', 'Düğmeye dokun ve bağlantıyı kendine gönder – örneğin WhatsApp ile.'],
    transferSteps2: ['Auf dem anderen Gerät den Link antippen – fertig.', 'Diğer cihazda bağlantıya dokun – bu kadar.'],
    transferEasy: ['Ganz einfach und ohne Anmeldung:', 'Çok kolay, üyelik gerekmez:'],
    transferNextPc: ['✔ Der Link ist kopiert. Füge ihn jetzt in WhatsApp oder in eine E-Mail an dich selbst ein (Strg + V) und schicke ihn ab. Dann auf dem Handy antippen – fertig.', '✔ Bağlantı kopyalandı. Şimdi WhatsApp’ta ya da kendine yazdığın bir e-postada yapıştır (Ctrl + V) ve gönder. Sonra telefonda dokun – bu kadar.'],
    transferNextPhone: ['Schicke den Link an dich selbst (z. B. WhatsApp-Chat mit dir) und tippe ihn auf dem anderen Gerät an – fertig.', 'Bağlantıyı kendine gönder (örneğin WhatsApp’ta kendinle olan sohbet) ve diğer cihazda ona dokun – bu kadar.'],
    qrOrTitle: ['Oder per QR-Code – ganz ohne Internet', 'Ya da QR kodla – internet olmadan'],
    qrOrText: ['Ein Gerät zeigt den Code, das andere scannt ihn mit der Kamera auf dieser Seite. Zum PC geht das nur, wenn er eine Kamera hat.', 'Bir cihaz kodu gösterir, diğeri bu sayfada kamerayla okur. Bilgisayara aktarmak için bilgisayarda kamera olmalı.'],
    qrShowBtn: ['QR-Code zeigen', 'QR kodu göster'],
    qrScanBtn: ['QR-Code scannen', 'QR kodu tara'],
    qrBackBtn: ['Per QR-Code zurückschicken', 'QR kodla geri gönder'],
    qrSendTitle: ['QR-Code für dein anderes Gerät', 'Diğer cihazın için QR kod'],
    qrSend1: ['Halte die Handy-Kamera auf den Code und tippe auf den Link, der erscheint.', 'Telefonun kamerasını koda tut ve çıkan bağlantıya dokun.'],
    qrSend2: ['Oder öffne diese Seite auf dem Handy und tippe auf „📷 QR-Code scannen“.', 'Ya da telefonda bu siteyi aç ve “📷 QR kodu tara”ya dokun.'],
    qrNext: ['Nächster Code ▶', 'Sonraki kod ▶'],
    qrPartCount: ['Code {i} von {n}', 'Kod {i} / {n}'],
    qrPart: ['Es sind viele Daten – sie passen nicht in einen einzigen Code. Bitte nacheinander scannen: Code scannen, Link öffnen und warten, bis „angekommen“ erscheint. Dann hier auf „Nächster Code“ tippen.', 'Veri çok olduğu için tek bir koda sığmıyor. Lütfen sırayla tara: Kodu tara, bağlantıyı aç ve “geldi” yazısını bekle. Sonra burada “Sonraki kod”a dokun.'],
    qrPartSaved: ['Code {i} von {n} ist angekommen', '{n} koddan {i}. kod geldi'],
    qrPartNext: ['Schon {h} von {n} da. Tippe am anderen Gerät auf „Nächster Code ▶“ und scanne ihn genauso – nach dem letzten Code wird alles automatisch übernommen.', '{n} kodun {h} tanesi geldi. Diğer cihazda “Sonraki kod ▶”a dokun ve onu da aynı şekilde tara – son koddan sonra her şey kendiliğinden alınır.'],
    qrDone: ['Fertig – wurde gelesen', 'Tamam – okundu'],
    qrDeltaNote: ['Es werden nur die Änderungen seit der letzten QR-Übertragung ({d}) gesendet – darum ist der Code klein. Neues Gerät?', 'Sadece son QR aktarımından ({d}) bu yana olan değişiklikler gönderilir – bu yüzden kod küçük. Yeni bir cihaz mı?'],
    qrSendAll: ['Dann alles senden', 'O zaman hepsini gönder'],
    qrScanTitle: ['QR-Code scannen', 'QR kodu tara'],
    qrScanHow: ['Tippe auf dem anderen Gerät auf „🔳 QR-Code zeigen“ und halte diese Kamera darauf.', 'Diğer cihazda “🔳 QR kodu göster”e dokun ve bu kamerayı ona tut.'],
    qrScanWait: ['Suche QR-Code … Erlaube den Kamerazugriff, falls gefragt.', 'QR kod aranıyor … Sorulursa kamera iznini ver.'],
    qrScanGot: ['✔ Code {i} von {n} gelesen ({h} von {n} da). Tippe am anderen Gerät auf „Nächster Code“.', '✔ {n} koddan {i}. kod okundu ({h}/{n}). Diğer cihazda “Sonraki kod”a dokun.'],
    qrScanDone: ['✔ Alles gelesen!', '✔ Hepsi okundu!'],
    qrNoCamera: ['Die Kamera lässt sich hier nicht öffnen. Erlaube den Kamerazugriff in den Browser-Einstellungen oder nutze den Link.', 'Kamera burada açılamıyor. Tarayıcı ayarlarında kamera iznini ver ya da bağlantıyı kullan.'],
    transferHelp: ['Hilfe und weitere Wege', 'Yardım ve başka yollar'],
    dashTransfer: ['Am Handy und am PC lernen? Nimm deinen Fortschritt mit.', 'Hem telefonda hem bilgisayarda mı öğreniyorsun? İlerlemeni yanında götür.'],
    transferDoneTitle: ['✔ Fertig! Dein Fortschritt vom anderen Gerät ist jetzt auch hier.', '✔ Tamam! Diğer cihazdaki ilerlemen artık burada da var.'],
    transferDoneNew: ['{c} Einträge waren neu oder aktueller.', '{c} kayıt yeni ya da daha güncel.'],
    transferDoneSame: ['Hier war schon alles auf dem neuesten Stand.', 'Burada her şey zaten güncel.'],
    transferSendBack: ['Soll das andere Gerät auch deinen Stand von hier bekommen? Dann tippe auf „Zurückschicken“ und öffne den Link dort.', 'Diğer cihaz da buradaki durumunu alsın mı? O zaman “Geri gönder”e dokun ve bağlantıyı orada aç.'],
    transferBackBtn: ['📤 Zurückschicken', '📤 Geri gönder'],
    transferShare: ['📤 Teilen', '📤 Paylaş'],
    transferCopy: ['📋 Link kopieren', '📋 Bağlantıyı kopyala'],
    transferMail: ['✉️ Per E-Mail an mich', '✉️ Kendime e-postayla gönder'],
    transferCopied: ['Link kopiert ✔', 'Bağlantı kopyalandı ✔'],
    transferMailLong: ['Der Link ist für eine E-Mail-Vorschau zu lang – nutze „Teilen“ oder „Link kopieren“.', 'Bağlantı e-posta için fazla uzun – “Paylaş” ya da “Bağlantıyı kopyala”yı kullan.'],
    transferMailSubject: ['Mein Lernstand – ClearLang', 'İlerlemem – ClearLang'],
    transferMailBody: ['Link zum Übertragen meines Lernstands (nur für mich):', 'İlerlememi aktarmak için bağlantı (sadece benim için):'],
    transferPrivacy: ['Der Link enthält deinen Lernstand, aber keinen Namen. Er steht hinter dem „#“ und wird deshalb nie an diese Seite oder an GitHub gesendet. Nur dein Chat- bzw. E-Mail-Dienst sieht ihn beim Verschicken. Schicke ihn nur dir selbst – wer ihn hat, kann deinen Lernstand sehen.', 'Bağlantı öğrenme durumunu içerir, ama adını içermez. “#” işaretinden sonra gelir, bu yüzden bu siteye ya da GitHub’a hiç gönderilmez. Sadece kullandığın sohbet ya da e-posta hizmeti, göndermen sırasında onu görür. Yalnızca kendine gönder – bağlantıya sahip olan herkes öğrenme durumunu görebilir.'],
    transferPaste: ['Link oder Code einfügen', 'Bağlantıyı ya da kodu yapıştır'],
    transferPastePh: ['Hier den Link oder Code einfügen …', 'Bağlantıyı ya da kodu buraya yapıştır …'],
    transferCheck: ['Prüfen', 'Kontrol et'],
    transferFound: ['Fortschritt von einem anderen Gerät gefunden: {n} Einträge, davon {c} neu oder aktueller als hier (Stand {d}).', 'Başka bir cihazdan ilerleme bulundu: {n} kayıt, bunların {c} tanesi burada yok ya da buradakinden daha yeni ({d} tarihli).'],
    transferOther: ['Außerdem werden Serie, Abzeichen oder Einstufung abgeglichen.', 'Ayrıca seri, rozetler ya da seviye tespiti de eşitlenir.'],
    transferNothing: ['Dein Stand hier ist bereits gleich oder neuer – es würde nichts geändert.', 'Buradaki durumun zaten aynı ya da daha yeni – hiçbir şey değişmeyecek.'],
    transferSafe: ['Vor dem Zusammenführen wird automatisch eine Sicherung angelegt. Dein Stand hier wird nicht gelöscht.', 'Birleştirmeden önce otomatik yedek alınır. Buradaki durumun silinmez.'],
    transferMerge: ['Zusammenführen', 'Birleştir'],
    transferCancel: ['Abbrechen', 'Vazgeç'],
    transferUnsupported: ['Dieser Browser kann den Link nicht entpacken – bitte aktualisiere ihn oder nutze Export/Import.', 'Bu tarayıcı bağlantıdaki verileri okuyamıyor – lütfen güncelle ya da dışa/içe aktarmayı kullan.'],
    transferFail: ['Link oder Code nicht erkannt. Kopiere ihn bitte vollständig.', 'Bağlantı ya da kod tanınmadı. Lütfen bağlantının tamamını kopyala.'],
    importFail: ['Datei konnte nicht gelesen werden.', 'Dosya okunamadı.'],
    noRecording: ['Für diesen Satz gibt es noch keine Aufnahme – sie kommt mit dem nächsten Update.', 'Bu cümlenin ses kaydı henüz yok – bir sonraki güncellemeyle gelecek.'],
    importNewer: ['Diese Datei stammt aus einer neueren Version – bitte Seite neu laden (Strg+F5) und erneut importieren.', 'Bu dosya daha yeni bir sürümden – lütfen sayfayı yenile (Ctrl+F5) ve tekrar içe aktar.'],
    switched: ['Kurs gewechselt', 'Kurs değiştirildi'],
    listen: ['Anhören', 'Dinle'],
    themeToggle: ['Hell/Dunkel umschalten', 'Açık/koyu tema'],
    courseToggle: ['Kurs wechseln', 'Kursu değiştir'],
    newBadge: ['neu', 'yeni'],
    doneBadge: ['fertig', 'bitti'],
    mistakesBadge: ['zum Wiederholen', 'tekrar'],
    rights: ['Alle Rechte vorbehalten', 'Tüm hakları saklıdır'],
    badges: ['Abzeichen', 'Rozetler'],
    badgeNew: ['Neues Abzeichen', 'Yeni rozet'],
    badgesNew: ['{n} neue Abzeichen!', '{n} yeni rozet!'],
    badgesAll: ['Alle ansehen', 'Hepsini gör'],
    badgesNone: ['Noch keine – dein erstes gibt es schon für die erste Antwort.', 'Henüz yok – ilkini daha ilk cevabında kazanırsın.'],
    badgeGot: ['erhalten am {d}', '{d} tarihinde kazanıldı'],
    certTitle: ['{lv}-Zertifikat', '{lv} sertifikası'],
    certCond: ['80 % der Aufgaben richtig und 70 % der Wörter sicher', 'Alıştırmaların %80’i doğru ve kelimelerin %70’i oturmuş olmalı'],
    certEx: ['Aufgaben: {p}\u00a0% (Ziel 80\u00a0%)', 'Alıştırmalar: %{p} (hedef %80)'],
    certWords: ['Wörter: {p}\u00a0% (Ziel 70\u00a0%)', 'Kelimeler: %{p} (hedef %70)'],
    certGet: ['Zertifikat holen', 'Sertifikanı al'],
    certCondA2: ['80 % der Aufgaben richtig, in Grammatik, Lesen, Hören und Dialogen je mindestens 60 %, 70 % der Wörter sicher und 6 Schreibaufgaben geübt', 'Alıştırmaların %80’i doğru; dil bilgisi, okuma, dinleme ve diyaloglarda en az %60; kelimelerin %70’i oturmuş ve 6 yazma görevi tamamlanmış olmalı'],
    certCondB1: ['80 % der Aufgaben richtig, in Grammatik, Lesen, Hören und Dialogen je mindestens 60 %, 70 % der Wörter sicher und 8 Schreibaufgaben geübt, darunter 2 Meinungstexte', 'Alıştırmaların %80’i doğru; dil bilgisi, okuma, dinleme ve diyaloglarda en az %60; kelimelerin %70’i oturmuş ve 8 yazma görevi tamamlanmış olmalı, bunların 2’si görüş yazısı olmalı'],
    certOpinion: ['Meinungstexte: {d} von {z} geübt', 'Görüş yazıları: {z} yazıdan {d} tanesi tamam'],
    certSkill: ['{s}: {p}\u00a0% (Ziel {z}\u00a0%)', '{s}: %{p} (hedef %{z})'],
    certWrites: ['Schreiben: {d} von {z} geübt', 'Yazma: {z} görevden {d} tanesi tamam'],
    certKept: ['Erworben am {d} – bleibt gültig. {lv} ist seitdem gewachsen, darum zählen die Balken die neuen Inhalte mit.', '{d} tarihinde kazandın, geçerliliği devam ediyor. {lv} o günden beri genişledi; çubuklar yeni içerikleri de hesaba katıyor.'],
    certKeptNoDate: ['Schon erworben – bleibt gültig. {lv} ist seitdem gewachsen, darum zählen die Balken die neuen Inhalte mit.', 'Bu sertifikayı zaten kazandın, geçerliliği devam ediyor. {lv} o günden beri genişledi; çubuklar yeni içerikleri de hesaba katıyor.'],
    certSkillsHint: ['Lesen, Hören und Schreiben übst du in {lv} zusätzlich – fürs Zertifikat sind sie keine Bedingung.', '{lv} seviyesinde okuma, dinleme ve yazma ek alıştırmalardır; sertifika için şart değil.'],
    extNote: ['{lv} wurde erweitert – deine bisherigen Antworten zählen weiter. Grundstock {b} · Erweiterung {e}', '{lv} genişletildi – önceki cevapların sayılmaya devam ediyor. Temel kısım {b} · Yeni eklenenler {e}'],
    certSoon: ['{lv}-Zertifikat: kommt, sobald {lv} fertig ist. Bis dahin zählt alles schon mit.', '{lv} sertifikası, {lv} tamamlanınca açılacak. O zamana kadar yaptığın her şey sayılıyor.'],
    skillsTitle: ['Deine Fertigkeiten · {lv}', 'Becerilerin · {lv}'],
    skillsNote: ['Nur deine eigenen Zahlen – kein Vergleich mit anderen. Sprechen ist freiwilliger Bonus.', 'Sadece senin rakamların – kimseyle karşılaştırma yok. Konuşma isteğe bağlı bir bonus.'],
    skGrammar: ['Grammatik', 'Dil bilgisi'],
    skRead: ['Lesen', 'Okuma'],
    skListen: ['Hören', 'Dinleme'],
    skDialog: ['Dialoge', 'Diyaloglar'],
    skWrite: ['Schreiben', 'Yazma'],
    skSpeak: ['Sprechen', 'Konuşma'],
    skPracticed: ['{d} / {n} geübt', '{d} / {n} çalışıldı'],
    certNotYet: ['Noch nicht ganz – sobald du die Ziele erreichst, kannst du hier dein Zertifikat herunterladen.', 'Henüz değil – hedeflere ulaştığında sertifikanı buradan indirebilirsin.'],
    certIntro: ['Glückwunsch! Trag deinen Namen ein und lade dein Zertifikat als Bild herunter.', 'Tebrikler! Adını yaz ve sertifikanı resim olarak indir.'],
    certName: ['Name auf dem Zertifikat', 'Sertifikadaki isim'],
    certDownload: ['Als Bild herunterladen', 'Resim olarak indir'],
    certDisclaimer: ['Das ist ein Nachweis für dein Selbstlernen, kein offizielles Sprachzertifikat (z. B. Goethe, telc, Yunus Emre).', 'Bu, kendi kendine öğrenmenin bir belgesidir; resmî bir dil sertifikası değildir (ör. Goethe, telc, Yunus Emre).'],
    certFail: ['Bild konnte nicht erstellt werden.', 'Resim oluşturulamadı.'],
    micInfoTitle: ['Kurz vorab zum Mikrofon', 'Mikrofon hakkında kısa bir bilgi'],
    micInfoText: ['Die Spracherkennung macht dein Browser, nicht diese Seite. Je nach Browser wird die Aufnahme dafür an dessen Anbieter geschickt (z. B. Chrome an Google). Wir selbst empfangen und speichern nichts. Die Übung ist freiwillig – du kannst den Satz auch einfach laut sagen.', 'Konuşmayı bu site değil, tarayıcın tanır. Tarayıcına göre kayıt bunun için sağlayıcısına gönderilir (ör. Chrome’da Google’a). Biz hiçbir şey almıyor ve saklamıyoruz. Alıştırma isteğe bağlı – cümleyi sadece sesli söyleyebilirsin de.'],
    micInfoOk: ['Verstanden – Mikrofon starten', 'Anladım – mikrofonu başlat'],
    placeTitle: ['Einstufungstest', 'Seviye testi'],
    appTitle: ['Als App nutzen', 'Uygulama olarak kullan'],
    appCard: ['📲 App & offline', '📲 Uygulama ve çevrimdışı'],
    appCardText: ['Auf den Startbildschirm legen und auch ohne Internet lernen.', 'Ana ekrana ekle, internet olmadan da öğren.'],
    appOpen: ['So geht’s', 'Nasıl yapılır'],
    appHide: ['Hinweis ausblenden', 'İpucunu gizle'],
    appBannerTitle: ['Als App aufs Handy holen', 'Uygulamayı telefonuna yükle'],
    appBannerTitlePc: ['Als App installieren', 'Uygulama olarak yükle'],
    appBannerText: ['Mit einem Fingertipp vom Startbildschirm starten – auch ohne Internet. Kostenlos, ohne App-Store.', 'Ana ekrandan tek dokunuşla aç – internet olmadan da. Ücretsiz, uygulama mağazası gerekmez.'],
    appBannerBtn: ['📲 App installieren', '📲 Uygulamayı yükle'],
    appInstallHead: ['Auf den Startbildschirm', 'Ana ekrana ekle'],
    appWhy: ['Dann startest du wie bei jeder anderen App mit einem Fingertipp – ohne Adresse eintippen. Es wird nichts aus einem App-Store geladen, und dein Lernstand bleibt erhalten, auch bei Updates.', 'Böylece diğer uygulamalar gibi tek dokunuşla açarsın – adres yazmana gerek kalmaz. Uygulama mağazasından bir şey indirilmez; öğrenme durumun güncellemelerde de korunur.'],
    appInstalled: ['✔ Du nutzt die App schon vom Startbildschirm – alles bereit.', '✔ Uygulamayı zaten ana ekrandan kullanıyorsun – her şey hazır.'],
    appInstallBtn: ['📲 Jetzt installieren', '📲 Şimdi yükle'],
    appInstallDone: ['Fertig – du findest die App jetzt auf deinem Startbildschirm.', 'Tamam – uygulamayı artık ana ekranında bulabilirsin.'],
    appIos1: ['Tippe auf das Teilen-Symbol (Viereck mit Pfeil nach oben) – auf dem iPhone unten, auf dem iPad oben.', 'Paylaş simgesine dokun (yukarı oklu kare) – iPhone’da altta, iPad’de üstte.'],
    appIos2: ['Scrolle ein Stück nach unten und wähle „Zum Home-Bildschirm“.', 'Biraz aşağı kaydır ve “Ana Ekrana Ekle”yi seç.'],
    appIos3: ['Tippe oben rechts auf „Hinzufügen“ – fertig.', 'Sağ üstte “Ekle”ye dokun – bu kadar.'],
    appIosNote: ['Wichtig auf iPhone und iPad: Die App hat einen eigenen Speicher. Hast du hier im Browser schon gelernt, tippe vorher unter Einstellungen auf „⬇️ Exportieren“ und danach in der App auf „⬆️ Importieren“ – so kommt dein Lernstand mit.', 'iPhone ve iPad’de önemli: Uygulamanın ayrı bir hafızası vardır. Burada tarayıcıda zaten öğrendiysen, önce Ayarlar’da “⬇️ Dışa aktar”a, sonra uygulamada “⬆️ İçe aktar”a dokun – böylece öğrenme durumun da gelir.'],
    appAnd1: ['Tippe oben rechts auf das Menü (drei Punkte ⋮).', 'Sağ üstteki menüye dokun (üç nokta ⋮).'],
    appAnd2: ['Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.', '“Uygulamayı yükle” ya da “Ana ekrana ekle”yi seç.'],
    appAnd3: ['Bestätige mit „Installieren“ – fertig.', '“Yükle” ile onayla – bu kadar.'],
    appPc1: ['Chrome oder Edge: Klicke rechts in der Adressleiste auf das Symbol „Installieren“ (Bildschirm mit Pfeil) oder wähle im Menü ⋮ „App installieren“.', 'Chrome ya da Edge: Adres çubuğunun sağındaki “Yükle” simgesine (oklu ekran) tıkla ya da ⋮ menüsünden “Uygulamayı yükle”yi seç.'],
    appPc2: ['Safari am Mac: Menü „Ablage“ → „Zum Dock hinzufügen“.', 'Mac’te Safari: “Dosya” menüsü → “Dock’a Ekle”.'],
    appPc3: ['Firefox: Ein Lesezeichen genügt – die Seite funktioniert darin genauso.', 'Firefox: Bir yer işareti yeterli – sayfa aynı şekilde çalışır.'],
    appOfflineHead: ['Ohne Internet lernen', 'İnternetsiz öğren'],
    appOfflineIntro: ['Alles, was du schon einmal geöffnet hast, geht auch ohne Internet. Mit einem Tipp speicherst du alle Lektionen von „{c}“ auf diesem Gerät (etwa {mb} MB).', 'Daha önce açtığın her şey internetsiz de çalışır. Tek dokunuşla “{c}” kursunun bütün derslerini bu cihaza kaydedersin (yaklaşık {mb} MB).'],
    appOfflineBtn: ['⬇️ Alle Lektionen speichern', '⬇️ Bütün dersleri kaydet'],
    appOfflineBusy: ['Wird gespeichert … {i} von {n}', 'Kaydediliyor … {i} / {n}'],
    appOfflineDone: ['✔ Alle Lektionen sind auf diesem Gerät gespeichert. Nach Updates werden sie automatisch erneuert, sobald du online bist.', '✔ Bütün dersler bu cihazda kayıtlı. Güncellemelerden sonra internete bağlandığında otomatik olarak yenilenir.'],
    appOfflinePart: ['{i} von {n} Dateien gespeichert. Ohne Internet ging der Rest nicht – versuche es später noch einmal.', '{n} dosyadan {i} tanesi kaydedildi. İnternet olmadığı için gerisi olmadı – daha sonra tekrar dene.'],
    appOfflineNo: ['In diesem Browser lässt sich nichts für offline speichern (zum Beispiel im privaten Modus). Lernen geht trotzdem ganz normal – nur eben mit Internet.', 'Bu tarayıcıda çevrimdışı için kayıt yapılamıyor (örneğin gizli modda). Öğrenmek yine normal şekilde olur – sadece internetle.'],
    appOfflineWait: ['Einen Moment – die Seite richtet sich gerade für offline ein. Lade sie sonst einmal neu.', 'Bir dakika – sayfa çevrimdışı kullanım için hazırlanıyor. Olmazsa sayfayı bir kez yenile.'],
    appOfflineAudio: ['Aufnahmen, die du schon einmal gehört hast, spielen auch ohne Internet.', 'Daha önce dinlediğin kayıtlar internetsiz de çalar.'],
    appOfflineOff: ['Nicht mehr automatisch erneuern', 'Artık otomatik yenileme'],
    placeIntro: ['Du kannst schon etwas Türkisch? Der Test findet heraus, auf welchem Niveau du am besten einsteigst. Sitzt eine Stufe, geht es eine höher – ist sie noch zu schwer, eine tiefer.', 'Biraz Almancan var mı? Test, hangi seviyeden başlaman gerektiğini bulur. Bir seviye oturmuşsa bir üstüne geçersin, henüz zorsa bir altına inersin.'],
    placeLevelQ: ['Wie gut kannst du schon Türkisch? Tippe an, was am ehesten passt – dort beginnt der Test.', 'Almancan ne durumda? Sana en uygun olana dokun – test oradan başlar.'],
    placeLvA1: ['Ich kenne nur ein paar Wörter', 'Sadece birkaç kelime biliyorum'],
    placeLvA2: ['Einfache Sätze verstehe und sage ich', 'Basit cümleleri anlıyor ve kurabiliyorum'],
    placeLvB1: ['Im Alltag komme ich gut zurecht', 'Günlük hayatta rahatça idare ediyorum'],
    placeLvB2: ['Ich spreche und lese schon sicher', 'Rahatça konuşuyor ve okuyorum'],
    placeStepDown: ['{a} ist noch etwas schwer – jetzt kommt {b}.', '{a} henüz biraz zor – şimdi sıra {b} seviyesinde.'],
    placeAssumedHead: ['{lv}: nicht geprüft – du hast weiter oben angefangen', '{lv}: sorulmadı – daha yukarıdan başladın'],
    placeAssumedRow: ['Alle {n} Themen von {lv} überspringen', '{lv} seviyesinin {n} konusunu da atla'],
    placeYourLevel: ['Dein Niveau: {lv}', 'Seviyen: {lv}'],
    placeHow1: ['Stufen {s} · pro Stufe höchstens {n} Fragen, ohne Zeitdruck', 'Seviyeler: {s} · her seviyede en fazla {n} soru, süre sınırı yok'],
    placeHow4: ['Pausieren kannst du jederzeit – dein Zwischenstand bleibt auf diesem Gerät gespeichert.', 'İstediğin an ara verebilirsin – kaldığın yer bu cihazda saklı kalır.'],
    placeResumeTitle: ['Du hast schon angefangen', 'Yarım kalan bir testin var'],
    placeResumeInfo: ['Stufe {lv} · beantwortete Fragen: {n} · zuletzt am {d}', '{lv} seviyesi · cevaplanan soru: {n} · en son {d} tarihinde'],
    placeResumeDone: ['Der Test ist fertig – dein Ergebnis wartet noch auf dich.', 'Test bitti – sonucun seni bekliyor.'],
    placeResume: ['Weitermachen', 'Kaldığın yerden devam et'],
    placeShowResult: ['Ergebnis ansehen', 'Sonucu gör'],
    placeRestart: ['Neu beginnen', 'Baştan başla'],
    placeDiscard: ['Test abbrechen', 'Testi iptal et'],
    placeDiscarded: ['Test abgebrochen – an deinem Lernstand hat sich nichts geändert.', 'Test iptal edildi – öğrenme durumun olduğu gibi duruyor.'],
    placeLater: ['Später fortsetzen', 'Sonra devam et'],
    placeLaterToast: ['Gespeichert – unter „Einstufungstest“ machst du später einfach weiter.', 'Kaydedildi – sonra “Seviye testi”nden kaldığın yerden devam edersin.'],
    placeStageProg: ['Stufe {lv} · Thema {i} von {n}', '{lv} seviyesi · Konu {i} / {n}'],
    placeStageUp: ['{a} sitzt – weiter geht’s mit {b}.', '{a} tamam – sıra {b} seviyesinde.'],
    placeStageHead: ['{lv}: {m} von {n} geprüften Themen sitzen', '{lv}: sorulan {n} konudan {m} tanesi oturmuş'],
    placeHow2: ['pro Thema 1–2 Fragen – zwei richtig heißt: sitzt', 'her konudan 1–2 soru – ikisi de doğruysa konu tamam'],
    placeHow3: ['zählt nicht in deine Statistik und landet nicht in „Meine Lücken“', 'istatistiğine sayılmaz, “Eksiklerim”e de düşmez'],
    placePrev: ['Letzter Test am {d}: {n} Themen sicher.', 'Son test {d} tarihinde: {n} konu tamam.'],
    placeStart: ['Test starten', 'Teste başla'],
    placeSkipTest: ['Lieber von vorn anfangen', 'Baştan başlamayı tercih ederim'],
    placeDone: ['Test geschafft!', 'Test bitti!'],
    placeScore: ['{m} von {n} geprüften Themen sitzen schon.', 'Sorulan {n} konudan {m} tanesi zaten oturmuş.'],
    placeStartAt: ['Empfohlener Start: {x}', 'Önerdiğimiz başlangıç: {x}'],
    placeAllKnown: ['Alle geprüften Themen sitzen – stark!', 'Sorulan konuların hepsi oturmuş – harika!'],
    placeSkipQ: ['Welche Themen möchtest du überspringen? Du kannst sie später jederzeit trotzdem üben.', 'Hangi konuları atlamak istersin? İstediğin zaman yine de çalışabilirsin.'],
    placeKnown: ['sitzt', 'tamam'],
    placeLearn: ['üben', 'çalış'],
    placeNotAsked: ['nicht gefragt', 'sorulmadı'],
    placeApply: ['Übernehmen', 'Kaydet'],
    placeNone: ['Nichts überspringen', 'Hiçbirini atlama'],
    placeSaved: ['Gespeichert – los geht’s!', 'Kaydedildi – haydi başlayalım!'],
    placeOfferTitle: ['Schon Vorkenntnisse?', 'Biraz Almancan var mı?'],
    placeOfferText: ['Mit dem Einstufungstest überspringst du, was du schon kannst – Pause machen geht jederzeit.', 'Seviye testiyle bildiğin konuları atlarsın – istediğin an ara verebilirsin.'],
    skippedBadge: ['übersprungen', 'atlandı'],
    skippedPct: ['{p}\u00a0% übersprungen', '%{p} atlandı'],
    skippedInfo: ['Dieses Thema hast du nach dem Einstufungstest übersprungen. Üben kannst du es trotzdem jederzeit.', 'Bu konuyu seviye testinden sonra atladın. Yine de istediğin zaman çalışabilirsin.'],
    undoSkip: ['Nicht mehr überspringen', 'Artık atlama'],
    legal: ['Rechtliches & Datenschutz', 'Yasal bilgiler ve gizlilik'],
    legalIntro: ['Urheberrecht, verwendete Open-Source-Bestandteile mit Lizenzen und was mit deinen Daten passiert.', 'Telif hakkı, kullandığımız açık kaynak bileşenler ve lisansları, verilerine ne olduğu.'],
    legalOpen: ['Öffnen', 'Aç'],
    footer: ['ClearLang · Dein Fortschritt bleibt in deinem Browser', 'ClearLang · İlerlemen tarayıcında kalır'],
    fromAllTopics: ['Fehler aus allen Themen', 'Tüm konulardan hatalar'],
    mixedPractice: ['Fehlertraining', 'Hata çalışması'],
    goLessons: ['Zu den Lektionen', 'Derslere git'],
    // Deutsche Texte (Kurs „Türkisch lernen“) und türkische Texte (Kurs „Almanca Öğren“) – bewusst frei formuliert, nicht 1:1 übersetzt
    mascotNew: ['Hallo, ich bin Lingo! Schön, dass du da bist – lass uns mit der ersten Lektion starten. Türkisch, wir kommen!',
      'Merhaba, ben Lingo! Hoş geldin – hadi ilk dersle başlayalım. Almanca seni bekliyor!'],
    mascotToday: ['Du hast heute schon gelernt – klasse! Wenn du so weitermachst, sprichst du Türkisch im Handumdrehen. 👍',
      'Bugün de çalıştın, helal olsun! Böyle devam edersen Almancayı su gibi konuşacaksın. 👍'],
    mascotYesterday: ['Du hast gestern schon gelernt – super, dass du heute wieder da bist! Weiter so, dann kannst du Türkisch im Handumdrehen. 👍',
      'Dün de çalışmışsın, bugün yine buradasın – süpersin! Bu tempoyla Almancayı kısa sürede kaparsın. 👍'],
    mascotDays: ['Hi, schön, dich wieder hier zu sehen! Dein letztes Training ist {n} Tage her – super, dass du weiterlernen willst. Bleib dran, dann lernst du ganz schnell Türkisch.',
      'Selam, seni yeniden görmek ne güzel! Son çalışmanın üzerinden {n} gün geçti. Devam etmek istemen harika – azimle sürdür, Almancayı çok çabuk öğreneceksin.'],
    mascotSad: ['Oh … da bist du ja wieder. Dein letztes Training ist schon {n} Tage her – ich hab dich echt vermisst! 🥺 Lass uns heute wenigstens eine kleine Runde machen, sonst rostet dein Türkisch ein.',
      'Ah, sonunda geldin… Son çalışmanın üzerinden tam {n} gün geçmiş, seni çok özledim! 🥺 Hadi bugün küçük bir tur yapalım, yoksa Almancan paslanacak.'],
    lastLearned: ['Zuletzt gelernt', 'Son çalışma'],
    voiceTitle: ['Vorlesen', 'Sesli okuma'],
    voiceFor: ['Stimme für Türkisch', 'Almanca için ses'],
    voiceTip: ['★ = automatisch gewählt (die natürlichste gefundene Stimme). Am besten klingen „Natural/Online“-Stimmen in Microsoft Edge oder Google-Stimmen in Chrome.', '★ = otomatik seçilen (bulunan en doğal ses). En iyi sonucu Microsoft Edge’deki “Natural/Online” sesler veya Chrome’daki Google sesleri verir.'],
    voiceMissing: ['Keine türkische Stimme gefunden', 'Almanca ses bulunamadı'],
    noSpeech: ['Dieser Browser kann nicht vorlesen.', 'Bu tarayıcı sesli okuma desteklemiyor.'],
    test: ['Testen', 'Dene'],
    words: ['Wortschatz', 'Kelimeler'],
    wordsN: ['Wörter', 'kelime'],
    wordsIntro: ['Lerne die wichtigsten Wörter mit Karteikarten. Jedes Wort kommt genau dann wieder, wenn du es sonst vergessen würdest – erst morgen, dann nach 3 Tagen, einer Woche …', 'En önemli kelimeleri kartlarla öğren. Her kelime tam unutmak üzereyken tekrar karşına çıkar – önce yarın, sonra 3 gün, bir hafta sonra …'],
    wordsKnown: ['Wörter sicher', 'kelime oturdu'],
    known: ['sicher', 'oturdu'],
    learning: ['im Lernen', 'öğreniliyor'],
    newWordsN: ['neu', 'yeni'],
    learnNew: ['Neue Wörter lernen', 'Yeni kelimeler öğren'],
    learnNewN: ['{n} neue Wörter lernen', '{n} yeni kelime öğren'],
    learnMore: ['Weitere Wörter', 'Daha fazla kelime'],
    practiceField: ['Wörter üben', 'Kelimeleri çalış'],
    reviewDue: ['{n} Wiederholungen bereit', '{n} tekrar hazır'],
    reviewTitle: ['Wiederholen', 'Tekrar et'],
    reviewIntro: ['Diese Wörter und Aufgaben sind heute dran – so bleiben sie im Langzeitgedächtnis.', 'Bu kelimeler ve alıştırmalar bugün sırada – böylece uzun süreli hafızana yerleşir.'],
    nothingDue: ['Heute ist nichts fällig – super!', 'Bugün tekrar edilecek bir şey yok – süper!'],
    newWord: ['Neues Wort', 'Yeni kelime'],
    plural: ['Plural', 'Çoğul'],
    example: ['Beispiel', 'Örnek'],
    knowIt: ['Kenne ich schon', 'Bunu biliyorum'],
    vqPick: ['Was bedeutet **{w}**?', '**{w}** ne demek?'],
    vqListen: ['Was hörst du? Wähle die Bedeutung.', 'Ne duyuyorsun? Anlamını seç.'],
    vqRev: ['Wie heißt **{w}** auf Türkisch?', '**{w}** Almancada nasıl denir?'],
    vqType: ['Schreib auf Türkisch: **{w}**', 'Almanca yaz: **{w}**'],
    vqWrongIs: ['„{a}“ gehört zu „{b}“.', '“{a}”, “{b}” demektir.'],
    vqArticle: ['Fast! Lerne das Wort immer mit Artikel: **{w}**.', 'Neredeyse! Kelimeyi her zaman artikeliyle öğren: **{w}**.'],
    dailyMix: ['5-Minuten-Tagesmix', '5 dakikalık günlük karışım'],
    dailyIntro: ['Erst Wiederholungen, dann ein paar neue Wörter und Aufgaben aus deinen Themen.', 'Önce tekrarlar, sonra birkaç yeni kelime ve konularından alıştırmalar.'],
    mixEmpty: ['Starte zuerst ein Thema in den Lektionen – dann stelle ich dir hier jeden Tag einen Mix zusammen.', 'Önce derslerden bir konuya başla – sonra sana burada her gün bir karışım hazırlarım.'],
    todayGoal: ['Dein Tagesziel', 'Günlük hedefin'],
    goalReached: ['Tagesziel geschafft! 🎉', 'Günlük hedef tamam! 🎉'],
    goalReachedLong: ['Tagesziel für heute erreicht – stark! Alles Weitere ist Bonus.', 'Bugünkü hedefe ulaştın – harika! Gerisi bonus.'],
    goalProgress: ['Heute: {d} von {g} – fast geschafft!', 'Bugün: {g} hedefin {d} tanesi tamam – az kaldı!'],
    streakDays: ['{n} Tage in Folge', '{n} gün üst üste'],
    streakDay1: ['1 Tag – deine Serie startet', 'Serin başladı: 1 gün'],
    done: ['geschafft', 'tamam'],
    streakStart: ['Erreiche heute dein Ziel und starte eine Serie.', 'Bugün hedefine ulaş ve bir seri başlat.'],
    pauseFree: ['1 Pausentag diese Woche frei', 'bu hafta 1 mola günün var'],
    pauseUsed: ['Pausentag dieser Woche genutzt', 'bu haftanın mola günü kullanıldı'],
    dueN: ['{n} Wiederholungen', '{n} tekrar'],
    startMix: ['Tagesmix starten', 'Günlük karışımı başlat'],
    sessionDone: ['Runde geschafft', 'Tur tamam'],
    dailyGoal: ['Tagesziel', 'Günlük hedef'],
    dailyGoalIntro: ['Wie viele Antworten möchtest du pro Tag schaffen? Ein Tag zählt für deine Serie, wenn du das Ziel erreichst – ein Pausentag pro Woche ist erlaubt.', 'Günde kaç cevap vermek istiyorsun? Hedefe ulaştığın gün serine sayılır – haftada bir mola günü serbest.'],
    perDay: ['pro Tag', 'günde'],
    mascotGoal: ['Tagesziel geschafft – ich bin stolz auf dich! So wird Türkisch ganz schnell deins. 👍', 'Günlük hedefi tamamladın – seninle gurur duyuyorum! Böyle giderse Almanca çok yakında senin. 👍'],
    bannerSaveFail: ['Dein Fortschritt kann gerade nicht gespeichert werden (Speicher voll oder gesperrt). Bitte exportiere ihn zur Sicherheit.', 'İlerlemen şu an kaydedilemiyor (depolama dolu veya engelli). Lütfen güvenlik için dışa aktar.'],
    bannerReadOnly: ['Deine Daten konnten nicht aktualisiert werden. Sie sind unverändert gesichert – bitte exportiere sie und melde den Fehler.', 'Verilerin güncellenemedi. Değiştirilmeden saklanıyor – lütfen dışa aktar ve hatayı bildir.'],
    bannerNewer: ['Diese Daten stammen von einer neueren Version der Seite. Bitte neu laden.', 'Bu veriler sitenin daha yeni bir sürümüne ait. Lütfen sayfayı yenile.'],
    reload: ['Neu laden', 'Yenile'],
    audioMissing: ['Für diese Höraufgabe ist gerade kein Ton verfügbar (z. B. direkt nach einem Update). Überspring sie einfach – sie wird nicht gewertet.', 'Bu dinleme alıştırması için şu an ses yok (ör. bir güncellemeden hemen sonra). Atlayabilirsin – puanlanmaz.'],
    speakQ: ['Sprich den Satz laut nach.', 'Cümleyi yüksek sesle tekrarla.'],
    speakNow: ['Jetzt sprechen', 'Şimdi konuş'],
    listening: ['Ich höre zu …', 'Dinliyorum …'],
    recognized: ['Erkannt', 'Algılanan'],
    micDenied: ['Mikrofon nicht erlaubt – bitte im Browser freigeben.', 'Mikrofona izin verilmedi – lütfen tarayıcıdan izin ver.'],
    micNoSpeech: ['Nichts gehört – versuch es noch einmal, etwas lauter.', 'Bir şey duyamadım – biraz daha yüksek sesle tekrar dene.'],
    noMic: ['Dein Browser kann keine Sprache erkennen (z. B. Firefox). Sprich den Satz trotzdem laut nach und bestätige.', 'Tarayıcın konuşmayı algılayamıyor (ör. Firefox). Cümleyi yine de yüksek sesle söyle ve onayla.'],
    saidAloud: ['Ich habe es laut gesagt', 'Yüksek sesle söyledim'],
    speakAlmost: ['Fast! Hör dir die Aussprache noch einmal an und sprich langsam und deutlich.', 'Neredeyse! Telaffuzu bir kez daha dinle, yavaş ve net konuş.'],
    speakRetry: ['Das wurde noch nicht erkannt. Hör zuerst zu (🐢 hilft) und versuche es noch einmal.', 'Henüz algılanmadı. Önce dinle (🐢 yardımcı olur) ve tekrar dene.'],
    tryAgain: ['Nochmal sprechen', 'Tekrar konuş'],
    respondOptional: ['Frei sprechen (freiwillig)', 'Serbest konuşma (isteğe bağlı)'],
    respondHint: ['Antworte laut, so gut es geht – ohne Note. Diese Seite nimmt nichts auf und speichert keine Aufnahme.', 'Elinden geldiğince sesli cevap ver – not verilmez. Bu site ses kaydı almaz, hiçbir kayıt saklamaz.'],
    respondChunks: ['Diese Wendungen helfen dir', 'İşine yarayacak kalıplar'],
    respondMic: ['Mitlesen lassen (freiwillig)', 'Söylediğini yazıya dök (isteğe bağlı)'],
    respondHeard: ['So hat dein Gerät dich verstanden (ohne Bewertung)', 'Cihazın seni böyle anladı (puanlanmaz)'],
    respondDone: ['Ich habe geantwortet – Beispiel zeigen', 'Cevap verdim – örneği göster'],
    respondFbTitle: ['Gut, dass du gesprochen hast! Vergleiche mit dem Beispiel.', 'Konuşman harika! Şimdi örnekle karşılaştır.'],
    respondModel: ['So könnte man antworten', 'Şöyle cevap verilebilir'],
    respondAgain: ['Noch einmal antworten', 'Bir kez daha cevap ver'],
    playDialog: ['Ganzen Dialog anhören', 'Tüm diyaloğu dinle'],
    translation: ['Übersetzung', 'Çeviri'],
    dialogTip: ['Tipp: Erst anhören und mitlesen, dann die Übersetzung einblenden. Mit 🔊 hörst du jede Zeile einzeln.', 'İpucu: Önce dinleyip takip et, sonra çeviriyi aç. 🔊 ile her satırı ayrı dinleyebilirsin.'],
    toQuestions: ['Zu den Fragen →', 'Sorulara geç →'],
    dialogsTitle: ['Alltagsdialoge', 'Günlük diyaloglar'],
    dialogTab: ['Dialog', 'Diyalog'],
    roleQ: ['Du spielst: {r}. Was sagst du?', 'Rolün: {r}. Ne dersin?'],
    roleCtx: ['Bisheriges Gespräch', 'Şimdiye kadarki konuşma'],
    roleTip: ['Rollenspiel: In den Aufgaben übernimmst du die Rolle „{r}“ und wählst jeweils die passende Antwort – auch auf Höflichkeit und Ton kommt es an.', 'Rol oyunu: Alıştırmalarda „{r}“ rolünü üstlenir, her seferinde uygun cevabı seçersin; nezaket ve üslup da önemlidir.'],
    roleYouSay: ['So passt es', 'Doğrusu şu'],
    textsTitle: ['Lesetexte', 'Okuma metinleri'],
    textTab: ['Text', 'Metin'],
    listenTab: ['Hören', 'Dinleme'],
    listenTip: ['Tipp: Hör zuerst nur zu, ohne mitzulesen. Danach beantwortest du die Fragen. Der Text bleibt verborgen, bis du „Text zeigen“ antippst.', 'İpucu: Önce metne bakmadan yalnızca dinle, sonra soruları cevapla. Metin, “Metni göster” düğmesine dokunana kadar gizli kalır.'],
    listenHint: ['Empfehlung: {n}-mal anhören.', 'Öneri: {n} kez dinle.'],
    listenCount: ['{n}. Mal gehört', '{n}. kez dinlendi'],
    listenNow: ['Es spricht: {s}', 'Konuşan: {s}'],
    listenStop: ['Stopp', 'Durdur'],
    listenNoAudio: ['Für diesen Hörtext gibt es auf diesem Gerät gerade keine Aufnahme. Du kannst die Fragen mit „Überspringen“ auslassen – sie zählen dann nicht.', 'Bu dinleme metni için bu cihazda şu an kayıt yok. Soruları “Atla” ile geçebilirsin; bunlar değerlendirmeye girmez.'],
    transcriptShow: ['Text zeigen', 'Metni göster'],
    transcriptHide: ['Text verbergen', 'Metni gizle'],
    textTip: ['Tipp: Lies den Text in Ruhe, auch mehrmals. Mit 🔊 hörst du jeden Absatz. Die Fragen findest du danach – der Text bleibt dabei sichtbar.', 'İpucu: Metni acele etmeden, gerekirse birkaç kez oku. 🔊 ile her paragrafı dinleyebilirsin. Sorular hemen ardından gelir; metin soruları cevaplarken de görünür kalır.'],
    glossTitle: ['Wörter zum Text', 'Metindeki kelimeler'],
    textShow: ['Text anzeigen', 'Metni göster'],
    textHide: ['Text ausblenden', 'Metni gizle'],
    textPanel: ['Text', 'Metin'],
    play: ['Anhören', 'Dinle'],
    slow: ['Langsam', 'Yavaş'],
    listenQ: ['Was hörst du?', 'Ne duyuyorsun?'],
    dictationQ: ['Hör zu und schreib, was du hörst.', 'Dinle ve duyduğunu yaz.'],
    typeWhatYouHear: ['Was hörst du?', 'Duyduğunu yaz …'],
    heard: ['Zu hören war', 'Okunan'],
    voiceAuto: ['Automatisch', 'Otomatik'],
    piperInfo: ['Beispiele, Vokabeln und Lösungen werden mit Open-Source-Stimmen (Piper) vorgelesen – auf jedem Gerät gleich:', 'Örnekler, kelimeler ve cevaplar açık kaynak seslerle (Piper) okunur – her cihazda aynı:'],
    piperMissing: ['Die Open-Source-Audiodateien werden gerade erzeugt oder sind nicht erreichbar – bis dahin wird die Gerätestimme genutzt.', 'Açık kaynak ses dosyaları şu an hazırlanıyor veya erişilemiyor – o zamana kadar cihaz sesi kullanılır.'],
    samples: ['Hörproben', 'Ses örnekleri'],
    deviceVoice: ['Gerätestimme (für alles andere)', 'Cihaz sesi (diğer her şey için)'],
    female: ['Weiblich', 'Kadın'],
    male: ['Männlich', 'Erkek'],
    notInstalled: ['Auf diesem Gerät nicht installiert', 'Bu cihazda yüklü değil'],
    genderMissing: ['Für dieses Geschlecht ist hier keine passende Stimme installiert – es wird die beste verfügbare genutzt.', 'Bu cinsiyet için uygun ses yüklü değil – mevcut en iyi ses kullanılıyor.'],
    // Schreibwerkstatt (ADR-13)
    writeTitle: ['Schreibwerkstatt', 'Yazma atölyesi'],
    wordsShort: ['Wörter', 'kelime'],
    writeTask: ['Deine Aufgabe', 'Görevin'],
    writeNoGrade: ['Selbstkontrolle, keine Note: Du vergleichst deinen Text selbst mit dem Mustertext.', 'Kendini kontrol et, not yok: Metnini örnek metinle kendin karşılaştırırsın.'],
    writeReg: ['Anrede', 'Hitap'],
    writeRegDu: ['du (vertraut)', 'du (samimi)'],
    writeRegSie: ['Sie (höflich)', 'Sie (resmî)'],
    writeRegSen: ['sen (vertraut)', 'sen (samimi)'],
    writeRegSiz: ['siz (höflich)', 'siz (resmî)'],
    writeWordsGoal: ['Ziel: etwa {z} Wörter (mindestens {m})', 'Hedef: yaklaşık {z} kelime (en az {m})'],
    writeChunks: ['Redemittel', 'Kalıplar'],
    writeChunksHint: ['Antippen fügt den Baustein an der Schreibmarke ein. „…“ ersetzt du durch eigene Wörter.', 'Dokununca kalıp imlecin olduğu yere eklenir. „…“ yerine kendi kelimelerini yaz.'],
    writeYourText: ['Dein Text', 'Senin metnin'],
    writeCount: ['{n} / Ziel {z} (min. {m})', '{n} / hedef {z} (en az {m})'],
    writeSaved: ['Entwurf gespeichert {t}', 'Taslak kaydedildi {t}'],
    writeSavedAt: ['Entwurf vom {t}', 'Taslak: {t}'],
    writeDone: ['Fertig', 'Bitti'],
    writeBelowMin: ['Noch unter {m} Wörtern – du kannst trotzdem abgeben.', 'Henüz {m} kelimenin altında – yine de teslim edebilirsin.'],
    writeCopy: ['Text kopieren', 'Metni kopyala'],
    writeCopied: ['Text kopiert', 'Metin kopyalandı'],
    writeHints: ['Hinweise', 'İpuçları'],
    writeHintShort: ['Dein Text hat {n} Wörter – gewünscht sind mindestens {m}. Vielleicht fehlt noch ein Gedanke?', 'Metnin {n} kelime – en az {m} kelime olmalı. Belki bir düşünce eksik kalmıştır?'],
    writeHintLong: ['Dein Text hat {n} Wörter – deutlich mehr als die {z} Wörter des Ziels. Kürzer ist hier oft klarer.', 'Metnin {n} kelime – hedefteki {z} kelimeden epey fazla. Burada kısa yazmak çoğu zaman daha anlaşılır.'],
    writeHintOk: ['Länge passt: {n} Wörter.', 'Uzunluk uygun: {n} kelime.'],
    writeMissing: ['Punkt „{p}“ vielleicht vergessen?', '„{p}“ maddesini unutmuş olabilir misin?'],
    writeYours: ['Dein Text', 'Senin metnin'],
    writeModel: ['Mustertext', 'Örnek metin'],
    writeShowTr: ['Übersetzung', 'Çeviri'],
    writeWhyModel: ['Warum so?', 'Neden böyle?'],
    writeChecklist: ['Checkliste', 'Kontrol listesi'],
    writeChecklistIntro: ['Lies deinen Text noch einmal und hake ab, was stimmt. Nicht sicher? Klapp die Erklärung auf.', 'Metnini bir kez daha oku ve doğru olanları işaretle. Emin değil misin? Açıklamayı aç.'],
    writeWhy: ['Erklärung', 'Açıklama'],
    writeMistakes: ['Typische Fehler', 'Sık yapılan hatalar'],
    writePracticedBtn: ['Geübt', 'Çalıştım'],
    writePracticed: ['Geübt', 'Çalışıldı'],
    writeTickAll: ['„Geübt“ geht, sobald alle Punkte der Checkliste abgehakt sind.', 'Kontrol listesindeki tüm maddeleri işaretleyince „Çalıştım“ açılır.'],
    writeRevise: ['Überarbeiten', 'Düzelt'],
    writePracticedToast: ['Gut gemacht – als geübt markiert.', 'Aferin – çalışıldı olarak işaretlendi.'],
    writeEarlier: ['Früher geschrieben am {d} – ansehen', '{d} tarihinde yazmıştın – göster'],
    writeFirst: ['Deine erste Fassung', 'İlk hâli'],
    writeRescued: ['Weitere Fassung (z. B. vom anderen Gerät)', 'Diğer hâli (ör. başka cihazdan)'],
    writeVersions: ['Frühere Fassungen ansehen', 'Önceki hâllerini göster'],
    writeDelVersion: ['Diese Fassung löschen', 'Metnin bu hâlini sil'],
    confirmVersionDelete: ['Diese Fassung endgültig löschen?', 'Metnin bu hâli tamamen silinsin mi?'],
    writeVersionDeleted: ['Fassung gelöscht (vorher gesichert).', 'Metnin bu hâli silindi (önce yedeklendi).'],
    writeDelEntry: ['Diesen Text löschen (alle Fassungen)', 'Bu metni sil (tüm hâlleriyle)'],
    confirmWriteDelete: ['Diesen Text mit allen Fassungen löschen?', 'Bu metin tüm hâlleriyle silinsin mi?'],
    writeEntryDeleted: ['Text gelöscht (vorher gesichert).', 'Metin silindi (önce yedeklendi).'],
    writeFull: ['Speicher für eigene Texte voll – Text kopieren, herunterladen oder alte Texte löschen. Dein Text bleibt hier im Feld.', 'Kendi metinlerin için yer doldu – metni kopyala, indir ya da eski metinleri sil. Metnin bu alanda duruyor.'],
    writeNotSaved: ['Text nicht gespeichert – bitte kopieren. Dein Lernfortschritt ist sicher.', 'Metin kaydedilmedi – lütfen kopyala. Öğrenme ilerlemen güvende.'],
    writeReadOnly: ['Gerade wird nichts gespeichert (siehe Hinweis oben) – bitte Text kopieren.', 'Şu an hiçbir şey kaydedilmiyor (yukarıdaki nota bak) – lütfen metni kopyala.'],
    writeNotFound: ['Diese Schreibaufgabe gibt es in diesem Kurs nicht.', 'Bu yazma görevi bu kursta yok.'],
    stDraft: ['Entwurf', 'Taslak'],
    stSubmitted: ['Checkliste offen', 'Kontrol listesi açık'],
    writeOpenTitle: ['Schreiben – offen', 'Yazma – yarım kalanlar'],
    writeOpenIntro: ['Entwürfe und abgegebene Texte, deren Checkliste noch offen ist. Keine Fehlerliste – nur zum Weitermachen.', 'Taslakların ve kontrol listesi henüz bitmemiş metinlerin. Bu bir hata listesi değil – kaldığın yerden devam etmen için.'],
    writeCounter: ['Schreiben: {d} von {n} geübt', 'Yazma: {n} görevden {d} tanesi çalışıldı'],
    writeCounterDraft1: ['1 Entwurf', '1 taslak'],
    writeCounterDrafts: ['{e} Entwürfe', '{e} taslak'],
    storageUse: ['Speicher: {x} KB von ca. 5 MB, davon eigene Texte {y} KB', 'Bellek: yaklaşık 5 MB’ın {x} KB’ı dolu, bunun {y} KB’ı kendi metinlerin'],
    myTextsDownload: ['Meine Texte herunterladen (.txt)', 'Metinlerimi indir (.txt)'],
    myTextsDelete: ['Meine Texte dieses Kurses löschen', 'Bu kurstaki metinlerimi sil'],
    confirmTextsDelete: ['Wirklich alle eigenen Texte dieses Kurses löschen?', 'Bu kurstaki tüm metinlerin silinsin mi?'],
    myTextsNone: ['Noch keine eigenen Texte.', 'Henüz kendi metnin yok.'],
    myTextsDeleted: ['Deine Texte dieses Kurses wurden gelöscht (vorher gesichert).', 'Bu kurstaki metinlerin silindi (önce yedeklendi).'],
    resetAlsoTexts: ['Auch meine Texte dieses Kurses löschen', 'Bu kurstaki metinlerimi de sil'],
    resetKeepsTexts: ['Deine eigenen Texte bleiben erhalten, wenn das Kästchen leer ist.', 'Kutu boş kalırsa kendi metinlerin silinmez.'],
    confirmResetTexts: ['Fortschritt UND alle eigenen Texte dieses Kurses löschen?', 'Bu kurstaki ilerleme VE tüm metinlerin silinsin mi?'],
    transferHasTexts: ['Der Code enthält auch deine eigenen Texte aus der Schreibwerkstatt.', 'Kod, yazma atölyesindeki kendi metinlerini de içerir.'],
    writeImportOver: ['Übernommen. Hinweis: Deine eigenen Texte brauchen jetzt mehr Platz als vorgesehen – lösche bei Gelegenheit alte Texte.', 'Aktarıldı. Not: Kendi metinlerin artık öngörülenden fazla yer kaplıyor – fırsat bulunca eski metinleri sil.'],
    loading: ['Lädt …', 'Yükleniyor …'],
    loadRetry: ['Erneut versuchen', 'Tekrar dene'],
    loadFailTitle: ['Konnte nicht geladen werden', 'Yüklenemedi'],
    loadFail: ['Die Inhalte dieses Niveaus kamen nicht an. Prüfe die Verbindung und versuche es noch einmal.', 'Bu seviyenin içerikleri gelmedi. Bağlantını kontrol edip bir kez daha dene.'],
    loadOfflineTitle: ['Du bist offline', 'İnternet bağlantın yok'],
    loadOffline: ['Dieses Niveau ist auf dem Gerät noch nicht gespeichert. Verbinde dich mit dem Internet und tippe auf „Erneut versuchen“.', 'Bu seviye cihazına henüz kaydedilmedi. İnternete bağlan ve “Tekrar dene”ye dokun.'],
    loadFailUpdate: ['Vielleicht gibt es gerade eine neue Version der Seite – dann hilft Neuladen.', 'Sitenin yeni bir sürümü çıkmış olabilir, o zaman sayfayı yenilemek işe yarar.'],
    updateReady: ['Neue Version verfügbar – bitte neu laden.', 'Yeni sürüm hazır, lütfen sayfayı yenile.'],
    loadPartial: ['Einige Inhalte fehlen gerade – die Zahlen sind deshalb unvollständig.', 'Bazı içerikler şu an eksik, bu yüzden sayılar tam değil.'],
    writeLazy: ['{n} Schreibaufgaben · öffnen', '{n} yazma görevi · aç'],
    testSentence: ['Merhaba! Her gün biraz Türkçe öğreniyorum.', 'Guten Tag! Ich lerne jeden Tag ein bisschen Deutsch.']
  };

  /* ================= Speicher ================= */
  /* ---------- Aufgaben-Index: feste ID → Thema/Aufgabe ---------- */
  // Dialoge/Lesetexte als Pseudo-Themen und Aufgaben-Index: js/core/catalog.js
  /* ADR-15: Inhalte je Kurs+Niveau nachladen (js/core/loader.js). Nur Script-Tags einfügen – Fortschritt wird hier nie angefasst. */
  function injectScript(src) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement('script');
      el.src = src;   // dynamisch eingefügt = async; Reihenfolge der Paketdateien ist egal (nur K.add*)
      el.onload = function () { resolve(); };
      el.onerror = function () { if (el.parentNode) el.parentNode.removeChild(el); reject(new Error('load ' + src)); };
      document.head.appendChild(el);
    });
  }
  var PACK_LOADING = {};
  function syncI18nPacks(cid, lang, rerender) {
    if (!DT.i18nPack || !cid) return;
    var avail = DT.i18nPack.availableFor(K, cid, lang);
    var need = avail.filter(function (lk) {
      if (K.packs && K.packs[lk] && K.packs[lk][lang]) return false;
      return !PACK_LOADING[lk + '.' + lang];
    });
    if (!need.length) {
      DT.i18nPack.sync(K, cid, lang);
      EXI = DT.catalog.register(K, window.console); WI = DT.vocab.index(K); poolCache = {};
      if (rerender) render();
      return;
    }
    need.forEach(function (lk) {
      var pid = lk + '.' + lang;
      PACK_LOADING[pid] = true;
      injectScript('js/i18n/' + pid + '.js?v=' + APP_VERSION).then(function () {
        delete PACK_LOADING[pid];
        if (courseId() === cid && uiLang() === lang) {
          DT.i18nPack.sync(K, cid, lang);
          EXI = DT.catalog.register(K, window.console); WI = DT.vocab.index(K); poolCache = {};
          render();
        }
      }, function () { delete PACK_LOADING[pid]; });
    });
  }
  var LOADER = DT.loader.create({
    manifest: function () { return K.manifest; }, version: APP_VERSION, inject: injectScript, timeout: 15000,
    onLoad: function (key) {   // danach: Aufgaben-Index neu, Wort-Index neu, Ablenker-Cache leer
      if (K.loaded) K.loaded[key] = true;
      if (DT.i18nPack && db && db.active && db.profiles && db.profiles[db.active]) {
        syncI18nPacks(courseId(), uiLang(), false);
      }
      EXI = DT.catalog.register(K, window.console); WI = DT.vocab.index(K); poolCache = {};
    }
  });
  var loadErr = {};   // Pakete, deren Laden fehlschlug (nur im Speicher; „Erneut versuchen“ leert die Liste)
  /* ADR-15: geladene Pakete (Kurs+Niveau). Fest in index.html eingebundene Inhaltsdateien gelten als geladen;
   * ohne Manifest bleibt K.loaded leer (= alles gilt als geladen, wie bisher). Nicht geladene Niveaus zählt DT.catalog aus dem Manifest. */
  if (K.manifest) {
    K.loaded = {};
    (function () {
      var st = {};
      Array.prototype.forEach.call(document.querySelectorAll('script[src*="js/content/"]'), function (el) { var m = /js\/content\/([^?#]+)/.exec(el.getAttribute('src') || ''); if (m) st[m[1]] = 1; });
      Object.keys(K.manifest).forEach(function (k) { if (K.manifest[k].files.every(function (f) { return st[f]; })) K.loaded[k] = true; });
      Object.keys(st).forEach(function (f) { LOADER.markLoaded(f); });   // nie doppelt laden (z. B. Rücknahme: Tags wieder in index.html)
    })();
  }
  var EXI = DT.catalog.register(K, window.console);

  /* ---------- Laden, Migrieren, Sichern ----------
   * Grundsatz: Gespeicherter Fortschritt wird NIE gelöscht oder überschrieben, nur ergänzt bzw. umbenannt.
   * Einträge zu Aufgaben, die es (noch) nicht gibt, bleiben erhalten und werden nur nicht gezählt. */
  function rawGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function rawSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  var storageBroken = false, readOnly = false, newerData = false, saveFailed = false, restoredFromBackup = false;
  var db = load();
  // höchstes je von dieser App geschriebenes Schema merken (auch bei neuem/leerem Speicher) – siehe load(): „sehr alter Tab“
  if (!newerData && +(rawGet(DT.storage.KEYS.schemaMax) || 0) < SCHEMA) rawSet(DT.storage.KEYS.schemaMax, String(SCHEMA));
  function emptyDb() { return { v: SCHEMA, app: APP_VERSION, theme: 'system', active: null, profiles: {} }; }
  function load() {
    var raw = rawGet(STORE), d = null, migrated = false;
    if (raw) {
      try { d = JSON.parse(raw); } catch (e) {
        // Beschädigte Daten nie überschreiben, sondern EINMAL beiseitelegen (gleicher Inhalt → keine weitere Kopie)
        var known = rawGet('dt-corrupt');
        if (known !== raw) { if (known) rawSet('dt-corrupt-' + Date.now(), known); rawSet('dt-corrupt', raw); }
        storageBroken = true;
        // Letzte gültige Sicherung verwenden, wenn vorhanden
        var bk = null;
        try { bk = JSON.parse(rawGet(BACKUP) || 'null'); } catch (e2) { bk = null; }
        if (!bk || !bk.profiles) { try { bk = JSON.parse(rawGet(DT.storage.KEYS.backupS2) || 'null'); } catch (e3) { bk = null; } }
        if (bk && bk.profiles) { d = bk; restoredFromBackup = true; storageBroken = false; raw = null; }
      }
    }
    if (!d) {
      for (var i = 0; i < LEGACY_KEYS.length && !d; i++) {
        var old = rawGet(LEGACY_KEYS[i]);
        if (old) { try { d = JSON.parse(old); migrated = true; } catch (e) { /* ignore */ } }
      }
    }
    if (!d || !d.profiles) return emptyDb();
    if ((d.v || 1) > SCHEMA) { newerData = true; return d; }   // Daten einer neueren App-Version: nicht anfassen
    var src = raw || JSON.stringify(d);
    // Sehr alter Tab (ohne newerData-Schutz) hat zurückgestuft (v < höchstes je geschriebenes Schema): Sicherung NICHT
    // überschreiben – sie enthält evtl. die eigenen Texte, die der alte Tab nicht kannte; diese werden unten zurückgeholt.
    var smax = +(rawGet(DT.storage.KEYS.schemaMax) || 0), down = (d.v || 1) < smax, bkW = null;
    if (down) { try { bkW = JSON.parse(rawGet(BACKUP) || 'null'); } catch (eB) { bkW = null; } }
    else if ((d.v || 1) < SCHEMA || d.app !== APP_VERSION) rawSet(BACKUP, src);  // Sicherung vor Änderungen
    // Stand vor der Umstellung auf Schema 3 einmalig dauerhaft aufheben (wird nie überschrieben)
    if ((d.v || 1) < 3 && !rawGet(DT.storage.KEYS.backupS2)) rawSet(DT.storage.KEYS.backupS2, src);
    try { d = DT.storage.migrate(d, DT.time.dayNum(), DT.time.dayKey()).data; } catch (e) {
      // Migration fehlgeschlagen: Rohdaten NICHT überschreiben, App nur lesend
      readOnly = true; if (window.console) console.error('Migration fehlgeschlagen', e);
      try { return JSON.parse(raw || '{}').profiles ? JSON.parse(raw) : emptyDb(); } catch (e2) { return emptyDb(); }
    }
    if (down && bkW) { try { DT.storage.mergeWrites(d, DT.storage.migrate(bkW, DT.time.dayNum(), DT.time.dayKey()).data); } catch (eW) { /* Sicherung unbrauchbar */ } }
    d.app = APP_VERSION;
    if (migrated || raw !== JSON.stringify(d)) rawSet(STORE, JSON.stringify(d));
    return d;
  }
  // Speichern mit Rückmeldung (ADR-1): nie die Schema-Version zurückstufen, Fehler sichtbar machen
  function save() {
    if (readOnly || newerData) return false;
    if (storageBroken && !db.active) return false;
    var ok = false;
    try { ok = DT.storage.save(localStorage, db, APP_VERSION); } catch (e) { ok = false; }
    if (ok) { saveFailed = false; return true; }
    saveFailed = true;
    var b = document.getElementById('save-banner'); if (!b && app) render();
    return false;
  }
  function backupNow() { rawSet(BACKUP, JSON.stringify(db)); }
  // Mehrere Tabs: Änderungen aus einem anderen Tab übernehmen statt sie zu überschreiben
  window.addEventListener('storage', function (e) {
    if (e.key !== STORE || !e.newValue) return;
    try { var d = JSON.parse(e.newValue);
      if (d && d.profiles && (d.v || 1) > SCHEMA) { newerData = true; render(); return; }   // ADR-11/13: alter Tab darf neue Daten nie überschreiben
      if (d && d.profiles && (d.v || 1) <= SCHEMA) {
        // sehr alter Tab hat ohne writes zurückgestuft → eigene Texte aus dem Stand dieses Tabs behalten
        var down = (d.v || 1) < SCHEMA;
        d = DT.storage.migrate(d, DT.time.dayNum(), DT.time.dayKey()).data;
        if (down) DT.storage.mergeWrites(d, db);
        db = d; if (!db.profiles[db.active]) db.active = Object.keys(db.profiles)[0] || null;
        if (wst) wst.last = null;   // Entwurf beim nächsten Speichern erneut prüfen (der andere Tab kann ihn ersetzt haben)
        render(); } } catch (err) { /* ignore */ }
  });
  function askPersist() {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
  }
  function prof() { return db.profiles[db.active]; }
  function courseId() { return prof().course; }
  function course() {
    var p = prof();
    if (p && !K.courses[p.course]) p.course = 'de';   // unbekannter Kurs (z. B. aus einer fremden Datei) → sicherer Standard
    return K.courses[courseId()];
  }
  function uiLang() {
    var u = db && db.uiLang;
    if (u && DT.translator && DT.translator.isSupported(u)) return u;
    if (u === 'de' || u === 'tr' || u === 'en') return u;
    return course().ui;
  }
  function uiIdx() { var l = uiLang(); return l === 'de' ? 0 : (l === 'tr' ? 1 : 2); }
  function prog() {
    var p = prof();
    if (!p.prog) p.prog = {};
    if (!p.prog[p.course]) p.prog[p.course] = {};
    return p.prog[p.course];
  }
  var uiTrQueue = {}, uiTrTimer = null, liveTrBusy = false, liveTrDone = {};
  function scheduleUiTranslate(text, from, to) {
    if (!DT.translator || !text || from === to) return;
    var k = from + '>' + to;
    uiTrQueue[k] = uiTrQueue[k] || [];
    if (uiTrQueue[k].indexOf(text) < 0) uiTrQueue[k].push(text);
    if (uiTrTimer) return;
    uiTrTimer = setTimeout(function () {
      uiTrTimer = null;
      var jobs = uiTrQueue; uiTrQueue = {};
      var ps = Object.keys(jobs).map(function (pk) {
        var parts = pk.split('>');
        return DT.translator.translateBatch(jobs[pk], parts[0], parts[1], false, 4);
      });
      Promise.all(ps).then(function (flags) {
        if (flags.some(Boolean)) render();
      });
    }, 60);
  }
  function t(key, vars) {
    var pair = T[key]; if (!pair) return key;
    var l = uiLang(), s;
    if (l === 'de') s = pair[0];
    else if (l === 'tr') s = pair[1];
    else if (l === 'en') s = (window.CL_EN && window.CL_EN[key]) || pair[0];
    else {
      var hasEn = !!(window.CL_EN && window.CL_EN[key]);
      var base = hasEn ? window.CL_EN[key] : pair[0];
      var from = hasEn ? 'en' : 'de';
      var cached = DT.translator ? DT.translator.getCached(base, from, l) : null;
      if (cached != null) s = cached;
      else { s = base; scheduleUiTranslate(base, from, l); }
    }
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });   // jedes Vorkommen
    return s;
  }
  function liveTranslateView(r) {
    if (!DT.translator || !DT.i18nPack || !db || !db.active || !db.profiles[db.active]) return;
    var cid = courseId(), from = course().ui, to = uiLang();
    if (from === to) return;
    var getTr = DT.translator.getCached;
    // 1. Lehrplan-Untertitel sofort aus Cache anwenden
    DT.i18nPack.applyLiveCurriculumSubs(K, cid, from, to, getTr);
    var missing = [];
    var scopeKey = cid + ':' + from + '>' + to + ':' + (r.page || '') + ':' + (r.a || r.lv || '');
    if (r.page === 'topic' && r.a && K.content[r.a]) {
      DT.i18nPack.applyLiveTopic(K, cid, r.a, from, to, getTr);
      if (!liveTrDone[scopeKey]) missing = DT.i18nPack.collectTopicStrings(K, cid, r.a);
    } else if (r.page === 'words') {
      var lvKey = cid + '-' + String(r.lv || 'A1').toLowerCase();
      var vlist = (K.vocab[lvKey] || []).slice(0, 60);
      DT.i18nPack.applyLiveVocab(vlist, from, to, getTr);
      if (!liveTrDone[scopeKey]) missing = DT.i18nPack.collectVocabStrings(vlist);
    } else if (r.page === 'lessons' || r.page === 'dashboard' || r.page === 'overview') {
      if (!liveTrDone[scopeKey]) missing = DT.i18nPack.collectCurriculumSubs(K, cid);
    }
    missing = missing.filter(function (s) { return s && getTr(s, from, to) == null; });
    if (!missing.length || liveTrDone[scopeKey]) return;
    liveTrDone[scopeKey] = true;
    liveTrBusy = true;
    DT.translator.translateBatch(missing, from, to, true, 4).then(function (changed) {
      liveTrBusy = false;
      if (courseId() === cid && uiLang() === to && changed) {
        if (r.page === 'topic' && r.a) DT.i18nPack.applyLiveTopic(K, cid, r.a, from, to, getTr);
        else if (r.page === 'words') DT.i18nPack.applyLiveVocab((K.vocab[cid + '-' + String(r.lv || 'A1').toLowerCase()] || []).slice(0, 60), from, to, getTr);
        else DT.i18nPack.applyLiveCurriculumSubs(K, cid, from, to, getTr);
        EXI = DT.catalog.register(K, window.console); WI = DT.vocab.index(K); poolCache = {};
        render();
      }
    }, function () { liveTrBusy = false; });
  }

  /* ================= Hilfsfunktionen ================= */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function md(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/_{3,}/g, '<span class="blank"></span>')
      .replace(/\n/g, '<br>');
  }
  function plain(s) { return String(s || '').replace(/\*\*|\*/g, ''); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  // Prozentangabe in der Schreibweise der Oberflächensprache: „42 %“ (de), „%42“ (tr), „42%“ (en)
  function fmtPct(n) { var l = uiLang(); return l === 'tr' ? '%' + n : (l === 'en' ? n + '%' : n + '\u00a0%'); }
  function levelHas(lv) { return sumStats(levelTopics(lv)).n > 0; }
  // ADR-11: Status je Niveau – complete (im Lehrplan freigegeben), building (hat schon Inhalt), planned (sonst)
  function levelComplete(lv) { return (course().complete || []).indexOf(lv) >= 0; }
  function levelBuilding(lv) { return levelHas(lv) && !levelComplete(lv); }
  function buildingBadge(lv) {
    if (!levelBuilding(lv)) return '';
    var l = levelTopics(lv).filter(function (x) { return !x.kind; }), done = l.filter(hasContent).length;
    return ' <span class="badge warn" title="' + esc(t('buildingHint')) + '">🚧 ' + esc(t('building', { a: done, n: l.length })) + '</span>';
  }
  function splitLevels() {
    var live = LEVELS.filter(levelHas), planned = LEVELS.filter(function (lv) { return !levelHas(lv); });
    return { live: live, planned: planned, label: planned.length ? planned[0] + (planned.length > 1 ? '–' + planned[planned.length - 1] : '') : '' };
  }
  var locale = DT.check.locale, isCountable = DT.check.isCountable;   // js/core/check.js
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function shuffleNotIdentity(arr) {
    if (arr.length < 2) return arr.slice();
    var a, tries = 0;
    do { a = shuffle(arr); tries++; } while (tries < 10 && a.every(function (v, i) { return v === arr[i]; }));
    return a;
  }
  function toast(msg) {
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2200);
  }
  /* ---------- Vorlesen: echte deutsche/türkische Stimme wählen, nie eine fremde Stimme ---------- */
  var canSpeak = 'speechSynthesis' in window;
  var voicesCache = [];
  function loadVoices() { try { voicesCache = speechSynthesis.getVoices() || []; } catch (e) { voicesCache = []; } }
  if (canSpeak) {
    loadVoices();
    var onVoices = function () { loadVoices(); if (parseHash().page === 'settings' && db.active) render(); };
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', onVoices); else speechSynthesis.onvoiceschanged = onVoices;
  }
  function vLang(v) { return String(v.lang || '').replace('_', '-').toLowerCase(); }
  function voicesFor(lang) {
    var l = lang.toLowerCase(), pfx = l.slice(0, 2) + '-';
    return voicesCache.filter(function (v) { var x = vLang(v); return x === l || x.indexOf(pfx) === 0 || x === l.slice(0, 2); });
  }
  function voiceScore(v, lang) {
    var n = v.name || '', s = 0;
    if (vLang(v) === lang.toLowerCase()) s += 50;                       // genau tr-TR / de-DE
    if (/natural|neural|premium|enhanced|wavenet|hd/i.test(n)) s += 40; // neuronale, natürlich klingende Stimmen
    if (/google/i.test(n)) s += 25;
    if (/online/i.test(n)) s += 10;
    if (/multilingual/i.test(n)) s -= 30;                               // Mehrsprachige Stimmen haben oft Akzent
    if (/espeak|compact/i.test(n)) s -= 40;                             // roboterhaft
    return s;
  }
  // Geschlecht ist in der Web-Speech-API nicht angegeben → bekannte Stimmennamen (Windows/Edge, Apple, Google)
  var FEMALE = /\b(katja|hedda|amala|louisa|seraphina|elke|gisela|klarissa|maja|tanja|ingrid|anna|petra|helena|marlene|vicki|emel|seda|yelda|filiz|zeynep|aylin)\b/i;
  var MALE = /\b(conrad|stefan|killian|florian|bernd|christoph|kasper|klaus|ralf|markus|yannick|hans|reed|ahmet|tolga|cem|fettah|fahrettin|murat|emre)\b/i;
  function voiceGender(v) { var n = v.name || ''; return FEMALE.test(n) ? 'f' : (MALE.test(n) ? 'm' : ''); }
  function sortedVoices(lang) { return voicesFor(lang).sort(function (a, b) { return voiceScore(b, lang) - voiceScore(a, lang); }); }
  function bestVoice(lang) {
    var list = sortedVoices(lang), pref = db.voices && db.voices[lang], g = db.voiceGender || '';
    if (pref) { var f = list.filter(function (v) { return v.name === pref; })[0]; if (f) return f; }
    if (g) { var byG = list.filter(function (v) { return voiceGender(v) === g; })[0]; if (byG) return byG; }
    return list[0] || null;
  }
  /* ---------- Piper-Audio (Open Source, in GitHub Actions erzeugt: audio/manifest.json) ---------- */
  var AUDIO = null, curAudio = null;
  function loadAudioManifest() {
    if (!window.fetch) return;
    fetch('audio/manifest.json?v=' + APP_VERSION, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        AUDIO = j; var hp = parseHash(), hc = hp.page === 'topic' && K.content[hp.a];
        if (db.active && (['settings', 'legal'].indexOf(hp.page) >= 0 || (hc && isListen(hc) && hp.b !== 'exercises'))) render();
      })
      .catch(function () { /* offline oder lokal geöffnet → Gerätestimme */ });
  }
  function piperVoices(lang2) { return (AUDIO && AUDIO.voices && AUDIO.voices[lang2]) || {}; }
  /* Audio-Schicht (ADR-5): EIN wiederverwendetes <audio>-Element (nötig für Ketten auf iOS),
   * Optionen statt globaler Flags: speak(text, lang, { gender, rate, onEnd, voiceName, chain }) */
  var audioEl = null, seqToken = 0;
  function getAudioEl() { if (!audioEl) { audioEl = new Audio(); audioEl.preload = 'auto'; } return audioEl; }
  function stopAudio() {
    seqToken++;
    try { if (audioEl) { audioEl.onended = null; audioEl.pause(); } if (canSpeak) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  }
  function playUrl(url, o) {
    o = o || {};
    try {
      if (canSpeak) speechSynthesis.cancel();
      var el = getAudioEl();
      el.onended = null; el.pause();
      el.src = url;
      el.playbackRate = o.rate || 1;
      try { el.preservesPitch = true; } catch (e) { /* ältere Browser */ }
      el.onended = o.onEnd || null;
      var p = el.play();
      if (p && p.catch) p.catch(function () { if (o.onFail) o.onFail(); });
    } catch (e) { if (o.onFail) o.onFail(); }
  }
  // Piper-Datei suchen. Reihenfolge: Automatisch → ♀, ♂; Wunschgeschlecht zuerst – fehlt es bei Piper,
  // aber das Gerät hat es, lieber die Gerätestimme als das falsche Geschlecht.
  function piperUrl(text, lang, g) {
    if (!AUDIO) return null;
    var key = plain(text).trim(), pv = piperVoices(lang.slice(0, 2)), order = g === 'm' ? ['male', 'female'] : ['female', 'male'];
    var deviceHasG = g && canSpeak && sortedVoices(lang).some(function (v) { return voiceGender(v) === g; });
    for (var i = 0; i < order.length; i++) {
      if (i > 0 && deviceHasG) break;
      var vk = pv[order[i]], fid = vk && AUDIO.files && AUDIO.files[vk] && AUDIO.files[vk][key];
      if (fid) return 'audio/' + vk + '/' + fid + '.mp3';
    }
    return null;
  }
  // Kann dieser Text gerade vorgelesen werden? (Piper-Datei oder passende Gerätestimme)
  function canPlay(text, lang) {
    lang = lang || course().tts;
    if (piperUrl(text, lang, '')) return true;
    if (!canSpeak) return false;
    if (!voicesCache.length) loadVoices();
    return !voicesCache.length || sortedVoices(lang).length > 0;   // Stimmen noch nicht geladen → optimistisch
  }
  /* Stimme pro Sprecher (ADR-14): Platz → Datei. DT.voices.assign ist dasselbe wie im Werkzeug (tools/extract-texts.js). */
  function slotUrl(text, lang, slot) {
    if (!AUDIO || !slot) return null;
    var vk = piperVoices(lang.slice(0, 2))[slot], fid = vk && AUDIO.files && AUDIO.files[vk] && AUDIO.files[vk][plain(text).trim()];
    return fid ? 'audio/' + vk + '/' + fid + '.mp3' : null;
  }
  function voiceAssign(lines, roleG) {
    var lang2 = course().tts.slice(0, 2);
    return DT.voices.assign(lines, DT.voices.slotsOf(piperVoices(lang2)), (AUDIO && AUDIO.fallback && AUDIO.fallback[lang2]) || [], roleG || '');
  }
  function deviceHas(lang, g) { return !!(g && canSpeak && sortedVoices(lang).some(function (v) { return voiceGender(v) === g; })); }
  // Eine Zeile in der Stimme ihres Sprechers; Ersatzstimme (fb) nur, wenn das Gerät keine passende Stimme hat; fehlt die Datei → bisherige Geschlechter-Logik
  function speakLine(l, a, o) {
    o = o || {}; var m = (a && a.map[l.s]) || {}, lang = course().tts;
    var url = m.slot ? slotUrl(l.t, lang, m.slot) : null;
    if (url && m.fb && deviceHas(lang, l.g)) url = null;
    speak(l.t, lang, { gender: l.g || '', rate: o.rate, chain: o.chain, onEnd: o.onEnd, url: url, auto: o.auto });
  }
  function speak(text, lang, o) {
    o = o || {};
    if (!o.chain) seqToken++;
    var g = o.gender || db.voiceGender || '';
    if (!o.voiceName) {
      var url = o.url || piperUrl(text, lang, g);
      if (url) { playUrl(url, { rate: o.rate, onEnd: o.onEnd, onFail: function () { deviceSpeak(text, lang, o, g); } }); return; }
    }
    deviceSpeak(text, lang, o, g);
  }
  function deviceSpeak(text, lang, o, g, retried) {
    o = o || {};
    if (!canSpeak) { if (!o.auto) noRecording(); return; }
    if (!voicesCache.length) loadVoices();
    var v = o.voiceName ? voicesFor(lang).filter(function (x) { return x.name === o.voiceName; })[0] : null;
    if (!v && g) v = sortedVoices(lang).filter(function (x) { return voiceGender(x) === g; })[0] || null;
    if (!v) v = bestVoice(lang);
    if (!v) {
      if (!voicesCache.length && !retried) { setTimeout(function () { loadVoices(); deviceSpeak(text, lang, o, g, true); }, 700); return; }
      if (!o.auto) noRecording(); return;   // lieber gar nicht vorlesen als mit falscher (z. B. englischer) Stimme
    }
    try {
      if (audioEl) { audioEl.onended = null; audioEl.pause(); }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(plain(text));
      u.voice = v; u.lang = v.lang || lang; u.rate = (o.rate && o.rate < 1) ? 0.65 : 0.92;
      if (o.onEnd) u.onend = o.onEnd;
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }
  function osName() {
    var ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && 'ontouchend' in document)) return 'ios';
    if (/windows/i.test(ua)) return 'windows';
    if (/macintosh|mac os/i.test(ua)) return 'mac';
    return 'other';
  }
  function voiceHelpHtml() {
    var os = osName(), de = uiLang() === 'de';
    var L = de ? 'Türkisch' : 'Almanca';
    var steps = {
      windows: de ? 'Am natürlichsten klingt es in <b>Microsoft Edge</b> (Online-Stimmen, z. B. „Emel“). Oder in Windows: <b>Einstellungen → Zeit und Sprache → Sprache & Region → Sprache hinzufügen → ' + L + '</b> und dabei „Sprachausgabe/Text-to-Speech“ anhaken.'
        : 'En doğal ses <b>Microsoft Edge</b> tarayıcısında (çevrim içi sesler, ör. “Katja”). Ya da Windows’ta: <b>Ayarlar → Saat ve dil → Dil ve bölge → Dil ekle → ' + L + '</b> ve “Metin okuma (Text-to-Speech)” seçeneğini işaretle.',
      android: de ? '<b>Einstellungen → Text-in-Sprache-Ausgabe → Google-Sprachdienste → Sprachdaten installieren → ' + L + '</b>.'
        : '<b>Ayarlar → Metin okuma çıkışı → Google konuşma hizmetleri → Ses verilerini yükle → ' + L + '</b>.',
      ios: de ? '<b>Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → ' + L + '</b> und eine Stimme (am besten „Premium“/„Erweitert“) laden.'
        : '<b>Ayarlar → Erişilebilirlik → Seslendirilen İçerik → Sesler → ' + L + '</b> ve bir ses indir (tercihen “Gelişmiş/Premium”).',
      mac: de ? '<b>Systemeinstellungen → Bedienungshilfen → Gesprochene Inhalte → Systemstimme → Stimmen verwalten → ' + L + '</b>.'
        : '<b>Sistem Ayarları → Erişilebilirlik → Seslendirilen İçerik → Sistem sesi → Sesleri yönet → ' + L + '</b>.',
      other: de ? 'Installiere eine ' + L + '-Stimme in den Sprach-/Vorlese-Einstellungen deines Geräts oder nutze Chrome bzw. Edge.'
        : 'Cihazının dil/sesli okuma ayarlarından bir ' + L + ' sesi yükle ya da Chrome veya Edge kullan.'
    };
    return '<p>' + (de ? 'Auf diesem Gerät ist keine <b>türkische</b> Vorlese-Stimme installiert. Damit die Aussprache stimmt, lese ich nicht mit einer fremden Stimme vor.'
      : 'Bu cihazda <b>Almanca</b> bir okuma sesi yüklü değil. Telaffuz yanlış olmasın diye yabancı bir sesle okumuyorum.') + '</p><p>' + steps[os] + '</p>';
  }
  // Kein Fenster, das aus dem Lernfluss reißt: nur ein kurzer Hinweis, der von selbst verschwindet
  var lastNoRec = 0;
  function noRecording() {
    if (Date.now() - lastNoRec < 5000) return;
    lastNoRec = Date.now(); toast('🔊 ' + t('noRecording'));
  }
  function prettyVoice(key) {   // „tr_TR-fahrettin-medium“ → „Fahrettin“
    var n = (key.split('-')[1] || key).replace(/_/g, ' ');
    return n.charAt(0).toUpperCase() + n.slice(1);
  }
  function voiceSettingsHtml() {
    var lang = course().tts, lang2 = lang.slice(0, 2), list = canSpeak ? sortedVoices(lang) : [], cur = bestVoice(lang);
    var pv = piperVoices(lang2), g = db.voiceGender || '';
    var hasF = !!pv.female || list.some(function (v) { return voiceGender(v) === 'f'; });
    var hasM = !!pv.male || list.some(function (v) { return voiceGender(v) === 'm'; });
    var seg = '<div class="seg" style="margin:4px 0 10px">' + [['', t('voiceAuto')], ['f', '♀ ' + t('female')], ['m', '♂ ' + t('male')]].map(function (x) {
      var dis = (x[0] === 'f' && !hasF) || (x[0] === 'm' && !hasM);
      return '<button data-act="voice-gender" data-v="' + x[0] + '" class="' + (g === x[0] ? 'on' : '') + '"' + (dis ? ' disabled title="' + esc(t('notInstalled')) + '"' : '') + '>' + esc(x[1]) + '</button>';
    }).join('') + '</div>' + ((g === 'f' && !hasF) || (g === 'm' && !hasM) ? '<p class="muted small">' + esc(t('genderMissing')) + '</p>' : '');
    var piper = '';
    if (pv.female || pv.male) {
      var samples = (AUDIO.samples && AUDIO.samples[lang2]) || {};
      piper = '<p class="small" style="margin:6px 0 8px">' + esc(t('piperInfo')) + ' ' +
        ['female', 'male'].filter(function (x) { return pv[x]; }).map(function (x) { return (x === 'female' ? '♀ ' : '♂ ') + esc(prettyVoice(pv[x])); }).join(' · ') + '</p>' +
        (Object.keys(samples).length ? '<div class="btn-row" style="margin-bottom:12px"><span class="small muted">' + esc(t('samples')) + ':</span>' + Object.keys(samples).map(function (k) {
          return '<button class="btn small" data-act="play-sample" data-url="audio/' + esc(samples[k]) + '">▶ ' + esc(prettyVoice(k)) + '</button>';
        }).join('') + '</div>' : '');
    } else {
      piper = '<p class="muted small">' + esc(t('piperMissing')) + '</p>';
    }
    var device;
    if (!canSpeak) device = '<p class="muted small">' + esc(t('noSpeech')) + '</p>';
    else if (!list.length) device = '<p class="muted small">' + esc(t('voiceShort')) + '</p>';
    else device = '<div class="inline-form" style="margin-top:6px">' +
      '<select id="voice-sel" class="input" data-act="voice" style="max-width:420px">' + list.map(function (v, i) {
        var vg = voiceGender(v);
        return '<option value="' + esc(v.name) + '"' + (cur && cur.name === v.name ? ' selected' : '') + '>' + (vg === 'f' ? '♀ ' : vg === 'm' ? '♂ ' : '') + esc(v.name) + (i === 0 ? ' ★' : '') + '</option>';
      }).join('') + '</select><button class="btn" data-act="voice-test">▶ ' + esc(t('test')) + '</button></div>' +
      '<p class="muted small" style="margin-top:8px">' + esc(t('voiceTip')) + '</p>';
    return seg + piper + '<h3 style="margin:14px 0 4px;font-size:.95rem">' + esc(t('deviceVoice')) + '</h3>' + device;
  }
  /* ---------- Sprechen: Spracherkennung (Chrome, Edge, Safari) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var recog = null;
  function startListening(onText, onError) {
    if (!SR) { onError('unsupported'); return; }
    try { if (recog) recog.abort(); } catch (e) { /* ignore */ }
    recog = new SR();
    recog.lang = course().tts; recog.interimResults = false; recog.maxAlternatives = 3;
    var got = false;
    recog.onresult = function (e) {
      got = true;
      var alts = []; for (var i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript);
      onText(alts);
    };
    var failed = false;
    recog.onerror = function (e) { if (!got) { failed = true; onError(e.error || 'error'); } };
    recog.onend = function () { if (!got && !failed) onError('no-speech'); };
    try { if (curAudio) curAudio.pause(); if (canSpeak) speechSynthesis.cancel(); recog.start(); } catch (e) { onError('error'); }
  }
  // Buchstaben, die auf vielen Tastaturen fehlen (z. B. ß/ä auf türkischen, ı/ş/ğ auf deutschen Tastaturen)
  function charBar() {
    return '<div class="charbar" role="group" aria-label="' + esc(t('charsLabel')) + '"><span class="charbar-label">' + esc(t('charsLabel')) + '</span>' +
      course().chars.map(function (ch) { return '<button type="button" data-act="char" data-ch="' + esc(ch) + '" tabindex="-1" aria-label="' + esc(t('charInsert', { c: ch })) + '">' + esc(ch) + '</button>'; }).join('') + '</div>';
  }
  function audioBar(say, secondary) {
    return '<div class="audio-bar"><button class="btn' + (secondary ? '' : ' primary') + ' audio-main" data-act="play-say" data-say="' + esc(say) + '">🔊 ' + esc(t('play')) + '</button>' +
      '<button class="btn" data-act="play-say" data-slow="1" data-say="' + esc(say) + '" title="' + esc(t('slow')) + '">🐢 ' + esc(t('slow')) + '</button></div>';
  }
  function speakBtn(text) {
    if (!canSpeak) return '';
    return '<button class="speak" data-speak="' + esc(plain(text)) + '" title="' + esc(t('listen')) + '" aria-label="' + esc(t('listen')) + '">🔊</button>';
  }
  var FLAGS = {
    de: '<svg class="flag-ico" viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="3" fill="#FFCE00"/><rect width="5" height="2" fill="#DD0000"/><rect width="5" height="1" fill="#000"/></svg>',
    tr: '<svg class="flag-ico" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#E30A17"/><circle cx="10.6" cy="10" r="5" fill="#fff"/><circle cx="11.9" cy="10" r="4" fill="#E30A17"/><polygon fill="#fff" points="13.80,10.00 15.55,9.38 15.60,7.53 16.72,9.00 18.50,8.47 17.45,10.00 18.50,11.53 16.72,11.00 15.60,12.47 15.55,10.62"/></svg>'
  };
  function flag(cid) { return FLAGS[cid] || ''; }
  var LOGO = '<svg class="logo" aria-hidden="true" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#3b5bdb"/><path d="M11 14h26a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H24l-7 6v-6h-6a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" fill="#fff"/><path d="M53 26H30a5 5 0 0 0-5 5v12a5 5 0 0 0 5 5h12l7 6v-6h4a5 5 0 0 0 5-5V31a5 5 0 0 0-5-5z" fill="#fcc419"/><path d="M14 22h18M14 28h12" stroke="#3b5bdb" stroke-width="3" stroke-linecap="round"/><path d="M32 35h18M32 41h12" stroke="#3b5bdb" stroke-width="3" stroke-linecap="round"/></svg>';

  /* ================= Lehrplan-Zugriff ================= */
  function topicsOf(cid) { return DT.catalog.topicsOf(K, cid); }
  function allTopics() { return topicsOf(courseId()); }
  function topicById(id) { return allTopics().filter(function (x) { return x.id === id; })[0]; }
  function exId(topicId, i) { return K.content[topicId].exercises[i].id; }
  function exById(id) {
    var e = EXI[id]; if (!e || !DT.check.isKnownType(e.ex)) return null;   // unbekannter Typ (neuere Inhalte, alter Tab) → Player überspringt
    var tp = topicById(e.topicId);
    if (!tp || !tp.avail) return null;
    return { topic: tp, ex: e.ex, idx: e.idx, id: id };
  }
  // ADR-15: lazy = Thema eines noch nicht geladenen Niveaus (Zahlen aus dem Manifest, ohne Fortschritt); öffnen lädt es nach
  function hasContent(tp) { return !!(tp && (tp.avail || tp.lazy)); }
  function topicStats(tp) {
    var s = { n: 0, c: 0, w: 0, o: 0, first: 0, firstW: 0, answered: 0 };
    if (!tp.avail) { if (tp.lazy) { s.n = s.o = tp.n || 0; } return s; }
    var p = prog();
    tp.data.exercises.forEach(function (ex, i) {
      if (!isCountable(ex)) return;
      var r = p[exId(tp.id, i)]; s.n++;
      if (!r) { s.o++; return; }
      s.answered++;
      if (r.s === 'c') s.c++; else s.w++;
      if (r.f === 'c') s.first++; else s.firstW++;
    });
    return s;
  }
  function sumStats(list) {
    var s = { n: 0, c: 0, w: 0, o: 0, first: 0, firstW: 0, answered: 0, topics: 0, avail: 0 };
    list.forEach(function (tp) {
      var x = topicStats(tp); s.topics++; if (hasContent(tp)) s.avail++;
      ['n', 'c', 'w', 'o', 'first', 'firstW', 'answered'].forEach(function (k) { s[k] += x[k]; });
    });
    return s;
  }
  function levelTopics(lv) { return allTopics().filter(function (x) { return x.level === lv; }); }
  function wrongIds(filterTopic) {
    var p = prog(), out = [];
    allTopics().forEach(function (tp) {
      if (!tp.avail || (filterTopic && tp.id !== filterTopic)) return;
      tp.data.exercises.forEach(function (ex, i) { var id = exId(tp.id, i); if (isCountable(ex) && p[id] && p[id].s === 'w') out.push(id); });
    });
    return out;
  }
  /* „Weiter“: erstes offenes Thema. A1-Aufrüstung P0: Niveaus, die per Zertifikat, Antwort im nächsthöheren Niveau oder
   * Einstufung (mit übersprungenen Themen, ≥ 75 % erledigt) hinter einem liegen, werden übersprungen – so springt „Weiter“
   * nach einer Erweiterung nicht zurück. Wer A1 normal der Reihe nach lernt, behält alle A1-Themen im „Weiter“. Gibt es
   * sonst nichts mehr, kommt wie bisher das erste offene Thema überhaupt. */
  function nextTopic() {
    var list = allTopics().filter(hasContent), rows = focusRows(), o = focusOpts(), past = {}, first = null;
    LEVELS.forEach(function (lv) {
      var why = DT.catalog.levelDone(rows, lv, o);
      past[lv] = why === 'cert' || why === 'next' || (why === 'share' && rows.some(function (r) { return r.level === lv && r.skip; }));
    });
    for (var i = 0; i < list.length; i++) {
      var s = topicStats(list[i]); if (!(s.c < s.n) || isSkipped(list[i].id)) continue;
      if (!first) first = list[i];
      if (!past[list[i].level]) return list[i];
    }
    return first;
  }
  function levelName(lv) { var m = K.levelNames[lv]; return (m && (m[uiLang()] || m.de)) || lv; }

  /* ================= Fortschritt speichern ================= */
  function record(id, ok, given, noSave) {
    var it = EXI[id];
    if (it && !isCountable(it.ex) && !ok) return;   // misslungene Sprechversuche werden nicht gespeichert
    if (typeof given === 'string' && given.length > 120) given = given.slice(0, 120) + '…';   // Speicher schonen
    var p = prog(), r = p[id] || {};
    if (!r.f) r.f = ok ? 'c' : 'w';
    r.s = ok ? 'c' : 'w';
    r.n = (r.n || 0) + 1;
    if (!ok) { r.w = (r.w || 0) + 1; r.a = given; }
    r.t = Date.now();
    p[id] = r;
    var pr = prof(); pr.last = pr.last || {}; pr.last[courseId()] = r.t;   // letzter Lerntag je Kurs
    if (!noSave) save();
  }

  /* ================= Wiederholung (SRS), Tagesziel, Wortschatz ================= */
  var WI = DT.vocab.index(K);               // Wort-Index: { wordId: { w, key, course, level } }
  function today() { return DT.time.dayNum(); }
  function todayKey() { return DT.time.dayKey(); }
  function ensureProfile(p) {               // fehlende Bereiche anlegen (idempotent, löscht nie etwas)
    p.srs = p.srs || { de: {}, tr: {} }; p.srs.de = p.srs.de || {}; p.srs.tr = p.srs.tr || {};
    p.daily = p.daily || { goal: 10, log: {} }; p.daily.log = p.daily.log || {};
    p.skip = p.skip || { de: {}, tr: {} }; p.place = p.place || {}; p.badges = p.badges || {};
    DT.writes.ensure(p);                    // Schema 4: eigene Texte (ADR-13)
    return p;
  }
  var poolCache = {};
  function poolFor(wi) { var k = wi.course + '|' + wi.level; return poolCache[k] || (poolCache[k] = DT.vocab.wordsOf(K, wi.course, wi.level)); }
  function fieldName(id) { var f = (K.wordfields || []).filter(function (x) { return x[0] === id; })[0]; return f ? (f[uiIdx() + 1] || f[1]) : id; }
  function vocabLabels() {
    return { pickQ: t('vqPick'), listenQ: t('vqListen'), revQ: t('vqRev'), typeQ: t('vqType'), wrongIs: t('vqWrongIs'), example: t('example'), articleMissing: t('vqArticle') };
  }
  function hasAudioFor(text) { return !!piperUrl(text, course().tts, ''); }
  /* Eine Antwort speichern: Aufgabe → Fortschritt (+ SRS bei Fehlern), Wort → SRS; immer Tageszähler */
  function recordAnswer(item, ok, given) {
    var p = ensureProfile(prof()), cid = courseId(), d = today();
    if (item.kind === 'word') {
      DT.srs.answer(p, cid, item.word.id, ok, d, 'word');
      p.last = p.last || {}; p.last[cid] = Date.now();
    } else {
      if (!isCountable(item.ex) && !ok) return;
      record(item.id, ok, given, true);
      if (isCountable(item.ex) && (!ok || DT.srs.get(p, cid, item.id))) DT.srs.answer(p, cid, item.id, ok, d, 'ex');
    }
    DT.daily.tick(p, todayKey());
    save();
  }
  /* Abfragemodus eines Wortes je nach Fach */
  function wordQ(wordId) {
    var p = ensureProfile(prof()), e = DT.srs.get(p, courseId(), wordId), wi = WI[wordId];
    var mode = e ? DT.srs.wordMode(e, hasAudioFor(wi.w.t)) : 'pick';
    return 'w:' + wordId + ':' + mode;
  }
  function dueItems(limit) {
    var p = ensureProfile(prof()), cid = courseId();
    return DT.srs.due(p, cid, today(), limit || 30).filter(function (id) { return WI[id] ? WI[id].course === cid : !!exById(id); })
      .map(function (id) { return WI[id] ? wordQ(id) : id; });
  }
  /* ADR-11.2 + A1-Aufrüstung P0: Fokus-Niveau = Niveau des ersten offenen Grammatikthemas, dessen Niveau noch nicht
   * als erledigt gilt (Zertifikat, Antwort im nächsthöheren Niveau oder ≥ 75 % Themen erledigt/übersprungen). Nie gespeichert. */
  function focusRows() {
    return allTopics().filter(function (x) { return hasContent(x) && !x.kind; }).map(function (x) {
      var s = topicStats(x); return { id: x.id, level: x.level, n: s.n, c: s.c, skip: isSkipped(x.id) };
    });
  }
  function focusOpts() {
    var p = ensureProfile(prof()), cid = courseId(), o = { cert: {}, answered: {} };
    LEVELS.forEach(function (lv) { if (DT.badges.certAt(p, cid, lv)) o.cert[lv] = true; });
    // „schon geantwortet“ direkt aus prog (funktioniert auch für noch nicht geladene Niveaus, ADR-15)
    Object.keys(prog()).forEach(function (id) { var m = /^[a-z]{2}-(a1|a2|b1|b2|c1|c2)(?=$|[-.#])/.exec(id); if (m) o.answered[m[1].toUpperCase()] = true; });
    return o;
  }
  function focusLevel() { return DT.catalog.focusLevel(focusRows(), focusOpts()); }
  function wordLevels() {
    return LEVELS.filter(function (lv) {
      var key = DT.catalog.levelKey(courseId(), lv);
      if (!DT.catalog.levelLoaded(K, key)) { var sm = DT.catalog.levelSummary(K, key); return !!(sm && sm.words); }   // ADR-15
      return DT.vocab.wordsOf(K, courseId(), lv).length > 0;
    });
  }
  /* Standard-Niveau der Wortschatzseite: höchstes Niveau mit Wörtern bis zum Fokus-Niveau (sonst A1) */
  function defaultWordLevel() {
    var f = LEVELS.indexOf(focusLevel()), ok = wordLevels().filter(function (lv) { return LEVELS.indexOf(lv) <= f; });
    return ok.length ? ok[ok.length - 1] : 'A1';
  }
  /* lv angegeben: nur dieses Niveau. Ohne lv (Tagesmix): alle Niveaus ≤ Fokus; neue Wörter unterer Niveaus wechseln sich
   * 1:1 mit dem Fokus-Niveau ab (ADR-11.4, A1-Aufrüstung P0: ein erweitertes A1 verdrängt die A2-Wörter nicht) */
  function newWords(field, n, lv) {
    var p = ensureProfile(prof()), cid = courseId(), f = LEVELS.indexOf(focusLevel());
    var lists = (lv ? [lv] : wordLevels().filter(function (x) { return LEVELS.indexOf(x) <= f; })).map(function (l) {
      return DT.vocab.wordsOf(K, cid, l, field).filter(function (w) { return !DT.srs.get(p, cid, w.id); });
    });
    return DT.vocab.mixNew(lists, n);
  }
  /* Lern-Sitzung für neue Wörter: Karte → gleich danach eine leichte Abfrage, am Ende zweite Runde (hören/umgekehrt) */
  function learnQueue(words) {
    var q = [];
    words.forEach(function (w, i) { q.push('card:' + w.id); if (i > 0) q.push('w:' + words[i - 1].id + ':pick'); });
    if (words.length) q.push('w:' + words[words.length - 1].id + ':pick');
    DT.vocab.shuffle(words, DT.vocab.rng(todayKey())).forEach(function (w) { q.push('w:' + w.id + ':' + (hasAudioFor(w.t) ? 'listen' : 'rev')); });
    return q;
  }
  /* 5-Minuten-Tagesmix (ADR-4): fällige Wiederholungen → neue Wörter → offene Aufgaben aus begonnenen Themen */
  function buildMix() {
    var p = ensureProfile(prof()), cid = courseId(), goal = p.daily.goal || 10, q = [];
    var due = dueItems(30).filter(function (id) { return !(EXI[id] && DT.catalog.isHeavy(K, EXI[id].topicId)); }).slice(0, 8); q = q.concat(due);
    var backlog = DT.srs.due(p, cid, today(), 999).length;
    if (backlog <= 30) {
      var nw = newWords(null, DT.daily.newWordLimit(goal));
      nw.forEach(function (w) { q.push('card:' + w.id); q.push('w:' + w.id + ':pick'); });
    }
    var pr = prog(), target = Math.max(12, q.length);
    allTopics().forEach(function (tp) {
      if (q.length >= target || !tp.avail || isSkipped(tp.id) || DT.catalog.isHeavy(K, tp.id)) return;
      var s = topicStats(tp); if (!s.answered) return;                // nur begonnene Themen
      tp.data.exercises.forEach(function (ex) { if (q.length < target && isCountable(ex) && !pr[ex.id] && q.indexOf(ex.id) < 0) q.push(ex.id); });
    });
    return q;
  }
  function isSkipped(topicId) { var p = ensureProfile(prof()); return !!(p.skip[courseId()] || {})[topicId]; }
  function resolveItem(q) {
    if (!q) return null;
    if (q.indexOf('card:') === 0) {
      var wc = WI[q.slice(5)]; if (!wc) return null;
      return { kind: 'card', id: q, word: wc.w, ex: { t: 'card', id: q }, topic: { level: wc.level, title: fieldName(wc.w.topic) } };
    }
    if (q.indexOf('w:') === 0) {
      var parts = q.split(':'), wq = WI[parts[1]]; if (!wq) return null;
      player.gen = player.gen || {};
      var ex = player.gen[q] || (player.gen[q] = DT.vocab.makeQuestion(wq.w, parts[2], poolFor(wq), vocabLabels(), player.key));
      return { kind: 'word', id: q, ex: ex, word: wq.w, topic: { level: wq.level, title: fieldName(wq.w.topic) } };
    }
    var it = exById(q); if (it) it.kind = 'ex';
    return it;
  }

  /* ================= Theme ================= */
  function applyTheme() {
    var th = db.theme || 'system';
    if (th === 'system') th = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', th);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', th === 'dark' ? '#161b24' : '#ffffff');
  }
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onMq = function () { if ((db.theme || 'system') === 'system') { applyTheme(); render(); } };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }
  function currentThemeIsDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }

  /* ================= Router ================= */
  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var r = { page: parts[0] || 'dashboard', a: parts[1], b: parts[2] };
    // ADR-11.3: #/words/<LV>[/feld[/learn|practice]]; alte Links #/words/<feld>[/…] gelten als A1
    if (r.page === 'words' && r.a && LEVELS.indexOf(r.a) >= 0) { r.lv = r.a; r.a = parts[2]; r.b = parts[3]; }
    return r;
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  window.addEventListener('hashchange', function () {
    stopAudio(); render();   // render() sichert vorher den Entwurf (flushDraft) window.scrollTo(0, 0);
    var h = document.querySelector('#main h1');   // Screenreader/Tastatur: neue Seite ansagen
    if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  });

  /* ================= Grundgerüst ================= */
  function shell(active, inner) {
    var c = course(), other = courseId() === 'de' ? K.courses.tr : K.courses.de;
    var wrongN = wrongIds().length;
    var tabs = [
      ['dashboard', '🏠', t('dashboard'), t('tabHome')],
      ['lessons', '📚', t('lessons'), t('lessons')],
      ['words', '📖', t('words'), t('tabWords')],
      ['gaps', '🎯', t('gaps'), t('tabGaps'), wrongN],
      ['overview', '📊', t('overview'), t('tabOverview')],
      ['settings', '⚙️', t('settings'), t('settings')]
    ];
    document.documentElement.lang = uiLang();
    document.documentElement.dir = DT.translator && DT.translator.isRtl(uiLang()) ? 'rtl' : 'ltr';
    document.title = c.label + ' · ClearLang';
    return '' +
      '<a class="skip-link" href="#main" data-act="skip-main">' + esc(t('skipToContent')) + '</a>' +
      '<header class="topbar"><div class="topbar-inner">' +
        '<div class="toprow">' +
          '<a class="brand" href="#/dashboard">' + LOGO + '<span>' + esc(c.label) + '<small>ClearLang</small></span></a>' +
          '<span class="spacer"></span>' +
          '<button class="pill-btn" data-act="toggle-course" title="' + esc(t('courseToggle')) + ' → ' + esc(other.label) + '">' +
            '<span aria-hidden="true">⇄</span>' + flag(other.id) + '<span class="pb-label">' + esc(other.label) + '</span></button>' +
          '<a class="icon-btn only-mobile" href="#/settings" aria-label="' + esc(t('settings')) + '"' + (active === 'settings' ? ' aria-current="page"' : '') + '>⚙️</a>' +
          '<button class="icon-btn" data-act="toggle-theme" title="' + esc(t('themeToggle')) + '" aria-label="' + esc(t('themeToggle')) + '">' + (currentThemeIsDark() ? '☀️' : '🌙') + '</button>' +
        '</div>' +
        '<nav class="tabs" aria-label="' + esc(t('navLabel')) + '">' + tabs.map(function (x) {
          return '<a class="tab tab-' + x[0] + (x[0] === active ? ' active' : '') + '" href="#/' + x[0] + '"' + (x[0] === active ? ' aria-current="page"' : '') + '><span aria-hidden="true">' + x[1] + '</span>' +
            '<span class="t-long">' + esc(x[2]) + '</span><span class="t-short">' + esc(x[3]) + '</span>' + (x[4] ? ' <span class="badge primary">' + x[4] + '</span>' : '') + '</a>';
        }).join('') + '</nav>' +
      '</div></header>' +
      (restoredFromBackup ? '<div class="save-banner info" role="status">🛟 ' + esc(t('bannerRestored')) + ' <button class="btn small" data-act="dismiss-restored">OK</button></div>' : '') +
      (storageBroken ? '<div class="save-banner" role="alert">⚠️ ' + esc(t('bannerCorrupt')) + '</div>' : '') +
      ((saveFailed || readOnly || newerData) ? '<div id="save-banner" class="save-banner" role="alert">⚠️ ' + esc(t(newerData ? 'bannerNewer' : (readOnly ? 'bannerReadOnly' : 'bannerSaveFail'))) +
        (newerData ? ' <button class="btn small" onclick="location.reload()">' + esc(t('reload')) + '</button>' : ' <button class="btn small" data-act="export">' + esc(t('exportBtn')) + '</button>') + '</div>' : '') +
      (swUpdated ? updateBanner() : '') +
      (partialMissing() ? '<div class="save-banner info" role="status">⚠️ ' + esc(t('loadPartial')) + ' <button class="btn small" data-act="retry-load">' + esc(t('loadRetry')) + '</button></div>' : '') +
      '<main id="main">' + (liveTrBusy ? '<div class="tr-status" role="status">🌐 ' + esc(DT.translator ? DT.translator.langName(uiLang()) : uiLang()) + ' …</div>' : '') + inner + '</main>' +
      '<footer class="foot">' + esc(t('footer')) + '<br><span>© 2026 Sinan Demir · ' + esc(t('rights')) + ' · <a href="#/legal">' + esc(t('legal')) + '</a></span></footer>';
  }

  /* ================= Onboarding ================= */
  var obChoice = 'de', obName = '';
  var obUi = DT.translator ? DT.translator.detectBrowserLang() : 'de';
  var OB_TXT = {
    de: {
      sub: 'Kostenlos Sprachen lernen – klar erklärt, A1 bis C2',
      langLabel: 'Deine Sprache (Ausgangssprache)',
      courseQ: 'Welche Sprache möchtest du lernen?',
      cDe: 'Deutsch lernen', cDeSub: 'A1 → C2 · Erklärungen in deiner Sprache',
      cTr: 'Türkisch lernen', cTrSub: 'A1 → C2 · Erklärungen in deiner Sprache',
      soon: 'Alle Erklärungen & Fragen werden automatisch in deiner Sprache angezeigt (Zielwörter & Audio bleiben original). Englisch als Lernkurs folgt!',
      nameLabel: 'Name', opt: '(optional)',
      start0: 'Bei null anfangen →',
      startP: '🧭 Ich kann schon etwas',
      placeHint: 'Ein kurzer Test zeigt, wo du einsteigst.',
      otherTitle: '📲 Schon auf einem anderen Gerät gelernt?',
      otherHint: 'Hol dir deinen Fortschritt per QR-Code hierher.',
      scan: '📷 QR-Code scannen',
      local: 'Dein Fortschritt bleibt in diesem Browser – ohne Konto, ohne Werbung.'
    },
    tr: {
      sub: 'Ücretsiz dil öğren – anlaşılır açıklamalarla, A1’den C2’ye',
      langLabel: 'Senin dilin (Ana dil / Açıklama dili)',
      courseQ: 'Hangi dili öğrenmek istiyorsun?',
      cDe: 'Almanca öğren', cDeSub: 'A1 → C2 · Açıklamalar kendi dilinde',
      cTr: 'Türkçe öğren', cTrSub: 'A1 → C2 · Açıklamalar kendi dilinde',
      soon: 'Tüm açıklamalar ve sorular seçtiğin dilde gösterilir (hedef kelimeler ve sesler orijinal kalır). İngilizce kursu yakında!',
      nameLabel: 'İsim', opt: '(isteğe bağlı)',
      start0: 'Sıfırdan başla →',
      startP: '🧭 Biraz biliyorum',
      placeHint: 'Kısa bir test nereden başlayacağını gösterir.',
      otherTitle: '📲 Başka bir cihazda öğrenmeye başladın mı?',
      otherHint: 'İlerlemeni QR kodla buraya al.',
      scan: '📷 QR kodu tara',
      local: 'İlerlemen bu tarayıcıda saklanır – hesap yok, reklam yok.'
    },
    en: {
      sub: 'Free language learning – clear explanations, A1 to C2',
      langLabel: 'Your native language (Explanations & UI)',
      courseQ: 'Which language do you want to learn?',
      cDe: 'Learn German', cDeSub: 'A1 → C2 · Explanations in your language',
      cTr: 'Learn Turkish', cTrSub: 'A1 → C2 · Explanations in your language',
      soon: 'All explanations & questions adapt to your language while target words and audio stay authentic. English course coming soon!',
      nameLabel: 'Name', opt: '(optional)',
      start0: 'Start from scratch →',
      startP: '🧭 I already know some',
      placeHint: 'A short placement test shows where to begin.',
      otherTitle: '📲 Already learning on another device?',
      otherHint: 'Bring your progress here via QR code.',
      scan: '📷 Scan QR code',
      local: 'Your progress stays in this browser – no account, no ads.'
    }
  };
  function obText(lang) {
    if (OB_TXT[lang]) return OB_TXT[lang];
    var base = OB_TXT.en, out = {}, missing = [];
    Object.keys(base).forEach(function (k) {
      var c = DT.translator ? DT.translator.getCached(base[k], 'en', lang) : null;
      if (c != null) out[k] = c;
      else { out[k] = base[k]; missing.push(base[k]); }
    });
    if (missing.length && DT.translator) {
      DT.translator.translateBatch(missing, 'en', lang, false, 4).then(function (changed) {
        if (changed && obUi === lang && (!db.active || !db.profiles[db.active])) {
          app.innerHTML = viewOnboarding();
        }
      });
    }
    return out;
  }
  function viewOnboarding() {
    var tx = obText(obUi);
    document.documentElement.lang = obUi;
    document.documentElement.dir = DT.translator && DT.translator.isRtl(obUi) ? 'rtl' : 'ltr';
    var langOpts = (DT.translator ? DT.translator.LANGS : [{ code: 'de', name: 'Deutsch' }, { code: 'tr', name: 'Türkçe' }, { code: 'en', name: 'English' }]).map(function (l) {
      return '<option value="' + l.code + '"' + (obUi === l.code ? ' selected' : '') + '>' + esc(l.name) + '</option>';
    }).join('');
    var langPicker = '<label for="ob-ui-select" class="muted small" style="display:block;margin-bottom:4px">🌐 ' + esc(tx.langLabel) + '</label>' +
      '<select id="ob-ui-select" class="input lang-select" data-act="ob-ui-select">' + langOpts + '</select>';
    var cards = ['de', 'tr'].map(function (cid) {
      return '<button class="course-card' + (obChoice === cid ? ' selected' : '') + '" data-act="ob-choose" data-c="' + cid + '">' +
        '<span class="flag">' + flag(cid) + '</span><b>' + esc(cid === 'de' ? tx.cDe : tx.cTr) + '</b>' +
        '<span class="muted">' + esc(cid === 'de' ? tx.cDeSub : tx.cTrSub) + '</span></button>';
    }).join('');
    return (storageBroken ? '<div class="save-banner" role="alert">⚠️ Der gespeicherte Lernstand war beschädigt und es gab keine Sicherung. Eine Kopie bleibt aufbewahrt (dt-corrupt). <button class="btn small" data-act="export-corrupt">⬇ Kopie herunterladen</button></div>' : '') +
      '<main><div class="onboard">' + LOGO +
      '<h1>ClearLang</h1><p class="muted">' + esc(tx.sub) + '</p>' +
      langPicker + obInstallBanner() +
      '<p class="muted small" style="margin:6px 0 8px">' + esc(tx.courseQ) + '</p>' +
      '<div class="course-cards">' + cards + '</div>' +
      '<p class="muted small" style="margin:-4px 0 14px">' + esc(tx.soon) + '</p>' +
      '<div class="field"><label for="ob-name">' + esc(tx.nameLabel) + ' <span class="muted">' + esc(tx.opt) + '</span></label>' +
      '<input id="ob-name" class="input" maxlength="30" autocomplete="nickname" value="' + esc(obName) + '"></div>' +
      '<div class="ob-start"><button class="btn primary big" data-act="ob-start">' + esc(tx.start0) + '</button>' +
      '<button class="btn big" data-act="ob-start" data-place="1">' + esc(tx.startP) + '</button>' +
      '<span class="muted small">' + esc(tx.placeHint) + '</span></div>' +
      '<p style="margin-top:22px"><b>' + esc(tx.otherTitle) + '</b><br>' +
      '<span class="muted small">' + esc(tx.otherHint) + '</span></p>' +
      '<button class="btn big" data-act="ob-scan">' + esc(tx.scan) + '</button>' +
      '<p class="muted small" style="margin-top:18px">' + esc(tx.local) + '</p>' +
      '<p class="muted small"><a href="#/legal/de">Rechtliches & Datenschutz</a> · <a href="#/legal/tr">Yasal bilgiler ve gizlilik</a><br>© 2026 Sinan Demir</p>' +
      '</div></main>';
  }
  function createProfile(name, cid) {
    var id = 'p' + Date.now().toString(36);
    db.profiles[id] = { id: id, name: (name || '').trim(), course: cid, prog: { de: {}, tr: {} }, writes: { de: {}, tr: {} }, created: Date.now() };
    db.uiLang = obUi;
    db.active = id; save(); askPersist();
  }

  /* ================= Maskottchen „Lingo“ ================= */
  function lastLearned() {
    var pr = prof(), ts = (pr.last && pr.last[courseId()]) || 0;
    if (!ts) { var p = prog(); Object.keys(p).forEach(function (k) { if (p[k] && p[k].t > ts) ts = p[k].t; }); }
    return ts || null;
  }
  function daysSince(ts) {
    var a = new Date(ts), b = new Date();
    var d0 = new Date(a.getFullYear(), a.getMonth(), a.getDate()), d1 = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.max(0, Math.round((d1 - d0) / 86400000));   // Kalendertage (sommerzeitfest)
  }
  function mascotSvg(mood) {
    var B = '#4263eb', eyes, mouth, extra = '', arm;
    if (mood === 'happy') {
      eyes = '<path d="M37 50q8-10 16 0M65 50q8-10 16 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>';
      mouth = '<path d="M46 62q13 16 26 0z" fill="#fff"/><path d="M52 68q7 5 14 0" fill="#ff8fab"/>';
      extra = '<ellipse cx="34" cy="62" rx="6" ry="4" fill="#ff8fab" opacity=".6"/><ellipse cx="84" cy="62" rx="6" ry="4" fill="#ff8fab" opacity=".6"/>' +
        '<path d="M88 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fcc419"/><path d="M12 30l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#fcc419"/>';
      // Arm nach oben + gelbe Hand mit Daumen hoch 👍
      arm = '<path d="M98 66L110 52" stroke="' + B + '" stroke-width="10" stroke-linecap="round"/>' +
        '<g stroke="#d9480f" stroke-width="2" stroke-linejoin="round"><rect x="104" y="17" width="9" height="22" rx="4.5" fill="#fcc419"/>' +
        '<rect x="100" y="33" width="22" height="19" rx="6" fill="#fcc419"/></g>' +
        '<path d="M108 39.5h12M108 45.5h12" stroke="#d9480f" stroke-width="1.8" stroke-linecap="round"/>';
    } else if (mood === 'sad') {
      eyes = '<circle cx="45" cy="50" r="8" fill="#fff"/><circle cx="73" cy="50" r="8" fill="#fff"/><circle cx="45" cy="53" r="4" fill="#1b1f2a"/><circle cx="73" cy="53" r="4" fill="#1b1f2a"/>' +
        '<path d="M36 40l14-5M82 40l-14-5" stroke="#1b1f2a" stroke-width="3.5" stroke-linecap="round"/>';
      mouth = '<path d="M49 74q10-9 20 0" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
      extra = '<path d="M80 58q5 8 0 11q-5-3 0-11z" fill="#74c0fc"/>';
      arm = '';   // ohne Arm
    } else {
      eyes = '<circle cx="45" cy="48" r="8" fill="#fff"/><circle cx="73" cy="48" r="8" fill="#fff"/><circle cx="46" cy="49" r="4" fill="#1b1f2a"/><circle cx="74" cy="49" r="4" fill="#1b1f2a"/>';
      mouth = '<path d="M50 67q9 4 18 0" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
      arm = '';   // ohne Arm
    }
    return '<svg class="mascot ' + mood + '" viewBox="0 0 128 120" role="img" aria-label="Lingo">' +
      '<ellipse cx="60" cy="112" rx="34" ry="5" fill="currentColor" opacity=".12"/>' +
      '<g class="m-body">' + arm +
      '<path d="M34 84L27 104L52 86Z" fill="' + B + '"/><rect x="16" y="20" width="86" height="68" rx="24" fill="' + B + '"/>' +
      '<rect x="22" y="24" width="40" height="10" rx="5" fill="#fff" opacity=".18"/>' + eyes + mouth + extra + '</g></svg>';
  }
  function mascotCard() {
    var ts = lastLearned(), mood, msg;
    if (!ts) { mood = 'neutral'; msg = t('mascotNew'); }
    else {
      var d = daysSince(ts);
      if (d === 0) { mood = 'happy'; msg = DT.daily.progress(ensureProfile(prof()), todayKey()).reached ? t('mascotGoal') : t('mascotToday'); }
      else if (d === 1) { mood = 'happy'; msg = t('mascotYesterday'); }
      else if (d <= 5) { mood = 'neutral'; msg = t('mascotDays', { n: d }); }
      else { mood = 'sad'; msg = t('mascotSad', { n: d }); }
    }
    var when = ts ? '<span class="muted small">' + esc(t('lastLearned')) + ': ' + new Date(ts).toLocaleDateString(locale(uiLang()), { weekday: 'long', day: 'numeric', month: 'long' }) + '</span>' : '';
    return '<div class="card mascot-card">' + mascotSvg(mood) + '<div class="m-bubble"><b>' + esc(msg) + '</b>' + when + '</div></div>';
  }

  /* ================= Dashboard ================= */
  function levelRow(lv, linkBase) {
    var list = levelTopics(lv), s = sumStats(list);
    var has = s.n > 0, p = pct(s.c, s.n), sk = skippedOpenCount(list);
    return '<a class="level-row' + (has ? '' : ' disabled') + '" href="#/lessons/' + lv + '" style="color:inherit;text-decoration:none">' +
      '<span class="lvl lvl-' + lv + '">' + lv + '</span>' +
      '<div><div class="lr-title"><span>' + esc(levelName(lv)) + buildingBadge(lv) + '</span><span class="muted small">' +
        (has ? s.c + ' / ' + s.n + ' ' + esc(t('tasks')) + (sk ? ' · ' + esc(t('skippedPct', { p: pct(sk, s.n) })) : '') : esc(t('comingSoon'))) + '</span></div>' +
        '<div class="bar"><span class="fill-' + lv + '" style="width:' + p + '%"></span>' + (sk ? '<span class="skip" style="width:' + pct(sk, s.n) + '%"></span>' : '') + '</div></div>' +
      '<span class="pct">' + (has ? fmtPct(p) : '–') + '</span></a>';
  }
  function viewDashboard() {
    checkBadges();
    var p = prof(), all = allTopics(), s = sumStats(all), wrongN = wrongIds().length;
    var nt = nextTopic();
    var cont;
    if (nt) {
      var ns = topicStats(nt);
      cont = '<div class="card continue-card"><div><span class="lvl lvl-' + nt.level + '">' + nt.level + '</span> ' +
        '<span class="muted small">' + esc(ns.answered ? t('continueLearning') : t('startHere')) + '</span>' +
        '<h2>' + esc(nt.title) + '</h2><div class="muted">' + esc(nt.sub) + '</div></div>' +
        '<div class="cont-actions"><a class="btn primary" href="#/topic/' + nt.id + '/' + (ns.answered ? 'exercises' : 'learn') + '">' + esc(ns.answered ? t('continueLearning') : t('start')) + ' →</a>' +
        (!s.answered && !ensureProfile(p).place[courseId()] ? '<a class="text-link" href="#/placement">🧭 ' + esc(t('placeOfferLink')) + '</a>' : '') + '</div></div>';
    } else {
      cont = '<div class="card continue-card"><div><h2>🏆</h2><p>' + esc(t('allDone')) + '</p></div></div>';
    }
    var sld = splitLevels();
    var levels = sld.live.map(function (lv) { return levelRow(lv); }).join('') +
      (sld.planned.length ? '<a class="level-row disabled" href="#/lessons" style="color:inherit;text-decoration:none"><span class="lvl lvl-planned">' + esc(sld.label) + '</span><div><div class="lr-title"><span class="muted">' + esc(t('plannedLevels')) + '</span></div></div><span class="pct">–</span></a>' : '');

    // Problemstellen (Top 3)
    var probs = all.filter(function (x) { return x.avail; }).map(function (x) { var st = topicStats(x); return { tp: x, st: st, rate: st.answered ? st.firstW / st.answered : 0 }; })
      .filter(function (x) { return x.st.firstW > 0; }).sort(function (a, b) { return b.rate - a.rate; }).slice(0, 3);
    var probHtml = probs.length ? '<div class="card section"><div class="section-head"><h2>' + esc(t('problemAreas')) + '</h2><a href="#/gaps">' + esc(t('gaps')) + ' →</a></div>' +
      probs.map(function (x) {
        return '<div class="problem"><a href="#/topic/' + x.tp.id + '/review">' + esc(x.tp.title) + ' <span class="muted small">· ' + x.tp.level + '</span></a>' +
          '<div class="bar thin"><span class="fill" style="width:' + Math.round(x.rate * 100) + '%"></span></div><span class="small" style="text-align:right">' + fmtPct(Math.round(x.rate * 100)) + '</span></div>';
      }).join('') + '</div>' : '';

    return '<div class="hero"><div><h1>' + esc(t('hello')) + (p.name ? ', ' + esc(p.name) : '') + ' 👋</h1></div></div>' +
      '<div class="section">' + mascotCard() + '</div>' +
      installHint() + '<div class="section">' + cont + '</div>' +
      '<div class="section">' + dailyCard(!!nt) + '</div>' +

      (!s.answered ? '' : '<div class="grid grid-3 section">' +
        '<div class="card stat"><span class="num">' + s.c + '<span class="muted" style="font-size:1rem"> / ' + s.n + '</span></span><span class="lbl">' + esc(t('tasks')) + ' ' + esc(t('solved')) + '</span></div>' +
        '<div class="card stat"><span class="num">' + (s.answered ? fmtPct(pct(s.first, s.answered)) + '' : '–') + '</span><span class="lbl">' + esc(t('accuracy')) + '</span></div>' +
        '<a class="card stat" href="#/gaps" style="color:inherit;text-decoration:none"><span class="num" style="color:' + (wrongN ? 'var(--primary)' : 'var(--ok)') + '">' + wrongN + '</span><span class="lbl">' + esc(t('openMistakes')) + ' →</span></a>' +
      '</div>') +
      badgesStrip() +
      '<div class="card section"><div class="section-head"><h2>' + esc(t('levelProgress')) + '</h2><span class="muted small">' + esc(t('totalProgress', { lv: sld.live.join(', ') })) + ': <b>' + fmtPct(pct(s.c, s.n)) + '</b></span></div>' + levels + '</div>' +
      skillsCard(skillsLevel(sld.live)) +
      writeCounterHtml() +
      probHtml +
      (s.answered ? '<div class="card section transfer-dash"><p><b>📱⇄💻 ' + esc(t('dashTransfer')) + '</b></p>' +
        '<div class="btn-row"><button class="btn primary big" data-act="transfer-make" data-out="transfer-out-dash">' + esc(t('transferMake')) + '</button>' +
        '<a class="btn" href="#/qr">🔳 ' + esc(t('qrShowBtn')) + '</a><a class="btn" href="#/scan">📷 ' + esc(t('qrScanBtn')) + '</a>' +
        '<a class="btn" href="#/settings">' + esc(t('transferHelp')) + '</a></div><div id="transfer-out-dash" aria-live="polite"></div></div>' : '');
  }

  /* ================= Lektionen ================= */
  function topicCard(tp) {
    var s = topicStats(tp);
    if (!hasContent(tp)) {
      return '<div class="topic-card planned"><span class="tc-num">' + tp.level + ' · ' + tp.num + '</span><span class="tc-title">' + esc(tp.title) + '</span>' +
        '<span class="tc-sub">' + esc(tp.sub) + '</span><div class="tc-foot"><span class="badge">' + esc(t('planned')) + '</span></div></div>';
    }
    var badge = isSkipped(tp.id) && s.c < s.n ? '<span class="badge">⏭ ' + esc(t('skippedBadge')) + '</span>'
      : s.answered === 0 ? '<span class="badge primary">' + esc(t('newBadge')) + '</span>'
      : (s.c === s.n ? '<span class="badge ok">✓ ' + esc(t('doneBadge')) + '</span>'
      : (s.w ? '<span class="badge bad">' + s.w + ' ' + esc(t('mistakesBadge')) + '</span>' : ''));
    return '<a class="topic-card" href="#/topic/' + tp.id + '/' + (s.answered ? 'exercises' : 'learn') + '">' +
      '<span class="tc-num">' + tp.level + ' · ' + tp.num + '</span><span class="tc-title">' + esc(tp.title) + '</span>' +
      '<span class="tc-sub">' + esc(tp.sub) + '</span>' +
      '<div class="bar thin"><span class="ok" style="width:' + pct(s.c, s.n) + '%"></span><span class="bad" style="width:' + pct(s.w, s.n) + '%"></span></div>' +
      '<div class="tc-foot"><span>' + s.c + ' / ' + s.n + ' ' + esc(t('correct')) + '</span>' + badge + '</div></a>';
  }
  function lessonSection(lv) {
    var list = levelTopics(lv), s = sumStats(list);
    return '<section class="level-section" id="lv-' + lv + '"><div class="level-head"><span class="lvl lvl-' + lv + '">' + lv + '</span><h2>' + esc(levelName(lv)) + buildingBadge(lv) + '</h2>' +
      (s.n ? '<div class="bar"><span class="fill-' + lv + '" style="width:' + pct(s.c, s.n) + '%"></span>' + (skippedOpenCount(list) ? '<span class="skip" style="width:' + pct(skippedOpenCount(list), s.n) + '%"></span>' : '') + '</div><b>' + fmtPct(pct(s.c, s.n)) + '</b>' : '<span class="badge">' + esc(t('comingSoon')) + '</span>') +
      '</div>' + extNote(lv, 'ex') + '<div class="topic-grid">' + list.filter(function (x) { return !x.kind; }).map(topicCard).join('') + '</div>' +
      (list.some(function (x) { return x.kind === 'dialog'; }) ? '<h3 class="sub-head">💬 ' + esc(t('dialogsTitle')) + '</h3><div class="topic-grid">' + list.filter(function (x) { return x.kind === 'dialog'; }).map(topicCard).join('') + '</div>' : '') +
      (list.some(function (x) { return x.kind === 'text'; }) ? '<h3 class="sub-head">📄 ' + esc(t('textsTitle')) + '</h3><div class="topic-grid">' + list.filter(function (x) { return x.kind === 'text'; }).map(topicCard).join('') + '</div>' : '') +
      writeSection(lv) + '</section>';
  }
  // Reiterwahl nur flüchtig (sessionStorage, eigener dt-ui-Schlüssel) – nie in dt-data
  function uiTabKey() { return 'dt-ui-lessons-tab-' + courseId(); }
  function rememberTab(lv) { try { if (LEVELS.indexOf(lv) >= 0) sessionStorage.setItem(uiTabKey(), lv); } catch (e) { /* ignore */ } }
  function recallTab() { try { var v = sessionStorage.getItem(uiTabKey()); return LEVELS.indexOf(v) >= 0 ? v : ''; } catch (e) { return ''; } }
  function levelTabs(sel) {
    return '<div class="lv-tabs" role="tablist" aria-label="' + esc(t('levelTabsLabel')) + '">' + LEVELS.map(function (lv) {
      var s = sumStats(levelTopics(lv)), has = s.n > 0, p = pct(s.c, s.n), done = has && s.c >= s.n;
      var info = !has ? '' : done ? ' ✓' : ' · ' + fmtPct(p);
      var tip = !has ? t('levelTabSoon') : done ? t('levelTabDone') : fmtPct(p);
      return '<button type="button" role="tab" class="lv-tab' + (has ? '' : ' soon') + (lv === sel ? ' on' : '') + '" id="lvtab-' + lv + '" data-act="lv-tab" data-lv="' + lv + '" aria-selected="' + (lv === sel) + '" aria-controls="lv-panel" tabindex="' + (lv === sel ? 0 : -1) + '" title="' + esc(tip) + '">' +
        '<span class="lv-tab-n">' + lv + '</span><span class="lv-tab-p">' + info.replace(/^ · /, '') + '</span><span class="sr-only"> ' + esc(tip) + '</span></button>';
    }).join('') + '</div>';
  }
  function showLevelTab(lv, focusTab) {
    var panel = document.getElementById('lv-panel'); if (!panel || LEVELS.indexOf(lv) < 0) return;
    rememberTab(lv);
    panel.innerHTML = lessonSection(lv); panel.setAttribute('aria-labelledby', 'lvtab-' + lv);
    [].forEach.call(document.querySelectorAll('.lv-tab'), function (b) {
      var on = b.getAttribute('data-lv') === lv; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      if (on) { if (focusTab) b.focus(); try { b.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* ignore */ } }
    });
    try { history.replaceState(null, '', '#/lessons/' + lv); } catch (e) { /* ignore */ }   // Deep-Link bleibt aktuell, ohne neuen Render
  }
  function viewLessons(hashLevel) {
    var sel = LEVELS.indexOf(hashLevel) >= 0 ? hashLevel : (recallTab() || focusLevel());
    if (LEVELS.indexOf(sel) < 0) sel = LEVELS[0];
    rememberTab(sel);
    return '<h1>' + esc(t('lessons')) + '</h1><p class="muted">' + flag(courseId()) + ' ' + esc(course().label) + ' · ' + esc(course().sublabel) +
      ' · <a href="#/placement">🧭 ' + esc(t('placeTitle')) + '</a></p>' + levelTabs(sel) +
      '<div id="lv-panel" role="tabpanel" aria-labelledby="lvtab-' + sel + '">' + lessonSection(sel) + '</div>';
  }

  /* ================= Thema: Erklärung ================= */
  function renderDialog(tp) {
    var d = tp.data.dialog, tgt = course().target, dls = DT.catalog.dialogLines(d), role = DT.catalog.hasRole(d), first = dls.length ? dls[0].s : '';
    var lines = dls.map(function (l, i) {
      return '<div class="dl-line ' + (l.me || l.s !== first ? 'dl-b' : 'dl-a') + (l.me ? ' dl-me' : '') + ' g-' + (l.g || 'x') + '" data-line="' + i + '">' +
        (role ? '<button class="speak" data-act="dl-line" data-line="' + i + '" aria-label="' + esc(t('listen')) + '">🔊</button>'   // Rollenspiel: Stimme pro Sprecher
          : '<button class="speak" data-act="play-say" data-say="' + esc(plain(l.t)) + '" data-g="' + (l.g || '') + '" aria-label="' + esc(t('listen')) + '">🔊</button>') +
        '<div class="dl-body"><span class="dl-who" lang="' + tgt + '">' + esc(l.s) + '</span><div class="tgt" lang="' + tgt + '">' + md(l.t) + '</div><div class="nat">' + md(l.n) + '</div></div></div>';
    }).join('');
    return '<div class="card dialog' + (dialogShowTr ? ' show-tr' : '') + '">' +
      '<div class="btn-row" style="margin-bottom:14px"><button class="btn primary" data-act="dl-play">▶ ' + esc(t('playDialog')) + '</button>' +
      '<button class="btn" data-act="dl-play" data-slow="1">🐢 ' + esc(t('slow')) + '</button>' +
      '<button class="btn" data-act="dl-tr" aria-pressed="' + dialogShowTr + '">🌐 ' + esc(t('translation')) + '</button></div>' +
      '<p class="muted small">' + esc(t('dialogTip')) + '</p>' + (role ? '<p class="muted small">🎭 ' + esc(t('roleTip', { r: d.role })) + '</p>' : '') +
      '<div class="dl-lines">' + lines + '</div>' +
      '<div class="btn-row" style="margin-top:18px"><a class="btn primary" href="#/topic/' + tp.id + '/exercises">' + esc(t('toQuestions')) + '</a></div></div>';
  }
  var dialogShowTr = false;
  function playDialog(tp, slow) {
    var d = tp.data.dialog, my = ++seqToken, i = 0, dls = DT.catalog.dialogLines(d), va = voiceAssign(dls, d.roleG);
    function step() {
      if (my !== seqToken) return;
      document.querySelectorAll('.dl-line.playing').forEach(function (x) { x.classList.remove('playing'); });
      if (i >= dls.length) return;
      var el = document.querySelector('.dl-line[data-line="' + i + '"]'); if (el) el.classList.add('playing');
      var l = dls[i++];
      speakLine(l, va, { rate: slow ? 0.72 : 1, chain: true, onEnd: function () { setTimeout(step, 350); } });
    }
    step();
  }
  /* ---------- Hörtexte (ADR-12.3): erst nur hören, Text erst nach Wunsch (oder wenn alle Fragen beantwortet sind) ---------- */
  var listenShown = {}, listenPlays = {};
  function isListen(data) { return !!data && data.kind === 'listen'; }
  function listenRevealed(x) {
    if (listenShown[x.id] != null) return listenShown[x.id];
    var tp = topicById(x.id), s = tp ? topicStats(tp) : null;
    return !!(s && s.n && s.answered >= s.n);
  }
  function listenCountText(x) {
    var n = listenPlays[x.id] || 0;
    return (x.plays ? t('listenHint', { n: x.plays }) + ' ' : '') + (n ? t('listenCount', { n: n }) : '');
  }
  function listenControls(x) {
    var noAudio = x.lines.some(function (l) { return !canPlay(l.t, course().tts); });
    return '<div class="ls-ctrl" data-tid="' + x.id + '"><div class="btn-row">' +
      '<button class="btn primary" data-act="ls-play" data-tid="' + x.id + '">▶ ' + esc(t('play')) + '</button>' +
      '<button class="btn" data-act="ls-play" data-slow="1" data-tid="' + x.id + '">🐢 ' + esc(t('slow')) + '</button>' +
      '<button class="btn" data-act="ls-stop" data-tid="' + x.id + '">⏹ ' + esc(t('listenStop')) + '</button></div>' +
      '<p class="ls-now small" aria-live="polite"></p><p class="muted small ls-count" aria-live="polite">' + esc(listenCountText(x)) + '</p>' +
      (noAudio ? '<div class="callout warn ls-noaudio">' + esc(t('listenNoAudio')) + '</div>' : '') + '</div>';
  }
  function listenToggle(x, shown) {
    return '<button class="btn small ls-toggle" data-act="ls-toggle" data-tid="' + x.id + '" aria-expanded="' + shown + '">📄 ' + esc(t(shown ? 'transcriptHide' : 'transcriptShow')) + '</button>';
  }
  function listenTranscript(x, shown) {
    var tgt = course().target, first = x.lines.length ? x.lines[0].s : '';
    return '<div class="dialog show-tr ls-transcript" data-tid="' + x.id + '"' + (shown ? '' : ' hidden') + '><div class="dl-lines">' + x.lines.map(function (l, i) {
      return '<div class="dl-line ' + (l.s === first ? 'dl-a' : 'dl-b') + ' g-' + (l.g || 'x') + '" data-line="' + i + '">' +
        '<button class="speak" data-act="ls-line" data-tid="' + x.id + '" data-line="' + i + '" aria-label="' + esc(t('listen')) + '">🔊</button>' +
        '<div class="dl-body"><span class="dl-who" lang="' + tgt + '">' + esc(l.s) + '</span><div class="tgt" lang="' + tgt + '">' + md(l.t) + '</div><div class="nat">' + md(l.n) + '</div></div></div>';
    }).join('') + '</div></div>';
  }
  function renderListen(tp) {
    var x = tp.data.text, shown = listenRevealed(x);
    return '<div class="card readtext listentext"><h2 class="rt-title" lang="' + course().target + '">' + esc(courseId() === 'de' ? x.title : x.sub) + '</h2>' +
      '<p class="muted small">' + esc(t('listenTip')) + '</p>' + listenControls(x) +
      '<div class="btn-row" style="margin:10px 0">' + listenToggle(x, shown) + '</div>' + listenTranscript(x, shown) +
      '<div class="btn-row" style="margin-top:18px"><a class="btn primary" href="#/topic/' + tp.id + '/exercises">' + esc(t('toQuestions')) + '</a></div></div>';
  }
  function setNow(txt) { document.querySelectorAll('.ls-now').forEach(function (e) { e.textContent = txt; }); }
  function playListen(tid, slow) {
    var c = K.content[tid], x = c && c.text; if (!x || !x.lines) return;
    var my = ++seqToken, i = 0, va = voiceAssign(x.lines);
    listenPlays[tid] = (listenPlays[tid] || 0) + 1;
    document.querySelectorAll('.ls-count').forEach(function (e) { e.textContent = listenCountText(x); });
    function step() {
      if (my !== seqToken) return;
      document.querySelectorAll('.dl-line.playing').forEach(function (e) { e.classList.remove('playing'); });
      if (i >= x.lines.length) { setNow(''); return; }
      var l = x.lines[i], el = document.querySelector('.ls-transcript .dl-line[data-line="' + i + '"]'); i++;
      if (el) el.classList.add('playing');
      setNow(t('listenNow', { s: l.s }));   // Sprechername auch bei verborgenem Text
      speakLine(l, va, { rate: slow ? 0.72 : 1, chain: true, onEnd: function () { setTimeout(step, 450); } });
    }
    step();
  }
  function stopListen() { stopAudio(); setNow(''); document.querySelectorAll('.dl-line.playing').forEach(function (e) { e.classList.remove('playing'); }); }
  /* ---------- Lesetexte (ADR-12.2) ---------- */
  function renderTextBody(x) {
    var tgt = course().target, tp = DT.texts.paragraphs(x), out = '';
    tp.forEach(function (p) {
      out += '<div class="rt-par">' + speakBtn(p.t) + (p.h ? '<span class="rt-h">' + esc(p.h) + '</span>' : '') + '<p class="rt-t" lang="' + tgt + '">' + md(p.t) + '</p></div>';
    });
    var gk = x.gloss ? Object.keys(x.gloss) : [];
    if (gk.length) out += '<div class="rt-gloss"><h4>' + esc(t('glossTitle')) + '</h4><ul>' + gk.map(function (w) {
      return '<li><b lang="' + tgt + '">' + esc(w) + '</b> – ' + esc(x.gloss[w]) + '</li>'; }).join('') + '</ul></div>';
    return out;
  }
  function renderText(tp) {
    var x = tp.data.text, cid = courseId();
    return '<div class="card readtext"><h2 class="rt-title" lang="' + course().target + '">' + esc(cid === 'de' ? x.title : x.sub) + '</h2>' +
      '<p class="muted small">' + esc(t('textTip')) + '</p>' + renderTextBody(x) +
      '<div class="btn-row" style="margin-top:18px"><a class="btn primary" href="#/topic/' + tp.id + '/exercises">' + esc(t('toQuestions')) + '</a></div></div>';
  }
  // Text-Panel über der Frage: Desktop offen, Handy zu; Zustand nur im Speicher
  var textPanelOpen = null;
  function textPanel(topicData) {
    if (isListen(topicData)) {
      var lx = topicData.text, shown = listenRevealed(lx);
      return '<div class="card text-panel listen-panel">' + listenControls(lx) + '<div class="btn-row" style="margin-top:8px">' + listenToggle(lx, shown) +
        '<span class="muted small tp-title" lang="' + course().target + '"> ' + esc(courseId() === 'de' ? lx.title : lx.sub) + '</span></div>' + listenTranscript(lx, shown) + '</div>';
    }
    if (!topicData || topicData.kind !== 'read') return '';
    var x = topicData.text, open = textPanelOpen === null ? !(window.matchMedia && window.matchMedia('(max-width: 640px)').matches) : textPanelOpen;
    return '<div class="card text-panel"><button class="btn small" data-act="text-toggle" aria-expanded="' + open + '" aria-controls="text-panel-body">📄 ' +
      esc(open ? t('textHide') : t('textShow')) + '</button><span class="muted small tp-title" lang="' + course().target + '"> ' + esc(courseId() === 'de' ? x.title : x.sub) + '</span>' +
      '<div id="text-panel-body" class="tp-body"' + (open ? '' : ' hidden') + '>' + renderTextBody(x) + '</div></div>';
  }
  function renderLesson(tp) {
    if (tp.data.kind === 'dialog') return renderDialog(tp);
    if (tp.data.kind === 'read') return renderText(tp);
    if (tp.data.kind === 'listen') return renderListen(tp);
    var tgt = course().tts, out = '';
    (tp.data.lesson || []).forEach(function (b) {
      if (b.h) out += '<h3>' + md(b.h) + '</h3>';
      if (b.p) out += '<p>' + md(b.p) + '</p>';
      if (b.tip) out += '<div class="callout tip">' + md(b.tip) + '</div>';
      if (b.warn) out += '<div class="callout warn">' + md(b.warn) + '</div>';
      if (b.table) {
        out += '<div class="tbl-wrap"><table><thead><tr>' + b.table.head.map(function (h) { return '<th>' + md(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          b.table.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + md(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      }
      if (b.ex) {
        out += '<h3>' + esc(t('examples')) + '</h3><div class="examples">' + b.ex.map(function (e) {
          return '<div class="example">' + speakBtn(e[0]) + '<div><div class="tgt" lang="' + tgt.slice(0, 2) + '">' + md(e[0]) + '</div><div class="nat">' + md(e[1]) + '</div></div></div>';
        }).join('') + '</div>';
      }
      if (b.vocab) {
        out += '<h3>' + esc(t('vocab')) + '</h3><div class="tbl-wrap"><table><tbody>' + b.vocab.map(function (v) {
          return '<tr><td style="width:44px">' + speakBtn(v[0]) + '</td><td lang="' + tgt.slice(0, 2) + '"><b>' + md(v[0]) + '</b></td><td class="muted">' + md(v[1]) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      }
    });
    return '<div class="card lesson">' + out + '<div class="btn-row" style="margin-top:18px"><a class="btn primary" href="#/topic/' + tp.id + '/exercises">' + esc(t('toExercises')) + '</a></div></div>';
  }

  /* ================= Übungs-Player ================= */
  var player = null;
  function newPlayer(key, mode, queue, topicId) {
    var p = prog(), start = 0;
    if (mode === 'all') {
      var firstOpen = queue.findIndex(function (id) { return !p[id] || p[id].s !== 'c'; });
      start = firstOpen < 0 ? 0 : firstOpen;
    }
    player = { key: key, mode: mode, queue: queue, idx: start, checked: false, cur: null, topicId: topicId, done: false, session: {}, gen: {}, requeued: {} };
    return player;
  }
  function curEx() { return resolveItem(player.queue[player.idx]); }
  function initCur(ex) {
    var c = { sel: null, input: '', picked: [], choice: [] };
    if ((ex.t === 'mc' || ex.t === 'listen') && ex.o) c.order = shuffleNotIdentity(ex.o.map(function (_, i) { return i; }));
    if (ex.t === 'order') c.pool = shuffleNotIdentity(ex.w.map(function (_, i) { return i; }));
    if (ex.t === 'cloze') c.gaps = {};
    if (ex.t === 'sort') { c.assign = ex.items.map(function () { return null; }); c.order = shuffleNotIdentity(ex.items.map(function (_, i) { return i; })); }
    if (ex.t === 'match') { c.right = shuffle(ex.p.map(function (x) { return x[1]; })); c.choice = ex.p.map(function () { return ''; }); }
    return c;
  }

  function playerDots() {
    if (player.mode === 'placement') {   // keine Sprünge im Test – nur Fortschritt
      if (!place) return '';
      var prn = place.run, ptops = prn.tops[prn.si] || [];
      return '<div class="place-prog"><div class="place-prog-head"><span class="muted small">' + esc(t('placeStageProg', { lv: prn.stages[prn.si], i: Math.min(prn.ti + 1, ptops.length), n: ptops.length })) + '</span>' +
        '<button type="button" class="btn small" data-act="place-later">⏸ ' + esc(t('placeLater')) + '</button></div>' +
        '<div class="bar thin"><span class="fill" style="width:' + pct(prn.ti, ptops.length) + '%"></span></div></div>';
    }
    var p = prog();
    return '<div class="dots" role="list">' + player.queue.map(function (id, i) {
      var r = p[id], cls = r ? (r.s === 'c' ? ' c' : ' w') : '';
      if (player.mode !== 'all') cls = player.session[id] === true ? ' c' : (player.session[id] === false ? ' w' : '');
      if (id.indexOf('card:') === 0) cls += ' dot-new';
      var isSpeak = EXI[id] && (EXI[id].ex.t === 'speak' || EXI[id].ex.t === 'respond');
      if (isSpeak) cls += ' speak-dot';
      var sym = id.indexOf('card:') === 0 ? '★' : (/ c\b/.test(cls) ? '✓' : (/ w\b/.test(cls) ? '✗' : (isSpeak ? '🎤' : (i + 1))));
      var lab = esc(t('question')) + ' ' + (i + 1) + (/ c\b/.test(cls) ? ' – ' + esc(t('srDone')) : / w\b/.test(cls) ? ' – ' + esc(t('srNotYet')) : '');
      return '<button class="dot' + cls + (i === player.idx ? ' cur' : '') + '" data-act="jump" data-i="' + i + '" role="listitem" aria-label="' + lab + '"' + (i === player.idx ? ' aria-current="step"' : '') + '>' + sym + '</button>';
    }).join('') + '</div>';
  }
  function renderCard(item) {
    var w = item.word, tgt = course().target;
    return '<div class="card qcard word-card"><div class="qmeta"><span>✨ ' + esc(t('newWord')) + '</span><span>' + esc(item.topic.level + ' · ' + item.topic.title) + '</span></div>' +
      '<div class="wc-main"><button class="speak big" data-act="play-say" data-say="' + esc(plain(w.t)) + '" aria-label="' + esc(t('listen')) + '">🔊</button>' +
      '<div><div class="wc-word" lang="' + tgt + '">' + esc(w.t) + '</div>' + (w.pl ? '<div class="muted small" lang="' + tgt + '">' + esc(t('plural')) + ': ' + esc(w.pl) + '</div>' : '') +
      '<div class="wc-trans">' + esc(w.n) + '</div></div></div>' +
      (w.ex ? '<div class="example">' + speakBtn(w.ex) + '<div><div class="tgt" lang="' + tgt + '">' + esc(w.ex) + '</div><div class="nat">' + esc(w.exn || '') + '</div></div></div>' : '') +
      (w.note ? '<div class="callout tip">' + md(w.note) + '</div>' : '') +
      '<div class="qactions"><button class="btn" data-act="word-known">' + esc(t('knowIt')) + '</button><button class="btn primary" data-act="card-next" id="next-btn">' + esc(t('next')) + '</button></div></div>';
  }
  function clozeHasInput(ex) { return DT.check.clozeKeys(ex).some(function (n) { return !ex.gaps[n].o; }); }
  // Lückentext (ADR-12.4): Text mit Eingabefeldern bzw. Auswahllisten (natives <select>) an den Lücken; nach dem Prüfen ✓/✗ je Lücke
  function renderCloze(ex, c, res, target) {
    var keys = DT.check.clozeKeys(ex), parts = ex.text.split(/\{\d+\}/), out = md(parts[0]);
    keys.forEach(function (n, k) {
      var g = ex.gaps[n], val = c.gaps[n] == null ? '' : c.gaps[n], r = res ? res.gaps[k] : null;
      var cls = r ? (r.ok ? ' right' : ' wrong') : '';
      var lab = esc(t('clozeGapLabel', { n: n, m: keys.length }));
      if (g.o) {
        out += '<select class="cloze-select' + cls + '" id="cloze-' + n + '" data-act="cloze" data-i="' + n + '" aria-label="' + lab + '" lang="' + target + '"' + (res ? ' disabled' : '') + '><option value="">' + esc(t('choose')) + '</option>' +
          g.o.map(function (o) { return '<option value="' + esc(o) + '"' + (val === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
      } else {
        out += '<input class="gap-input cloze-input' + cls + '" id="cloze-' + n + '" data-gap="' + n + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="' + target + '" aria-label="' + lab + '" value="' + esc(val) + '"' + (res ? ' disabled' : '') +
          ' size="' + Math.max(6, (g.a[0] || '').length + 2) + '">';
      }
      if (r) out += '<span class="cloze-mark" aria-hidden="true" style="color:var(--' + (r.ok ? 'ok' : 'bad') + ')">' + (r.ok ? '✓' : '✗') + '</span><span class="sr-only"> – ' + esc(t(r.ok ? 'srRight' : 'srNotYet')) + '</span>';
      out += md(parts[k + 1] || '');
    });
    return '<div class="gapline cloze">' + out + '</div>';
  }
  /* Rollenspiel (ADR-12.6): Kontextzeilen (≤ 3) vor der Wahl; die Lernenden-Rolle bleibt bis zur Auswahl stumm */
  function roleDialog(item) { var dd = item && item.topic && item.topic.data; return dd && dd.dialog; }
  function roleName(item) { var d = roleDialog(item); return d && d.role || ''; }
  function roleContext(ex) {
    var tgt = course().target;
    return '<div class="role-ctx dialog" role="group" aria-label="' + esc(t('roleCtx')) + '"><div class="dl-lines">' + ex.ctx.map(function (l, i) {
      return '<div class="dl-line ' + (l.me ? 'dl-b dl-me' : 'dl-a') + '"><button class="speak" data-act="role-line" data-k="' + i + '" aria-label="' + esc(t('listen')) + '">🔊</button>' +
        '<div class="dl-body"><span class="dl-who" lang="' + tgt + '">' + esc(l.s) + '</span><div class="tgt" lang="' + tgt + '">' + md(l.t) + '</div></div></div>';
    }).join('') + '</div></div>';
  }
  // Zeile des Rollenspiels in der Stimme ihres Sprechers: k = Index im Kontext, 'ans' = die richtige Antwort der eigenen Rolle
  function playRoleLine(item, k, auto) {
    var d = roleDialog(item); if (!d || !item.ex.role) return;
    var l = k === 'ans' ? { s: d.role || '', g: d.roleG || '', t: item.ex.ans } : item.ex.ctx[+k]; if (!l) return;
    speakLine(l, voiceAssign(DT.catalog.dialogLines(d), d.roleG), { auto: auto });
  }
  function renderPlayer() {
    if (player.done || player.idx >= player.queue.length) return renderSummary();
    var item = curEx();
    if (!item) { player.idx++; return renderPlayer(); }
    var ex = item.ex, p = prog();
    if (item.kind === 'card') return playerDots() + renderCard(item);
    if (!player.cur) player.cur = initCur(ex);
    var c = player.cur, checked = player.checked, res = player.result;
    var dots = playerDots();

    var body = '', qtext = '', hint = '';
    var target = course().target;
    if (ex.t === 'mc' || ex.t === 'listen') {
      qtext = ex.role ? esc(t('roleQ', { r: roleName(item) })) : md(ex.q || t('listenQ'));
      var order = c.order || ex.o.map(function (_, i) { return i; });
      body = (ex.t === 'listen' ? audioBar(ex.say) : '') + (ex.role ? roleContext(ex) : '') + '<div class="options" role="radiogroup">' + order.map(function (i, pos) {
        var o = ex.o[i];
        var cls = '';
        if (checked) { if (i === ex.a) cls = ' right'; else if (i === c.sel) cls = ' wrong'; }
        else if (i === c.sel) cls = ' sel';
        return '<button class="opt' + cls + '" data-act="mc" data-i="' + i + '" role="radio" aria-checked="' + (i === c.sel) + '"' + (checked ? ' disabled' : '') + '>' +
          '<span class="key' + (cls === ' right' ? ' ok' : cls === ' wrong' ? ' bad' : '') + '" aria-hidden="true">' + (cls === ' right' ? '✓' : cls === ' wrong' ? '✗' : 'ABCDEFG'[pos]) + '</span><span>' + md(o) +
          (cls === ' right' ? '<span class="sr-only"> – ' + esc(t('srRight')) + '</span>' : cls === ' wrong' ? '<span class="sr-only"> – ' + esc(t('srYours')) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>';
    } else if (ex.t === 'speak') {
      qtext = md(ex.q || t('speakQ'));
      var scls = checked ? (res.ok ? ' right' : ' wrong') : '';
      body = '<div class="say-box' + scls + '" lang="' + target + '">' + md(ex.say) + '</div>' + audioBar(ex.say, true);
      if (SR && c.micInfo && !checked) {   // einmaliger Datenschutz-Hinweis vor dem ersten Mikrofon-Einsatz (ADR-6)
        body += '<div class="callout tip mic-info"><b>🎤 ' + esc(t('micInfoTitle')) + '</b><br>' + esc(t('micInfoText')) +
          ' <a href="#/legal">' + esc(t('legal')) + '</a><div class="btn-row" style="margin-top:10px">' +
          '<button class="btn primary" data-act="mic-ok">' + esc(t('micInfoOk')) + '</button>' +
          '<button class="btn" data-act="self-ok">✓ ' + esc(t('saidAloud')) + '</button></div></div>';
      } else if (SR) {
        body += '<button class="btn primary mic-btn' + (c.listening ? ' on' : '') + '" data-act="mic"' + (checked ? ' disabled' : '') + '>🎤 ' + esc(c.listening ? t('listening') : t('speakNow')) + '</button>' +
          (c.heard && !checked ? '<p class="small" style="margin-top:10px">' + esc(t('recognized')) + ': <b>' + esc(c.heard) + '</b></p>' : '') +
          (c.micError ? '<p class="small" style="color:var(--bad);margin-top:10px">' + esc(t(c.micError === 'not-allowed' || c.micError === 'service-not-allowed' ? 'micDenied' : (c.micError === 'language-not-supported' ? 'micNoLang' : 'micNoSpeech'))) + '</p>' +
            (checked ? '' : '<button class="btn" data-act="self-ok" style="margin-top:8px">✓ ' + esc(t('saidAloud')) + '</button>') : '');
      } else {
        body += '<p class="muted small">' + esc(t('noMic')) + '</p>' +
          (checked ? '' : '<button class="btn" data-act="self-ok">✓ ' + esc(t('saidAloud')) + '</button>');
      }
    } else if (ex.t === 'respond') {   // ADR-12.8: freies Sprechen, ungewertet, keine Aufnahme
      qtext = md(ex.q || '');
      hint = t('respondHint');
      body = (ex.say ? '<div class="say-box" lang="' + target + '">' + md(ex.say) + '</div>' + audioBar(ex.say, true) : '') +
        (ex.chunks && ex.chunks.length ? '<div class="rs-chunks"><span class="muted small">' + esc(t('respondChunks')) + ':</span> ' +
          ex.chunks.map(function (x) { return '<span class="rs-chunk" lang="' + target + '">' + md(x) + '</span>'; }).join('') + '</div>' : '');
      if (SR && !checked) {
        if (c.micInfo) body += '<div class="callout tip mic-info"><b>🎤 ' + esc(t('micInfoTitle')) + '</b><br>' + esc(t('micInfoText')) +
          ' <a href="#/legal">' + esc(t('legal')) + '</a><div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="mic-ok">' + esc(t('micInfoOk')) + '</button></div></div>';
        else body += '<button class="btn mic-btn' + (c.listening ? ' on' : '') + '" data-act="mic">🎤 ' + esc(c.listening ? t('listening') : t('respondMic')) + '</button>';
        if (c.micError) body += '<p class="small" style="color:var(--bad);margin-top:10px">' + esc(t(c.micError === 'not-allowed' || c.micError === 'service-not-allowed' ? 'micDenied' : (c.micError === 'language-not-supported' ? 'micNoLang' : 'micNoSpeech'))) + '</p>';
      }
      if (c.heard && !checked) body += '<p class="small rs-heard"><span class="muted">' + esc(t('respondHeard')) + ':</span> <b lang="' + target + '">' + esc(c.heard) + '</b></p>';
    } else if (ex.t === 'dictation') {
      qtext = md(ex.q || t('dictationQ'));
      if (ex.cs !== false) hint = t('strictNote');
      var dcls = checked ? (res.ok ? ' right' : ' wrong') : '';
      body = audioBar(ex.say) + '<input class="gap-input dict-input' + dcls + '" id="gap-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="' + target + '" placeholder="' + esc(t('typeWhatYouHear')) + '" value="' + esc(c.input) + '"' + (checked ? ' disabled' : '') + '>';
      if (!checked) body += charBar();
    } else if (ex.t === 'gap') {
      if (ex.cs !== false) hint = t('strictNote');
      var parts = ex.q.split(/_{3,}/);
      var inputCls = checked ? (res.ok ? ' right' : ' wrong') : '';
      var input = '<input class="gap-input' + inputCls + '" id="gap-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="' + target + '" placeholder="' + esc(t('typeHere')) + '" value="' + esc(c.input) + '"' + (checked ? ' disabled' : '') + ' size="' + Math.max(8, (ex.a[0] || '').length + 2) + '">';
      if (parts.length > 1) body = '<div class="gapline">' + md(parts[0]) + input + md(parts.slice(1).join('___')) + '</div>';
      else body = '<div class="gapline">' + md(ex.q) + '<br>' + input + '</div>';
      if (!checked) body += charBar();
    } else if (ex.t === 'order') {
      qtext = md(ex.q);
      hint = t('orderHint');
      var tcls = checked ? (res.ok ? ' right' : ' wrong') : '';
      body = '<div class="order-target' + tcls + '">' + (c.picked.length ? c.picked.map(function (wi, k) {
        return '<button class="chip" data-act="unpick" data-k="' + k + '"' + (checked ? ' disabled' : '') + '>' + esc(ex.w[wi]) + '</button>';
      }).join('') : '<span class="placeholder">' + esc(t('orderEmpty')) + '</span>') + '</div>' +
        '<div class="order-pool">' + c.pool.map(function (wi) {
          var used = c.picked.indexOf(wi) >= 0;
          return '<button class="chip' + (used ? ' used' : '') + '" data-act="pick" data-w="' + wi + '"' + (checked || used ? ' disabled' : '') + '>' + esc(ex.w[wi]) + '</button>';
        }).join('') + '</div>';
    } else if (ex.t === 'cloze') {
      qtext = md(ex.q || '');
      hint = t('clozeHint') + (ex.cs !== false && clozeHasInput(ex) ? ' ' + t('strictNote') : '');
      body = renderCloze(ex, c, checked ? res : null, target);
      if (!checked && clozeHasInput(ex)) body += charBar();
    } else if (ex.t === 'sort') {
      qtext = md(ex.q || '');
      hint = t('sortHint');
      body = '<div class="sort-list">' + (c.order || []).map(function (i) {
        var it = ex.items[i], sel = c.assign[i], r = checked ? res.items[i] : null;
        return '<div class="sort-row' + (r ? (r.ok ? ' right' : ' wrong') : '') + '"><span class="sort-item" lang="' + target + '">' + md(it[0]) +
          (r ? ' <span aria-hidden="true" style="color:var(--' + (r.ok ? 'ok' : 'bad') + ')">' + (r.ok ? '✓' : '✗') + '</span><span class="sr-only"> – ' + esc(t(r.ok ? 'srRight' : 'srNotYet')) + '</span>' : '') + '</span>' +
          '<div class="sort-cats" role="radiogroup" aria-label="' + esc(plain(it[0])) + '">' + ex.cats.map(function (cat, ci) {
            return '<button type="button" class="sort-cat' + (sel === ci ? ' sel' : '') + '" data-act="sort" data-i="' + i + '" data-c="' + ci + '" role="radio" aria-checked="' + (sel === ci) + '"' + (checked ? ' disabled' : '') + '>' + esc(cat) + '</button>';
          }).join('') + '</div></div>';
      }).join('') + '</div>';
    } else if (ex.t === 'match') {
      qtext = md(ex.q);
      hint = t('matchHint');
      body = ex.p.map(function (pair, i) {
        var cls = checked ? (c.choice[i] === pair[1] ? ' right' : ' wrong') : '';
        return '<div class="match-row"><span class="left" lang="' + target + '">' + md(pair[0]) + (cls === 'right' ? ' <span aria-hidden="true" style="color:var(--ok)">✓</span>' : cls === 'wrong' ? ' <span aria-hidden="true" style="color:var(--bad)">✗</span>' : '') + '</span><select data-act="match" data-i="' + i + '" class="' + cls + '" aria-label="' + esc(plain(pair[0])) + '"' + (checked ? ' disabled' : '') + '>' +
          '<option value="">' + esc(t('choose')) + '</option>' + c.right.map(function (r) {
            return '<option value="' + esc(r) + '"' + (c.choice[i] === r ? ' selected' : '') + '>' + esc(r) + '</option>';
          }).join('') + '</select></div>';
      }).join('');
    }

    if ((ex.t === 'listen' || ex.t === 'dictation') && !checked && !canPlay(ex.say)) {
      body = '<div class="callout warn">' + esc(t('audioMissing')) + '</div>';
      c.noAudio = true;
    }
    var meta = '<div class="qmeta"><span>' + esc(t('question')) + ' ' + (player.idx + 1) + ' ' + esc(t('of')) + ' ' + player.queue.length + (ex.t === 'speak' ? ' · 🎤 ' + esc(t('speakOptional')) : ex.t === 'respond' ? ' · 💬 ' + esc(t('respondOptional')) : '') + '</span>' +
      (player.mode !== 'all' && player.mode !== 'review' && item.topic ? '<span>' + esc(item.topic.level + ' · ' + item.topic.title) + '</span>' : '') + '</div>';
    var fb = checked ? feedbackHtml(ex, res) : '';
    var isLast = player.idx >= player.queue.length - 1;
    var actions = '<div class="qactions">' +
      (checked ? '<span></span><button class="btn primary" data-act="next" id="next-btn">' + esc(isLast ? t('finish') : t('next')) + '</button>'
        : '<button class="btn small" data-act="skip">' + esc(t('skip')) + '</button><button class="btn primary" data-act="check" id="check-btn"' + (canCheck(ex, c) ? '' : ' disabled') + '>' + esc(t(ex.t === 'respond' ? 'respondDone' : 'check')) + '</button>') +
      '</div>';

    return dots + textPanel(item.topic && item.topic.data) + '<div class="card qcard">' + meta + (qtext ? '<div class="qtext">' + qtext + '</div>' : '') +
      (hint ? '<p class="qhint">' + esc(hint) + '</p>' : '') + body + '<div aria-live="polite">' + fb + '</div>' + actions + '</div>';
  }
  function canCheck(ex, c) {
    if (c.noAudio) return false;
    if (ex.t === 'mc' || ex.t === 'listen') return c.sel !== null;
    if (ex.t === 'gap' || ex.t === 'dictation') return String(c.input).trim().length > 0;
    if (ex.t === 'speak') return !!c.heardAlts || !!c.selfOk;
    if (ex.t === 'respond') return !c.listening;
    if (ex.t === 'order') return c.picked.length > 0;
    if (ex.t === 'match') return c.choice.every(function (x) { return x; });
    if (ex.t === 'cloze') return DT.check.clozeKeys(ex).every(function (n) { return String(c.gaps[n] == null ? '' : c.gaps[n]).trim().length > 0; });
    if (ex.t === 'sort') return c.assign.every(function (x) { return x !== null; });
    return false;
  }
  function evaluate(ex, c) { return DT.check.evaluate(ex, c, course().target, t); }
  function roleFeedback(ex, res, e) {
    var tgt = course().target, ans = '<div class="fb-row"><span class="k">' + esc(t(res.ok ? 'roleYouSay' : 'rightAnswer')) + ':</span><b lang="' + tgt + '">' + md(ex.ans) + '</b> ' +
      '<button class="speak" data-act="role-line" data-k="ans" aria-label="' + esc(t('listen')) + '">🔊</button></div>' + (ex.ansN ? '<p class="nat muted small" style="margin:0 0 6px">' + md(ex.ansN) + '</p>' : '');
    if (res.ok) return '<div class="fb ok"><div class="fb-title">' + esc(t('great')) + '</div>' + ans + (ex.e ? '<p style="margin:0">' + md(ex.e) + '</p>' : '') + '</div>';
    return '<div class="fb bad"><div class="fb-title">' + esc(t('notQuite')) + '</div>' +
      '<div class="fb-row"><span class="k">' + esc(t('yourAnswer')) + ':</span><s lang="' + tgt + '">' + md(res.given || '–') + '</s></div>' + ans +
      '<div class="fb-sec"><h4>' + esc(t('whyWrong')) + '</h4><p>' + md(res.hint || t('genericWrong')) + '</p></div>' + e + '</div>';
  }
  function feedbackHtml(ex, res) {
    var e = ex.e ? '<div class="fb-sec"><h4>' + esc(t('whyRight')) + '</h4><p>' + md(ex.e) + '</p></div>' : '';
    if (ex.role) return roleFeedback(ex, res, e);
    if (res.respond) {
      var tgt = course().target;
      return '<div class="fb ok"><div class="fb-title">' + esc(t('respondFbTitle')) + '</div>' +
        (res.given ? '<div class="fb-row"><span class="k">' + esc(t('recognized')) + ':</span><span lang="' + tgt + '">' + esc(res.given) + '</span></div>' : '') +
        '<div class="fb-sec"><h4>' + esc(t('respondModel')) + '</h4>' + (ex.models || []).map(function (m, i) {
          return '<div class="example">' + speakBtn(m) + '<div><div class="tgt" lang="' + tgt + '">' + md(m) + '</div>' + (ex.modelsN && ex.modelsN[i] ? '<div class="nat">' + md(ex.modelsN[i]) + '</div>' : '') + '</div></div>';
        }).join('') + '</div>' + (ex.e ? '<div class="fb-sec"><p style="margin:0">' + md(ex.e) + '</p></div>' : '') +
        '<div class="btn-row" style="margin-top:10px"><button class="btn" data-act="retry">💬 ' + esc(t('respondAgain')) + '</button></div></div>';
    }
    if (res.ok) {
      return '<div class="fb ok"><div class="fb-title">' + esc(t('great')) + '</div>' + (ex.say ? '<p style="margin:0 0 6px"><b lang="' + course().target + '">' + md(ex.say) + '</b> ' + speakBtn(ex.say) + '</p>' : '') + (ex.e ? '<p style="margin:0">' + md(ex.e) + '</p>' : '') + '</div>';
    }
    var correctHtml;
    if (res.match) {
      correctHtml = '<ul class="pairs">' + ex.p.map(function (x, i) {
        var mine = player.cur.choice[i];
        return '<li>' + (mine === x[1] ? '✅' : '❌') + ' <b>' + md(x[0]) + '</b> = ' + md(x[1]) + (mine !== x[1] ? ' <span class="muted">(' + esc(t('yourAnswer')) + ': <s>' + esc(mine || '–') + '</s>)</span>' : '') + '</li>';
      }).join('') + '</ul>';
      return '<div class="fb bad"><div class="fb-title">' + esc(t('notQuite')) + '</div>' + correctHtml + e + '</div>';
    }
    if (res.cloze || res.sort) {
      var rows = res.cloze ? res.gaps.map(function (g) {
        return '<li>' + (g.ok ? '✅' : '❌') + ' <b>' + esc(t('clozeResult', { n: g.n })) + ':</b> ' +
          (g.ok ? '<b>' + md(g.correct) + '</b>' : '<s>' + esc(g.given || '–') + '</s> → <b>' + md(g.correct) + '</b>' + (g.hint ? ' <span class="muted">– ' + md(g.hint) + '</span>' : '')) + '</li>';
      }) : res.items.map(function (x) {
        return '<li>' + (x.ok ? '✅' : '❌') + ' <b>' + md(x.text) + '</b> → <b>' + esc(x.correct) + '</b>' +
          (x.ok ? '' : ' <span class="muted">(' + esc(t('sortNot', { c: x.given || '–' })) + ')</span>') + (x.hint ? ' <span class="muted">– ' + md(x.hint) + '</span>' : '') + '</li>';
      });
      return '<div class="fb bad"><div class="fb-title">' + esc(t('notQuite')) + '</div><ul class="pairs">' + rows.join('') + '</ul>' + e + '</div>';
    }
    var why = res.hint || t('genericWrong');
    if (ex.t === 'speak') {
      return '<div class="fb bad"><div class="fb-title">' + esc(t('notQuite')) + '</div>' +
        '<div class="fb-row"><span class="k">' + esc(t('recognized')) + ':</span><s>' + esc(res.given || '–') + '</s></div>' +
        '<div class="fb-row"><span class="k">' + esc(t('rightAnswer')) + ':</span><b>' + md(ex.say) + '</b> ' + speakBtn(ex.say) + '</div>' +
        '<div class="fb-sec"><p>' + esc(why) + '</p></div>' + e +
        '<div class="btn-row" style="margin-top:10px"><button class="btn" data-act="retry">🎤 ' + esc(t('tryAgain')) + '</button></div></div>';
    }
    var heard = ex.say ? '<div class="fb-row"><span class="k">' + esc(t('heard')) + ':</span><b lang="' + course().target + '">' + md(ex.say) + '</b> ' + speakBtn(ex.say) + '</div>' : '';
    return '<div class="fb bad"><div class="fb-title">' + esc(t('notQuite')) + '</div>' + heard +
      '<div class="fb-row"><span class="k">' + esc(t('yourAnswer')) + ':</span><s>' + md(res.given || '–') + '</s></div>' +
      (ex.t === 'dictation' ? '' : '<div class="fb-row"><span class="k">' + esc(t('rightAnswer')) + ':</span><b>' + md(res.correct) + '</b> ' + ((ex.t === 'gap' || ex.t === 'order') ? speakBtn(res.correct) : '') + '</div>') +
      '<div class="fb-sec"><h4>' + esc(t('whyWrong')) + '</h4><p>' + md(why) + '</p></div>' + e + '</div>';
  }
  function renderSummary() {
    if (player.mode === 'placement' && place) return placementResult();
    if (!player.badgesChecked) { player.badgesChecked = true; checkBadges(); }
    if (['learn', 'wpractice', 'srs', 'daily'].indexOf(player.mode) >= 0) {
      var ids = player.queue.filter(function (q) { return q.indexOf('card:') !== 0; });
      var uniq = ids.filter(function (q, i) { return ids.indexOf(q) === i; });
      var okN = uniq.filter(function (q) { return player.session[q] === true; }).length;
      var pg = DT.daily.progress(ensureProfile(prof()), todayKey());
      var b2 = '<a class="btn primary" href="#/dashboard">' + esc(t('dashboard')) + '</a>';
      if (player.mode === 'learn' && player.field && newWords(player.field, 1, player.lv).length) b2 = '<a class="btn primary" href="#/words/' + (player.lv || 'A1') + '/' + player.field + '/learn" data-act="restart-review">✨ ' + esc(t('learnMore')) + '</a>' + b2.replace(' primary', '');
      if (player.mode !== 'srs' && dueItems(1).length) b2 += '<a class="btn" href="#/review" data-act="restart-review">🔁 ' + esc(t('review')) + '</a>';
      b2 += '<a class="btn" href="#/words">' + esc(t('words')) + '</a>';
      return '<div class="card summary"><div style="font-size:2.6rem">' + (pg.reached ? '🎉' : '💪') + '</div><h2>' + esc(t('sessionDone')) + '</h2>' +
        '<p>' + esc(t('summaryText', { c: okN, n: uniq.length })) + '</p>' +
        '<p class="muted">' + esc(pg.reached ? t('goalReachedLong') : t('goalProgress', { d: pg.done, g: pg.goal })) + '</p>' +
        '<div class="btn-row">' + b2 + '</div></div>';
    }
    var tp = player.topicId ? topicById(player.topicId) : null;
    var title, n, c, open, unanswered = 0;
    if (player.mode === 'all' && tp) {
      var s = topicStats(tp); n = s.n; c = s.c; open = s.w; unanswered = s.o;
      title = unanswered ? t('stillOpenTitle', { n: unanswered }) : t('summaryTitle');
    } else {
      var uq = player.queue.filter(function (id, i) { return player.queue.indexOf(id) === i; });
      n = uq.length;
      c = uq.filter(function (id) { return player.session[id] === true && !player.requeued[id]; }).length;
      open = player.topicId ? wrongIds(player.topicId).length : wrongIds().length;
      title = t('reviewDoneTitle');
    }
    var p = pct(c, n);
    var emoji = unanswered ? '📝' : (p === 100 ? '🏆' : (p >= 70 ? '💪' : '📘'));
    var btns = '';
    if (unanswered) btns += '<button class="btn primary" data-act="redo-open">' + esc(t('solveOpen')) + '</button>';
    if (open) btns += '<a class="btn' + (unanswered ? '' : ' primary') + '" href="' + (player.topicId ? '#/topic/' + player.topicId + '/review' : '#/practice') + '" data-act="restart-review">' + esc(t('reviewNow')) + ' (' + open + ')</a>';
    if (tp) btns += '<button class="btn" data-act="redo-all">' + esc(t('redoAll')) + '</button>';
    var nt = nextTopic();
    if (nt && (!tp || nt.id !== tp.id)) btns += '<a class="btn' + (open || unanswered ? '' : ' primary') + '" href="#/topic/' + nt.id + '/learn">' + esc(t('nextTopic')) + '</a>';
    btns += '<a class="btn" href="#/lessons">' + esc(t('backToLessons')) + '</a>';
    return '<div class="card summary"><div style="font-size:2.6rem">' + emoji + '</div><h2>' + esc(title) + '</h2>' +
      '<div class="big">' + fmtPct(p) + '</div><p>' + esc(t('summaryText', { c: c, n: n })) + '</p>' +
      (unanswered ? '<p class="muted">' + esc(t('skippedSome', { n: unanswered })) + '</p>' : '') +
      (open ? '<p class="muted">' + esc(t('stillOpen', { n: open })) + '</p>' : (c && !unanswered ? '<p class="muted">' + esc(t('noMistakes')) + '</p>' : '')) +
      '<div class="btn-row">' + btns + '</div></div>';
  }

  /* ================= Thema-Seite ================= */
  function viewTopic(id, tab) {
    var tp = topicById(id);
    if (!tp || !tp.avail) return '<div class="empty"><div class="big">🧭</div><p>' + esc(t('comingSoon')) + '</p><a class="btn" href="#/lessons">' + esc(t('backToLessons')) + '</a></div>';
    tab = tab || 'learn';
    var s = topicStats(tp), wN = wrongIds(tp.id).length, spN = tp.data.exercises.filter(function (e) { return e.t === 'speak' || e.t === 'respond'; }).length;
    var subtabs = [
      ['learn', tp.kind === 'dialog' ? '💬 ' + t('dialogTab') : tp.kind === 'text' ? (isListen(tp.data) ? '🎧 ' + t('listenTab') : '📄 ' + t('textTab')) : '📖 ' + t('explanation')],
      ['exercises', '✏️ ' + t('exercisesShort') + ' (' + s.c + '/' + s.n + (spN ? ' + ' + spN + ' 🎤' : '') + ')'],
      ['review', '🔁 ' + t('reviewShort') + (wN ? ' (' + wN + ')' : '')]
    ];
    var content;
    if (tab === 'learn') content = renderLesson(tp);
    else if (tab === 'exercises') {
      var key = tp.id + ':all';
      if (!player || player.key !== key) newPlayer(key, 'all', tp.data.exercises.map(function (_, i) { return exId(tp.id, i); }), tp.id);
      content = renderPlayer();
    } else {
      var rkey = tp.id + ':review';
      if (!player || player.key !== rkey) {
        var q = wrongIds(tp.id);
        if (!q.length) { player = null; content = '<div class="card empty"><div class="big">✅</div><p>' + esc(t('noMistakesTopic')) + '</p><a class="btn" href="#/topic/' + tp.id + '/exercises">' + esc(t('exercises')) + '</a></div>'; }
        else newPlayer(rkey, 'review', q, tp.id);
      }
      if (player && player.key === rkey) content = renderPlayer();
    }
    return '<div class="crumbs"><a href="#/lessons">' + esc(t('lessons')) + '</a> › <a href="#/lessons/' + tp.level + '">' + tp.level + ' · ' + esc(levelName(tp.level)) + '</a></div>' +
      '<div class="topic-header"><div><h1>' + esc(tp.title) + '</h1><div class="muted">' + esc(tp.sub) + '</div></div>' +
      '<span class="lvl lvl-' + tp.level + '">' + tp.level + '</span></div>' +
      (isSkipped(tp.id) ? '<div class="callout tip skip-note">' + esc(t('skippedInfo')) + ' <button class="btn small" data-act="unskip" data-id="' + tp.id + '">' + esc(t('undoSkip')) + '</button></div>' : '') +
      '<nav class="subtabs" aria-label="' + esc(tp.title) + '">' + subtabs.map(function (x) {
        return '<a class="subtab' + (x[0] === tab ? ' active' : '') + '" href="#/topic/' + tp.id + '/' + x[0] + '"' + (x[0] === tab ? ' aria-current="page"' : '') + '>' + esc(x[1]) + '</a>';
      }).join('') + '</nav>' + content;
  }

  /* ================= Wortschatz ================= */
  function srsBar(st, total) {
    return '<div class="bar"><span class="ok" style="width:' + pct(st.sicher, total) + '%"></span><span class="fill" style="width:' + pct(st.lernend, total) + '%"></span></div>';
  }
  function levelPicker(lv) {
    var ls = wordLevels(); if (ls.length < 2) return '';
    return '<div class="btn-row" role="group" aria-label="' + esc(t('words')) + '" style="margin:8px 0 14px">' + ls.map(function (l) {
      return '<a class="btn' + (l === lv ? ' primary' : '') + '" href="#/words/' + l + '"' + (l === lv ? ' aria-current="page"' : '') + '>' + l + '</a>';
    }).join('') + '</div>';
  }
  function viewWords(lv) {
    lv = lv || defaultWordLevel();
    var p = ensureProfile(prof()), cid = courseId(), all = DT.vocab.wordsOf(K, cid, lv);
    if (!all.length) return '<h1>' + esc(t('words')) + '</h1><div class="card empty"><p>' + esc(t('comingSoon')) + '</p></div>';
    var st = DT.srs.stats(p, cid, all.map(function (w) { return w.id; }));
    var dueN = DT.srs.due(p, cid, today(), 999).filter(function (id) { return WI[id]; }).length;
    var next = (K.wordfields || []).map(function (f) { return f[0]; }).filter(function (f) { return newWords(f, 1, lv).length; })[0];
    var fields = (K.wordfields || []).map(function (f) {
      var ws = all.filter(function (w) { return w.topic === f[0]; }); if (!ws.length) return '';
      var fs = DT.srs.stats(p, cid, ws.map(function (w) { return w.id; }));
      return '<a class="topic-card" href="#/words/' + lv + '/' + f[0] + '"><span class="tc-title">' + esc(fieldName(f[0])) + '</span>' +
        '<span class="tc-sub">' + ws.length + ' ' + esc(t('wordsN')) + '</span>' + srsBar(fs, ws.length) +
        '<div class="tc-foot"><span>' + fs.sicher + ' ' + esc(t('known')) + ' · ' + fs.lernend + ' ' + esc(t('learning')) + '</span>' + (fs.neu === ws.length ? '<span class="badge primary">' + esc(t('newBadge')) + '</span>' : '') + '</div></a>';
    }).join('');
    return '<h1>📖 ' + esc(t('words')) + ' <span class="lvl lvl-' + lv + '">' + lv + '</span>' + buildingBadge(lv) + '</h1><p class="muted">' + esc(t('wordsIntro')) + '</p>' + levelPicker(lv) +
      '<div class="card section"><div class="section-head"><b>' + st.sicher + ' / ' + all.length + ' ' + esc(t('wordsKnown')) + '</b><span class="muted small">' + st.lernend + ' ' + esc(t('learning')) + ' · ' + st.neu + ' ' + esc(t('newWordsN')) + '</span></div>' +
        srsBar(st, all.length) + extNote(lv, 'words') +
        '<div class="btn-row" style="margin-top:14px">' +
          (dueN ? '<a class="btn primary" href="#/review">🔁 ' + esc(t('reviewDue', { n: Math.min(dueN, 30) })) + '</a>' : '<span class="badge ok">✓ ' + esc(t('nothingDue')) + '</span>') +
          (next ? '<a class="btn' + (dueN ? '' : ' primary') + '" href="#/words/' + lv + '/' + next + '/learn">✨ ' + esc(t('learnNew')) + ' · ' + esc(fieldName(next)) + '</a>' : '') +
        '</div></div>' +
      '<div class="topic-grid section">' + fields + '</div>';
  }
  function viewField(field, lv) {
    lv = lv || 'A1';
    var p = ensureProfile(prof()), cid = courseId(), ws = DT.vocab.wordsOf(K, cid, lv, field), tgt = course().target;
    var nNew = ws.filter(function (w) { return !DT.srs.get(p, cid, w.id); }).length;
    var rows = ws.map(function (w) {
      var e = DT.srs.get(p, cid, w.id), box = e ? e[DT.srs.B] : -1;
      var chip = box < 0 ? '<span class="badge">' + esc(t('newBadge')) + '</span>' : (box >= 3 ? '<span class="badge ok">' + esc(t('known')) + '</span>' : '<span class="badge primary">' + esc(t('learning')) + '</span>');
      return '<tr><td style="width:44px">' + speakBtn(w.t) + '</td><td lang="' + tgt + '"><b>' + esc(w.t) + '</b>' + (w.pl ? '<div class="muted small">' + esc(w.pl) + '</div>' : '') + '</td><td>' + esc(w.n) +
        (w.ex ? '<div class="muted small" lang="' + tgt + '">' + esc(w.ex) + '</div>' : '') + '</td><td style="text-align:right">' + chip + '</td></tr>';
    }).join('');
    return '<div class="crumbs"><a href="#/words/' + lv + '">' + esc(t('words')) + ' ' + lv + '</a></div><h1>' + esc(fieldName(field)) + '</h1>' +
      '<div class="btn-row" style="margin:10px 0 16px">' +
        (nNew ? '<a class="btn primary" href="#/words/' + lv + '/' + field + '/learn">✨ ' + esc(t('learnNewN', { n: Math.min(5, nNew) })) + '</a>' : '') +
        (nNew < ws.length ? '<a class="btn" href="#/words/' + lv + '/' + field + '/practice">🔁 ' + esc(t('practiceField')) + '</a>' : '') + '</div>' +
      '<div class="card lesson"><div class="tbl-wrap"><table><tbody>' + rows + '</tbody></table></div></div>';
  }
  function viewWordSession(field, kind, lv) {
    lv = lv || 'A1';
    var key = 'words:' + lv + ':' + field + ':' + kind;
    if (!player || player.key !== key) {
      var p = ensureProfile(prof()), cid = courseId(), q;
      if (kind === 'learn') q = learnQueue(newWords(field, 5, lv));
      else q = DT.vocab.shuffle(DT.vocab.wordsOf(K, cid, lv, field).filter(function (w) { return DT.srs.get(p, cid, w.id); }), DT.vocab.rng(Date.now())).slice(0, 15).map(function (w) { return wordQ(w.id); });
      if (!q.length) return viewField(field, lv);
      newPlayer(key, kind === 'learn' ? 'learn' : 'wpractice', q, null);
      player.field = field; player.lv = lv;
    }
    return '<div class="crumbs"><a href="#/words/' + lv + '">' + esc(t('words')) + '</a> › <a href="#/words/' + lv + '/' + field + '">' + esc(fieldName(field)) + '</a></div>' +
      '<h1>' + esc(kind === 'learn' ? t('learnNew') : t('practiceField')) + '</h1>' + renderPlayer();
  }
  function viewReview() {
    if (!player || player.key !== 'srs') {
      var q = dueItems(30);
      if (!q.length) return '<h1>🔁 ' + esc(t('review')) + '</h1><div class="card empty"><div class="big">🌟</div><p>' + esc(t('nothingDue')) + '</p><a class="btn" href="#/words">' + esc(t('words')) + '</a></div>';
      newPlayer('srs', 'srs', q, null);
    }
    return '<h1>🔁 ' + esc(t('reviewTitle')) + '</h1><p class="muted">' + esc(t('reviewIntro')) + '</p>' + renderPlayer();
  }
  function viewDaily() {
    if (!player || player.key !== 'daily') {
      var q = buildMix();
      if (!q.length) return '<h1>☀️ ' + esc(t('dailyMix')) + '</h1><div class="card empty"><p>' + esc(t('mixEmpty')) + '</p><a class="btn primary" href="#/lessons">' + esc(t('goLessons')) + '</a></div>';
      newPlayer('daily', 'daily', q, null);
    }
    return '<h1>☀️ ' + esc(t('dailyMix')) + '</h1><p class="muted">' + esc(t('dailyIntro')) + '</p>' + renderPlayer();
  }
  function dailyCard(secondary) {
    var p = ensureProfile(prof()), pg = DT.daily.progress(p, todayKey()), sk = DT.daily.streak(p.daily.log, todayKey());
    var dueN = DT.srs.due(p, courseId(), today(), 999).length;
    var ring = '<div class="ring" style="--p:' + Math.min(100, pct(pg.done, pg.goal)) + '"><span>' + Math.min(pg.done, 999) + '<small>/' + pg.goal + '</small></span></div>';
    return '<div class="card daily-card">' + ring + '<div class="dc-text"><h2>' + esc(t('todayGoal')) + (pg.reached ? ' <span class="badge ok">✓ ' + esc(t('done')) + '</span>' : '') + '</h2>' +
      '<p class="muted small">' + (sk.days ? '🔥 ' + esc(t(sk.days === 1 ? 'streakDay1' : 'streakDays', { n: sk.days })) + (sk.pauseUsedThisWeek ? ' · ' + esc(t('pauseUsed')) : ' · ' + esc(t('pauseFree'))) : esc(t('streakStart'))) +
      (dueN ? ' · 🔁 ' + esc(t('dueN', { n: Math.min(dueN, 30) })) : '') + '</p></div>' +
      '<a class="btn' + (secondary ? '' : ' primary') + '" href="#/daily">▶ ' + esc(t('startMix')) + '</a></div>';
  }

  /* ================= Meine Lücken ================= */
  /* ================= Schreibwerkstatt (ADR-13) =================
   * Eigene Texte: profil.writes (js/core/writes.js). Keine Bewertung, keine Prozente; „geübt“ = prog[id].s === 'c'.
   * Mustertext steht erst nach „Fertig“ im DOM. Entwurf: 1,5 s nach der letzten Eingabe, bei blur, Seitenwechsel,
   * visibilitychange/pagehide und vor jedem Neu-Rendern. */
  var WR = DT.writes, wst = null, wTimer = null;   // wst = { id, mode:'edit'|'done', text, last, checks:{}, showTr, msg }
  function writeEntry(id) { var p = ensureProfile(prof()); return WR.get(p, courseId(), id); }
  function writeStatus(id) { return WR.status(writeEntry(id), prog()[id]); }
  function writeHasDraft(id) { var e = writeEntry(id); return !!(e && typeof e.d === 'string' && e.d.trim()); }   // auch Überarbeitung einer geübten Aufgabe
  function writeHead(w) { return uiLang() === 'de' ? w.title : w.sub; }      // title = Deutsch, sub = Türkisch (wie Dialoge)
  function writeSubline(w) { return uiLang() === 'de' ? w.sub : w.title; }
  function writeList(lv) { return DT.catalog.writesOf(K, courseId(), lv); }
  // ADR-15: Schreibaufgaben noch nicht geladener Niveaus – nur IDs aus dem Manifest (zum Zählen und Verlinken)
  function lazyWriteIds(lv) {
    var out = [];
    (lv ? [lv] : LEVELS).forEach(function (l) {
      var key = DT.catalog.levelKey(courseId(), l);
      if (!DT.catalog.levelLoaded(K, key)) { var sm = DT.catalog.levelSummary(K, key); if (sm) out = out.concat(sm.writes); }
    });
    return out;
  }
  function writeListAll() {
    var have = {}, list = writeList(); list.forEach(function (w) { have[w.id] = 1; });
    return list.concat(lazyWriteIds().filter(function (id) { return !have[id]; }).map(function (id) { return { id: id, lazy: true }; })).sort(function (a, b) { return a.id < b.id ? -1 : 1; });
  }
  function writeCounts(list) {
    var c = { n: list.length, done: 0, draft: 0, open: 0 };
    list.forEach(function (w) { var s = writeStatus(w.id); if (s === 'done') c.done++; else if (s === 'submitted') c.open++; if (writeHasDraft(w.id)) c.draft++; });
    return c;
  }
  function fmtStamp(ts, withDate) {
    var d = new Date(ts || 0), loc = uiLang() === 'de' ? 'de-DE' : 'tr-TR';
    try { return (withDate ? d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' : '') + d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function regLabel(r) { return t({ du: 'writeRegDu', Sie: 'writeRegSie', sen: 'writeRegSen', siz: 'writeRegSiz' }[r] || 'writeReg'); }
  function writeBadge(st) {
    return st === 'done' ? '<span class="badge ok">✓ ' + esc(t('writePracticed')) + '</span>'
      : st === 'submitted' ? '<span class="badge primary">' + esc(t('stSubmitted')) + '</span>'
      : st === 'draft' ? '<span class="badge">✎ ' + esc(t('stDraft')) + '</span>'
      : '<span class="badge primary">' + esc(t('newBadge')) + '</span>';
  }
  function writeCard(w, i) {
    return '<a class="topic-card w-card" href="#/write/' + w.id + '"><span class="tc-num">' + DT.catalog.writeLevel(w) + ' · S' + (i + 1) + '</span>' +
      '<span class="tc-title">' + esc(writeHead(w)) + '</span><span class="tc-sub">' + esc(writeSubline(w)) + '</span>' +
      '<div class="tc-foot"><span>' + esc(w.reg) + ' · ' + w.words.min + '–' + w.words.ziel + ' ' + esc(t('wordsShort')) + '</span>' + writeBadge(writeStatus(w.id)) + '</div></a>';
  }
  function writeSection(lv) {
    var wl = writeList(lv), lz = wl.length ? [] : lazyWriteIds(lv);
    if (lz.length) {   // ADR-15: Niveau noch nicht geladen → eine Karte, die das Niveau öffnet
      return '<h3 class="sub-head">✍️ ' + esc(t('writeTitle')) + '</h3><div class="topic-grid"><a class="topic-card w-card" href="#/lessons/' + lv + '"><span class="tc-num">' + lv + '</span>' +
        '<span class="tc-title">' + esc(t('writeTitle')) + '</span><span class="tc-sub">' + esc(t('writeLazy', { n: lz.length })) + '</span></a></div>';
    }
    return wl.length ? '<h3 class="sub-head">✍️ ' + esc(t('writeTitle')) + '</h3><div class="topic-grid">' + wl.map(writeCard).join('') + '</div>' : '';
  }
  function writeCounterHtml() {
    var all = writeListAll(); if (!all.length) return '';
    var c = writeCounts(all), first = all.filter(function (w) { return writeStatus(w.id) !== 'done'; })[0] || all[0];
    var drafts = c.draft ? ' · ' + (c.draft === 1 ? t('writeCounterDraft1') : t('writeCounterDrafts', { e: c.draft })) : '';
    return '<a class="card section w-counter" href="#/write/' + first.id + '"><span aria-hidden="true">✍️</span><span><b>' + esc(t('writeCounter', { d: c.done, n: c.n })) + '</b>' + esc(drafts) + '</span><span class="muted">→</span></a>';
  }
  function writeOpenHtml() {
    var list = writeList().filter(function (w) { return writeHasDraft(w.id) || writeStatus(w.id) === 'submitted'; });
    if (!list.length) return '';
    return '<div class="card section w-open"><h2>✍️ ' + esc(t('writeOpenTitle')) + '</h2><p class="muted small">' + esc(t('writeOpenIntro')) + '</p>' +
      list.map(function (w) {
        var lv = DT.catalog.writeLevel(w);
        return '<a class="w-open-row" href="#/write/' + w.id + '"><span><span class="lvl lvl-' + lv + '">' + lv + '</span> <b>' + esc(writeHead(w)) + '</b></span>' + writeBadge(writeHasDraft(w.id) ? 'draft' : writeStatus(w.id)) + '</a>';
      }).join('') + '</div>';
  }
  function writeCountText(w, n) { return t('writeCount', { n: n, z: w.words.ziel, m: w.words.min }); }
  /** Speichern mit Rücknahme (ADR-13 §3): nie bei nur-lesend/neueren Daten; Fehler → Meldung statt Neu-Rendern */
  function writeCommit(id, fn) {
    if (readOnly || newerData || (storageBroken && !db.active)) return { ok: false, error: 'readonly' };
    var r;
    try { r = WR.commit(localStorage, db, APP_VERSION, ensureProfile(prof()), courseId(), id, fn); } catch (e) { r = { ok: false, error: 'save' }; }
    if (r.ok) saveFailed = false; else if (r.error === 'save') saveFailed = true;
    return r;
  }
  function writeErrMsg(r) { return r.error === 'budget' ? t('writeFull') : r.error === 'readonly' ? t('writeReadOnly') : t('writeNotSaved'); }
  function setWriteMsg(msg, alert) {
    if (wst) { wst.msg = msg; wst.msgAlert = !!alert; }
    var el = document.getElementById('w-saved'); if (!el) return;
    el.textContent = msg; el.classList.toggle('w-alert', !!alert);
  }
  function flushDraft() {
    clearTimeout(wTimer); wTimer = null;
    var ta = document.getElementById('w-text');
    if (!ta || !wst || wst.mode !== 'edit' || ta.getAttribute('data-id') !== wst.id) return;
    var id = wst.id, val = ta.value; wst.text = val;
    if (val === wst.last) return;
    var r = writeCommit(id, function () { return WR.put(prof(), courseId(), id, val, Date.now()); });
    if (r.ok) wst.last = val;   // nur bei Erfolg – sonst wird beim nächsten Anlass erneut gespeichert
    if (r.ok) { if (r.changed) setWriteMsg(val.trim() ? t('writeSaved', { t: fmtStamp(Date.now()) }) : '', false); }
    else setWriteMsg(writeErrMsg(r), true);
  }
  function writeVersionsHtml(e) {
    if (!e) return '';
    var parts = [];
    // [Überschrift, Text, archiviert?, Teil für WR.removePart, Index]
    if (WR.isArchived(e)) parts.push([t('writeEarlier', { d: fmtStamp(e.t, true) }), e.x, true, 'x', 0]);
    if (typeof e.x0 === 'string') parts.push([t('writeFirst') + (e.t0 ? ' · ' + fmtStamp(e.t0, true) : ''), e.x0, false, 'x0', 0]);
    if (typeof e.xk === 'string') e.xk.split(WR.SEP).forEach(function (x, i) { parts.push([t('writeRescued'), x, false, 'xk', i]); });
    if (!parts.length) return '';
    var tgt = course().target;
    return parts.map(function (x) {
      return '<details class="card section w-archive"><summary>' + esc(x[2] ? x[0] : t('writeVersions') + ': ' + x[0]) + '</summary><div class="w-text" lang="' + tgt + '">' + esc(x[1]) + '</div>' +
        '<div class="btn-row"><button type="button" class="btn small danger" data-act="w-del-part" data-part="' + x[3] + '" data-i="' + x[4] + '">🗑️ ' + esc(t('writeDelVersion')) + '</button></div></details>';
    }).join('');
  }
  function writeModelCol(w) {
    var tgt = course().target, sh = !!(wst && wst.showTr);
    return '<div class="card w-col w-model"><div class="w-col-head"><h3>' + esc(t('writeModel')) + '</h3><div class="btn-row">' +
      '<button class="btn small" data-act="play-say" data-say="' + esc(plain(w.model)) + '" aria-label="' + esc(t('listen') + ': ' + t('writeModel')) + '">🔊</button>' +
      '<button class="btn small" data-act="w-tr" aria-pressed="' + sh + '">' + esc(t('writeShowTr')) + '</button></div></div>' +
      '<div class="w-text" lang="' + tgt + '">' + esc(w.model) + '</div>' +
      '<div class="w-text w-trans" lang="' + uiLang() + '"' + (sh ? '' : ' hidden') + '>' + esc(w.modeln) + '</div>' +
      '<details class="w-why"><summary>' + esc(t('writeWhyModel')) + '</summary><p>' + md(w.e) + '</p></details></div>';
  }
  function viewWrite(id) {
    var w = K.writes && K.writes[id];
    if (!w || id.indexOf(courseId() + '-') !== 0) return '<h1>✍️ ' + esc(t('writeTitle')) + '</h1><div class="card empty"><p>' + esc(t('writeNotFound')) + '</p><a class="btn" href="#/lessons">' + esc(t('goLessons')) + '</a></div>';
    var e = writeEntry(id), st = writeStatus(id), tgt = course().target, cur = WR.hasCurrent(e);
    if (!wst || wst.id !== id) {
      var start = e && typeof e.d === 'string' ? e.d : (cur ? e.x : '');
      wst = { id: id, mode: (e && typeof e.d === 'string') || !cur ? 'edit' : 'done', text: start, last: start, checks: {}, showTr: false,
        msg: e && e.d && e.dt ? t('writeSavedAt', { t: fmtStamp(e.dt, true) }) : '' };
      if (st === 'done') w.check.forEach(function (_, i) { wst.checks[i] = true; });
    }
    var html = '<h1>✍️ ' + esc(writeHead(w)) + '</h1><p class="muted">' + esc(writeSubline(w)) + '</p>' +
      '<p class="w-note small">ℹ️ ' + esc(t('writeNoGrade')) + '</p>' +
      '<div class="card section w-task"><h2>' + esc(t('writeTask')) + '</h2><p>' + md(w.task) + '</p><ul class="w-points">' +
        w.points.map(function (x) { return '<li>' + md(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="w-meta"><span class="badge primary" title="' + esc(t('writeReg')) + '">' + esc(t('writeReg')) + ': ' + esc(regLabel(w.reg)) + '</span> <span class="muted small">' + esc(t('writeWordsGoal', { z: w.words.ziel, m: w.words.min })) + '</span></div></div>';
    if (wst.mode === 'edit') {
      var n = WR.countWords(wst.text);
      html += '<div class="card section w-editor">' +
        ((w.chunks || []).length ? '<h2>' + esc(t('writeChunks')) + '</h2><p class="muted small" id="w-chunks-hint">' + esc(t('writeChunksHint')) + '</p><div class="w-chunks" role="group" aria-describedby="w-chunks-hint">' +
          w.chunks.map(function (c, i) { return '<button type="button" class="chip" data-act="w-chunk" data-i="' + i + '" lang="' + tgt + '">' + esc(c) + '</button>'; }).join('') + '</div>' : '') +
        '<label for="w-text" class="w-label"><b>' + esc(t('writeYourText')) + '</b></label>' +
        '<textarea class="input w-area" id="w-text" data-id="' + id + '" rows="8" maxlength="' + WR.MAX_FIELD + '" lang="' + tgt + '" spellcheck="true" autocomplete="off" aria-describedby="w-count w-saved"></textarea>' +
        charBar() +
        '<div class="w-status"><span id="w-count" class="w-count">' + esc(writeCountText(w, n)) + '</span><span id="w-saved" class="small' + (wst.msgAlert ? ' w-alert' : ' muted') + '" role="status" aria-live="polite">' + esc(wst.msg || '') + '</span></div>' +
        '<p id="w-min" class="muted small"' + (n && n < w.words.min ? '' : ' hidden') + '>' + esc(t('writeBelowMin', { m: w.words.min })) + '</p>' +
        '<div class="btn-row"><button class="btn primary" id="w-done" data-act="w-done"' + (n ? '' : ' disabled') + '>✓ ' + esc(t('writeDone')) + '</button>' +
        '<button class="btn" data-act="w-copy">📋 ' + esc(t('writeCopy')) + '</button></div></div>';
      if (cur) html += '<div class="w-compare section">' + writeModelCol(w) + '</div>';   // nach „Überarbeiten“ bleibt der Mustertext sichtbar
    } else {
      var txt = e.x, cnt = WR.countWords(txt), miss = WR.missingPoints(w, txt, DT.check.fold);
      var wh = cnt < w.words.min ? t('writeHintShort', { n: cnt, m: w.words.min }) : cnt > w.words.ziel * 1.5 ? t('writeHintLong', { n: cnt, z: w.words.ziel }) : t('writeHintOk', { n: cnt });
      var all = w.check.every(function (_, i) { return wst.checks[i]; });
      html += '<div class="card section w-hints" id="w-hints"><h2>' + esc(t('writeHints')) + '</h2><ul><li>' + esc(wh) + '</li>' +
          miss.map(function (i) { return '<li>' + esc(t('writeMissing', { p: plain(w.points[i]) })) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="w-compare section"><div class="card w-col"><div class="w-col-head"><h3>' + esc(t('writeYours')) + '</h3><span class="muted small">' + esc(fmtStamp(e.t, true)) + '</span></div><div class="w-text" lang="' + tgt + '">' + esc(txt) + '</div></div>' + writeModelCol(w) + '</div>' +
        '<div class="card section w-check"><h2>' + esc(t('writeChecklist')) + '</h2><p class="muted small">' + esc(t('writeChecklistIntro')) + '</p>' +
          w.check.map(function (c, i) {
            return '<div class="w-ck"><label><input type="checkbox" data-act="w-ck" data-i="' + i + '"' + (wst.checks[i] ? ' checked' : '') + (st === 'done' ? ' disabled' : '') + '><span>' + md(c.k) + '</span></label>' +
              '<details><summary>' + esc(t('writeWhy')) + '</summary><p>' + md(c.e) + '</p></details></div>';
          }).join('') + '</div>' +
        '<div class="card section w-mist"><h2>' + esc(t('writeMistakes')) + '</h2>' +
          w.mistakes.map(function (m) { return '<div class="w-m"><div><s lang="' + tgt + '">' + esc(m.bad) + '</s> <span aria-hidden="true">→</span> <b lang="' + tgt + '">' + esc(m.good) + '</b></div><p class="small">' + md(m.why) + '</p></div>'; }).join('') + '</div>' +
        '<div class="btn-row section">' + (st === 'done' ? '<span class="badge ok w-done-badge">✓ ' + esc(t('writePracticed')) + '</span>'
          : '<button class="btn primary" id="w-ok" data-act="w-practiced" aria-describedby="w-ok-hint"' + (all ? '' : ' disabled') + '>✓ ' + esc(t('writePracticedBtn')) + '</button>') +
          '<button class="btn" data-act="w-revise">✏️ ' + esc(t('writeRevise')) + '</button><button class="btn" data-act="w-copy">📋 ' + esc(t('writeCopy')) + '</button></div>' +
        (st === 'done' ? '' : '<p class="muted small" id="w-ok-hint">' + esc(t('writeTickAll')) + '</p>');
    }
    return html + writeVersionsHtml(e) +
      (e ? '<div class="btn-row section"><button type="button" class="btn small danger" data-act="w-del-entry">🗑️ ' + esc(t('writeDelEntry')) + '</button></div>' : '');
  }
  function writeCopy() {
    var ta = document.getElementById('w-text'), e = wst && writeEntry(wst.id), txt = ta ? ta.value : (e && e.x) || '';
    if (!txt) return;
    var done = function () { toast(t('writeCopied')); };
    var fallback = function () {
      var tmp = document.createElement('textarea'); tmp.value = txt; tmp.setAttribute('readonly', ''); tmp.style.position = 'fixed'; tmp.style.opacity = '0';
      document.body.appendChild(tmp); tmp.select(); try { if (document.execCommand('copy')) done(); } catch (er) { /* Nutzer kopiert von Hand */ } tmp.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  }
  function writeInput(ta) {
    if (!wst) return;
    var w = K.writes[wst.id]; wst.text = ta.value;
    var n = WR.countWords(ta.value), c = document.getElementById('w-count'), b = document.getElementById('w-done'), m = document.getElementById('w-min');
    if (c) c.textContent = writeCountText(w, n);
    if (b) b.disabled = !n;
    if (m) { if (n && n < w.words.min) m.removeAttribute('hidden'); else m.setAttribute('hidden', ''); }
    clearTimeout(wTimer); wTimer = setTimeout(flushDraft, 1500);
  }
  function writeTextsTxt(p) {
    var out = [];
    ['de', 'tr'].forEach(function (c) {
      var m = (p.writes && p.writes[c]) || {};
      Object.keys(m).sort().forEach(function (id) {
        var e = m[id], w = K.writes[id], head = '=== ' + id + (w ? ' · ' + w.title + ' / ' + w.sub : '') + ' ===';
        var blk = [head];
        if (typeof e.x === 'string') blk.push('[' + fmtStamp(e.t, true) + ']\n' + e.x);
        if (typeof e.x0 === 'string') blk.push('[' + t('writeFirst') + (e.t0 ? ' · ' + fmtStamp(e.t0, true) : '') + ']\n' + e.x0);
        if (typeof e.xk === 'string') blk.push('[' + t('writeRescued') + ']\n' + e.xk);
        if (typeof e.d === 'string') blk.push('[' + t('stDraft') + (e.dt ? ' · ' + fmtStamp(e.dt, true) : '') + ']\n' + e.d);
        out.push(blk.join('\n\n'));
      });
    });
    return out.join('\n\n\n');
  }
  function storageUseHtml() {
    var tot = 0, wsz = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('dt-') === 0) tot += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) { /* ohne Zugriff: 0 */ }
    Object.keys(db.profiles || {}).forEach(function (pid) { wsz += WR.size(db.profiles[pid]) * 2; });
    var kb = function (b) { return Math.max(0, Math.round(b / 1024)).toLocaleString(uiLang() === 'de' ? 'de-DE' : 'tr-TR'); };
    return '<p class="small" id="storage-use">💾 ' + esc(t('storageUse', { x: kb(tot), y: kb(wsz) })) + '</p>';
  }

  function viewGaps() {
    var ids = wrongIds(), p = prog();
    var head = '<h1>🎯 ' + esc(t('gaps')) + '</h1><p class="muted">' + esc(t('gapsIntro')) + '</p>';
    var list;
    if (!ids.length) {
      list = '<div class="card empty"><div class="big">🌟</div><p>' + esc(sumStats(allTopics()).answered ? t('noMistakes') : t('gapsEmptyNew')) + '</p><a class="btn" href="#/lessons">' + esc(t('goLessons')) + '</a></div>';
    } else {
      var groups = {};
      ids.forEach(function (id) { var tid = EXI[id].topicId; (groups[tid] = groups[tid] || []).push(id); });
      list = '<div class="btn-row" style="margin:6px 0 18px"><a class="btn primary" href="#/practice">▶ ' + esc(t('practiceAll')) + ' (' + ids.length + ')</a></div>' +
        Object.keys(groups).map(function (tid) {
          var tp = topicById(tid);
          return '<div class="card gap-group"><div class="gap-group-head"><div><span class="lvl lvl-' + tp.level + '">' + tp.level + '</span> <b>' + esc(tp.title) + '</b> <span class="muted small">· ' + esc(tp.sub) + '</span></div>' +
            '<a class="btn small" href="#/topic/' + tid + '/review">' + esc(t('practiceTopic')) + ' (' + groups[tid].length + ')</a></div>' +
            groups[tid].map(function (id) {
              var it = exById(id), r = p[id]; if (!it) return ''; var ex = it.ex;
              var q = ex.role ? (ex.ctx.length ? '🎭 ' + ex.ctx[ex.ctx.length - 1].s + ': „' + plain(ex.ctx[ex.ctx.length - 1].t) + '“' : t('roleQ', { r: roleName({ topic: tp }) })) : ex.t === 'cloze' ? (ex.q || '') + ' ' + ex.text.replace(/\{\d+\}/g, '[…]') : ex.t === 'sort' ? (ex.q || '') + ' ' + ex.items.map(function (x) { return x[0]; }).join(', ')
                : ex.t === 'match' ? ex.q + ' ' + ex.p.map(function (x) { return x[0]; }).join(', ')
                : (ex.t === 'dictation' ? (ex.q || t('dictationQ')) + ' „' + ex.say + '“' : (ex.t === 'listen' ? (ex.q || t('listenQ')) + ' 🔊 „' + ex.say + '“' : ex.q));
              var sol = (ex.t === 'mc' || ex.t === 'listen') ? ex.o[ex.a] : (ex.t === 'cloze' || ex.t === 'sort') ? evaluate(ex, { gaps: {}, assign: [] }).correct : (ex.t === 'match' ? ex.p.map(function (x) { return x[0] + ' = ' + x[1]; }).join(' · ') : ex.a[0]);
              return '<div class="gap-item"><span class="gi-q">' + md(q) + '</span><span class="badge bad">' + (r.w || 1) + esc(t('times')) + '</span>' +
                '<div class="gi-meta"><span>' + esc(t('lastWrong')) + ': <s>' + md(r.a || '–') + '</s></span><span>' + esc(t('solution')) + ': <b>' + md(sol) + '</b></span></div></div>';
            }).join('') + '</div>';
        }).join('');
    }
    // Problemstellen
    var probs = allTopics().filter(function (x) { return x.avail; }).map(function (x) { var st = topicStats(x); return { tp: x, st: st, rate: st.answered ? st.firstW / st.answered : 0 }; })
      .filter(function (x) { return x.st.firstW > 0; }).sort(function (a, b) { return b.rate - a.rate; });
    var probHtml = probs.length ? '<div class="card section"><h2>' + esc(t('problemAreas')) + '</h2><p class="muted small">' + esc(t('problemIntro')) + '</p>' +
      probs.map(function (x) {
        return '<div class="problem"><a href="#/topic/' + x.tp.id + '/learn">' + esc(x.tp.title) + ' <span class="muted small">· ' + x.tp.level + '</span></a>' +
          '<div class="bar thin" title="' + esc(t('errorRate')) + '"><span class="fill" style="width:' + Math.round(x.rate * 100) + '%"></span></div><span class="small" style="text-align:right">' + fmtPct(Math.round(x.rate * 100)) + '</span></div>';
      }).join('') + '</div>' : '';
    return head + list + writeOpenHtml() + probHtml;
  }
  function viewPractice() {
    if (!player || player.key !== 'gaps') {
      var q = wrongIds();
      if (!q.length) return '<h1>' + esc(t('mixedPractice')) + '</h1><div class="card empty"><div class="big">🌟</div><p>' + esc(t('noMistakes')) + '</p></div>';
      newPlayer('gaps', 'gaps', shuffle(q), null);
    }
    return '<div class="crumbs"><a href="#/gaps">' + esc(t('gaps')) + '</a></div><h1>🔁 ' + esc(t('mixedPractice')) + '</h1><p class="muted">' + esc(t('fromAllTopics')) + '</p>' + renderPlayer();
  }

  /* ================= Gesamtüberblick ================= */
  function viewOverview() {
    var all = allTopics(), tot = sumStats(all);
    var legend = '<div class="legend"><span><i style="background:var(--ok)"></i>' + esc(t('correct')) + '</span><span><i style="background:var(--bad)"></i>' + esc(t('wrong')) + '</span><span><i style="background:var(--surface-3)"></i>' + esc(t('open')) + '</span></div>';
    var sl = splitLevels();
    var levelCard = function (lv) {
      var list = levelTopics(lv), s = sumStats(list);
      var rows = list.map(function (tp) {
        var x = topicStats(tp);
        if (!hasContent(tp)) return '<div class="ov-row planned"><div><div class="t-title">' + esc(tp.title) + '</div><div class="t-sub">' + esc(tp.sub) + '</div></div><div class="ov-bar"><span class="badge">' + esc(t('planned')) + '</span></div><span class="num">–</span><span class="num">–</span><span class="num">–</span></div>';
        return '<div class="ov-row"><div><a class="t-title" href="#/topic/' + tp.id + '/' + (x.answered ? 'exercises' : 'learn') + '">' + esc(tp.title) + '</a><div class="t-sub">' + esc(tp.sub) + ' · ' + x.n + ' ' + esc(t('tasks')) + '</div></div>' +
          '<div class="ov-bar"><div class="bar"><span class="ok" style="width:' + pct(x.c, x.n) + '%"></span><span class="bad" style="width:' + pct(x.w, x.n) + '%"></span></div></div>' +
          '<span class="num ok">' + fmtPct(pct(x.c, x.n)) + '</span><span class="num bad">' + fmtPct(pct(x.w, x.n)) + '</span><span class="num">' + fmtPct(pct(x.o, x.n)) + '</span></div>';
      }).join('');
      return '<div class="card section"><div class="level-head"><span class="lvl lvl-' + lv + '">' + lv + '</span><h2>' + esc(levelName(lv)) + buildingBadge(lv) + '</h2>' +
        (s.n ? '<span class="muted small">' + esc(t('total')) + ': <b style="color:var(--ok)">' + fmtPct(pct(s.c, s.n)) + ' ' + esc(t('correct')) + '</b> · <b style="color:var(--bad)">' + fmtPct(pct(s.w, s.n)) + ' ' + esc(t('wrong')) + '</b> · ' + fmtPct(pct(s.o, s.n)) + ' ' + esc(t('open')) + '</span>' : '<span class="badge">' + esc(t('comingSoon')) + '</span>') + '</div>' +
        (s.n ? skillBars(lv) : '') +
        '<div class="ov-row head"><span>' + esc(t('topic')) + '</span><span class="ov-bar"></span><span class="num">✓</span><span class="num">✗</span><span class="num">○</span></div>' + rows + '</div>';
    };
    var html = sl.live.map(levelCard).join('') + (sl.planned.length ? '<details class="planned-levels"><summary>' + esc(sl.label + ' · ' + t('plannedLevels')) + '</summary>' + sl.planned.map(levelCard).join('') + '</details>' : '');
    return '<div class="section-head"><h1>📊 ' + esc(t('overview')) + '</h1>' + legend + '</div><p class="muted">' + esc(t('overviewIntro')) + '</p>' +
      '<div class="card"><div class="section-head"><b>' + esc(t('totalProgress', { lv: splitLevels().live.join(', ') })) + '</b><span><b style="color:var(--ok)">' + tot.c + '</b> ✓ · <b style="color:var(--bad)">' + tot.w + '</b> ✗ · ' + tot.o + ' ○ / ' + tot.n + '</span></div>' +
      '<div class="bar thick"><span class="ok" style="width:' + pct(tot.c, tot.n) + '%"></span><span class="bad" style="width:' + pct(tot.w, tot.n) + '%"></span></div></div>' + writeCounterHtml() + badgesCard() + html;
  }

  /* ================= Einstellungen ================= */
  function viewSettings() {
    var th = db.theme || 'system';
    var themeSeg = '<div class="seg">' + [['light', t('light')], ['dark', t('dark')], ['system', t('system')]].map(function (x) {
      return '<button data-act="set-theme" data-v="' + x[0] + '" class="' + (th === x[0] ? 'on' : '') + '" aria-pressed="' + (th === x[0]) + '">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
    var ul = (db.uiLang && DT.translator && DT.translator.isSupported(db.uiLang)) ? db.uiLang : 'auto';
    var uiLangOpts = '<option value="auto"' + (ul === 'auto' ? ' selected' : '') + '>' + esc(t('uiLangAuto')) + '</option>' +
      (DT.translator ? DT.translator.LANGS : []).map(function (l) {
        return '<option value="' + l.code + '"' + (ul === l.code ? ' selected' : '') + '>' + esc(l.name) + '</option>';
      }).join('');
    var uiLangSeg = '<div class="settings-lang-row">' +
      '<div class="seg">' + [['auto', t('uiLangAuto')], ['de', 'Deutsch'], ['tr', 'Türkçe'], ['en', 'English']].map(function (x) {
        return '<button data-act="set-uilang" data-v="' + x[0] + '" class="' + (ul === x[0] ? 'on' : '') + '" aria-pressed="' + (ul === x[0]) + '">' + esc(x[1]) + '</button>';
      }).join('') + '</div>' +
      '<select class="input lang-select" data-act="set-uilang-select" aria-label="' + esc(t('uiLangTitle')) + '">' + uiLangOpts + '</select></div>';
    var uiLangNote = uiLang() !== course().ui
      ? '<p class="small" style="margin-top:8px;color:var(--ok)">✓ ' + esc(DT.translator ? DT.translator.langName(uiLang()) : uiLang()) + ' · ' + esc(t('uiLangHint')) + '</p>'
      : '';
    var courseSeg = '<div class="seg seg-rows">' + ['de', 'tr'].map(function (cid) {
      var c = K.courses[cid];
      return '<button data-act="set-course" data-v="' + cid + '" class="' + (courseId() === cid ? 'on' : '') + '" aria-pressed="' + (courseId() === cid) + '">' + flag(cid) + ' ' + esc(c.label) + '</button>';
    }).join('') + '</div>';
    var profiles = Object.keys(db.profiles).map(function (id) {
      var p = db.profiles[id], isA = id === db.active;
      return '<div class="profile-row"><div><b>' + esc(p.name || '—') + '</b> ' + (isA ? '<span class="badge ok">' + esc(t('active')) + '</span>' : '') +
        ' <span class="muted small">' + flag(p.course) + ' ' + esc(K.courses[p.course].label) + '</span></div><div class="btn-row">' +
        (isA ? '' : '<button class="btn small" data-act="switch-profile" data-id="' + id + '">' + esc(t('switchTo')) + '</button>') +
        (Object.keys(db.profiles).length > 1 ? '<button class="btn small danger" data-act="delete-profile" data-id="' + id + '">' + esc(t('del')) + '</button>' : '') + '</div></div>';
    }).join('');
    return '<h1>⚙️ ' + esc(t('settings')) + '</h1>' + qrPartNoteHtml() + transferDoneHtml() + transferPendingHtml() + transferCardHtml() +
      '<div class="card section"><h2>' + esc(t('theme')) + '</h2>' + themeSeg + '</div>' +
      '<div class="card section"><h2>🌐 ' + esc(t('uiLangTitle')) + '</h2><p class="muted small">' + esc(t('uiLangHint')) + '</p>' + uiLangSeg + uiLangNote + '</div>' +
      '<div class="card section"><h2>' + esc(t('course')) + '</h2>' + courseSeg + '</div>' +
      '<div class="card section"><h2>🎯 ' + esc(t('dailyGoal')) + '</h2><p class="muted small">' + esc(t('dailyGoalIntro')) + '</p><div class="seg">' + [5, 10, 20].map(function (g) {
        var on = (ensureProfile(prof()).daily.goal || 10) === g;
        return '<button data-act="set-goal" data-v="' + g + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + g + ' ' + esc(t('perDay')) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="card section"><h2>' + esc(t('profiles')) + '</h2><p class="muted small">' + esc(t('profilesIntro')) + '</p>' + profiles +
        '<form class="inline-form" data-form="new-profile"><input class="input" name="name" maxlength="30" placeholder="' + esc(t('namePh')) + '" required><button class="btn" type="submit">+ ' + esc(t('newProfile')) + '</button></form></div>' +
      '<div class="card section"><h2>🔊 ' + esc(t('voiceTitle')) + '</h2>' + voiceSettingsHtml() + '</div>' +
      '<div class="card section"><h2>' + esc(t('appCard')) + '</h2><p class="muted small">' + esc(t(isStandalone() ? 'appInstalled' : 'appCardText')) + '</p><a class="btn" href="#/app">' + esc(t('appOpen')) + ' →</a></div>' +
      '<div class="card section"><h2>' + esc(t('data')) + '</h2><p class="muted small">' + esc(t('storageNote')) + '</p>' + storageUseHtml() + '<div class="btn-row">' +
        '<button class="btn" data-act="goto-transfer">' + esc(t('gotoTransfer')) + '</button>' +
        '<button class="btn" data-act="export">' + esc(t('exportBtn')) + '</button>' +
        '<label class="btn" style="cursor:pointer">' + esc(t('importBtn')) + '<input type="file" accept="application/json,.json" data-act="import" hidden></label></div>' +
        '<h3>✍️ ' + esc(t('writeTitle')) + '</h3><div class="btn-row">' +
        '<button class="btn" data-act="w-download">' + esc(t('myTextsDownload')) + '</button>' +
        '<button class="btn danger" data-act="w-delete">' + esc(t('myTextsDelete')) + '</button></div>' +
        '<div class="reset-box"><label class="check-row"><input type="checkbox" id="reset-texts"> <span>' + esc(t('resetAlsoTexts')) + '</span></label>' +
        '<p class="muted small">' + esc(t('resetKeepsTexts')) + '</p>' +
        '<button class="btn danger" data-act="reset-course">' + esc(t('resetCourse')) + '</button></div></div>' +
      '<div class="card section"><h2>⚖️ ' + esc(t('legal')) + '</h2><p class="muted small">' + esc(t('legalIntro')) + '</p><a class="btn" href="#/legal">' + esc(t('legalOpen')) + '</a></div>';
  }

  /* ================= Abzeichen & Zertifikat (ADR-9) ================= */
  /* Fertigkeiten eines Niveaus (DT.catalog.skillOf) – nur berechnet, nichts gespeichert. forCert: übersprungene Themen fallen heraus */
  function skillsOf(lv, forCert) {
    var cid = courseId();
    return DT.catalog.skillOf(K, cid, lv, prog(), { skip: forCert ? (ensureProfile(prof()).skip[cid] || {}) : null, writeDone: function (id) { return writeStatus(id) === 'done'; } });
  }
  function certStatus(lv) {   // Regeln als Daten: DT.catalog.CERT_RULES / certCheck (ADR-11.6)
    var cid = courseId(), pr = prog(), n = 0, c = 0, rule = DT.catalog.CERT_RULES[lv];
    levelTopics(lv).forEach(function (tp) {
      if (!tp.avail || isSkipped(tp.id)) return;          // per Einstufung übersprungene Themen fallen aus dem Nenner
      tp.data.exercises.forEach(function (ex) { if (!isCountable(ex)) return; n++; if (pr[ex.id] && pr[ex.id].s === 'c') c++; });
    });
    var words = DT.vocab.wordsOf(K, cid, lv).map(function (w) { return w.id; });
    var ws = DT.srs.stats(ensureProfile(prof()), cid, words);
    var lkey = DT.catalog.levelKey(cid, lv), lsm = DT.catalog.levelLoaded(K, lkey) ? null : DT.catalog.levelSummary(K, lkey);
    if (lsm) { words = { length: lsm.words }; ws = { sicher: 0 }; }   // ADR-15: ungeladen → Anzahl aus dem Manifest, ohne Fortschritt
    var r = DT.catalog.certCheck(rule, { c: c, n: n, wk: ws.sicher, wn: words.length, skills: rule && rule.skill ? skillsOf(lv, true) : null });
    // A1-Aufrüstung P0: einmal erworben = bleibt (Abzeichen „<kurs>:cert-<Niveau>“), auch wenn neue Inhalte die Live-Rechnung senken
    var held = rule ? DT.badges.certAt(ensureProfile(prof()), cid, lv) : 0, live = !!rule && r.ok;
    return { c: c, n: n, wk: ws.sicher, wn: words.length, exPct: pct(c, n), wPct: pct(ws.sicher, words.length), ok: live || !!held, live: live, held: held, exOk: r.exOk, wOk: r.wOk, skills: r.skills, writes: r.writes, opinion: r.opinion, rule: rule };
  }
  var SKILL_ROWS = [['grammar', '📖', 'skGrammar'], ['read', '📄', 'skRead'], ['listen', '🎧', 'skListen'], ['dialog', '💬', 'skDialog'], ['write', '✍️', 'skWrite'], ['speak', '🎤', 'skSpeak']];
  function skillLabel(k) { var r = SKILL_ROWS.filter(function (x) { return x[0] === k; })[0]; return r ? t(r[2]) : k; }
  /* Fertigkeits-Balken je Niveau (A2-Konzept §8): gewertet = richtig/falsch wie bei Themen, Schreiben/Sprechen = geübt. Ohne Druck: keine Ziele, keine Warnungen */
  function skillBars(lv) {
    var sk = skillsOf(lv, false), rows = SKILL_ROWS.filter(function (r) { return sk[r[0]].n > 0; });
    if (!rows.length) return '';
    return '<div class="skills" role="list" aria-label="' + esc(t('skillsTitle', { lv: lv })) + '">' + rows.map(function (r) {
      var x = sk[r[0]], prac = r[0] === 'write' || r[0] === 'speak';
      var bar = prac ? '<span class="fill" style="width:' + pct(x.done, x.n) + '%"></span>'
        : '<span class="ok" style="width:' + pct(x.c, x.n) + '%"></span><span class="bad" style="width:' + pct(x.w, x.n) + '%"></span>';
      var num = prac ? t('skPracticed', { d: x.done, n: x.n }) : x.c + ' / ' + x.n;
      return '<div class="sk-row" role="listitem"><span class="sk-l"><span aria-hidden="true">' + r[1] + '</span> ' + esc(t(r[2])) + '</span>' +
        '<div class="bar thin" aria-hidden="true">' + bar + '</div><span class="sk-n small">' + esc(num) + (prac ? '' : ' <span class="muted">· ' + fmtPct(pct(x.c, x.n)) + '</span>') + '</span></div>';
    }).join('') + '</div>';
  }
  function skillActive(sk) { return ['grammar', 'read', 'listen', 'dialog'].some(function (k) { return sk[k].c + sk[k].w > 0; }) || sk.speak.done > 0 || sk.write.done > 0; }
  // Dashboard: ein Niveau – das Fokus-Niveau, wenn dort schon geübt wurde, sonst das höchste Niveau mit eigenem Fortschritt
  function skillsLevel(live) {
    var f = focusLevel(), act = live.filter(function (lv) { return skillActive(skillsOf(lv, false)); });
    return act.indexOf(f) >= 0 ? f : act[act.length - 1] || null;
  }
  function skillsCard(lv) {
    if (!lv) return '';
    var bars = skillBars(lv);
    return bars ? '<div class="card section"><div class="section-head"><h2>' + esc(t('skillsTitle', { lv: lv })) + '</h2><a href="#/overview">' + esc(t('overview')) + ' →</a></div>' + bars + '<p class="muted small" style="margin:8px 0 0">' + esc(t('skillsNote')) + '</p></div>' : '';
  }
  function badgeCtx() {
    var p = ensureProfile(prof()), cid = courseId(), pr = prog(), ctx = { answered: 0, topicsDone: 0, dialogsDone: 0, dialogsAll: 0, fixed: 0 }, a2Topics = 0, b1Topics = 0;
    allTopics().forEach(function (tp) {
      if (!tp.avail) return;
      var s = topicStats(tp); ctx.answered += s.answered;
      if (tp.kind === 'dialog' && tp.level === 'A1') ctx.dialogsAll++;   // ADR-11.6: nur A1, damit neue A2-Dialoge das Abzeichen nicht erschweren
      if (s.n && s.c === s.n) { if (tp.kind === 'dialog') { if (tp.level === 'A1') ctx.dialogsDone++; } else if (!tp.kind) { ctx.topicsDone++; if (tp.level === 'A2') a2Topics++; if (tp.level === 'B1') b1Topics++; } }
    });
    Object.keys(pr).forEach(function (id) { if (EXI[id] && pr[id].f === 'w' && pr[id].s === 'c') ctx.fixed++; });
    var words = DT.vocab.wordsOf(K, cid, 'A1').map(function (w) { return w.id; });
    ctx.wordsKnown = DT.srs.stats(p, cid, words).sicher; ctx.wordsTotal = words.length;
    var log = (p.daily && p.daily.log) || {};
    ctx.streak = DT.daily.streak(log, todayKey()).days;
    ctx.goalDays = Object.keys(log).filter(function (k) { return DT.daily.reached(log[k]); }).length;
    ctx.cert = { A1: certStatus('A1').ok, A2: levelComplete('A2') && certStatus('A2').ok, B1: levelComplete('B1') && certStatus('B1').ok };   // B1 gilt erst, wenn B1 in complete steht
    // A2-Abzeichen: alles aus dem vorhandenen Fortschritt abgeleitet (kein neues Speicherfeld)
    var sk2 = skillsOf('A2', false), w2 = DT.vocab.wordsOf(K, cid, 'A2').map(function (w) { return w.id; });
    ctx.a2 = { topicsDone: a2Topics, writesDone: sk2.write.done, listenOk: sk2.listen.c, speakDone: sk2.speak.done,
      wordsKnown: w2.length ? DT.srs.stats(p, cid, w2).sicher : 0, wordsTotal: w2.length, complete: levelComplete('A2') };
    var sk3 = skillsOf('B1', false), w3 = DT.vocab.wordsOf(K, cid, 'B1').map(function (w) { return w.id; });
    ctx.b1 = { topicsDone: b1Topics, writesDone: sk3.write.done, wordsKnown: w3.length ? DT.srs.stats(p, cid, w3).sicher : 0, wordsTotal: w3.length, complete: levelComplete('B1') };
    return ctx;
  }
  function checkBadges(quiet) {   // am Sitzungsende und beim Dashboard (nicht bei jedem Render)
    var p = ensureProfile(prof()), fresh = DT.badges.award(p, courseId(), badgeCtx());
    if (fresh.length) {
      save();
      if (!quiet) setTimeout(function () {
        toast(fresh.length === 1 ? fresh[0].icon + ' ' + t('badgeNew') + ': ' + fresh[0].title[uiLang() === 'de' ? 0 : 1]
          : fresh.map(function (b) { return b.icon; }).join(' ') + ' ' + t('badgesNew', { n: fresh.length }));
      }, 400);
    }
    return fresh;
  }
  /* A1-Aufrüstung P0: wächst ein Niveau (Inhaltsfeld ext:1, kein Speicherfeld), sinken Prozente bei Bestandsnutzern.
   * Ruhiger Hinweis mit getrennten Zahlen – nur wenn es Erweiterungen gibt und schon Fortschritt im Grundstock da ist.
   * kind: 'ex' (Aufgaben richtig) | 'words' (Wörter sicher) */
  function extNote(lv, kind) {
    var p = ensureProfile(prof()), cid = courseId(), sp, started;
    if (kind === 'words') {
      var ws = DT.vocab.wordsOf(K, cid, lv), base = [], ext = [];
      ws.forEach(function (w) { (w.ext ? ext : base).push(w.id); });
      if (!ext.length) return '';
      var sb = DT.srs.stats(p, cid, base), se = DT.srs.stats(p, cid, ext);
      sp = { base: { n: base.length, d: sb.sicher }, ext: { n: ext.length, d: se.sicher } };
      started = sb.neu < base.length;
    } else {
      var pr = prog(), items = [];
      started = false;
      levelTopics(lv).forEach(function (tp) {
        if (!tp.avail) return;
        tp.data.exercises.forEach(function (ex) {
          if (!isCountable(ex)) return;
          var x = !!(ex.ext || tp.data.ext); items.push({ ext: x, done: !!(pr[ex.id] && pr[ex.id].s === 'c') });
          if (!x && pr[ex.id]) started = true;
        });
      });
      sp = DT.catalog.extSplit(items);
      if (!sp.ext.n) return '';
    }
    if (!started) return '';
    return '<p class="muted small ext-note">ℹ️ ' + esc(t('extNote', { lv: lv, b: fmtPct(pct(sp.base.d, sp.base.n)), e: fmtPct(pct(sp.ext.d, sp.ext.n)) })) + '</p>';
  }
  function certBar(label, ok, w) { return '<div class="small">' + esc(label) + '<div class="bar thin"><span class="' + (ok ? 'ok' : 'fill') + '" style="width:' + Math.max(0, Math.min(100, w)) + '%"></span></div></div>'; }
  function certBox(lv) {
    var cs = certStatus(lv), rule = cs.rule || {};
    var skills = Object.keys(cs.skills || {}).filter(function (k) { return cs.skills[k].n; }).map(function (k) {
      var x = cs.skills[k]; return certBar(t('certSkill', { s: skillLabel(k), p: x.p, z: x.need }), x.ok, Math.round(x.p / x.need * 100));
    }).join('');
    var wr = cs.writes && cs.writes.need ? certBar(t('certWrites', { d: Math.min(cs.writes.done, cs.writes.need), z: cs.writes.need }), cs.writes.ok, Math.round(cs.writes.done / cs.writes.need * 100)) : '';
    var op = cs.opinion && cs.opinion.need ? certBar(t('certOpinion', { d: Math.min(cs.opinion.done, cs.opinion.need), z: cs.opinion.need }), cs.opinion.ok, Math.round(cs.opinion.done / cs.opinion.need * 100)) : '';
    // A1-Aufrüstung P0: Lesen/Hören/Schreiben sind in A1 keine Bedingung – nur ein ruhiger Hinweis, sobald es sie gibt
    var skAll = rule.skill ? null : skillsOf(lv, false);
    var skNote = skAll && (skAll.read.n || skAll.write.n) ? '<div class="muted small">' + esc(t('certSkillsHint', { lv: lv })) + '</div>' : '';
    var kept = cs.held && !cs.live ? '<div class="small cert-kept">✓ ' + esc(cs.held > 1 ? t('certKept', { lv: lv, d: new Date(cs.held).toLocaleDateString(locale(uiLang())) }) : t('certKeptNoDate', { lv: lv })) + '</div>' : '';
    return '<div class="cert-box"><div><b>🎓 ' + esc(t('certTitle', { lv: lv })) + '</b><div class="muted small">' + esc(t(rule.opinion ? 'certCondB1' : rule.skill ? 'certCondA2' : 'certCond')) + '</div>' + kept + skNote + '</div>' +
      '<div class="cert-bars">' + certBar(t('certEx', { p: cs.exPct }), cs.exOk, Math.round(cs.exPct / (rule.ex || 0.8))) +
        (cs.wn ? certBar(t('certWords', { p: cs.wPct }), cs.wOk, Math.round(cs.wPct / (rule.words || 0.7))) : '') + skills + wr + op + '</div>' +
      (cs.ok ? '<a class="btn primary" href="#/certificate/' + lv + '">🎓 ' + esc(t('certGet')) + '</a>' : '') + '</div>';
  }
  /* ADR-11.6: Zertifikats-Box je freigegebenem Niveau; Niveaus im Aufbau nur als graue Zeile ohne Balken */
  function certBoxes() {
    return LEVELS.filter(function (lv) { return DT.catalog.CERT_RULES[lv] && (levelComplete(lv) || levelHas(lv)); }).map(function (lv) {
      return levelComplete(lv) ? certBox(lv) : '<p class="muted small cert-soon">🎓 ' + esc(t('certSoon', { lv: lv })) + '</p>';
    }).join('');
  }
  function badgesStrip() {   // kompakt fürs Dashboard
    var items = DT.badges.list(ensureProfile(prof()), courseId()), got = items.filter(function (x) { return x.at; });
    var ui = uiIdx();
    return '<div class="card section"><div class="section-head"><h2>🏅 ' + esc(t('badges')) + ' <span class="muted small">' + got.length + ' / ' + items.length + '</span></h2><a href="#/overview">' + esc(t('badgesAll')) + ' →</a></div>' +
      (got.length ? '<div class="badge-strip">' + got.map(function (x) { return '<span class="bs" title="' + esc(x.def.title[ui] || x.def.title[0]) + '">' + x.def.icon + '</span>'; }).join('') + '</div>'
        : '<p class="muted small">' + esc(t('badgesNone')) + '</p>') + certBoxes() + '</div>';
  }
  function badgesCard() {
    var ui = uiIdx(), items = DT.badges.list(ensureProfile(prof()), courseId());
    var got = items.filter(function (x) { return x.at; }).length;
    var cert = certBoxes();
    return '<div class="card section" id="badges"><div class="section-head"><h2>🏅 ' + esc(t('badges')) + '</h2><span class="muted small">' + got + ' / ' + items.length + '</span></div>' +
      '<div class="badge-grid">' + items.map(function (x) {
        var d = x.def, title = d.title[ui] || d.title[0], tip = x.at ? t('badgeGot', { d: new Date(x.at).toLocaleDateString(locale(uiLang())) }) : (d.hint[ui] || d.hint[0]);
        return '<div class="bdg' + (x.at ? ' got' : '') + '" title="' + esc(tip) + '"><span class="bdg-ic" aria-hidden="true">' + d.icon + '</span><span class="bdg-t">' + esc(title) + '</span><span class="bdg-h">' + esc(tip) + '</span></div>';
      }).join('') + '</div>' + cert + '</div>';
  }

  /* Zertifikat als Bild (Canvas 1754 × 1240 = A4 quer bei 150 dpi; Logo mit Pfaden gezeichnet, keine fremden Bilder) */
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function drawCertificate(cv, d) {
    var g = cv.getContext('2d'), W = 1754, H = 1240, F = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif';
    cv.width = W; cv.height = H;
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#3b5bdb'; g.lineWidth = 10; roundRect(g, 40, 40, W - 80, H - 80, 28); g.stroke();
    g.strokeStyle = '#12b886'; g.lineWidth = 3; roundRect(g, 64, 64, W - 128, H - 128, 20); g.stroke();
    // Logo: zwei Sprechblasen
    g.save(); g.translate(W / 2 - 60, 110);
    g.fillStyle = '#3b5bdb'; roundRect(g, 0, 0, 92, 66, 16); g.fill(); g.beginPath(); g.moveTo(18, 62); g.lineTo(12, 86); g.lineTo(38, 64); g.fill();
    g.fillStyle = '#fab005'; roundRect(g, 40, 34, 82, 58, 14); g.fill(); g.beginPath(); g.moveTo(102, 88); g.lineTo(110, 108); g.lineTo(86, 90); g.fill();
    g.fillStyle = '#fff'; [[16, 22, 52], [16, 38, 36]].forEach(function (l) { roundRect(g, l[0], l[1], l[2], 8, 4); g.fill(); });
    g.fillStyle = '#7a5600'; [[56, 52, 50], [56, 68, 34]].forEach(function (l) { roundRect(g, l[0], l[1], l[2], 7, 3.5); g.fill(); });
    g.restore();
    g.textAlign = 'center'; g.fillStyle = '#1f2937';
    g.font = '600 34px ' + F; g.fillText('ClearLang', W / 2, 270);
    g.font = '800 92px ' + F; g.fillText(d.title, W / 2, 390);
    g.font = '400 36px ' + F; g.fillStyle = '#4b5563'; g.fillText(d.subtitle, W / 2, 445);
    g.font = '700 84px ' + F; g.fillStyle = '#111827'; g.fillText(d.name || '—', W / 2, 600);
    g.strokeStyle = '#d1d5db'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 420, 630); g.lineTo(W / 2 + 420, 630); g.stroke();
    g.font = '500 42px ' + F; g.fillStyle = '#1f2937'; g.fillText(d.line1, W / 2, 715);
    g.font = '400 36px ' + F; g.fillStyle = '#4b5563'; g.fillText(d.line2, W / 2, 770);
    g.fillStyle = d.color; roundRect(g, W / 2 - 90, 820, 180, 90, 20); g.fill();
    g.fillStyle = '#fff'; g.font = '800 58px ' + F; g.fillText(d.level, W / 2, 885);
    g.fillStyle = '#4b5563'; g.font = '400 30px ' + F; g.fillText(d.stats, W / 2, 975);
    g.fillText(d.date, W / 2, 1020);
    g.fillStyle = '#6b7280'; g.font = 'italic 26px ' + F; g.fillText(d.note1, W / 2, 1095); g.fillText(d.note2, W / 2, 1132);
  }
  function viewCertificate(lv) {
    lv = LEVELS.indexOf(lv) >= 0 ? lv : 'A1';
    if (!levelComplete(lv) || !DT.catalog.CERT_RULES[lv]) return '<h1>🎓 ' + esc(t('certTitle', { lv: lv })) + '</h1><div class="card empty"><p>' + esc(levelHas(lv) ? t('certBuilding', { lv: lv }) : t('comingSoon')) + '</p></div>';
    var cs = certStatus(lv), p = prof(), cid = courseId(), de = cid === 'de';
    var head = '<div class="crumbs"><a href="#/dashboard">' + esc(t('dashboard')) + '</a></div><h1>🎓 ' + esc(t('certTitle', { lv: lv })) + '</h1>';
    if (!cs.ok) return head + '<div class="card empty"><p>' + esc(t('certNotYet')) + '</p>' + certBox(lv) + '<a class="btn primary" href="#/dashboard">' + esc(t('continueLearning')) + ' →</a></div>';
    setTimeout(function () { renderCertCanvas(lv); }, 0);
    return head + '<p class="muted">' + esc(t('certIntro')) + '</p>' +
      '<div class="card section"><div class="field"><label for="cert-name">' + esc(t('certName')) + '</label><input id="cert-name" class="input" maxlength="40" value="' + esc(p.name || '') + '" data-act="cert-name"></div>' +
      '<canvas id="cert-canvas" class="cert-canvas" width="1754" height="1240" role="img" aria-label="' + esc(t('certTitle', { lv: lv })) + '"></canvas>' +
      '<div class="btn-row" style="margin-top:14px"><button class="btn primary" data-act="cert-download" data-lv="' + lv + '">⬇ ' + esc(t('certDownload')) + '</button></div>' +
      '<p class="muted small">' + esc(t('certDisclaimer')) + '</p></div>';
  }
  function renderCertCanvas(lv) {
    var cv = document.getElementById('cert-canvas'); if (!cv) return;
    var cs = certStatus(lv), cid = courseId(), nameEl = document.getElementById('cert-name');
    var lvName = K.levelNames[lv], de = cid === 'de';
    var d = cs.held > 1 ? new Date(cs.held) : new Date(), dateStr = d.toLocaleDateString('de-DE')   // Datum = Erwerb des Abzeichens (P0) + ' · ' + d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    drawCertificate(cv, {
      title: 'Zertifikat · Sertifika',
      subtitle: 'Selbstlern-Nachweis · Kendi kendine öğrenme belgesi',
      name: nameEl ? nameEl.value.trim() : (prof().name || ''),
      line1: de ? 'Almanca – ' + lv + ' (' + lvName.tr + ') seviyesini tamamladı' : 'hat Türkisch auf Niveau ' + lv + ' (' + lvName.de + ') abgeschlossen',
      line2: de ? 'hat Deutsch auf Niveau ' + lv + ' (' + lvName.de + ') abgeschlossen' : 'Türkçe – ' + lv + ' (' + lvName.tr + ') seviyesini tamamladı',
      level: lv, color: getComputedStyle(document.documentElement).getPropertyValue('--lvl-' + lv).trim() || '#12b886',
      // erworbenes Zertifikat nach einer Erweiterung: ohne Nenner (sonst stünde „120 / 490“ wie ein Teilerfolg darauf)
      stats: (cs.live ? cs.c + ' / ' + cs.n : cs.c) + (de ? ' alıştırma · ' : ' Aufgaben · ') + cs.wk + (de ? ' kelime oturdu' : ' Wörter sicher'),
      date: dateStr,
      note1: 'Selbstlern-Nachweis – kein offizielles Sprachzertifikat (z. B. Goethe, telc, Yunus Emre).',
      note2: 'Kendi kendine öğrenme belgesidir – resmî bir dil sertifikası değildir (ör. Goethe, telc, Yunus Emre).'
    });
  }
  function downloadCertificate(lv) {
    var cv = document.getElementById('cert-canvas'); if (!cv) return;
    var name = 'zertifikat-sertifika-' + lv + '.png';
    function fallback() { try { var w = window.open(); if (w) w.document.write('<img src="' + cv.toDataURL('image/png') + '" style="max-width:100%">'); } catch (e) { toast(t('certFail')); } }
    try {
      cv.toBlob(function (blob) {
        if (!blob) { fallback(); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      }, 'image/png');
    } catch (e) { fallback(); }
  }

  /* ================= Einstufungstest (ADR-7) =================
   * Antworten werden NICHT in prog geschrieben (keine geschenkten Punkte, nichts landet in „Meine Lücken“).
   * Ergebnis: place[cid] und – nur wenn der Nutzer zustimmt – skip[cid][topicId]. */
  var place = null;   // { run, nextId } – run aus DT.placement; Zwischenstand in localStorage['dt-place-run'] (ADR-17), nie in dt-data
  var PL = DT.placement;
  function placementTopics(lv) { return levelTopics(lv || 'A1').filter(function (x) { return x.avail && !x.kind; }); }
  function placementPool(tp) {
    var all = tp.data.exercises, half = all.slice(Math.floor(all.length / 2)).map(function (e) { return e.id; });
    var ok = all.filter(function (e) { return e.t === 'mc' || e.t === 'gap' || (e.t === 'listen' && canPlay(e.say)); });
    var hard = ok.filter(function (e) { return half.indexOf(e.id) >= 0; });
    var pool = (hard.length >= 2 ? hard : ok).map(function (e) { return e.id; });
    return DT.vocab.shuffle(pool, DT.vocab.rng(DT.vocab.hash(tp.id + ':' + Date.now()))).slice(0, 2);
  }
  function placeStages() { return PL.stages(course().complete); }
  function placeCtx() {
    return { topics: function (lv) { return placementTopics(lv).map(function (x) { return x.id; }); },
      pool: function (id) { var tp = topicById(id); return tp && tp.avail ? placementPool(tp) : []; } };
  }
  // Lauf-Speicher: eigener Schlüssel, Fehler (voll/gesperrt) werden ignoriert → dann nur kein Fortsetzen. dt-data bleibt immer unberührt.
  function placeSave() { if (place && place.run) rawSet(PL.KEY, PL.serialize(place.run)); }
  function placeDrop() { try { localStorage.removeItem(PL.KEY); } catch (e) { /* ohne Zugriff: nichts zu löschen */ } }
  function placeDropFor(pid, cid) {   // beim Kurs-Reset / Profil-Löschen: nur den passenden (oder kaputten) Lauf entfernen
    var raw = rawGet(PL.KEY), r = null; if (!raw) return;
    try { r = JSON.parse(raw); } catch (e) { r = null; }
    if (!r || typeof r !== 'object' || (r.pid === pid && (!cid || r.cid === cid))) placeDrop();
  }
  function placeStored() {
    return PL.parse(rawGet(PL.KEY), { pid: db.active, cid: courseId(), stages: placeStages(), now: Date.now(),
      hasTopic: function (id) { var tp = topicById(id); return !!(tp && tp.avail); }, hasEx: function (id) { return !!exById(id); } });
  }
  function startPlacement(run, start) {
    var fresh = !run;
    if (fresh) run = PL.create({ pid: db.active, cid: courseId(), stages: placeStages(), now: Date.now(), start: start }, placeCtx());
    place = { run: run, nextId: null };
    if (fresh) placeSave();
    var cur = PL.current(run);
    newPlayer('placement', 'placement', cur ? [cur] : [], null);
    if (!cur) player.done = true;
  }
  function placementAnswer(ok) {
    var rn = place.run, lv0 = rn.stages[rn.si];
    var r = PL.answer(rn, ok, placeCtx(), Date.now());
    place.nextId = r.next;
    placeSave();
    if (r.nextStage) toast(t('placeStageUp', { a: lv0, b: rn.stages[rn.si] }));
    if (r.stepDown) toast(t('placeStepDown', { a: lv0, b: rn.stages[rn.si] }));
  }
  function viewPlacement() {
    var head = '<div class="crumbs"><a href="#/lessons">' + esc(t('lessons')) + '</a></div><h1>🧭 ' + esc(t('placeTitle')) + '</h1>';
    if (player && player.key === 'placement' && place) return head + renderPlayer();
    var p = ensureProfile(prof()), prev = p.place[courseId()], st = placeStages(), saved = placeStored(), loc = locale(uiLang());
    var resume = saved ? '<div class="card section place-resume"><h2>⏸ ' + esc(t('placeResumeTitle')) + '</h2><p>' +
      esc(saved.finished ? t('placeResumeDone') : t('placeResumeInfo', { lv: saved.stages[saved.si], n: saved.asked, d: new Date(saved.u).toLocaleDateString(loc) })) + '</p>' +
      '<div class="btn-row"><button class="btn primary" data-act="place-resume">' + esc(t(saved.finished ? 'placeShowResult' : 'placeResume')) + ' →</button>' +
      '<button class="btn" data-act="place-discard">' + esc(t('placeDiscard')) + '</button></div></div>' : '';
    return head + resume + '<div class="card section"><p>' + md(t('placeIntro')) + '</p><ul class="plain-list">' +
      '<li>⏱️ ' + esc(t('placeHow1', { s: st.join(', '), n: PL.MAX_Q })) + '</li><li>🎯 ' + esc(t('placeHow2')) + '</li><li>⏸ ' + esc(t('placeHow4')) + '</li><li>🛡️ ' + esc(t('placeHow3')) + '</li></ul>' +
      (prev ? '<p class="muted small">' + esc(t('placePrev', { d: new Date(prev.t).toLocaleDateString(loc), n: (prev.mastered || []).length })) + '</p>' : '') +
      (saved ? '<p class="muted small">' + esc(t('placeRestart')) + ':</p>' : '<p><b>' + esc(t('placeLevelQ')) + '</b></p>') +
      '<div class="place-levels">' + ['A1', 'A2', 'B1', 'B2'].filter(function (lv) { return st.indexOf(lv) >= 0; }).map(function (lv) {
        return '<button class="btn big place-level" data-act="place-start" data-s="' + lv + '"><span class="lvl lvl-' + lv + '">' + lv + '</span> ' + esc(t('placeLv' + lv)) + ' →</button>';
      }).join('') + '</div>' +
      (saved ? '' : '<div class="btn-row"><a class="btn" href="#/lessons">' + esc(t('placeSkipTest')) + '</a></div>') + '</div>';
  }
  function placementResult() {
    var cid = courseId(), skip = ensureProfile(prof()).skip[cid] || {}, run = place.run, rec = PL.recommend(run);
    var recTp = rec.topicId ? topicById(rec.topicId) : null;
    var groups = run.tops.map(function (tops, si) {
      if (!tops.length) return '';
      var lv = run.stages[si], m = tops.filter(function (id) { return run.mastered.indexOf(id) >= 0; }).length;
      var rows = placementTopics(lv).map(function (tp) {
        var mk = run.mastered.indexOf(tp.id) >= 0, f = run.failed.indexOf(tp.id) >= 0;
        var tag = mk ? '<span class="badge ok">✓ ' + esc(t('placeKnown')) + '</span>' : (f ? '<span class="badge primary">' + esc(t('placeLearn')) + '</span>' : '<span class="badge">' + esc(t('placeNotAsked')) + '</span>');
        return '<label class="check-row"><input type="checkbox" name="skip" value="' + tp.id + '"' + (mk || skip[tp.id] ? ' checked' : '') + '><span><b>' + esc(tp.num + '. ' + tp.title) + '</b> <span class="muted small">' + esc(tp.sub) + '</span></span>' + tag + '</label>';
      }).join('');
      return '<h3 class="place-stage">' + esc(t('placeStageHead', { lv: lv, m: m, n: tops.length })) + '</h3><div class="check-list">' + rows + '</div>';
    }).join('');
    var assumed = PL.assumed(run).map(function (lv) {   // unter dem Start: nicht geprüft, gilt als bekannt
      var n = placementTopics(lv).length;
      return n ? '<h3 class="place-stage">' + esc(t('placeAssumedHead', { lv: lv })) + '</h3><div class="check-list"><label class="check-row"><input type="checkbox" name="skiplv" value="' + lv + '" checked><span><b>' + esc(t('placeAssumedRow', { n: n, lv: lv })) + '</b></span></label></div>' : '';
    }).join('');
    return '<div class="card summary place-result"><div style="font-size:2.4rem" aria-hidden="true">🧭</div><h2>' + esc(t('placeDone')) + '</h2>' +
      '<p class="place-level-result"><span class="lvl lvl-' + rec.level + '">' + rec.level + '</span> <b>' + esc(t('placeYourLevel', { lv: levelName(rec.level) })) + '</b></p>' +
      '<p>' + esc(t('placeScore', { m: run.mastered.length, n: run.mastered.length + run.failed.length })) + '</p>' +
      (recTp ? '<p><b>' + esc(t('placeStartAt', { x: rec.level + ' · ' + recTp.num + '. ' + recTp.title })) + '</b></p>' : '<p><b>' + esc(t('placeAllKnown')) + '</b></p>') +
      '<p class="muted small" style="text-align:left">' + esc(t('placeSkipQ')) + '</p>' + assumed + groups +
      '<div class="btn-row"><button class="btn primary" data-act="place-apply">' + esc(t('placeApply')) + '</button><button class="btn" data-act="place-apply" data-none="1">' + esc(t('placeNone')) + '</button></div></div>';
  }
  function skippedOpenCount(list) {   // offene (nicht richtig gelöste) Aufgaben in übersprungenen Themen
    var n = 0, p = prog();
    list.forEach(function (tp) {
      if (!tp.avail || !isSkipped(tp.id)) return;
      tp.data.exercises.forEach(function (ex) { if (isCountable(ex) && !(p[ex.id] && p[ex.id].s === 'c')) n++; });
    });
    return n;
  }

  /* ================= Rechtliches, Lizenzen & Datenschutz =================
   * Quelle der Angaben: eigene Recherche (Stand siehe LEGAL_DATE) + CREDITS.md im Repo.
   * Stimmen-Lizenzen kommen live aus audio/manifest.json (licenses), das die Audio-Erzeugung
   * bei jedem Durchlauf aus der offiziellen MODEL_CARD jeder Stimme liest. */
  var LEGAL_DATE = '2026-12-10';
  var REPO = 'https://github.com/SinanDmrr/clearlang';
  var VOICE_FALLBACK = {   // nur bis das erste manifest mit „licenses“ da ist
    'de_DE-kerstin-low': { license: 'CC0', dataset: 'https://github.com/rhasspy/dataset-voice-kerstin', card: 'https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/kerstin/low/MODEL_CARD' },
    'de_DE-thorsten-high': { license: 'CC0', dataset: 'https://github.com/thorstenMueller/Thorsten-Voice', card: 'https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/thorsten/high/MODEL_CARD' },
    'tr_TR-fahrettin-medium': { license: 'CC0', dataset: 'https://github.com/NabuCasa/voice-datasets', card: 'https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/tr/tr_TR/fahrettin/medium/MODEL_CARD' },
    'tr_TR-fettah-medium': { license: 'CC0', dataset: 'https://github.com/NabuCasa/voice-datasets', card: 'https://huggingface.co/rhasspy/piper-voices/blob/6fb8245d6d27fef8988272e0c8e9f5018da1bbbf/tr/tr_TR/fettah/medium/MODEL_CARD' }
  };
  function datasetOwner(url) {
    if (/thorsten/i.test(url)) return 'Thorsten Müller · Thorsten-Voice';
    if (/kerstin/i.test(url)) return 'Rhasspy · Kerstin';
    if (/nabucasa|ohf-voice/i.test(url)) return 'Nabu Casa / Open Home Foundation';
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  }
  function ext(url, label) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label || url) + '</a>'; }
  function viewLegal(lang) {
    var de = (lang || uiLang()) !== 'tr';
    function L(a, b) { return de ? a : b; }
    function P(a, b) { return '<p>' + esc(L(a, b)) + '</p>'; }
    function H(a, b) { return '<h3>' + esc(L(a, b)) + '</h3>'; }
    var lic = (AUDIO && AUDIO.licenses && Object.keys(AUDIO.licenses).length) ? AUDIO.licenses : VOICE_FALLBACK;
    var langName = { de_DE: L('Deutsch', 'Almanca'), tr_TR: L('Türkisch', 'Türkçe') };
    var voiceRows = Object.keys(lic).sort().map(function (k) {
      var v = lic[k], parts = k.split('-'), name = prettyVoice(k);
      var isSample = AUDIO && AUDIO.voices && !Object.keys(AUDIO.voices).some(function (l) { return Object.keys(AUDIO.voices[l]).some(function (g) { return AUDIO.voices[l][g] === k; }); });
      return '<tr><td><b>' + esc(name) + '</b> <span class="muted small">(' + esc(parts[2] || '') + ')</span>' + (isSample ? '<div class="muted small">' + esc(L('Hörprobe', 'Ses örneği')) + '</div>' : '') + '</td>' +
        '<td data-l="' + esc(L('Sprache', 'Dil')) + '">' + esc(langName[parts[0]] || parts[0]) + '</td>' +
        '<td data-l="' + esc(L('Datensatz', 'Veri seti')) + '">' + (v.dataset ? ext(v.dataset, datasetOwner(v.dataset)) : '–') + '</td>' +
        '<td data-l="' + esc(L('Lizenz', 'Lisans')) + '">' + esc(v.license || '–') + '</td>' +
        '<td data-l="' + esc(L('Nachweis', 'Kaynak')) + '">' + (v.card ? ext(v.card, L('Modellkarte', 'Model kartı')) : '–') + '</td></tr>';
    }).join('');
    var tools = [
      ['jsQR', 'https://github.com/cozmo/jsQR', 'Cosmo Wolfe u. a.', 'Apache-2.0',
        L('Erkennung von QR-Codes im Kamerabild. Bestandteil dieser Website (js/vendor, Lizenztext beiliegend; gekürzt um die Kanji-Tabelle).', 'Kamera görüntüsünde QR kod tanıma. Bu web sitesinin parçasıdır (js/vendor, lisans metni ekli; Kanji tablosu çıkarılmıştır).')],
      ['Piper', 'https://github.com/OHF-Voice/piper1-gpl', 'Open Home Foundation', 'GPL-3.0-or-later',
        L('Erzeugung der Sprachaufnahmen. Nicht Bestandteil der ausgelieferten Website.', 'Ses kayıtlarının üretimi. Yayımlanan web sitesinin parçası değildir.')],
      [L('Piper-Stimmmodelle', 'Piper ses modelleri'), 'https://huggingface.co/rhasspy/piper-voices', 'Rhasspy', L('MIT; zusätzlich Lizenz des Datensatzes', 'MIT; ayrıca veri setinin lisansı'),
        L('Erzeugung der Sprachaufnahmen. Nicht Bestandteil der ausgelieferten Website.', 'Ses kayıtlarının üretimi. Yayımlanan web sitesinin parçası değildir.')],
      ['eSpeak NG', 'https://github.com/espeak-ng/espeak-ng', 'eSpeak NG', 'GPL-3.0',
        L('Ausspracheregeln bei der Erzeugung. Nicht Bestandteil der ausgelieferten Website.', 'Üretim sırasında telaffuz kuralları. Yayımlanan web sitesinin parçası değildir.')],
      ['FFmpeg', 'https://ffmpeg.org/legal.html', 'FFmpeg', 'LGPL-2.1+ / GPL',
        L('Umwandlung der Aufnahmen in MP3. Nicht Bestandteil der ausgelieferten Website.', 'Kayıtların MP3’e dönüştürülmesi. Yayımlanan web sitesinin parçası değildir.')]
    ].map(function (r) {
      return '<tr><td><b>' + ext(r[1], r[0]) + '</b><div class="muted small">' + esc(r[2]) + '</div></td><td data-l="' + esc(L('Lizenz', 'Lisans')) + '">' + esc(r[3]) + '</td><td data-l="' + esc(L('Verwendung', 'Kullanım')) + '">' + esc(r[4]) + '</td></tr>';
    }).join('');
    var gh = ext('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', L('Datenschutzerklärung von GitHub', 'GitHub Gizlilik Bildirimi'));

    return '<h1>' + esc(L('Rechtliche Hinweise', 'Yasal bilgiler')) + '</h1>' +

      '<div class="card lesson section" id="privacy"><h2>' + esc(L('Datenschutzerklärung', 'Gizlilik bildirimi')) + '</h2>' +
        H('1. Verantwortlicher und Kontakt', '1. Veri sorumlusu ve iletişim') +
        '<p>' + esc(L('Verantwortlich im Sinne der Datenschutz-Grundverordnung (DSGVO) ist Sinan Demir. Diese Website ist ein privates, nicht kommerzielles Open-Source-Projekt ohne Werbung. Anfragen sind über die Issues des Projekts auf GitHub möglich. Bitte beachten Sie, dass Beiträge dort öffentlich sichtbar sind; geben Sie dort keine personenbezogenen Daten an.',
          'Genel Veri Koruma Tüzüğü (GDPR) anlamında veri sorumlusu Sinan Demir’dir. Bu web sitesi kişisel, ticari olmayan ve reklamsız bir açık kaynak projesidir. Talepleriniz için GitHub’daki proje sayfasının “Issues” bölümünü kullanabilirsiniz. Oradaki yazıların herkese açık olduğunu lütfen unutmayın ve kişisel verilerinizi paylaşmayın.')) +
          ' ' + ext(REPO + '/issues', 'GitHub Issues') + '</p>' +

        H('2. Bereitstellung der Website (GitHub Pages)', '2. Web sitesinin sunulması (GitHub Pages)') +
        P('Die Website wird über GitHub Pages bereitgestellt, einen Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Aufruf übermittelt Ihr Browser technisch notwendige Daten, insbesondere die IP-Adresse, Datum und Uhrzeit, die abgerufene Datei und die Browserkennung. GitHub protokolliert nach eigenen Angaben die IP-Adressen aller Besucher zu Sicherheitszwecken. Auf diese Protokolle haben wir keinen Zugriff; über ihre Speicherdauer entscheidet GitHub.',
          'Web sitesi, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, ABD tarafından sunulan GitHub Pages hizmeti üzerinden yayımlanır. Siteyi açtığınızda tarayıcınız teknik olarak gerekli verileri iletir; başta IP adresi olmak üzere tarih ve saat, açılan dosya ve tarayıcı bilgisi. GitHub, kendi açıklamasına göre tüm ziyaretçilerin IP adreslerini güvenlik amacıyla kaydeder. Bu kayıtlara erişimimiz yoktur; ne kadar süre saklanacaklarına GitHub karar verir.') +
        '<p>' + esc(L('Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren und zuverlässigen Bereitstellung der Website). Die Übermittlung in die USA erfolgt auf Grundlage des Angemessenheitsbeschlusses zum EU-US-Datenschutzrahmen (Art. 45 DSGVO), an dem GitHub teilnimmt.',
          'Hukuki dayanak GDPR md. 6/1-f’dir (web sitesinin güvenli ve sorunsuz sunulmasındaki meşru menfaat). ABD’ye aktarım, GitHub’ın katıldığı AB-ABD Veri Gizliliği Çerçevesi’ne ilişkin yeterlilik kararına dayanır (GDPR md. 45).')) +
          ' ' + gh + '</p>' +

        H('3. Speicherung auf Ihrem Endgerät', '3. Cihazınızda saklanan veriler') +
        P('Zur Bereitstellung der Funktionen speichert die Website Daten ausschließlich lokal im Browser (localStorage, Schlüssel mit dem Präfix „dt-“): Profilname, gewählter Kurs, Antworten und Lernfortschritt, Wiederholungsplan, Tagesziel, Einstellungen und selbst verfasste Texte sowie eine automatische Sicherungskopie. Für die Nutzung ohne Internetverbindung werden Programmdateien und Sprachaufnahmen im Cache des Browsers abgelegt (Service Worker); auf Ihren Wunsch auch alle Lektionen eines Kurses im Voraus. Die Installation als App auf dem Startbildschirm erfolgt über die Funktionen Ihres Browsers bzw. Betriebssystems; dabei werden keine Daten an uns übermittelt.',
          'Web sitesi, işlevlerini sunabilmek için verileri yalnızca yerel olarak tarayıcıda saklar (localStorage, “dt-” önekli anahtarlar): profil adı, seçilen kurs, cevaplar ve öğrenme ilerlemesi, tekrar planı, günlük hedef, ayarlar, kendi yazdığınız metinler ve otomatik bir yedek. İnternet bağlantısı olmadan kullanım için program dosyaları ve ses kayıtları tarayıcının önbelleğinde tutulur (Service Worker); isteğiniz üzerine bir kursun bütün dersleri de önceden kaydedilir. Ana ekrana uygulama olarak ekleme, tarayıcınızın veya işletim sisteminizin işlevleriyle yapılır; bu sırada bize hiçbir veri iletilmez.') +
        P('Diese Daten werden nicht an uns oder Dritte übermittelt. Die Speicherung ist für den von Ihnen gewünschten Dienst unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Cookies werden nicht verwendet. Die Daten bleiben gespeichert, bis Sie sie löschen – in den Einstellungen der Website oder über die Browserfunktion „Websitedaten löschen“. Der lokale Speicher ist nicht verschlüsselt; Personen mit Zugriff auf dasselbe Browserprofil können ihn einsehen.',
          'Bu veriler bize ya da üçüncü kişilere iletilmez. Saklama, talep ettiğiniz hizmet için zorunludur (Alman TDDDG § 25/2 no. 2). Çerez kullanılmaz. Veriler siz silene kadar saklanır; silmek için web sitesinin ayarlarını ya da tarayıcının “site verilerini sil” işlevini kullanabilirsiniz. Yerel bellek şifrelenmemiştir; aynı tarayıcı profiline erişimi olan kişiler bu verileri görebilir.') +

        H('4. Übertragung auf ein anderes Gerät', '4. Başka bir cihaza aktarma') +
        P('Lernstände verlassen das Gerät nur auf Ihre Veranlassung: als Exportdatei, als Übertragungslink oder als QR-Code. Beim Übertragungslink stehen die Daten im Fragment der Adresse (nach „#“), das der Browser nicht an den Server sendet. Wird der Link über einen Messenger oder per E-Mail versendet, erhält der jeweilige Anbieter Kenntnis davon. Die Kamera wird nur nach Ihrer Freigabe zum Einlesen eines QR-Codes aktiviert; die Bilder werden ausschließlich im Browser verarbeitet und weder gespeichert noch übertragen.',
          'Öğrenme verileri cihazdan yalnızca sizin isteğinizle çıkar: dışa aktarma dosyası, aktarma bağlantısı ya da QR kod olarak. Aktarma bağlantısında veriler adresin “#” işaretinden sonraki kısmında yer alır; tarayıcı bu kısmı sunucuya göndermez. Bağlantı bir mesajlaşma uygulaması ya da e-posta ile gönderilirse ilgili hizmet sağlayıcı bunu görebilir. Kamera, QR kod okumak için yalnızca izninizle açılır; görüntüler sadece tarayıcıda işlenir, kaydedilmez ve iletilmez.') +

        H('5. Sprachausgabe und Spracherkennung', '5. Sesli okuma ve konuşma tanıma') +
        P('Sprachaufnahmen werden als Dateien von dieser Website geladen. Fehlt eine Aufnahme, wird die Sprachausgabe des Browsers verwendet. Einige Browserstimmen arbeiten serverbasiert (z. B. „Google“ in Chrome, „Online“ in Edge); in diesem Fall wird der vorzulesende Text an den jeweiligen Anbieter übermittelt. In den Einstellungen kann eine andere Stimme gewählt werden.',
          'Ses kayıtları bu web sitesinden dosya olarak yüklenir. Bir kayıt yoksa tarayıcının sesli okuma işlevi kullanılır. Bazı tarayıcı sesleri sunucu üzerinden çalışır (ör. Chrome’da “Google”, Edge’de “Online” sesleri); bu durumda okunacak metin ilgili sağlayıcıya iletilir. Ayarlar’dan başka bir ses seçilebilir.') +
        P('Das Mikrofon wird nur in der freiwilligen Sprechübung und nur nach Ihrer Freigabe verwendet. Die Spracherkennung erfolgt durch den Browser; je nach Browser wird die Aufnahme dazu an dessen Anbieter übermittelt (z. B. bei Chrome an Google). Es gilt die Datenschutzerklärung des jeweiligen Browserherstellers. Diese Website empfängt und speichert keine Aufnahmen.',
          'Mikrofon yalnızca isteğe bağlı konuşma alıştırmasında ve yalnızca izninizle kullanılır. Konuşma tanıma tarayıcı tarafından yapılır; tarayıcıya bağlı olarak kayıt bu amaçla sağlayıcısına iletilir (ör. Chrome’da Google’a). Bu konuda ilgili tarayıcı üreticisinin gizlilik bildirimi geçerlidir. Bu web sitesi hiçbir kayıt almaz ve saklamaz.') +

        H('6. Keine Analyse, keine Werbung, keine externen Inhalte', '6. Analiz, reklam ve harici içerik yok') +
        P('Es werden keine Analyse- oder Tracking-Dienste, keine Werbung und keine Benutzerkonten eingesetzt. Schriftarten, Skripte und Bilder werden ausschließlich von dieser Website geladen. Eine Weitergabe von Daten oder eine automatisierte Entscheidungsfindung findet nicht statt.',
          'Analiz ya da takip hizmeti, reklam ve kullanıcı hesabı kullanılmaz. Yazı tipleri, betikler ve görseller yalnızca bu web sitesinden yüklenir. Veriler kimseyle paylaşılmaz ve otomatik karar verme yapılmaz.') +

        H('7. Kinder und Jugendliche', '7. Çocuklar ve gençler') +
        P('Die Website richtet sich auch an Kinder und Jugendliche. Für die Nutzung sind weder Name noch E-Mail-Adresse oder Alter erforderlich; als Profilname genügt ein Fantasiename. Erziehungsberechtigte können alle gespeicherten Daten über den Export einsehen und in den Einstellungen löschen.',
          'Web sitesi çocuklara ve gençlere de yöneliktir. Kullanım için ad, e-posta adresi ya da yaş gerekmez; profil adı olarak bir takma ad yeterlidir. Veliler, saklanan tüm verileri dışa aktarma ile görebilir ve Ayarlar’dan silebilir.') +

        H('8. Ihre Rechte', '8. Haklarınız') +
        P('Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO). Da Lerndaten nur auf Ihrem Gerät gespeichert werden, können Sie diese Rechte unmittelbar selbst ausüben; uns liegen keine Daten vor, die eine Identifizierung ermöglichen. Für die Protokolldaten bei GitHub wenden Sie sich an GitHub. Sie haben zudem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO).',
          'Bilgi alma, düzeltme, silme, işlemenin kısıtlanması, veri taşınabilirliği ve itiraz haklarına sahipsiniz (GDPR md. 15–21). Öğrenme verileri yalnızca cihazınızda saklandığından bu hakları doğrudan kendiniz kullanabilirsiniz; elimizde sizi tanımlamaya yarayan hiçbir veri yoktur. GitHub’daki kayıt verileri için GitHub’a başvurunuz. Ayrıca bir veri koruma denetim makamına şikâyette bulunma hakkınız vardır (GDPR md. 77).') +

        H('9. Änderungen', '9. Değişiklikler') +
        P('Diese Datenschutzerklärung wird angepasst, wenn sich die Website ändert. Es gilt die jeweils hier veröffentlichte Fassung.',
          'Web sitesi değiştiğinde bu gizlilik bildirimi güncellenir. Burada yayımlanan güncel sürüm geçerlidir.') +
      '</div>' +

      '<div class="card lesson section" id="copyright"><h2>' + esc(L('Urheberrecht', 'Telif hakkı')) + '</h2>' +
        '<p>' + esc(L('Lehrplan, Erklärungen, Übungen, Wortlisten, Beispielsätze, Dialoge, Grafiken, Design und Programmcode: © 2026 Sinan Demir. Alle Rechte vorbehalten. Die Veröffentlichung des Quellcodes auf GitHub räumt keine Nutzungsrechte ein.',
          'Müfredat, açıklamalar, alıştırmalar, kelime listeleri, örnek cümleler, diyaloglar, görseller, tasarım ve program kodu: © 2026 Sinan Demir. Tüm hakları saklıdır. Kaynak kodunun GitHub’da yayımlanması herhangi bir kullanım hakkı vermez.')) +
          ' ' + ext(REPO + '/blob/main/LICENSE', 'LICENSE') + '</p>' +
      '</div>' +

      '<div class="card lesson section" id="licenses"><h2>' + esc(L('Lizenzen von Drittkomponenten', 'Üçüncü taraf bileşenlerin lisansları')) + '</h2>' +
        '<div class="tbl-wrap"><table class="stack"><thead><tr><th>' + esc(L('Komponente', 'Bileşen')) + '</th><th>' + esc(L('Lizenz', 'Lisans')) + '</th><th>' + esc(L('Verwendung', 'Kullanım')) + '</th></tr></thead><tbody>' + tools + '</tbody></table></div>' +
        H('Stimmen der Sprachaufnahmen', 'Ses kayıtlarındaki sesler') +
        '<div class="tbl-wrap"><table class="stack"><thead><tr><th>' + esc(L('Stimme', 'Ses')) + '</th><th>' + esc(L('Sprache', 'Dil')) + '</th><th>' + esc(L('Datensatz', 'Veri seti')) + '</th><th>' + esc(L('Lizenz', 'Lisans')) + '</th><th>' + esc(L('Nachweis', 'Kaynak')) + '</th></tr></thead><tbody>' + voiceRows + '</tbody></table></div>' +
      '</div>' +

      '<p class="muted small">' + esc(L('Stand: ', 'Güncelleme: ') + LEGAL_DATE) + ' · ' + ext(REPO + '/blob/main/CREDITS.md', L('Quellennachweise (CREDITS.md)', 'Kaynakça (CREDITS.md)')) + '</p>';
  }

  /* ================= Render ================= */
  function parentRoute(r) {
    if (r.page === 'topic') { var tp0 = topicById(r.a); return '#/lessons' + (tp0 ? '/' + tp0.level : ''); }
    if (r.page === 'words') return r.b ? '#/words/' + (r.lv || 'A1') + '/' + r.a : '#/words' + (r.lv ? '/' + r.lv : '');
    if (r.page === 'review') return '#/words';
    if (r.page === 'placement') return '#/lessons';
    if (r.page === 'write') { var w0 = K.writes && K.writes[r.a]; return '#/lessons' + (w0 ? '/' + DT.catalog.writeLevel(w0) : ''); }
    if (r.page === 'legal' || r.page === 'app') return '#/settings';
    return '#/dashboard';   // daily, certificate, …
  }
  function backButton(r) {
    return '<div class="backrow"><a class="back-btn" href="' + parentRoute(r) + '">‹ ' + esc(t('back')) + '</a></div>';
  }
  /* ---------- ADR-15: benötigte Pakete vor dem Zeichnen ---------- */
  function tabOf(page) {
    return { topic: 'lessons', write: 'lessons', placement: 'lessons', review: 'words', daily: 'dashboard', certificate: 'dashboard', practice: 'gaps' }[page] || page;
  }
  function neededKeys(r) {
    var cid = courseId(), need = DT.loader.neededLevels(prof(), cid, r, K.manifest, course().complete);
    var fk = DT.catalog.levelKey(cid, focusLevel());   // Fokus-Niveau (Tagesmix, „Weiter“, Wortschatz) – aus Manifest berechenbar
    if (K.manifest[fk] && need.indexOf(fk) < 0) need.push(fk);
    // A1 immer mitladen (wie vor Paket 0, als offene A1-Themen den Fokus auf A1 hielten): Grundlage für „Weiter“-Ersatz,
    // Hinweise und den Teilausfall-Fall (A2 lädt nicht → App läuft mit A1 weiter statt Fehlerkarte)
    var a1k = DT.catalog.levelKey(cid, 'A1');
    if (K.manifest[a1k] && need.indexOf(a1k) < 0) need.unshift(a1k);
    return need;
  }
  function loadCard(kind) {
    var off = typeof navigator !== 'undefined' && navigator.onLine === false;
    if (kind === 'wait') return '<div class="card empty load-card" role="status" aria-live="polite"><div class="big" aria-hidden="true">⏳</div><p>' + esc(t('loading')) + '</p></div>';
    return '<div class="card empty load-card" role="alert"><div class="big" aria-hidden="true">' + (off ? '📡' : '⚠️') + '</div>' +
      '<p><b>' + esc(t(off ? 'loadOfflineTitle' : 'loadFailTitle')) + '</b></p><p class="muted">' + esc(t(off ? 'loadOffline' : 'loadFail')) + '</p>' +
      (off ? '' : '<p class="muted small">' + esc(t('loadFailUpdate')) + ' <button class="btn small" onclick="location.reload()">' + esc(t('reload')) + '</button></p>') +
      '<div class="btn-row" style="justify-content:center"><button class="btn primary" data-act="retry-load">↻ ' + esc(t('loadRetry')) + '</button>' +
      (parseHash().page !== 'dashboard' ? '<a class="btn" href="#/dashboard">' + esc(t('dashboard')) + '</a>' : '') + '</div></div>';
  }
  // true = alles da (oder nur Teilausfall → Hinweisleiste); false = Lade-/Fehlerkarte gezeichnet
  function contentReady() {
    var r = parseHash(), need = neededKeys(r);
    var miss = need.filter(function (k) { return !LOADER.isLoaded(k); });
    if (!miss.length) return true;
    var todo = miss.filter(function (k) { return !loadErr[k]; });
    if (todo.length) {
      LOADER.ensure(todo).then(function () { render(); }, function (e) {
        ((e && e.failed) || todo).forEach(function (k) { loadErr[k] = true; });
        render();
      });
      app.innerHTML = shell(tabOf(r.page), loadCard('wait'));
      return false;
    }
    // Nur Fehlgeschlagenes fehlt: blockiert, wenn die Route es braucht oder vom Kurs noch gar nichts geladen ist
    var cid = courseId(), route = DT.loader.routeLevels(cid, r, course().complete);
    var none = !Object.keys(K.manifest).some(function (k) { return k.indexOf(cid + '-') === 0 && LOADER.isLoaded(k); });
    if (none || miss.some(function (k) { return route.indexOf(k) >= 0; })) {
      showingLoadCard = true;   // Fehlerkarte sagt es schon – keine zusätzliche Hinweisleiste
      try { app.innerHTML = shell(tabOf(r.page), loadCard('fail')); } finally { showingLoadCard = false; }
      return false;
    }
    return true;   // Teilausfall: App läuft, shell() zeigt die Hinweisleiste
  }
  var showingLoadCard = false;
  /* ADR-15 Schritt 5: nächstes Niveau des aktiven Kurses im Leerlauf vorab holen – nur mit aktivem Service Worker
   * (die Antwort landet cache-first in dt-assets-<VERSION>), nicht bei Datensparen/2G. Nur Abruf, kein Ausführen. */
  var prefetched = {}, prefetchQueued = false, offlineAuto = {};
  function nextLevelKey() {
    var cid = courseId(), keys = DT.loader.sortKeys(Object.keys(K.manifest).filter(function (k) { return k.indexOf(cid + '-') === 0; }));
    var top = -1; keys.forEach(function (k, i) { if (LOADER.isLoaded(k)) top = i; });
    var nk = top >= 0 ? keys[top + 1] : null;
    return nk && !LOADER.isLoaded(nk) ? nk : null;
  }
  function prefetchNext() {
    prefetchQueued = false;
    if (!K.manifest || !db.active || !db.profiles[db.active] || !window.fetch) return;
    var nc = navigator.connection; if (nc && (nc.saveData || /2g$/.test(nc.effectiveType || ''))) return;
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller || navigator.onLine === false) return;
    if (rawGet(OFFLINE_KEY) === '1' && !offlineAuto[courseId()]) { offlineAuto[courseId()] = true; offlineSave(true); return; }   // Wunsch „alles offline“: fehlende Dateien nachholen
    var k = nextLevelKey(); if (!k || prefetched[k]) return;
    prefetched[k] = true;
    LOADER.filesOf(k).forEach(function (f) {
      fetch('js/content/' + f + '?v=' + APP_VERSION).catch(function () { prefetched[k] = false; });   // Fehler: beim nächsten Zeichnen erneut
    });
  }
  function schedulePrefetch() {
    if (prefetchQueued || !K.manifest) return; prefetchQueued = true;
    if (window.requestIdleCallback) requestIdleCallback(prefetchNext, { timeout: 8000 }); else setTimeout(prefetchNext, 1500);
  }

  /* ================= Als App nutzen & offline (ADR-8) =================
   * Installieren: beforeinstallprompt (Chrome/Edge/Android), sonst einfache Schritte je Gerät.
   * Offline: auf Wunsch alle Inhaltsdateien des aktiven Kurses abrufen – der Service Worker legt sie (cache-first, ?v=…)
   * in dt-assets-<VERSION> ab. Der Wunsch steht in localStorage['dt-offline-all'] (kein Fortschritt, nicht in dt-data);
   * nach einem Update holt prefetchNext() die neuen Dateien im Leerlauf von selbst. Nur Abruf, kein Ausführen. */
  var OFFLINE_KEY = 'dt-offline-all', INSTALL_HIDE = 'dt-install-hide';
  var installEvt = null, offlineRun = null, offlineChecked = null;   // offlineRun { cid, i, n, fail, done }; offlineChecked { cid, i, n }
  function isStandalone() {
    try { return !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { return false; }
  }
  function devKind() {
    var ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
    return /android/i.test(ua) ? 'android' : 'pc';
  }
  function onAppPage() { if (!db.active) return true; var pg = parseHash().page; return pg === 'app' || (pg === 'dashboard' && !player); }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); installEvt = e;
    if (onAppPage()) render();
  });
  window.addEventListener('appinstalled', function () {
    installEvt = null; rawSet(INSTALL_HIDE, '1');
    if (db.active) toast(t('appInstallDone'));
    if (onAppPage()) render();
  });
  function offlineUrls(cid) {
    var out = [];
    Object.keys(K.manifest || {}).filter(function (k) { return k.indexOf(cid + '-') === 0; }).forEach(function (k) {
      LOADER.filesOf(k).forEach(function (f) { out.push('js/content/' + f + '?v=' + APP_VERSION); });
    });
    return out;
  }
  function offlineMb(cid) {
    var b = 0, m = K.manifest || {};
    Object.keys(m).forEach(function (k) { if (k.indexOf(cid + '-') === 0) b += m[k].bytes || 0; });
    return Math.max(1, Math.round(b / 1e6));
  }
  function swReady() { return !!(navigator.serviceWorker && navigator.serviceWorker.controller && window.caches && window.fetch); }
  function offlineMissing(urls) {   // → Promise der noch nicht gespeicherten Adressen
    return Promise.all(urls.map(function (u) {
      return caches.match(new URL(u, location.href).href).then(function (hit) { return hit ? null : u; }, function () { return u; });
    })).then(function (l) { return l.filter(Boolean); });
  }
  function offlineCheck() {   // Stand für die Anzeige (einmal je Kurs und Seitenaufruf)
    var cid = courseId();
    if (!swReady() || (offlineChecked && offlineChecked.cid === cid) || offlineRun) return;
    var urls = offlineUrls(cid);
    offlineChecked = { cid: cid, i: 0, n: urls.length, pending: true };
    offlineMissing(urls).then(function (miss) {
      offlineChecked = { cid: cid, i: urls.length - miss.length, n: urls.length };
      if (parseHash().page === 'app') render();
    });
  }
  function offlineSave(silent) {
    var cid = courseId(); if (!swReady() || offlineRun) return;
    var urls = offlineUrls(cid);
    offlineRun = { cid: cid, i: 0, n: urls.length, fail: 0, done: false };
    function upd() { if (!silent && parseHash().page === 'app') { var el = document.getElementById('offline-status'); if (el) el.innerHTML = offlineStatusHtml(); } }
    offlineMissing(urls).then(function (miss) {
      offlineRun.i = urls.length - miss.length; upd();
      var q = miss.slice();
      function worker() {   // höchstens drei Abrufe gleichzeitig
        var u = q.shift(); if (!u) return Promise.resolve();
        return fetch(u).then(function (res) { if (res && res.ok) offlineRun.i++; else offlineRun.fail++; }, function () { offlineRun.fail++; })
          .then(function () { upd(); return worker(); });
      }
      return Promise.all([worker(), worker(), worker()]);
    }).then(function () {
      offlineRun.done = true;
      offlineChecked = { cid: cid, i: offlineRun.i, n: offlineRun.n };
      var r = offlineRun; offlineRun = null;
      if (!silent && parseHash().page === 'app') render();
      if (!silent && r.i >= r.n) toast(t('appOfflineDone').replace(/^✔ /, ''));
    });
  }
  function offlineStatusHtml() {
    var st = offlineRun || offlineChecked;
    if (!st || st.pending) return '';
    if (offlineRun) return '<p>' + esc(t('appOfflineBusy', { i: st.i, n: st.n })) + '</p><div class="bar"><span class="fill" style="width:' + pct(st.i, st.n) + '%"></span></div>';
    if (st.i >= st.n) return '<p class="ok-text"><b>' + esc(t('appOfflineDone')) + '</b></p>';
    if (st.i > 0 && rawGet(OFFLINE_KEY) === '1' && navigator.onLine === false) return '<p class="muted">' + esc(t('appOfflinePart', { i: st.i, n: st.n })) + '</p>';
    return '';
  }
  function installSteps(tx) {   // Schritte je Gerät; tx = Übersetzer (t oder fest für eine Sprache)
    var kind = devKind(), k = kind === 'ios' ? ['appIos1', 'appIos2', 'appIos3'] : kind === 'android' ? ['appAnd1', 'appAnd2', 'appAnd3'] : ['appPc1', 'appPc2', 'appPc3'];
    var tag = kind === 'pc' ? 'ul' : 'ol';
    return '<' + tag + ' class="app-steps">' + k.map(function (x) { return '<li>' + esc(tx(x)) + '</li>'; }).join('') + '</' + tag + '>';
  }
  // Banner mit App-Symbol und Knopf: sichtbar, bis die App installiert ist oder der Hinweis ausgeblendet wurde
  function installBanner(tx, act, open) {
    if (isStandalone() || rawGet(INSTALL_HIDE) === '1') return '';
    return '<div class="card section app-banner" role="region" aria-label="' + esc(tx('appBannerTitle')) + '">' +
      '<button class="app-banner-x" data-act="install-hide" aria-label="' + esc(tx('appHide')) + '" title="' + esc(tx('appHide')) + '">×</button>' +
      '<img class="app-banner-icon" src="icons/icon-192.png" alt="" width="56" height="56">' +
      '<div class="app-banner-body"><b>' + esc(tx(devKind() === 'pc' ? 'appBannerTitlePc' : 'appBannerTitle')) + '</b><p>' + esc(tx('appBannerText')) + '</p>' +
      '<button class="btn primary big" data-act="' + act + '">' + esc(tx('appBannerBtn')) + '</button></div>' +
      (open ? '<div class="app-banner-steps">' + installSteps(tx) + (devKind() === 'ios' ? '<p class="note-box small">' + esc(tx('appIosNote')) + '</p>' : '') + '</div>' : '') + '</div>';
  }
  var obInstallOpen = false;
  function installHint() { return installBanner(t, 'app-install-go', false); }
  function obInstallBanner() {   // Willkommensseite: noch kein Profil → Sprache der gewählten Kurs-Erklärungen
    var li = K.courses[obChoice] && K.courses[obChoice].ui === 'de' ? 0 : 1;
    return installBanner(function (key) { return (T[key] || [key, key])[li]; }, 'ob-install', obInstallOpen);
  }
  function promptInstall() {   // true = Browser-Dialog wurde geöffnet
    if (!installEvt) return false;
    var ie = installEvt; installEvt = null;
    try { ie.prompt(); ie.userChoice.then(function () { render(); }, function () { render(); }); } catch (e) { return false; }
    return true;
  }
  function viewApp() {
    var kind = devKind(), steps, inst;
    if (isStandalone()) inst = '<p class="ok-text"><b>' + esc(t('appInstalled')) + '</b></p>';
    else {
      if (installEvt) steps = '<div class="btn-row"><button class="btn primary big" data-act="app-install">' + esc(t('appInstallBtn')) + '</button></div>';
      else steps = installSteps(t);
      inst = '<p>' + esc(t('appWhy')) + '</p>' + steps;
    }
    if (kind === 'ios') inst += '<p class="note-box small">' + esc(t('appIosNote')) + '</p>';
    var cid = courseId(), off;
    if (!('serviceWorker' in navigator) || !window.caches) off = '<p class="muted">' + esc(t('appOfflineNo')) + '</p>';
    else if (!swReady()) off = '<p class="muted">' + esc(t('appOfflineWait')) + '</p>';
    else {
      offlineCheck();
      var st = offlineRun || offlineChecked, full = st && !st.pending && !offlineRun && st.i >= st.n;
      off = '<p>' + esc(t('appOfflineIntro', { c: K.courses[cid].label, mb: offlineMb(cid) })) + '</p><div id="offline-status" aria-live="polite">' + offlineStatusHtml() + '</div>' +
        (offlineRun || full ? '' : '<div class="btn-row"><button class="btn primary big" data-act="offline-save">' + esc(t('appOfflineBtn')) + '</button></div>') +
        (full && rawGet(OFFLINE_KEY) === '1' ? '<p class="small"><button class="link-btn" data-act="offline-off">' + esc(t('appOfflineOff')) + '</button></p>' : '');
    }
    off += '<p class="muted small">🔊 ' + esc(t('appOfflineAudio')) + '</p>';
    return '<h1>📲 ' + esc(t('appTitle')) + '</h1>' +
      '<div class="card section"><h2>' + esc(t('appInstallHead')) + '</h2>' + inst + '</div>' +
      '<div class="card section"><h2>📶 ' + esc(t('appOfflineHead')) + '</h2>' + off + '</div>';
  }
  // Update-Hinweis (ADR-15 §2.4): neuer Worker übernimmt einen schon kontrollierten Tab → bitte neu laden
  var swUpdated = false;
  if (navigator.serviceWorker && navigator.serviceWorker.addEventListener) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; schedulePrefetch(); return; }   // erste Installation: kein Update
      swUpdated = true;
      if (!document.getElementById('update-banner') && app) {
        var d = document.createElement('div'); d.innerHTML = updateBanner(); if (d.firstChild) app.insertBefore(d.firstChild, app.firstChild);
      }
    });
  }
  function updateBanner() {
    return '<div id="update-banner" class="save-banner info" role="status">🔄 ' + esc(t('updateReady')) + ' <button class="btn small" onclick="location.reload()">' + esc(t('reload')) + '</button></div>';
  }
  function partialMissing() {
    if (showingLoadCard || !K.manifest || !db.active || !db.profiles[db.active]) return false;
    return Object.keys(loadErr).some(function (k) { return k.indexOf(courseId() + '-') === 0 && !LOADER.isLoaded(k); });
  }
  function render() {
    flushDraft();   // Schreibwerkstatt: getippten Text vor jedem Neu-Rendern sichern (ADR-13)
    applyTheme();
    Object.keys(db.profiles || {}).forEach(function (id) { var pp = db.profiles[id]; if (pp && !K.courses[pp.course]) pp.course = 'de'; });
    if (!db.active || !db.profiles[db.active]) {
      var ids = Object.keys(db.profiles);
      if (ids.length) { db.active = ids[0]; save(); }
      else {
        document.title = 'ClearLang';
        var lr = parseHash();
        if (lr.page === 'legal') {   // vor dem Start lesbar, ohne Profil
          var ll = lr.a === 'tr' ? 'tr' : 'de'; document.documentElement.lang = ll;
          app.innerHTML = '<main id="main"><p><a href="#/">← ClearLang</a> · <a href="#/legal/' + (ll === 'de' ? 'tr">Türkçe' : 'de">Deutsch') + '</a></p>' + viewLegal(ll) + '</main>';
          return;
        }
        document.documentElement.lang = obUi; app.innerHTML = viewOnboarding(); return;
      }
    }
    if (parseHash().page === 'qrpart') {   // Teil-Code (mehrere QR-Codes) mit der Kamera-App gescannt und Link geöffnet
      var qh = (location.hash || '').split('/'), qr0 = qrPartAdd(qh[2], +qh[3], +qh[4], qh[5]);
      try { history.replaceState(null, '', transferBase() + '#/settings'); } catch (e) { location.hash = '#/settings'; }
      if (qr0 && qr0.code) { qrPartNote = null; location.hash = '#/transfer/' + qr0.code; }   // alle Teile da → wie ein normaler Link weiter
      else { qrPartNote = qr0; if (parseHash().page !== 'settings') location.hash = '#/settings'; }
      return render();
    }
    if (parseHash().page === 'transfer') {   // Link vom anderen Gerät: Code sofort aus der Adresszeile nehmen, dann prüfen lassen
      var tcode = parseHash().a || '';
      try { history.replaceState(null, '', transferBase() + '#/settings'); } catch (e) { location.hash = '#/settings'; }
      receiveTransfer(tcode).then(function (found) {
        if (!found) return;
        if (Object.keys(db.profiles).length === 1 && !player && !wst) { applyTransfer(); window.scrollTo(0, 0); return; }   // nur ein Profil → ohne Rückfrage zusammenführen (Sicherung vorher, nichts wird gelöscht)
        if (parseHash().page === 'settings') { render(); window.scrollTo(0, 0); }
      });
    }
    if (K.manifest && !contentReady()) return;   // ADR-15: Lade- bzw. Fehlerkarte gezeigt; render() folgt nach dem Laden
    var r = parseHash(), active = r.page, inner;
    liveTranslateView(r);
    // Player zurücksetzen, wenn man die Übungsansicht verlässt
    var inPlayer = (r.page === 'topic' && (r.b === 'exercises' || r.b === 'review')) || r.page === 'practice' || r.page === 'review' || r.page === 'daily' || (r.page === 'words' && r.b) || r.page === 'placement';
    if (!inPlayer) player = null;
    if (r.page !== 'write') wst = null;
    switch (r.page) {
      case 'lessons': inner = viewLessons(r.a); break;
      case 'topic': inner = viewTopic(r.a, r.b); active = 'lessons'; var tpR = topicById(r.a); if (tpR) rememberTab(tpR.level); break;
      case 'write': inner = viewWrite(r.a); active = 'lessons'; break;
      case 'gaps': inner = viewGaps(); break;
      case 'words': inner = (!r.a || !(K.wordfields || []).some(function (f) { return f[0] === r.a; })) ? viewWords(r.lv) : (r.b === 'learn' || r.b === 'practice' ? viewWordSession(r.a, r.b, r.lv) : viewField(r.a, r.lv)); break;
      case 'review': inner = viewReview(); active = 'words'; break;
      case 'daily': inner = viewDaily(); active = 'dashboard'; break;
      case 'practice': inner = viewPractice(); active = 'gaps'; break;
      case 'overview': inner = viewOverview(); break;
      case 'settings': inner = viewSettings(); break;
      case 'app': inner = viewApp(); active = 'settings'; break;
      case 'qr': inner = viewQrSend(); active = 'settings'; break;
      case 'scan': inner = viewQrScan(); active = 'settings'; break;
      case 'certificate': inner = viewCertificate(r.a); active = 'dashboard'; break;
      case 'placement': inner = viewPlacement(); active = 'lessons'; break;
      case 'legal': inner = viewLegal(r.a === 'de' || r.a === 'tr' ? r.a : uiLang()); active = ''; break;
      default: inner = viewDashboard(); active = 'dashboard';
    }
    if (['topic', 'write', 'words', 'review', 'daily', 'placement', 'certificate', 'legal', 'app'].indexOf(r.page) >= 0 && !(r.page === 'words' && !r.a)) inner = backButton(r) + inner;
    qrStop();   // QR-Anzeige/Kamera nur auf ihren Seiten (wird unten neu gestartet)
    app.innerHTML = shell(active, inner);
    if (r.page === 'qr') qrSendStart(); else if (r.page === 'scan') qrScanStart();
    afterRender();
    schedulePrefetch();   // ADR-15: nächstes Niveau im Leerlauf für offline vorhalten
  }
  function rerenderPlayerOnly() {
    // Rendert die Seite neu, behält aber Scrollposition und Fokus bei (Tastatur-Nutzer verlieren sonst ihren Platz)
    var y = window.scrollY, a = document.activeElement, sel = null;
    if (a && a.getAttribute && a.getAttribute('data-act')) {
      sel = '[data-act="' + a.getAttribute('data-act') + '"]';
      ['data-i', 'data-c', 'data-w', 'data-k', 'data-v'].forEach(function (k) { if (a.hasAttribute(k)) sel += '[' + k + '="' + a.getAttribute(k) + '"]'; });
    } else if (a && a.id) sel = '#' + a.id;
    render(); window.scrollTo(0, y);
    if (sel) {
      var el = document.querySelector(sel);
      if (!el || el.disabled) el = document.getElementById('next-btn') || document.getElementById('check-btn') || document.querySelector('.qcard button:not([disabled])');
      if (el) try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }
  }
  function afterRender() {
    var tbEl = document.querySelector('.topbar'); if (tbEl) document.documentElement.style.setProperty('--topbar-h', tbEl.offsetHeight + 'px');
    var wta = document.getElementById('w-text');
    if (wta && wst && wta.getAttribute('data-id') === wst.id) wta.value = wst.text || '';   // per value, damit ein führender Zeilenumbruch bleibt
    if (player && !player.done && !player.checked) {
      var it = curEx();
      if (it && it.ex.say && (it.ex.t === 'listen' || it.ex.t === 'dictation' || it.ex.t === 'respond') && player.autoKey !== it.id + '@' + player.idx) {
        player.autoKey = it.id + '@' + player.idx; setTimeout(function () { speak(it.ex.say, course().tts, { auto: true }); }, 250);
      }
      if (it && it.ex && it.ex.role && it.ex.ctx.length && player.autoKey !== it.id + '@' + player.idx) {   // letzte Kontextzeile spielt einmal automatisch
        player.autoKey = it.id + '@' + player.idx;
        if (!it.ex.ctx[it.ex.ctx.length - 1].me) setTimeout(function () { if (player && curEx() === it || player && curEx() && curEx().id === it.id) playRoleLine(curEx(), it.ex.ctx.length - 1, true); }, 250);
      }
      if (it && it.kind === 'card' && player.autoKey !== it.id + '@' + player.idx) {
        player.autoKey = it.id + '@' + player.idx; setTimeout(function () { speak(it.word.t, course().tts, { auto: true }); }, 250);
      }
    }
    var ci0 = document.querySelector('.cloze input.cloze-input:not(:disabled)');
    if (ci0) { var cf = [].slice.call(document.querySelectorAll('.cloze input.cloze-input:not(:disabled)')).filter(function (x) { return !x.value; })[0] || ci0; cf.focus({ preventScroll: true }); }
    var gi = document.getElementById('gap-input');
    if (gi && !gi.disabled) { gi.focus({ preventScroll: true }); var v = gi.value; gi.value = ''; gi.value = v; }
    var nb = document.getElementById('next-btn');
    if (nb) nb.focus({ preventScroll: true });
  }

  /* ================= Bildschirmtastatur (Handy) =================
   * Chrome/Firefox (Android): viewport „interactive-widget=resizes-content“ verkleinert die Seite → wir blenden die
   * feste Reiterleiste aus, damit sie nicht über der Tastatur das Feld verdeckt. Safari (iOS) kennt das nicht:
   * dort verkleinert sich nur der sichtbare Bereich (visualViewport) – wir schieben das Feld selbst in die Mitte. */
  function isTypingField(el) { return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(button|checkbox|radio|file|submit|range|color)$/i.test(el.type))); }
  function keepFieldVisible() {
    var el = document.activeElement; if (!isTypingField(el)) return;
    var vv = window.visualViewport, top = vv ? vv.offsetTop : 0, h = vv ? vv.height : window.innerHeight;
    var r = el.getBoundingClientRect(), header = document.querySelector('.topbar'), hh = header && getComputedStyle(header).position !== 'static' ? header.getBoundingClientRect().height : 0;
    var visTop = top + hh + 12, visBottom = top + h - 16;
    // Feld + Sonderzeichen-Leiste darunter sollen sichtbar sein
    var bar = el.closest('.qcard') && el.closest('.qcard').querySelector('.charbar'), bottom = Math.max(r.bottom, bar ? Math.min(bar.getBoundingClientRect().bottom, r.bottom + 110) : 0);
    if (r.top < visTop || bottom > visBottom) window.scrollBy({ top: (r.top - visTop) - Math.max(0, ((visBottom - visTop) - (bottom - r.top)) / 3), behavior: 'smooth' });
  }
  var kbTimer = null;
  document.addEventListener('focusin', function (ev) {
    if (!isTypingField(ev.target)) return;
    if (ev.target.hasAttribute('data-gap') && player && player.cur) player.cur.lastGap = ev.target.getAttribute('data-gap');   // Sonderzeichen-Leiste schreibt in die zuletzt benutzte Lücke
    clearTimeout(kbTimer); document.body.classList.add('typing');
    setTimeout(keepFieldVisible, 320);   // nach dem Aufklappen der Tastatur
  });
  document.addEventListener('focusout', function (ev) {
    if (!isTypingField(ev.target)) return;
    if (ev.target.id === 'w-text') flushDraft();   // Entwurf beim Verlassen des Felds sichern
    kbTimer = setTimeout(function () { if (!isTypingField(document.activeElement)) document.body.classList.remove('typing'); }, 150);
  });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { if (document.body.classList.contains('typing')) keepFieldVisible(); });
  // Sonderzeichen antippen nimmt dem Feld nicht den Fokus (sonst klappt die Tastatur zu und die Seite springt)
  document.addEventListener('pointerdown', function (ev) { if (ev.target.closest && ev.target.closest('.charbar button, .w-chunks button')) ev.preventDefault(); });
  // Entwurf sichern, wenn die Seite in den Hintergrund geht oder geschlossen wird (ADR-13)
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushDraft(); });
  window.addEventListener('pagehide', flushDraft);

  /* ================= Events ================= */
  app.addEventListener('click', function (ev) {
    var sp = ev.target.closest('[data-speak]');
    if (sp) { ev.preventDefault(); speak(sp.getAttribute('data-speak'), course().tts); return; }
    var el = ev.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    switch (act) {
      case 'ob-ui': obName = (document.getElementById('ob-name') || {}).value || ''; obUi = el.getAttribute('data-v'); document.documentElement.lang = obUi; app.innerHTML = viewOnboarding(); break;
      case 'ob-choose': obName = (document.getElementById('ob-name') || {}).value || ''; obChoice = el.getAttribute('data-c'); app.innerHTML = viewOnboarding(); break;
      case 'ob-scan': createProfile((document.getElementById('ob-name') || {}).value || '', obChoice); location.hash = '#/scan'; render(); break;
      case 'ob-start': {
        var nm = (document.getElementById('ob-name') || {}).value || '';
        var want = /^#?\/?(legal(\/.*)?)?$/.test(location.hash) ? '#/dashboard' : location.hash;   // leere Adresse/Rechtliches → Start; sonst (z. B. Übertragungslink) dorthin
        if (el.getAttribute('data-place')) want = '#/placement';
        createProfile(nm, obChoice); location.hash = want; render(); break;
      }
      case 'toggle-theme': db.theme = currentThemeIsDark() ? 'light' : 'dark'; save(); render(); break;
      case 'set-theme': db.theme = el.getAttribute('data-v'); save(); render(); break;
      case 'set-uilang': {
        var ulv = el.getAttribute('data-v');
        if (ulv === 'auto') delete db.uiLang; else db.uiLang = ulv;
        liveTrDone = {};
        save();
        syncI18nPacks(courseId(), uiLang(), true);
        break;
      }
      case 'toggle-course': switchCourse(courseId() === 'de' ? 'tr' : 'de'); break;
      case 'retry-load': loadErr = {}; render(); break;
      case 'set-course': switchCourse(el.getAttribute('data-v')); break;
      case 'mc': if (player && !player.checked) { player.cur.sel = +el.getAttribute('data-i'); rerenderPlayerOnly(); } break;
      case 'char': {
        var inp = document.getElementById('gap-input') || document.getElementById('w-text') || (player && player.cur && player.cur.lastGap && document.getElementById('cloze-' + player.cur.lastGap));
        if (!inp || inp.disabled || (inp.tagName !== 'INPUT' && inp.id !== 'w-text')) break;
        var ch = el.getAttribute('data-ch'), s0 = inp.selectionStart == null ? inp.value.length : inp.selectionStart, s1 = inp.selectionEnd == null ? inp.value.length : inp.selectionEnd;
        if (inp.maxLength > 0 && inp.value.length - (s1 - s0) + ch.length > inp.maxLength) break;
        inp.value = inp.value.slice(0, s0) + ch + inp.value.slice(s1);
        inp.focus(); inp.setSelectionRange(s0 + ch.length, s0 + ch.length);
        if (inp.id === 'w-text') { writeInput(inp); break; }
        if (inp.id === 'gap-input') player.cur.input = inp.value; else player.cur.gaps[inp.getAttribute('data-gap')] = inp.value;
        var cb = document.getElementById('check-btn'); if (cb && player) cb.disabled = !canCheck(curEx().ex, player.cur);
        break;
      }
      case 'sort': if (player && !player.checked) { player.cur.assign[+el.getAttribute('data-i')] = +el.getAttribute('data-c'); rerenderPlayerOnly(); } break;
      case 'pick': if (player && !player.checked) { player.cur.picked.push(+el.getAttribute('data-w')); rerenderPlayerOnly(); } break;
      case 'unpick': if (player && !player.checked) { player.cur.picked.splice(+el.getAttribute('data-k'), 1); rerenderPlayerOnly(); } break;
      case 'check': doCheck(); break;
      case 'card-next': case 'word-known': {
        var ci = player && curEx(); if (!ci || ci.kind !== 'card') break;
        var pp = ensureProfile(prof()), known = act === 'word-known';
        if (!DT.srs.get(pp, courseId(), ci.word.id)) {
          DT.srs.introduce(pp, courseId(), ci.word.id, today(), known);
          // Lernkarten zählen nicht fürs Tagesziel, aber als „neues Wort“ im Tageslog
          var lk = todayKey(), lg = pp.daily.log[lk] || [0, pp.daily.goal || 10, 0]; lg[2] = (lg[2] || 0) + 1; pp.daily.log[lk] = lg;
          save();
        }
        if (known) player.queue = player.queue.filter(function (q, i) { return i <= player.idx || q.indexOf('w:' + ci.word.id + ':') !== 0; });
        doNext(); break;
      }
      case 'cert-download': downloadCertificate(el.getAttribute('data-lv') || 'A1'); break;
      case 'install-hide': rawSet(INSTALL_HIDE, '1'); render(); break;
      case 'app-install': if (!promptInstall()) render(); break;
      case 'app-install-go': if (!promptInstall()) go('#/app'); break;
      case 'ob-install': if (!promptInstall()) { obInstallOpen = !obInstallOpen; render(); } break;
      case 'offline-save': rawSet(OFFLINE_KEY, '1'); offlineSave(false); render(); break;
      case 'offline-off': try { localStorage.removeItem(OFFLINE_KEY); } catch (e) { /* egal */ } render(); break;
      case 'place-start': placeDrop(); startPlacement(null, el.getAttribute('data-s')); render(); break;
      case 'place-resume': { var psr = placeStored(); if (psr) startPlacement(psr); render(); break; }
      case 'place-discard': placeDrop(); place = null; player = null; toast(t('placeDiscarded')); render(); break;
      case 'place-later': placeSave(); place = null; player = null; toast(t('placeLaterToast')); go('#/lessons'); break;
      case 'place-apply': {
        var pa = ensureProfile(prof()), pc = courseId(), now = Date.now();
        pa.place[pc] = place ? PL.result(place.run, now) : { t: now, level: 'A1', mastered: [], asked: 0 };
        pa.skip[pc] = pa.skip[pc] || {};
        if (el.getAttribute('data-none')) Object.keys(pa.skip[pc]).forEach(function (k) { if (pa.skip[pc][k] && pa.skip[pc][k].by === 'placement') delete pa.skip[pc][k]; });
        else {
          var setSkip = function (id, on) {
            if (on) { if (!pa.skip[pc][id]) pa.skip[pc][id] = { t: now, by: 'placement' }; }
            else if (pa.skip[pc][id] && pa.skip[pc][id].by === 'placement') delete pa.skip[pc][id];
          };
          document.querySelectorAll('input[name="skip"]').forEach(function (cb) { if (cb.checked) setSkip(cb.value, true); else delete pa.skip[pc][cb.value]; });
          document.querySelectorAll('input[name="skiplv"]').forEach(function (cb) { placementTopics(cb.value).forEach(function (tp) { setSkip(tp.id, cb.checked); }); });
        }
        save(); placeDrop(); place = null; player = null; toast(t('placeSaved')); go('#/dashboard'); break;
      }
      case 'unskip': { var pu = ensureProfile(prof()); delete (pu.skip[courseId()] || {})[el.getAttribute('data-id')]; save(); render(); break; }
      case 'set-goal': { var pg = ensureProfile(prof()); pg.daily.goal = +el.getAttribute('data-v'); save(); render(); break; }
      case 'mic-ok': db.micInfoSeen = Date.now(); save(); if (player && player.cur) player.cur.micInfo = false;   // weiter wie 'mic'
      /* falls through */
      case 'mic': if (player && !player.checked) {
        if (!db.micInfoSeen) { player.cur.micInfo = true; rerenderPlayerOnly(); break; }
        var pc = player.cur; pc.listening = true; pc.micError = null; rerenderPlayerOnly();
        var rsp = curEx(), isResp = rsp && rsp.ex.t === 'respond';   // respond: erkannter Text wird nur angezeigt, nicht bewertet (ADR-12.8)
        startListening(function (alts) { pc.listening = false; pc.heardAlts = alts; pc.heard = alts[0]; if (isResp) rerenderPlayerOnly(); else doCheck(); },
          function (err) { pc.listening = false; pc.micError = err; rerenderPlayerOnly(); });
      } break;
      case 'self-ok': if (player && !player.checked) { player.cur.selfOk = true; doCheck(); } break;
      case 'retry': if (player) { player.cur = null; player.checked = false; player.result = null; rerenderPlayerOnly(); } break;
      case 'next': doNext(); break;
      case 'skip': if (player && player.mode === 'placement' && place) { placementAnswer(false); doNext(); break; }
        if (player) { player.idx++; player.cur = null; player.checked = false; if (player.idx >= player.queue.length) player.done = true; rerenderPlayerOnly(); } break;
      case 'jump': if (player) { player.idx = +el.getAttribute('data-i'); player.cur = null; player.checked = false; player.done = false; rerenderPlayerOnly(); } break;
      case 'redo-all': if (player && player.topicId) { var tid = player.topicId; player = null; newPlayer(tid + ':all', 'all', topicById(tid).data.exercises.map(function (_, i) { return exId(tid, i); }), tid); player.idx = 0; rerenderPlayerOnly(); } break;
      case 'redo-open': if (player && player.topicId) {
        var pr2 = prog(), q2 = player.queue, first2 = -1;
        for (var k2 = 0; k2 < q2.length; k2++) { var e2 = EXI[q2[k2]]; if (e2 && isCountable(e2.ex) && !pr2[q2[k2]]) { first2 = k2; break; } }
        player.done = false; player.idx = first2 < 0 ? 0 : first2; player.cur = null; player.checked = false; player.result = null; rerenderPlayerOnly();
      } break;
      case 'export-corrupt': {
        var rawC = rawGet('dt-corrupt') || ''; if (!rawC) break;
        var aC = document.createElement('a'); aC.href = URL.createObjectURL(new Blob([rawC], { type: 'text/plain' })); aC.download = 'lernstand-beschaedigt-bozuk-kayit.txt';
        document.body.appendChild(aC); aC.click(); setTimeout(function () { URL.revokeObjectURL(aC.href); aC.remove(); }, 500); break;
      }
      case 'dismiss-restored': restoredFromBackup = false; render(); break;
      case 'skip-main': ev.preventDefault(); var mn = document.getElementById('main'); if (mn) { mn.setAttribute('tabindex', '-1'); mn.focus(); } break;
      case 'restart-review': ev.preventDefault(); player = null; go(el.getAttribute('href')); break;
      case 'switch-profile': db.active = el.getAttribute('data-id'); save(); player = null; render(); break;
      case 'delete-profile': {
        var pid = el.getAttribute('data-id'), pn = db.profiles[pid].name || '—';
        if (armed(el, t('confirmDelete', { n: pn }))) { backupNow(); placeDropFor(pid); delete db.profiles[pid]; if (db.active === pid) db.active = Object.keys(db.profiles)[0]; save(); render(); }
        break;
      }
      case 'export': doExport(); break;
      case 'qr-next': qrSendNext(); break;
      case 'qr-done': if (qrRun && qrRun.svgs && qrRun.at) qrSentSet(qrRun.at); go('#/settings'); break;
      case 'goto-transfer': { var tc = document.getElementById('transfer-card'); if (tc) { tc.scrollIntoView({ behavior: 'smooth', block: 'start' }); var tb = tc.querySelector('button'); if (tb) try { tb.focus({ preventScroll: true }); } catch (e) { /* egal */ } } break; }
      case 'transfer-make': makeTransfer(el.getAttribute('data-out')); break;
      case 'transfer-back': makeTransfer('transfer-out-back'); break;
      case 'transfer-done-close': transferDone = null; render(); break;
      case 'transfer-copy': copyTransfer(); break;
      case 'transfer-share': shareTransfer(); break;
      case 'transfer-check': checkPastedTransfer(); break;
      case 'transfer-merge': applyTransfer(); break;
      case 'transfer-cancel': pendingTransfer = null; render(); break;
      case 'voice-gender': if (!el.disabled) {
        db.voiceGender = el.getAttribute('data-v'); db.voices = db.voices || {}; delete db.voices[course().tts]; save(); render();
        var pvx = piperVoices(course().target), gk = db.voiceGender === 'm' ? pvx.male : (pvx.female || (db.voiceGender ? null : pvx.male));
        var smp = gk && AUDIO && AUDIO.samples && AUDIO.samples[course().target] && AUDIO.samples[course().target][gk];
        if (smp) playUrl('audio/' + smp); else deviceSpeak(t('testSentence'), course().tts, {}, db.voiceGender || '');
      } break;
      case 'play-sample': playUrl(el.getAttribute('data-url')); break;
      case 'text-toggle': {
        var tpb = document.getElementById('text-panel-body'); if (!tpb) break;
        textPanelOpen = tpb.hasAttribute('hidden'); if (textPanelOpen) tpb.removeAttribute('hidden'); else tpb.setAttribute('hidden', '');
        el.setAttribute('aria-expanded', textPanelOpen); el.textContent = '📄 ' + t(textPanelOpen ? 'textHide' : 'textShow'); break;
      }
      case 'role-line': { var rit = player && curEx(); if (rit) playRoleLine(rit, el.getAttribute('data-k')); break; }
      case 'dl-line': { var dtp = topicById(parseHash().a), dd = dtp && dtp.data.dialog, dls2 = dd && DT.catalog.dialogLines(dd), dli = dls2 && dls2[+el.getAttribute('data-line')]; if (dli) speakLine(dli, voiceAssign(dls2, dd.roleG), {}); break; }
      case 'ls-play': playListen(el.getAttribute('data-tid'), !!el.getAttribute('data-slow')); break;
      case 'ls-stop': stopListen(); break;
      case 'ls-line': { var lc = K.content[el.getAttribute('data-tid')], lx2 = lc && lc.text, li = lx2 && lx2.lines[+el.getAttribute('data-line')]; if (li) speakLine(li, voiceAssign(lx2.lines), {}); break; }
      case 'ls-toggle': {
        var ltid = el.getAttribute('data-tid'), lbox = document.querySelector('.ls-transcript[data-tid="' + ltid + '"]'); if (!lbox) break;
        var lshow = lbox.hasAttribute('hidden'); listenShown[ltid] = lshow;
        if (lshow) lbox.removeAttribute('hidden'); else lbox.setAttribute('hidden', '');
        el.setAttribute('aria-expanded', lshow); el.textContent = '📄 ' + t(lshow ? 'transcriptHide' : 'transcriptShow'); break;
      }
      case 'dl-play': { var tpd = topicById(parseHash().a); if (tpd) playDialog(tpd, !!el.getAttribute('data-slow')); break; }
      case 'dl-tr': { dialogShowTr = !dialogShowTr; var box = document.querySelector('.dialog'); if (box) box.classList.toggle('show-tr', dialogShowTr); el.setAttribute('aria-pressed', dialogShowTr); break; }
      case 'lv-tab': showLevelTab(el.getAttribute('data-lv'), false); break;
      case 'play-say': speak(el.getAttribute('data-say'), course().tts, { gender: el.getAttribute('data-g') || '', rate: el.getAttribute('data-slow') ? 0.72 : 1 }); break;
      case 'voice-test': { var sel = document.getElementById('voice-sel'); speak(t('testSentence'), course().tts, { voiceName: sel ? sel.value : null }); break; }
      case 'reset-course': {
        // ADR-13 §4: eigene Texte bleiben standardmäßig; nur mit Kästchen (und zweistufiger Bestätigung) mitlöschen
        var rtx = document.getElementById('reset-texts'), wipeT = !!(rtx && rtx.checked);
        // Kästchen nach dem ersten Klick geändert? → neu fragen (die Bestätigung gilt nur für das, was gefragt wurde)
        if (el.getAttribute('data-armed') === '1' && el.getAttribute('data-wipe') !== String(wipeT)) el.removeAttribute('data-armed');
        el.setAttribute('data-wipe', String(wipeT));
        if (armed(el, t(wipeT ? 'confirmResetTexts' : 'confirmReset'))) {
          backupNow(); var pr3 = ensureProfile(prof()), cr = courseId();
          pr3.prog[cr] = {}; if (pr3.srs) pr3.srs[cr] = {};
          if (!pr3.resets || typeof pr3.resets !== 'object') pr3.resets = {};
          pr3.resets[cr] = Date.now();   // damit Zusammenführen (Link, Datei) den alten Stand nicht zurückholt
          if (pr3.skip) pr3.skip[cr] = {}; if (pr3.place) delete pr3.place[cr]; placeDropFor(db.active, cr);
          if (wipeT) DT.writes.removeCourse(pr3, cr); else DT.writes.archiveCourse(pr3, cr, Date.now());
          save(); player = null; wst = null; render();
        }
      } break;
      case 'w-chunk': {
        var wta = document.getElementById('w-text'), wk = wst && K.writes[wst.id], chunk = wk && (wk.chunks || [])[+el.getAttribute('data-i')];
        if (!wta || !chunk) break;
        var a0 = wta.selectionStart == null ? wta.value.length : wta.selectionStart, a1 = wta.selectionEnd == null ? a0 : wta.selectionEnd;
        var before = wta.value.slice(0, a0), ins = (before && !/\s$/.test(before) ? ' ' : '') + chunk;
        if (wta.value.length - (a1 - a0) + ins.length > wta.maxLength) break;
        wta.value = before + ins + wta.value.slice(a1);
        wta.focus();
        var dots = ins.indexOf('…');   // erstes „…“ markieren: Weiterschreiben ersetzt es
        if (dots >= 0) wta.setSelectionRange(a0 + dots, a0 + dots + 1); else wta.setSelectionRange(a0 + ins.length, a0 + ins.length);
        writeInput(wta); break;
      }
      case 'w-done': {
        var wtd = document.getElementById('w-text'); if (!wtd || !wst) break;
        var wid = wst.id, wv = wtd.value; if (!DT.writes.countWords(wv)) break;
        clearTimeout(wTimer);
        var wr = writeCommit(wid, function () { return DT.writes.submit(prof(), courseId(), wid, wv, Date.now()); });
        if (!wr.ok) { setWriteMsg(writeErrMsg(wr), true); toast(writeErrMsg(wr)); break; }
        wst.mode = 'done'; wst.checks = {}; wst.text = wv; wst.last = wv; wst.msg = ''; wst.msgAlert = false;
        render();
        var hh = document.getElementById('w-hints'); if (hh) { hh.scrollIntoView({ block: 'start', behavior: 'smooth' }); hh.setAttribute('tabindex', '-1'); try { hh.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
        break;
      }
      case 'w-revise': if (wst) {
        var we = writeEntry(wst.id); wst.mode = 'edit'; wst.text = we && typeof we.d === 'string' ? we.d : (we && we.x) || ''; wst.last = wst.text; wst.msg = ''; wst.msgAlert = false;
        render(); var wt2 = document.getElementById('w-text'); if (wt2) { wt2.focus(); wt2.setSelectionRange(wt2.value.length, wt2.value.length); }
      } break;
      case 'w-practiced': if (wst && K.writes[wst.id] && K.writes[wst.id].check.every(function (_, i) { return wst.checks[i]; })) {
        record(wst.id, true); toast(t('writePracticedToast')); rerenderPlayerOnly();
      } break;
      case 'w-tr': {
        if (!wst) break; wst.showTr = !wst.showTr; el.setAttribute('aria-pressed', wst.showTr);
        var wtr = document.querySelector('.w-trans'); if (wtr) { if (wst.showTr) wtr.removeAttribute('hidden'); else wtr.setAttribute('hidden', ''); }
        break;
      }
      case 'w-copy': writeCopy(); break;
      case 'w-del-part': {         // einzelne Fassung löschen (ADR-13 §4): zweistufig, vorher Sicherung
        if (!wst) break;
        if (!armed(el, t('confirmVersionDelete'))) break;
        flushDraft(); backupNow();
        var dpId = wst.id, dpPart = el.getAttribute('data-part'), dpI = +el.getAttribute('data-i');
        var dpR = writeCommit(dpId, function () { var x = WR.removePart(prof(), courseId(), dpId, dpPart, dpI); x.changed = x.ok; return x; });
        if (!dpR.ok) { toast(dpR.error ? writeErrMsg(dpR) : t('writeNotSaved')); render(); break; }
        toast(t('writeVersionDeleted')); render(); break;
      }
      case 'w-del-entry': {        // ganzen Text löschen: Eintrag und „geübt“ (sonst wäre eine neue Abgabe sofort „geübt“)
        if (!wst || !writeEntry(wst.id)) break;
        if (!armed(el, t('confirmWriteDelete'))) break;
        flushDraft(); backupNow();
        var deId = wst.id, deE = JSON.parse(JSON.stringify(writeEntry(deId)));
        var deR = writeCommit(deId, function () { var x = WR.remove(prof(), courseId(), deId); return { ok: x, changed: x, prev: deE }; });
        if (!deR.ok) { toast(writeErrMsg(deR)); render(); break; }
        if (prog()[deId]) { delete prog()[deId]; save(); }
        wst = null; toast(t('writeEntryDeleted')); render(); break;
      }
      case 'w-download': {
        var wtxt = writeTextsTxt(ensureProfile(prof())); if (!wtxt) { toast(t('myTextsNone')); break; }
        var aW = document.createElement('a'); aW.href = URL.createObjectURL(new Blob([wtxt], { type: 'text/plain;charset=utf-8' })); aW.download = 'meine-texte-metinlerim.txt';
        document.body.appendChild(aW); aW.click(); setTimeout(function () { URL.revokeObjectURL(aW.href); aW.remove(); }, 500); break;
      }
      case 'w-delete': {
        var pw = ensureProfile(prof()); if (!Object.keys(pw.writes[courseId()] || {}).length) { toast(t('myTextsNone')); break; }
        if (armed(el, t('confirmTextsDelete'))) {
          backupNow(); var pgW = prog();
          Object.keys(pw.writes[courseId()]).forEach(function (wid) { delete pgW[wid]; });   // kein „geübt“ ohne Text
          DT.writes.removeCourse(pw, courseId()); save(); wst = null; toast(t('myTextsDeleted')); render();
        }
        break;
      }
    }
  });
  app.addEventListener('input', function (ev) {
    if (ev.target.id === 'w-text') { writeInput(ev.target); return; }
    if (ev.target.id === 'cert-name') { var lvc = (parseHash().a || 'A1'); renderCertCanvas(lvc); return; }
    if (ev.target.getAttribute && ev.target.hasAttribute('data-gap') && player && player.cur) {
      player.cur.gaps[ev.target.getAttribute('data-gap')] = ev.target.value; player.cur.lastGap = ev.target.getAttribute('data-gap');
      var cb2 = document.getElementById('check-btn'); if (cb2) cb2.disabled = !canCheck(curEx().ex, player.cur);
    }
    if (ev.target.id === 'gap-input' && player) {
      player.cur.input = ev.target.value;
      var cb = document.getElementById('check-btn'); if (cb) cb.disabled = !ev.target.value.trim();
    }
  });
  app.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.matches('select[data-act="match"]') && player) {
      player.cur.choice[+el.getAttribute('data-i')] = el.value;
      var cb = document.getElementById('check-btn'); if (cb) cb.disabled = !canCheck(curEx().ex, player.cur);
    }
    if (el.matches('select[data-act="cloze"]') && player) {
      player.cur.gaps[el.getAttribute('data-i')] = el.value;
      var cb3 = document.getElementById('check-btn'); if (cb3) cb3.disabled = !canCheck(curEx().ex, player.cur);
    }
    if (el.matches('input[data-act="w-ck"]') && wst) {
      wst.checks[+el.getAttribute('data-i')] = el.checked;
      var wk2 = K.writes[wst.id], okb = document.getElementById('w-ok');
      if (okb && wk2) okb.disabled = !wk2.check.every(function (_, i) { return wst.checks[i]; });
    }
    if (el.matches('input[data-act="import"]')) doImport(el.files && el.files[0]);
    if (el.matches('select[data-act="voice"]')) { db.voices = db.voices || {}; db.voices[course().tts] = el.value; save(); speak(t('testSentence'), course().tts, { voiceName: el.value }); }
    if (el.matches('select[data-act="ob-ui-select"]')) {
      obName = (document.getElementById('ob-name') || {}).value || '';
      obUi = el.value;
      app.innerHTML = viewOnboarding();
    }
    if (el.matches('select[data-act="set-uilang-select"]')) {
      if (el.value === 'auto') delete db.uiLang; else db.uiLang = el.value;
      liveTrDone = {};
      save();
      syncI18nPacks(courseId(), uiLang(), true);
    }
  });
  app.addEventListener('keydown', function (ev) {
    if (ev.target.getAttribute && ev.target.getAttribute('role') === 'tab' && ev.target.classList.contains('lv-tab')) {   // Pfeiltasten in der Reiter-Leiste
      var ti = LEVELS.indexOf(ev.target.getAttribute('data-lv')), tn = -1;
      if (ev.key === 'ArrowRight') tn = (ti + 1) % LEVELS.length; else if (ev.key === 'ArrowLeft') tn = (ti + LEVELS.length - 1) % LEVELS.length;
      else if (ev.key === 'Home') tn = 0; else if (ev.key === 'End') tn = LEVELS.length - 1;
      if (tn >= 0) { ev.preventDefault(); showLevelTab(LEVELS[tn], true); }
    }
    if (ev.key === 'Enter' && ev.target.id === 'gap-input') { ev.preventDefault(); doCheck(); }
    if (ev.key === 'Enter' && ev.target.hasAttribute && ev.target.hasAttribute('data-gap')) {   // Lückentext: Enter → nächste Lücke, bei der letzten prüfen
      ev.preventDefault();
      var fields = [].slice.call(app.querySelectorAll('.cloze [id^="cloze-"]:not(:disabled)')), at = fields.indexOf(ev.target);
      if (at >= 0 && at < fields.length - 1) fields[at + 1].focus(); else doCheck();
    }
    if (ev.key === 'Enter' && ev.target.id === 'ob-name') { ev.preventDefault(); var b = app.querySelector('[data-act="ob-start"]'); if (b) b.click(); }
  });
  document.addEventListener('keydown', function (ev) {
    if (!player || ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT' || ev.target.tagName === 'TEXTAREA' || ev.target.isContentEditable || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var item = player.done ? null : curEx(); if (!item) return;
    if (!player.checked && (item.ex.t === 'mc' || item.ex.t === 'listen') && /^[1-7a-gA-G]$/.test(ev.key)) {
      var pos = /\d/.test(ev.key) ? +ev.key - 1 : 'abcdefg'.indexOf(ev.key.toLowerCase());
      var ord = player.cur.order || item.ex.o.map(function (_, k) { return k; });
      if (pos < ord.length) { player.cur.sel = ord[pos]; rerenderPlayerOnly(); }
    }
  });
  app.addEventListener('submit', function (ev) {
    var f = ev.target;
    if (f.getAttribute('data-form') === 'new-profile') {
      ev.preventDefault();
      var name = f.elements.name.value.trim(); if (!name) return;
      createProfile(name, courseId()); player = null; render();
    }
  });

  /* Zweistufige Bestätigung im Button selbst (confirm() ist in manchen Einbettungen blockiert) */
  function armed(el, question) {
    if (el.getAttribute('data-armed') === '1') return true;
    var old = el.hasAttribute('data-label') ? el.getAttribute('data-label') : el.innerHTML;   // ursprüngliche Beschriftung (auch bei erneutem Scharfschalten)
    el.setAttribute('data-armed', '1'); el.setAttribute('data-label', old);
    el.innerHTML = '⚠️ ' + esc(question) + ' ' + esc(t('clickAgain'));
    clearTimeout(el._armT);
    el._armT = setTimeout(function () { if (el.isConnected) { el.removeAttribute('data-armed'); el.removeAttribute('data-label'); el.innerHTML = old; } }, 4000);
    return false;
  }
  function switchCourse(cid) {
    if (cid === courseId()) return;
    prof().course = cid; save(); player = null;
    var r = parseHash();
    if (r.page === 'topic' || r.page === 'practice') location.hash = '#/dashboard';
    syncI18nPacks(cid, uiLang(), false);
    render(); toast(t('courseSwitched', { c: K.courses[cid].label }));
  }
  function doCheck() {
    if (!player || player.checked) return;
    var item = curEx(); if (!item) return;
    if (!canCheck(item.ex, player.cur)) return;
    var res = evaluate(item.ex, player.cur);
    player.result = res; player.checked = true;
    player.session[item.id] = res.ok;
    if (player.mode === 'placement') placementAnswer(res.ok); else recordAnswer(item, res.ok, res.given);
    if (item.ex.role) setTimeout(function () { playRoleLine(item, 'ans', true); }, 150);   // danach spricht die Stimme der eigenen Rolle die richtige Zeile
    if (item.kind === 'word' && res.ok && item.ex.mode !== 'listen') setTimeout(function () { speak(item.word.t, course().tts, { auto: true }); }, 150);
    // In Lern-/Wiederholungs-Sitzungen kommt ein Fehler am Ende noch einmal (höchstens einmal)
    if (!res.ok && player.mode !== 'all' && player.mode !== 'review' && player.mode !== 'placement' && !player.requeued[item.id] && item.kind !== 'card') {
      player.requeued[item.id] = true; player.queue.push(item.id);
    }
    rerenderPlayerOnly();
  }
  function doNext() {
    if (!player) return;
    if (player.mode === 'placement' && place && place.nextId && player.idx === player.queue.length - 1) { player.queue.push(place.nextId); place.nextId = null; }
    player.idx++; player.cur = null; player.checked = false; player.result = null;
    if (player.idx >= player.queue.length) player.done = true;
    rerenderPlayerOnly();
    var card = document.querySelector('.qcard, .summary');
    if (card && card.getBoundingClientRect().top < 70) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function doExport() {
    var p = prof();
    var data = DT.storage.exportData(p, APP_VERSION);
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'fortschritt-ilerleme-' + (p.name || 'profil').replace(/[^\wäöüßçğışı-]+/gi, '_') + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  /** Ergebnis von importData übernehmen: erst Sicherung, dann zusammengeführtes Profil speichern. */
  function commitImport(r) {
    backupNow();
    var before = db.profiles[db.active];
    db.profiles[db.active] = ensureProfile(r.profile);
    if (!save()) {                       // passt nicht in den Speicher → vorherigen Stand behalten, nichts halb übernehmen
      db.profiles[db.active] = before; save(); toast(t('importFail')); render(); return false;
    }
    player = null; wst = null;
    toast(t(DT.writes.size(r.profile) > DT.writes.MAX_TOTAL ? 'writeImportOver' : 'imported')); render();   // Import kürzt nie (ADR-13)
    return true;
  }
  function doImport(file) {
    if (!file) return;
    if (file.size > DT.storage.TR_MAX_RAW) { toast(t('importFail')); return; }   // gleiche Grenze wie beim Übertragungscode
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var r = DT.storage.importData(prof(), rd.result, today(), todayKey());
        if (!r.ok) { toast(t(r.error === 'newer' ? 'importNewer' : 'importFail')); return; }
        commitImport(r);
      } catch (e) { toast(t('importFail')); }
    };
    rd.readAsText(file);
  }

  /* ---------- Übertragung per Link/Code (ohne Konto, ohne Server) ---------- */
  var pendingTransfer = null;   // { data, n, d } – gefundener Stand wartet auf „Zusammenführen“
  function countEntries(profile) {
    var n = 0;
    ['prog', 'srs', 'writes'].forEach(function (f) {
      var m = profile && profile[f];
      if (m && typeof m === 'object') Object.keys(m).forEach(function (c) { n += (m[c] && typeof m[c] === 'object') ? Object.keys(m[c]).length : 1; });
    });
    return n;
  }
  function countChanged(cur, merged) {   // wie viele Einträge würden neu oder aktueller
    var n = 0;
    ['prog', 'srs', 'writes'].forEach(function (f) {
      var A = (cur && cur[f]) || {}, B = (merged && merged[f]) || {};
      Object.keys(B).forEach(function (c) {
        var bm = B[c] || {}, am = A[c] || {};
        Object.keys(bm).forEach(function (id) { if (JSON.stringify(bm[id]) !== JSON.stringify(am[id])) n++; });
      });
    });
    return n;
  }
  function otherChanged(cur, merged) {   // Serie, Abzeichen, Einstufung, Überspringen, zuletzt-benutzt
    return ['daily', 'badges', 'place', 'skip', 'last'].some(function (f) { return JSON.stringify((cur && cur[f]) || null) !== JSON.stringify((merged && merged[f]) || null); });
  }
  function receiveTransfer(input) {
    return DT.storage.unpackTransfer(input).then(function (u) {
      if (!u.ok) { toast(t(u.error === 'unsupported' ? 'transferUnsupported' : 'transferFail')); return false; }
      var r = DT.storage.importData(prof(), u.data, today(), todayKey());
      if (!r.ok) { toast(t(r.error === 'newer' ? 'importNewer' : 'importFail')); return false; }
      var d = '—';
      try { var dt = new Date(u.data.exported); if (u.data.exported && !isNaN(dt)) d = dt.toLocaleDateString(uiLang() === 'de' ? 'de-DE' : 'tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { /* bleibt — */ }
      pendingTransfer = { data: u.data, n: countEntries(u.data.profile), d: d, pid: db.active };
      return true;
    }).catch(function () { toast(t('transferFail')); return false; });
  }
  function transferPendingHtml() {
    if (!pendingTransfer) return '';
    if (pendingTransfer.pid !== db.active) { pendingTransfer = null; return ''; }   // Profil gewechselt → nichts in ein anderes Profil schreiben
    var r = DT.storage.importData(prof(), pendingTransfer.data, today(), todayKey());
    if (!r.ok) { pendingTransfer = null; return ''; }
    var c = countChanged(prof(), r.profile), other = otherChanged(prof(), r.profile), any = c > 0 || other;
    return '<div class="card section" id="transfer-pending" role="region" aria-live="polite"><h2>🔄 ' + esc(t('transferTitle')) + '</h2>' +
      '<p>' + esc(t('transferFound', { n: pendingTransfer.n, c: c, d: pendingTransfer.d })) + '</p>' +
      (other ? '<p class="muted small">' + esc(t('transferOther')) + '</p>' : '') +
      (any ? '' : '<p class="muted small">' + esc(t('transferNothing')) + '</p>') +
      '<p class="muted small">' + esc(t('transferSafe')) + '</p><div class="btn-row">' +
      '<button class="btn primary" data-act="transfer-merge"' + (any ? '' : ' disabled') + '>' + esc(t('transferMerge')) + '</button>' +
      '<button class="btn" data-act="transfer-cancel">' + esc(t('transferCancel')) + '</button></div></div>';
  }
  function transferCardHtml() {
    function steps(pre) { var o = '<ol class="guide-steps">'; for (var i = 1; i <= 4; i++) o += '<li>' + esc(t(pre + i)) + '</li>'; return o + '</ol>'; }
    return '<div class="card section" id="transfer-card"><h2>📱⇄💻 ' + esc(t('transferTitle')) + '</h2><p>' + esc(t('transferEasy')) + '</p>' +
      '<div class="btn-row"><button class="btn primary big" data-act="transfer-make">' + esc(t('transferMake')) + '</button></div>' +
      '<div id="transfer-out" aria-live="polite"></div>' +
      '<ol class="guide-steps big-steps"><li>' + esc(t('transferSteps1')) + '</li><li>' + esc(t('transferSteps2')) + '</li></ol>' +
      '<h3>' + esc(t('qrOrTitle')) + '</h3><p class="muted small">' + esc(t('qrOrText')) + '</p>' +
      '<div class="btn-row"><a class="btn big" href="#/qr">🔳 ' + esc(t('qrShowBtn')) + '</a><a class="btn big" href="#/scan">📷 ' + esc(t('qrScanBtn')) + '</a></div>' +
      (DT.writes.size(prof()) ? '<p class="small">✍️ ' + esc(t('transferHasTexts')) + '</p>' : '') +
      '<details class="guide"><summary class="btn small">' + esc(t('transferHelp')) + '</summary><p class="muted small">' + esc(t('transferIntro')) + '</p>' +
        '<h3>' + esc(t('guideToPc')) + '</h3>' + steps('guidePc') + '<h3>' + esc(t('guideToPhone')) + '</h3>' + steps('guideLap') +
        '<p class="muted small">' + esc(t('guideNote')) + '</p><p class="muted small">' + esc(t('guideFile')) + '</p>' +
        '<h3>' + esc(t('transferPaste')) + '</h3>' +
        '<textarea class="input" id="transfer-in" rows="3" spellcheck="false" autocomplete="off" aria-label="' + esc(t('transferPaste')) + '" placeholder="' + esc(t('transferPastePh')) + '"></textarea>' +
        '<div class="btn-row"><button class="btn" data-act="transfer-check">' + esc(t('transferCheck')) + '</button></div>' +
        '<p class="muted small">' + esc(t('transferPrivacy')) + '</p></details></div>';
  }
  function transferBase() { return location.href.replace(/#.*$/, ''); }
  function makeTransfer(outId) {
    var out = document.getElementById(outId || 'transfer-out');
    DT.storage.packTransfer(prof(), APP_VERSION).then(function (code) {
      var link = transferBase() + '#/transfer/' + code, body = t('transferMailBody') + '\n\n' + link;
      var mail = 'mailto:?subject=' + encodeURIComponent(t('transferMailSubject')) + '&body=' + encodeURIComponent(body);
      var touch = window.matchMedia && matchMedia('(pointer: coarse)').matches && typeof navigator.share === 'function';
      if (!out || !out.isConnected) return;
      out.innerHTML = '<p class="next-step" role="status">' + esc(t(touch ? 'transferNextPhone' : 'transferNextPc')) + '</p><textarea class="input" id="transfer-link" rows="3" readonly aria-label="' + esc(t('transferMake')) + '"></textarea><div class="btn-row">' +
        (typeof navigator.share === 'function' ? '<button class="btn" data-act="transfer-share">' + esc(t('transferShare')) + '</button>' : '') +
        '<button class="btn" data-act="transfer-copy">' + esc(t('transferCopy')) + '</button>' +
        (mail.length <= 1900 ? '<a class="btn" href="' + esc(mail) + '">' + esc(t('transferMail')) + '</a>' : '') + '</div>' +
        (mail.length <= 1900 ? '' : '<p class="muted small">' + esc(t('transferMailLong')) + '</p>');
      var ta = out.querySelector('#transfer-link'); ta.value = link; ta.setAttribute('data-body', body);
      // direkt weiter: Handy → Teilen-Fenster, PC → Link kopieren (Kasten und Knöpfe bleiben als Ausweg sichtbar)
      if (touch) shareTransfer();
      else copyTransfer(true);
    }, function () { toast(t('importFail')); });
  }
  function transferLinkBox() { return document.getElementById('transfer-link'); }
  function copyTransfer(auto) {
    var box = transferLinkBox(); if (!box) return;
    var done = function () { if (!auto) toast(t('transferCopied')); };   // automatisch: Hinweis steht schon groß über dem Link
    var fallback = function () { box.focus(); box.select(); try { if (document.execCommand('copy')) done(); } catch (e) { /* Nutzer kopiert von Hand */ } };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(box.value).then(done, fallback); else fallback();
  }
  function shareTransfer() {
    var box = transferLinkBox(); if (!box || typeof navigator.share !== 'function') return;
    navigator.share({ title: t('transferMailSubject'), text: box.getAttribute('data-body') || box.value }).catch(function () { /* abgebrochen */ });
  }
  function checkPastedTransfer() {
    var inp = document.getElementById('transfer-in');
    receiveTransfer(inp ? inp.value : '').then(function (found) { if (found) { render(); window.scrollTo(0, 0); } });
  }
  var transferDone = null;   // { pid, c } – nach dem Übernehmen: „Zurückschicken“ anbieten
  function applyTransfer() {
    if (!pendingTransfer) return;
    if (pendingTransfer.pid !== db.active) { pendingTransfer = null; render(); return; }
    var data = pendingTransfer.data, r = DT.storage.importData(prof(), data, today(), todayKey());
    pendingTransfer = null;
    if (!r.ok) { toast(t(r.error === 'newer' ? 'importNewer' : 'importFail')); render(); return; }
    var c = countChanged(prof(), r.profile), other = otherChanged(prof(), r.profile);
    // neues, leeres Profil (z. B. gerade erst auf diesem Gerät angelegt): Kurs vom anderen Gerät übernehmen
    var incC = data && data.profile && data.profile.course;
    if (countEntries(prof()) === 0 && K.courses[incC] && incC !== r.profile.course) { r.profile.course = incC; other = true; }
    transferDone = { pid: db.active, c: c };
    if (c > 0 || other) commitImport(r); else render();
  }
  function transferDoneHtml() {
    if (!transferDone || transferDone.pid !== db.active) { transferDone = null; return ''; }
    return '<div class="card section" id="transfer-done" role="status"><h2>' + esc(t('transferDoneTitle')) + '</h2>' +
      '<p>' + esc(transferDone.c > 0 ? t('transferDoneNew', { c: transferDone.c }) : t('transferDoneSame')) + '</p>' +
      '<p class="muted small">' + esc(t('transferSendBack')) + '</p>' +
      '<div class="btn-row"><button class="btn primary" data-act="transfer-back">' + esc(t('transferBackBtn')) + '</button>' +
      '<a class="btn" href="#/qr">🔳 ' + esc(t('qrBackBtn')) + '</a>' +
      '<button class="btn" data-act="transfer-done-close">OK</button></div><div id="transfer-out-back" aria-live="polite"></div></div>';
  }

  /* ---------- Übertragung per QR-Code und Kamera (ganz ohne Internet-Dienst) ----------
   * Senden (#/qr): Übertragungscode (wie beim Link) in Teile zerlegen und als QR-Codes nacheinander zeigen.
   *   Passt alles in EINEN Code, ist es der normale Übertragungslink → auch mit der Kamera-App des Handys lesbar.
   *   Teile: „DTQ1:<Sitzung>:<Nr>:<Anzahl>:<Text>“. Läuft in Schleife, bis das andere Gerät alle Teile hat.
   * Empfangen (#/scan): Kamera, jedes Bild prüfen (BarcodeDetector, sonst js/vendor/jsqr.js nachladen), Teile sammeln,
   *   dann wie ein geöffneter Link übernehmen (receiveTransfer → bei einem Profil automatisch zusammenführen). */
  var QR_SINGLE = 800, QR_CHUNK = 700;   // bis 800 Zeichen ein einziger Code (der normale Link), sonst Teile à 700 – dichter lesen Handykameras vom Bildschirm nicht sicher (Test: bis Version 18 sicher)
  var qrRun = null;   // { loop, stream, parts, sid, n } bzw. beim Zeigen { svgs, k }
  function qrStop() {
    if (!qrRun) return;
    clearTimeout(qrRun.loop);
    if (qrRun.stream) qrRun.stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (e) { /* egal */ } });
    qrRun = null;
  }
  /* Teile mehrerer QR-Codes sammeln – in localStorage, damit es auch klappt, wenn jeder Scan mit der Kamera-App einen
   * neuen Tab öffnet. → { i, n, have, fresh, code? } (code erst, wenn alle Teile da sind) oder null bei Unsinn. */
  var QR_PARTS_KEY = 'dt-qr-parts', qrPartNote = null;
  function qrPartAdd(sid, i, n, chunk) {
    if (!/^[a-z0-9]{1,12}$/.test(sid || '') || !(n >= 1 && n <= 500 && i >= 1 && i <= n) || !/^[A-Za-z0-9_.-]{1,4000}$/.test(chunk || '')) return null;
    var st = null; try { st = JSON.parse(rawGet(QR_PARTS_KEY) || 'null'); } catch (e) { st = null; }
    if (!st || st.sid !== sid || st.n !== n || !st.p) st = { sid: sid, n: n, p: {} };   // neue Sendung → von vorn
    var fresh = !(i in st.p); st.p[i] = chunk; st.at = Date.now();
    var have = Object.keys(st.p).length;
    if (have === n) {
      var code = ''; for (var k = 1; k <= n; k++) code += st.p[k];
      try { localStorage.removeItem(QR_PARTS_KEY); } catch (e) { /* egal */ }
      return { i: i, n: n, have: have, fresh: fresh, code: code };
    }
    rawSet(QR_PARTS_KEY, JSON.stringify(st));
    return { i: i, n: n, have: have, fresh: fresh };
  }
  function qrPartNoteHtml() {
    var q = qrPartNote; if (!q) return '';
    return '<div class="card section" id="qr-part-note" role="status"><h2>✔ ' + esc(t('qrPartSaved', { i: q.i, n: q.n })) + '</h2>' +
      '<p class="next-step">' + esc(t('qrPartNext', { h: q.have, n: q.n })) + '</p>' +
      '<div class="btn-row"><a class="btn big" href="#/scan">📷 ' + esc(t('qrScanBtn')) + '</a></div></div>';
  }
  function viewQrSend() {
    return '<h1>🔳 ' + esc(t('qrSendTitle')) + '</h1><div class="card section qr-card">' +
      '<ol class="guide-steps big-steps"><li>' + esc(t('qrSend1')) + '</li><li>' + esc(t('qrSend2')) + '</li></ol>' +
      '<div id="qr-info" class="next-step" role="status" hidden></div>' +
      '<div id="qr-box" class="qr-box" aria-live="off"><p class="muted">…</p></div>' +
      '<p id="qr-delta" class="muted small" hidden></p>' +
      '<div class="btn-row"><button class="btn big" id="qr-next" data-act="qr-next" hidden>' + esc(t('qrNext')) + '</button>' +
      '<button class="btn big" data-act="qr-done">' + esc(t('qrDone')) + '</button></div></div>';
  }
  var QR_SENT_KEY = 'dt-qr-sent';   // { profilId: Zeitpunkt } – bis wann das andere Gerät per QR schon alles bekommen hat
  function qrSentGet() { try { var m = JSON.parse(rawGet(QR_SENT_KEY) || '{}'); return (m && +m[db.active]) || 0; } catch (e) { return 0; } }
  function qrSentSet(ms) { var m = {}; try { m = JSON.parse(rawGet(QR_SENT_KEY) || '{}') || {}; } catch (e) { m = {}; } m[db.active] = ms; rawSet(QR_SENT_KEY, JSON.stringify(m)); }
  function qrSendShow() {
    var run = qrRun, box = document.getElementById('qr-box'), info = document.getElementById('qr-info');
    if (!run || !run.svgs || !box) return;
    box.innerHTML = run.svgs[run.k];
    if (info && run.svgs.length > 1) {
      info.hidden = false;
      info.innerHTML = '<div class="qr-count-row"><b class="qr-count">' + esc(t('qrPartCount', { i: run.k + 1, n: run.svgs.length })) + '</b>' +
        '<button class="btn primary" data-act="qr-next">' + esc(t('qrNext')) + '</button></div>' + esc(t('qrPart'));
    }
  }
  function qrSendStart() {
    var box = document.getElementById('qr-box'); if (!box) return;
    var run = qrRun = { k: 0, at: Date.now() }, all = parseHash().a === 'all', since = all ? 0 : qrSentGet();
    DT.storage.packTransfer(prof(), APP_VERSION).then(function (full) {
      // passt alles in einen Code → immer alles; sonst nur Änderungen seit der letzten QR-Übertragung (falls es eine gab)
      if (!since || (transferBase() + '#/transfer/' + full).length <= QR_SINGLE) { since = 0; return full; }
      return DT.storage.packTransfer(prof(), APP_VERSION, run.at, since);
    }).then(function (code) {
      if (qrRun !== run || !box.isConnected) return;
      var link = transferBase() + '#/transfer/' + code, frames = [], dl = document.getElementById('qr-delta');
      if (dl && since) {
        var ds = ''; try { ds = new Date(since).toLocaleDateString(uiLang() === 'de' ? 'de-DE' : 'tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch (e) { /* leer */ }
        dl.hidden = false; dl.innerHTML = esc(t('qrDeltaNote', { d: ds })) + ' <a href="#/qr/all">' + esc(t('qrSendAll')) + '</a>';
      }
      if (link.length <= QR_SINGLE) frames = [link];   // EIN fester Code – liest auch die normale Kamera-App des Handys
      else {
        var sid = Math.random().toString(36).slice(2, 6), n = Math.ceil(code.length / QR_CHUNK);
        for (var i = 0; i < n; i++) frames.push(transferBase() + '#/qrpart/' + sid + '/' + (i + 1) + '/' + n + '/' + code.slice(i * QR_CHUNK, (i + 1) * QR_CHUNK));   // jeder Teil ist ein Link → auch mit der Kamera-App
      }
      run.svgs = frames.map(function (f) { return DT.qr.svg(f, { label: t('qrSendTitle') }); });
      var nb = document.getElementById('qr-next'); if (nb) nb.hidden = run.svgs.length < 2;
      qrSendShow();
    }, function () { box.innerHTML = '<p>' + esc(t('importFail')) + '</p>'; });
  }
  function qrSendNext() { if (qrRun && qrRun.svgs) { qrRun.k = (qrRun.k + 1) % qrRun.svgs.length; qrSendShow(); } }

  function viewQrScan() {
    return '<h1>📷 ' + esc(t('qrScanTitle')) + '</h1><div class="card section qr-card">' +
      '<p class="big-steps">' + esc(t('qrScanHow')) + '</p>' +
      '<div class="qr-video"><video id="qr-video" playsinline muted autoplay></video></div>' +
      '<div class="bar" aria-hidden="true"><span class="fill" id="qr-bar" style="width:0%"></span></div>' +
      '<p id="qr-status" class="next-step" role="status">' + esc(t('qrScanWait')) + '</p>' +
      '<div class="btn-row"><a class="btn" href="#/settings">' + esc(t('transferCancel')) + '</a></div></div>';
  }
  function qrLoadJsQr() {
    if (window.jsQR) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'js/vendor/jsqr.js?v=' + APP_VERSION;
      s.onload = function () { res(); }; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function qrScanStart() {
    var video = document.getElementById('qr-video'), status = document.getElementById('qr-status'), bar = document.getElementById('qr-bar');
    if (!video) return;
    var run = qrRun = { parts: {}, sid: null, n: 0, loop: 0 };
    var say = function (key, vars) { if (status) status.textContent = t(key, vars); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say('qrNoCamera'); return; }
    var detector = null;
    var ready = (typeof window.BarcodeDetector === 'function' && BarcodeDetector.getSupportedFormats)
      ? BarcodeDetector.getSupportedFormats().then(function (f) { if (f.indexOf('qr_code') >= 0) detector = new BarcodeDetector({ formats: ['qr_code'] }); else return qrLoadJsQr(); }, qrLoadJsQr)
      : qrLoadJsQr();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function (stream) {
      if (qrRun !== run) { stream.getTracks().forEach(function (tr) { tr.stop(); }); return; }
      run.stream = stream; video.srcObject = stream;
      var p = video.play(); if (p && p.catch) p.catch(function () { /* autoplay */ });
      return ready.then(function () { tick(); });
    }).catch(function () { if (qrRun === run) say('qrNoCamera'); });
    var canvas = document.createElement('canvas'), ctx2 = canvas.getContext('2d', { willReadFrequently: true });
    function handle(text) {
      if (!text) return false;
      var m = /#\/qrpart\/([a-z0-9]+)\/(\d+)\/(\d+)\/([A-Za-z0-9_.-]+)/.exec(text) || /^DTQ1:([a-z0-9]+):(\d+):(\d+):(.+)$/.exec(text);
      if (!m) {
        if (/#\/transfer\/dt[01]\./.test(text) || /^dt[01]\./.test(text)) { finish(text); return true; }
        return false;
      }
      var res = qrPartAdd(m[1], +m[2], +m[3], m[4]);
      if (!res) return false;
      if (res.code) { finish(res.code); return true; }
      if (bar) bar.style.width = Math.round(res.have / res.n * 100) + '%';
      if (res.fresh) say('qrScanGot', { i: res.i, n: res.n, h: res.have });
      return false;
    }
    function finish(code) {
      if (qrRun !== run) return;
      say('qrScanDone'); if (bar) bar.style.width = '100%';
      qrStop();
      location.hash = '#/settings';
      receiveTransfer(code).then(function (found) {
        if (!found) return;
        if (Object.keys(db.profiles).length === 1) applyTransfer(); else render();
        window.scrollTo(0, 0);
      });
    }
    function tick() {
      if (qrRun !== run || !video.isConnected) return;
      var next = function () { if (qrRun === run) run.loop = setTimeout(tick, 80); };
      if (video.readyState < 2 || !video.videoWidth) { next(); return; }
      if (detector) {
        detector.detect(video).then(function (codes) {
          for (var c = 0; c < codes.length; c++) if (handle(codes[c].rawValue)) return;
          next();
        }, next);
        return;
      }
      var sc = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * sc); canvas.height = Math.round(video.videoHeight * sc);
      ctx2.drawImage(video, 0, 0, canvas.width, canvas.height);
      var img = ctx2.getImageData(0, 0, canvas.width, canvas.height), r = null;
      try { r = window.jsQR(img.data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' }); } catch (e) { r = null; }
      if (r && handle(r.data)) return;
      next();
    }
  }

  loadAudioManifest();
  if (db && db.active && db.profiles && db.profiles[db.active]) syncI18nPacks(courseId(), uiLang(), false);
  render();
})();
