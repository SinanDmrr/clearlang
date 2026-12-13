#!/usr/bin/env python3
"""
ClearLang – Open-Source Sprachpaket-Generator (Ausgangssprache unabhängig von der Zielsprache).

Erzeugt für ein bestehendes Kurs-Niveau (z. B. de-a1, tr-a1) ein leichtgewichtiges
Erklär-Overlay `js/i18n/<levelKey>.<target_ui_lang>.js`.

Wichtige Regel (Sprachlogik bleibt 100 % intakt):
  - Zielsprachen-Felder (t, pl, ex, say, alt, a, w, text, items) werden NIEMALS angefasst.
  - Übersetzt werden ausschließlich Erklär- und Übersetzungsfelder (sub, lesson-Texte,
    q, e, why, wrong, n, exn, note) – natürlich formuliert in der Ziel-Ausgangssprache.

Unterstützte Open-Source-Backends (ohne externe Python-Pakete!):
  1. Lokales Ollama (z. B. Qwen 3 / Gemma 4):
       python tools/translate-pack.py --level de-a1 --to en --provider ollama --model qwen3:14b
  2. OpenAI-kompatible Open-Weight-API (OpenRouter, Groq, HuggingFace, vLLM, ...):
       python tools/translate-pack.py --level de-a1 --to en --provider openai --base-url https://api.groq.com/openai/v1 --model qwen/qwen3-32b

Umgebungsvariable für API-Key (bei --provider openai): CLEARLANG_LLM_KEY
"""

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
I18N_DIR = ROOT / "js" / "i18n"

LANG_NAMES = {
    "en": "English",
    "de": "German",
    "tr": "Turkish",
    "es": "Spanish",
    "fr": "French",
}

SYSTEM_PROMPT = """You are a senior language-learning curriculum localizer for ClearLang.
Your job is to localize ONLY the explanation/native-language fields into natural {to_name} for learners studying {target_name}.

STRICT RULES:
1. NEVER translate target-language ({target_name}) words, example sentences, or grammar terms in quotes/italics that are being taught.
2. Adapt comparisons naturally for a {to_name} speaker (do not literally copy references to another native language unless helpful).
3. Keep all Markdown formatting (**bold**, *italic*) and JSON keys intact.
4. Return ONLY valid JSON matching the exact input schema – no commentary, no markdown fences."""


def extract_level_data(level_key: str) -> dict:
    """Liest die extrahierbaren Erklärfelder eines Niveaus sauber über Node.js aus."""
    js = f"""
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = {json.dumps(str(ROOT))};
const ctx = {{ window: {{}}, console }};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/curriculum.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/content/manifest.js'), 'utf8'), ctx);
const K = ctx.window.KOPRU;
const lk = {json.dumps(level_key)};
const mf = K.manifest[lk];
if (!mf) {{ console.error('Level nicht im Manifest:', lk); process.exit(1); }}
mf.files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, 'js/content', f), 'utf8'), ctx));
const [cid, lvLow] = lk.split('-');
const lv = lvLow.toUpperCase();
const out = {{ course: cid, level: lv, sourceUi: K.courses[cid].ui, topics: {{}}, vocab: {{}} }};
(K.courses[cid].levels[lv] || []).forEach(row => {{
  const tid = row[0], data = K.content[tid];
  const tp = {{ sub: row[2] }};
  if (data) {{
    if (Array.isArray(data.exercises)) {{
      tp.ex = {{}};
      data.exercises.forEach(ex => {{
        const entry = {{}};
        if (ex.q) entry.q = ex.q;
        if (ex.e) entry.e = ex.e;
        if (ex.why) entry.why = ex.why;
        if (ex.wrong) entry.wrong = ex.wrong;
        if (Object.keys(entry).length) tp.ex[ex.id] = entry;
      }});
    }}
  }}
  out.topics[tid] = tp;
}});
(K.vocab[lk] || []).forEach(w => {{
  const entry = {{ n: w.n, exn: w.exn }};
  if (w.note) entry.note = w.note;
  out.vocab[w.id] = entry;
}});
process.stdout.write(JSON.stringify(out));
"""
    res = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(res.stdout)


