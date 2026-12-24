/* ---------- 교재 PDF (textbook PDF) for HotelEng, as JeyCampus (RYU 2026-12-24).
   The PDFs: one per 소분류 (sub), book/<sub>.pdf, made by tools/book/make.js in GitHub Actions (.github/workflows/textbook-pdf.yml)
   whenever data.js changes. book/index.json lists them: {v, subs: {"3-02": {t: "프런트 · 체크인", p: pages, b: bytes, h: hash, at: {bundle: first page}}}}.
   Plain script, no imports. window.HE_BOOK:
     button(code) → a "PDF" button for the bundle's head, or null when its sub has no book. Before the list has come it gives a hidden
                    button that shows itself (or goes away) when the list arrives. A click opens a small card:
                    이 묶음만 (its pages cut out of the sub's PDF here, with lib/pdf-lib.min.js loaded only then) · 소분류 전체 (N쪽).
     shelf()      → an element listing every book by menu (filled when the list arrives).
     ready()      → Promise of the list (null offline / none).
   The list is fetched once (cache: no-cache). sw.js must not cache book/*.pdf. */
(() => {
const IDX = "book/index.json", LIB = "lib/pdf-lib.min.js?v=1.17.1";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11.5v6M9.5 15l2.5 2.5 2.5-2.5"/></svg>',
  DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>';
const CSS = `.hebk-btn{display:inline-flex;align-items:center;gap:4px;height:30px;padding:0 10px;border:1px solid var(--line,#c9d8e6);border-radius:15px;background:var(--card,#fff);color:var(--ac,#17507a);font-family:inherit;font-size:12.5px;font-weight:600;line-height:1;cursor:pointer;vertical-align:middle}
.hebk-btn svg,.hebk-pop svg,.hebk-shelf svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}
.hebk-btn[hidden]{display:none}.hebk-btn:hover{background:var(--soft,#edf3f8)}
.hebk-pop{position:fixed;z-index:9999;background:var(--card,#fff);color:var(--tx,#16202c);border:1px solid var(--line,#c9d8e6);border-radius:14px;box-shadow:0 10px 32px rgba(10,30,50,.2);padding:6px;font-size:14px}
.hebk-pop h4{margin:6px 10px 4px;font-size:12px;color:var(--mu,#55657a);font-weight:600}
.hebk-r{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;border-radius:10px;padding:10px;color:inherit;font:inherit;cursor:pointer}
.hebk-r:hover,.hebk-r:focus-visible{background:var(--soft,#edf3f8)}.hebk-r .t{flex:1;min-width:0}.hebk-r b{display:block;font-weight:600}.hebk-r small{display:block;color:var(--mu,#55657a);font-size:12px;margin-top:2px}
.hebk-r .d{color:var(--ac,#17507a)}.hebk-m{margin:4px 10px 6px;font-size:12.5px;color:var(--mu,#55657a)}
@media (max-width:600px){.hebk-pop{left:8px!important;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));top:auto!important;width:auto!important;border-radius:16px}}
.hebk-shelf p.hebk-n{color:var(--mu,#55657a);font-size:13.5px;margin:4px 0 10px}
.hebk-shelf .g{margin:12px 0 4px;font-weight:700;font-size:14px}
.hebk-shelf a{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid var(--line,#c9d8e6);border-radius:11px;margin:6px 0;color:inherit;text-decoration:none;background:var(--card,#fff)}
.hebk-shelf a i{font-style:normal;font-weight:700;color:var(--ac,#17507a);min-width:38px;font-size:13px}.hebk-shelf a .t{flex:1;min-width:0}.hebk-shelf a small{display:block;color:var(--mu,#55657a);font-size:12px}.hebk-shelf a svg{color:var(--ac,#17507a)}`;
let BI = null, P = null, POP = null, LIBP = null, CSSON = false;
const css = () => { if (CSSON) return; CSSON = true; const s = document.createElement("style"); s.id = "hebk-css"; s.textContent = CSS; document.head.append(s); };
const ready = () => P || (P = fetch(IDX, {cache: "no-cache"}).then(r => r.ok ? r.json() : null).then(j => (BI = j && j.subs && Object.keys(j.subs).length ? j.subs : null))
  .catch(() => { P = null; return null; }));
const subOf = code => String(code).split("-").slice(0, 2).join("-");
const mb = b => b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
const href = sb => "book/" + sb + ".pdf?h=" + BI[sb].h;
const fname = (no, t) => ("HotelEng " + no + " " + String(t).replace(/\s*·\s*/g, " ")).replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() + ".pdf";
const btitle = code => { try { return DATA.b[code].t; } catch (e) { return ""; } };   // DATA: the app's data.js, when there
/* the pages of one bundle inside its sub's book: [first, last] (1-based), or null */
function span(code){ const b = BI && BI[subOf(code)]; if (!b || !b.at || !b.at[code]) return null;
  const ks = Object.keys(b.at), i = ks.indexOf(code), a = b.at[code], z = i + 1 < ks.length ? b.at[ks[i + 1]] - 1 : b.p; return z >= a ? [a, z] : null; }

function button(code){
  css(); const sb = subOf(code); if (BI && !BI[sb]) return null;
  const b = document.createElement("button"); b.type = "button"; b.className = "hebk-btn"; b.title = "교재 PDF"; b.setAttribute("aria-label", "교재 PDF");
  b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.innerHTML = ICO + "<span>PDF</span>";
  b.addEventListener("click", e => { e.stopPropagation(); if (POP && POP._btn === b) shut(); else openPop(b, code); });
  if (!BI){ b.hidden = true; ready().then(x => { if (x && x[sb]) b.hidden = false; else b.remove(); }); }
  return b;
}
function shut(){ if (!POP) return; if (POP._btn) POP._btn.setAttribute("aria-expanded", "false"); POP.remove(); POP = null; }
function openPop(btn, code){
  shut(); const sb = subOf(code), bk = BI && BI[sb]; if (!bk) return;
  const sp = span(code), t = btitle(code), n = Object.keys(bk.at || {}).length;
  const row = (k, a, s) => `<button type="button" class="hebk-r" data-k="${k}"><span class="t"><b>${esc(a)}</b><small>${esc(s)}</small></span><span class="d">${DL}</span></button>`;
  const m = document.createElement("div"); m.className = "hebk-pop"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "교재 PDF");
  m.innerHTML = `<h4>교재 PDF</h4>` + (sp ? row("one", "이 묶음만", code + (t ? " " + t : "") + " · " + (sp[1] - sp[0] + 1) + "쪽") : "") +
    row("all", "소분류 전체 (" + bk.p + "쪽)", sb + " " + bk.t + " · " + n + "개 묶음 · " + mb(bk.b)) + `<p class="hebk-m" role="status" hidden></p>`;
  document.body.append(m); POP = m; m._btn = btn; btn.setAttribute("aria-expanded", "true");
  /* under the button, right edges lined up (rects are zoomed when html/body has zoom, left/top are not) */
  const de = document.documentElement, z = (+getComputedStyle(de).zoom || 1) * (+getComputedStyle(document.body).zoom || 1);
  const r = btn.getBoundingClientRect(), vw = innerWidth / z, w = Math.min(340, vw - 16);
  m.style.width = w + "px"; m.style.left = Math.max(8, Math.min(r.right / z, vw - 8) - w) + "px"; m.style.top = (r.bottom / z + 6) + "px";
  m.addEventListener("click", e => { const x = e.target.closest("[data-k]"); if (!x) return; e.stopPropagation();
    if (x.dataset.k === "all"){ give(href(sb), fname(sb, bk.t)); shut(); } else cut(code, sb, sp, fname(code, t || bk.t), m); });
  const f = m.querySelector(".hebk-r"); if (f) try { f.focus({preventScroll: true}); } catch (e) {}
}
function give(u, name){ const a = document.createElement("a"); a.href = u; a.download = name; a.rel = "noopener"; document.body.append(a); a.click(); setTimeout(() => a.remove(), 0); }
const lib = () => LIBP || (LIBP = new Promise((ok, no) => { if (window.PDFLib) return ok(); const s = document.createElement("script"); s.src = LIB; s.onload = () => ok(); s.onerror = () => { LIBP = null; no(new Error("lib")); }; document.head.append(s); }));
function cut(code, sb, sp, name, m){
  const msg = m.querySelector(".hebk-m"), say = t => { if (msg && msg.isConnected){ msg.hidden = !t; msg.textContent = t; } };
  if (m.dataset.busy) return; m.dataset.busy = 1; say("PDF를 만들고 있어요…");
  Promise.all([lib(), fetch(href(sb)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })]).then(async ([, buf]) => {
    const src = await PDFLib.PDFDocument.load(buf), out = await PDFLib.PDFDocument.create(), idx = [];
    for (let i = sp[0]; i <= Math.min(sp[1], src.getPageCount()); i++) idx.push(i - 1);
    (await out.copyPages(src, idx)).forEach(p => out.addPage(p)); out.setTitle(name.replace(/\.pdf$/, "")); out.setCreator("HotelEng");
    const u = URL.createObjectURL(new Blob([await out.save()], {type: "application/pdf"})); give(u, name); setTimeout(() => URL.revokeObjectURL(u), 60000); if (POP === m) shut(); })
  .catch(() => { delete m.dataset.busy; say("PDF를 받지 못했어요. 인터넷 연결을 확인하고 다시 해 보세요."); });
}
document.addEventListener("click", e => { if (POP && !e.target.closest(".hebk-pop,.hebk-btn")) shut(); });
document.addEventListener("keydown", e => { if (POP && e.key === "Escape"){ const b = POP._btn; shut(); if (b) b.focus(); } });
addEventListener("hashchange", shut); addEventListener("resize", shut); addEventListener("scroll", () => { if (POP && innerWidth > 600) shut(); }, {passive: true});

