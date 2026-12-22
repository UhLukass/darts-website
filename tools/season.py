#!/usr/bin/env python3
"""Trägt Sieger und Finalergebnisse der übrigen PDC-Turniere in data.json ein (Schlüssel "saison").

Quelle ist allein die englische Wikipedia. Der Kalender steht in saison.json.
Abgefragt wird nur, was gerade läuft oder vor kurzem zu Ende ging und noch keinen Sieger hat,
und höchstens zweimal pro Stunde. Keine KI, keine Kosten.
"""
import datetime as dt, json, os, re, sys, urllib.parse
from pathlib import Path

sys.path.insert(0, os.path.dirname(__file__))
from update import Tables, fetch  # noqa: E402
from apply import NAMES  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SCORE = re.compile(r"^(\d{1,2})\s*[–\-:]\s*(\d{1,2})$")
CODES = {"W", "RU", "SF", "QF", "WD", "DNP", "—", "–", "-", "", "X"}
TESTV = 3  # erhöhen, um den Probelauf mit den Seiten von 2026 noch einmal auszulösen


def page(title):
    """HTML einer Wikipedia-Seite, oder None, wenn es sie (noch) nicht gibt."""
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "parse", "page": title, "prop": "text", "format": "json", "formatversion": "2", "redirects": "1"})
    d = json.loads(fetch(url))
    return d.get("parse", {}).get("text")


def tables(html):
    p = Tables()
    p.feed(html)
    return p.tables


def clean(s):
    s = re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", s or "")
    return " ".join(s.replace("\xa0", " ").split()).strip(" ,;")


# ---------- Pro Tour: Players Championships und European Tour ----------
def pro_tour(year):
    html = page(f"{year} PDC Pro Tour")
    if not html:
        return {}
    out, seen = {}, set()
    for t in tables(html):
        if not t["rows"]:
            continue
        head = [c.lower() for c in t["rows"][0]]
        hj = " ".join(head)
        if "winner" not in hj or "runner" not in hj:
            continue
        ctx = (t["ctx"] + " " + t["cap"]).lower()
        kind = "et" if any(h.startswith("event") for h in head) else "pc"
        if "challenge" in ctx or "development" in ctx or "women" in ctx:
            continue
        if kind in seen:  # nur die erste passende Tabelle je Art
            continue
        seen.add(kind)
        ev_col = next((i for i, h in enumerate(head) if h.startswith("event")), None)
        for row in t["rows"][1:]:
            if not row or not re.fullmatch(r"\d{1,2}", row[0].strip()):
                continue
            n = int(row[0])
            item = {}
            if ev_col is not None and ev_col < len(row):
                title = clean(re.sub(r"^\d{4}\s+", "", row[ev_col]))
                if title:
                    item["t"] = title
            k = next((i for i, c in enumerate(row) if 0 < i < len(row) - 1 and SCORE.match(c.strip())), None)
            if k is not None:
                a, b = map(int, SCORE.match(row[k].strip()).groups())
                item.update(s=clean(row[k - 1]), z=clean(row[k + 1]), e=f"{max(a, b)}:{min(a, b)}")
            if item:
                out[f"{kind}{n}"] = item
    return out


# ---------- Einzelne Turniere (Majors, World Series) ----------
def champion(tbls):
    """Sieger aus der Infobox: entweder "Champion(s) | Name" in einer Zeile oder Name in der Zeile darunter."""
    for t in tbls:
        rows = t["rows"]
        for i, row in enumerate(rows):
            if row and row[0].lower().startswith("champion"):
                if len(row) >= 2 and clean(row[1]):
                    return clean(row[1])
                if i + 1 < len(rows) and rows[i + 1] and clean(rows[i + 1][0]):
                    return clean(rows[i + 1][0])
    return None


def debug_rows(html, word):
    return [r for t in tables(html) for r in t["rows"] if word in " ".join(r).lower()][:3]


def lead_text(html):
    paras = re.findall(r"<p>(.*?)</p>", html, re.S)[:6]
    txt = " ".join(re.sub(r"<[^>]+>", "", p) for p in paras)
    return " ".join(re.sub(r"\[\d+\]", "", txt).split())


