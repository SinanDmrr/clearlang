/* ClearLang – Sprachpaket-Overlay (Ausgangssprache unabhängig von der Zielsprache).
 * Rein, ohne DOM beim Laden, in Node testbar.
 *
 * Grundsatz (Sprachlogik bleibt 100 % intakt):
 *  - Zielsprachen-Felder (t, pl, ex, say, alt, a, w, text, items) werden NIEMALS überschrieben.
 *  - Nur Erklär- und Übersetzungsfelder in der Ausgangssprache werden überlagert:
 *      • Lehrplan-Untertitel (sub)
 *      • Lektions-Erklärungen (lesson: p, tip, warn, table.head, ex[i][1])
 *      • Aufgaben-Prompts & Feedback (q, e, why, wrong)
 *      • Wortschatz-Bedeutungen (n, exn, note)
 *      • Dialog-Übersetzungen (sub, lines[i].n)
 *  - Nicht-destruktiv: Vor der ersten Überlagerung wird das Original gesichert;
 *    restore(K) stellt jederzeit den exakten Originalzustand wieder her.
 */
(function (DT) {
  'use strict';

  var orig = { subs: {}, lessons: {}, ex: {}, vocab: {}, dialogs: {} };

  function clone(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }

  function snapSub(cid, lv, idx, row) {
    var k = cid + ':' + lv + ':' + idx;
    if (!(k in orig.subs)) orig.subs[k] = row[2];
  }
  function snapLesson(tid, data) {
    if (!(tid in orig.lessons)) orig.lessons[tid] = clone(data.lesson);
  }
  function snapEx(id, ex) {
    if (!(id in orig.ex)) {
      orig.ex[id] = { q: ex.q, e: ex.e, why: clone(ex.why), wrong: clone(ex.wrong) };
    }
  }
  function snapVocab(id, w) {
    if (!(id in orig.vocab)) {
      orig.vocab[id] = { n: w.n, exn: w.exn, note: w.note };
    }
  }
  function snapDialog(id, d) {
    if (!(id in orig.dialogs)) {
      orig.dialogs[id] = {
        sub: d.sub,
        linesN: (d.lines || []).map(function (ln) { return ln.n; })
      };
    }
  }

  /** Stellt alle Originaltexte in K wieder her (z. B. beim Zurückwechseln auf die Kurs-Standardsprache). */
  function restore(K) {
    if (!K) return;
    Object.keys(orig.subs).forEach(function (k) {
      var p = k.split(':'), c = K.courses && K.courses[p[0]];
      if (c && c.levels && c.levels[p[1]] && c.levels[p[1]][+p[2]]) c.levels[p[1]][+p[2]][2] = orig.subs[k];
    });
    Object.keys(orig.lessons).forEach(function (tid) {
      if (K.content && K.content[tid]) K.content[tid].lesson = clone(orig.lessons[tid]);
    });
    Object.keys(orig.ex).forEach(function (id) {
      var o = orig.ex[id];
      // In content-Themen suchen
      Object.keys(K.content || {}).forEach(function (tid) {
        var list = (K.content[tid] && K.content[tid].exercises) || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) {
            list[i].q = o.q; list[i].e = o.e;
            if (o.why !== undefined) list[i].why = clone(o.why); else delete list[i].why;
            if (o.wrong !== undefined) list[i].wrong = clone(o.wrong); else delete list[i].wrong;
          }
        }
      });
      // In Dialog-Fragen suchen
      Object.keys(K.dialogs || {}).forEach(function (did) {
        var qs = (K.dialogs[did] && K.dialogs[did].questions) || [];
        for (var j = 0; j < qs.length; j++) {
          if (qs[j].id === id) {
            qs[j].q = o.q; qs[j].e = o.e;
            if (o.why !== undefined) qs[j].why = clone(o.why); else delete qs[j].why;
            if (o.wrong !== undefined) qs[j].wrong = clone(o.wrong); else delete qs[j].wrong;
          }
        }
      });
    });
    Object.keys(orig.vocab).forEach(function (id) {
      var o = orig.vocab[id];
      Object.keys(K.vocab || {}).forEach(function (vk) {
        var list = K.vocab[vk] || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) {
            list[i].n = o.n; list[i].exn = o.exn;
            if (o.note !== undefined) list[i].note = o.note; else delete list[i].note;
          }
        }
      });
    });
    Object.keys(orig.dialogs).forEach(function (did) {
      var d = K.dialogs && K.dialogs[did], o = orig.dialogs[did];
      if (!d || !o) return;
      d.sub = o.sub;
      (d.lines || []).forEach(function (ln, idx) { if (idx < o.linesN.length) ln.n = o.linesN[idx]; });
    });
  }

  /** Wendet ein einzelnes Sprachpaket (levelKey, z. B. 'de-a1', lang 'en') auf K an. */
  function applyPack(K, levelKey, lang) {
    if (!K || !K.packs || !K.packs[levelKey] || !K.packs[levelKey][lang]) return false;
    var pack = K.packs[levelKey][lang];
    var parts = String(levelKey).split('-'), cid = parts[0], lv = (parts[1] || '').toUpperCase();

    // 1. Lehrplan-Untertitel (sub) – Zielsprache (row[1]) bleibt unangetastet!
    if (pack.topics && K.courses && K.courses[cid] && K.courses[cid].levels && K.courses[cid].levels[lv]) {
      var rows = K.courses[cid].levels[lv];
      rows.forEach(function (row, idx) {
        var tp = pack.topics[row[0]];
        if (tp && tp.sub) {
          snapSub(cid, lv, idx, row);
          row[2] = tp.sub;
        }
      });
    }

    // 2. Themen-Lektionen & Übungen
    if (pack.topics && K.content) {
      Object.keys(pack.topics).forEach(function (tid) {
        var tp = pack.topics[tid], data = K.content[tid];
        if (!data) return;
        if (tp.lesson && Array.isArray(data.lesson)) {
          snapLesson(tid, data);
          // Nur Erklärtexte überlagern; bei Beispielen (ex) bleibt Satz [0] in der Zielsprache!
          tp.lesson.forEach(function (ov, idx) {
            var blk = data.lesson[idx];
            if (!blk || !ov) return;
            if (ov.h != null && blk.h != null) blk.h = ov.h;
            if (ov.p != null && blk.p != null) blk.p = ov.p;
            if (ov.tip != null && blk.tip != null) blk.tip = ov.tip;
            if (ov.warn != null && blk.warn != null) blk.warn = ov.warn;
            if (Array.isArray(ov.vocab) && Array.isArray(blk.vocab)) {
              ov.vocab.forEach(function (nativeTr, vi) {
                if (blk.vocab[vi] && nativeTr != null) blk.vocab[vi][1] = nativeTr;
              });
            }
            if (ov.table && blk.table) {
              if (Array.isArray(ov.table.head)) blk.table.head = ov.table.head.slice();
              if (Array.isArray(ov.table.rows)) {
                ov.table.rows.forEach(function (rOv, ri) {
                  if (!blk.table.rows[ri] || !Array.isArray(rOv)) return;
                  rOv.forEach(function (cell, ci) { if (cell != null) blk.table.rows[ri][ci] = cell; });
                });
              }
            }
            if (Array.isArray(ov.ex) && Array.isArray(blk.ex)) {
              ov.ex.forEach(function (nativeTr, ei) {
                if (blk.ex[ei] && nativeTr != null) blk.ex[ei][1] = nativeTr;
              });
            }
          });
        }
        if (tp.ex && Array.isArray(data.exercises)) {
          data.exercises.forEach(function (ex) {
            var ov = tp.ex[ex.id];
            if (!ov) return;
            snapEx(ex.id, ex);
            if (ov.q != null) ex.q = ov.q;
            if (ov.e != null) ex.e = ov.e;
            if (ov.why && typeof ov.why === 'object') ex.why = clone(ov.why);
            if (ov.wrong && typeof ov.wrong === 'object') ex.wrong = clone(ov.wrong);
          });
        }
      });
    }

    // 3. Wortschatz – t, pl, ex (Zielsprache!) bleiben 100 % unverändert!
    if (pack.vocab && K.vocab && Array.isArray(K.vocab[levelKey])) {
      K.vocab[levelKey].forEach(function (w) {
        var ov = pack.vocab[w.id];
        if (!ov) return;
        snapVocab(w.id, w);
        if (ov.n != null) w.n = ov.n;
        if (ov.exn != null) w.exn = ov.exn;
        if (ov.note != null) w.note = ov.note;
      });
    }

    // 4. Dialoge – lines[i].t (Zielsprache!) bleibt 100 % unverändert!
    if (pack.dialogs && K.dialogs) {
      Object.keys(pack.dialogs).forEach(function (did) {
        var ov = pack.dialogs[did], d = K.dialogs[did];
        if (!d) return;
        snapDialog(did, d);
        if (ov.sub != null) d.sub = ov.sub;
        if (Array.isArray(ov.linesN) && Array.isArray(d.lines)) {
          ov.linesN.forEach(function (tr, i) { if (d.lines[i] && tr != null) d.lines[i].n = tr; });
        }
        if (ov.ex && Array.isArray(d.questions)) {
          d.questions.forEach(function (ex) {
            var qov = ov.ex[ex.id];
            if (!qov) return;
            snapEx(ex.id, ex);
            if (qov.q != null) ex.q = qov.q;
            if (qov.e != null) ex.e = qov.e;
            if (qov.why && typeof qov.why === 'object') ex.why = clone(qov.why);
            if (qov.wrong && typeof qov.wrong === 'object') ex.wrong = clone(qov.wrong);
          });
        }
      });
    }
    return true;
  }

  /** Synchronisiert K auf die gewünschte Ausgangssprache (lang) für Kurs cid. */
  function sync(K, cid, lang) {
    restore(K);
    if (!K || !K.courses || !K.courses[cid]) return [];
    if (lang === K.courses[cid].ui) return [];
    var applied = [];
    Object.keys(K.packs || {}).forEach(function (lk) {
      if (lk.indexOf(cid + '-') === 0 && K.packs[lk][lang]) {
        if (applyPack(K, lk, lang)) applied.push(lk);
      }
    });
    return applied;
  }

  function hasPack(K, levelKey, lang) {
    var list = (K && K.i18nPacks) || [];
    return list.indexOf(levelKey + '.' + lang) >= 0;
  }

  function availableFor(K, cid, lang) {
    var list = (K && K.i18nPacks) || [], pre = cid + '-', suf = '.' + lang;
    return list.filter(function (x) { return x.indexOf(pre) === 0 && x.slice(-suf.length) === suf; })
      .map(function (x) { return x.slice(0, -suf.length); });
  }

  /** Sammelt übersetzbare Erklär-/Native-Strings eines Themas (ohne Zielsprachen-Wörter!). */
  function collectTopicStrings(K, cid, tid) {
    var out = [], data = K && K.content && K.content[tid];
    // Lehrplan-Untertitel
    var c = K && K.courses && K.courses[cid];
    if (c && c.levels) {
      Object.keys(c.levels).forEach(function (lv) {
        (c.levels[lv] || []).forEach(function (row) { if (row[0] === tid && row[2]) out.push(row[2]); });
      });
    }
    if (!data) return out;
    (data.lesson || []).forEach(function (b) {
      if (b.h) out.push(b.h);
      if (b.p) out.push(b.p);
      if (b.tip) out.push(b.tip);
      if (b.warn) out.push(b.warn);
      if (b.ex) b.ex.forEach(function (pair) { if (pair[1]) out.push(pair[1]); });
      if (b.vocab) b.vocab.forEach(function (pair) { if (pair[1]) out.push(pair[1]); });
      if (b.table && Array.isArray(b.table.head)) b.table.head.forEach(function (h) { if (h) out.push(h); });
    });
    (data.exercises || []).forEach(function (ex) {
      if (ex.q) out.push(ex.q);
      if (ex.e) out.push(ex.e);
      if (ex.why) Object.keys(ex.why).forEach(function (k) { if (ex.why[k]) out.push(ex.why[k]); });
      if (ex.wrong) Object.keys(ex.wrong).forEach(function (k) { if (ex.wrong[k]) out.push(ex.wrong[k]); });
    });
    return out;
  }

  /** Wendet gecachte Live-Übersetzungen nicht-destruktiv auf ein Thema an (schützt Zielsprache!). */
  function applyLiveTopic(K, cid, tid, fromLang, toLang, getTr) {
    var c = K && K.courses && K.courses[cid];
    if (c && c.levels) {
      Object.keys(c.levels).forEach(function (lv) {
        (c.levels[lv] || []).forEach(function (row, idx) {
          if (row[0] === tid && row[2]) {
            var tr = getTr(row[2], fromLang, toLang);
            if (tr && tr !== row[2]) { snapSub(cid, lv, idx, row); row[2] = tr; }
          }
        });
      });
    }
    var data = K && K.content && K.content[tid];
    if (!data) return;
    if (Array.isArray(data.lesson)) {
      var touchedL = false;
      data.lesson.forEach(function (b) {
        var check = function (s) { var tr = s && getTr(s, fromLang, toLang); return tr && tr !== s ? tr : null; };
        if (check(b.h) || check(b.p) || check(b.tip) || check(b.warn)) touchedL = true;
      });
      if (touchedL || data.lesson.some(function (b) { return (b.ex && b.ex.some(function (x) { return getTr(x[1], fromLang, toLang); })) || (b.vocab && b.vocab.some(function (x) { return getTr(x[1], fromLang, toLang); })); })) {
        snapLesson(tid, data);
        data.lesson.forEach(function (b) {
          var tr;
          if (b.h && (tr = getTr(b.h, fromLang, toLang))) b.h = tr;
          if (b.p && (tr = getTr(b.p, fromLang, toLang))) b.p = tr;
          if (b.tip && (tr = getTr(b.tip, fromLang, toLang))) b.tip = tr;
          if (b.warn && (tr = getTr(b.warn, fromLang, toLang))) b.warn = tr;
          if (b.ex) b.ex.forEach(function (pair) { if (pair[1] && (tr = getTr(pair[1], fromLang, toLang))) pair[1] = tr; });
          if (b.vocab) b.vocab.forEach(function (pair) { if (pair[1] && (tr = getTr(pair[1], fromLang, toLang))) pair[1] = tr; });
          if (b.table && Array.isArray(b.table.head)) b.table.head = b.table.head.map(function (h) { return (h && getTr(h, fromLang, toLang)) || h; });
        });
      }
    }
    (data.exercises || []).forEach(function (ex) {
      var q = ex.q && getTr(ex.q, fromLang, toLang);
      var e = ex.e && getTr(ex.e, fromLang, toLang);
      var hasWhy = ex.why && Object.keys(ex.why).some(function (k) { return getTr(ex.why[k], fromLang, toLang); });
      var hasWrong = ex.wrong && Object.keys(ex.wrong).some(function (k) { return getTr(ex.wrong[k], fromLang, toLang); });
      if (!q && !e && !hasWhy && !hasWrong) return;
      snapEx(ex.id, ex);
      if (q) ex.q = q;
      if (e) ex.e = e;
      if (hasWhy) Object.keys(ex.why).forEach(function (k) { var tr = getTr(ex.why[k], fromLang, toLang); if (tr) ex.why[k] = tr; });
      if (hasWrong) Object.keys(ex.wrong).forEach(function (k) { var tr = getTr(ex.wrong[k], fromLang, toLang); if (tr) ex.wrong[k] = tr; });
    });
  }

  /** Sammelt übersetzbare Native-Felder (n, exn, note) einer Vokabelliste – t, pl, ex bleiben 100 % Zielsprache! */
  function collectVocabStrings(list) {
    var out = [];
    (list || []).forEach(function (w) {
      if (w.n) out.push(w.n);
      if (w.exn) out.push(w.exn);
      if (w.note) out.push(w.note);
    });
    return out;
  }

  function applyLiveVocab(list, fromLang, toLang, getTr) {
    (list || []).forEach(function (w) {
      var n = w.n && getTr(w.n, fromLang, toLang);
      var exn = w.exn && getTr(w.exn, fromLang, toLang);
      var note = w.note && getTr(w.note, fromLang, toLang);
      if (!n && !exn && !note) return;
      snapVocab(w.id, w);
      if (n) w.n = n;
      if (exn) w.exn = exn;
      if (note) w.note = note;
    });
  }

  function collectCurriculumSubs(K, cid) {
    var out = [], c = K && K.courses && K.courses[cid];
    if (!c || !c.levels) return out;
    Object.keys(c.levels).forEach(function (lv) {
      (c.levels[lv] || []).forEach(function (row) { if (row[2]) out.push(row[2]); });
    });
    return out;
  }

  function applyLiveCurriculumSubs(K, cid, fromLang, toLang, getTr) {
    var c = K && K.courses && K.courses[cid];
    if (!c || !c.levels) return;
    Object.keys(c.levels).forEach(function (lv) {
      (c.levels[lv] || []).forEach(function (row, idx) {
        if (!row[2]) return;
        var tr = getTr(row[2], fromLang, toLang);
        if (tr && tr !== row[2]) { snapSub(cid, lv, idx, row); row[2] = tr; }
      });
    });
  }

  DT.i18nPack = {
    restore: restore, applyPack: applyPack, sync: sync, hasPack: hasPack, availableFor: availableFor,
    collectTopicStrings: collectTopicStrings, applyLiveTopic: applyLiveTopic,
    collectVocabStrings: collectVocabStrings, applyLiveVocab: applyLiveVocab,
    collectCurriculumSubs: collectCurriculumSubs, applyLiveCurriculumSubs: applyLiveCurriculumSubs
  };
})(window.DT = window.DT || {});
