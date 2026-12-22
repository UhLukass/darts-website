#!/usr/bin/env python3
"""Holt WM-Ergebnisse und Spielreihenfolge von darts1.de und Wikipedia und trägt sie in data.json ein.

Reihenfolge: erst Wikipedia (Ersatzquelle), dann darts1.de (Hauptquelle, gewinnt bei Abweichungen).
Fällt eine Quelle aus, läuft die andere trotzdem.

Läuft über GitHub Actions (siehe .github/workflows/update.yml). Keine KI, keine Kosten.
Es werden nur Tabellenzeilen genutzt, in denen beide Spieler und ein Ergebnis stehen;
alles wird von apply.py gegen den Turnierbaum geprüft.
"""
import datetime as dt, json, os, re, sys, urllib.parse, urllib.request
from html.parser import HTMLParser
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.dirname(__file__))
from apply import NAMES, NORMS, apply, norm  # noqa: E402

PAGE = "2027 PDC World Darts Championship"
PLAY = {"2026-12-%02d" % d for d in list(range(11, 24)) + [27, 28, 29, 30]} | {"2027-01-01", "2027-01-02", "2027-01-03"}
END = dt.datetime(2027, 1, 4, 5, 0, tzinfo=ZoneInfo("Europe/Berlin"))
MONTHS = {"december": 12, "january": 1}


def out(key, val):
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write(f"{key}={val}\n")


class Tables(HTMLParser):
    """Sammelt alle Tabellen mit ihren Zeilen und dem Text direkt davor (Überschrift)."""

    def __init__(self):
        super().__init__()
        self.tables, self.stack, self.ctx, self.skip = [], [], "", 0

    def handle_starttag(self, tag, attrs):
        if tag in ("style", "script", "sup"):
            self.skip += 1
        elif tag == "table":
            self.stack.append({"ctx": self.ctx[-300:], "cap": "", "rows": [], "row": None, "cell": None, "incap": False})
        elif self.stack:
            t = self.stack[-1]
            if tag == "tr":
                t["row"] = []
            elif tag in ("td", "th") and t["row"] is not None:
                t["cell"] = ""
            elif tag == "caption":
                t["incap"] = True
            elif tag == "br" and t["cell"] is not None:
                t["cell"] += " "

    def handle_endtag(self, tag):
        if tag in ("style", "script", "sup"):
            self.skip = max(0, self.skip - 1)
        elif tag == "table" and self.stack:
            self.tables.append(self.stack.pop())
        elif self.stack:
            t = self.stack[-1]
            if tag in ("td", "th") and t["cell"] is not None and t["row"] is not None:
                t["row"].append(" ".join(t["cell"].split()))
                t["cell"] = None
            elif tag == "tr" and t["row"] is not None:
                t["rows"].append(t["row"])
                t["row"] = None
            elif tag == "caption":
                t["incap"] = False

    def handle_data(self, d):
        if self.skip:
            return
        if self.stack:
            t = self.stack[-1]
            if t["incap"]:
                t["cap"] += d
            elif t["cell"] is not None:
                t["cell"] += d
        else:
            self.ctx = (self.ctx + " " + d)[-600:]


def players_in(text):
    """Findet bekannte Spieler im Text, in Lesereihenfolge."""
    n, hits = norm(text), []
    for i, k in enumerate(NORMS):
        p = n.find(k)
        if p >= 0:
            hits.append((p, i))
    hits.sort()
    keep = [h for h in hits if not any(o != h and o[0] <= h[0] and h[0] + len(NORMS[h[1]]) <= o[0] + len(NORMS[o[1]]) and len(NORMS[o[1]]) > len(NORMS[h[1]]) for o in hits)]
    return [NAMES[i] for _, i in keep]


def parse_row(cells):
    first = next((ci for ci, c in enumerate(cells) if players_in(c)), None)
    if first is None:
        return None
    text = " | ".join(cells[first:])
    ps = players_in(text)
    if len(ps) != 2:
        return None
    rest = re.sub(r"\([^)]*\)", " ", text)
    for p in ps:  # Namen entfernen, damit nur Zahlen übrig bleiben
        rest = re.sub(r"\s+".join(map(re.escape, p.split())), " ", rest, flags=re.I)
    nums = [int(x) for x in re.findall(r"(?<![\d.,])(\d)(?![\d.,])", rest)]
    return ps, (nums[:2] if len(nums) >= 2 else None)


def expected(when):
    d, t = when.split(" ")
    if d <= "2026-12-23": return 4
    if d <= "2026-12-30": return 3
    return 2 if d <= "2027-01-02" else 1


def session_of(t):
    txt = (t["ctx"] + " " + t["cap"])[-300:].lower()
    dates = list(re.finditer(r"(\d{1,2})\s+(december|january)", txt))
    kind = re.findall(r"afternoon|evening", txt)
    if not dates or not kind:
        return None
    m = dates[-1]
    y = 2026 if m.group(2) == "december" else 2027
    d = "%d-%02d-%02d" % (y, MONTHS[m.group(2)], int(m.group(1)))
    t_ = "13:30" if kind[-1] == "afternoon" else {"2027-01-02": "20:30", "2027-01-03": "21:00"}.get(d, "20:00")
    return f"{d} {t_}"


GERMAN = {"dezember": 12, "januar": 1}