def full_name(short, known):
    short = clean(short)
    if not short:
        return short
    hits = [n for n in known if n == short or n.endswith(" " + short)]
    return hits[0] if len(set(hits)) == 1 else short


def tournament(title, known):
    html = page(title)
    if not html:
        return None
    s = champion(tables(html))
    if not s:
        return None
    item = {"s": s}
    sur = s.split()[-1]
    txt = lead_text(html)
    pat = re.compile(r"(?:defeat\w*|beat\w*|overc\w*|against|over)\s+(?:\w+\s+){0,3}?"
                     r"([A-ZÀ-Ý][\w'’.-]+(?:\s+(?:van|de|der|den|von|[A-ZÀ-Ý][\w'’.-]+)){0,3})\s+(\d{1,2})[–-](\d{1,2})")
    year = title[:4]
    prev = str(int(year) - 1) if year.isdigit() else "----"
    for sent in re.split(r"(?<=[.!?])\s+", txt):
        low = sent.lower()
        rest = low.replace("semi-final", "").replace("quarter-final", "")
        if "final" not in rest and "title" not in rest:
            continue
        if sur not in sent and not re.search(r"\b(he|his|she|her)\b", low):
            continue
        if "defending" in low or prev in sent:  # Vorjahresfinale überspringen
            continue
        m = pat.search(sent)
        if m and sur not in m.group(1):
            a, b = int(m.group(2)), int(m.group(3))
            item.update(z=full_name(m.group(1), known), e=f"{max(a, b)}:{min(a, b)}")
            break
    return item


# ---------- Premier League ----------
def premier_league(year):
    html = page(f"{year} Premier League Darts")
    if not html:
        return None, {}
    tbls = tables(html)
    res = {"tab": [], "n": {}}
    for t in tbls:
        hj = " ".join(" ".join(r) for r in t["rows"][:2]).lower()
        if "pts" in hj and "pld" in hj and not res["tab"]:
            for row in t["rows"]:
                if len(row) > 3 and re.fullmatch(r"\d{1,2}", row[0].strip()) and re.fullmatch(r"\d{1,3}", row[2].strip()):
                    nw = row[3].strip()
                    res["tab"].append([clean(row[1]), int(row[2]), int(nw) if nw.isdigit() else 0])
        body = [r for r in t["rows"][1:] if len(r) > 4]
        cells = [c.strip() for r in body for c in r[1:]]
        if body and cells and sum(c in CODES for c in cells) >= 0.6 * len(cells) and "W" in cells and not res["n"]:
            for r in body:
                nm = next((i for i, c in enumerate(r) if re.search(r"[a-z]{3}", c)), None)
                if nm is None:
                    continue
                for j, c in enumerate(r[nm + 1:nm + 17], 1):
                    c = c.strip()
                    if c in ("W", "RU"):
                        res["n"].setdefault(str(j), ["", ""])[0 if c == "W" else 1] = clean(r[nm])
    final = {}
    s = champion(tbls)
    if s:
        final["s"] = s
        for t in reversed(tbls):
            for row in reversed(t["rows"]):
                if len(row) == 3 and SCORE.match(row[1].strip()):
                    a, b = map(int, SCORE.match(row[1].strip()).groups())
                    pa, pb = clean(re.sub(r"\d+\.\d+", "", row[0])), clean(re.sub(r"\d+\.\d+", "", row[2]))
                    if s in (pa, pb):
                        final.update(z=pb if s == pa else pa, e=f"{max(a, b)}:{min(a, b)}")
                        break
            if "z" in final:
                break
    return res, final


# ---------- Ablauf ----------
def load():
    path = ROOT / "data.json"
    return path, json.loads(path.read_text(encoding="utf-8"))


