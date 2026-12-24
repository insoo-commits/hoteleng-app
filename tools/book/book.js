/* 교재 PDF (textbook PDF) for HotelEng — one book (HTML, printed by make.js) per 소분류 (sub, e.g. "3-02" 프런트 · 체크인).
     load(root)        → DATA from the built root data.js
     plan(DATA)        → [{code: "3-02", menu, name, title: "프런트 · 체크인", codes: ["3-02-01", …]}] in menu order
                         (도움말, TOEIC 모의고사 and bundles with only info / mk are left out; a sub with no bundle left has no book)
     html(DATA, sub)   → the whole book as one HTML string. Nothing in it depends on the day (no date), so the same data
                         always gives the same HTML: make.js hashes it to see whether a book has to be printed again.
   Fonts: Noto Sans (Latin, IPA) + Noto Sans KR from Google Fonts; the app's own Pretendard (fonts/pretendard/, served by make.js
   as http://book.local/…) is the stand-in when Google Fonts cannot be reached. QR codes: lib/qrcode.js (pure JS). */
"use strict";
const fs = require("fs"), path = require("path");
const HERE = __dirname, ROOT = path.join(HERE, "../..");
const SITE = "hoteleng.pages.dev", url = code => "https://" + SITE + "/#" + code;
const SKIP_MENU = ["도움말"], SKIP_SUB = ["모의고사"];
const WHO = {G: "손님", S: "직원", A: "A", B: "B", I: "면접관", C: "지원자"};
const LV = {"하": "초급", "중": "중급", "상": "실무"};
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const p2 = n => String(n).padStart(2, "0");

/* guests' country flags (as the app, RYU 2026-12-24): the country is the voice key's suffix ("m-gb", "f-au" …);
   a guest (G) with a plain voice in menus 2–6 (the hotel menus) shows the US flag. Copied from src/app.js FLAG_SVG. */
const FLAG = {
  us: '<rect width="21" height="14" fill="#fff"/><path d="M0 0h21v1.08H0zm0 2.15h21v1.08H0zm0 2.15h21v1.08H0zm0 2.15h21v1.08H0zm0 2.15h21v1.08H0zm0 2.15h21v1.08H0zm0 2.15h21V14H0z" fill="#b22234"/><rect width="9" height="7.5" fill="#3c3b6e"/>',
  gb: '<rect width="21" height="14" fill="#012169"/><path d="M0 0l21 14M21 0L0 14" stroke="#fff" stroke-width="2.8"/><path d="M0 0l21 14M21 0L0 14" stroke="#c8102e" stroke-width="1"/><path d="M10.5 0v14M0 7h21" stroke="#fff" stroke-width="4.2"/><path d="M10.5 0v14M0 7h21" stroke="#c8102e" stroke-width="2.4"/>',
  au: '<rect width="21" height="14" fill="#012169"/><g transform="scale(.5)"><path d="M0 0l21 14M21 0L0 14" stroke="#fff" stroke-width="2.8"/><path d="M10.5 0v14M0 7h21" stroke="#fff" stroke-width="4.2"/><path d="M10.5 0v14M0 7h21" stroke="#c8102e" stroke-width="2.4"/></g><g fill="#fff"><circle cx="5.3" cy="10.6" r="1.4"/><circle cx="16" cy="3" r=".8"/><circle cx="18.2" cy="6.2" r=".8"/><circle cx="16" cy="11.4" r=".9"/><circle cx="13.8" cy="6.8" r=".7"/></g>',
  in: '<rect width="21" height="14" fill="#fff"/><rect width="21" height="4.67" fill="#ff9933"/><rect y="9.33" width="21" height="4.67" fill="#138808"/><circle cx="10.5" cy="7" r="1.8" fill="none" stroke="#000080" stroke-width=".6"/>',
  sg: '<rect width="21" height="14" fill="#fff"/><rect width="21" height="7" fill="#ef3340"/><circle cx="5" cy="3.5" r="2.3" fill="#fff"/><circle cx="5.9" cy="3.5" r="2.1" fill="#ef3340"/><g fill="#fff"><circle cx="7.4" cy="2" r=".45"/><circle cx="9" cy="2.6" r=".45"/><circle cx="8.6" cy="4.3" r=".45"/><circle cx="6.9" cy="4.5" r=".45"/><circle cx="6.5" cy="3" r=".45"/></g>',
  ph: '<rect width="21" height="7" fill="#0038a8"/><rect y="7" width="21" height="7" fill="#ce1126"/><path d="M0 0l12 7-12 7z" fill="#fff"/><circle cx="4" cy="7" r="1.5" fill="#fcd116"/>',
  ca: '<rect width="21" height="14" fill="#fff"/><rect width="5.25" height="14" fill="#d52b1e"/><rect x="15.75" width="5.25" height="14" fill="#d52b1e"/><path d="M10.5 3l.9 1.8 1.2-.5-.4 2.5 1.4-1 .4.9 1.3-.2-.6 1.5.6.4-2.6 1.6.2.8h-2.1v1.7h-.6V10.9H8.1l.2-.8-2.6-1.6.6-.4-.6-1.5 1.3.2.4-.9 1.4 1-.4-2.5 1.2.5z" fill="#d52b1e"/>',
  ie: '<rect width="7" height="14" fill="#169b62"/><rect x="7" width="7" height="14" fill="#fff"/><rect x="14" width="7" height="14" fill="#ff883e"/>'
};
const FLAG_NAME = {us: "미국", gb: "영국", au: "호주", in: "인도", sg: "싱가포르", ph: "필리핀", ca: "캐나다", ie: "아일랜드"};
const MALE = new Set(["G", "A", "I"]);
const vOf = (b, who) => (b.vo && b.vo[who]) || (MALE.has(who) ? "m" : "f");
const flagOf = (v, who, code) => { const k = String(v || "").split("-")[1] || (who === "G" && +code.split("-")[0] >= 2 && +code.split("-")[0] <= 6 ? "us" : ""); return FLAG[k] ? k : ""; };
const label = (t, fk) => `<span class="lb">${esc(t)}${fk ? `<span class="fl" title="${FLAG_NAME[fk]} 영어"><svg viewBox="0 0 21 14">${FLAG[fk]}</svg></span>` : ""}</span>`;