def call_llm(provider: str, base_url: str, model: str, system: str, payload: dict) -> dict:
    user_msg = json.dumps(payload, ensure_ascii=False)
    if provider == "ollama":
        url = base_url.rstrip("/") + "/api/chat"
        body = {
            "model": model,
            "stream": False,
            "format": "json",
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user_msg},
            ],
        }
        headers = {"Content-Type": "application/json"}
    else:
        url = base_url.rstrip("/") + "/chat/completions"
        key = os.environ.get("CLEARLANG_LLM_KEY", "")
        if not key:
            raise RuntimeError("Umgebungsvariable CLEARLANG_LLM_KEY fehlt für --provider openai.")
        body = {
            "model": model,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user_msg},
            ],
        }
        headers = {"Content-Type": "application/json", "Authorization": f"Bearer {key}"}

    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), headers=headers)
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    content = data["message"]["content"] if provider == "ollama" else data["choices"][0]["message"]["content"]
    content = re.sub(r"^```(?:json)?\s*|\s*```$", "", content.strip())
    return json.loads(content)


def update_index(pack_id: str) -> None:
    idx_path = I18N_DIR / "index.js"
    existing = []
    if idx_path.exists():
        existing = re.findall(r"'([a-z]{2}-[a-z0-9]{2}\.[a-z]{2})'", idx_path.read_text(encoding="utf-8"))
    if pack_id not in existing:
        existing.append(pack_id)
    existing.sort()
    lines = ",\n".join(f"    '{x}'" for x in existing)
    idx_path.write_text(
        "/* ClearLang – Verzeichnis verfügbarer Sprachpakete (Ausgangssprachen-Overlays).\n"
        " * Wird von tools/translate-pack.py automatisch gepflegt.\n"
        " */\n"
        "(function (K) {\n"
        "  if (!K) return;\n"
        "  K.i18nPacks = [\n"
        f"{lines}\n"
        "  ];\n"
        "})(window.KOPRU);\n",
        encoding="utf-8",
    )


def main() -> None:
    ap = argparse.ArgumentParser(description="ClearLang Open-Source Sprachpaket-Generator")
    ap.add_argument("--level", required=True, help="Kurs-Niveau, z. B. de-a1 oder tr-a1")
    ap.add_argument("--to", required=True, choices=sorted(LANG_NAMES.keys()), help="Ziel-Ausgangssprache (z. B. en)")
    ap.add_argument("--provider", default="ollama", choices=["ollama", "openai"])
    ap.add_argument("--base-url", default="http://localhost:11434")
    ap.add_argument("--model", default="qwen3:14b")
    ap.add_argument("--batch-size", type=int, default=25, help="Vokabeln pro Anfrage")
    ap.add_argument("--dry-run", action="store_true", help="Nur Umfang prüfen, ohne Modellaufruf")
    args = ap.parse_args()

    src = extract_level_data(args.level)
    if src["sourceUi"] == args.to:
        print(f"Hinweis: {args.level} hat bereits Ausgangssprache '{args.to}'.")
        return

    print(f"Paket {args.level} → {args.to}: {len(src['topics'])} Themen, {len(src['vocab'])} Wörter")
    if args.dry_run:
        return

    system = SYSTEM_PROMPT.format(
        to_name=LANG_NAMES[args.to],
        target_name=LANG_NAMES.get(src["course"], src["course"]),
    )
    out = {"topics": {}, "vocab": {}}

    for tid, tp in src["topics"].items():
        print(f"  Übersetze Thema {tid} …", flush=True)
        out["topics"][tid] = call_llm(args.provider, args.base_url, args.model, system, tp)

    v_items = list(src["vocab"].items())
    for i in range(0, len(v_items), args.batch_size):
        chunk = dict(v_items[i : i + args.batch_size])
        print(f"  Übersetze Wortschatz {i + 1}–{i + len(chunk)} / {len(v_items)} …", flush=True)
        translated = call_llm(args.provider, args.base_url, args.model, system, chunk)
        out["vocab"].update(translated)

    I18N_DIR.mkdir(parents=True, exist_ok=True)
    out_file = I18N_DIR / f"{args.level}.{args.to}.js"
    js_body = (
        f"/* ClearLang – {LANG_NAMES[args.to]} explanation pack for {args.level} (generated with {args.model}). */\n"
        "(function (K) {\n"
        "  if (!K || !K.addPack) return;\n"
        f"  K.addPack({json.dumps(args.level)}, {json.dumps(args.to)}, "
        + json.dumps(out, ensure_ascii=False, indent=2)
        + ");\n"
        "})(window.KOPRU);\n"
    )
    out_file.write_text(js_body, encoding="utf-8")
    update_index(f"{args.level}.{args.to}")
    print(f"Fertig: {out_file}")


if __name__ == "__main__":
    main()
