# Deutsch ⇄ Türkçe – Regeln für Google Antigravity (Gemini)

Die verbindlichen Projektregeln stehen in `CLAUDE.md`. Sie gelten für Claude Code **und** Antigravity gleichermaßen und werden hier eingebunden, damit es nur eine Quelle gibt:

@[Projektregeln (CLAUDE.md)](CLAUDE.md)

## Ergänzungen speziell für Antigravity

- **Team-Rollen:** `.agents/agents/*.md` (dieselben Rollen wie `.claude/agents/`). Wer eine Rolle ändert, ändert sie in **beiden** Ordnern.
- **Skill:** `.agents/skills/sparsam-arbeiten/SKILL.md` (Kopie von `.claude/skills/sparsam-arbeiten/`) – vor jeder Aufgabe im Repo anwenden.
- **Modellnamen übersetzen:** Wo in `CLAUDE.md` oder im Skill „opus“ steht, ist in Antigravity **Gemini Pro** gemeint (`model: pro`). Wo „sonnet“ steht, reicht das im Chat gewählte Standardmodell.
- **Pfade übersetzen:** `.claude/agents/` → `.agents/agents/`, `.claude/skills/` → `.agents/skills/`.
- **Browser-Tests:** den in Antigravity eingebauten Browser-Agenten nutzen (Desktop 1200 px und Handy 390 px, hell und dunkel); Playwright bleibt erlaubt.
- **Sprache:** mit Sinan auf Deutsch kommunizieren; Commit-Beschreibungen auf Deutsch.
- **Vor jedem Push:** `git pull --rebase origin main`, dann Validator und Tests (siehe „Prüfen vor jedem Commit“).
