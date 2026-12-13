/* ClearLang – English explanation pack for German A1 (de-a1.en).
 * Target-language German words, answers, sentences, and audio stay 100% untouched;
 * only explanations, prompts, and native-language translations are provided in English.
 */
(function (K) {
  if (!K || !K.addPack) return;
  K.addPack('de-a1', 'en', {
    topics: {
      'de-a1-01': {
        sub: 'Alphabet & Pronunciation',
        lesson: [
          { p: 'German uses the Latin alphabet: 26 letters plus **ä, ö, ü** and **ß**. Unlike English, German spelling is very regular once you know a few key letter combinations.' },
          { table: { head: ['Spelling', 'Pronunciation (EN guide)', 'Example'], rows: [
            [null, 'like “eye” (ai)', null],
            [null, 'long “ee” (as in see)', null],
            [null, 'like “oy” (as in boy)', null],
            [null, 'like “sh” (as in shoe)', null],
            [null, 'like “ch” (as in church)', null],
            ['ch (after e, i, ä, ö, ü, ei, eu, l, n, r)', 'soft “h” at the palate (like huge)', null],
            ['ch (after a, o, u, au)', 'throaty “kh” (like Scottish loch)', null],
            [null, 'like “ts” (as in cats)', null],
            [null, 'usually “f”', null],
            [null, 'like English “v”', null],
            [null, 'like English “y” (as in yes)', null],
            ['s + vowel', 'like English “z”', null],
            ['sp / st (at word start)', '“shp” / “sht”', null],
            [null, 'sharp “ss”', null],
            [null, 'open “e” (like bed)', null],
            [null, 'rounded lips: “ö” / “ü”', null]
          ] } },
          { tip: '**Important:** In German, ALL nouns (Nomen) are capitalized: *der Tisch, die Stadt, das Haus*.' },
          { warn: 'An “h” after a vowel is silent and simply lengthens the vowel: *Uhr* (oor), *gehen* (gay-en). Watch the order: **ei = “eye”**, **ie = “ee”**!' },
          { ex: ['My name is Mehmet.', 'I speak a little German.', 'The street is beautiful.'] }
        ],
        ex: {
          'de-a1-01.1': {
            q: 'How is “Wein” (wine) pronounced?',
            why: { 0: '“ei” is pronounced like “eye”, not “ey”.', 2: 'Long “ee” is written “ie” (Wien). Here it is “ei”.', 3: 'German “W” sounds like “v”, never “f”.' },
            e: '**ei = “eye”**, **w = “v”** → “vine”.'
          },
          'de-a1-01.2': {
            q: 'What sound does “sch” make in “Schule” (school)?',
            why: { 0: 'All three letters “sch” combine into one sound: “sh”.', 2: 'The “ch” sound (as in church) is spelled “tsch” (Deutsch).', 3: 'It is not read letter by letter; “sch” is one “sh” sound.' },
            e: '**sch = “sh”** → “shoo-le”.'
          },
          'de-a1-01.3': {
            q: 'How is “z” pronounced in “Zeit” (time)?',
            why: { 0: 'The soft “z” sound in German is usually spelled “s” before a vowel (Sonne).', 1: 'Sharp “s” is spelled “ß”, “ss”, or final “s”. German “z” is always “ts”.', 3: 'The “ch” sound is spelled “tsch”.' },
            e: 'German **z = “ts”** → “tsite”.'
          },
          'de-a1-01.4': {
            q: 'How is “V” pronounced in “Vater” (father)?',
            why: { 0: 'In native German words, “v” is usually pronounced **f**. The “v” sound is spelled “w”.', 2: '“w” is a letter that sounds like English “v”.', 3: 'Not related to “b”.' },
            e: 'In German words **v = “f”**: Vater, viel, vier. (Loanwords are exceptions: Vase, Klavier → “v”.)'
          },
          'de-a1-01.5': {
            q: 'How is “ie” pronounced in “Liebe” (love)?',
            why: { 0: '“ie” is not two separate vowels, it is one long “ee”.', 2: 'The “eye” sound is spelled “ei” – watch the order!', 3: 'There is no “y” sound in between.' },
            e: '**ie = long “ee”** → “lee-be”.'
          },
          'de-a1-01.6': {
            q: 'How is “heute” (today) pronounced?',
            why: { 0: '“eu” is not read letter by letter.', 2: 'The “ö” sound is written “ö”; “eu” sounds like “oy”.', 3: 'The “eye” sound is written “ei”.' },
            e: '**eu = “oy”** → “hoy-te”. Same sound for **äu**: Häuser (hoy-zer).'
          },
          'de-a1-01.7': {
            q: 'Which words are ALWAYS capitalized in German?',
            why: { 0: 'That is the rule in English/Turkish, but in German **every** noun is capitalized: der Tisch, die Liebe.', 2: 'Verbs are lowercase: gehen, lernen (except at the start of a sentence).', 3: 'Sentence starts are capitalized in most languages, but German also capitalizes **all nouns**.' },
            e: 'In German, **every noun** starts with a capital letter: *der Hund, die Zeit, das Wasser*.'
          },
          'de-a1-01.8': {
            q: 'How is “sp” pronounced at the start of “Sport”?',
            why: { 0: 'At the beginning of a word, “sp” and “st” sound like “shp” and “sht”.', 2: '“s” only sounds like “z” directly before a vowel (Sonne).', 3: 'It is not pronounced separately.' },
            e: 'At the start of a word or stem, **sp = “shp”**, **st = “sht”**: Sport, Straße, ver**st**ehen.'
          },
          'de-a1-01.9': {
            q: 'Which two letters replace “ß” (e.g. in Switzerland)? Stra___e',
            wrong: { s: 'A single “s” is not enough – “ß” is replaced by **ss**.', sz: 'Even though it is called “Eszett”, it is replaced by **ss**.' },
            e: '**ß = ss** → Strasse. In Germany, “ß” is used after long vowels and diphthongs (Straße, heißen), while “ss” follows short vowels (Wasser).'
          },
          'de-a1-01.10': {
            e: 'German **z** is always **ts**: “tsvie, tsi-TRO-nen, tsuk-ker”. **viel** = “feel” (v = f, ie = long ee).'
          },
          'de-a1-01.11': {
            e: 'Two different **ch** sounds: soft palate “ch” in **ich**, throaty “ch” in **mache** and **noch** (after a/o). **heute** = “hoy-te”.'
          },
          'de-a1-01.15': {
            q: 'Build the sentence: “I speak a little German.”',
            e: 'Subject + verb (**spreche**) + ein bisschen + noun (*Deutsch* is capitalized).'
          },
          'de-a1-01.16': {
            q: 'Build the sentence: “The school is new.”',
            e: 'Article + noun (*Schule* capitalized) + **ist** + adjective (*neu* = “noy”).'
          }
        }
      },
      'de-a1-02': {
        sub: 'Greetings & Introductions',
        lesson: [
          { p: 'German greetings depend on the time of day. Also very important: **du** (informal “you”) vs. **Sie** (formal “you”). Use **Sie** with strangers, at work, and in official offices.' },
          { table: { head: ['German', 'English', 'When?'], rows: [
            [null, 'Hello! / Hi!', 'anytime, informal'],
            [null, 'Good morning!', 'morning (until ~11 am)'],
            [null, 'Good day! / Hello', 'daytime, formal'],
            [null, 'Good evening!', 'evening greeting'],
            [null, 'Good night!', 'only when saying goodbye before bed'],
            [null, 'Bye! / See you!', 'informal goodbye'],
            [null, 'Goodbye!', 'formal goodbye']
          ] } },
          { h: 'Introducing yourself' },
          { table: { head: ['Question (du)', 'Question (Sie)', 'Answer'] } },
          { warn: 'Some country names in German take an article, like *die Türkei* (or *die USA*): *Ich komme aus **der** Türkei.* Most countries do not: *Ich komme aus Deutschland.*' },
          { ex: ['Good day! My name is Ayşe Yılmaz.', 'I come from Turkey and live in Bonn.', 'Nice to meet you!'] },
          { vocab: ['thank you', 'please / you’re welcome', 'yes', 'no', 'excuse me / sorry', 'nice to meet you!'] }
        ],
        ex: {
          'de-a1-02.1': {
            q: 'You walk into the office at 8 am. What do you say?',
            why: { 0: '“Gute Nacht” is only used when saying goodbye before sleep.', 1: '“Guten Abend” is an evening greeting.', 3: '“Tschüss” means goodbye, not hello.' },
            e: 'Morning greeting: **Guten Morgen!** (Good morning!).'
          },
          'de-a1-02.2': {
            q: 'You ask your doctor for their name politely (formal):',
            why: { 0: 'That is the informal “du” form. Use **Sie** with a doctor.', 2: 'With “Sie”, the verb ends in -en: **heißen**, not “heiße”.', 3: 'That is both informal and can sound rude (“Who are you?”).' },
            e: 'Formal: **Wie heißen Sie?** (What is your name?).'
          }
        }
      },
      'de-a1-03': { sub: 'Personal Pronouns & “sein” (to be)' },
      'de-a1-04': { sub: 'Articles: der, die, das' },
      'de-a1-13': { sub: 'Noun Plurals' },
      'de-a1-05': { sub: 'Verbs in Present Tense (Präsens)' },
      'de-a1-06': { sub: 'Word Order & Questions' },
      'de-a1-07': { sub: 'Accusative Case (Akkusativ)' },
      'de-a1-14': { sub: 'Where from, where, where to' },
      'de-a1-08': { sub: 'Negation: nicht & kein' },
      'de-a1-09': { sub: 'Numbers & Telling Time' },
      'de-a1-10': { sub: 'Possessive Articles (mein, dein …)' },
      'de-a1-16': { sub: 'Adjectives, Colors, sehr & zu' },
      'de-a1-11': { sub: 'Modal Verbs' },
      'de-a1-12': { sub: 'Separable Verbs' },
      'de-a1-15': { sub: 'Likes & Preferences: gern, mögen, möchten' }
    },
    vocab: {
      'de-a1.w001': { n: 'hello, hi', exn: 'Hi, I am Deniz.' },
      'de-a1.w002': { n: 'good morning', exn: 'Good morning, Ms. Weber!', note: 'Usually used until around 10–11 am.' },
      'de-a1.w003': { n: 'good day; hello (formal)', exn: 'Good day, my name is Kaya.', note: 'Polite daytime greeting, especially with people you do not know well.' },
      'de-a1.w004': { n: 'good evening', exn: 'Good evening, Mr. Schulz!' },
      'de-a1.w005': { n: 'good night', exn: 'Good night, sleep well!', note: 'Used only when going to bed or parting late at night.' },
      'de-a1.w006': { n: 'bye, see you (informal)', exn: 'Bye, see you tomorrow!', note: 'Friendly goodbye. In formal settings, use “Auf Wiedersehen”.' },
      'de-a1.w007': { n: 'goodbye (formal)', exn: 'Goodbye and thank you very much!', note: 'On the phone, Germans say “Auf Wiederhören!”' },
      'de-a1.w008': { n: 'please; here you go; you’re welcome', exn: 'A tea, please.', note: 'Three uses: asking (please), handing something over (here you go), and replying to thanks (you’re welcome).' },
      'de-a1.w009': { n: 'thanks, thank you', exn: 'Thanks for the help!', note: 'More polite: “Vielen Dank!” or “Danke schön!”' },
      'de-a1.w010': { n: 'excuse me, sorry', exn: 'Excuse me, where is the restroom?', note: 'Used both to get someone’s attention and to apologize.' },
      'de-a1.w011': { n: 'how are you?', exn: 'Hi Lea, how are you?', note: 'Formal version: “Wie geht es Ihnen?” – Reply: “Gut, danke. Und Ihnen?”' },
      'de-a1.w012': { n: 'I’m sorry', exn: 'I’m sorry, I am late.' },
      'de-a1.w013': { n: 'pardon? sorry, I didn’t catch that', exn: 'Pardon? I didn’t understand you.', note: 'Polite way to ask someone to repeat. Saying just “Was?” can sound rude.' },
      'de-a1.w014': { n: 'nice to meet you', exn: 'I am Murat. – Nice to meet you!' },
      'de-a1.w015': { n: 'yes', exn: 'Yes, that’s right.', note: '“j” sounds like English “y”: ja = ya.' },
      'de-a1.w016': { n: 'no', exn: 'No, thanks. I’m not hungry.', note: '“ei” sounds like “eye”: nein = nine.' },
      'de-a1.w017': { n: 'name', exn: 'What is your name?', note: 'der Vorname = first name, der Nachname = last name.' },
      'de-a1.w018': { n: 'to be called', exn: 'My name is Elif. And you?', note: 'Always use “wie”: Wie heißt du? (Not “Was heißt du?”)' },
      'de-a1.w019': { n: 'Mr., gentleman', exn: 'Mr. Becker is my neighbor.', note: 'Used with last names: Herr Becker (never with a first name alone).' },
      'de-a1.w020': { n: 'see you tomorrow!', exn: 'Have a nice evening! See you tomorrow!', note: 'Same pattern: Bis später! (See you later), Bis bald! (See you soon).' },
      'de-a1.w021': { n: 'man; husband', exn: 'This is my husband, Emre.', note: '“mein Mann” means “my husband”.' },
      'de-a1.w022': { n: 'woman; wife; Ms./Mrs.', exn: 'Ms. Arslan lives on the second floor.', note: 'Three meanings: woman, wife (“meine Frau”), and Ms./Mrs. with a surname.' },
      'de-a1.w023': { n: 'child', exn: 'We have two children.' },
      'de-a1.w024': { n: 'mother', exn: 'My mother cooks very well.', note: 'In everyday speech, “Mama” is also common.' }
    }
  });
})(window.KOPRU);
