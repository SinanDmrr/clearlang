/* ClearLang – Universelle Ausgangssprachen-Übersetzungs-Engine (DT.translator).
 * Ermöglicht JEDE Ausgangssprache (Arabisch, Französisch, Spanisch, Englisch, Russisch, …)
 * für beliebige Zielsprachen (Deutsch, Türkisch, künftig Englisch, …).
 *
 * 3-Stufen-Pipeline (schnell, kostenlos, lokal gecacht):
 *   1. Lokaler Browser-Cache (localStorage, Präfix dt-tr-) → 0 ms & offline-fähig
 *   2. On-Device Browser Translator API (Chrome/Edge self.Translator) → 100 % lokal & privat
 *   3. Freie Neural-MT-API (MyMemory, bevorzugt MT!-Neural-Ergebnis) → funktioniert in JEDEM Browser (iOS/Safari/Firefox)
 *
 * Schutz der Zielsprache:
 *   - Platzhalter ({n}, {lv}) sowie markierte Zielwörter in Anführungszeichen/Markdown
 *     („…“, “…”, **…**, *…*) werden vor der Übersetzung maskiert und exakt wiederhergestellt.
 */
(function (DT) {
  'use strict';

  var LANGS = [
    { code: 'de', name: 'Deutsch', rtl: false },
    { code: 'tr', name: 'Türkçe', rtl: false },
    { code: 'en', name: 'English', rtl: false },
    { code: 'ar', name: 'العربية (Arabisch)', rtl: true },
    { code: 'fr', name: 'Français', rtl: false },
    { code: 'es', name: 'Español', rtl: false },
    { code: 'it', name: 'Italiano', rtl: false },
    { code: 'pt', name: 'Português', rtl: false },
    { code: 'ru', name: 'Русский', rtl: false },
    { code: 'uk', name: 'Українська', rtl: false },
    { code: 'pl', name: 'Polski', rtl: false },
    { code: 'nl', name: 'Nederlands', rtl: false },
    { code: 'ro', name: 'Română', rtl: false },
    { code: 'bg', name: 'Български', rtl: false },
    { code: 'el', name: 'Ελληνικά', rtl: false },
    { code: 'fa', name: 'فارسی (Persisch)', rtl: true },
    { code: 'ku', name: 'Kurdî', rtl: false },
    { code: 'ur', name: 'اردو (Urdu)', rtl: true },
    { code: 'hi', name: 'हिन्दी', rtl: false },
    { code: 'zh', name: '中文', rtl: false },
    { code: 'ja', name: '日本語', rtl: false },
    { code: 'ko', name: '한국어', rtl: false },
    { code: 'vi', name: 'Tiếng Việt', rtl: false },
    { code: 'id', name: 'Bahasa Indonesia', rtl: false },
    { code: 'sq', name: 'Shqip', rtl: false },
    { code: 'bs', name: 'Bosanski', rtl: false },
    { code: 'hr', name: 'Hrvatski', rtl: false },
    { code: 'sr', name: 'Српски', rtl: false }
  ];

  var BY_CODE = {};
  LANGS.forEach(function (l) { BY_CODE[l.code] = l; });

  function isSupported(code) { return !!BY_CODE[code]; }
  function isRtl(code) { return !!(BY_CODE[code] && BY_CODE[code].rtl); }
  function langName(code) { return (BY_CODE[code] && BY_CODE[code].name) || code; }
  function detectBrowserLang() {
    try {
      var raw = String((typeof navigator !== 'undefined' && navigator.language) || 'de').toLowerCase();
      var base = raw.split('-')[0];
      return BY_CODE[base] ? base : 'en';
    } catch (e) { return 'de'; }
  }

  /* ---------- Schutz von Platzhaltern & Zielwörtern ---------- */
  function mask(text, protectQuoted) {
    var tokens = [];
    var s = String(text == null ? '' : text);
    // Immer {vars} schützen
    s = s.replace(/\{[a-zA-Z0-9_]+\}/g, function (m) {
      var id = tokens.length; tokens.push(m); return '[[V' + id + ']]';
    });
    // Bei Erklärtexten: Wörter in „…“, “…”, *…* schützen, damit deutsche/türkische Beispiele unangetastet bleiben
    if (protectQuoted) {
      s = s.replace(/(„[^„“]{1,48}“|“[^“”]{1,48}”|\*[^*\n]{1,40}\*)/g, function (m) {
        var id = tokens.length; tokens.push(m); return '[[Q' + id + ']]';
      });
    }
    return { text: s, tokens: tokens };
  }

  function unmask(text, tokens) {
    if (!tokens || !tokens.length) return text;
    return String(text).replace(/\[\[\s*[VQ]\s*(\d+)\s*\]\]/gi, function (m, idx) {
      var i = +idx;
      return i >= 0 && i < tokens.length ? tokens[i] : m;
    });
  }

  /* ---------- Lokaler Cache (Speicher + localStorage) ---------- */
  var memCache = {};      // key = from + '>' + to + '|' + text → translated
  var lsLoaded = {};      // pairKey → true
  var lsTimers = {};
  var MAX_PAIR_ENTRIES = 600;

  function pairKey(from, to) { return from + '>' + to; }
  function lsKey(from, to) { return 'dt-tr-' + from + '-' + to; }

  function loadPairCache(from, to) {
    var pk = pairKey(from, to);
    if (lsLoaded[pk]) return;
    lsLoaded[pk] = true;
    try {
      if (typeof localStorage === 'undefined') return;
      var raw = localStorage.getItem(lsKey(from, to));
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') {
        Object.keys(obj).forEach(function (k) { memCache[pk + '|' + k] = obj[k]; });
      }
    } catch (e) { /* ignore storage errors */ }
  }

  function savePairCacheSoon(from, to) {
    var pk = pairKey(from, to);
    if (lsTimers[pk] || typeof setTimeout !== 'function') return;
    lsTimers[pk] = setTimeout(function () {
      delete lsTimers[pk];
      try {
        if (typeof localStorage === 'undefined') return;
        var prefix = pk + '|', obj = {}, keys = [];
        Object.keys(memCache).forEach(function (k) {
          if (k.indexOf(prefix) === 0) keys.push(k.slice(prefix.length));
        });
        if (keys.length > MAX_PAIR_ENTRIES) keys = keys.slice(keys.length - MAX_PAIR_ENTRIES);
        keys.forEach(function (k) { obj[k] = memCache[prefix + k]; });
        localStorage.setItem(lsKey(from, to), JSON.stringify(obj));
      } catch (e) { /* quota full → nur RAM-Cache */ }
    }, 600);
  }

  function getCached(text, from, to) {
    if (!text || from === to) return text;
    loadPairCache(from, to);
    var v = memCache[pairKey(from, to) + '|' + text];
    return v != null ? v : null;
  }

  function setCached(text, from, to, translated) {
    if (!text || !translated) return;
    loadPairCache(from, to);
    memCache[pairKey(from, to) + '|' + text] = translated;
    savePairCacheSoon(from, to);
  }

  /* ---------- Backend 1: Chrome/Edge On-Device Translator API ---------- */
  var nativeTranslators = {};
  function tryNative(text, from, to) {
    if (typeof self === 'undefined' || !self.Translator || typeof self.Translator.create !== 'function') {
      return Promise.resolve(null);
    }
    var pk = pairKey(from, to);
    if (nativeTranslators[pk] === false) return Promise.resolve(null);
    var p = nativeTranslators[pk] || (nativeTranslators[pk] = Promise.resolve().then(function () {
      if (typeof self.Translator.availability === 'function') {
        return self.Translator.availability({ sourceLanguage: from, targetLanguage: to }).then(function (av) {
          if (av === 'unavailable') { nativeTranslators[pk] = false; return null; }
          return self.Translator.create({ sourceLanguage: from, targetLanguage: to });
        });
      }
      return self.Translator.create({ sourceLanguage: from, targetLanguage: to });
    }).catch(function () { nativeTranslators[pk] = false; return null; }));
    return p.then(function (tr) {
      if (!tr || typeof tr.translate !== 'function') return null;
      return tr.translate(text).catch(function () { return null; });
    });
  }

  /* ---------- Backend 2: MyMemory Neural MT Fallback ---------- */
  function pickBestMyMemory(data) {
    if (!data) return null;
    if (Array.isArray(data.matches)) {
      for (var i = 0; i < data.matches.length; i++) {
        var m = data.matches[i];
        if (m && m['created-by'] === 'MT!' && m.translation) return m.translation;
      }
    }
    return data.responseData && data.responseData.translatedText ? data.responseData.translatedText : null;
  }

  function tryMyMemory(text, from, to) {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    // MyMemory hat ein 500-Zeichen-Limit pro Anfrage → lange Texte an Satzgrenzen teilen
    if (text.length > 440) {
      var parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
      var chunks = [], cur = '';
      parts.forEach(function (pt) {
        if ((cur + pt).length > 420 && cur) { chunks.push(cur.trim()); cur = pt; }
        else cur += pt;
      });
      if (cur.trim()) chunks.push(cur.trim());
      return Promise.all(chunks.map(function (ch) { return tryMyMemory(ch, from, to); }))
        .then(function (arr) { return arr.every(Boolean) ? arr.join(' ') : null; });
    }
    var url = 'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent(from + '|' + to);
    return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var out = pickBestMyMemory(j);
      if (!out || /MYMEMORY WARNING/i.test(out)) return null;
      return out;
    }).catch(function () { return null; });
  }

  /* ---------- Hauptfunktion: Einzeltext übersetzen ---------- */
  var inflight = {};
  function translateText(text, from, to, protectQuoted) {
    if (!text || !from || !to || from === to) return Promise.resolve(text);
    var cached = getCached(text, from, to);
    if (cached != null) return Promise.resolve(cached);

    var ik = pairKey(from, to) + '|' + text;
    if (inflight[ik]) return inflight[ik];

    var masked = mask(text, !!protectQuoted);
    var p = tryNative(masked.text, from, to).then(function (res) {
      return res || tryMyMemory(masked.text, from, to);
    }).then(function (res) {
      delete inflight[ik];
      if (!res) return text;
      var clean = unmask(res, masked.tokens);
      setCached(text, from, to, clean);
      return clean;
    }, function () {
      delete inflight[ik];
      return text;
    });
    inflight[ik] = p;
    return p;
  }

  /* ---------- Batch-Übersetzung mit sanfter Parallelität ---------- */
  function translateBatch(list, from, to, protectQuoted, concurrency) {
    var uniq = [], seen = {};
    (list || []).forEach(function (s) {
      if (typeof s === 'string' && s.trim() && !seen[s] && getCached(s, from, to) == null) {
        seen[s] = 1; uniq.push(s);
      }
    });
    if (!uniq.length) return Promise.resolve(false);
    var max = concurrency || 4, idx = 0, changed = false;
    function worker() {
      if (idx >= uniq.length) return Promise.resolve();
      var s = uniq[idx++];
      return translateText(s, from, to, protectQuoted).then(function (out) {
        if (out && out !== s) changed = true;
        return worker();
      });
    }
    var workers = [];
    for (var i = 0; i < Math.min(max, uniq.length); i++) workers.push(worker());
    return Promise.all(workers).then(function () { return changed; });
  }

  DT.translator = {
    LANGS: LANGS,
    isSupported: isSupported,
    isRtl: isRtl,
    langName: langName,
    detectBrowserLang: detectBrowserLang,
    mask: mask,
    unmask: unmask,
    getCached: getCached,
    setCached: setCached,
    translateText: translateText,
    translateBatch: translateBatch
  };
})(window.DT = window.DT || {});
