/* v2.0 lesson dock (RYU 2026-12-05: everything from SpeakWorld / PhasaKAO; = PhasaKAO v3.52.0 / JeyCampus v1.63.0, RYU 시안 A안 2026-12-02):
   one bar at the bottom of the lesson screens, never on the intro: home · back | 횟수 · 속도 | 묶음 재생 (playing: pause/resume · stop) · ⌄.
   It takes the player bar's place (the player stays in the page, invisible, with the dock's height, so the playing line is still placed above it).
   ⌄ = a small pill at the bottom right (pause/resume, tap the text to open the bar again), kept on this device ("he-dock" = "min"). */
(function(){
  const PCF = matchMedia("(hover:hover) and (pointer:fine)"), HR = document.documentElement, KEY = "he-dock";
  const SV = {home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>', back: '<path d="m14.5 5.5-7 6.5 7 6.5"/>', min: '<path d="m6 9.5 6 6 6-6"/>'};
  const sv = k => { const s = document.createElement("span"); s.className = "ico"; s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + SV[k] + '</svg>'; return s; };
  const st = document.createElement("style");
  st.textContent = '#dock{display:none}html.dkon:not(.introon):not(.introwait) #dock{display:block}' +
    'html.dkon:not(.introon) body{padding-bottom:var(--dkh,0px)}' +
    'html.dkon #player{visibility:hidden!important;pointer-events:none!important;height:var(--dkp,56px)!important;box-sizing:border-box!important}' +
    '#dock .dkbar{position:fixed;left:0;right:0;bottom:0;z-index:30;box-sizing:border-box;display:flex;align-items:center;gap:6px;background:var(--sheet);color:var(--ink);border-top:1px solid var(--line);box-shadow:0 -6px 22px rgba(10,30,60,.10);' +
      'padding:7px max(10px,env(safe-area-inset-right,0px)) max(7px,calc(env(safe-area-inset-bottom,0px) - 14px)) max(10px,env(safe-area-inset-left,0px));font-size:14px;font-weight:600;line-height:1}' +
    '#dock button{flex:none;height:40px;min-width:40px;border-radius:12px;border:1px solid var(--line);background:var(--raise);color:var(--ink);display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 9px;font:inherit;font-weight:600;white-space:nowrap;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '#dock button:disabled{opacity:.35}#dock .ico,#dock .ico svg{width:18px;height:18px;display:inline-flex}#dock .dkrep .ico,#dock .dkrep .ico svg{width:15px;height:15px}' +
    '#dock .dkrep,#dock .dkrate{position:relative}#dock .dksel{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0}' +
    '#dock .dksep{width:1px;height:24px;background:var(--line);flex:none}' +
    '#dock .dkt{flex:1;min-width:0;font-weight:500;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none}' +
    '#dock .dkgo,#dock .dkpa{flex:1;min-width:0;background:var(--accent);border-color:var(--accent);color:var(--sheet)}#dock .dkgo span:last-child,#dock .dkpa span:last-child{overflow:hidden;text-overflow:ellipsis}' +
    '#dock .dkmin{border-color:transparent;background:transparent;color:var(--muted);min-width:30px;padding:0 3px}' +
    '#dock .dkst,#dock .dkpa{display:none}#dock.play .dkst,#dock.play .dkpa{display:inline-flex}#dock.play .dkgo,#dock.noplay .dkgo{display:none}#dock.noplay:not(.play) .dksp{display:block;flex:1}' +
    '#dock .dksp{display:none}' +
    '@media (max-width:560px){#dock .dkgo span:last-child,#dock .dkpa span:last-child{display:none}#dock .dkgo .ico,#dock .dkgo .ico svg,#dock .dkpa .ico,#dock .dkpa .ico svg{width:20px;height:20px}}' +
    '@media (min-width:561px){#dock .dkbar{left:50%;right:auto;transform:translateX(-50%);width:calc(min(100%,1176px) - 72px);border:1px solid var(--line);border-bottom:0;border-radius:18px 18px 0 0;padding:8px 14px max(8px,calc(env(safe-area-inset-bottom,0px) - 10px));gap:8px}' +
      '#dock button{height:44px;min-width:44px;padding:0 12px;font-size:15px}#dock.play .dkt{display:block}#dock.play .dkpa{flex:none}#dock .dkgo{flex:none;padding:0 18px}#dock:not(.play) .dksp{display:block;flex:1}}' +
    '#dock .dkmi{display:none;position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,calc(env(safe-area-inset-bottom,0px) - 6px));z-index:30;align-items:center;gap:4px;height:46px;padding:0 5px 0 4px;border-radius:23px;background:var(--accent);color:var(--sheet);box-shadow:0 6px 18px rgba(10,30,60,.28)}' +
    '#dock .dkmi button{background:transparent;border:0;color:inherit;height:36px;font-size:13px;padding:0 10px;max-width:58vw}#dock .dkmi .dkmt{overflow:hidden;text-overflow:ellipsis;display:block}' +
    '#dock .dkmi .dkmp{width:36px;min-width:36px;padding:0;border-radius:50%;background:rgba(255,255,255,.2)}#dock .dkmi .ico,#dock .dkmi .ico svg{width:16px;height:16px}' +
    '#dock.min .dkbar{display:none}#dock.min .dkmi{display:flex}' +
    /* PC: thinner bar and top menu, about 2/3 (RYU 2026-12-02) */
    '@media (hover:hover) and (pointer:fine){#dock .dkbar{padding-top:4px;padding-bottom:4px}#dock button{height:32px;min-width:32px;font-size:14px;border-radius:10px}#dock .dkgo{padding:0 14px}#dock .dksep{height:20px}' +
      'html body #stick.stick .stin{padding-top:3px!important;padding-bottom:3px!important}html body #stick.stick #stickG.groups{padding-top:3px!important}html body #stick.stick #stickG.groups .group{padding-top:4px!important;padding-bottom:5px!important}}';
  document.head.appendChild(st);
  const lbl = sel => { const o = sel.options[sel.selectedIndex]; return o ? o.textContent.replace(/^x /, "×") : ""; };
  const nsel = id => { const o = $(id), s = o.cloneNode(true); s.removeAttribute("id"); s.className = "dksel"; s.setAttribute("aria-label", id === "repSel" ? "반복" : "배속");
    s.addEventListener("change", () => { o.value = s.value; o.dispatchEvent(new Event("change", {bubbles: true})); }); return s; };   // the phone's own picker, on a see-through select over the button
  const stack = [];   // bundles seen since the page loaded, for the back button
  const Bt = (cls, aria, kids, on) => h("button", {class: cls, type: "button", "aria-label": aria, onclick: on}, ...kids);
  const rep = Bt("dkrep", "반복", [ico("rep"), h("span"), nsel("repSel")], null);
  const rate = Bt("dkrate", "배속", [h("span"), nsel("rateSel")], null);
  const back = Bt("dkback", "뒤로", [sv("back")], () => { if (stack.length > 1) history.back(); });
  const goB = Bt("dkgo", "묶음 재생", [ico("play"), h("span", null, "묶음 재생")], () => playBundle(false));
  const pa = Bt("dkpa", "일시정지", [ico("pause"), h("span", null, "일시정지")], () => togglePause());
  const sp = Bt("dkst", "정지", [ico("stop")], () => stopPlay());
  const tx = h("span", {class: "dkt"});
  const mt = h("span", {class: "dkmt"}), mp = Bt("dkmp", "일시정지", [ico("play")], () => P.mode ? togglePause() : playBundle(false));
  const dock = h("div", {id: "dock", class: "dock", role: "toolbar", "aria-label": "재생 막대"},
    h("div", {class: "dkbar"}, Bt("dkhome", "첫 화면", [sv("home")], () => goHome()), back, h("span", {class: "dksep"}),
      rep, rate, tx, h("span", {class: "dksp"}), goB, pa, sp, Bt("dkmin", "작게", [sv("min")], () => setMin(true))),
    h("div", {class: "dkmi"}, Bt("dkmx", "단추 보기", [mt], () => setMin(false)), mp));
  document.body.appendChild(dock);
  let isMin = false; try { isMin = localStorage.getItem(KEY) === "min"; } catch (e) {}
  function setMin(v){ isMin = v; try { if (v) localStorage.setItem(KEY, "min"); else localStorage.removeItem(KEY); } catch (e) {} upd(); }
  function upd(){
    HR.classList.toggle("dkon", true);
    const play = !!P.mode, cr = $("ctlrep"), paused = P.paused || (P.hold && P.els && P.els.length > 1 && !LINE);
    dock.classList.toggle("play", play); dock.classList.toggle("min", isMin);
    dock.classList.toggle("noplay", !cr || cr.hidden || $("controls").hidden || !!query);
    rep.children[1].textContent = lbl($("repSel")); rate.children[0].textContent = lbl($("rateSel")); rep.lastChild.value = $("repSel").value; rate.lastChild.value = $("rateSel").value;
    pa.replaceChildren(ico(paused ? "play" : "pause"), h("span", null, P.paused ? "재개" : paused ? "계속" : "일시정지")); pa.setAttribute("aria-label", P.paused ? "재개" : "일시정지");
    mp.replaceChildren(ico(play && !paused ? "pause" : "play"));
    back.disabled = stack.length < 2;
    tx.textContent = play ? $("pt").textContent : "";
    mt.textContent = play ? $("pt").textContent : lbl($("repSel")) + " · " + lbl($("rateSel"));
    requestAnimationFrame(() => { const bh = isMin ? 0 : dock.firstChild.getBoundingClientRect().height;
      HR.style.setProperty("--dkh", (isMin ? 70 : bh + 8) + "px"); HR.style.setProperty("--dkp", (isMin ? 70 : bh) + "px"); });
  }
  const mo = new MutationObserver(upd);
  mo.observe($("player"), {attributes: true, attributeFilter: ["hidden"]});
  mo.observe($("ppause"), {childList: true, subtree: true, characterData: true}); mo.observe($("pt"), {childList: true, subtree: true, characterData: true});
  mo.observe($("ctlrep"), {childList: true, attributes: true, attributeFilter: ["hidden"]}); mo.observe($("controls"), {attributes: true, attributeFilter: ["hidden"]});
  ["repSel", "rateSel"].forEach(id => $(id).addEventListener("change", upd));
  try { PCF.addEventListener("change", upd); } catch (e) {}
  addEventListener("resize", upd);
  addEventListener("hashchange", () => { const c = decodeURIComponent(location.hash.replace(/^#/, "")); if (!at.has(c)) return;
    if (stack[stack.length - 2] === c) stack.pop(); else if (stack[stack.length - 1] !== c) stack.push(c); upd(); });   // back (ours or the browser's) = one step down
  stack.push(S.code); upd();
  setTimeout(() => { if (stack[0] !== S.code) stack[0] = S.code; upd(); }, 0);
})();
