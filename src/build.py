import shutil, re
# Builds the 호텔서비스 영어 app.
#   python3 build.py            -> ../preview/hoteleng_app.html (single file, check-in mp3 inlined)  +  ../site/ (GitHub Pages: index.html, app.js, data.js, audio/)
# Content: content/m1.py … m8.py (class bundles), source words from ../data/phe_areas.json (Practical Hotel English, copied, not changed).
import hashlib, json, os, re, sys, base64, hashlib, importlib, html
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); sys.path.insert(0, os.path.join(H, "content"))
from ipa import ipa
import shell_parts as SP
CSS = open(os.path.join(H, "korapp_v252.css"), encoding="utf8").read()
# numbered drill lines (RYU 2026-11-24): .nrows gets every .dlg .line rule (number badge column, speaker column)
def _nrows(css):
    def fix(m):
        sels = [x for x in m.group(1).split(",")]
        add = [x.replace(".dlg .line", ".nrows .line") for x in sels if ".dlg .line" in x]
        return ",".join(sels + add) + "{"
    return re.sub(r"([^{}]+)\{", fix, css)
CSS = _nrows(CSS)
SRC = {a["id"]: a for a in json.load(open(os.path.join(H, "..", "data", "phe_areas.json"), encoding="utf8"))}
WORD = {(a, w[0]): w for a in SRC for w in SRC[a]["words"]}
LVL = {"하": "초급", "중": "중급", "상": "실무"}

MENUS = [("기초회화", "m1"), ("호텔기본", "m2"), ("프런트", "m3"), ("객실·시설", "m4"), ("식음료", "m5"), ("고객응대", "m6"), ("TOEIC", "m7"), ("영어면접", "m8"), ("직장생활", "m10")]   # 직장생활 after 영어면접 so the old codes stay (RYU 2026-12-24)
IPA_FIX = {}
used = set()

def word_entry(x, notes=None):
    """x = (area, word) | (area, word, [pair idx]) | (area, word, [idx], ipa/ko overrides dict) | full: [word, ipa|None, ko, lv, [[ge,gk,se,sk,(notes)]]]"""
    if isinstance(x, dict): x = x["w"]
    if isinstance(x[0], str) and x[0] in SRC and len(x) <= 4 and (len(x) < 3 or isinstance(x[2], (list, tuple))):
        area, w = x[0], x[1]
        src = WORD[(area, w)]; used.add((area, w))
        idx = x[2] if len(x) > 2 else list(range(len(src[3])))   # all short dialogues (RYU 2026-12-24: 3 per word)
        ov = x[3] if len(x) > 3 else {}
        pairs = [list(src[3][i][:4]) + ([ov["n"][k]] if "n" in ov and k < len(ov["n"]) and ov["n"][k] else []) for k, i in enumerate(idx)]
        return [w, ov.get("ipa") or IPA_FIX.get(w) or ipa(w) or "", ov.get("ko", src[1]), LVL[src[2]], pairs]
    w, p, ko, lv, pairs = x
    return [w, p if p is not None else (ipa(w) or ""), ko, LVL.get(lv, lv), [list(q) for q in pairs]]

# ---------- voices by what the sentences say (RYU 2026-11-23) ----------
# Staff calling the guest ma'am / Ms. Kim -> a woman guest; sir / Mr. Kim -> a man. "my wife" -> the speaker is a man, "my husband" -> a woman.
# Two women (or two men) talking: the first speaker gets the second voice (f2 / m2) so they sound different.
VOC = r"(?:^|[,.!?]\s*|\b(?:Thank you|Hello|Hi|Good (?:morning|afternoon|evening)|Welcome(?: back)?|Excuse me|Sorry|Of course|Certainly|Yes|No problem),?\s+)"
def _voc(t, fem):
    w = (r"(?:ma'am|madam|(?:Ms|Mrs)\.\s+[A-Z]\w+|" + NAMES_F + ")") if fem else (r"(?:sir|Mr\.\s+[A-Z]\w+|" + NAMES_M + ")")
    return bool(re.search(r"\b(?:Thank you|Thanks|Hello|Hi|Hey|Bye|Good (?:morning|afternoon|evening)|Welcome(?: back)?|Excuse me|Sorry|Of course|Certainly|Yes|No problem|Nice to meet you(?:, too)?|See you),?\s+" + w + r"\s*[.,!?]", t)) or bool(re.search(r",\s+" + w + r"\s*[.!?]", t))
NAMES_F = "Jisu|Sarah|Sora|Mina|Minji|Siobhan|Seoyeon|Jiwoo|Anna|Emma|Yuna|Hana|Jenny|Amy|Lisa|Emily"
NAMES_M = "Minho|Tom|Daniel|Jun|Junho|Mark|John|David|James|Mike|Kevin|Brian|Hyunwoo|Sam"
def _self(t, fem):
    nm = NAMES_F if fem else NAMES_M
    if re.search(r"\b(?:I'm|I am|This is|[Nn]ame is|[Cc]all me)\s+(?:" + nm + r")\b", t): return True
    return bool(re.search(r"\bmy (?:husband|boyfriend)\b|\bI'm (?:Ms|Mrs)\.", t) if fem else re.search(r"\bmy (?:wife|girlfriend)\b|\bI'm Mr\.", t))
def _sex(v): return "m" if v.startswith("m") else "f"
def pair_voices(t1, t2, v1, v2):
    """clues in the words decide; a speaker with no clue gets the other sex from the one with a clue (unknown pairs keep the default man / woman)"""
    g1 = g2 = None
    if _voc(t2, True) or _self(t1, True): g1 = "f"
    elif _voc(t2, False) or _self(t1, False): g1 = "m"
    if _voc(t1, True) or _self(t2, True): g2 = "f"
    elif _voc(t1, False) or _self(t2, False) or (re.search(r"speak (?:to|with) Mr\.", t1) and re.match(r"Speaking", t2)): g2 = "m"
    if re.search(r"speak (?:to|with) (?:Ms|Mrs)\.", t1) and re.match(r"Speaking", t2): g2 = "f"
    opp = {"m": "f", "f": "m"}
    if g1 is None and g2 is None: g1, g2 = _sex(v1), _sex(v2)
    elif g1 is None: g1 = opp[g2] if _sex(v1) == g2 and (v1, v2) != (v1, v1) else _sex(v1)
    elif g2 is None: g2 = opp[g1] if _sex(v2) == g1 else _sex(v2)
    a, b = g1, g2
    if a == b: a += "2"
    return a, b
