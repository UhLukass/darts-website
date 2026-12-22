#!/usr/bin/env python3
"""Trägt Ergebnisse und Ansetzungen nach Spielernamen in data.json ein.

Aufruf von Hand:  python3 tools/apply.py eingabe.json
eingabe.json:
{
  "stand": "12.12.2026, 08:00 Uhr",
  "results": [["Luke Littler", 3, 0, "Christian Kist"]],
  "sessions": [{"when": "2026-12-20 13:30", "matches": [["Luke Littler", "Adam Sevada"]]}]
}
Das Spiel wird über den Turnierbaum gefunden. Alles wird geprüft (Namen,
Best-of, Runde der Session, Stand im Turnierbaum). Von Hand bricht das Skript
beim ersten Fehler ab, automatisch (lenient) überspringt es nur den Eintrag.
"""
import ast, json, pathlib, re, sys, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = (ROOT / "data.js").read_text(encoding="utf-8")
DRAW = ast.literal_eval(re.search(r"const DRAW=(\[[\s\S]*?\]\]);", HTML).group(1))
NAMES = [re.sub(r"^\d+ ", "", s) for m in DRAW for s in m]  # Position = R1-Index*2 + Slot
BO = {1: 5, 2: 5, 3: 7, 4: 7, 5: 9, 6: 11, 7: 13}


class Bad(Exception):
    pass


def norm(s):
    s = unicodedata.normalize("NFD", s)
    return re.sub(r"[^a-z]", "", "".join(c for c in s if not unicodedata.combining(c)).lower())


NORMS = [norm(n) for n in NAMES]


def rounds_for(when):
    d, t = when.split(" ")
    if d <= "2026-12-19": return {1}
    if d <= "2026-12-23": return {2}
    if d in ("2026-12-27", "2026-12-28"): return {3}
    if d == "2026-12-29": return {3} if t == "13:30" else {3, 4}
    if d == "2026-12-30": return {4}
    return {"2027-01-01": {5}, "2027-01-02": {6}, "2027-01-03": {7}}.get(d, set())


def find(name):
    k = norm(name)
    hits = [i for i, n in enumerate(NORMS) if n == k]
    if len(hits) != 1:
        hits = [i for i, n in enumerate(NAMES) if norm(n.split(" ", 1)[-1]) == k or NORMS[i].endswith(k)]
    if len(hits) != 1:
        raise Bad(f"Spieler nicht eindeutig gefunden: {name}")
    return hits[0]


def meet(a, b):
    pa, pb = find(a), find(b)
    if pa == pb:
        raise Bad(f"zweimal derselbe Spieler: {a}")
    r = 1
    while (pa >> r) != (pb >> r):
        r += 1
    return r, pa >> r, (pa >> (r - 1)) & 1, pa, pb


def apply(inp, lenient=False):
    """Gibt (neue Ergebnisse, neue Sessions, Warnungen) zurück und schreibt data.json bei Änderungen."""
    path = ROOT / "data.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    res, ses = dict(data.get("res", {})), dict(data.get("sessions", {}))
    warn = []

    def sp(r, i, k):
        return 2 * i + k if r == 1 else win(r - 1, 2 * i + k)

    def win(r, i):
        x = res.get(f"{r}-{i}")
        if not x:
            return None
        need = (BO[r] + 1) // 2
        return sp(r, i, 0) if x[0] >= need else sp(r, i, 1) if x[1] >= need else None

    def oops(msg):
        if not lenient:
            sys.exit("FEHLER: " + msg + " (nichts geschrieben)")
        warn.append(msg)

    new_res = 0
    items = []
    for a, sa, sb, b in inp.get("results", []):
        try:
            items.append((meet(a, b)[0], a, int(sa), int(sb), b))
        except Bad as e:
            oops(str(e))
    for _, a, sa, sb, b in sorted(items):
        r, i, slot, pa, pb = meet(a, b)
        need = (BO[r] + 1) // 2
        if max(sa, sb) != need or min(sa, sb) >= need:
            oops(f"{a} {sa}:{sb} {b} passt nicht zu Best of {BO[r]}")
            continue
        ok = True
        for k, p in ((slot, pa), (1 - slot, pb)):
            cur = sp(r, i, k)
            if cur is not None and cur != p:
                oops(f"{NAMES[p]} steht laut Turnierbaum nicht in diesem Spiel (dort: {NAMES[cur]})")
                ok = False
            if r > 1 and cur is None:
                oops(f"{a} gegen {b}: Vorrundenergebnis fehlt noch")
                ok = False
        if not ok:
            continue
        val = [sa, sb] if slot == 0 else [sb, sa]
        if res.get(f"{r}-{i}") != val:
            res[f"{r}-{i}"] = val
            new_res += 1

    new_ses = 0
    for s in inp.get("sessions", []):
        when = s["when"].strip()
        allowed = rounds_for(when)
        try:
            if not allowed or min(allowed) == 1:
                raise Bad(f"Session {when} ist fest oder unbekannt")
            refs = []
            for a, b in s["matches"]:
                r, i = meet(a, b)[:2]
                if r not in allowed:
                    raise Bad(f"{a} gegen {b} wäre Runde {r}, passt nicht zur Session {when}")
                refs.append([r, i])
        except Bad as e:
            oops(str(e))
            continue
        if ses.get(when) != refs:
            ses[when] = refs
            new_ses += 1

    if new_res or new_ses:
        data["res"] = dict(sorted(res.items(), key=lambda kv: [int(x) for x in kv[0].split("-")]))
        data["sessions"] = dict(sorted(ses.items()))
        if inp.get("stand"):
            data["stand"] = inp["stand"]
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return new_res, new_ses, warn


if __name__ == "__main__":
    n, m, _ = apply(json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")))
    print(f"Geschrieben: {n} neue Ergebnisse, {m} neue Sessions." if n or m else "Keine Änderung.")