def resolve(token):
    """Ordnet Schreibweisen wie 'Schie', 'Connor', 'Ro.Smith', 'R. van Barneveld' einem Spieler zu."""
    t = re.sub(r"\([^)]*\)", "", token).strip()
    if not t:
        return None
    k = norm(t)
    hits = [n for n, x in zip(NAMES, NORMS) if x == k]
    if len(hits) == 1:
        return hits[0]
    m = re.match(r"^([A-Za-zÀ-ÿ]{1,3})\.\s*(.+)$", t)
    pre, sur = (norm(m.group(1)), norm(m.group(2))) if m else ("", k)
    def sname(n):
        return norm(n.split(" ", 1)[1]) if " " in n else norm(n)
    for test in (lambda n: sname(n) == sur, lambda n: norm(n.split()[-1]) == sur, lambda n: sname(n).endswith(sur)):
        hits = [n for n in NAMES if test(n) and norm(n.split()[0]).startswith(pre)]
        if len(hits) == 1:
            return hits[0]
    return None


def side(cell):
    """Erster eindeutig erkannter Spieler einer Seite und ob die Seite schon feststeht (nur ein Name)."""
    parts = [p for p in re.split(r"\s*/\s*", cell) if p.strip()]
    for p in parts:
        n = resolve(p)
        if n:
            return n, len(parts) == 1
    return None, False


def from_darts1():
    html = fetch("https://www.darts1.de/dart-wm/dart-wm-startzeiten.php")
    p = Tables()
    p.feed(html)
    results, sessions = [], []
    for t in p.tables:
        m = list(re.finditer(r"(\d{1,2})\.\s*(dezember|januar)\s+(\d{4}),?\s*(\d{1,2})(?::(\d\d))?\s*uhr", t["ctx"].lower()))
        if not m:
            continue
        m = m[-1]
        when = "%s-%02d-%02d %02d:%s" % (m.group(3), GERMAN[m.group(2)], int(m.group(1)), int(m.group(4)), m.group(5) or "00")
        pairs, total = [], 0
        for row in t["rows"]:
            cells = [c for c in row]
            if len(cells) < 3 or not (cells[0].strip() and cells[-1].strip()):
                continue
            total += 1
            (a, fa), (b, fb) = side(cells[0]), side(cells[-1])
            if not a or not b:
                continue
            pairs.append([a, b])
            sc = re.fullmatch(r"\s*(\d)\s*:\s*(\d)\s*", cells[1])
            if sc and fa and fb:
                results.append([a, int(sc.group(1)), int(sc.group(2)), b])
        if when[:10] >= "2026-12-20" and pairs and len(pairs) == total == expected(when):
            sessions.append({"when": when, "matches": pairs})
    print(f"darts1.de gelesen: {len(results)} Ergebnisse, {len(sessions)} Sessions mit Reihenfolge.")
    return results, sessions


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "darts-wm-begleiter/1.0 (GitHub Actions; private Fan-Seite, wenige Abrufe pro Tag)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        raw, cs = r.read(), r.headers.get_content_charset()
    for enc in filter(None, (cs, "utf-8", "latin-1")):
        try:
            return raw.decode(enc)
        except (UnicodeDecodeError, LookupError):
            pass
    return raw.decode("utf-8", "replace")


def from_wikipedia():
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "parse", "page": PAGE, "prop": "text", "format": "json", "formatversion": "2", "redirects": "1"})
    html = json.loads(fetch(url))["parse"]["text"]
    p = Tables()
    p.feed(html)
    results, sessions = {}, []
    for t in p.tables:
        rows = [r for r in (parse_row(c) for c in t["rows"]) if r]
        for ps, sc in rows:
            if sc:
                results[tuple(sorted(ps))] = [ps[0], sc[0], sc[1], ps[1]]
        when = session_of(t)
        if when and when[:10] >= "2026-12-20" and len(rows) == expected(when) and len(rows) == len([r for r in t["rows"] if any(c.strip() for c in r)]) - 1:
            sessions.append({"when": when, "matches": [ps for ps, _ in rows]})
    print(f"Wikipedia gelesen: {len(results)} Ergebnisse, {len(sessions)} Sessions mit Paarungen.")
    return list(results.values()), sessions


def main():
    now = dt.datetime.now(ZoneInfo("Europe/Berlin"))
    force = bool(os.environ.get("FORCE"))
    saison = False
    try:  # übrige Turniere des Jahres, läuft unabhängig von der WM
        import season
        saison = season.update(now, force)
    except Exception as e:
        print("Saison nicht aktualisiert:", e)

    today, yday = now.date().isoformat(), (now.date() - dt.timedelta(days=1)).isoformat()
    if now >= END:
        print("WM beendet.")
        out("changed", "true" if saison else "false")
        return
    if not (today in PLAY and now.hour >= 12) and not (now.hour < 6 and yday in PLAY) and not force:
        print("Kein WM-Spieltag.")
        out("changed", "true" if saison else "false")
        return

    stand = now.strftime("%d.%m.%Y, %H:%M Uhr")
    n = m = 0
    ok = False
    for name, src in (("Wikipedia", from_wikipedia), ("darts1.de", from_darts1)):
        try:
            results, sessions = src()
        except Exception as e:  # eine Quelle darf ausfallen
            print(f"{name} nicht lesbar: {e}")
            continue
        ok = True
        a, b, warn = apply({"stand": stand, "results": results, "sessions": sessions}, lenient=True)
        n, m = n + a, m + b
        for w in warn[:15]:
            print(f"Hinweis ({name}):", w)
    if not ok:
        print("Keine WM-Quelle erreichbar.")
    print(f"Neu eingetragen: {n} Ergebnisse, {m} Sessions.")
    out("changed", "true" if n or m or saison else "false")


if __name__ == "__main__":
    main()
