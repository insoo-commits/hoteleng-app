# 10 직장생활 (menu 9 on screen, after 영어면접) — workplace English with colleagues and managers at an overseas hotel (RYU 2026-12-24).
# A / B = colleagues (A male voice, B female voice). Content in boost_w1.py / boost_w2.py.
from boost import bundles
SUBS = []
for b in bundles("m10"):
    sub = b.pop("sub")
    s = next((s for s in SUBS if s["n"] == sub), None)
    if s is None: s = {"n": sub, "b": []}; SUBS.append(s)
    s["b"].append(b)
# who says each sentence of the word examples, and which one the learner records (RYU 2026-12-24): b["wr"][word][pair] = [role 1, role 2, me 0|1]
from boost_m10_roles import ROLES
for s in SUBS:
    for b in s["b"]:
        R = ROLES[b["t"]]
        b["wr"] = [R[w[0]] for w in b["w"]]
# short Korean job titles for the role labels (RYU 2026-12-24 "슈퍼바이저가 글자를 많이 차지하는데, 팀장 과장 등"):
# manager = 팀장, supervisor = 과장, duty manager = 당직팀장, front desk agent = 프런트 …
TITLE = [("프런트 오피스 매니저", "프런트 팀장"), ("하우스키핑 슈퍼바이저", "객실과장"), ("하우스키핑 감독", "객실과장"), ("당직 매니저", "당직팀장"),
         ("프런트 매니저", "프런트 팀장"), ("연회 매니저", "연회 팀장"), ("객실부 매니저", "객실 팀장"), ("슈퍼바이저", "과장"), ("매니저", "팀장"),
         ("프런트 직원", "프런트"), ("룸어텐던트", "객실직원"), ("하우스키핑", "객실팀"), ("벨 데스크", "벨데스크"), ("신입 직원", "신입")]
def _short(x):
    for a, b in TITLE:
        if a in x: return x.replace(a, b)
    return x
for s in SUBS:
    for b in s["b"]:
        b["wr"] = [[[_short(p[0]), _short(p[1]), p[2]] for p in w] for w in b["wr"]]
        if b.get("dn"): b["dn"] = {k: _short(v) for k, v in b["dn"].items()}
