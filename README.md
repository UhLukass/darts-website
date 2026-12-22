# Darts-WM 2026/27 Begleiter

Statische Begleitseite zur PDC-Darts-WM 2026/27: Spielplan, Turnierbaum, Spielersuche, TV-Hinweise.

- `index.html`, `app.js` – die Seite
- `data.js` – Auslosung, Grundspielplan und Nationalitäten
- `flags.js` – Länderflaggen
- `data.json` – Ergebnisse und spätere Ansetzungen, wird automatisch gepflegt
- `tools/update.py` – holt Ergebnisse und Spielreihenfolge von darts1.de (Hauptquelle) und der englischen Wikipedia (Ersatz)
- `tools/apply.py` – prüft alles gegen den Turnierbaum und schreibt `data.json`
- `.github/workflows/update.yml` – läuft um 15, 17, 19, 21, 23, 1 und 3 Uhr, nur an Spieltagen, schaltet sich nach dem Finale selbst ab

Von Hand starten: Reiter „Actions“ → „Ergebnisse aktualisieren“ → „Run workflow“.

Netlify: Repository verbinden, kein Build-Befehl, Veröffentlichungsordner leer lassen.