/* QR code as a small <svg> (one path, rows of dark modules), from lib/qrcode.js (Kazuhiko Arase, MIT) */
let QRLIB = null;
function qr(text){
  QRLIB = QRLIB || require(path.join(ROOT, "lib/qrcode.js"));
  const q = QRLIB(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++){ if (!q.isDark(r, c)) continue; let e = c; while (e + 1 < n && q.isDark(r, e + 1)) e++; d += `M${c} ${r}h${e - c + 1}v1h-${e - c + 1}z`; c = e; }
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="#16202C"/></svg>`;
}

function load(root){
  const s = fs.readFileSync(path.join(root || ROOT, "data.js"), "utf8");
  return new Function(s + "\n;return DATA;")();
}
function plan(DATA){
  const out = [];
  DATA.g.forEach((g, i) => {
    if (SKIP_MENU.includes(g[0])) return;
    g[1].forEach((sb, j) => {
      if (SKIP_SUB.includes(sb[0])) return;
      const codes = sb[1].filter(c => { const b = DATA.b[c]; return b && !b.info && !b.mk; });
      if (codes.length) out.push({code: (i + 1) + "-" + p2(j + 1), menu: g[0], name: sb[0], title: g[0] + " · " + sb[0], codes});
    });
  });
  return out;
}

/* the headword marked in an example sentence (as the app's hw(), simpler: the word or its first form, any case) */
function mark(sent, word){
  const w = String(word).replace(/\(.*?\)|~|…/g, " ").trim().split(/\s*\/\s*/)[0].trim();
  const e = esc(sent); if (!w) return e;
  const re = new RegExp("\\b(" + esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(\\w*)", "i");
  return re.test(e) ? e.replace(re, "<mark>$1$2</mark>") : e;
}
const qaText = t => esc(t).replace(/(?:&quot;|“)([^"”&]+?)(?:&quot;|”)/g, "‘<b>$1</b>’");
const gloss = g => g && g.length ? `<div class="gl">${g.map(x => `<span><b class="en">${esc(x[0])}</b> ${esc(x[1])}</span>`).join("")}</div>` : "";
const sec = (title, en, body) => body ? `<section class="s"><h3><span class="ko">${esc(title)}</span><small>${en}</small></h3>${body}</section>` : "";
const isLis = p => /^Part [1-4]/.test(p);
const opts = (q, one) => `<div class="op en${one ? " one" : q[2].length === 3 ? " o3" : ""}">${q[2].map((c, j) => `<span><b>(${"ABCD"[j]})</b>${esc(c)}</span>`).join("")}</div>`;

function bundle(DATA, code, i){
  const b = DATA.b[code], L = "ABCD", len = a => Array.isArray(a) && a.length;
  const parts = {
    d: () => sec(b.dt || "대화", "Dialogue", len(b.d) ? `<table class="dl">${b.d.map(d => `<tr><td class="who ko">${label((b.dn && b.dn[d[0]]) || WHO[d[0]] || d[0], flagOf(vOf(b, d[0]), d[0], code))}</td><td class="e en">${esc(d[1])}</td><td class="k ko">${esc(d[2])}${gloss(d[3])}</td></tr>`).join("")}</table>` : ""),
    w: () => sec(b.wt || "단어와 예문", "Words", len(b.w) ? b.w.map((w, wi) => {
      const wl = b.wl || ["손님", "직원"], ww = b.ww || ["G", "S"];
      const rows = (w[4] || []).map((p, n) => { const pv = (b.pv && b.pv[wi + "." + n]) || [vOf(b, ww[0]), vOf(b, ww[1])];
        const R = b.wr && b.wr[wi] && b.wr[wi][n];   // 직장생활: who says each sentence (2026-12-24)
        const one = (k, s, t, cls) => `<div class="who ko ${cls}">${label(R ? R[k] : wl[k], flagOf(pv[k], ww[k], code))}</div><div><div class="e en">${b.nohw ? esc(s) : mark(s, w[0])}</div><div class="k ko">${esc(t)}</div></div>`;
        return `<div class="px">${one(0, p[0], p[1], "s1")}${one(1, p[2], p[3], "s2")}</div>`; }).join("");
      return `<div class="w"><div class="wh"><b class="en">${esc(w[0])}</b>${w[1] ? `<span class="ip en">${esc(w[1])}</span>` : ""}<span class="mn ko">${esc(w[2])}</span>${w[3] ? `<span class="lv ko">${esc(LV[w[3]] || w[3])}</span>` : ""}</div>${rows}</div>`; }).join("") : ""),
    dr: () => sec(b.drt || "바꿔 말하기", "Patterns", len(b.dr) ? b.dr.map(d => `<div class="dr"><p class="en">${esc(d[0])}<span class="ko">${esc(d[1])}</span></p><ol>${(d[2] || []).map(s => `<li><span class="en">${esc(s[0])}</span><span class="k ko">${esc(s[1])}</span></li>`).join("")}</ol></div>`).join("") : ""),
    sm: () => sec("정리", "Summary", b.sm && b.sm.length ? `<div class="sm ko">${[].concat(b.sm).map(t => `<p>${esc(t)}</p>`).join("")}</div>` : ""),
    qa: () => sec("확인 문제", "Check", len(b.qa) ? `<ol class="qa">${b.qa.map((q, n) => `<li><i>${n + 1}</i><span class="ko">${qaText(q[0])}</span><u></u></li>`).join("")}</ol>` : ""),
    tq: () => { if (!len(b.tq)) return "";
      const lis = b.tq.some(q => isLis(q[0]));
      return sec(b.tqt || "TOEIC 연계", "TOEIC", (lis ? `<p class="tnote ko">듣기 문제(Part 1–4)는 QR 코드로 앱에서 들어 보세요. 스크립트는 뒤의 ‘정답과 해설’에 있습니다.</p>` : "") + b.tq.map((q, n) => {
        const p1 = /^Part 1/.test(q[0]), pic = p1 && DATA.pics && DATA.pics[q[1]], long = q[2].some(c => c.length > 34);
        return `<div class="tq"><div class="h"><i>${n + 1}</i><small class="ko">${esc(q[0])}</small></div>` +
          (p1 ? `<div class="p1">${pic ? `<div class="tp">${pic}</div>` : ""}<div><p class="ds ko">${esc(q[1] || "")}</p>${opts(q, true)}</div></div>` : (q[1] ? `<p class="qq en">${esc(q[1])}</p>` : "") + opts(q, long)) + `</div>`; }).join("")); }
  };
  const order = (b.ord || ["d", "w", "dr", "sm", "qa", "tq"]).filter(k => parts[k]);
  /* 정답과 해설 at the end of the bundle: check questions, then TOEIC (answer, explanation, script) */
  const qaA = len(b.qa) && order.includes("qa") ? `<h4 class="ko">확인 문제</h4><div class="qal">${b.qa.map((q, n) => `<span><i>${n + 1}</i>${esc(q[1])}</span>`).join("")}</div>` : "";
  const tqA = len(b.tq) && order.includes("tq") ? `<h4 class="ko">${esc(b.tqt || "TOEIC 연계")}</h4><ol class="ta">${b.tq.map((q, n) => `<li><i>${n + 1}</i><b>(${L[q[3]]})</b> <span class="ko">${esc(q[4] || "")}</span>${q[5] ? `<div class="sc en">${esc(q[5])}</div>` : ""}</li>`).join("")}</ol>` : "";
  const an = qaA || tqA ? `<section class="an"><h3 class="ko">정답과 해설</h3>${qaA}${tqA}</section>` : "";
  const pic = b.sc && DATA.sc && DATA.sc[b.sc];
  return `<section class="bu b${i}" id="n${i}"><header><div class="hh"><span class="num">${esc(code)}</span><h2 class="ko">${esc(b.t)}</h2>${b.en ? `<p class="ent en">${esc(b.en)}</p>` : ""}</div>${pic ? `<div class="thumb">${pic}</div>` : ""}<div class="q">${qr(url(code))}<span class="ko">앱에서 듣기</span></div></header>` +
    (b.i ? `<p class="in ko">${esc(b.i)}</p>` : "") +
    (len(b.tp) ? `<aside class="tips"><b class="ko">학습 포인트</b><ul>${b.tp.map(t => `<li class="ko">${esc(t)}</li>`).join("")}</ul></aside>` : "") +
    order.map(k => parts[k]()).join("") + an + `</section>`;
}

function html(DATA, sub){
  const css = fs.readFileSync(path.join(HERE, "book.css"), "utf8");
  const ICON = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "icon-192.png")).toString("base64");
  const js = s => JSON.stringify(String(s));
  const BOX = 'font:500 7.8pt "Noto Sans KR",Pretendard,sans-serif;color:#55657A;', RULE = "border-bottom:.6pt solid #C3CFDB;padding-bottom:1.4mm;vertical-align:bottom;margin-bottom:4mm;";
  const col = {m: "#17507A", soft: "#EDF3F8", dark: "#0E3654", line: "#C9D8E6", acc: "#C55A11"};
  /* page head: app · menu · sub on the left, the bundle on the right; foot: site and page number. No date anywhere. */
  const pages = `:root{--m:${col.m};--soft:${col.soft};--dark:${col.dark};--line:${col.line};--acc:${col.acc}}` +
    `@page{size:A4;margin:22mm 16mm 18mm;@bottom-left{content:${js(SITE)};${BOX}}@bottom-right{content:counter(page);font:700 9pt "Noto Sans",sans-serif;color:${col.m}}}` +
    `@page cover{margin:16mm 16mm 16mm;@bottom-left{content:none}@bottom-right{content:none}}` +
    sub.codes.map((c, i) => `@page b${i}{@top-left{content:${js("HotelEng  ·  " + sub.title)};${BOX}${RULE}}@top-right{content:${js(c + "  " + DATA.b[c].t)};${BOX}${RULE}}}.b${i}{page:b${i}}`).join("");
  const first = sub.codes.map(c => DATA.b[c]).find(b => b.sc && DATA.sc && DATA.sc[b.sc]);
  const cover = `<section class="cv"><div class="brand"><img src="${ICON}" alt=""><b class="en">HotelEng</b><span class="ko">호텔서비스 영어</span><em class="ko">${p2(sub.code.split("-")[0])} ${esc(sub.menu)}</em></div>` +
    `<div class="no">${esc(sub.code)}</div><h1 class="ko">${esc(sub.name)}</h1><p class="sub ko">${esc(sub.menu)} · ${sub.codes.length}개 묶음</p>` +
    `<div class="pq">${first ? `<div class="pic">${DATA.sc[first.sc]}</div>` : ""}<div class="qrb">${qr(url(sub.codes[0]))}<span>${SITE}</span></div></div>` +
    `<nav>${sub.codes.map((c, i) => `<a href="#n${i}"><i>${esc(c)}</i><span class="ko">${esc(DATA.b[c].t)}</span><em class="en">${esc(DATA.b[c].en || "")}</em><u></u><b data-p="n${i}"></b></a>`).join("")}</nav>` +
    `<div class="foot ko"><span>묶음마다 QR 코드를 찍으면 앱에서 그 묶음을 열어 소리를 들을 수 있습니다.</span><span class="en">${SITE}</span></div></section>`;
  const body = sub.codes.map((c, i) => bundle(DATA, c, i)).join("");
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc("HotelEng " + sub.code + " " + sub.title)}</title>` +
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&amp;family=Noto+Sans+KR:wght@400;500;600;700&amp;display=block">` +
    `<link rel="stylesheet" href="http://book.local/fonts/pretendard/pretendard.css"><style>${pages}${css}</style></head><body>${cover}${body}</body></html>`;
}
module.exports = {load, plan, html, url, SITE};