function shelf(){
  css(); const el = document.createElement("div"); el.className = "hebk-shelf";
  const draw = () => {
    if (!BI){ el.innerHTML = `<p class="hebk-n">교재 PDF를 준비하고 있어요. 인터넷에 연결된 상태에서 다시 열어 보세요.</p>`; return; }
    let html = `<p class="hebk-n">소분류마다 교재(PDF, A4)로 내려받아 읽거나 인쇄할 수 있어요. 내용이 바뀌면 교재도 새로 만들어집니다.</p>`, last = "";
    for (const sb of Object.keys(BI)){ const b = BI[sb], [menu, ...rest] = String(b.t).split(" · "), name = rest.join(" · ") || menu;
      if (menu !== last){ html += `<div class="g">${esc(sb.split("-")[0].padStart(2, "0") + " " + menu)}</div>`; last = menu; }
      html += `<a href="${esc(href(sb))}" download="${esc(fname(sb, b.t))}"><i>${esc(sb)}</i><span class="t"><b>${esc(name)}</b><small>${b.p}쪽 · ${mb(b.b)}</small></span>${DL}</a>`; }
    el.innerHTML = html; };
  if (BI) draw(); else { el.innerHTML = `<p class="hebk-n">교재 목록을 불러오는 중…</p>`; ready().then(draw); }
  return el;
}
window.HE_BOOK = {button, shelf, ready};
ready();
})();