MALE_W = {"G", "A", "I"}
def dv(w): return "m" if w in MALE_W else "f"
def voice_pass(b):
    ww = b.get("ww", ["G", "S"]); vo = dict(b.get("vo", {}))
    d1, d2 = vo.get(ww[0], dv(ww[0])), vo.get(ww[1], dv(ww[1]))
    pv = {}
    for i, w in enumerate(b.get("w", [])):
        for j, p in enumerate(w[4]):
            a, c = pair_voices(p[0], p[2], d1, d2)
            if (a, c) != (d1, d2): pv[f"{i}.{j}"] = [a, c]
    if pv: b["pv"] = pv
    # dialogue: who speaks to whom is read from the whole dialogue
    d = b.get("d", [])
    whos = sorted({x[0] for x in d})
    if len(whos) == 2 and "vo" not in b:
        sex = {w: _sex(dv(w)) for w in whos}
        for w in whos:
            other = [x[1] for x in d if x[0] != w]; mine = [x[1] for x in d if x[0] == w]
            fem = sum(_voc(t, True) for t in other) + sum(_self(t, True) for t in mine)
            mal = sum(_voc(t, False) for t in other) + sum(_self(t, False) for t in mine)
            if fem > mal: sex[w] = "f"
            elif mal > fem: sex[w] = "m"
        x, y = whos
        v = {x: sex[x], y: sex[y]}
        if sex[x] == sex[y]:
            first = d[0][0]; second = y if first == x else x
            # the guest / first speaker takes the second voice, the staff keeps the main one
            tgt = "G" if "G" in whos else ("A" if "A" in whos else first)
            v[tgt] += "2"
        auto = {k: val for k, val in v.items() if val != dv(k)}
        if auto: b["vo"] = auto

# ---------- guests from many countries (RYU 2026-12-24: "손님과의 대화에서 다양한 국가의 영어", staff stay US English) ----------
# A guest's voice key gets the country: "m-gb", "f-au" … (make_audio.VOICE has the Edge voice of each). US guests keep m / f.
# What the guest says decides when it names their country ("I'm from London"); otherwise a fixed mix, the same on every build.
ACC_MIX = ["us"] * 30 + ["gb"] * 22 + ["au"] * 12 + ["in"] * 9 + ["sg"] * 10 + ["ph"] * 7 + ["ca"] * 5 + ["ie"] * 5
ACC_FROM = [("gb", r"London|British|Britain|the UK|England|English countryside|Manchester|Scotland|Edinburgh"), ("au", r"Australia|Sydney|Melbourne|Brisbane|Perth|Aussie"),
            ("in", r"India|Mumbai|Delhi|Bangalore"), ("sg", r"Singapore"), ("ph", r"the Philippines|Manila|Filipino"), ("ca", r"Canada|Toronto|Vancouver|Canadian"),
            ("ie", r"Ireland|Dublin|Irish"), ("us", r"the US|the States|America|New York|California|Chicago|Texas")]
ACC_SKIP_AREAS = {"dept", "sales"}   # their word examples are mostly staff asking staff
def _acc(seed, guest_text):
    m = re.search(r"\b(?:I'm|I am|we're|we are|We're|I'm|I come|We come)\s+(?:from|visiting from)\s+([A-Z][\w ]+)|\bback home in\s+([A-Z][\w ]+)", guest_text)
    if m:
        place = m.group(1) or m.group(2)
        for k, rx in ACC_FROM:
            if re.match(r"(?:" + rx + r")", place) or re.match(r"(?:the )?(?:" + rx + r")", place): return k
    return ACC_MIX[int(hashlib.md5(seed.encode()).hexdigest(), 16) % len(ACC_MIX)]
def accent_pass(code, b):
    a = b.pop("_a", None)
    if code.split("-")[0] not in {"2", "3", "4", "5", "6"} or b.get("info") or a in ACC_SKIP_AREAS: return
    vo = dict(b.get("vo", {}))
    d = b.get("d", [])
    if any(x[0] == "G" for x in d):
        g = vo.get("G", dv("G"))
        acc = _acc(code + "|d", " ".join(x[1] for x in d if x[0] == "G"))
        if acc != "us": vo["G"] = g[0] + "-" + acc
    ww = b.get("ww", ["G", "S"])
    if ww[0] == "G" and b.get("w"):
        base = (b.get("vo", {}).get("G", dv("G")), b.get("vo", {}).get(ww[1], dv(ww[1])))   # before this pass
        new_def = (vo.get("G", dv("G")), vo.get(ww[1], dv(ww[1])))
        pv = dict(b.get("pv", {}))
        for i, w in enumerate(b["w"]):
            for j, p in enumerate(w[4]):
                k = f"{i}.{j}"; g, s_ = pv.get(k, list(base))
                acc = _acc(code + "|" + w[0] + "|" + str(j), p[0])
                want = [g if acc == "us" else g[0] + "-" + acc, s_]
                if tuple(want) != new_def: pv[k] = want
                else: pv.pop(k, None)
        if pv: b["pv"] = pv
        else: b.pop("pv", None)
    if vo: b["vo"] = vo

def norm_bundle(b):
    o = {"t": b["t"], "en": b.get("en", "")}
    for k in ("nohw", "i", "tp", "dt", "wt", "drt", "tqt", "sm", "rel", "wl", "ww", "dn", "ord", "vo", "tqpart", "tqk", "mk", "wr"):
        if k in b: o[k] = b[k]
    if "d" in b: o["d"] = [list(d) + ([] if len(d) > 3 else [[]]) for d in b["d"]]
    if "w" in b: o["w"] = [word_entry(x) for x in b["w"]]
    if "dr" in b: o["dr"] = [[d[0], d[1], [list(s) for s in d[2]]] for d in b["dr"]]
    if "qa" in b: o["qa"] = [list(q) for q in b["qa"]]
    if "tq" in b: o["tq"] = [list(q) for q in b["tq"]]
    return o

