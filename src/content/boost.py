# 해외취업 보강 (RYU 2026-12-24): new class bundles kept in boost_*.py, each {"menu": "m3", "sub": "체크인", ...bundle}.
# add(SUBS, "m3") puts them after the existing class bundles of their sub (the self-study bundles come after them, as before).
import importlib
FILES = ["boost_hb", "boost_fo", "boost_rf", "boost_wc", "boost_cp", "boost_w1", "boost_w2"]
def bundles(menu):
    out = []
    for f in FILES:
        for b in importlib.import_module(f).BUNDLES:
            if b["menu"] == menu:
                b = dict(b); b.pop("menu"); out.append(b)
    return out
def add(SUBS, menu):
    for b in bundles(menu):
        sub = b.pop("sub")
        s = next((s for s in SUBS if s["n"] == sub), None)
        if s is None: raise SystemExit(f"boost: no sub {sub!r} in {menu}")
        s["b"].append(b)
