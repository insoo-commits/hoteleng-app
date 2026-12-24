# 10 직장생활 (menu 9 on screen, after 영어면접) — workplace English with colleagues and managers at an overseas hotel (RYU 2026-12-24).
# A / B = colleagues (A male voice, B female voice). Content in boost_w1.py / boost_w2.py.
from boost import bundles
SUBS = []
for b in bundles("m10"):
    sub = b.pop("sub")
    s = next((s for s in SUBS if s["n"] == sub), None)
    if s is None: s = {"n": sub, "b": []}; SUBS.append(s)
    s["b"].append(b)