def probelauf():
    """Einmaliger Test der Leser mit den fertigen Seiten von 2026; Ergebnis landet unter saison.test."""
    known = set(NAMES)
    t = {"v": TESTV}
    try:
        pt = pro_tour(2026)
        t["protour"] = [len([k for k in pt if k.startswith("pc") and "s" in pt[k]]),
                        len([k for k in pt if k.startswith("et") and "s" in pt[k]]),
                        pt.get("pc1"), pt.get("et1"), pt.get("et15")]
        known |= {v[x] for v in pt.values() for x in ("s", "z") if v.get(x)}
    except Exception as e:
        t["protour"] = f"Fehler: {e}"
    for key, title in (("uko", "2026 UK Open"), ("wmp", "2026 World Matchplay"), ("gs", "2026 Grand Slam of Darts"),
                       ("mast", "2026 PDC World Masters"), ("wgp", "2026 World Grand Prix (darts)"), ("ec", "2026 European Championship (darts)"), ("bah", "2026 Bahrain Darts Masters")):
        try:
            t[key] = tournament(title, known)
            if not t[key]:
                h = page(title)
                t[key] = {"dbg": debug_rows(h, "champion") if h else "Seite fehlt"}
        except Exception as e:
            t[key] = f"Fehler: {e}"
    try:
        pl, fin = premier_league(2026)
        t["pl"] = {"tab": (pl or {}).get("tab", [])[:3], "plaetze": len((pl or {}).get("tab", [])),
                   "abende": sorted((pl or {}).get("n", {}), key=int), "n1": (pl or {}).get("n", {}).get("1"), "final": fin}

    except Exception as e:
        t["pl"] = f"Fehler: {e}"
    return t


def update(now, force=False):
    """Gibt True zurück, wenn data.json geändert wurde."""
    path, data = load()
    sa = data.setdefault("saison", {})
    before = json.dumps(sa, sort_keys=True)

    if sa.get("test", {}).get("v") != TESTV:
        sa["test"] = probelauf()
        print("Saison-Probelauf:", json.dumps(sa["test"], ensure_ascii=False)[:800])

    if force or now.minute < 10:
        cal = json.loads((ROOT / "saison.json").read_text(encoding="utf-8"))
        ev = sa.setdefault("ev", {})
        today = now.date()
        D = dt.date.fromisoformat

        def due(e):
            return D(e["v"]) <= today <= D(e["b"]) + dt.timedelta(days=21) and not ev.get(e["id"], {}).get("s") and not e.get("offen")

        todo = [e for e in cal["events"] if due(e)]
        known = set(NAMES)
        if any(e["k"] in ("pc", "et") for e in todo):
            try:
                pt = pro_tour(cal["jahr"])
                for k, v in pt.items():
                    ev[k] = {**ev.get(k, {}), **v}
                known |= {v[x] for v in pt.values() for x in ("s", "z") if v.get(x)}
            except Exception as e:
                print("Pro Tour nicht lesbar:", e)
        for e in todo:
            if e.get("w") and e["k"] in ("major", "ws"):
                for title in dict.fromkeys((e["w"], f"{cal['jahr']} {e['n']}", f"{cal['jahr']} PDC {e['n']}")):
                    try:
                        r = tournament(title, known)
                    except Exception as x:
                        print(title, "nicht lesbar:", x)
                        continue
                    if r:
                        ev[e["id"]] = r
                        break
        pl_live = [e for e in cal["events"] if e["k"] == "pl" and D(e["v"]) <= today <= D(e["v"]) + dt.timedelta(days=4)]
        if pl_live or any(e["id"] == "plf" for e in todo):
            try:
                pl, fin = premier_league(cal["jahr"])
                if pl and (pl["tab"] or pl["n"]):
                    sa["pl"] = pl
                    for j, (w, r) in pl["n"].items():
                        if w and j != "17":
                            ev[f"pl{j}"] = {"s": w, **({"z": r} if r else {})}
                if fin:
                    ev["plf"] = fin
            except Exception as x:
                print("Premier League nicht lesbar:", x)
        print(f"Saison: {len(todo)} Turniere offen, {len(ev)} mit Ergebnis.")

    if json.dumps(sa, sort_keys=True) == before:
        return False
    sa["stand"] = now.strftime("%d.%m.%Y, %H:%M Uhr")
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return True


if __name__ == "__main__":
    from zoneinfo import ZoneInfo
    print("geändert" if update(dt.datetime.now(ZoneInfo("Europe/Berlin")), force=True) else "keine Änderung")