def self_bundles(sub_name, areas):
    """leftover source words of these areas -> self-study bundles of ~10 words (all source pairs)"""
    out = []
    for a in areas:
        left = [w for w in SRC[a]["words"] if (a, w[0]) not in used]
        for w in left: used.add((a, w[0]))
        left.sort(key=lambda w: "하중상".index(w[2]))
        n = max(1, round(len(left) / 10)) if left else 0
        if not n: continue
        size = -(-len(left) // n)
        for k in range(n):
            chunk = left[k * size:(k + 1) * size]
            if not chunk: continue
            lv = sorted({LVL[w[2]] for w in chunk}, key=["초급", "중급", "실무"].index)
            nm = SRC[a]["ko"]
            # words are sorted by level, so two parts = basic words, then harder ones (RYU 2026-11-23: own titles)
            KO = {2: ["기본", "심화"], 3: ["기본", "중급", "심화"], 4: ["기본 1", "기본 2", "심화 1", "심화 2"]}; EN = {2: ["Basics", "Advanced"], 3: ["Basics", "Intermediate", "Advanced"], 4: ["Basics 1", "Basics 2", "Advanced 1", "Advanced 2"]}
            named = n in KO
            sfx = KO[n][k] if named else str(k + 1) if n > 1 else ""
            esfx = EN[n][k] if named else str(k + 1) if n > 1 else ""
            out.append({"t": f"{nm} {sfx} 표현" if named else f"{nm} 표현 더 익히기 {sfx}" if n > 1 else f"{nm} 표현 더 익히기", "en": SRC[a]["en"] + (f": {esfx}" if named else f" {esfx}" if n > 1 else ""),
                        "i": f"{nm} 장면에서 자주 쓰는 단어 {len(chunk)}개를 손님·직원 예문으로 더 익힙니다. 수준: {'·'.join(lv)}.",
                        "w": [[w[0], IPA_FIX.get(w[0]) or ipa(w[0]) or "", w[1], LVL[w[2]], [list(p[:4]) for p in w[3]]] for w in chunk], "self": 1, "_a": a})
    return out

# ---------- one class bundle -> two bundles with 5-8 dialogue lines (content/splits.py, RYU 2026-11-23) ----------
from splits import SPLIT
def _stem(w): return re.sub(r"[^a-z ]", "", w.lower()).split()
def _uses(word, text):
    t = " " + re.sub(r"[^a-z0-9 ]", " ", text.lower()) + " "
    ws = _stem(word)
    if not ws: return False
    return all(re.search(r"\b" + re.escape(x[:max(3, len(x) - 2)]), t) for x in ws if len(x) > 2) if any(len(x) > 2 for x in ws) else (" " + " ".join(ws) + " ") in t
def split_bundle(b):
    sp = SPLIT.get(b["t"])
    if not sp or not b.get("d"): return [b]
    d = [list(x) for x in b["d"]]
    for i, x in (sp.get("edit") or {}).items(): d[i] = list(x) + ([] if len(x) > 3 else [[]])
    fix = lambda L: [list(x) + ([] if len(x) > 3 else [[]]) for x in L]
    d1 = d[:sp["cut"]] + fix(sp.get("end1", []))
    d2 = fix(sp["d2"]) if sp.get("d2") else fix(sp.get("start2", [])) + d[sp["cut"]:]
    t1 = " ".join(x[1] for x in d1); t2 = " ".join(x[1] for x in d2)
    w1, w2, rest = [], [], []
    for w in b.get("w", []):
        u1, u2 = _uses(w[0], t1), _uses(w[0], t2)
        (w1 if u1 and not u2 else w2 if u2 and not u1 else rest).append(w)
    for w in rest: (w1 if len(w1) <= len(w2) else w2).append(w)
    order = {id(w): i for i, w in enumerate(b.get("w", []))}
    w1.sort(key=lambda w: order[id(w)]); w2.sort(key=lambda w: order[id(w)])
    half = lambda L: (L[:(len(L) + 1) // 2], L[(len(L) + 1) // 2:])
    a, c = dict(b), dict(b)
    # each half is named after its own dialogue (RYU 2026-11-23); EN_T holds the English names
    from splits import EN_T
    a["t"], c["t"] = sp["dt"]
    a["_ot"] = b["t"]   # "@old title" in rel still finds the first half (2026-12-24)
    a["en"], c["en"] = (EN_T.get(sp["dt"][0], b.get("en", "") + " 1"), EN_T.get(sp["dt"][1], b.get("en", "") + " 2"))
    a["dt"], c["dt"] = sp["dt"]
    a["d"], c["d"] = d1, d2
    a["w"], c["w"] = w1, w2
    for k in ("dr", "qa", "tq"):
        if b.get(k): a[k], c[k] = half(b[k])
    for x in (a, c):
        for k in ("w", "dr", "qa", "tq"):
            if k in x and not x[k]: del x[k]
    a["_sib"], c["_sib"] = 1, -1
    return [a, c]

REMAP = {}
# ---------- TOEIC question bank (RYU 2026-11-23: TOEIC 메뉴만 10배, Part별 묶음에서 무작위 출제) ----------
def _mix(q):
    """bank questions are written with the answer first; choices are put in a fixed shuffled order"""
    opts = list(q[2]); n = len(opts)
    k = int(hashlib.md5((q[1] + opts[0]).encode()).hexdigest(), 16)
    order = list(range(n))
    for i in range(n - 1, 0, -1):
        j = k % (i + 1); k //= (i + 1); order[i], order[j] = order[j], order[i]
    return (q[0], q[1], [opts[i] for i in order], order.index(q[3])) + tuple(q[4:])
def add_bank(bundles):
    from tqbank import BANK
    allq = [_mix(q) for p in sorted(BANK) for q in BANK[p]]
    for b in bundles.values():
        tp = b.get("tqpart")
        if not tp: continue
        if tp == "all":   # 미니 모의고사: same number per Part as the original test, drawn from every Part bank
            k = {}
            for q in b["tq"]: p = q[0].split(" ·")[0]; k[p] = k.get(p, 0) + 1
            b["tqk"] = b.get("tqk") or k; b["tq"] = list(b["tq"]) + allq
        else:
            b["tqn"] = len(b["tq"])   # RYU: show the original number (e.g. Part 1: 3 of 16), drawn from the bank
            b["tq"] = list(b["tq"]) + [_mix(q) for q in BANK.get(tp, [])]
        b.pop("tqpart", None)

def build():
    groups, bundles = [], {}
    for gi, (gname, mod) in enumerate(MENUS, 1):
        try: M = importlib.import_module(mod)
        except ModuleNotFoundError: M = None
        subs = []
        if M:
            for si, sub in enumerate(M.SUBS, 1):
                codes = []
                items = []
                for oi, b in enumerate(sub["b"], 1):
                    for k, x in enumerate(split_bundle(norm_bundle(b))): x["_oi"] = oi; x["_first"] = k == 0; items.append(x)
                subs.append((sub, items))
        # self-study after every class bundle of the app is known (so `used` is complete) -> second pass
        if not subs: subs = [({"n": "준비 중"}, [{"t": "준비 중", "en": "", "i": "이 메뉴는 준비 중입니다."}])]
        groups.append([gname, subs])
    out_groups = []
    for gi, (gname, subs) in enumerate(groups, 1):
        og = []
        for si, (sub, items) in enumerate(subs, 1):
            n_old = max([x.get("_oi", 0) for x in items] + [0])
            selfs = [norm_bundle(x) | {"self": 1} if "self" not in x else x for x in self_bundles(sub["n"], sub.get("self", []))]
            for k, x in enumerate(selfs, 1): x["_oi"] = n_old + k; x["_first"] = True
            items = items + selfs
            codes = []
            for bi, b in enumerate(items, 1):
                c = f"{gi}-{si:02d}-{bi:02d}"; bundles[c] = b; codes.append(c)
                if b.get("_first"): REMAP[f"{gi}-{si:02d}-{b['_oi']:02d}"] = c
            og.append([sub["n"], codes])
        out_groups.append([gname, og])
    # related bundles were written with the codes before the split: point them at the new codes, and join the two halves
    allc = list(bundles)
    TCODE = {}
    for c in allc: TCODE.setdefault(bundles[c]["t"], c)   # "@title": the bundle with this title (survives moving bundles between subs)
    for c in allc:
        ot = bundles[c].pop("_ot", None)
        if ot: TCODE.setdefault(ot, c)
    def _rc(r):
        if r.startswith("@"):
            if r[1:] not in TCODE: raise SystemExit("rel: no bundle titled " + r[1:])
            return TCODE[r[1:]]
        return r[1:] if r.startswith("=") else REMAP.get(r, r)
    for i, c in enumerate(allc):
        b = bundles[c]
        rel = [_rc(r) for r in b.get("rel", [])]   # "=code": already a final code; "@title": by title
        sib = b.pop("_sib", 0)
        if sib: rel = [allc[i + sib]] + [r for r in rel if r != allc[i + sib]]
        if rel: b["rel"] = rel
        for k in ("_oi", "_first"): b.pop(k, None)
    unused = [k for k in WORD if k not in used]
    # 도움말: the last menu, sub-tabs and bundles like the other menus (RYU 2026-11-23, like kor-app / lao-app)
    hm = importlib.import_module("m9"); hg = len(out_groups) + 1; og = []
    for si, sub in enumerate(hm.SUBS, 1):
        codes = []
        for bi, x in enumerate(sub["b"], 1):
            c = f"{hg}-{si:02d}-{bi:02d}"; bundles[c] = {"t": x["t"], "en": x["en"], "info": _shots(x["info"].strip())}; codes.append(c)
        og.append([sub["n"], codes])
    out_groups.append(["도움말", og])
    add_bank(bundles)
    from pics import PICS   # TOEIC Part 1 drawings (RYU 2026-11-23)
    used_q = {q[1] for b in bundles.values() for q in b.get("tq", []) if len(q) > 1}
    # bundle pictures (RYU 2026-11-24): b["sc"] = scene key, drawings in DATA.sc
    from scenes import S as SCENES, scene_of
    used_sc = set()
    for gname, og in out_groups:
        for sname, codes in og:
            for c in codes:
                b = bundles[c]
                if b.get("info") or b.get("mk"): continue
                k = scene_of(gname, sname, b["t"])
                if k: b["sc"] = k; used_sc.add(k)
    return {"g": out_groups, "b": bundles, "pics": {k: v for k, v in PICS.items() if k in used_q}, "sc": {k: SCENES[k] for k in sorted(used_sc)}}, unused

def mp3_dir():
    """the mp3 clips live in ../audio/mp3.tar (RYU 2026-11-26: one file instead of 14,000 in the project folder);
    unpacked once to local disk (/tmp/mp3cache) and reused. HOTELENG_MP3 = use that folder instead.
    Without the tar, the clips are taken out of the audio packs ../audio/p/*.bin (byte for byte the same mp3)."""
    if os.environ.get("HOTELENG_MP3"): return os.environ["HOTELENG_MP3"]
    tar = os.path.join(H, "..", "audio", "mp3.tar")
    # no mp3.tar (it is not in the repository): mp3tar.path takes the clips back out of audio/p/*.bin (2026-11-28)
    sys.path.insert(0, "/mnt/project-files/tools"); sys.path.insert(0, os.path.join(H, "..", "tools")); import mp3tar
    return mp3tar.path(tar)

def audio_map(data, inline):
    """mp3 clips that exist in ../audio (made by make_audio.py) -> {key: url or data-uri}"""
    adir = os.path.join(H, "..", "audio"); m = {}
    if not os.path.isdir(adir): return m
    idx = json.load(open(os.path.join(adir, "index.json"), encoding="utf8")) if os.path.exists(os.path.join(adir, "index.json")) else {}
    mdir = mp3_dir()
    for key, fn in idx.items():
        p = os.path.join(mdir, fn)
        if not os.path.exists(p): continue
        m[key] = ("data:audio/mpeg;base64," + base64.b64encode(open(p, "rb").read()).decode()) if inline else "audio/" + fn
    return m

# Audio packs (RYU 2026-11-25: "파일의 개수가 만개가 넘어가니 묶음마다 묶어서 개수를 줄여서", same plan as kor-app v2.65 tools/audiopack.js):
# ../audio/p/<code>.bin = 4-byte little-endian header length N, N bytes of JSON [[clip id, offset, length], ...], then the mp3 bytes
# (each slice is the mp3 file byte for byte). A clip used by several bundles is in each of their packs, so opening a bundle needs
# one file; the two 모의고사 bundles (they draw from every Part) only hold clips that have no other home.
# Returns (packs [[code, hash], ...], home {clip id: pack number}). The site and the repository carry only the packs, not the mp3 files.
def audio_packs(data, aud):
    import hashlib, struct, subprocess
    adir = os.path.join(H, "..", "audio"); pdir = os.path.join(adir, "p"); os.makedirs(pdir, exist_ok=True)
    codes = [c for c, x in data["b"].items() if not x.get("info")]
    codes.sort(key=lambda c: 1 if data["b"][c].get("tqk") else 0)
    by = json.loads(subprocess.run(["node", os.path.join(H, "clips.js"), "--by", *codes], capture_output=True, text=True, check=True, cwd="/tmp").stdout)
    packs, home, keep = [], {}, set()
    # reading 14,000 mp3 files from the project folder takes very long: a pack whose clip list did not change is reused without
    # reading anything (audio/packs.json: code -> [hash of the clip list, hash of the pack]); HOTELENG_MP3 = a faster copy of the mp3 folder
    src = mp3_dir()
    cpath = os.path.join(adir, "packs.json"); cache = json.load(open(cpath)) if os.path.exists(cpath) else {}
    for code in codes:
        ids = []
        for v, t in by[code]:
            u = aud.get(v + "|" + t.strip())
            if not u: continue
            i = u.split("/")[-1][:-4]
            if i not in ids and not (data["b"][code].get("tqk") and i in home): ids.append(i)
        if not ids: continue
        fn = os.path.join(pdir, code + ".bin"); keep.add(code + ".bin")
        kh = hashlib.sha1(",".join(ids).encode()).hexdigest()[:12]
        if not (code in cache and cache[code][0] == kh and os.path.exists(fn)):
            table, parts, off = [], [], 0
            for i in ids:
                d = open(os.path.join(src, i + ".mp3"), "rb").read(); table.append([i, off, len(d)]); parts.append(d); off += len(d)
            head = json.dumps(table, separators=(",", ":")).encode()
            buf = struct.pack("<I", len(head)) + head + b"".join(parts)
            open(fn, "wb").write(buf)
            cache[code] = [kh, hashlib.sha1(buf).hexdigest()[:8]]; json.dump(cache, open(cpath, "w"))
            print("pack", code, len(ids), len(buf), flush=True)
        for i in ids: home.setdefault(i, len(packs))
        packs.append([code, cache[code][1]])
    for f in os.listdir(pdir):
        if f.endswith(".bin") and f not in keep: os.remove(os.path.join(pdir, f))
    return packs, home

TAB_JS = '<script>(function(){var n=navigator,t=n.maxTouchPoints>0||"ontouchstart" in window;if((/iPad/.test(n.userAgent)||(/Macintosh/.test(n.userAgent)&&t))||(t&&Math.min(screen.width,screen.height)>=700))document.documentElement.classList.add("tab")})()</script>'
# app screenshots inside the help pages (RYU 2026-11-25): [[shot:name|caption]] in content/m9.py, pictures in src/helpshots/*.webp
# (made by helpshots.js from the built site; "name+" = a wide PC picture). Inlined so the help works offline and in the preview.
def _shots(html):
    def one(m):
        n, cap = m.group(1), m.group(2); wide = n.endswith("+"); n = n.rstrip("+")
        d = base64.b64encode(open(os.path.join(H, "helpshots", n + ".webp"), "rb").read()).decode()
        return '<figure class="hshot%s"><img alt="%s" loading="lazy" src="data:image/webp;base64,%s"><figcaption>%s</figcaption></figure>' % (" wide" if wide else "", cap, d, cap)
    return re.sub(r"\[\[shot:([a-z+]+)\|([^\]]*)\]\]", one, html)
# link preview in KakaoTalk etc. (RYU 2026-11-28): og.jpg made from the intro photo + mascot, copied next to index.html
OG_TAGS = ('<meta property="og:type" content="website"><meta property="og:site_name" content="HotelEng"><meta property="og:url" content="https://hoteleng.pages.dev/">'
  '<meta property="og:title" content="HotelEng · 호텔서비스 영어"><meta property="og:description" content="Hotel Service English · 호텔 현장에서 바로 쓰는 영어, 주제별로 쉽게">'
  '<meta property="og:image" content="https://hoteleng.pages.dev/og.jpg?v=1"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
  '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://hoteleng.pages.dev/og.jpg?v=1">')
def shell(head_extra, body_scripts, n_b):
    # v2.0 (RYU 2026-12-05 "지금까지 작업한 디자인과 마우스 작동 등 모든 사항을 hoteleng에"): the page has PhasaKAO's current shape (kor-app src/body.html),
    # so the shared SpeakWorld / PhasaKAO design (src/kao/*.css, core design.css) fits it: title band with the search inside, 내 학습 cards,
    # tab menu, sticky band, lesson head + settings in one card (#lhead), bottom notes in one box (#fbox).
    return f'''<title>HotelEng · 호텔서비스 영어</title>
<meta name="claude:viewport-fit-sides" content="cover">
{head_extra}
{TAB_JS}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&display=swap">
<link rel="stylesheet" href="fonts/pretendard/pretendard.css?v=1.3.9">
<style>{KAO_CSS}{APP_CSS}{HE_CSS}{KAO_DESIGN}{HE2_CSS}{FAM_CSS}</style>
<script>window.HE_HASH0=location.hash</script>
<div class="wrap" id="app" data-g="K1">
  <header class="top"><svg class="hart" viewBox="120 0 250 124" preserveAspectRatio="xMaxYMax meet" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M120 122h250"/><path d="M188 122V24h82v98M188 24l41-14 41 14M229 10V2M222 4h14"/><path d="M132 122V52h56M270 52h56v70M132 52h-6M326 52h6"/><path d="M218 122v-16a11 11 0 0 1 22 0v16M206 100h46"/><g stroke-width=".9" fill="#fff" fill-opacity=".28"><rect x="196" y="34" width="7" height="9"/><rect x="209" y="34" width="7" height="9"/><rect x="222" y="34" width="7" height="9"/><rect x="235" y="34" width="7" height="9"/><rect x="248" y="34" width="7" height="9"/><rect x="261" y="34" width="7" height="9"/><rect x="196" y="50" width="7" height="9"/><rect x="209" y="50" width="7" height="9"/><rect x="222" y="50" width="7" height="9"/><rect x="235" y="50" width="7" height="9"/><rect x="248" y="50" width="7" height="9"/><rect x="261" y="50" width="7" height="9"/><rect x="196" y="66" width="7" height="9"/><rect x="209" y="66" width="7" height="9"/><rect x="222" y="66" width="7" height="9"/><rect x="235" y="66" width="7" height="9"/><rect x="248" y="66" width="7" height="9"/><rect x="261" y="66" width="7" height="9"/><rect x="196" y="82" width="7" height="9"/><rect x="209" y="82" width="7" height="9"/><rect x="222" y="82" width="7" height="9"/><rect x="235" y="82" width="7" height="9"/><rect x="248" y="82" width="7" height="9"/><rect x="261" y="82" width="7" height="9"/><rect x="196" y="98" width="7" height="9"/><rect x="209" y="98" width="7" height="9"/><rect x="222" y="98" width="7" height="9"/><rect x="235" y="98" width="7" height="9"/><rect x="248" y="98" width="7" height="9"/><rect x="261" y="98" width="7" height="9"/><rect x="140" y="62" width="6" height="8"/><rect x="153" y="62" width="6" height="8"/><rect x="166" y="62" width="6" height="8"/><rect x="284" y="62" width="6" height="8"/><rect x="297" y="62" width="6" height="8"/><rect x="310" y="62" width="6" height="8"/><rect x="140" y="77" width="6" height="8"/><rect x="153" y="77" width="6" height="8"/><rect x="166" y="77" width="6" height="8"/><rect x="284" y="77" width="6" height="8"/><rect x="297" y="77" width="6" height="8"/><rect x="310" y="77" width="6" height="8"/><rect x="140" y="92" width="6" height="8"/><rect x="153" y="92" width="6" height="8"/><rect x="166" y="92" width="6" height="8"/><rect x="284" y="92" width="6" height="8"/><rect x="297" y="92" width="6" height="8"/><rect x="310" y="92" width="6" height="8"/><rect x="140" y="107" width="6" height="8"/><rect x="153" y="107" width="6" height="8"/><rect x="166" y="107" width="6" height="8"/><rect x="284" y="107" width="6" height="8"/><rect x="297" y="107" width="6" height="8"/><rect x="310" y="107" width="6" height="8"/></g><path d="M352 122c0-14 1-26 3-36M355 86c-7-6-15-6-22-2M355 86c-2-8-9-13-17-13M355 86c5-7 12-10 20-8"/></svg>
    <span class="hflag" aria-hidden="true"><img src="img/intro/mascot.png" width="420" height="337" alt=""></span>
    <div class="brand"><span class="eyebrow"><span class="logo lg"><img src="icon-192.png" alt="" width="30" height="30"><span class="lt"><b>HotelEng</b></span></span> <span class="hdsub">기초 회화부터 실무 영어·TOEIC·영어면접까지</span></span><h1 class="ko">호텔서비스 영어</h1></div>
    <div class="stats" id="stats"></div>
    <label class="search" for="q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" type="search" placeholder="영어나 뜻으로 검색 (예: deposit, 보증금)" autocomplete="off"></label>
  </header>
  <div class="mine" id="mine" aria-label="내 학습"></div>
  <div class="svbox" id="svbox"></div>
  <div class="menubox tabbed"><nav class="groups" id="groups" aria-label="대분류"></nav><div class="tabpanel"><nav class="subs" id="subs" role="tablist" aria-label="소분류"></nav><div class="sinfo" id="sinfo"></div></div></div>
  <div class="stick" id="stick" hidden><div class="stin"><div class="strow"><b>HotelEng</b><span id="stickT"></span><button type="button" id="stickQ" aria-label="검색"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button></div><nav class="groups" id="stickG" aria-label="대분류"></nav></div></div>
  <section class="sheet" id="sheet">
    <div id="lhead"><div class="band" id="band"><div class="bandin" id="bandin">
      <div class="dd" id="bsel"><button class="bsel ddb" id="bselBtn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="묶음 고르기"></button><div id="bselList" class="ddl" role="listbox" hidden></div></div>
    </div></div>
    <div class="controls" id="controls">
      <div class="seg" role="group" aria-label="학습 방식">
        <button data-mode="learn" id="m-learn" type="button" aria-pressed="true"><span class="ll">문장연습</span><span class="sl">문장</span><kbd class="kc">S</kbd></button>
        <button data-mode="cards" id="m-cards" type="button" aria-pressed="false"><span class="ll">단어카드</span><span class="sl">단어</span><kbd class="kc">W</kbd></button>
        <button data-mode="quiz" id="m-quiz" type="button" aria-pressed="false"><span class="ll">확인퀴즈</span><span class="sl">퀴즈</span><kbd class="kc">Q</kbd></button>
      </div>
      <div class="opts"><label class="ctl crep"><span>반복<kbd class="kc">1~5</kbd></span><svg class="rpi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg><select id="repSel" class="bsel" aria-label="반복"><option value="1">1회</option><option value="2">2회</option><option value="3">3회</option><option value="4">4회</option><option value="5">5회</option><option value="0">∞</option></select></label>
      <label class="ctl"><span>배속<kbd class="kc">±</kbd></span><select id="rateSel" class="bsel" aria-label="배속"><option value="0.7">×0.7</option><option value="0.8">×0.8</option><option value="0.9">×0.9</option><option value="1">×1.0</option><option value="1.1">×1.1</option><option value="1.2">×1.2</option><option value="1.3">×1.3</option><option value="1.4">×1.4</option><option value="1.5">×1.5</option></select></label></div>
      <div class="rowbtns ctlrep" id="ctlrep"><button class="wrep tbtn" type="button" id="playCont"><span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg></span>연속 재생<kbd class="kc">C</kbd></button><button class="wrep wrepB tbtn" type="button" id="playAll"><span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg></span>묶음 재생<kbd class="kc">G</kbd></button></div>
      <div class="kbinfo" id="kbinfo"><span><kbd class="kc">Space</kbd>일시정지·재개</span><span><kbd class="kc">Esc</kbd>정지</span><span><kbd class="kc">←</kbd>이전 문장</span><span><kbd class="kc">→</kbd>다음 문장</span><span><kbd class="kc">H</kbd>단축키 목록</span><button type="button" class="kbbtn" id="kbBtn" title="키보드 단축키 (H)" aria-label="키보드 단축키"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/></svg><span class="kc">H</span></button></div>
      <div class="class-row" id="classRow" aria-label="가리기">
        <label><input type="checkbox" id="tKo">한국어 뜻 가리기</label>
        <label><input type="checkbox" id="tEn">영어 가리기<span class="lnote"> (통역 연습)</span></label>
        <label><input type="checkbox" id="tSt">직원 대사 가리기<span class="lnote"> (역할극)</span></label></div>
    </div></div>
    <div class="body" id="view"></div>
  </section>
  <div class="player" id="player" hidden><span class="t" id="pt"></span><button id="ppause" type="button"><span class="pico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg></span><span class="bt">일시정지</span></button><button id="pstop" type="button"><span class="pico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/></svg></span><span class="bt">정지</span></button></div>
  <div class="fbox" id="fbox">
    <p class="foot" id="voiceNote">🔊 남자와 여자는 서로 다른 음성으로 들려줍니다. 녹음 파일이 없는 문장은 기기의 영어 음성으로 읽습니다.</p>
    <p class="foot rec hepriv"><svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>학습 기록은 이 기기에만 저장돼요. 앱을 더 좋게 만들려고 이름·이메일 없이 익명 사용 횟수만 보내요.</p>
    <div class="prefs" id="prefs"></div>
    <a class="hmlogo-a" href="http://hotel.jj.ac.kr" target="_blank" rel="noopener">{HMLOGO}</a>
    <p class="ver">HotelEng v{VERSION} · {VDATE} · Copyleft</p>
  </div>
</div>
{body_scripts}'''

VERSION = "2.32.3"
# v2.0 (RYU 2026-12-05): the screen design is PhasaKAO's (kor-app src/core + src/*.css, copied to src/kao/ — the shared SpeakWorld design of
# 2026-11-30 … 2026-12-04: tabs, sticky band, title band, lesson head card, word cards, dialogue card, type scale, hover, …). Same order as kor-app build.js;
# HotelEng's own parts (TOEIC, drills, help, stats, intro) come before core design.css, and src/he2.css (HotelEng adjustments) last.
KAO = lambda n: open(os.path.join(H, "kao", n), encoding="utf8").read()
TAB_K = 1.2
def tab_css(src):   # = kor-app build.js tabCss(): every px font-size in look.css + app.css gets an html.tab copy x1.2 (iPad)
    s = re.sub(r"/\*[\s\S]*?\*/", "", src); out = []; i = 0
    def pre(sel): return ",".join(re.sub(r"^(html|:root)", "html.tab", x) if re.match(r"^(html|:root)\b", x) else "html.tab " + x for x in [y.strip() for y in sel.split(",")] if x)
    def rule(sel, decl):
        m = re.findall(r"font-size:\s*([\d.]+)px", decl)
        if not m: return ""
        v = round(float(m[-1]) * TAB_K, 2); return pre(sel) + "{font-size:" + (str(int(v)) if v == int(v) else str(v)) + "px}"
    def block():
        nonlocal i; r = []
        while i < len(s):
            while i < len(s) and s[i].isspace(): i += 1
            if i >= len(s) or s[i] == "}": i += 1; break
            o = s.find("{", i)
            if o < 0: i = len(s); break
            head = s[i:o].strip(); i = o + 1
            if head.startswith("@media"):
                inner = block()
                if inner: r.append(head + "{" + "".join(inner) + "}")
            elif head.startswith("@"):
                d = 1
                while i < len(s) and d:
                    if s[i] == "{": d += 1
                    elif s[i] == "}": d -= 1
                    i += 1
            else:
                c = s.find("}", i); x = rule(head, s[i:c])
                if x: r.append(x)
                i = c + 1
        return r
    while i < len(s): out += block()
    return "\n/* tablet text (generated) */\nhtml.tab{zoom:1}\n" + "\n".join(out)
_LOOK = KAO("look.css") + "\n" + KAO("app.css")
KAO_CSS = KAO("edge.css") + "\n" + _LOOK + tab_css(_LOOK) + "\n" + KAO("tab.css") + "\n" + KAO("skin.css") + "\n" + KAO("playbar.css")
SKIN_CSS = open(os.path.join(H, "skin_a.css"), encoding="utf8").read()   # design A (RYU 2026-11-24)
# v1.68 HotelEng (RYU 2026-11-27): bottom prefs row, help boxes, stats/survey, intro page
HMLOGO = open(os.path.join(H, "hmlogo.svg"), encoding="utf8").read().strip()   # 호텔경영학과 logo (RYU 2026-11-27)
HE_CSS = open(os.path.join(H, "he.css"), encoding="utf8").read() + open(os.path.join(H, "stats.css"), encoding="utf8").read() + open(os.path.join(H, "intro.css"), encoding="utf8").read() + open(os.path.join(H, "sw.css"), encoding="utf8").read()
# release date in Korea, shown at the bottom as 호텔서비스영어(v1.17) 2026.11.23. (RYU 2026-11-23)
import datetime as _dt
VDATE = (_dt.datetime.utcnow() + _dt.timedelta(hours=9)).strftime("%Y.%m.%d.")
KAO_DESIGN = KAO("design.css")
HE2_CSS = open(os.path.join(H, "he2.css"), encoding="utf8").read()   # v2.0: HotelEng adjustments on top of the shared design
# v2.22.0 (RYU 2026-12-12): SpeakWorld / PhasaKAO v3.115 card family + light from above (kao/fam.css, § = 8 #app ids so it wins), side panels (kao/side.css), then he3.css (HotelEng fixes)
FAM_CSS = KAO("fam.css").replace("§", "html body #app#app#app#app#app#app#app#app") + "\n" + KAO("side.css") + "\n" + open(os.path.join(H, "he3.css"), encoding="utf8").read() + "\n" + open(os.path.join(H, "rec.css"), encoding="utf8").read().replace("§", "html body #app#app#app#app#app#app#app#app")   # rec.css: v2.31.0 녹음하고 비교하기
APP_CSS = open(os.path.join(H, "he_content.css"), encoding="utf8").read()   # v2.0: only HotelEng's own content parts; the screen design is src/kao/ (PhasaKAO / SpeakWorld)


if __name__ == "__main__":
    data, unused = build()
    rd = lambda n: open(os.path.join(H, n), encoding="utf8").read()
    js = f'const HE_VER = "v{VERSION}";\n' + rd("kao/app-config.js") + "\n" + "\n".join(rd("kao/" + f) for f in ("lhead.js", "band.js", "stickmap.js", "align.js", "pband.js", "phone.js", "iph.js")) + "\n" + rd("vol.js") + "\n" + rd("audiopack.js") + "\n" + rd("stats.js") + "\n" + rd("book.js") + "\n" + rd("app.js") + "\n" + rd("rec.js") + "\n" + rd("side.js") + "\n" + rd("dock.js") + "\n" + rd("intro.js") + "\n" + rd("vc.js") + "\n" + rd("kao/ipin.js") + "\n" + rd("kao/stick.js") + "\n" + rd("kao/menu.js") + "\n" + rd("ptr.js")   # v1.68: stats + intro (RYU 2026-11-27)
    nb = sum(1 for b in data["b"].values() if not b.get("info"))
    print("bundles", nb, "class", sum(1 for b in data["b"].values() if not b.get("self")), "unused source words", len(unused))
    # 1) single file preview (artifact)
    aud = {}   # the preview page (artifact) reads with the device voice: all mp3 inlined would pass the 16 MB limit
    for _b in data["b"].values(): voice_pass(_b)
    for _c, _b in data["b"].items(): accent_pass(_c, _b)
    # key-word notes under every sentence (RYU 2026-11-23): written notes first, then words from the word lists
    from gloss import Glosser
    GL = Glosser(data["b"].values())
    def _merge(old, new, lim):
        out = [list(x) for x in (old or [])]; have = {x[0].lower() for x in out}
        for x in new:
            if len(out) >= lim: break
            if x[0].lower() not in have and not any(x[0].lower() in h or h in x[0].lower() for h in have): out.append(x); have.add(x[0].lower())
        return out
    for _b in data["b"].values():
        for w in _b.get("w", []):
            for p in w[4]:
                while len(p) < 5: p.append([])
                p[4] = _merge(p[4], GL.notes(p[0] + " / " + p[2], skip=[w[0]], limit=4), 4)
        for d in _b.get("d", []):
            while len(d) < 4: d.append([])
            d[3] = _merge(d[3], GL.notes(d[1], limit=4), 4)
        for dr in _b.get("dr", []):
            for x in dr[2]:
                while len(x) < 3: x.append([])
                x[2] = _merge(x[2], GL.notes(x[0], limit=4), 4)
    page = shell("", "<script>const DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\nconst AUD=" + json.dumps(aud) + ";\nconst APK=[];\n" + js + "</script>", nb)
    os.makedirs(os.path.join(H, "..", "preview"), exist_ok=True)
    open(os.path.join(H, "..", "preview", "hoteleng_app.html"), "w", encoding="utf8").write(page)
    print("preview", len(page))
    # 2) site for GitHub Pages
    site = os.path.join(H, "..", "site"); os.makedirs(site, exist_ok=True)
    aud2 = audio_map(data, False)
    open(os.path.join(site, "data.js"), "w", encoding="utf8").write("const DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\nconst AUD=" + json.dumps(aud2) + ";\n")
    open(os.path.join(site, "app.js"), "w", encoding="utf8").write(js)
    idx = ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><script>/* RYU 2026-12-05: a link opened inside KakaoTalk\'s in-app browser reopens the same address (path, query, #hash) in Safari/Chrome via KakaoTalk\'s kakaotalk://web/openExternal (same as SpeakWorld v1.88.0). The outside browser has no KAKAOTALK in its user agent, so it never loops; kt-ext (per in-app window) stops a second try after reloads  The KakaoTalk preview reader (UA "...kakaotalk-scrap...") must never be sent away, or the link loses its thumbnail: match upper-case KAKAOTALK only and skip scrap/bot UAs (RYU 2026-12-05).*/(function(){try{var u=navigator.userAgent;if(/KAKAOTALK/.test(u)&&!/scrap|bot|externalhit|preview/i.test(u)&&!sessionStorage.getItem("kt-ext")){sessionStorage.setItem("kt-ext","1");location.href="kakaotalk://web/openExternal?url="+encodeURIComponent(location.href)}}catch(e){}})()</script><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><script>/* (RYU 2026-12-06 "폰에서 검색 누르면 글자가 커지면서 앱이 화면 밖으로"): iPhone/iPad Safari zooms in on any input/select/textarea under 16px and stays zoomed. maximum-scale=1 stops that focus zoom; since iOS 10 it no longer blocks pinch zoom. iOS/iPadOS only (Android Chrome would block pinch zoom). Same as SpeakWorld v1.90.0. */(function(){var u=navigator.userAgent;if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)){var m=document.querySelector("meta[name=viewport]");if(m)m.content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"}})()</script>' + "<script>" + open(os.path.join(H, "kao", "ipd.js"), encoding="utf8").read().strip() + "</script>"
           + shell(OG_TAGS, f'<script src="data.js?v={VERSION}"></script><script src="app.js?v={VERSION}"></script>', nb).replace("<title>", "<title>", 1) + "</body></html>")
    idx = idx.replace('<meta name="claude:viewport-fit-sides" content="cover">', '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">'
                      '<meta name="theme-color" content="#17507a"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="HotelEng">')
    open(os.path.join(site, "index.html"), "w", encoding="utf8").write(idx)
    # PWA: service worker (app files + mp3 kept for offline use) and manifest, like lao-app (RYU 2026-11-23)
    os.makedirs(os.path.join(site, "img"), exist_ok=True); shutil.copy(os.path.join(H, "qr.svg"), os.path.join(site, "img", "qr.svg")); shutil.copy(os.path.join(H, "og.jpg"), os.path.join(site, "og.jpg"))   # intro QR (v1.68)
    os.makedirs(os.path.join(site, "img", "vc", "ans"), exist_ok=True)
    for _f in os.listdir(os.path.join(H, "vcans")): shutil.copy(os.path.join(H, "vcans", _f), os.path.join(site, "img", "vc", "ans", _f))   # v2.22.0 voice-command answers (child voice, = PhasaKAO img/ele/ans)
    shutil.copytree(os.path.join(os.path.dirname(H), "fonts"), os.path.join(site, "fonts"), dirs_exist_ok=True)   # v2.26.0 RYU 2026-12-13: Hangul + Latin body font = Pretendard (= SpeakWorld v1.169.0), repo-root fonts/pretendard
    os.makedirs(os.path.join(site, "lib"), exist_ok=True); shutil.copy(os.path.join(H, "lib", "qrcode.js"), os.path.join(site, "lib", "qrcode.js"))   # v2.22.0 기기 연결 QR (qrcode-generator 2.0.4 MIT, loaded only when the sheet opens)
    os.makedirs(os.path.join(site, "img", "intro"), exist_ok=True)
    for _d in ("hero", "stick"):   # v2.0: title-band world map (Korea pin) and the sticky band side maps (kor-app tools/hero-map.mjs, stick-map.mjs with code "he")
        os.makedirs(os.path.join(site, "img", _d), exist_ok=True)
        for _f in os.listdir(os.path.join(H, "kao", "img", _d)): shutil.copy(os.path.join(H, "kao", "img", _d, _f), os.path.join(site, "img", _d, _f))
    for _f in os.listdir(os.path.join(H, "introimg")): shutil.copy(os.path.join(H, "introimg", _f), os.path.join(site, "img", "intro", _f))   # RYU's intro photos
    open(os.path.join(site, "sw.js"), "w", encoding="utf8").write(open(os.path.join(H, "sw.js"), encoding="utf8").read().replace("__VER__", VERSION))
    json.dump({"name": "HotelEng · 호텔서비스 영어", "short_name": "HotelEng", "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#eef2f6", "theme_color": "#17507a",
               "icons": [{"src": f"icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": "any"} for n in (180, 192, 512)]},
              open(os.path.join(site, "manifest.webmanifest"), "w", encoding="utf8"), ensure_ascii=False)
    # audio packs: clips.js reads the site just written, then data.js is written again with AUD = clip id + "." + home pack
    if not aud2:   # no mp3 source (audio/mp3.tar or HOTELENG_MP3): stop here, or audio_packs would delete every audio/p/*.bin (2026-11-28)
        sys.exit("STOP: mp3 원본이 없습니다. audio/mp3.tar 를 넣거나 HOTELENG_MP3=<mp3 폴더> 로 다시 실행하세요. site/ 는 음성 없이 만들어졌으니 배포하지 마세요.")
    packs, home = audio_packs(data, aud2)
    aud3 = {k: u.split("/")[-1][:-4] + "." + str(home[u.split("/")[-1][:-4]]) for k, u in aud2.items() if u.split("/")[-1][:-4] in home}
    open(os.path.join(site, "data.js"), "w", encoding="utf8").write("const DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\nconst AUD=" + json.dumps(aud3, ensure_ascii=False, separators=(",", ":")) + ";\nconst APK=" + json.dumps(packs, separators=(",", ":")) + ";\n")
    print("site audio clips", len(aud3), "of", len(aud2), "packs", len(packs), "MB", round(sum(os.path.getsize(os.path.join(H, "..", "audio", "p", c + ".bin")) for c, _ in packs) / 1e6, 1))
