const HE_VER = "v2.32.3";
/* app-config (HotelEng v2.0): the values the shared PhasaKAO parts in src/kao/ read (stick, menu) */
window.APPCFG = {
  app: "HotelEng",
  store: "he-",
  menu: { follow: true },       /* core menu: the row scrolls to show the pressed button */
  phone: { labels: {set: "학습 설정", lesson: "묶음", all: "연속", sq: "찾기", close: "닫기", sqp: "배운 표현과 문장을 찾아요."} },   /* core phone v1.1: phone lesson dock / 찾기 (RYU 2026-12-08) */
  pband: { name: "HotelEng", sub: "Hotel Service English", right: '<span class="ppill"><i></i>Global Hotelier</span>',   /* core pband: phone main top = intro band (RYU 2026-12-07) */
           home: function(){ if (window.HE && HE.intro) HE.intro(); } },
  stick: { title: function(){ var B = document.getElementById("bselBtn"), q = function(c){ return (B.querySelector(c) || {}).textContent || ""; };
            return B.querySelector(".ddk") ? (q(".ddn") + " " + q(".ddk")).trim() : B.textContent.trim(); },
           watch: ["bselBtn"] }
};

/* core lhead v1.0 (master: kor-app src/core/lhead.js). Shared by PhasaKAO and JeyCampus.
   RYU 2026-12-03, = SpeakWorld v1.35.0 (B안) + v1.36.0 (C안): the lesson head and the settings bar make one card (#lhead.lh, CSS core design §28).
   Picture (framed) on the left of the title row; number pill + title + "other lessons" on the picture's top edge, the intro under them;
   tips in one strip below, each cell as wide as its text (--g = text length). Phone: intro full width under the title row, tips folded.
   Call lhPost(b) at the end of drawBand(b). Not on info pages (country, help, TOPIK guide) or search: those keep the old look. */
function lhPost(b){
  const bd = document.getElementById("band"), LH = document.getElementById("lhead"), CT = document.getElementById("controls");
  if (!bd || !LH) return;
  if (!lhPost.mo && CT){ lhPost.mo = new MutationObserver(() => LH.classList.toggle("lh", !CT.hidden && !!bd.querySelector(".lhh"))); lhPost.mo.observe(CT, {attributes: true, attributeFilter: ["hidden"]}); }
  const bin = bd.querySelector(".bandin");
  if (!b || b.info || !bin){ LH.classList.remove("lh"); return; }
  const sel = bin.querySelector("#bsel"), pic = bin.querySelector(".bandpic"), it = bin.querySelector("p.intro"), tg = bin.querySelector(".tiptog"), bx = bin.querySelector(".tipbox"), ph = innerWidth <= 600;
  const el = (c, ...k) => { const d = document.createElement("div"); d.className = c; d.append(...k.filter(Boolean)); return d; };
  if (bx) [...bx.children].forEach((p, i) => { p.dataset.n = i + 1; p.style.setProperty("--g", Math.max(20, p.textContent.replace(/\s+/g, " ").trim().length)); });
  { const sv = pic && pic.querySelector("svg"); if (sv) sv.setAttribute("preserveAspectRatio", "xMidYMid slice"); }   // the frame crops the picture, no empty bands
  const col = el("lhc", sel, ph ? null : it), hd = el("lhh", pic, col), tips = (bx || tg) ? el("lht", ph ? tg : null, bx) : null;
  bin.replaceChildren(...[hd, ph ? it : null, tips].filter(Boolean));
  LH.classList.toggle("lh", !!CT && !CT.hidden);
}

/* core band v1.0 (master: kor-app src/core/band.js). Shared by PhasaKAO and JeyCampus. = SpeakWorld v1.72.0 (RYU 2026-12-04 chose option B):
   the title band reaches both screen edges and the very top (CSS: core design §70). Measures the room beside/above the header in header px (the header sits
   inside the PC zoom) and picks the wide map img/hero/band-<code>.svg wherever the hero shows map-<code>.svg (PC, iPad landscape). */
(function(){const go=()=>{
(function(){const R=document.documentElement,h=document.querySelector("#app .top");if(!h)return;let busy=false;
 const fit=()=>{if(busy)return;busy=true;R.classList.remove("hband","hbw");
  const b=getComputedStyle(h,"::before"),img=b.backgroundImage||"",px=b.backgroundPositionX||"",rc=h.getBoundingClientRect();
  if(!rc.width||!h.offsetWidth){busy=false;return}
  const s=rc.width/h.offsetWidth,side=Math.max(0,(R.clientWidth-rc.width)/2/s),top=Math.max(0,(rc.top-R.getBoundingClientRect().top)/s),hh=h.offsetHeight;
  h.style.setProperty("--bs",side.toFixed(2)+"px");h.style.setProperty("--bt",top.toFixed(2)+"px");h.style.setProperty("--bh",hh+"px");
  const m=/^url\("?(.*)\/map-([a-z]+)\.svg"?\)$/.exec(img);
  if(m){h.style.setProperty("--bimg",'url("'+m[1]+"/band-"+m[2]+'.svg")');h.style.setProperty("--bx",(hh*1820/320).toFixed(1)+"px");R.classList.add("hbw")}
  else{const q=/100% - ([\d.]+)px/.exec(px);h.style.setProperty("--bx",(q?-q[1]:0)+"px")}
  R.classList.add("hband");busy=false};
 let t=0;const later=()=>{clearTimeout(t);t=setTimeout(fit,60)};
 fit();addEventListener("resize",later,{passive:true});addEventListener("pageshow",later);
 if(window.ResizeObserver)new ResizeObserver(later).observe(h);
 document.fonts&&document.fonts.ready.then(later)})();
};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();

/* core stickmap v1.0 (master: kor-app src/core/stickmap.js). Shared by PhasaKAO and JeyCampus. = SpeakWorld v1.65.0 (RYU 2026-12-04 chose option B):
   the sticky menu bar's side maps on a wide computer screen (CSS: core design §53). The map follows the hero map (--hmap url …/map-<code>.svg):
   img/stick/<code>-w.svg / -r.svg (tools/stick-map.mjs) carry stand-in colours (#010101 …) that get the theme's accent / sheet / muted / bar colours here.
   Shown only when the room beside the menu is at least 200px (about 1700px windows and wider). */
(function(){const mq=matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)"),st=document.getElementById("stick"),app=document.getElementById("app");if(!st||!app)return;
 const si=st.querySelector(".stin");if(!si)return;let svg=null,key="",busy=false;
 const code=()=>{const m=(getComputedStyle(document.documentElement).getPropertyValue("--hmap")||"").match(/map-([a-z]+)\.svg/);return m?m[1]:""};
 const probe=(p,v)=>{const t=document.createElement("i");t.style.cssText="position:absolute;width:0;height:0;"+p+":var("+v+")";app.appendChild(t);const cs=getComputedStyle(t),r=p==="color"?cs.color:cs.backgroundColor;t.remove();return r};
 const paint=()=>{if(!svg)return;const k=[probe("color","--accent"),probe("color","--sheet"),probe("color","--muted"),probe("background","--tbar")],kk=k.join();if(kk===key)return;key=kk;
  const f=s=>'url("data:image/svg+xml,'+encodeURIComponent(s.replace(/#010101/g,k[0]).replace(/#020202/g,k[0]).replace(/#030303/g,k[1]).replace(/#040404/g,k[2]).replace(/#050505/g,k[3]))+'")';
  st.style.setProperty("--sbw",f(svg[0]));st.style.setProperty("--sbr",f(svg[1]))};
 const side=()=>{if(!mq.matches||st.hidden)return;const r=si.getBoundingClientRect();if(!r.width)return;const z=si.offsetWidth/r.width,sd=(document.documentElement.clientWidth-r.width)/2*z;
  st.style.setProperty("--side",sd.toFixed(1)+"px");const on=sd>=200;st.classList.toggle("sbmap",on&&!!svg);const c=code();
  if(on&&!svg&&!busy&&c){busy=true;Promise.all(["w","r"].map(x=>fetch("img/stick/"+c+"-"+x+".svg").then(q=>q.ok?q.text():Promise.reject()))).then(a=>{svg=a;paint();side()}).catch(()=>{})}};
 new MutationObserver(()=>{side();paint()}).observe(st,{attributes:true,attributeFilter:["hidden"]});
 new MutationObserver(()=>{key="";paint()}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]});
 try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{key="";paint()})}catch(e){}
 addEventListener("resize",side,{passive:true})})();

/* core align v1.0 (master: kor-app src/core/align.js). Shared by PhasaKAO and JeyCampus.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   = SpeakWorld v1.52.1/v1.52.2 (RYU 2026-12-04):
   - the word card's repeat button (.wrep): on iPad and PC its top lines up with the top of the headword's letters
     (baseline from a 0-size probe, letter height from canvas measureText with combining marks left out); if the word would
     run under the button it keeps its centred place. Phones (<600px) use the narrow tab of core design §47 instead.
   - phones and iPads (<900px): the word-note text after the square bullet starts at the same left edge as the sentence text above.
   Runs by itself after each lesson render (MutationObserver on #view), on resize, after fonts load and after a text-size change. */
(function(){
  if (typeof document === "undefined") return;
  var cx = null, T = 0, OB = null;
  function x0(el){ var pb = document.createElement("span"); pb.style.cssText = "display:inline-block;width:0;height:0"; el.insertBefore(pb, el.firstChild); var x = pb.getBoundingClientRect().left; pb.remove(); return x; }
  function rep(){
    document.querySelectorAll("#view .word.wc>.line.head").forEach(function(hd){
      var w = hd.querySelector(".whb>.k"), b = hd.querySelector(".wrep"); if (!w || !b) return;
      b.style.removeProperty("margin-top"); b.style.removeProperty("align-self");
      if (innerWidth < 600 || !w.offsetWidth || !b.offsetWidth) return;
      var t = (w.textContent || "").replace(/\p{M}/gu, "").trim(); if (!t) return;
      var pe = document.createElement("span"); pe.style.cssText = "display:inline-block;width:0;height:0"; w.appendChild(pe);
      var xe = pe.getBoundingClientRect().left; pe.remove();
      if (xe > b.getBoundingClientRect().left - 8) return;   // long word: keep the centred place
      var cs = getComputedStyle(w); cx = cx || document.createElement("canvas").getContext("2d");
      cx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      var asc = cx.measureText(t).actualBoundingBoxAscent, pb = document.createElement("span");
      pb.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline"; w.insertBefore(pb, w.firstChild);
      var py = pb.getBoundingClientRect().top; pb.remove();
      b.style.setProperty("align-self", "start", "important");
      var wr = w.getBoundingClientRect(), br = b.getBoundingClientRect(), rw = wr.width / w.offsetWidth, rb = br.width / b.offsetWidth;
      var d = (py - asc * rw - br.top) / rb; if (d > 0) b.style.setProperty("margin-top", Math.round(d) + "px", "important");
    });
  }
  function notes(){
    var ph = innerWidth < 900;
    document.querySelectorAll("#view .line.cl>.gl.chips").forEach(function(g){
      g.style.removeProperty("padding-left"); if (!ph || !g.offsetWidth) return;
      var t = g.parentNode.querySelector(".lm>.k"), n = g.querySelector(".ni>.ko"); if (!t || !n) return;
      var r = g.getBoundingClientRect().width / g.offsetWidth, d = (x0(t) - x0(n)) / r; if (Math.abs(d) < .5) return;
      var pl = parseFloat(getComputedStyle(g).paddingLeft) || 0; g.style.setProperty("padding-left", Math.max(0, pl + d).toFixed(1) + "px", "important");
    });
  }
  function run(){ try { rep(); notes(); } catch (e) {} if (OB) OB.takeRecords(); }   // drop the records of our own probes, or this would loop
  function soon(){ clearTimeout(T); T = setTimeout(run, 60); }
  function start(){
    var v = document.getElementById("view"); if (!v) return setTimeout(start, 300);
    OB = new MutationObserver(soon); OB.observe(v, {childList: true, subtree: true});
    new MutationObserver(soon).observe(document.documentElement, {attributes: true, attributeFilter: ["data-fz"]});
    addEventListener("resize", soon);
    try { document.fonts.ready.then(soon); } catch (e) {}
    soon();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* core pband v1.0 (copy of kor-app src/core/pband.js) — RYU 2026-12-07 (= SpeakWorld v1.106.0, chose A + 디지털 지구): on phones the main page top
   is the intro top band (logo, app name + small line, right pill) with the search box right under it, in one block that scrolls with the page.
   Logo/name → intro, right pill: APPCFG.pband.pill() if given (JeyCampus: language), else a plain label. CSS: core design §81.
   APPCFG.pband = {name, sub, right: "<html>" or function returning it, home(), pill()}; runs after the app's own scripts (DOMContentLoaded). */
(function(){ function go(){ var C = window.APPCFG && APPCFG.pband, h = document.querySelector("#app header.top"); if (!C || !h || h.querySelector(".pband")) return;
  var b = document.createElement("div"); b.className = "pband";
  b.innerHTML = '<div class="pbr" role="link" tabindex="0"><img src="icon-192.png" alt="" width="38" height="38"><span><b></b><small></small></span></div>' + ((typeof C.right === "function" ? C.right() : C.right) || "");
  b.querySelector(".pbr b").textContent = C.name || ""; b.querySelector(".pbr small").textContent = C.sub || "";
  var home = function(e){ if (e) e.stopPropagation(); if (C.home) C.home(); }, r = b.querySelector(".pbr");
  r.addEventListener("click", home); r.addEventListener("keydown", function(e){ if (e.key === "Enter") home(e); });
  var p = b.querySelector(".ppill"); if (p && C.pill) p.addEventListener("click", function(e){ e.stopPropagation(); C.pill(); });
  h.insertBefore(b, h.firstChild); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else setTimeout(go, 0);
})();

/* core phone v1.4 (master: kor-app src/core/phone.js) — RYU 2026-12-08 (= SpeakWorld v1.107.0–v1.107.9): the phone lesson screen (≤600px) as a phone app.
   CSS: core design §82. iPad/PC: nothing changes (every new button is hidden above 600px, every move is undone there).
   - Dock: ⌂ · 🔍 · ⚙ · ▶ "lesson" · ▶▶ "all" · ⌄ (no back, no times/speed chips). ⚙ = window.LSETS.open() (the app's intro.js: its
     learning-setup card in a sheet). ▶ / ▶▶ press the lesson's own Play lesson (.wrepB) / Play all buttons, which the phone no longer shows.
   - Lesson head: the 💡 tips button moves into the top right of the lesson intro (the tips open under it); the title shows Korean + the other
     language on one line when they fit.
   - 찾기 · 번역 (apps with window.XLATE): the main top's search box moves to the top of the page card, shown while the 번역 page is open or a
     search is typed; emptying the box goes back to 번역 (not while a Hangul syllable is still being put together). Apps without 번역 (PhasaKAO):
     the dock gets a 🔍 that opens the same box at the top of the page card (title + line), focused; it goes away when left empty.
     v1.2 (RYU 2026-12-08, = SpeakWorld v1.107.10): ✕ beside the title, or 🔍 again, goes back to the lesson (window.APP_LEAVE if the app
     has 번역, else the box is emptied); 🔍 shows filled while open; no 번역 icon in the phone box (번역 is right below).
   - The lesson list (#bselList) dims the page around it while it is open.
   Labels: APPCFG.phone.labels {set, lesson, all, sq, sqp, sqdiv}; JeyCampus's label swapper (ui.tsv) translates the English ones. */
(function(){
  const PH = matchMedia("(max-width:600px)"), R = document.documentElement, CF = (window.APPCFG && APPCFG.phone) || {};
  const L = Object.assign({set: "Settings", lesson: "Lesson", all: "All", sq: "Search · Translate", close: "Close", sqp: "Find words and sentences you learned. Translate anything else below.", sqdiv: "Not in the app? Translate it"}, CF.labels || {});
  const GEAR = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>';
  const PLAY = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></span>';
  const DBL = '<span class="ico" aria-hidden="true"><svg viewBox="0 0 30 24"><path d="M2 4.5v15l13-7.5z" fill="currentColor" opacity=".42"/><path d="M11 4.5v15l13-7.5z" fill="currentColor" stroke="var(--dkpb,#fff)" stroke-width="1.8" stroke-linejoin="round"/></svg></span>';
  const btn = (cls, aria, html, on) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-label", aria); b.innerHTML = html; b.onclick = on; return b; };
  const press = sel => { const b = document.querySelector(sel); if (b) b.click(); };
  /* dock */
  (function dk(n){ const bar = document.querySelector("#dock .dkbar"), hm = bar && bar.querySelector(".dkhome"); if (!hm){ if (n < 60) setTimeout(() => dk(n + 1), 200); return; }
    if (bar.querySelector(".dkset")) return;
    (bar.querySelector(".dksrch") || hm).after(btn("dkset", L.set, GEAR, () => window.LSETS && LSETS.open()));
    const pr = document.createElement("span"); pr.className = "dkpair";
    pr.append(btn("dkgo1", L.lesson, PLAY + '<span class="lb">' + L.lesson + "</span>", () => press("#ctlrep .wrepB")),
      btn("dkch", L.all, DBL + '<span class="lb">' + L.all + "</span>", () => press("#ctlrep .wrep:not(.wrepB)")));
    const go = bar.querySelector(".dkgo"); if (go) go.before(pr); else bar.append(pr);
    /* 🔍 sits right after ⌂ (an app may add it later, after ⌂) */
    new MutationObserver(() => { const s = bar.querySelector(".dksrch"), g = bar.querySelector(".dkset"); if (s && g && s.nextElementSibling !== g) s.after(g); }).observe(bar, {childList: true});
  })(0);
  /* lesson head */
  function head(){ const bd = document.getElementById("band"); if (!bd) return;
    const it = bd.querySelector("p.intro"), tg = bd.querySelector(".tiptog");
    if (PH.matches && it && tg){ if (tg.parentNode !== it){ tg.classList.add("tipfl"); it.prepend(tg); } }
    else if (tg && tg.classList.contains("tipfl")){ tg.classList.remove("tipfl"); const t = bd.querySelector(".lht"); if (t) t.prepend(tg); }
    const tt = bd.querySelector("#bselBtn .bh-tt");
    if (tt){ tt.classList.remove("one"); if (PH.matches){ tt.classList.add("one"); const k = tt.firstElementChild, o = tt.lastElementChild;
      if (!k || !o || k === o || o.getBoundingClientRect().top >= k.getBoundingClientRect().bottom - 2 || tt.scrollWidth > tt.clientWidth + 1 || o.scrollWidth > o.clientWidth + 1 || o.getBoundingClientRect().right > tt.getBoundingClientRect().right + 1) tt.classList.remove("one"); } } }
  if (typeof lhPost === "function"){ const _l = lhPost; lhPost = function(b){ _l(b); try { head(); } catch (e) {} }; }
  try { PH.addEventListener("change", head); } catch (e) {}
  /* the lesson list dims the page */
  (function ls(n){ const l = document.getElementById("bselList"); if (!l){ if (n < 60) setTimeout(() => ls(n + 1), 200); return; }
    const up = () => R.classList.toggle("lsopen2", !l.hidden); new MutationObserver(up).observe(l, {attributes: true, attributeFilter: ["hidden"]}); up(); })(0);
  /* 찾기 · 번역 — v1.3: at every width (RYU 2026-12-08, = SpeakWorld v1.108.0) */
  const SQ = {matches: true};
  
  const start = () => {
    const lab = document.querySelector("#app header label.search"), sheet = document.getElementById("sheet"), q = document.getElementById("q"); if (!lab || !sheet || !q) return;
    const hd = lab.parentNode, nx = lab.nextSibling, host = document.createElement("div"); host.id = "sqhost";
    host.innerHTML = '<h2 class="sqh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span></span><button type="button" class="sqx"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></h2><p class="sqp"></p><div class="sqbox"></div><div class="sqdiv"><span></span></div>';
    host.querySelector(".sqh span").textContent = L.sq; host.querySelector(".sqp").textContent = L.sqp; host.querySelector(".sqdiv span").textContent = L.sqdiv;
    host.querySelector(".sqx").setAttribute("aria-label", L.close || "Close"); sheet.prepend(host); const box = host.querySelector(".sqbox");
    let comp = false, ct = 0, pg = false;
    const place = () => { if (SQ.matches){ if (lab.parentNode !== box) box.appendChild(lab); } else if (lab.parentNode !== hd) hd.insertBefore(lab, nx && nx.parentNode === hd ? nx : null); };
    const sync = () => { place(); if (pg && (!SQ.matches || q.value.trim())) pg = false; if (R.classList.contains("sqpage") !== pg) R.classList.toggle("sqpage", pg);
      const on = SQ.matches && (pg || R.classList.contains("xlon") || !!q.value.trim() || comp || document.activeElement === q); if (R.classList.contains("sqon") !== on) R.classList.toggle("sqon", on); };
    new MutationObserver(sync).observe(R, {attributes: true, attributeFilter: ["class"]});
    { const v = document.getElementById("view"); if (v) new MutationObserver(sync).observe(v, {childList: true}); }
    q.addEventListener("compositionstart", () => { comp = true; }); q.addEventListener("compositionend", () => { comp = false; sync(); });
    q.addEventListener("focus", sync); q.addEventListener("blur", () => setTimeout(sync, 0));
    q.addEventListener("input", e => { sync(); if (!SQ.matches || !window.XLATE) return; clearTimeout(ct); if (e.isComposing || comp || q.value.trim()) return;
      ct = setTimeout(() => { if (!comp && !q.value.trim()) XLATE.open(); }, 400); });
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#sqhost .xl-hbtn"); if (!b) return; const t = q.value.trim(); if (!t) return;
      setTimeout(() => { const i = document.querySelector("#view .xl .xl-in"); if (i){ i.value = t; i.dispatchEvent(new Event("input", {bubbles: true})); } }, 60); }, true);
    
    const leave = () => { pg = false; clearTimeout(ct);
      if (window.APP_LEAVE) APP_LEAVE(); else if (q.value){ q.value = ""; q.dispatchEvent(new Event("input", {bubbles: true})); }
      clearTimeout(ct); try { q.blur(); } catch (e) {} sync();
      requestAnimationFrame(() => { const h = document.getElementById("lhead") || sheet; const y = h.getBoundingClientRect().top + scrollY - 70; scrollTo({top: Math.max(0, y)}); }); };
    host.querySelector(".sqx").addEventListener("click", e => { e.preventDefault(); leave(); });
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#dock .dksrch"); if (!b || !SQ.matches || !R.classList.contains("sqon")) return; e.preventDefault(); e.stopPropagation(); leave(); }, true);
    if (!window.XLATE){
      q.addEventListener("blur", () => setTimeout(() => { if (pg && !q.value.trim() && document.activeElement !== q){ pg = false; sync(); } }, 250));
      (function ds(n){ const hm = document.querySelector("#dock .dkhome"); if (!hm){ if (n < 60) setTimeout(() => ds(n + 1), 200); return; } if (hm.parentNode.querySelector(".dksrch")) return;
        const b = btn("dksrch dksq", L.sq, '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>',
          () => { pg = true; sync(); const y = host.getBoundingClientRect().top + scrollY - 70; scrollTo({top: Math.max(0, y)}); try { q.focus({preventScroll: true}); } catch (e) { q.focus(); } });
        hm.after(b); })(0); }
    /* "/" and "?" (same key, v1.4) open 🔍 (the top search box is gone at every width) */
    document.addEventListener("keydown", e => { if ((e.key !== "/" && e.key !== "?") || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const b = document.querySelector("#dock .dksrch"); if (!b || R.classList.contains("sqon")) return; e.preventDefault(); b.click(); setTimeout(() => { try { q.focus(); } catch (x) {} }, 120); });
    sync(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else setTimeout(start, 0);
})();

/* core iph v1.1 (master: kor-app src/core/iph.js) (RYU 2026-12-12 "윗쪽 흐림", same as SpeakWorld v1.165.0; RYU tested on iPhone: "흐림없어졌다").
   iPhone only. iOS 26 draws a soft blur over the page top unless a full-width opaque fixed bar sits at the very top
   (WebKit fixed-container edge: hit test at top centre 4px down, width >= 90%, solid background-color, no backdrop-filter).
   #ipedge = 12px bar; while the title band (header.top) is under it, it shows the band (solid colour = band's middle colour,
   v1.1 RYU "둘 다": ONE solid colour, same as the status bar fill, + a short fade under it into the band); after that it takes the sticky band's colour. #stick moves down 12px,
   the phone logo row (.pband) goes 2px up. ?iph=1 / ?iph=0 turns it on / off for this tab (tests). */
(function(){const H=document.documentElement;try{const q=/[?&]iph=([01])/.exec(location.search);if(q)sessionStorage.setItem("ko-iph",q[1]);const f=sessionStorage.getItem("ko-iph");if(!(f==="1"||(f!=="0"&&/iPhone|iPod/.test(navigator.userAgent))))return}catch(e){return}
 H.classList.add("iph");
 const st=document.createElement("style");st.textContent='#ipedge{display:none}html.iph #ipedge{display:block;position:fixed;top:0;left:0;right:0;height:12px;z-index:30;pointer-events:none;background-repeat:no-repeat}html.iph.iph-up #ipedge::after{content:"";position:absolute;left:0;right:0;top:12px;height:22px;background:linear-gradient(180deg,var(--ipc),color-mix(in srgb,var(--ipc) 0%,transparent))}html.iph body #stick{top:12px!important}html.iph:not(.vcwait) #vcdim{visibility:hidden}@media (max-width:600px){html.iph body #app#app#app#app#app#app header.top .pband{padding-top:calc(17px + env(safe-area-inset-top,0px))!important}}@media (min-width:601px){html.iph #ipedge{display:none}html.iph body #stick{top:0!important}}';document.head.appendChild(st);
 const go=()=>{const e=document.createElement("div");e.id="ipedge";document.body.insertBefore(e,document.body.firstChild);
  const C=/(rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8})/gi;let last="";
  const f=()=>{const hd=document.querySelector("#app header.top"),r=hd&&hd.offsetParent!==null?hd.getBoundingClientRect():null,up=!!r&&r.bottom>12;
   let bg,img="none",sz="",pos="";
   if(up){const s=getComputedStyle(hd),im=s.backgroundImage;
    const L=im.slice(Math.max(im.lastIndexOf("radial-gradient"),im.lastIndexOf("linear-gradient"))),lc=L.match(C)||[];bg=s.backgroundColor!=="rgba(0, 0, 0, 0)"?s.backgroundColor:(/^radial/.test(L)?lc[1]:lc[0])||"#000"}
   else{const sk=document.getElementById("stick"),c=sk?getComputedStyle(sk).backgroundColor:"";bg=c&&c!=="rgba(0, 0, 0, 0)"?c:getComputedStyle(document.body).backgroundColor}
   const k=[bg,img,sz,pos].join("|");if(k===last)return;last=k;e.style.backgroundColor=bg;e.style.setProperty("--ipc",bg);e.style.backgroundImage=img;e.style.backgroundSize=sz;e.style.backgroundPosition=pos};
  addEventListener("scroll",f,{passive:true});addEventListener("resize",f);new MutationObserver(f).observe(H,{attributes:true,attributeFilter:["class","data-theme"]});
  try{matchMedia("(prefers-color-scheme:dark)").addEventListener("change",f)}catch(x){}f();setTimeout(f,800);setTimeout(f,2500)};
 if(document.body)go();else document.addEventListener("DOMContentLoaded",go)})();

/* app volume (2026-11-27, RYU): one level for every sound the app makes, saved per app.
   iPhone/iPad ignore audio.volume, so there the <audio> elements are routed through a Web Audio GainNode
   (only once the level is set below 100%, so normal playback stays untouched). Elsewhere audio.volume is used.
   Spoken TTS fallback gets utterance.volume. API: window.AVOL.get() 0..1, AVOL.set(v), AVOL.pct(). */
(function(){
  if (window.AVOL) return;
  var KEY = "vol:" + (location.pathname.split("/")[1] || "app"), V = 1;
  try { var s = localStorage.getItem(KEY); if (s !== null && !isNaN(+s)) V = Math.max(0, Math.min(1, +s)); } catch (e) {}
  var FIXED = false;                       /* true where element volume is read-only (iOS) */
  try { var t = document.createElement("audio"); t.volume = 0.5; FIXED = Math.abs(t.volume - 0.5) > 0.01; } catch (e) {}
  /* v2 (RYU: no change on phones): newer iPhones read back the value they ignore, so detect iPhone/iPad by name too */
  try { var ua = navigator.userAgent || ""; if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) FIXED = true; } catch (e) {}
  var ctx = null, gain = null, routed = [], seen = [];
  function ensureCtx(){
    if (ctx) return ctx;
    try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); gain = ctx.createGain(); gain.gain.value = V; gain.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  function wake(){ try { if (ctx && ctx.state !== "running") ctx.resume(); } catch (e) {} }
  function route(el){
    if (!FIXED || routed.indexOf(el) >= 0 || V >= 0.999) return;
    if (!ensureCtx()) return;
    try { var src = ctx.createMediaElementSource(el); src.connect(gain); routed.push(el); } catch (e) {}
    wake();
  }
  function apply(el){
    if (!(el instanceof HTMLAudioElement)) return;
    if (seen.indexOf(el) < 0) seen.push(el);
    if (FIXED) route(el); else { try { el.volume = V; } catch (e) {} }
  }
  var play0 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function(){ try { apply(this); if (routed.indexOf(this) >= 0) wake(); } catch (e) {} return play0.apply(this, arguments); };
  try {
    var ss = window.speechSynthesis, speak0 = ss && ss.speak;
    if (speak0) ss.speak = function(u){ try { if (u && !u._av){ u._av = 1; u.volume = (u.volume == null ? 1 : u.volume) * V; } } catch (e) {} return speak0.apply(ss, arguments); };
  } catch (e) {}
  ["touchend", "click", "keydown"].forEach(function(n){ document.addEventListener(n, wake, true); });
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) wake(); });
  window.AVOL = {
    get: function(){ return V; },
    pct: function(){ return Math.round(V * 100); },
    set: function(v){
      V = Math.max(0, Math.min(1, +v || 0));
      try { localStorage.setItem(KEY, String(V)); } catch (e) {}
      if (FIXED && V < 0.999) ensureCtx();   /* made during the slider touch, so iOS lets it run */
      if (gain) try { gain.gain.value = V; } catch (e) {}
      wake();
      seen.forEach(apply);
    }
  };
})();

/* Audio packs in the browser (see tools/audiopack.js): one file per lesson holds all of its clips.
   Opening a lesson loads its pack (from IndexedDB when saved before, else from the network), then every clip of it plays at once
   from memory, as before. A clip from another lesson (search, related lessons) loads that clip's home pack first.
   Packs are kept in IndexedDB (store "c", key "p:" + code, value {h: hash, b: bytes}), next to the single clips that older versions saved
   there (key = clip name); those still play. Same file can be copied to the other apps: makeAudioPack({db: "<their IndexedDB name>"}). */
function makeAudioPack(opt){
  const IDX = window.AUDIO_INDEX || {}, PACKS = window.AUDIO_PACKS || [], base = opt.base || "audio/";
  const byCode = new Map(PACKS.map((p, i) => [p[0], i]));
  const MEM = new Map(), PEND = new Map(), LIMIT = 4000;   // clip name -> blob URL (about 25 MB at most)
  let _db;
  const db = () => _db || (_db = new Promise((res, rej) => { const r = indexedDB.open(opt.db, 1); r.onupgradeneeded = () => r.result.createObjectStore("c");
    r.onsuccess = () => res(r.result); r.onerror = () => { _db = null; rej(r.error); }; }));
  const get = k => db().then(d => new Promise(res => { const q = d.transaction("c").objectStore("c").get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); })).catch(() => null);
  const put = (k, v) => db().then(d => new Promise(res => { const tx = d.transaction("c", "readwrite"); tx.objectStore("c").put(v, k); tx.oncomplete = () => res(true); tx.onerror = tx.onabort = () => res(false); })).catch(() => false);
  const remember = (k, bytes) => {
    if (MEM.has(k)) return;
    if (MEM.size >= LIMIT){ let n = 0; for (const [x, u] of MEM){ URL.revokeObjectURL(u); MEM.delete(x); if (++n >= 500) break; } }
    MEM.set(k, URL.createObjectURL(new Blob([bytes], {type: "audio/mpeg"})));
  };
  function unpack(buf){
    const n = new DataView(buf).getUint32(0, true), table = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
    for (const [k, o, l] of table) remember(k, new Uint8Array(buf, at + o, l));
  }
  const fetchPack = i => fetch(base + "p/" + PACKS[i][0] + ".bin?h=" + PACKS[i][1]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
  /* load pack i into memory: IndexedDB first, then the network (and keep it in IndexedDB for next time and offline) */
  function load(i){
    if (i == null || !PACKS[i]) return Promise.resolve(false);
    if (PEND.has(i)) return PEND.get(i);
    const [code, h] = PACKS[i];
    const p = get("p:" + code).then(s => s && s.h === h ? s.b : fetchPack(i).then(b => { put("p:" + code, {h, b}); return b; }))
      .then(b => { unpack(b); return true; })
      .catch(() => { PEND.delete(i); return false; });   // failed: try again next time
    PEND.set(i, p); return p;
  }
  return {
    has: k => k in IDX,
    now: k => MEM.get(k) || null,          // ready to play this moment, or null
    /* blob URL of a clip, or null when it cannot be had (then the device voice speaks) */
    url(k){
      if (MEM.has(k)) return Promise.resolve(MEM.get(k));
      if (!(k in IDX)) return Promise.resolve(null);
      return get(k).then(b => { if (b){ remember(k, b); return MEM.get(k); }
        return load(IDX[k]).then(() => MEM.get(k) || null); });
    },
    warm: code => load(byCode.get(code)),   // a lesson is opened: get its clips ready
    count: () => PACKS.length,
    sig: () => PACKS.map(p => p[1]).join("").length ? String(PACKS.length) + ":" + PACKS.reduce((s, p) => (s * 31 + parseInt(p[1], 16)) % 2147483647, 7) : "",
    /* save every pack in IndexedDB for offline use; tick(done, total) */
    async saveAll(tick){
      let i = 0, done = 0, bad = 0; const N = PACKS.length;
      await Promise.all(Array.from({length: 4}, async () => { while (i < N){ const j = i++, [code, h] = PACKS[j];
        try { const s = await get("p:" + code); if (!(s && s.h === h)){ const b = await fetchPack(j); if (!(await put("p:" + code, {h, b}))) bad++; } } catch (e) { bad++; }
        tick(++done, N); } }));
      return bad;
    }
  };
}

/* ---------- HotelEng anonymous usage statistics + public stats page + short survey (RYU 2026-11-27, v1.68) ----------
   Copied from PhasaKAO src/stats.js (itself from JeyCampus). No names, no e-mail: each device gets a random id. Events wait in
   this device's storage and are sent in small batches to RYU's Google Sheet (Apps Script: /mnt/project-files/hotel-english-app/stats/Code.gs).
   Not sent from localhost / file previews. STATS_URL empty = nothing is recorded. */
const STATS_URL = /^https:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) && !/claude|anthropic/.test(location.hostname) ? "https://script.google.com/macros/s/AKfycbwZNJ6JYJ7GaqgU56WZoAqklaPSX_KnE2viSEPhSdtvfZC3tazNRqRvitklWNiHx5KGdw/exec" : "";   // RYU 2026-11-27: HotelEng sheet
const ST = (() => {
  const QK = "hoteleng-stats", IK = "hoteleng-id", MAX = 400;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let id = get(IK);
  if (!id){ id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16); put(IK, id); }
  const ua = navigator.userAgent;
  const os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "other";
  const dev = /iPad/.test(ua) || (os === "iOS" && !/iPhone|iPod/.test(ua)) || (os === "Android" && !/Mobile/.test(ua)) ? "tablet" : /iPhone|iPod|Mobile/.test(ua) ? "phone" : "computer";
  const pwa = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const load = () => { try { const q = JSON.parse(get(QK) || "[]"); return Array.isArray(q) ? q : []; } catch (e) { return []; } };
  const stamp = () => { const d = new Date(), z = -d.getTimezoneOffset(), p = n => String(Math.abs(n)).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()) + (z < 0 ? "-" : "+") + p(z / 60 | 0) + ":" + p(z % 60); };
  let busy = false;
  function log(ev, code, a, b){
    if (!STATS_URL) return;
    const q = load(); q.push([stamp(), ev, code || "", a == null ? "" : a, b == null ? "" : b]);
    put(QK, JSON.stringify(q.slice(-MAX)));
  }
  function send(beacon){
    if (!STATS_URL || busy || !navigator.onLine) return;
    const q = load(); if (!q.length) return;
    const n = Math.min(q.length, 100), body = JSON.stringify({id, v: HE_VER, dev, os, pwa, lang: navigator.language || "", ev: q.slice(0, n)});
    const done = () => { const r = load(); put(QK, JSON.stringify(r.slice(n))); };
    if (beacon && navigator.sendBeacon){ if (navigator.sendBeacon(STATS_URL, new Blob([body], {type: "text/plain"}))) done(); return; }
    busy = true;   // text/plain + no-cors: no preflight; the answer cannot be read, a network error rejects
    fetch(STATS_URL, {method: "POST", mode: "no-cors", body, keepalive: body.length < 60000}).then(() => { done(); busy = false; if (load().length) setTimeout(send, 2000); }, () => { busy = false; });
  }
  if (STATS_URL){
    log("open", "", dev, pwa ? "installed" : "browser");
    setTimeout(send, 4000); setInterval(send, 60000);
    addEventListener("online", () => send());
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(true); });
  }
  let last = "";
  return {log, send, meta: () => ({id, v: HE_VER, dev, os, pwa, lang: navigator.language || ""}), lesson(code){ if (code && code !== last){ last = code; log("lesson", code); } }};
})();

/* ---------- public statistics page (도움말 > 사용 통계, RYU 2026-11-25, v1.3) ----------
   Only totals that the sheet's Apps Script adds up (doGet ?stats=1): no device ids, no single person's scores.
   STATS_PUBLIC false = build.js leaves the page out of the menu. Charts are drawn here as SVG (works offline,
   follows the light / dark colors). The last numbers are kept on the device so the page also opens offline. */
const STATS_PUBLIC = true;   // RYU 2026-11-25: show the stats page (도움말 > 사용 통계)
const STP = (() => {
  const CK = "hoteleng-statspage", NS = "http://www.w3.org/2000/svg";
  const AC = {"1": "var(--k1)", "2": "var(--k2)", "3": "var(--k3)", "4": "var(--k4)", "5": "var(--k5)", "6": "var(--k6)", "7": "var(--k7)", "8": "var(--k8)", "9": "var(--muted)"};
  const PAL = ["var(--k1)", "var(--k2)", "var(--k3)", "var(--k4)", "var(--k6)", "var(--k7)", "var(--k5)", "var(--k8)"];
  const fmt = n => n == null || n === "" ? "–" : Number(n).toLocaleString("en-US");
  function el(tag, at, ...k){ const e = document.createElement(tag);   // own small builder: app.js keeps its h() inside its own scope
    for (const n in at || {}) e.setAttribute(n, at[n]);
    for (const c of k.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
    return e; }
  function svg(w, hgt, kids){ const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 " + w + " " + hgt); s.setAttribute("class", "stsvg"); s.setAttribute("role", "img");
    for (const k of kids.flat()) if (k) s.appendChild(k); return s; }
  function sv(tag, at, text){ const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; }
  const card = (title, ko, body, wide) => el("section", {class: "stcard" + (wide ? " wide" : "")}, el("h3", null, title, " ", el("span", {class: "ko"}, ko)), body);
  /* bars over time + a line (two series), labels every few columns */
  function timeChart(rows, aName, bName){
    const W = CW, H = Math.round(Math.min(260, Math.max(200, CW * .3))), L = 34, B = 26, T = 12, n = rows.length || 1, bw = (W - L - 8) / n;
    const maxA = Math.max(1, ...rows.map(r => r[1])), maxB = Math.max(1, ...rows.map(r => r[2]));
    const y = (v, m) => T + (H - T - B) * (1 - v / m), k = [];
    for (let g = 0; g <= 4; g++){ const v = Math.round(maxA * g / 4), yy = y(v, maxA); k.push(sv("line", {x1: L, x2: W - 4, y1: yy, y2: yy, class: "stgrid"}), sv("text", {x: L - 6, y: yy + 4, class: "stax", "text-anchor": "end"}, fmt(v))); }
    rows.forEach((r, i) => { const x = L + i * bw, hh = H - B - y(r[1], maxA);
      k.push(sv("rect", {x: x + bw * .15, y: y(r[1], maxA), width: Math.max(1, bw * .7), height: Math.max(0, hh), rx: 2, style: "fill:var(--k1)"}, null));
      k[k.length - 1].appendChild(sv("title", {}, r[0] + " · " + aName + " " + r[1] + " · " + bName + " " + r[2]));
      const step = Math.ceil(n / Math.max(3, Math.floor(CW / 70))); if (i % step === 0 || i === n - 1) k.push(sv("text", {x: x + bw / 2, y: H - 8, class: "stax", "text-anchor": "middle"}, r[0].length > 7 ? r[0].slice(5) : r[0])); });
    const pts = rows.map((r, i) => (L + i * bw + bw / 2) + "," + y(r[2], maxB)).join(" ");
    if (rows.length > 1) k.push(sv("polyline", {points: pts, class: "stline"}));
    rows.forEach((r, i) => k.push(sv("circle", {cx: L + i * bw + bw / 2, cy: y(r[2], maxB), r: rows.length > 40 ? 1.5 : 3, class: "stdot"})));
    return el("div", null, svg(W, H, k), el("div", {class: "stleg"}, el("span", {class: "sw", style: "background:var(--k1)"}), aName, el("span", {class: "sw ln"}), bName + " (오른쪽 눈금, 최대 " + fmt(maxB) + ")"));
  }
  /* horizontal bars: [label, value, color?, sub-label?] */
  function hbars(rows, unit){
    const max = Math.max(1, ...rows.map(r => r[1]));
    return el("div", {class: "sthb"}, rows.map((r, i) => el("div", {class: "sthr"},
      el("div", {class: "sthl"}, el("span", {class: "ko"}, r[0]), r[3] ? el("small", null, r[3]) : null),
      el("div", {class: "stht"}, el("i", {style: "width:" + (100 * r[1] / max).toFixed(1) + "%;background:" + (r[2] || PAL[i % PAL.length])})),
      el("b", null, fmt(r[1]) + (unit || "")))));
  }
  function donut(rows){
    const tot = rows.reduce((s, r) => s + r[1], 0) || 1, R = 70, C = 2 * Math.PI * R, k = []; let off = 0;
    rows.forEach((r, i) => { const len = C * r[1] / tot; k.push(sv("circle", {cx: 100, cy: 100, r: R, class: "stdn", style: "stroke:" + PAL[i % PAL.length], "stroke-dasharray": len + " " + (C - len), "stroke-dashoffset": -off, transform: "rotate(-90 100 100)"})); off += len; });
    k.push(sv("text", {x: 100, y: 98, class: "stdc", "text-anchor": "middle"}, fmt(tot)), sv("text", {x: 100, y: 118, class: "stax", "text-anchor": "middle"}, "학습자"));
    return el("div", {class: "stdnw"}, svg(200, 200, k), el("ul", {class: "stdl"}, rows.map((r, i) => el("li", null, el("span", {class: "sw", style: "background:" + PAL[i % PAL.length]}), r[0] + " ", el("b", null, Math.round(100 * r[1] / tot) + "%"), " (" + fmt(r[1]) + ")"))));
  }
  function vbars(rows, color){
    const W = CW, H = 170, B = 24, T = 16, n = rows.length, bw = (W - 8) / n, max = Math.max(1, ...rows.map(r => r[1])), k = [];
    rows.forEach((r, i) => { const hh = (H - B - T) * r[1] / max, x = 4 + i * bw;
      k.push(sv("rect", {x: x + bw * .12, y: H - B - hh, width: bw * .76, height: hh, rx: 3, style: "fill:" + (color || "var(--k2)")}));
      if (r[1] && n <= 12) k.push(sv("text", {x: x + bw / 2, y: H - B - hh - 4, class: "stax", "text-anchor": "middle"}, fmt(r[1])));
      if (n <= 12 || i % 3 === 0) k.push(sv("text", {x: x + bw / 2, y: H - 7, class: "stax", "text-anchor": "middle"}, r[0])); });
    return svg(W, H, k);
  }
  let CW = 640;   // chart width in px = the card width, so text keeps its size on a computer
  function draw(box, d){
    CW = Math.max(300, Math.min(1100, (box.clientWidth || 640) - 30));
    const t = d.totals || {}, titles = new Map(Object.keys(B).map(c => [c, [B[c].t, B[c].en]])), areaName = new Map(G.map((g, i) => [String(i + 1), g[0]]));
    const tile = (v, ko, sub) => el("div", {class: "sttile"}, el("b", null, v), el("span", null, ko), sub ? el("small", null, sub) : null);
    const kids = [
      el("div", {class: "sttiles"},
        tile(fmt(t.devices), "학습자", "기기 수"), tile(fmt(t.returning), "다시 온 학습자", "2일 이상"),
        tile(fmt(t.lessons), "묶음 열람"), tile(t.perLearner == null ? "–" : t.perLearner, "1인당 묶음"),
        tile(fmt(t.quizzes), "퀴즈 완료"), tile(t.quizAvg == null ? "–" : t.quizAvg + "%", "퀴즈 평균"),
        tile(fmt(t.toeic), "TOEIC 문제 세트", t.toeicAvg == null ? null : "평균 " + t.toeicAvg + "%"), tile(fmt(t.mocks), "모의 면접 질문"),
        tile(fmt(t.plays), "음성 재생")),
      d.daily && d.daily.length ? card("날마다", "학습자 · 묶음 열람", timeChart(d.daily, "학습자", "묶음 열람"), true) : null,
      d.monthly && d.monthly.length > 1 ? card("달마다", "학습자 · 묶음 열람", timeChart(d.monthly, "학습자", "묶음 열람"), true) : null,
      d.top && d.top.length ? card("많이 본 묶음", "Top 10", hbars(d.top.slice(0, 10).map(r => { const ti = titles.get(r[0]); return [ti ? ti[0] : r[0], r[1], AC[r[0].split("-")[0]], (ti && ti[1] ? ti[1] + " · " : "") + r[0]]; })), true) : null,
      d.areas && d.areas.length ? card("메뉴별 열람", "", hbars(d.areas.map(r => [areaName.get(String(r[0])) || r[0], r[1], AC[r[0]]]))) : null,
      d.devices && d.devices.length ? card("기기", "", donut(d.devices.map(r => [{phone: "휴대폰", tablet: "태블릿", computer: "컴퓨터"}[r[0]] || r[0], r[1]]))) : null,
      d.os && d.os.length ? card("운영체제", "", hbars(d.os)) : null,
      d.survey && d.survey.n ? card("만족도 설문", "", el("div", null, el("div", {class: "sttiles"}, tile(fmt(d.survey.n), "응답"), tile(d.survey.avg == null ? "–" : d.survey.avg + " ★", "평균 별점"), tile(d.survey.recPct == null ? "–" : d.survey.recPct + "%", "추천 의향")), vbars(["★1", "★2", "★3", "★4", "★5"].map((l, i) => [l, d.survey.dist[i] || 0]), "var(--k5)")), true) : null,
      d.quizHist && d.quizHist.some(Boolean) ? card("퀴즈 점수 분포", "", vbars(["0–19%", "20–39%", "40–59%", "60–79%", "80–100%"].map((l, i) => [l, d.quizHist[i] || 0]), "var(--good)"), true) : null,
      d.hours && d.hours.some(Boolean) ? card("공부하는 시간", "한국 시간", vbars(d.hours.map((v, i) => [String(i), v]), "var(--k6)"), true) : null,
      el("p", {class: "stnote"}, "업데이트 " + (d.updated || "–") + (d.first ? " · " + d.first + "부터" : "") + ". 이름 없이 모은 전체 합계입니다. 한 사람의 점수는 보이지 않아요.")];
    box.replaceChildren(el("div", {class: "stwrap"}, kids));
  }
  function page(box){ requestAnimationFrame(() => page2(box)); }   // after the page is on screen, so the cards have their width
  function page2(box){
    let old = null; try { old = JSON.parse(localStorage.getItem(CK) || "null"); } catch (e) {}
    if (window.__STATS_DEMO){ draw(box, window.__STATS_DEMO); return; }   // screenshots and tests only
    if (old) draw(box, old); else box.replaceChildren(el("p", {class: "empty"}, STATS_URL ? "통계를 불러오는 중…" : "통계는 앱 주소(hoteleng.pages.dev)에서 볼 수 있어요."));
    if (!STATS_URL) return;
    fetch(STATS_URL + "?stats=1", {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || !d.totals) throw 0; try { localStorage.setItem(CK, JSON.stringify(d)); } catch (e) {} if (box.isConnected) draw(box, d); })
      .catch(() => { if (!old && box.isConnected) box.replaceChildren(el("p", {class: "empty"}, "통계를 불러오지 못했어요. 인터넷에 연결된 뒤 다시 열어 주세요.")); });
  }
  return {page};
})();

/* ---------- short satisfaction survey (RYU 2026-11-25, v1.11) ----------
   Four questions: stars, most helpful menu, recommend to a friend, a free comment. Sent once per device to the same
   Apps Script (sheet "survey"); the public stats page shows only the totals (number of answers, average stars).
   Offered under the 내 학습 card after 5 lessons on 2 different days; "Later" asks again in 3 days; always open in 도움말. */
const SV = (() => {
  const DK = "hoteleng-survey", PK = "hoteleng-svq";
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  function el(tag, at, ...k){ const e = document.createElement(tag);
    for (const a in at || {}) if (at[a] != null){ if (a.startsWith("on")) e.addEventListener(a.slice(2), at[a]); else e.setAttribute(a, at[a]); }
    for (const x of k.flat(9)) if (x != null && x !== false) e.append(x.nodeType ? x : String(x)); return e; }
  const state = () => { try { return JSON.parse(get(DK) || "{}"); } catch (e) { return {}; } };
  const today = () => new Date().toISOString().slice(0, 10);
  function flush(){
    const p = get(PK); if (!p || !STATS_URL || !navigator.onLine) return;
    fetch(STATS_URL, {method: "POST", mode: "no-cors", body: p, keepalive: true}).then(() => put(PK, ""), () => {});
  }
  function form(box, inPage){
    const st = state();
    if (st.done){ box.replaceChildren(el("div", {class: "svcard svdone"},
      el("p", null, el("b", null, "의견 고마워요! "), "앱을 고치는 데 잘 쓸게요."))); return; }
    const a = {stars: 0, menu: "", rec: "", text: ""};
    const menus = G.slice(0, -1).map((g, i) => [String(i + 1), g[0]]);
    const stars = el("div", {class: "svstars", role: "radiogroup", "aria-label": "별점"});
    const more = el("div", {class: "svmore", hidden: ""});
    const chip = (grp, key, val, label) => el("button", {type: "button", class: "svchip", "data-v": val, onclick: ev => { a[key] = val;
      for (const b of grp.querySelectorAll(".svchip")) b.classList.toggle("on", b.dataset.v === val); }}, label);
    for (let i = 1; i <= 5; i++) stars.append(el("button", {type: "button", class: "svstar", "aria-label": i + "점", onclick: () => { a.stars = i;
      stars.querySelectorAll(".svstar").forEach((b, k) => b.classList.toggle("on", k < i)); more.hidden = false; }}, "★"));
    const mg = el("div", {class: "svchips"}); menus.forEach(m => mg.append(chip(mg, "menu", m[0], m[1])));
    const rg = el("div", {class: "svchips"}); [["yes", "네"], ["maybe", "글쎄요"], ["no", "아니요"]].forEach(r => rg.append(chip(rg, "rec", r[0], r[1])));
    const ta = el("textarea", {class: "svtext", maxlength: "300", rows: "3", placeholder: "바라는 점이나 고칠 점 (선택)"});
    const send = () => {
      if (!a.stars) return;
      a.text = ta.value.trim().slice(0, 300);
      const m = ST.meta(); put(PK, JSON.stringify(Object.assign(m, {survey: a})));
      put(DK, JSON.stringify({done: today()})); flush(); form(box, inPage); if (!inPage) setTimeout(() => box.replaceChildren(), 4000);
    };
    more.append(
      el("p", {class: "svq"}, "가장 도움이 된 메뉴는?"), mg,
      el("p", {class: "svq"}, "친구에게 추천할래요?"), rg,
      ta, el("div", {class: "svbtns"}, el("button", {type: "button", class: "btn primary", onclick: send}, "보내기")));
    box.replaceChildren(el("div", {class: "svcard"},
      inPage ? null : el("button", {type: "button", class: "svx", "aria-label": "나중에", title: "나중에", onclick: () => {
        const d = new Date(); d.setDate(d.getDate() + 3); put(DK, JSON.stringify({later: d.toISOString().slice(0, 10)})); box.replaceChildren(); }}, "×"),
      el("div", {class: "svhead"},
        el("p", {class: "svq"}, el("b", null, "HotelEng 어때요? "), "별을 눌러 주세요.")), stars, more));
  }
  /* offer it under the 내 학습 card: seen = lessons opened, days = study days */
  function offer(box, seen, days){
    if (!box || !STATS_URL) return; const st = state();
    if (st.done || (st.later && st.later > today()) || seen < 5 || days < 2){ if (!box.querySelector(".svmore:not([hidden])")) box.replaceChildren(); return; }
    if (!box.firstChild) form(box, false);
  }
  if (STATS_URL){ setTimeout(flush, 5000); addEventListener("online", flush); }
  return {form, offer};
})();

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

/* 호텔서비스 영어 — app logic. DATA (bundles) and AUD (mp3 clips) are injected by build.py. */
const $ = id => document.getElementById(id), $$ = s => [...document.querySelectorAll(s)];
const ICO = {
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  rep: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 4.5h4.5v15h-4.5zM14 4.5h4.5v15h-4.5z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.5 5.5h13v13h-13z"/></svg>'};
const PSPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const PICO = {pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>', play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor"/></svg>'};
function ico(n){ const s = document.createElement("span"); s.className = "ico"; s.setAttribute("aria-hidden", "true"); s.innerHTML = ICO[n]; return s; }
function h(tag, attrs, ...kids){
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)){
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "hidden" || k === "disabled") el[k] = !!v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false && c !== "") el.append(c.nodeType ? c : String(c));
  return el;
}
const spk = () => h("button", {class: "spk", type: "button", "aria-label": "듣기"}, ico("spk"));
const LV = {"하": "초급", "중": "중급", "상": "실무"};
const WHO = {G: "손님", S: "직원", A: "A", B: "B", I: "면접관", C: "지원자"};
const MALE = new Set(["G", "A", "I"]);

/* ---------- data index ---------- */
const G = DATA.g, B = DATA.b;
const ORDER = [];             // every bundle code in app order
G.forEach(g => g[1].forEach(s => s[1].forEach(c => ORDER.push(c))));
const at = new Map(ORDER.map((c, i) => [c, i]));
const gOf = c => +c.split("-")[0], sOf = c => c.split("-").slice(0, 2).join("-");
const HELP = G.length;    // 도움말 is the last menu, with sub-tabs and bundles like the others (kor-app / lao-app)
const HELP0 = G[HELP - 1][1][0][1][0];
const isInfo = c => !!(B[c] && B[c].info);
const isMock = c => !!(B[c] && B[c].mk);

/* ---------- state ---------- */
const LS = "hoteleng-v2";
let S = {code: ORDER[0], mode: "learn", rep: 2, rate: 1, lastA: {}, lastS: {}};
try { Object.assign(S, JSON.parse(localStorage.getItem(LS) || "{}")); } catch (e) {}
if (S.code === "help") S.code = HELP0;
if (!at.has(S.code)) S.code = ORDER[0];
function save(){ try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }

/* ---------- sound: own mp3 when the build made one, otherwise the device's English voice ----------
   voice codes: m = man (guest, A, interviewer), f = woman (staff, B, candidate, words), f2 / m2 = a second woman / man.
   A bundle's vo map sets a speaker's voice, e.g. {"G": "f2"} when the guest is a woman (RYU 2026-11-23). */
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { if (synth) voices = synth.getVoices().filter(v => /^en[-_](US|GB|AU|CA)/i.test(v.lang)); };
if (synth){ loadVoices(); synth.onvoiceschanged = loadVoices; }
/* device voices: a man's voice for m, a woman's for f (US first, then any English); a second voice for m2 / f2.
   When the device has no man's voice (e.g. only "Google US English"), the pitch is lowered so A and B still sound different. */
const FEM_RE = /female|samantha|jenny|aria|zira|ava|allison|susan|karen|emma|michelle|victoria|moira|tessa|fiona|serena|nicky|joelle|kathy|shelley|sandy|flo|google us english|libby|sonia|natasha|hazel|catherine/i,
      MAL_RE = /\bmale\b|guy|david|alex|daniel|tom\b|aaron|mark|andrew|brian|christopher|eric|ryan|rishi|arthur|oliver|gordon|reed|rocko|eddy|evan|nathan|ralph|albert|junior|grandpa|lee\b|thomas|james|william|george|google uk english male/i;
function voiceList(code){
  const us = voices.filter(v => /en[-_]US/i.test(v.lang));
  const isF = x => FEM_RE.test(x.name) && !/\bmale\b/i.test(x.name.replace(/female/i, "")), isM = x => MAL_RE.test(x.name) && !/female/i.test(x.name);
  const want = code[0] === "m" ? isM : isF;
  const L = us.filter(want).concat(voices.filter(x => !/en[-_]US/i.test(x.lang)).filter(want));
  return L;
}
/* a lower pitch makes many phone engines speak slower too (RYU: the man was much slower), so the pitch only goes down a little
   and the rate goes up a little to match; some men's voices are slow on their own */
const SLOW_RE = /google uk english male|\bfred\b|\bdaniel\b|\brishi\b/i;
function pickVoice(code){
  if (!voices.length) return {v: null, pitch: code[0] === "m" ? 0.85 : code[1] === "2" ? 1.15 : 1, rate: code[0] === "m" ? 1.12 : 1};
  const L = voiceList(code), i = code[1] === "2" ? 1 : 0;
  if (L.length){ const v = L[i] || L[0]; return {v, pitch: L[i] ? 1 : code[0] === "m" ? 0.88 : 1.12, rate: (L[i] ? 1 : code[0] === "m" ? 1.08 : 1) * (SLOW_RE.test(v.name) ? 1.12 : 1)}; }
  // no voice of that sex on this device: use what there is, with a lower (man) or higher (second woman) pitch
  const any = voiceList(code[0] === "m" ? "f" : "m")[0] || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0];
  return {v: any, pitch: code[0] === "m" ? 0.85 : 1.15, rate: code[0] === "m" ? 1.12 : 1};
}
const vOf = (b, who) => (b && b.vo && b.vo[who]) || (MALE.has(who) ? "m" : "f");
const clipKey = (t, v) => v + "|" + t.trim();
const AEL = new Audio();
/* audio packs (RYU 2026-11-25: "묶음마다 묶어서 개수를 줄여서", like kor-app v2.65): on the site AUD[key] = "<clip id>.<home pack number>" and the
   clips of one bundle come in one file audio/p/<code>.bin (audiopack.js, kept in IndexedDB "hoteleng-audio"). The preview has data: URIs instead. */
window.AUDIO_PACKS = typeof APK !== "undefined" ? APK : [];
window.AUDIO_INDEX = {}; for (const k in AUD){ const u = AUD[k]; if (u.slice(0, 5) !== "data:"){ const i = u.indexOf("."); window.AUDIO_INDEX[u.slice(0, i)] = +u.slice(i + 1); } }
const AP = makeAudioPack({db: "hoteleng-audio"});
/* phones (iPhone above all) only let a page play sound that starts from a tap: the first tap plays a short silent mp3 on the
   same audio element, so later clips that start after a pause can play too (RYU 2026-11-23: no sound on the phone) */
const SILENT = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NYwAAAAAAAAAAAAEluZm8AAAAPAAAABwAAAqwAXl5eXl5eXl5eXl5eXl55eXl5eXl5eXl5eXl5eZSUlJSUlJSUlJSUlJSUr6+vr6+vr6+vr6+vr6+vysrKysrKysrKysrKysrl5eXl5eXl5eXl5eXl5f//////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEIAAAAAAAAAKsXdbMjQAAAAAAAAAAAAAA//MoxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxDsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxHYAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxLEAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
let unlocked = false;
function unlockAudio(){
  if (unlocked) return; unlocked = true;
  try { if (!AEL.src || AEL.paused){ AEL.src = SILENT; const pr = AEL.play(); if (pr && pr.catch) pr.catch(e => { if (e && e.name === "NotAllowedError") unlocked = false; }); } } catch (e) { unlocked = false; }
  try { if (synth){ const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } } catch (e) {}
}
["touchend", "click", "keydown"].forEach(t => document.addEventListener(t, unlockAudio, {capture: true, passive: true}));
let P = {tok: 0, mode: null, paused: false, hold: false, skip: 0}, CUR_END = null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* background play (RYU 2026-11-24: keep playing with the app in the background or the screen off): phones stop a page's
   timers once its sound stops, so the pauses between sentences play the silent mp3 in a loop on the same audio element
   and end on its timeupdate as well as on a timer; the sound never stops while a bundle plays */
function gap(ms){
  if (!P.mode) return sleep(ms);
  return new Promise(r => {
    const t0 = Date.now(); let fin = false, to = 0;
    const end = () => { if (fin) return; fin = true; clearTimeout(to); AEL.ontimeupdate = null; if (AEL.src === SILENT){ AEL.loop = false; if (!P.mode) AEL.pause(); } r(); };
    to = setTimeout(end, ms);
    try { AEL.onended = AEL.onerror = null; AEL.ontimeupdate = () => { if (Date.now() - t0 >= ms) end(); }; if (AEL.src !== SILENT) AEL.src = SILENT; AEL.loop = true; AEL.playbackRate = 1; const pr = AEL.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  });
}
function quiet(){ if (synth) try { synth.cancel(); if (synth.paused) synth.resume(); } catch (e) {} try { AEL.onended = AEL.onerror = null; AEL.loop = false; AEL.pause(); } catch (e) {} const f = CUR_END; CUR_END = null; if (f) f(); }
/* v2.7.0 (RYU 2026-12-06, as SpeakWorld v1.94 / PhasaKAO v3.97): the English text (.k) of the playing line turns blue and a soft
   highlighter glow follows the part being read: the clip is decoded once to find where the voice is, and the voiced time is spread
   over the letters (spaces and punctuation count little). Colour only (CSS background with --kx/--ky/--ka in he2.css), nothing moves. */
const KENV = {}; let KCTX = null, KGEN = 0, KIDX = 0;
const KSEG = (() => { try { return new Intl.Segmenter("en", {granularity: "grapheme"}); } catch (e) { return null; } })();
function kenv(key, url){ if (KENV[key]) return KENV[key];
  KENV[key] = fetch(url).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { if (!KCTX){ const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; KCTX = new C(1, 1, 24000); } const pr = KCTX.decodeAudioData(b, ok, no); if (pr && pr.then) pr.then(ok, no); })).then(ab => {
    const d = ab.getChannelData(0), fl = Math.round(ab.sampleRate * .01), n = Math.floor(d.length / fl), e = new Float32Array(n); let mx = 0;
    for (let i = 0; i < n; i++){ let s2 = 0; for (let j = i * fl, J = j + fl; j < J; j++) s2 += d[j] * d[j]; e[i] = Math.sqrt(s2 / fl); if (e[i] > mx) mx = e[i]; }
    const v = new Uint8Array(n); for (let i = 0; i < n; i++) v[i] = e[i] > mx * .1 ? 1 : 0;
    for (let i = 0; i < n;){ if (v[i]){ i++; continue; } let j = i; while (j < n && !v[j]) j++; if (i > 0 && j < n && j - i < 9) for (let q = i; q < j; q++) v[q] = 1; i = j; }
    const cum = new Float32Array(n + 1); for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + v[i]; return {cum, tot: cum[n] || 1, n};
  }).catch(() => null);
  return KENV[key]; }
function karaEl(){ const n = document.querySelector(".now"); if (!n) return null; const ks = n.querySelectorAll(".k"), ix = n.dataset.say2 ? KIDX : 0; return ks[Math.min(ix, ks.length - 1)] || null; }
/* v2.8.0 (RYU 2026-12-06, as SpeakWorld v1.96.0): the glow moves word by word and slides to the next word in about 0.15 s */
function karaMap(t){ if (t._km && t._kmt === t.textContent) return t._km; const g = [], W = []; let tot = 0, cur = null; const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (let nd; (nd = w.nextNode());){ const s = nd.nodeValue, parts = KSEG ? [...KSEG.segment(s)].map(x => [x.index, x.segment]) : [...s].map((c, i) => [i, c]);
    for (const [i, c] of parts){ const sp = /^\s+$/.test(c), pu = /^[\p{P}\p{S}]+$/u.test(c), wt = sp ? .35 : pu ? .15 : 1, q = {nd, i, l: c.length, a: tot, b: tot + wt}; g.push(q);
      if (sp) cur = null; else if (!cur){ cur = {s: q, e: q, a: q.a}; W.push(cur); } else cur.e = q;
      tot += wt; } }
  for (let k = 0; k < W.length; k++) W[k].b2 = k + 1 < W.length ? W[k + 1].a : tot;   // the space after a word counts as its time
  t._km = {g, W, tot: tot || 1}; t._kmt = t.textContent; return t._km; }
function karaOff(t){ if (!t) return; t.classList.remove("kara"); t.style.removeProperty("--kx"); t.style.removeProperty("--ky"); t.style.removeProperty("--ka"); t.style.removeProperty("--kw"); }
function kara(key, url, a, alive){ const gen = ++KGEN; document.querySelectorAll(".kara").forEach(karaOff);
  let env = null, x = null, y = null, kw = 0, mv = null, al = 0, last = null; kenv(key, url).then(r => { env = r; }); const rng = document.createRange();
  const step = () => { if (gen !== KGEN){ if (last && last !== karaEl()) karaOff(last); return; }
    const t = karaEl(); if (last && last !== t) karaOff(last); last = t;
    if (!alive() || a.ended){ karaOff(t); return; }
    if (t && a.duration){ const ct = a.currentTime; let p;
      if (env){ const f = Math.min(env.n, Math.max(0, Math.floor(ct * 100))); p = env.cum[f] / env.tot; } else p = Math.min(1, Math.max(0, (ct - .22) / Math.max(.3, a.duration - .95)));
      al += ((p > 0 && p < 1 && !a.paused ? 1 : 0) - al) * .18;
      const m = karaMap(t), pos = p * m.tot, wd = m.W.find(q => q.b2 > pos) || m.W[m.W.length - 1];
        if (wd){ try { rng.setStart(wd.s.nd, wd.s.i); rng.setEnd(wd.e.nd, wd.e.i + wd.e.l);
          const rs = rng.getClientRects(), r = rs[0] || rng.getBoundingClientRect(), tr = t.getBoundingClientRect(), sc = t.offsetWidth && tr.width ? t.offsetWidth / tr.width : 1;
          let L = r.left, R = r.right; for (const q of rs) if (Math.abs(q.top - r.top) < 2){ L = Math.min(L, q.left); R = Math.max(R, q.right); }
          const tx = ((L + R) / 2 - tr.left) * sc, ty = (r.top + r.height / 2 - tr.top) * sc, tw = (R - L) * sc, now = performance.now();
          if (x === null){ x = tx; y = ty; kw = tw; mv = null; } else if (!mv || mv.w !== wd) mv = {w: wd, t0: now, x0: x, y0: y, w0: kw};
          if (mv){ const u = Math.min(1, (now - mv.t0) / 150), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; x = mv.x0 + (tx - mv.x0) * e; y = mv.y0 + (ty - mv.y0) * e; kw = mv.w0 + (tw - mv.w0) * e; }
          t.classList.add("kara"); t.style.setProperty("--kx", x.toFixed(1) + "px"); t.style.setProperty("--ky", y.toFixed(1) + "px"); t.style.setProperty("--kw", (kw / 2).toFixed(1) + "px"); t.style.setProperty("--ka", al.toFixed(3)); } catch (e) {} } }
    requestAnimationFrame(step); };
  requestAnimationFrame(step); }
function speakOne(text, v){
  return new Promise(res => {
    const done = () => { if (CUR_END === done) CUR_END = null; res(); };
    CUR_END = done;
    const src = AUD[clipKey(text, v)];
    if (src){
      const play = url => { if (CUR_END !== done) return; if (!url) return tts();
        AEL.ontimeupdate = null; AEL.loop = false; AEL.src = url; AEL.playbackRate = +S.rate || 1; AEL.onended = AEL.onerror = done; AEL.play().catch(done); if (!/[\uAC00-\uD7A3]/.test(text) && url.slice(0, 5) !== "data:") kara(src, url, AEL, () => CUR_END === done); };
      if (src.slice(0, 5) === "data:") return play(src);
      const id = src.slice(0, src.indexOf(".")), now = AP.now(id);
      if (now) return play(now);
      /* the pack is not in memory yet: keep the player going with the silent mp3 (a phone lets sound start only from the tap,
         and stops a page whose sound stops), then play the clip when the pack arrives; the device voice if it cannot be had */
      try { AEL.onended = AEL.onerror = null; AEL.ontimeupdate = null; if (AEL.src !== SILENT) AEL.src = SILENT; AEL.loop = true; AEL.playbackRate = 1; const pr = AEL.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
      AP.url(id).then(play, () => play(null)); return;
    }
    tts();
   function tts(){
    if (!synth){ setTimeout(done, 400); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = +S.rate || 1;
    /* Chrome can drop an utterance it has garbage-collected and never send onend, which stopped repeats:
       keep a reference, and go on anyway once the line must have finished */
    window.__utt = u;
    const est = 2500 + text.length * 110 / (+S.rate || 1);
    let wd = setTimeout(function tick(){ if (CUR_END !== done) return; if (P.paused || synth.speaking && !synth.paused && Date.now() - t0 < est * 2) { wd = setTimeout(tick, 500); return; } done(); }, est); const t0 = Date.now();
    const pk = pickVoice(v); if (pk.v) u.voice = pk.v; u.pitch = pk.pitch; u.rate = Math.min(2, (+S.rate || 1) * (pk.rate || 1));
    u.onend = u.onerror = done; synth.speak(u);
   }
  });
}
async function waitPause(tok){ while (P.paused && tok === P.tok) await sleep(150); return tok === P.tok; }
async function say(tok, text, v){ if (tok !== P.tok) return false; await speakOne(text, v || "f"); return waitPause(tok); }
/* bottom bar: [menu-sub-bundle/bundles in the sub] sentence/sentences · text, like lao-app (RYU 2026-11-23) */
function showPlayer(t, i, n){
  $("player").hidden = false; document.body.classList.add("has-player");
  const c = S.code, nb = (G[gOf(c) - 1][1].find((x, j) => gOf(c) + "-" + String(j + 1).padStart(2, "0") === sOf(c)) || [0, []])[1].length;
  const sp = h("span", {class: "pspk", "aria-hidden": "true"}); sp.innerHTML = PSPK;
  $("pt").replaceChildren(sp, h("span", {class: "pw"}, "[" + c + "/" + String(nb).padStart(2, "0") + "]" + (n ? " " + i + "/" + n : "")), " · " + t);
  mediaInfo(t, c);
}
/* lock screen / notification: what is playing, with play·pause, previous·next sentence (RYU 2026-11-24) */
let MS_ON = false;
function mediaInfo(t, c){
  const ms = navigator.mediaSession; if (!ms) return;
  try {
    const b = B[c] || {};
    ms.metadata = new MediaMetadata({title: t, artist: (b.t || "") + " · " + c, album: "호텔서비스 영어", artwork: [{src: "icon-192.png", sizes: "192x192", type: "image/png"}, {src: "icon-512.png", sizes: "512x512", type: "image/png"}]});
    ms.playbackState = P.paused ? "paused" : "playing";
    if (MS_ON) return; MS_ON = true;
    const H = [["play", () => { if (P.paused || P.hold) togglePause(); }], ["pause", () => { if (!P.paused) togglePause(); }],
      ["previoustrack", () => skipBy(-1)], ["nexttrack", () => skipBy(1)], ["stop", () => stopPlay()]];
    for (const [a, f] of H) try { ms.setActionHandler(a, f); } catch (e) {}
  } catch (e) {}
}
function pauseLabel(){ const b = $("ppause"); if (!b) return; const go = P.paused || (P.hold && P.els && P.els.length > 1 && !LINE);
  b.querySelector(".bt").textContent = P.paused ? "재개" : go ? "계속" : "일시정지"; b.querySelector(".pico").innerHTML = go ? PICO.play : PICO.pause; }
function stopPlay(){ LINE = null; if (GRP){ GRP.classList.toggle("on", false); GRP = null; } const cr = document.getElementById("ctlrep"); if (cr) delete cr.dataset.on; P.tok++; P.mode = null; P.paused = false; P.hold = false; P.skip = 0; quiet(); $$(".now").forEach(x => x.classList.remove("now")); $("player").hidden = true; document.body.classList.remove("has-player"); pauseLabel(); try { if (navigator.mediaSession) navigator.mediaSession.playbackState = "none"; } catch (e) {} }
function togglePause(){
  if (!P.mode) return;
  if (P.hold && P.els && P.els.length > 1 && !LINE){ P.hold = false; P.skip = 1; if (P.paused){ P.paused = false; } quiet(); pauseLabel(); return; }   // release the held sentence, go on
  P.paused = !P.paused;
  try {
    if (P.paused){ if (AEL.src && !AEL.paused) AEL.pause(); else if (synth) synth.pause(); }
    else { if (AEL.src && AEL.paused && CUR_END && !AEL.ended) AEL.play().catch(() => {}); if (synth) synth.resume(); }
  } catch (e) {}
  pauseLabel(); try { if (navigator.mediaSession) navigator.mediaSession.playbackState = P.paused ? "paused" : "playing"; } catch (e) {}
}
/* ← →: previous / next line while a bundle plays */
function skipBy(d){ if (P.mode !== "seq") return; P.skip = d; if (P.paused){ P.paused = false; pauseLabel(); } quiet(); }
/* what one element says, in order: [[voice, text], …] */
function segs(el){
  if (el.dataset.seq) return JSON.parse(el.dataset.seq);
  const out = [[el.dataset.v || "f", el.dataset.say]];
  if (el.dataset.say2) out.push([el.dataset.v2 || "f", el.dataset.say2]);
  return out;
}
const nextCode = () => { const c = ORDER[at.get(S.code) + 1]; return c && !isInfo(c) && !isMock(c) ? c : undefined; };
function chainOn(){ const nx = nextCode(); if (!nx){ stopPlay(); return; } go(nx); gap(500).then(() => playBundle(true)); }
/* plays elements in order, each S.rep times; chain = go on to the next bundles (C)
   v1.78 (RYU 2026-11-30, as SpeakWorld v1.3.0): 횟수 1–5 or ∞ (S.rep 0). One line alone = the chosen count, then stop (∞ = until tapped again);
   a list (bundle, group, cards) takes ∞ as 5; a line tapped during a list repeats the chosen count, then the list goes on. Pauses halved. Enter removed. */
const repN = one => +S.rep || (one ? Infinity : 5);
/* keep the sentence being read in view: when it reaches the bottom 10% of the screen (or is above it),
   scroll so it sits about 10% from the top (RYU 2026-11-23) */
let STH = 0;
function follow(el){   /* = PhasaKAO core play v1.5 / SpeakWorld v1.44.0 (RYU 2026-12-03): the playing line sits about 1/3 from the top of the space between the sticky menu bar and the player bar;
     a word-card list that fits on one screen is only kept in view, a longer one moves only when the playing card is (partly) off screen */
  const r = el.getBoundingClientRect(), pl = $("player"), dk = document.querySelector("#dock .dkbar"), ph = dk && dk.offsetParent ? dk.getBoundingClientRect().height + 16 : pl && !pl.hidden ? pl.getBoundingClientRect().height + 16 : 0, H = innerHeight - ph;
  const sk = $("stick"); let t0 = 0; if (sk && !sk.hidden){ t0 = Math.max(0, sk.getBoundingClientRect().bottom); if (t0) STH = t0; }
  const mv = d => { if (Math.abs(d) > 12) window.scrollBy({top: d, behavior: "smooth"}); };
  const wl = el.closest && el.closest(".wcards");
  if (wl){ const w = wl.getBoundingClientRect(), tw = t0 || STH; if (w.height <= H - tw - 16){ mv(w.top < tw + 8 ? w.top - tw - 8 : w.bottom > H - 8 ? w.bottom - H + 8 : 0); return; }
    if (r.top >= t0 + 4 && r.bottom <= H - 4) return; }
  if (!t0 && STH && r.top + r.height / 2 > H / 3) t0 = STH;
  let d = r.top + r.height / 2 - (t0 + (H - t0) / 3); if (r.top - d < t0 + 8) d = r.top - t0 - 8;
  mv(d);
}
async function playEls(els, chain, loop, from){
  const was = !!P.mode; stopPlay(); const tok = ++P.tok; P.mode = els.length > 1 || chain || loop ? "seq" : "single"; P.chain = !!chain;
  if (was){ await sleep(150); if (tok !== P.tok) return; }   // speak() right after cancel() is sometimes dropped (Chrome, Safari)
  let i = Math.max(0, Math.min(els.length - 1, from | 0)); P.els = els; const one = P.mode === "single";   // v2.22.0: from = start line (voice 시작)
  while (i < els.length){
    if (tok !== P.tok) return;
    const el = els[i]; P.i = i;
    $$(".now").forEach(x => x.classList.remove("now")); el.classList.add("now");
    if (window.HE_REC) HE_REC.passed(el);   // v2.31.0: the recorder box under another line closes first
    follow(el);
    const sg = segs(el);
    for (let k = 0; k < (P.hold ? repN(true) : repN(one)); k++){
      for (let j = 0; j < sg.length; j++){
        showPlayer(((P.hold || one) && repN(true) === Infinity ? "∞ · " : "") + sg[j][1], i + 1, els.length);
        KIDX = j;   // v2.7.0: which English line of a pair the glow follows
        if (!(await say(tok, sg[j][1], sg[j][0]))) return;
        if (P.skip) break;
        if (j < sg.length - 1){ await gap(150); if (!(await waitPause(tok))) return; }
      }
      if (P.skip) break;
      await gap(225); if (!(await waitPause(tok))) return;
      if (P.skip) break;
    }
    /* v2.18.0 (RYU 2026-12-08): a tap on another line or ← → while a line is held moves the hold there (the list stays alive) */
    if (P.jumpEl){ const j = els.indexOf(P.jumpEl); P.jumpEl = null; if (j >= 0){ i = j; P.skip = 0; continue; } }   // v2.22.0 voice 다시: this line again from its start
    if (P.skip){ i = Math.max(0, Math.min(els.length - 1, i + P.skip)); P.skip = 0; continue; }
    if (P.hold){ P.hold = false; pauseLabel(); }   // a tapped line played its count: the list goes on
    i++;
    if (loop && i >= els.length){ i = 0; await gap(300); if (!(await waitPause(tok))) return; }   // group repeat: after the last line, back to the first (RYU 2026-11-23)
  }
  if (tok !== P.tok) return;
  if (chain) return chainOn();
  stopPlay();
}
/* G: this bundle · C: this bundle and the next ones */
/* a speaker or a tap on a sentence box: that sentence over and over until a second tap or 정지 (RYU 2026-11-23) */
let LINE = null;
function lineRep(el){
  if (LINE === el && P.mode){ stopPlay(); return; }
  /* like lao-app: while a group or bundle plays, tapping one of its sentences holds that sentence (∞);
     tapping it again (v2.18.0) or Space lets the group go on from the next sentence */
  if (P.mode === "seq" && !LINE && P.els && P.els.includes(el) && P.els.length > 1){
    const idx = P.els.indexOf(el);
    if (P.hold && P.i === idx){ P.hold = false; P.skip = 1; if (P.paused) P.paused = false; quiet(); pauseLabel(); return; }   // v2.18.0 RYU 2026-12-08: tapped again = the list goes on from the next line
    P.hold = true; if (P.paused){ P.paused = false; pauseLabel(); }
    if (idx !== P.i){ P.skip = idx - P.i; quiet(); }
    pauseLabel(); return;
  }
  playEls([el], false, false); LINE = el;   // v1.78: the chosen count, then stop (∞ = until tapped again); TOEIC question audio the same
}
/* 대화 반복 · 단어 반복 · 문장 반복: the group plays round and round until 정지 (Esc) or a second tap */
let GRP = null;
function groupRep(ev, els){
  const b = ev.currentTarget;
  if (GRP === b && P.mode){ stopPlay(); return; }
  playEls(els, false, true); P.mode = "seq"; GRP = b; b.classList.add("on");
}
const bundleEls = () => $$("#view [data-say]").filter(x => !x.closest(".tq"));
function playBundle(chain, fromEl){
  const cr = $("ctlrep");
  if (query || isInfo(S.code) || isMock(S.code)) return;
  ST.log("play", S.code, chain ? "all" : "lesson");   // usage statistics (v1.68)
  if (S.mode === "cards"){ playCardsAll(chain); if (cr) cr.dataset.on = chain ? "chain" : "bundle"; return; }
  if (S.mode !== "learn") return;
  const els = bundleEls();
  if (!els.length){ if (chain) chainOn(); return; }
  playEls(els, chain, !chain, fromEl ? Math.max(0, els.indexOf(fromEl)) : 0); if (cr) cr.dataset.on = chain ? "chain" : "bundle";
}
/* v2.22.0 (RYU 2026-12-12): the player for the voice commands (src/vc.js, = PhasaKAO window.PK_PL / core play) */
window.HE_PL = {P, stopPlay, togglePause, quiet, skipBy: d => { if (P.mode === "seq") return skipBy(d); if (P.mode === "single" && P.els && P.els[0]){ const L = bundleEls(), j = L.indexOf(P.els[0]) + d; if (L[j]){ playEls([L[j]], false, false); LINE = L[j]; } } }   /* one line: 다음/이전 = the next/previous line alone, the same count */, playBundle,
  playSingle: el => { stopPlay(); playEls([el], false, false); LINE = el; }, playCard: c => { stopPlay(); playCard(c); },
  mark: el => { document.querySelectorAll(".now").forEach(x => x.classList.remove("now")); if (el) el.classList.add("now"); },
  speakOne: t => new Promise(ok => { try { const u = new SpeechSynthesisUtterance(t), v = synth && synth.getVoices().find(x => /^ko([-_]|$)/i.test(x.lang)); u.lang = "ko-KR"; if (v) u.voice = v; u.onend = u.onerror = () => ok(); synth.cancel(); synth.speak(u); } catch (e) { ok(); } })};
$("pstop").addEventListener("click", stopPlay);
$("ppause").addEventListener("click", togglePause);
/* for make_audio: every [voice, text] this bundle can say */
window.clipsOf = code => {
  const b = B[code]; b.code = code; const out = [];
  const box = h("div", null, renderLearn(b).flat(9).filter(Boolean));
  box.querySelectorAll("[data-say]").forEach(el => out.push(...segs(el)));
  (b.tq || []).forEach((q, i) => { const t = tqBox(q, i); [t, ...t.querySelectorAll("[data-say]")].forEach(el => { if (el.dataset.say) out.push(...segs(el)); }); });   // every bank question, not only today's draw
  const wa = b.ww || ["G", "S"];
  for (const w of b.w || []){ out.push(["f", w[0]]); w[4].forEach((p, j) => { out.push(["f", p[0]], ["f", p[2]]); if (!j) out.push([(b.pv && b.pv[(b.w || []).indexOf(w) + ".0"] || [vOf(b, wa[0])])[0], p[0]]); }); }
  return out;
};

/* ---------- header, menus ---------- */
function drawStats(){
  let w = 0, s = 0;
  const L = ORDER.filter(c => !isInfo(c));
  for (const c of L){ const b = B[c]; w += (b.w || []).length; s += (b.w || []).reduce((t, x) => t + x[4].length * 2, 0) + (b.d || []).length + (b.dr || []).reduce((t, x) => t + x[2].length, 0); }
  const n = x => Number(x).toLocaleString("en-US");
  $("stats").replaceChildren(h("span", null, h("b", null, L.length), "묶음"), h("span", null, h("b", null, n(w)), "단어"), h("span", null, h("b", null, n(s)), "문장"));
}
/* v2.0 (RYU 2026-12-05): menus, lesson head and picker in PhasaKAO's current shape (SpeakWorld design: browser-style tabs, | before TOEIC and 도움말,
   sub chips with a progress bar, sinfo = title + count chips, number pill + title + "다른 묶음" pill, tips in 2 balanced columns, head + settings = one card) */
const SEP = new Set([7, HELP]);    // | before TOEIC and 도움말 (RYU)
function showIn(el){   // = PhasaKAO: bring the chosen button into view inside its own row only, never move the page
  if (!el) return;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement){
    const cs = getComputedStyle(p), sx = /auto|scroll/.test(cs.overflowX) && p.scrollWidth > p.clientWidth;
    if (!sx) continue;
    const r = el.getBoundingClientRect(), q = p.getBoundingClientRect();
    if (r.left < q.left) p.scrollLeft += r.left - q.left; else if (r.right > q.right) p.scrollLeft += r.right - q.right;
    return;
  }
}
function drawGroups(){
  const cur = gOf(S.code);
  $("groups").replaceChildren(...G.map((g, i) => h("button", {class: "group" + (SEP.has(i + 1) ? " msep" : ""), type: "button", "data-g": "K" + (i + 1), "aria-pressed": cur === i + 1 ? "true" : "false",
    onclick: () => go(S.lastA[i + 1] && at.has(S.lastA[i + 1]) ? S.lastA[i + 1] : g[1][0][1][0])}, h("span", {class: "gn ko"}, g[0]))));
  if (cur) $("app").dataset.g = "K" + cur;
  showIn($("groups").querySelector('[aria-pressed="true"]'));
}
/* a thin bar under each sub tab: how many of its bundles were opened (as PhasaKAO) */
function subProg(codes){ const L = codes.filter(c => !isInfo(c)); if (!L.length) return null; const n = L.filter(c => (S.seen || {})[c]).length; if (!n) return null;
  return h("i", {class: "sprog" + (n === L.length ? " full" : ""), style: "--p:" + (100 * n / L.length).toFixed(0) + "%", title: n + " / " + L.length}); }
function drawSubs(){
  const gi = gOf(S.code), g = G[gi - 1], cur = sOf(S.code);
  $("subs").replaceChildren(...g[1].map((s, j) => { const sc = gi + "-" + String(j + 1).padStart(2, "0");
    return h("button", {class: "sub", type: "button", role: "tab", "aria-selected": sc === cur ? "true" : "false",
      onclick: () => go(S.lastS[sc] && at.has(S.lastS[sc]) ? S.lastS[sc] : s[1][0])}, h("span", {class: "code"}, String(j + 1).padStart(2, "0")), h("span", {class: "name ko"}, s[0]), subProg(s[1])); }));
  const s = g[1].find((x, j) => gi + "-" + String(j + 1).padStart(2, "0") === cur);
  const nw = s[1].reduce((t, c) => t + (B[c].w || []).length, 0), ns = s[1].reduce((t, c) => t + sentN(B[c]), 0);
  const sic = (n, w) => h("span", {class: "si-c ko"}, h("b", null, n.toLocaleString("en-US")), w);
  $("sinfo").replaceChildren(h("span", {class: "si-t ko"}, s[0]), sic(s[1].length, "묶음"), ...(isInfo(s[1][0]) ? [] : [nw ? sic(nw, "단어") : null, ns ? sic(ns, "문장") : null].filter(Boolean)));
  showIn($("subs").querySelector('[aria-selected="true"]'));
}
const sentN = b => (b.w || []).reduce((t, x) => t + x[4].length * 2, 0) + (b.d || []).length + (b.dr || []).reduce((t, x) => t + x[2].length, 0);
function sibs(code){ return ORDER.filter(c => sOf(c) === sOf(code)); }
const ordParts = c => [c.slice(0, c.lastIndexOf("-") + 1), c.slice(c.lastIndexOf("-") + 1)];   // "1-01-" + "01"
const ordTag = c => { const [o, l] = ordParts(c); return ["[", h("span", {class: "ord-ab"}, o), l + "]"]; };
function drawPicker(){
  const b = B[S.code], [ord, last] = ordParts(S.code);
  const lab = x => [h("span", {class: "ddk"}, x.t), x.en ? h("span", {class: "ddo"}, x.en) : ""];
  const bpIco = () => { const e = h("span", {class: "bp-ic", "aria-hidden": "true"}); e.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>'; return e; };
  $("bselBtn").replaceChildren(h("span", {class: "ddn ko"}, h("span", {class: "ddn-ab"}, ord), last), h("span", {class: "bh-tt"}, ...lab(b)), h("span", {class: "bh-pick"}, bpIco(), h("span", {class: "bp-l"}, "다른 묶음"), h("i", {"aria-hidden": "true"}, "▾")));
  $("bselList").replaceChildren(...sibs(S.code).map(c => h("button", {type: "button", class: "ddi", role: "option", "aria-selected": c === S.code ? "true" : "false",
    onclick: () => { ddClose(); go(c); }}, h("span", {class: "ddn ko"}, ordParts(c)[1]), h("span", {class: "dtt"}, ...lab(B[c])))));
}
function ddClose(){ $("bselList").hidden = true; $("bselBtn").setAttribute("aria-expanded", "false"); }
$("bselBtn").addEventListener("click", e => {
  if (!e.isTrusted || Date.now() - (window.SWIPED_AT || 0) < 600) return;   // the end of a swipe never opens the list
  const l = $("bselList"); if (!l.hidden) return ddClose();
  l.hidden = false; $("bselBtn").setAttribute("aria-expanded", "true");
  const on = l.querySelector('[aria-selected="true"]'); if (on) l.scrollTop = on.offsetTop - l.clientHeight / 2 + on.offsetHeight / 2;
});
document.addEventListener("click", ev => { if (!ev.target.closest("#bsel")) ddClose(); });
/* tips in 2 balanced columns (as PhasaKAO / SpeakWorld v1.20.0) */
function balTips(bx){
  const L = [...bx.children].map(el => ({el, n: el.textContent.replace(/\s+/g, " ").trim().length})), rows = [];
  while (L.length > 1){ let a = 0, b = 1, d = 1e9;
    for (let x = 0; x < L.length; x++) for (let y = x + 1; y < L.length; y++){ const k = Math.abs(L[x].n - L[y].n); if (k < d){ d = k; a = x; b = y; } }
    rows.push([L[a], L[b]]); L.splice(b, 1); L.splice(a, 1); }
  rows.forEach(r => r.forEach(o => bx.appendChild(o.el)));
  if (L.length){ L[0].el.classList.add("sp2"); bx.appendChild(L[0].el); }
  bx.classList.add("bal"); return bx;
}
let TIPOPEN = false;   // phone: tips folded until opened (as PhasaKAO)
function drawBand(b){
  const txt = [b.i ? h("p", {class: "intro"}, b.i) : null,
    b.tp && b.tp.length ? h("button", {class: "tiptog", type: "button", "aria-expanded": String(TIPOPEN), onclick: ev => { TIPOPEN = !TIPOPEN; $("band").classList.toggle("tipopen", TIPOPEN); ev.currentTarget.setAttribute("aria-expanded", String(TIPOPEN)); }},
      "학습 팁 ", h("span", null, String(b.tp.length)), h("i", {"aria-hidden": "true"}, "▾")) : null,
    b.tp && b.tp.length ? balTips(h("div", {class: "tipbox"}, b.tp.map(t => h("p", {class: "bl"}, t)))) : null].filter(Boolean);
  $("band").classList.toggle("tipopen", TIPOPEN);
  let pic = null; if (b.sc && DATA.sc && DATA.sc[b.sc] && txt.length){ pic = h("div", {class: "bandpic", "aria-hidden": "true"}); pic.innerHTML = DATA.sc[b.sc]; }
  $("band").replaceChildren(h("div", {class: "bandin", id: "bandin"}, $("bsel"), ...(pic ? [h("div", {class: "bandrow"}, pic, h("div", {class: "bandtxt"}, ...txt))] : txt)));
  lhPost(b);   // core lhead: head + settings = one card
  // 교재 PDF (RYU 2026-12-24): a PDF button in the head card (phone: by the tips button), src/book.js
  const bb = window.HE_BOOK && !b.info && HE_BOOK.button(b.code);
  if (bb){ const bd = $("band"), tg = innerWidth <= 600 && bd.querySelector(".tiptog"), t = bd.querySelector(".lhc") || bd.querySelector(".bandin");
    if (tg) tg.after(bb); else if (t) t.append(bb); }
}

/* ---------- sentence view (문장연습) ---------- */
/* v2.0 (RYU 2026-12-05): PhasaKAO / SpeakWorld look — word card (낱말카드: big headword, meaning, accent bar, examples as boxed rows with the
   speaker on the LEFT and the ※ key words as chips), the dialogue as ONE card (rows split by a hairline, speaker name pill, the 2nd speaker tinted),
   drills as rule cards. The data-say / data-v attributes are unchanged, so playback and the audio packs stay the same. */
function hw(sent, word){   // headword inside an example, underlined
  const base = word.replace(/\(.*?\)/g, "").replace(/[~]/g, "").trim();
  const tries = [base, base.replace(/e$/, ""), base.split(" ")[0]].filter(t => t && t.length > 2 || t === base);
  for (const t of tries){ const m = sent.match(new RegExp("\\b" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
    if (m){ const i = m.index, j = i + (sent.slice(i).match(/^[\w'’-]+(?:\s[\w'’-]+){0,}/) && t === base ? base.length : m[0].length);
      let e = j; while (e < sent.length && /[a-z]/i.test(sent[e])) e++;
      return [sent.slice(0, i), h("span", {class: "hw"}, sent.slice(i, e)), sent.slice(e)]; } }
  return [sent];
}
/* ※ key words of a sentence as chips (word bold, meaning grey), beside the box on wide screens, under it on phones (as PhasaKAO) */
const glChips = g => g && g.length ? h("div", {class: "gl chips"}, g.map(x => h("span", {class: "ni"}, h("span", {class: "ko en"}, x[0]), h("span", {class: "gm"}, x[1])))) : null;
/* v2.22.0 (RYU 2026-12-12, = SpeakWorld / PhasaKAO card heads): the title sits in .kosm, so kao/fam.css makes it the big card-head title (+ faint watermark .mgw) */
const sec = (title, extra, ...kids) => kids.flat(9).filter(Boolean).length ? h("section", {class: "sec"}, h("h3", null, h("span", {class: "ko kosm"}, title), extra), kids) : null;
const lbl = (b, k) => (b.wl || ["손님", "직원"])[k];
/* one card row: speaker first, then the sentence box (.lm) and the key-word chips */
const cline = (attrs, lm, g) => h("div", Object.assign({}, attrs, {class: "line cl " + (attrs.class || "") + (g && g.length ? " hn" : "")}), spk(), h("div", {class: "lm"}, lm), glChips(g));
/* guests from many countries (RYU 2026-12-24): a small flag overlaps the top right of the guest's label, so the layout stays the same (phones too).
   The country is in the voice key ("m-gb", "f-au" …, build.py accent_pass); a guest with the plain US voice in the hotel menus shows the US flag. */
const FLAG_SVG = {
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
const flagOf = (v, who, code) => { const k = String(v || "").split("-")[1] || (who === "G" && code && gOf(code) >= 2 && gOf(code) <= 6 ? "us" : ""); return FLAG_SVG[k] ? k : ""; };
const flagEl = k => { if (!k) return null; const e = h("span", {class: "flg", title: FLAG_NAME[k] + " 영어", "aria-label": FLAG_NAME[k] + " 영어"}); e.innerHTML = '<svg viewBox="0 0 21 14" aria-hidden="true">' + FLAG_SVG[k] + "</svg>"; return e; };
function wordBox(b, w){
  const head = h("div", {class: "line head wh", "data-say": w[0], "data-v": "f", "data-head": "1", "data-w": w[0]}, spk(),   // data-w: faint big headword (kao/fam.css)
    h("div", {class: "whb"}, h("div", {class: "k"}, w[0]), h("div", {class: "ehs"}, w[1] ? h("span", {class: "p"}, w[1]) : null, h("span", {class: "m"}, w[2]), w[3] ? h("span", {class: "hint lvl"}, LV[w[3]] || w[3]) : null)),
    h("button", {class: "wrep", type: "button", title: "단어 반복", "aria-label": "단어 반복", onclick: ev => { ev.stopPropagation(); groupRep(ev, [...ev.currentTarget.closest(".word").querySelectorAll("[data-say]")]); }}, ico("rep"), h("span", {class: "wl"}, "단어 반복")));
  const wa = (b.ww || ["G", "S"]), wi = (b.w || []).indexOf(w);
  const rows = w[4].map((p, n) => { const pv = (b.pv && b.pv[wi + "." + n]) || [vOf(b, wa[0]), vOf(b, wa[1])];
    const R = b.wr && b.wr[wi] && b.wr[wi][n];   // 직장생활: who says each sentence + which one the learner records (RYU 2026-12-24)
    return cline({class: "ex pairx", "data-say": p[0], "data-v": pv[0], "data-say2": p[2], "data-v2": pv[1], "data-me": R ? String(R[2]) : null}, [
      h("div", {class: "turn g"}, h("span", {class: "role"}, R ? R[0] : lbl(b, 0), flagEl(flagOf(pv[0], wa[0], b.code))), h("div", {class: "k"}, b.nohw ? p[0] : hw(p[0], w[0])), h("div", {class: "m"}, p[1])),
      h("div", {class: "turn s"}, h("span", {class: "role"}, R ? R[1] : lbl(b, 1), flagEl(flagOf(pv[1], wa[1], b.code))), h("div", {class: "k"}, b.nohw ? p[2] : hw(p[2], w[0])), h("div", {class: "m"}, p[3]))], p[4]); });
  return h("div", {class: "word wc" + (rows.length ? "" : " solo")}, head, rows.length ? h("div", {class: "exs"}, rows) : null);
}
function dlgBox(b){
  return h("div", {class: "rows dlg dc"}, b.d.map(d => cline({class: (MALE.has(d[0]) ? "g gu" : "s st"), "data-who": d[0], "data-say": d[1], "data-v": vOf(b, d[0])},
    [h("span", {class: "role"}, (b.dn && b.dn[d[0]]) || WHO[d[0]] || d[0], flagEl(flagOf(vOf(b, d[0]), d[0], b.code))), h("div", {class: "k"}, d[1]), h("div", {class: "m"}, d[2])], d[3])));
}
/* 바꿔 말하기: a rule card like PhasaKAO 문장규칙 — the pattern is the head, the sentences below as card rows */
function drillBox(d){
  return h("div", {class: "word wc rcard drill"}, h("div", {class: "line head wh rulehd"}, h("div", {class: "whb"}, h("div", {class: "k"}, d[0]), h("div", {class: "ehs"}, h("span", {class: "m"}, d[1]))),
      h("button", {class: "wrep drep", type: "button", title: "문장 반복", "aria-label": "문장 반복", onclick: ev => { ev.stopPropagation(); groupRep(ev, [...ev.currentTarget.closest(".drill").querySelectorAll(".exs [data-say]")]); }}, ico("rep"), h("span", {class: "wl"}, "문장 반복"))),
    h("div", {class: "exs"}, d[2].map(s => cline({class: "ex", "data-say": s[0], "data-v": "f"}, [h("div", {class: "k"}, s[0]), h("div", {class: "m"}, s[1])], s[2]))));
}
/* 확인 문제 (v1.79, RYU 2026-11-30 같은 모양 in every app): a word in "…" is shown as ‘…’ in bold (display only, the text stays), 정답 보기 at the right end */
function qaText(t){ const out = []; let i = 0; const re = /["“]([^"”]+)["”]/g; let m;
  while ((m = re.exec(t))){ out.push(t.slice(i, m.index), "‘", h("b", {class: "qw"}, m[1]), "’"); i = re.lastIndex; }
  out.push(t.slice(i)); return out.filter(x => x !== ""); }
function qaBox(q, n){
  const a = h("div", {class: "a", hidden: true}, q[1]);
  return h("div", {class: "qa", onclick: ev => { if (!ev.target.closest("button")) { const bt = ev.currentTarget.querySelector(".qr .btn"); if (bt) bt.click(); } }}, h("div", {class: "qq"}, h("div", {class: "exn"}, String(n + 1)), h("div", null, qaText(q[0]))),
    h("div", {class: "qr"}, a, h("button", {class: "btn", type: "button", onclick: ev => { a.hidden = !a.hidden; ev.currentTarget.textContent = a.hidden ? "정답 보기" : "정답 숨기기"; }}, "정답 보기")));
}
/* TOEIC: [part, question, [choices], answer index, explanation, script?]  Part 1–4 are listening: text hidden until 듣기 문제 영어 보기 */
const isLis = p => /^Part [1-4]/.test(p);
const TQN = 10;   // TOEIC questions shown at a time (TOEIC menu bundles hold a bank of ~90 and draw 10)
/* voices like the test: Part 1 one voice; Part 2 question and answers in different voices;
   Part 3 M: man, W: woman; Part 4 one speaker; the question of Part 3·4 read by a narrator (m2). Voices take turns by question number. */
function tqSeq(q, n){
  const L = "ABCD", a = n % 2 ? "f" : "m", o = a === "m" ? "f" : "m", p = q[0].match(/^Part (\d)/)[1];
  if (p === "1") return [[a, q[5] || q[2].map((c, j) => "(" + L[j] + ") " + c).join(" ")]];
  if (p === "2") return q[5] ? [[a, q[5]]] : [[a, q[1]], [o, q[2].map((c, j) => L[j] + ". " + c).join(" ")]];
  const out = [];
  if (p === "3") for (const ln of (q[5] || "").split("\n").map(x => x.trim()).filter(Boolean)){
    const m = ln.match(/^([MW])\d?:\s*(.*)$/); out.push(m ? [m[1] === "M" ? "m" : "f", m[2]] : [a, ln]); }
  else if (q[5]) out.push([a, q[5]]);
  out.push(["m2", q[1]]);
  return out;
}
function picBox(k){ const f = h("div", {class: "tpic"}); f.innerHTML = DATA.pics[k]; return f; }   // TOEIC Part 1 drawing (RYU 2026-11-23)
function tqBox(q, n){
  /* real test: Part 1 shows the photo only (here a Korean description), Part 2 shows nothing, Part 3·4 print the question and choices but not the script */
  const lis = isLis(q[0]), L = "ABCD", p34 = /^Part [34]/.test(q[0]), p1 = /^Part 1/.test(q[0]);
  const vn = [...(q[1] + q[2][0])].reduce((a, ch) => a + ch.charCodeAt(0), 0);   // voices follow the question, not its place (random draws)
  const seq = lis ? tqSeq(q, vn) : null, sayTxt = seq ? seq.map(x => x[1]).join(" ") : null;
  const why = h("p", {class: "twhy", hidden: true});
  const box = h("div", {class: "tq" + (lis ? " lis" : "") + (p34 ? " p34" : ""), "data-say": sayTxt, "data-seq": seq ? JSON.stringify(seq) : null},
    h("div", {class: "tqh"}, h("span", {class: "exn"}, String(n + 1)), h("span", {class: "tpart"}, q[0]), lis ? spk() : null),
    p1 && q[1] && DATA.pics && DATA.pics[q[1]] ? [picBox(q[1]), h("details", {class: "tdescd"}, h("summary", null, "사진 설명 보기"), q[1].replace(/^사진:\s*/, ""))]
      : p1 && q[1] ? h("p", {class: "tdesc"}, "📷 " + q[1]) : null,
    q[5] ? h("p", {class: "tqq tscr"}, q[5]) : null,
    q[1] && !p1 ? h("p", {class: "tqq" + (p34 ? " tqs" : "")}, q[1]) : null,
    lis && n === 0 ? h("p", {class: "tnote"}, "듣기 문제는 시험처럼 영어가 가려져 있어요. 🔊로 듣고 풀어 보세요.") : null,
    h("div", {class: "topts"}, q[2].map((c, j) => h("button", {type: "button", class: "topt", "data-ok": j === q[3] ? "1" : "0",
      onclick: ev => { box.querySelectorAll(".topt").forEach(o => { o.disabled = true; if (o.dataset.ok === "1") o.classList.add("right"); });
        const ok = j === q[3]; if (!ok) ev.currentTarget.classList.add("wrong");
        why.replaceChildren(h("b", null, ok ? "정답입니다. " : "정답: (" + L[q[3]] + ") "), q[4]); why.hidden = false; box.dataset.ok = ok ? "1" : "0";
        /* usage statistics (v1.68): a TOEIC set counts once every question on the page has an answer */
        const all = $$("#view .tq"); if (all.length && all.every(x => x.dataset.ok)) ST.log("toeic", S.code, all.filter(x => x.dataset.ok === "1").length, all.length); }},
      h("span", {class: "ol"}, "(" + L[j] + ")"), " ", h("span", {class: "ot"}, c)))), why);
  return box;
}
function relBox(b){
  const rel = (b.rel || []).filter(c => at.has(c)); if (!rel.length) return null;
  return h("div", {class: "relbox"}, h("div", {class: "relhd"}, "관련 묶음"),
    h("div", {class: "rellist"}, rel.map(c => h("button", {class: "relrow", type: "button", onclick: () => go(c)}, h("span", {class: "rc"}, ...ordTag(c)), h("span", null, B[c].t), B[c].en ? h("span", {class: "ddo"}, B[c].en) : null))));   // rows in one card (rellist, RYU 2026-12-07)
}
/* previous / next bundle: pale tiles with a round arrow on the outer side (as PhasaKAO / SpeakWorld v1.14.0) */
function pnRow(code){
  const i = at.get(code), pv = ORDER[i - 1], nx = ORDER[i + 1];
  return h("div", {class: "pnrow"},
    pv ? h("button", {class: "pn pv", type: "button", onclick: () => goKeep(pv)}, h("span", {class: "nba", "aria-hidden": "true"}, "←"), h("b", null, "이전 묶음"), h("small", null, ...ordTag(pv), " " + B[pv].t)) : h("span"),
    nx ? h("button", {class: "pn nx", type: "button", onclick: () => goKeep(nx)}, h("span", {class: "nba", "aria-hidden": "true"}, "→"), h("b", null, "다음 묶음"), h("small", null, ...ordTag(nx), " " + B[nx].t)) : h("span"));
}
function renderLearn(b){
  const tShow = h("label", {class: "tshow"}, h("input", {type: "checkbox", id: "tShow", checked: document.body.classList.contains("show-lis") ? true : null,
    onchange: ev => document.body.classList.toggle("show-lis", ev.target.checked)}), "듣기 문제 영어 보기");
  const dlgRep = h("button", {class: "wrep hrep", type: "button", onclick: ev => groupRep(ev, $$("#view .dlg .line"))}, ico("rep"), "대화 반복");
  const hasLis = (b.tq || []).some(q => isLis(q[0]));
  const parts = {
    d: () => sec(b.dt || "대화", (b.d || []).length ? dlgRep : null, (b.d || []).length ? dlgBox(b) : null),
    w: () => sec(b.wt || "단어와 예문", null, (b.w || []).map(w => wordBox(b, w))),
    dr: () => sec(b.drt || "바꿔 말하기", null, (b.dr || []).map(drillBox)),
    sm: () => sec("정리", null, b.sm ? h("div", {class: "tip"}, [].concat(b.sm).map(t => h("p", {class: "note-ko"}, t))) : null),
    qa: () => sec("확인 문제", null, (b.qa || []).map(qaBox)),
    tq: () => { const all = b.tq || []; if (!all.length) return null;
      /* question bank (RYU 2026-11-23): TQN questions drawn at random each time; 🔀 draws again */
      const wrap = h("div", {class: "tqwrap"});
      const shuf = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const partOf = q => q[0].split(" ·")[0];
      /* 미니 모의고사 (b.tqk): the same number per Part as a real mini test, each drawn from that Part's bank, in Part order */
      const n = b.tqn || TQN, show = b.tqk ? Object.values(b.tqk).reduce((x, y) => x + y, 0) : Math.min(n, all.length);
      const draw = () => { let pick = all.map((q, i) => i);
        if (b.tqk) pick = Object.keys(b.tqk).sort().flatMap(p => shuf(pick.filter(i => partOf(all[i]) === p)).slice(0, b.tqk[p]).sort((x, y) => x - y));
        else if (all.length > n) pick = shuf(pick).slice(0, n).sort((x, y) => x - y);
        wrap.replaceChildren(...pick.map((i, n) => tqBox(all[i], n))); };
      draw();
      const more = all.length > show ? h("button", {class: "wrep hrep", type: "button", onclick: () => { stopPlay(); draw(); }}, "🔀 다른 문제 (" + all.length + "문제 중 " + show + ")") : null;
      return sec(b.tqt || "TOEIC 연계", [more, hasLis ? tShow : null], wrap); }};
  return [(b.ord || ["d", "w", "dr", "sm", "qa", "tq"]).map(k => parts[k]()), relBox(b), pnRow(b.code)];
}

/* ---------- word cards (단어카드) ---------- */
async function playCard(c){
  if (c.classList.contains("now")) return stopPlay();
  stopPlay(); const tok = ++P.tok; c.classList.add("now");
  const n = repN(true);
  for (let k = 0; k < n && tok === P.tok; k++){
    c.classList.remove("back"); showPlayer((n === Infinity ? "∞ · " : "") + c.dataset.say, 1, 1);
    if (!(await say(tok, c.dataset.say, "f"))) return; await gap(150);
    c.classList.add("back"); if (c.dataset.ex){ if (!(await say(tok, c.dataset.ex, c.dataset.exv))) return; } else await gap(1200);
    await gap(250);
  }
  if (tok === P.tok){ stopPlay(); }
}
function renderCards(b){
  const ws = b.w || [];
  if (!ws.length) return [h("p", {class: "empty"}, "이 묶음에는 단어 카드가 없어요."), pnRow(b.code)];
  const wa = b.ww || ["G", "S"];
  /* v2.0: PhasaKAO / SpeakWorld word cards (front: word + pronunciation + level; back: meaning, one example) inside .wcardsw (core design §25) */
  return [h("p", {class: "quizp"}, "카드를 누르면 영어 → 뜻과 예문 순서로 들려줘요. 다시 누르면 멈춰요."),
    h("div", {class: "wcardsw"}, h("div", {class: "wcards"}, ws.map(w => { const ex = w[4][0];
      return h("div", {class: "wcard", role: "button", tabindex: "0", "data-say": w[0], "data-ex": ex ? ex[0] : null, "data-exv": (b.pv && b.pv[ws.indexOf(w) + ".0"] || [vOf(b, wa[0])])[0], onclick: ev => playCard(ev.currentTarget)},
        h("span", {class: "spk", "aria-hidden": "true"}, ico("spk")),
        h("div", {class: "fr"}, h("div", {class: "k" + (w[0].length > 16 ? " xl" : w[0].length > 11 ? " long" : "")}, w[0]), w[1] ? h("div", {class: "fp"}, w[1]) : null, w[3] ? h("div", {class: "hn"}, LV[w[3]] || w[3]) : null),
        h("div", {class: "bk"}, h("div", {class: "p"}, w[1] || ""), h("div", {class: "m"}, w[2]), ex ? [h("div", {class: "exk"}, ex[0]), h("div", {class: "exm"}, ex[1])] : null)); }))),
    pnRow(b.code)];
}
async function playCardsAll(chain){
  stopPlay(); const tok = ++P.tok; P.mode = "seq"; const cs = $$("#view .wcard"); let i = 0;
  while (i < cs.length){
    if (tok !== P.tok) return; const c = cs[i];
    $$(".now").forEach(x => x.classList.remove("now")); c.classList.add("now"); follow(c);
    for (let k = 0; k < (P.hold ? repN(true) : repN(false)); k++){
      c.classList.remove("back"); showPlayer((P.hold && repN(true) === Infinity ? "∞ · " : "") + c.dataset.say, i + 1, cs.length);
      if (!(await say(tok, c.dataset.say, "f"))) return; if (P.skip) break;
      await gap(200); c.classList.add("back");   // word, then the example on the back, as one set (RYU 2026-11-23)
      if (c.dataset.ex){ if (!(await say(tok, c.dataset.ex, c.dataset.exv))) return; } else await gap(1100);
      await gap(300); if (!(await waitPause(tok))) return; if (P.skip) break;
    }
    if (P.hold){ P.hold = false; pauseLabel(); }
    c.classList.remove("back");
    if (P.skip){ i = Math.max(0, Math.min(cs.length - 1, i + P.skip)); P.skip = 0; continue; }
    i++;
    if (!chain && i >= cs.length){ i = 0; await gap(300); if (!(await waitPause(tok))) return; }   // 묶음 재생 starts again from the first card (RYU 2026-11-23)
  }
  if (tok !== P.tok) return;
  if (chain) return chainOn();
  stopPlay();
}

/* ---------- review quiz (확인퀴즈): 10 questions from the bundle's words ---------- */
let quiz = null;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function makeQuiz(b){
  const own = (b.w || []).map(w => ({en: w[0], ko: w[2], ex: w[4]}));
  const pool = sibs(b.code).filter(c => c !== b.code).flatMap(c => (B[c].w || []).map(w => ({en: w[0], ko: w[2]})))
    .concat(ORDER.filter(c => gOf(c) === gOf(b.code)).flatMap(c => (B[c].w || []).map(w => ({en: w[0], ko: w[2]}))));
  if (own.length < 2 || own.length + pool.length < 4) return {code: b.code, qs: [], at: 0, right: 0};
  const qs = shuffle(own).slice(0, 10).map((it, n) => {
    let kind = ["mean", "en", "listen", "blank"][n % 4], blank = null;
    if (kind === "blank"){
      const cand = [];
      for (const p of it.ex) for (const s of [p[0], p[2]]){ const m = s.match(new RegExp("\\b" + it.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i")); if (m) cand.push({s, k: s === p[0] ? p[1] : p[3], i: m.index}); }
      const c = shuffle(cand)[0];
      if (c) blank = {pre: c.s.slice(0, c.i), post: c.s.slice(c.i + it.en.length), ko: c.k, full: c.s}; else kind = "en";
    }
    const key = kind === "mean" || kind === "listen" ? "ko" : "en", seen = new Set([it[key]]), wrong = [];
    for (const o of shuffle(own).concat(shuffle(pool))){ if (wrong.length === 3) break; if (o[key] && !seen.has(o[key])){ seen.add(o[key]); wrong.push(o[key]); } }
    return {kind, it, key, blank, a: it[key], opts: shuffle([it[key]].concat(wrong)), picked: null};
  });
  return {code: b.code, qs, at: 0, right: 0};
}
/* v1.79 (RYU 2026-11-30, as SpeakWorld v1.3.3 / JeyCampus): the head is centred — the word, then "뜻 고르기 · 1 / 10" under it,
   the speaker in the middle (from the start when the English is shown, otherwise after the answer); answers 2×2; 다음 alone on the right.
   A quiz ends as a quiz: score ring, the questions to see again, 틀린 것만 다시 / 다시 풀기. Nothing is collected for later review. */
function qSpk(q){ const t = q.kind === "blank" ? q.blank.full : q.it.en;
  return h("div", {class: "qspk"}, h("button", {class: "spk", type: "button", "aria-label": "듣기", onclick: () => { stopPlay(); const tok = ++P.tok; say(tok, t, "f"); }}, ico("spk"))); }
function quizEnd(){
  const N = quiz.qs.length, R = quiz.right, pct = N ? Math.round(100 * R / N) : 0, wrong = quiz.qs.filter(q => q.picked !== q.a);
  const C = 2 * Math.PI * 52, NS = "http://www.w3.org/2000/svg", mk = (t, at) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const ring = mk("svg", {viewBox: "0 0 120 120", class: "qring"});
  ring.append(mk("circle", {cx: 60, cy: 60, r: 52, class: "qr0"}), mk("circle", {cx: 60, cy: 60, r: 52, class: "qr1" + (pct >= 80 ? " hi" : pct < 50 ? " lo" : ""), "stroke-dasharray": (C * pct / 100) + " " + C, transform: "rotate(-90 60 60)"}));
  const r = R / (N || 1);   // department character on the result screen (RYU 2026-11-27)
  const qText = q => q.kind === "blank" ? q.blank.full : q.kind === "en" ? q.it.ko : q.it.en;
  return [h("div", {class: "qend"}, h("div", {class: "qringw"}, ring, h("div", {class: "qrt"}, h("b", null, pct + "%"), h("span", null, R + " / " + N))),
      h("div", {class: "qmascot"}, h("img", {src: "img/intro/mascot.png", alt: "", width: 420, height: 337}), h("div", {class: "bub"}, r >= 0.9 ? "Excellent! 호텔리어 준비 완료예요." : r >= 0.6 ? "Good job! 틀린 단어만 한 번 더 봐요." : "Nice try! 문장연습로 한 번 더 듣고 다시 풀어 봐요."))),
    wrong.length ? h("div", {class: "qwrong"}, h("h3", {class: "qz-sh"}, "다시 볼 문제"), wrong.map(q => h("div", {class: "qw", "data-say": q.it.en, "data-v": "f"}, spk(), h("span", null, qText(q)), h("b", null, q.a)))) : null,
    h("div", {class: "rowbtns", style: "justify-content:center"},
      wrong.length && wrong.length < N ? h("button", {class: "btn primary", type: "button", onclick: () => { stopPlay(); quiz = {code: quiz.code, again: 1, qs: wrong.map(q => Object.assign({}, q, {picked: null, opts: shuffle(q.opts)})), at: 0, right: 0}; render(); }}, "틀린 것만 다시") : null,
      h("button", {class: "btn" + (wrong.length && wrong.length < N ? "" : " primary"), type: "button", onclick: () => { stopPlay(); quiz = null; render(); }}, "다시 풀기"))];
}
/* 확인퀴즈 in the SpeakWorld v1.11.0 / PhasaKAO look (v2.0): head row = type pill + progress bar (green right, red wrong) + n/N + ✓ score;
   question card (tint + accent bar + ask pill); choices numbered 1–4 with ✓ / ✕; after the answer a panel with the word, an example and 다음.
   PC: card left, choices right. Keys: 1–4 choose, Enter = next. */
const QOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const QNO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const qIco = (svg, cls) => { const s = h("span", {class: cls}); s.innerHTML = svg; return s; };
const QTYPE = {mean: "뜻 고르기", en: "영어 고르기", listen: "듣고 고르기", blank: "빈칸 채우기"};
function qzHead(){
  const N = quiz.qs.length, i = quiz.at;
  return h("div", {class: "qz-head"}, h("span", {class: "qz-type"}, QTYPE[quiz.qs[i].kind] || ""),
    h("div", {class: "qz-bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(N), "aria-valuenow": String(i)}, quiz.qs.map((x, j) => h("i", {class: j < i ? (x.picked === x.a ? "ok" : "no") : j === i ? (x.picked != null ? (x.picked === x.a ? "ok" : "no") : "cur") : null}))),
    h("span", {class: "qz-n"}, h("b", null, String(Math.min(i + 1, N))), "/" + N), h("span", {class: "qz-sc", "aria-label": "맞힌 개수"}, qIco(QOK, "qi"), String(quiz.right)));
}
function qzNext(){ stopPlay(); quiz.at++; if (quiz.at === quiz.qs.length){ if (!quiz.again) ST.log("quiz", quiz.code, quiz.right, quiz.qs.length); S.td = todayRec(); S.td.q++; save(); drawMine(); } render();
  const nq = quiz.qs[quiz.at], el = document.querySelector(".qz-play"); if (nq && nq.kind === "listen" && el) playEls([el]); }
function renderQuiz(b){
  if (!quiz || quiz.code !== b.code) quiz = makeQuiz(b);
  if (!quiz.qs.length) return [h("p", {class: "empty"}, "이 묶음에는 퀴즈로 낼 단어가 부족해요."), pnRow(b.code)];
  if (quiz.at >= quiz.qs.length) return [quizEnd(), pnRow(b.code)];
  const q = quiz.qs[quiz.at], done = q.picked != null, ok = done && q.picked === q.a, say = q.kind === "blank" ? q.blank.full : q.it.en;
  const ask = {mean: "알맞은 뜻을 고르세요", en: "알맞은 영어를 고르세요", listen: "듣고 알맞은 뜻을 고르세요", blank: "빈칸에 들어갈 말을 고르세요"}[q.kind];
  const main = q.kind === "listen" ? h("button", {class: "qz-play", type: "button", "data-say": q.it.en, "data-v": "f", "aria-label": "듣기", onclick: ev => playEls([ev.currentTarget])}, ico("spk"), h("span", null, "듣기"))
    : q.kind === "blank" ? [h("span", {class: "qz-s"}, q.blank.pre, h("span", {class: "blank" + (done ? " fill" : "")}, done ? q.a : "?"), q.blank.post), h("span", {class: "qz-r"}, q.blank.ko)]
    : q.kind === "mean" ? [h("span", {class: "qz-w"}, q.it.en)]
    : h("span", {class: "qz-w qz-m"}, q.it.ko);
  const spkOn = q.kind === "mean" || (done && q.kind !== "listen");
  const card = h("div", {class: "qz-card k-" + q.kind}, h("span", {class: "qz-ask"}, ask), h("div", {class: "qz-main"}, main), spkOn ? h("div", {class: "qz-spk", "data-say": say, "data-v": "f"}, spk()) : null);
  const opts = h("div", {class: "qz-opts"}, q.opts.map((o, j) => { const c = done ? (o === q.a ? " right" : o === q.picked ? " wrong" : " dim") : "";
    return h("button", {class: "opt choice" + (q.key === "en" ? " qen" : "") + c, type: "button", "data-opt": String(j), disabled: done,
      onclick: () => { q.picked = o; if (o === q.a) quiz.right++; render(); stopPlay(); const tok = ++P.tok; say_(tok, say); }},
      h("span", {class: "on"}, String(j + 1)), h("span", {class: "ot"}, o), c === " right" ? qIco(QOK, "oi") : c === " wrong" ? qIco(QNO, "oi") : null); }));
  let fb = null;
  if (done){
    const ex = q.kind === "blank" ? null : (q.it.ex || [])[0];
    fb = h("div", {class: "qz-fb " + (ok ? "ok" : "no"), role: "status"},
      h("div", {class: "qz-st"}, qIco(ok ? QOK : QNO, "qz-ic"), h("b", null, ok ? "정답이에요!" : "정답은")),
      h("div", {class: "qz-wd", "data-say": q.it.en, "data-v": "f"}, spk(), h("span", {class: "qk"}, q.it.en), h("span", {class: "m"}, q.it.ko)),
      ex ? h("div", {class: "qz-ex", "data-say": ex[0], "data-v": "f"}, h("span", {class: "qz-pill"}, "예문"), h("span", {class: "qe"}, ...hw(ex[0], q.it.en)), h("span", {class: "qm"}, ex[1])) : null,
      h("button", {class: "btn primary qz-next", id: "qznext", type: "button", onclick: qzNext}, "다음 →"));
  }
  return [h("div", {class: "qz2" + (done ? " done" : "")}, qzHead(), h("div", {class: "qz-grid"}, card, opts), fb), pnRow(b.code)];
}
const say_ = (tok, t) => say(tok, t, "f");
/* quiz keys: 1–4 = choice, Enter = next (before the other keys, where 1–5 set 횟수) */
document.addEventListener("keydown", e => { if (S.mode !== "quiz" || e.ctrlKey || e.metaKey || e.altKey || $("kbhelp")) return; const t = e.target, tn = t && t.tagName;
  if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
  if (/^[1-4]$/.test(e.key) || /^Digit[1-4]$/.test(e.code)){ const b = document.querySelector('.qz2 [data-opt="' + ((+e.key || +e.code.slice(-1)) - 1) + '"]'); if (b){ e.preventDefault(); e.stopImmediatePropagation(); if (!b.disabled) b.click(); } return; }
  if (e.key === "Enter" && ((tn !== "BUTTON" && tn !== "A") || !t.closest("#view"))){ const b = $("qznext"); if (b){ e.preventDefault(); e.stopImmediatePropagation(); b.click(); } } }, true);

/* ---------- search ---------- */
let query = "";
function renderSearch(){
  const q = query.toLowerCase(), hits = [];
  const add = (code, en, ko) => hits.push({code, en, ko});
  for (const c of ORDER){ const b = B[c]; if (b.info) continue;
    if (b.t.toLowerCase().includes(q) || (b.en || "").toLowerCase().includes(q) || (b.i || "").includes(q) || (b.dt || "").includes(q)) add(c, b.t, b.en || "");   // + 소개·장면: a situation in Korean finds its bundle (2026-12-24)
    for (const w of b.w || []){ if (w[0].toLowerCase().includes(q) || w[2].includes(q)) add(c, w[0], w[2]);
      for (const p of w[4]) for (const k of [0, 2]) if (p[k].toLowerCase().includes(q) || p[k + 1].includes(q)) add(c, p[k], p[k + 1]); }
    for (const d of b.d || []) if (d[1].toLowerCase().includes(q) || d[2].includes(q)) add(c, d[1], d[2]);
    if (hits.length > 120) break;
  }
  if (!hits.length) return [h("p", {class: "empty"}, "찾는 말이 없어요.")];
  return [h("p", {class: "quizp"}, hits.length > 120 ? "앞의 120개만 보여요." : hits.length + "개 찾음"),
    h("div", null, hits.slice(0, 120).map(x => h("button", {class: "hit", type: "button", onclick: () => { $("q").value = ""; query = ""; go(x.code); }},
      h("span", {class: "k"}, x.en), h("span", {class: "where"}, "[" + x.code + "] " + B[x.code].t), h("span", null, x.ko))))];
}

/* ---------- help ---------- */
/* ---------- 모의 면접 (RYU 2026-11-24): one question at a time, drawn at random; question, answer and its intent hidden until ticked ---------- */
/* 면접 장면 그림 (RYU 2026-11-24): 면접관 두 명과 지원자 한 명, 문제 아래 왼쪽 */
const MKSVG = '<svg viewBox="0 0 280 124" role="img" aria-label="면접관 두 명과 지원자 한 명의 면접 장면"><line x1="4" y1="116" x2="276" y2="116" stroke="var(--line)" stroke-width="2" stroke-linecap="round"/><g><rect x="30" y="54" width="34" height="34" rx="12" fill="var(--accent)"/><path d="M47 54l-5 8 5 4 5-4z" fill="#fff" opacity=".9"/><circle cx="47" cy="38" r="12" fill="#F2C9A5"/><path d="M35 37a12 12 0 0 1 24 0c-3-5-8-7-12-7s-9 2-12 7z" fill="#3A2E2A"/><rect x="92" y="54" width="34" height="34" rx="12" fill="#5E6866"/><path d="M109 54l-5 8 5 4 5-4z" fill="#fff" opacity=".9"/><circle cx="109" cy="38" r="12" fill="#E8B48C"/><path d="M96 40c-2-14 8-17 13-17s15 3 13 17c-2-6-6-9-13-9s-11 3-13 9z" fill="#5A4034"/><rect x="103.5" y="36" width="5" height="4" rx="1.5" fill="none" stroke="#3A2E2A" stroke-width="1.2"/><rect x="110.5" y="36" width="5" height="4" rx="1.5" fill="none" stroke="#3A2E2A" stroke-width="1.2"/></g><rect x="12" y="78" width="134" height="7" rx="3.5" fill="var(--accent)" opacity=".85"/><rect x="18" y="85" width="122" height="31" rx="3" fill="var(--accent-soft)" stroke="var(--line)"/><rect x="36" y="71" width="20" height="7" rx="1.5" fill="#fff" stroke="var(--line)"/><rect x="98" y="66" width="22" height="12" rx="2" fill="var(--ink)" opacity=".75"/><g><rect x="196" y="82" width="6" height="34" rx="2" fill="var(--muted)"/><rect x="238" y="56" width="6" height="60" rx="2" fill="var(--muted)"/><rect x="194" y="82" width="50" height="7" rx="3.5" fill="var(--muted)"/><rect x="204" y="52" width="32" height="34" rx="12" fill="#E9A15B"/><path d="M220 52l-5 8 5 4 5-4z" fill="#fff" opacity=".9"/><rect x="180" y="80" width="40" height="11" rx="5.5" fill="#3F4A5A"/><rect x="180" y="84" width="11" height="32" rx="5" fill="#3F4A5A"/><rect x="172" y="110" width="20" height="6" rx="3" fill="#2B2B2B"/><circle cx="220" cy="36" r="12" fill="#F2C9A5"/><path d="M208 36a12 12 0 0 1 24 0v9c-1-7-3-11-6-13-5 2-12 2-18 4z" fill="#3A2E2A"/></g><path d="M150 30h22a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-12l-7 6 1-6h-4a6 6 0 0 1-6-6v-8a6 6 0 0 1 6-6z" fill="var(--sheet)" stroke="var(--accent)" stroke-width="1.5"/><text x="162" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">Q</text></svg>';
function mkPic(){ const d = h("div", {class: "mkpic"}); d.innerHTML = MKSVG; return d; }
const MOCKQ = {area: 0, order: [], i: -1, on: false};
function renderMock(b){
  /* b.mk: [[분야, [question, 뜻, [[answer, 뜻]…], 의도, 답변 방향]…]…]; 분야 0 = 전체 */
  const areas = [["전체", b.mk.flatMap(g => g[1])], ...b.mk], st = MOCKQ;
  const pool = () => areas[st.area][1];
  const next = () => { const all = pool(); st.i++; if (st.i >= st.order.length){ const last = st.order[st.order.length - 1]; st.order = shuffle(all.map((x, i) => i)); if (st.order.length > 1 && st.order[0] === last) st.order.push(st.order.shift()); st.i = 0; } };
  const vq = t => AUD[clipKey(t, "m")] ? "m" : "f", va = t => AUD[clipKey(t, "f")] ? "f" : "m";
  const sayList = (ev, list) => { const btn = ev.currentTarget; if (btn.classList.contains("on")){ stopPlay(); return; } stopPlay(); const tok = ++P.tok; btn.classList.add("on");
    (async () => { for (const [t, v] of list){ if (!(await say(tok, t, v))) break; await sleep(250); } btn.classList.remove("on"); if (tok === P.tok) stopPlay(); })(); };
  const box = h("div", {class: "mock"});
  const draw = () => {
    if (!st.on){ box.hidden = true; return; } box.hidden = false;
    const all = pool(), q = all[st.order[st.i]];
    const part = (id, label, body) => { const in_ = h("input", {type: "checkbox"}), bd = h("div", {class: "mkbody", hidden: true}, body);
      in_.addEventListener("change", () => { bd.hidden = !in_.checked; });
      return h("div", {class: "mkpart mk-" + id}, h("label", {class: "mkchk"}, in_, label), bd); };
    box.replaceChildren(
      h("div", {class: "mkhead"}, h("span", {class: "mkn"}, areas[st.area][0] + " · 문제 " + (st.i + 1) + " / " + all.length),
        h("button", {class: "btn mkplay", type: "button", onclick: ev => sayList(ev, [[q[0], vq(q[0])]])}, ico("spk"), "질문 듣기")),
      part("q", "질문 보기", [h("div", {class: "k"}, q[0]), h("div", {class: "m"}, q[1])]),
      part("a", "모범 답변 보기", [h("div", {class: "mkans"}, q[2].map(a => h("div", {class: "mkline"}, h("div", {class: "k"}, a[0]), h("div", {class: "m"}, a[1])))),
        h("button", {class: "btn mkplay", type: "button", onclick: ev => sayList(ev, q[2].map(a => [a[0], va(a[0])]))}, ico("spk"), "답변 듣기")]),
      q[3] ? part("t", "질문 의도·답변 방향 보기", h("div", {class: "tip"}, h("p", {class: "note-ko"}, h("b", null, "질문 의도 "), q[3]), h("p", {class: "note-ko"}, h("b", null, "답변 방향 "), q[4]))) : null,
      h("div", {class: "mkfoot"}, mkPic(), h("button", {class: "btn mknext", type: "button", onclick: () => { stopPlay(); next(); draw(); ST.log("mock", "8-07-01"); }}, "다음 문제 →")));
  };
  const start = () => { stopPlay(); st.order = []; st.i = -1; st.on = true; next(); draw(); ST.log("mock", "8-07-01"); box.scrollIntoView({block: "nearest"}); };
  const radios = h("div", {class: "mkareas", role: "radiogroup"}, areas.map((a, i) => {
    const r = h("input", {type: "radio", name: "mkarea", value: String(i), checked: i === st.area ? true : null});
    r.addEventListener("change", () => { if (r.checked){ st.area = i; st.on = false; stopPlay(); draw(); } });
    return h("label", {class: "mkarea"}, r, h("span", null, a[0]), h("small", null, a[1].length + "문제")); }));
  const pick = h("div", {class: "mkpick"}, h("div", {class: "mkpt"}, "분야 선택"), radios,
    h("div", {class: "mkgo"},
      /* 재생 속도 (RYU 2026-11-24): the same setting as the other bundles, also changed by the - = keys */
      h("label", {class: "mkrate"}, h("span", null, "재생 속도"), h("select", {id: "mkRate", class: "bsel", "aria-label": "재생 속도", onchange: ev => { setRate(ev.target.value); save(); }},
        [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5].map(v => h("option", {value: String(v), selected: v === (+S.rate || 1) ? true : null}, "×" + v.toFixed(1))))),
      h("button", {class: "btn mkstart", type: "button", onclick: start}, "문제 내기")));
  draw();
  return [pick, box];   // no 이전·다음 묶음 buttons here (RYU 2026-11-24)
}
function renderInfo(b){
  const art = h("article", {class: "info"}); art.innerHTML = b.info; helpDeco(art, b);
  { const sh = art.querySelector("#bookshelf"); if (sh && window.HE_BOOK) sh.replaceWith(HE_BOOK.shelf()); }   // 도움말 교재 PDF page
  { const sp = art.querySelector("#statsPage"); if (sp) STP.page(sp); const sv = art.querySelector("#surveyPage"); if (sv) SV.form(sv, true); }   // 통계·의견 pages (src/stats.js, v1.68)
  return [art, pnRow(b.code)];   // 이전·다음 묶음 in 도움말 too (RYU 2026-11-24)
}

/* ---------- render and routing ---------- */
function render(){
  const view = $("view");
  if (query){ $("band").hidden = true; $("controls").hidden = true; view.replaceChildren(...renderSearch()); return; }
  const b = B[S.code]; b.code = S.code;
  $("band").hidden = false; $("controls").hidden = !!b.info;
  drawBand(b);
  if (b.info){ view.replaceChildren(...renderInfo(b)); return; }
  if (b.mk){ $("controls").hidden = true; view.replaceChildren(...renderMock(b).flat(9).filter(Boolean)); return; }
  $$(".seg button").forEach(x => x.setAttribute("aria-pressed", x.dataset.mode === S.mode ? "true" : "false"));
  $("ctlrep").hidden = S.mode === "quiz"; $("classRow").hidden = S.mode !== "learn"; $("kbinfo").hidden = S.mode === "quiz";
  const parts = S.mode === "cards" ? renderCards(b) : S.mode === "quiz" ? renderQuiz(b) : renderLearn(b);
  view.replaceChildren(...parts.flat(9).filter(Boolean));
  if (S.mode === "cards") fitWords();
}
function fitWords(){ const fit = (k, m) => { k.style.fontSize = ""; let f = parseFloat(getComputedStyle(k).fontSize); const f0 = f; m = Math.max(11, f * m);   // = PhasaKAO / SpeakWorld word cards
    while (k.scrollWidth > k.clientWidth + 1 && f > m){ f -= 1; k.style.fontSize = f + "px"; } return f / f0; };
  $$(".wcards").forEach(g => { const ks = [...g.querySelectorAll(".wcard .fr .k")]; ks.forEach(k => k.classList.remove("bfull"));
    const need = ks.some(k => fit(k, 0.8) < 0.82 || k.scrollWidth > k.clientWidth + 1);
    ks.forEach(k => { if (need) k.classList.add("bfull"); fit(k, 0); }); }); backPad(); }
/* card back starts below the speaker button (= SpeakWorld v1.70.2) */
function backPad(){ $$(".wcard").forEach(c => { const f = c.querySelector(".spk"), b = c.querySelector(".bk"); if (!f || !b) return; b.style.paddingTop = "";
    const r = b.getBoundingClientRect(), k = b.offsetHeight ? r.height / b.offsetHeight : 1, d = (f.getBoundingClientRect().bottom - r.top) / (k || 1);
    if (d > 0) b.style.paddingTop = (d + 4).toFixed(1) + "px"; }); }
addEventListener("resize", () => { if (S.mode === "cards"){ $$(".wcard .k").forEach(k => k.style.fontSize = ""); fitWords(); } });
function go(code){ if (location.hash === "#" + code) route(); else location.hash = code; }
/* v2.29.0 RYU 2026-12-15 (= SpeakWorld v1.180.0 / JeyCampus v1.165.0, "재생중에 이전/다음 묶음을 선택하면 같은 재생 조건으로 이전/다음 묶음의 첫 단어/문장이 재생되도록"):
   ← 이전 / 다음 → 묶음 buttons, , . keys and the phone swipe keep the way of listening, like the voice commands 건너/돌아:
   one line → the new bundle's first line alone (반복 count); 묶음 → 묶음 from its first line; 연속 → 연속. Only while sound plays (not paused). */
let keepMd = null;
function goKeep(code){ keepMd = P.mode && !P.paused ? (P.mode === "single" ? "one" : P.chain ? "chain" : "bundle") : null; go(code); }
function keepPlay(){ const m = keepMd; keepMd = null; if (m) setTimeout(() => { if (!P.mode && window.HE_VC && HE_VC.first) HE_VC.first(m); }, 300); }
function route(){
  const c = decodeURIComponent(location.hash.replace(/^#/, ""));
  if (at.has(c)) S.code = c; else if (c === "help") S.code = HELP0;
  AP.warm(S.code);   // get this bundle's clips ready
  S.lastA[gOf(S.code)] = S.code; S.lastS[sOf(S.code)] = S.code;
  stopPlay(); quiz = null; save(); dwellStart(S.code);   // v1.79: counted for 내 학습 and the statistics after 10 s on screen (dwellStart)
  if (query || $("q").value){ query = ""; $("q").value = ""; }   // moving to a bundle ends the search
  drawGroups(); drawSubs(); drawPicker(); render(); drawMine();
  window.scrollTo({top: 0}); keepPlay();
}
addEventListener("hashchange", route);
$$(".seg button").forEach(b => b.addEventListener("click", () => { S.mode = b.dataset.mode; stopPlay(); save(); render(); }));
if (![0, 1, 2, 3, 4, 5].includes(+S.rep)) S.rep = 2; S.rep = +S.rep;
$("repSel").value = S.rep;
/* speed: 0.7–1.5 by 0.1, select box + keys - = (or - +, numpad − +) (RYU 2026-11-24) */
function setRate(r){ r = Math.round(Math.min(1.5, Math.max(0.7, +r || 1)) * 10) / 10; S.rate = r; $("rateSel").value = String(r); const mr = $("mkRate"); if (mr) mr.value = String(r); try { AEL.playbackRate = r; } catch (er) {} }
setRate(S.rate);
$("rateSel").onchange = e => { setRate(e.target.value); save(); };
$("repSel").onchange = e => { S.rep = +e.target.value; save(); };
/* a second click on the same button stops it (RYU 2026-11-23) */
const ctlToggle = chain => { const cr = $("ctlrep"); if (P.mode && cr && cr.dataset.on === (chain ? "chain" : "bundle")){ stopPlay(); return; } playBundle(chain); };
$("playAll").addEventListener("click", () => ctlToggle(false));
$("playCont").addEventListener("click", () => ctlToggle(true));
for (const [id, c] of [["tKo", "hide-ko"], ["tEn", "hide-en"], ["tSt", "hide-st"]])
  $(id).onchange = e => { document.body.classList.toggle(c, e.target.checked); $$("#view .show").forEach(x => x.classList.remove("show")); };
/* tapping a hidden (blurred) text shows it; tapping a line plays it */
document.addEventListener("click", ev => {
  const b = ev.target.closest("button");
  const bl = ev.target.closest("#view .m, #view .k, #view .gm, #view .a, #view .tqq, #view .ot");
  if (bl && !(b && !b.classList.contains("topt")) && getComputedStyle(bl).filter !== "none"){ bl.classList.toggle("show"); ev.stopPropagation(); ev.preventDefault(); return; }
  if (b && b.classList.contains("spk") && !b.closest(".wcard")){ const el = b.closest("[data-say]"); if (el) lineRep(el); return; }
  if (b || ev.target.closest("a, input, select, label, .topts, .qa, .tq")) return;
  const ln = ev.target.closest("#view .line[data-say]");
  if (ln){ try { if (String(getSelection())) return; } catch (e) {}
    /* v2.18.0 (RYU 2026-12-08, as SpeakWorld v1.111.0): the word's own line plays like a sentence (the chosen count, then stop;
       ∞ = until tapped again); its 단어 반복 button still repeats the word and its sentences. Was: a head tap = 단어 반복 */
    lineRep(ln); }
}, true);
let qt = 0;
/* the box is read when the timer fires (phones with the Korean keyboard can end a composition without one more input event),
   and clearing it by any means brings the bundle back (RYU 2026-11-23) */
const qSync = () => { clearTimeout(qt); qt = setTimeout(() => { const v = $("q").value.trim(); if (v === query) return; query = v; stopPlay(); render(); }, 150); };
for (const ev of ["input", "search", "change", "compositionend", "keyup"]) $("q").addEventListener(ev, qSync);
/* ---------- keyboard (same keys as lao-app / kor-app, RYU 2026-11-23) ----------
   Space pause / resume (idle: 묶음 재생) · C 연속 재생 · G 묶음 재생 · Esc stop · ← → previous / next line
   , . previous / next bundle · 1-5 (0 = ∞) 횟수 · - = 속도 · S W Q views (all apps, RYU 2026-11-27) · ? list of keys.
   Keys go by e.code too, so they work with the Korean keyboard on. */
const KEYS = [["Space", "일시정지 · 재개 (멈춰 있으면 묶음 듣기)"], ["C", "연속 듣기 (이 묶음부터 다음 묶음으로)"], ["G", "묶음 전체 듣기"], ["Esc", "정지"],
  ["← →", "이전 · 다음 문장"], ["< >  (, .)", "이전 · 다음 묶음"], ["1 ~ 5, 0", "반복 횟수 (0 = ∞)"], ["-  =  (또는 - +)", "느리게 · 빠르게 (×0.7 ~ ×1.5)"],
  ["S W Q", "문장연습 · 단어카드 · 확인퀴즈"], ["O", "나의 학습 설정 (⚙) 열기 · 닫기"], ["/  ?", "찾기"], ["H", "단축키 목록 열기 · 닫기"]];
function keyHelp(){
  const box = h("div", {id: "kbhelp", onclick: () => box.remove()},
    h("div", {class: "kbcard"}, h("b", null, "키보드 단축키"),
      h("table", null, KEYS.map(r => h("tr", null, h("td", null, h("kbd", null, r[0])), h("td", null, r[1]))))));
  document.body.appendChild(box);
}
/* v1.79 (RYU 2026-11-30, SpeakWorld A안): the key list became one ⌨ button on PC/iPad; ? still opens the list */
{ const kb = $("kbBtn"); if (kb) kb.addEventListener("click", ev => { ev.stopPropagation(); keyHelp(); }); }
/* play row fit (same as SpeakWorld v1.2.5 / JeyCampus): on PC/iPad, if the one row wraps, class "two" puts the two play buttons on their own centred row */
(() => { const c = $("controls"), r = $("ctlrep"); if (!c || !r || !window.ResizeObserver) return;
  const fit = () => { c.classList.remove("two"); if (innerWidth < 761 || c.hidden) return;
    const t = [...c.children].filter(e => e.id !== "classRow" && e.offsetParent && e.offsetWidth).map(e => e.offsetTop);
    if (t.length && Math.max(...t) - Math.min(...t) > 8) c.classList.add("two"); };
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(c.parentNode || c);
  new MutationObserver(() => requestAnimationFrame(fit)).observe(c, {subtree: true, attributes: true, attributeFilter: ["hidden"]});
  addEventListener("resize", fit); fit(); })();
const setSel = (id, i) => { const r = $(id); if (!r || i < 0 || i >= r.options.length || i === r.selectedIndex) return; r.selectedIndex = i; r.dispatchEvent(new Event("change", {bubbles: true})); };
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target, tn = t && t.tagName;
  if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)){ if (e.key === "Escape" && t.id === "q"){ t.blur(); } return; }
  const hp = $("kbhelp"); if (hp){ hp.remove(); e.preventDefault(); return; }
  if (e.key === "Escape") ddClose();
  const c = e.code, k = (e.key || "").toLowerCase();
  const is = (code, ...ks) => c === code || ks.includes(k);
  if (is("KeyH", "h", "ㅗ")){ e.preventDefault(); keyHelp(); return; }   /* v2.16.1 RYU: H = key list; ? (same key as /) = 🔍 찾기 */
  if (e.key === "Escape"){ if (P.mode){ e.preventDefault(); stopPlay(); } return; }
  if (query) return;
  if (is("KeyO", "o", "ㅐ")){ if (window.LSETS){ e.preventDefault(); LSETS.open(); } return; }   /* v2.19.0 RYU 2026-12-08: O = ⚙ 나의 학습 설정 (O again / Esc closes, intro.js) */
  if (isInfo(S.code) && !/^(Arrow|[<>,.?]|Escape)/.test(e.key)) return;
  if (is("Comma", ",", "<") || is("Period", ".", ">")){
    e.preventDefault(); const i = at.get(S.code), d = is("Period", ".", ">") ? 1 : -1;
    goKeep(ORDER[(i + d + ORDER.length) % ORDER.length]); return; }
  if (is("KeyS", "s", "ㄴ") || is("KeyW", "w", "ㅈ") || is("KeyQ", "q", "ㅂ")){
    e.preventDefault(); $(is("KeyS", "s", "ㄴ") ? "m-learn" : is("KeyW", "w", "ㅈ") ? "m-cards" : "m-quiz").click(); return; }
  if (is("KeyC", "c", "ㅊ")){ e.preventDefault(); ctlToggle(true); return; }
  if (is("KeyG", "g", "ㅎ")){ e.preventDefault(); ctlToggle(false); return; }
  if (/^Digit[0-5]$/.test(c) || /^[0-5]$/.test(e.key)){ e.preventDefault(); const d = +(e.key.match(/[0-5]/) || c.slice(-1))[0]; setSel("repSel", d ? d - 1 : 5); return; }   // 0 = ∞
  const up = is("Equal", "=", "+") || c === "NumpadAdd", dn = is("Minus", "-", "_") || c === "NumpadSubtract";
  if (up || dn){ e.preventDefault(); setRate(S.rate + (up ? 0.1 : -0.1)); save(); return; }
  if (c === "Space" || e.key === " "){
    if (P.mode){ e.preventDefault(); togglePause(); return; }
    if (tn !== "BUTTON" && tn !== "A"){ e.preventDefault(); playBundle(false); } return; }
  if (!P.mode) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft"){ e.preventDefault(); const d = e.key === "ArrowRight" ? 1 : -1;
    /* one tapped line repeating (RYU 2026-12-04, = SpeakWorld v1.63.0): ← → go to the previous / next line in page order, word heads included
       (word → its examples → next word); a word head repeats alone, not 단어 반복 */
    if (P.mode === "single" && LINE){ const L = $$("#view .line[data-say]").filter(x => x.offsetParent), i = L.indexOf(LINE), n = L[i + d];
      if (n){ playEls([n], false, false); LINE = n; } return; }
    skipBy(d); }
});
/* phone swipe left / right = next / previous bundle, like lao-app v3.26: decided during the move (60px within 1s, sideways 1.5x more than up/down; >40px up/down = scrolling).
   Left out: screen edges (browser back), menus, the bundle list, the player, form fields, areas that really scroll sideways, and text selection. */
(function(){ let sx = 0, sy = 0, st = 0, ok = false;
  const hscroll = el => { for (; el && el !== document.body; el = el.parentElement){ if (el.scrollWidth > el.clientWidth + 4){ const o = getComputedStyle(el).overflowX; if (o === "auto" || o === "scroll") return true; } } return false; };
  document.addEventListener("touchstart", e => { ok = false; if (e.touches.length !== 1 || query) return; const t = e.touches[0], w = innerWidth; if (t.clientX < 20 || t.clientX > w - 20) return;
    const el = e.target; if (el.closest && el.closest("input,select,textarea,#player,#bsel,#groups,#subs,#kbhelp")) return; if (hscroll(el)) return; sx = t.clientX; sy = t.clientY; st = Date.now(); ok = true; }, {passive: true});
  document.addEventListener("touchmove", e => { if (!ok) return; const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dy) > 40 || Date.now() - st > 1000){ ok = false; return; }
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return; ok = false;
    try { const s = getSelection(); if (s && String(s).length) return; } catch (_) {}
    const i = at.get(S.code), c = ORDER[i + (dx < 0 ? 1 : -1)]; if (!c) return;
    window.SWIPED_AT = Date.now(); goKeep(c);
    const s2 = $("sheet"); if (s2){ s2.style.transition = "none"; s2.style.transform = "translateX(" + (dx < 0 ? 36 : -36) + "px)"; s2.style.opacity = ".4";
      requestAnimationFrame(() => requestAnimationFrame(() => { s2.style.transition = "transform .2s ease-out,opacity .2s"; s2.style.transform = ""; s2.style.opacity = ""; })); } }, {passive: true});
  document.addEventListener("touchend", () => { ok = false; }, {passive: true});
})();
drawStats();
if (location.hash && (at.has(decodeURIComponent(location.hash.slice(1))) || location.hash === "#help")) route(); else go(S.code);

/* ---------- offline: service worker + "음성 mp3 내려받기" (like lao-app; only on the web site, not in the preview) ---------- */
if (/^https?:/.test(location.protocol) && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
(function(){
  const n = $("voiceNote"), N = AP.count();
  if (!n || !N || !/^https?:/.test(location.protocol) || !window.indexedDB) return;
  const p = h("p", {class: "dlp"}), a = h("a", {href: "#", class: "dla"}, "↓ 음성 mp3 내려받기 (오프라인용)"), st = h("span", {class: "dls"});
  p.append(a, " ", st); n.after(p);
  /* one file per bundle now (v1.67): the mark keeps which set of packs was saved, so new clips ask for another tap */
  const mark = () => { let m = ""; try { m = localStorage.getItem("hoteleng-audio-saved") || ""; } catch (er) {} st.textContent = !m ? "" : m === AP.sig() ? "(완료)" : "(새 음성이 있어요. 다시 눌러 주세요)"; };
  let busy = false;
  a.addEventListener("click", async e => {
    e.preventDefault(); if (busy) return; busy = true;
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (er) {}
    let bad = 1;
    try { bad = await AP.saveAll((d, t) => { st.textContent = Math.floor(d / t * 100) + "% (" + d + " / " + t + ")"; }); } catch (er) {}
    if (bad) st.textContent = "(" + bad + "개 남음, 다시 누르기)";
    else { try { localStorage.setItem("hoteleng-audio-saved", AP.sig()); } catch (er) {} mark(); }
    busy = false;
  });
  mark();
})();





/* ======================= v1.68 HotelEng (RYU 2026-11-27) =======================
   App renamed HotelEng; like PhasaKAO / PhasaLAO: intro page (src/intro.js), theme + text size + HOME row at the bottom,
   title tap = intro, help pages in numbered colour boxes, anonymous stats + survey (src/stats.js). */
/* lessons seen and study days on this device (for the survey offer and the intro) */
function track(c){ if (!c || isInfo(c)) return; S.seen = S.seen || {}; S.seen[c] = 1;
  const t = dayStr(new Date());
  S.days = S.days || []; if (S.days[S.days.length - 1] !== t){ S.days.push(t); S.days = S.days.slice(-400); }
  S.td = todayRec(); if (!S.td.s[c]){ S.td.s[c] = 1; S.td.l++; }   // 오늘 공부 = different bundles today
  const sb = $("svbox"); if (sb) SV.offer(sb, Object.keys(S.seen).length, S.days.length); }

/* ---------- 내 학습 card under the search box (v1.79, from SpeakWorld / JeyCampus): days in a row, my progress, today, the next new bundle.
   Kept on this device only: S.seen (bundles opened), S.days (days with study), S.td (today: l bundles, q quizzes, s {bundle: 1}).
   A bundle counts after it has been on screen for 10 s (the intro over it or the app in the background does not count; RYU rule 2026-11-28). ---------- */
function dayStr(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }   // declarations, not const: route() runs before this point
function todayRec(){ const t = dayStr(new Date()); return S.td && S.td.d === t ? Object.assign({l: 0, q: 0, s: {}}, S.td) : {d: t, l: 0, q: 0, s: {}}; }
function streak(){ const set = new Set(S.days || []), d = new Date(); let n = 0; if (!set.has(dayStr(d))) d.setDate(d.getDate() - 1); while (set.has(dayStr(d))){ n++; d.setDate(d.getDate() - 1); } return n; }
var DWELL = 0;
function dwellStart(code){ clearInterval(DWELL); let ms = 0;
  DWELL = setInterval(() => { if (S.code !== code){ clearInterval(DWELL); return; } if (document.hidden || document.getElementById("intro")) return;
    ms += 500; if (ms >= 10000){ clearInterval(DWELL); track(code); save(); ST.lesson(code); drawMine(); } }, 500); }
function drawMine(){
  const box = $("mine"); if (!box) return;
  const L = ORDER.filter(c => !isInfo(c)), seen = S.seen || {}, n = L.filter(c => seen[c]).length, pct = L.length ? Math.round(1000 * n / L.length) / 10 : 0;
  const i = L.indexOf(S.code), nx = L.slice(i + 1).concat(L.slice(0, i + 1)).find(c => !seen[c]) || L[(i + 1) % L.length];
  const td = todayRec(), st = streak();
  /* SpeakWorld v1.8.0 / PhasaKAO look: label on top, the number below with its words small and grey; NEXT card with the department character */
  box.replaceChildren(...[
    h("div", {class: "mn mn-st" + (st ? " on" : "")}, h("span", {class: "ml"}, "연속 학습"), h("b", null, h("span", {class: "fire", "aria-hidden": "true"}, "🔥"), String(st), h("em", null, "일"))),
    h("div", {class: "mn mn-pr"}, h("span", {class: "ml"}, "내 진도"), h("b", null, pct + "%", h("em", null, n + " / " + L.length + " 묶음")), h("div", {class: "mbar"}, h("i", {style: "width:" + Math.max(pct, n ? 1.5 : 0) + "%"}))),
    h("div", {class: "mn mn-td"}, h("span", {class: "ml"}, "오늘 공부"), h("b", null, String(td.l), h("em", null, "묶음" + (td.q ? " · 퀴즈 " + td.q : "")))),
    nx ? h("button", {class: "mn mn-nx", type: "button", onclick: () => { go(nx); scrollTo({top: 0, behavior: "smooth"}); }}, h("small", {class: "nxt"}, "NEXT"), h("span", {class: "ko"}, B[nx].t), h("i", {"aria-hidden": "true"}, "→"), h("img", {class: "nxele", src: "img/intro/mascot.png", alt: "", width: 420, height: 337})) : null].filter(Boolean));
}


/* help pages like PhasaKAO: page title, a lead box, each <h3> part in a numbered colour box, pictures in their own "화면 보기" box */
function helpDeco(art, b){
  if (gOf(b.code) !== HELP) return;
  art.classList.add("hpinfo");
  const head = h("div", {class: "hphead"}, h("h2", null, b.t), b.en ? h("div", {class: "sub2"}, b.en) : null);
  const kids = [...art.childNodes].filter(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
  const lead = [], boxes = [], shots = []; let cur = null;
  for (const n of kids){
    if (n.nodeType === 1 && (n.matches("figure.hshot,.hshots"))){ shots.push(n); continue; }
    if (n.nodeType === 1 && n.tagName === "H3"){ cur = {h: n, items: []}; boxes.push(cur); continue; }
    if (n.nodeType === 1 && n.matches("#statsPage,#surveyPage")){ cur = null; boxes.push({raw: n}); continue; }
    if (cur) cur.items.push(n); else lead.push(n);
  }
  let k = 0; const mk = (title, items, extra) => { const ib = h("div", {class: "ib hc" + (k++ % 4) + (extra || "")}, h("h3", null, title), h("div", {class: "ibb"}, items)); return ib; };
  const out = [head];
  if (lead.length) out.push(h("div", {class: "ib ib-lead"}, h("div", {class: "ibb"}, lead)));
  for (const x of boxes) out.push(x.raw ? x.raw : mk([...x.h.childNodes], x.items));
  if (shots.length) out.push(mk(["화면 보기"], shots, " ib-shots"));
  art.replaceChildren(...out);
}

/* dark screen: most dark rules only answer the device setting (@media); copy them once for the 밤 button ([data-theme="dark"]), as PhasaLAO does */
(function(){ const out = [];
  for (const sh of document.styleSheets){ let rs; try { rs = sh.cssRules; } catch (e) { continue; }
    for (const r of rs) if (r.media && /prefers-color-scheme:\s*dark/.test(r.media.mediaText)) for (const x of r.cssRules){ if (!x.selectorText) continue;
      const sel = x.selectorText.split(",").map(t => t.trim()).filter(t => t.includes(':root:not([data-theme="light"])')).map(t => t.replace(/:root:not\(\[data-theme="light"\]\)/g, ':root[data-theme="dark"]'));
      if (sel.length) out.push(sel.join(",") + "{" + x.style.cssText + "}"); } }
  if (out.length) document.head.appendChild(h("style", {id: "darkcopy"}, out.join("\n"))); })();

/* bottom row: 글자 크기 · 낮/밤 · HOME (RYU 2026-11-27) */
function applyPrefs(){
  const r = document.documentElement;
  if (S.theme === "light" || S.theme === "dark") r.setAttribute("data-theme", S.theme); else r.removeAttribute("data-theme");
  r.style.setProperty("--fz", String(S.fz || 1));
  /* v2.28.2 (RYU 2026-12-14, iPad Safari): zoom:var(--fz) was not re-applied when --fz changed, so it is also set on #view/#band directly */
  ["view", "band"].forEach(function(id){ var e = document.getElementById(id); if (e) e.style.zoom = String(S.fz || 1); });
  const box = $("prefs"); if (!box) return;
  const seg = (label, opts, cur, set) => h("div", {class: "pseg", role: "group", "aria-label": label, title: label},
    h("div", {class: "pbtns"}, opts.map(([v, t]) => h("button", {type: "button", class: "pb" + (String(cur) === String(v) ? " on" : ""), "aria-pressed": String(cur) === String(v) ? "true" : "false",
      onclick: () => { set(v); save(); applyPrefs(); if (S.mode === "cards") fitWords(); }}, t))));
  box.replaceChildren(
    seg("화면", [["auto", "자동"], ["light", "☀ 밝게"], ["dark", "☾ 어둡게"]], S.theme || "auto", v => S.theme = v),   // v1.79: theme first, like SpeakWorld
    seg("글자 크기", [[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"]], S.fz || 1, v => S.fz = v),
    // RYU 2026-12-06 "하단은 world에 따라 심플하게": the HOME button = SpeakWorld's "SpeakWorld 첫 화면" pill (app icon + name)
    h("button", {type: "button", class: "pb phome", title: "HotelEng 첫 화면", onclick: () => goHome()}, h("img", {src: "icon-192.png", alt: ""}), "HotelEng 첫 화면"));
}
function goHome(){ stopPlay(); if (window.HE && window.HE.intro){ window.HE.intro(); return; } go(ORDER[0]); setTimeout(() => scrollTo(0, 0), 60); }
applyPrefs();
{ const sb = $("svbox"); if (sb && S.seen) SV.offer(sb, Object.keys(S.seen).length, (S.days || []).length); }

/* title (top left, and HotelEng in the sticky bar) opens the intro */
for (const e of [document.querySelector(".top .brand"), document.querySelector("#stick .strow > b")]) if (e){
  e.style.cursor = "pointer"; e.setAttribute("role", "link"); e.setAttribute("tabindex", "0"); e.title = "HotelEng 첫 화면";
  e.addEventListener("click", goHome); e.addEventListener("keydown", ev => { if (ev.key === "Enter") goHome(); }); }

/* hooks for src/intro.js */
window.HE = {logo: (document.querySelector(".hmlogo-a") || {}).outerHTML, S, save, applyPrefs, speak: (t, v) => speakOne(t, v || "f"), quiet, setRep: v => { S.rep = +v; $("repSel").value = String(S.rep); save(); }, setRate: v => { setRate(v); save(); },
  go: code => go(code), groups: G.map((g, i) => [i + 1, g[0], g[1][0][1][0]]), ver: HE_VER,
  n: (() => { let w = 0, s = 0; const L = ORDER.filter(c => !isInfo(c)); for (const c of L){ const b = B[c]; w += (b.w || []).length; s += (b.w || []).reduce((t, x) => t + x[4].length * 2, 0) + (b.d || []).length + (b.dr || []).reduce((t, x) => t + x[2].length, 0); } return {b: L.length, w, s, m: G.length - 1}; })()};
/* RYU 2026-12-13 "영어는 필요시 - 을 넣어서 줄바꿈": hyphens:auto needs lang=en; <html> is ko, so English study text (no Hangul) gets lang=en */
(function(){const S=".k,.hw,.qw,.tqq,.ot,.ddo,.a,.en,.t1,.w";let q=0;
 const run=()=>{q=0;try{document.querySelectorAll(S).forEach(e=>{if(e.hasAttribute("lang")||e.closest("[lang]:not(html)"))return;const t=e.textContent;if(/[A-Za-z]/.test(t)&&!/[ㄱ-ㆎ가-힣]/.test(t))e.setAttribute("lang","en")})}catch(e){}};
 new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true});run()})();

/* ---------- v2.31.0 녹음하고 비교하기 (RYU 2026-12-24 "직원 및 지원자 문장에 마이크를 달고, 녹음을 하여 평가를 받는 시스템"; = SpeakWorld v1.235.0 app.js SW_REC, sound code unchanged).
   🎙 → record → model clip vs my voice (wave bars, word check, rough score speed/rhythm/intonation, 번갈아 듣기, 다시 녹음, ✕).
   Which sentences: want(). One 🎙 per row; the sentence it records: side(). The recording stays in memory (MediaRecorder); the word check sends the voice to the browser maker (asked first). */
(() => {
/* RYU 2026-12-18 "한국어를 공부하는 거니까, 녹음기에 한국어만 표시": every word of the recorder is Korean, whatever the explanation language */
const KO = {"Record my voice": "내 목소리 녹음", "Stop recording": "녹음 멈추기", "Allow the microphone…": "마이크를 허용해 주세요…", "The microphone is not allowed.": "마이크가 허용되지 않았어요.",
  "Allow the microphone for this site, then press 🎙 again.": "이 사이트에 마이크를 허용한 뒤 🎙을 다시 눌러 주세요.", "Recording": "녹음 중", "When you finish, press 🎙 again (it stops by itself after {n} s)": "다 말하면 🎙을 다시 눌러요 ({n}초 뒤 저절로 끝나요)",
  "Only on this device, never uploaded": "폰에만 잠깐 남고 서버로 가지 않아요", "Nothing was recorded. Try again.": "녹음된 소리가 없어요. 다시 해 보세요.", "Close": "닫기", "Play the model": "원음 듣기", "Play my voice": "내 목소리 듣기", "s": "초",
  "Model, then me": "번갈아 듣기", "Record again": "다시 녹음", "About {n} points": "약 {n}점", "speed": "속도", "rhythm": "리듬", "intonation": "억양",
  "Raise your voice at the end, like the model.": "원음처럼 끝을 올려 보세요.", "A little slow. Try a bit faster.": "조금 느려요. 조금 더 빠르게 말해 보세요.", "A little fast. Slow down a bit.": "조금 빨라요. 조금 천천히 말해 보세요.",
  "Copy where the model pauses and stresses.": "원음이 쉬고 힘주는 곳을 따라 해 보세요.", "Follow the model's rise and fall.": "원음의 높낮이를 따라 해 보세요.", "Very close to the model!": "원음과 아주 비슷해요!", "You pause too long. Pause briefly, like the model.": "쉬는 시간이 길어요. 원음처럼 잠깐만 쉬어 보세요.", "Pause briefly where the model pauses.": "원음이 쉬는 곳에서 잠깐 쉬어 보세요.", "pause": "쉼", "Good. Listen once more and try again.": "좋아요. 한 번 더 듣고 다시 해 보세요."};
const H = document.documentElement;
const U = (s, o) => { let v = KO[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const OK = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
const SEL = "#view :is(.exs,.dlg)>.line.cl[data-say]";
/* guest and interviewer lines of a dialogue have no 🎙 (the learner is the staff / the applicant); A and B: both; example pairs and drills: always */
const want = ln => !/^[GI]$/.test(ln.dataset.who || "");
/* an example pair = one 🔊 for two sentences: the 🎙 stands beside the second one (staff, applicant, answer, B) and records only that one.
   A / B pairs have no fixed role, so the box can switch to the first sentence (ln.recA) */
const pair = ln => !!ln.dataset.say2;
const side = ln => pair(ln) && !ln.recA ? {say: ln.dataset.say2, v: ln.dataset.v2 || "f", turn: ln.querySelector(".turn.s")} : {say: ln.dataset.say, v: ln.dataset.v || "f", turn: ln.querySelector(".turn.g")};
const roles = ln => [...ln.querySelectorAll(".turn>.role")].map(x => x.textContent.trim());
const canSwap = ln => pair(ln) && (roles(ln)[0] === "A" || ln.dataset.me != null);   // 직장생활 pairs too
const $ = id => document.getElementById(id);
const SP = ln => ln.querySelector(":scope>.spk");
let MA = null, TK = 0;   // MA = <audio> for the model clip, TK = play token
let REC = null, BOX = null, ME = null;   // REC = recording now; BOX = {line, url, dur, peaks, mp}; ME = <audio> for my voice
const bars = (pk, n) => { const out = []; for (let i = 0; i < n; i++){ const v = pk ? pk[Math.floor(i * pk.length / n)] || 0 : 0; out.push(`<i style="height:${Math.max(8, Math.round(v * 100))}%"></i>`); } return `<span class="rwv">${out.join("")}</span>`; };
/* loudness per slice (0–1) of an audio file, for the wave bars */
/* RYU 2026-12-18 "녹음을 1,2초 늦게 시작하면 앞쪽을 잘라 시작 포인트를 맞추기": cut = trim the silence before and after the voice
   (10 ms frames, voice = 3 frames in a row above 10% of the loudest), keep .12 s before / .25 s after; my voice is then replayed from the trimmed copy (WAV) */
/* RYU 2026-12-22 "클릭음을 잘라내고 실제 음부터 나와서 원음과 비교되도록": the click that starts / stops the recording was taken for the voice, so the silence next to it stayed.
   Loudness = the loudest level held for 80 ms. Sounds less than .15 s apart make one group; the main group = the one with the most sound. From the outside in, a group before / after the main one is cut when it is
   a short tick (no sound of .1 s), or up to .5 s long, .3 s or more away from the next group, and either at the very edge of the recording (the click and the noise of the opening microphone) or much weaker than the voice.
   Noise at the very start goes first and the rest is measured again, so a noise louder than the voice does not set the level. */
/* RYU 2026-12-22 "맨 앞쪽이 클릭인데 이런 패턴은 잘라주면 안되니?": the click and the soft noise after it (~.4 s at a tenth of the voice) ran into the first word without a gap, so it counted as part of the voice.
   Speech has vowels, a click / rustle has none: voiced() = the frames where the vocal cords sound (a pitch of 75–400 Hz repeats). What comes more than .2 s before the first vowel goes, back to the last quiet moment;
   the same after the last vowel (.35 s, room for a final s / ch / breath). Whispering (no vowel found) is left as it was. */
function voiced(d, sr, r, mx, i0, i1){ const f = Math.max(1, Math.round(sr / 8000)), q = sr / f, hop = sr * .01, n = Math.round(q * .03), l0 = Math.floor(q / 400), l1 = Math.ceil(q / 75), V = [];
  const at = i => { let s = 0; for (let k = 0; k < f; k++) s += d[i * f + k] || 0; return s / f; };
  return i => { if (V[i] != null) return V[i]; if (r[i] < mx * .1) return V[i] = false; const o = Math.round(i * hop / f), x = new Float32Array(n + l1 + 1); let av = 0; for (let j = 0; j < x.length; j++){ x[j] = at(o + j); av += x[j]; } av /= x.length; for (let j = 0; j < x.length; j++) x[j] -= av;
    let best = 0; for (let l = l0; l <= l1; l++){ let c = 0, a = 1e-9, b = 1e-9; for (let j = 0; j < n; j++){ c += x[j] * x[j + l]; a += x[j] * x[j]; b += x[j + l] * x[j + l]; } best = Math.max(best, c / Math.sqrt(a * b)); } return V[i] = best > .6; }; }
function vowels(d, sr, r, mx, a, b){ const v = voiced(d, sr, r, mx), run = (i, st) => { let k = 0; while (k < 5 && i + k * st >= a && i + k * st <= b && v(i + k * st)) k++; return k >= 5; }; let s = -1, e = -1;
  for (let i = a; i <= b; i++) if (run(i, 1)){ s = i; break; } if (s < 0) return null; for (let i = b; i >= s; i--) if (run(i, -1)){ e = i; break; } return [s, e]; }
function edges(d, sr, at = 0){ const h = Math.max(1, Math.round(sr * .01)), r = [];
  for (let i = 0; i + h <= d.length; i += h){ let e = 0; for (let j = i; j < i + h; j += 2) e += d[j] * d[j]; r.push(Math.sqrt(e / (h / 2))); }
  const held = (a, b) => { let m = 0; for (let i = a; i + 8 <= b; i++) m = Math.max(m, Math.min(...r.slice(i, i + 8))); return m; }, mx = held(0, r.length); if (!mx) return [0, d.length];
  const th = mx * .12, G = []; let run = null;   // G = groups {a, b, n: sound frames, l: longest sound}
  for (let i = 0; i < r.length; i++) if (r[i] > th){ const g = G[G.length - 1]; if (g && i - g.b < 15){ run = i - g.b <= 4 ? run + i - g.b : 1; g.b = i; g.n++; g.l = Math.max(g.l, run); } else { run = 1; G.push({a: i, b: i, n: 1, l: 1}); } }
  if (!G.length) return [0, d.length];
  if (!at && G.length > 1 && G[0].a < 12 && G[0].b - G[0].a < 50 && G[1].a - G[0].b >= 30 && G.slice(1).some(g => g.l >= 10)){ const o = (G[0].b + 3) * h, x = edges(d.subarray(o), sr, 1); return [x[0] + o, x[1] + o]; }
  const m = G.reduce((k, g, i) => g.n > G[k].n ? i : k, 0); let a = 0, b = G.length - 1;
  const cut = (g, gap, edge) => g.l < 10 || (g.b - g.a < 50 && gap >= 30 && (edge || held(g.a, g.b + 1) < mx * .4));
  while (a < m && cut(G[a], G[a + 1].a - G[a].b, G[a].a < 12)) a++; while (b > m && cut(G[b], G[b].a - G[b - 1].b, r.length - G[b].b < 12)) b--;
  const vw = vowels(d, sr, r, mx, G[a].a, Math.min(r.length - 1, G[b].b)), low = i => r[i] < th * .8 && r[i + 1] < th * .8 && r[i + 2] < th * .8;
  if (vw){ const [v0, v1] = vw; let s = G[a].a, e = G[b].b; if (v0 - s > 20){ s = v0 - 18; for (let i = v0 - 3; i > s; i--) if (low(i)){ s = i + 3; break; } } if (e - v1 > 35){ e = v1 + 35; for (let i = v1 + 1; i < e; i++) if (low(i)){ e = i; break; } }
    if (s > G[a].a || e < G[b].b) return [Math.max(0, s > G[a].a ? s - 3 : s - 12) * h, Math.min(d.length, (e < G[b].b ? e + 8 : e + 26) * h)]; }
  const s = Math.max(0, G[a].a - 12, a ? G[a - 1].b + 3 : 0), e = Math.min(G[b].b + 26, b < G.length - 1 ? G[b + 1].a - 2 : 1e9);
  return [s * h, Math.min(d.length, e * h)]; }
function wav(d, sr){ const n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++){ const x = Math.max(-1, Math.min(1, d[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7FFF, true); } return new Blob([v], {type: "audio/wav"}); }
async function peaksOf(buf, n, cut){ try { const C = window.AudioContext || window.webkitAudioContext, c = new C(), ab = await new Promise((res, rej) => { const p = c.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
  let d = ab.getChannelData(0); const sr0 = ab.sampleRate; let wv = null;
  if (cut){ const [a, b] = edges(d, sr0); if (b - a > sr0 * .3 && (a > 0 || b < d.length)){ d = d.slice(a, b); wv = wav(d, sr0); } }
  const step = Math.max(1, Math.floor(d.length / n)), pk = []; let mx = 0;
  for (let i = 0; i < n; i++){ let m = 0; for (let j = i * step, e = Math.min(d.length, j + step); j < e; j += 4) m = Math.max(m, Math.abs(d[j])); pk.push(m); mx = Math.max(mx, m); }
  const f = Math.max(1, Math.round(sr0 / 12000)), x = new Float32Array(Math.floor(d.length / f)); for (let i = 0; i < x.length; i++) x[i] = d[i * f];
  try { c.close(); } catch (e) {} return {pk: pk.map(v => mx ? Math.pow(v / mx, .7) : 0), dur: d.length / sr0, x, sr: sr0 / f, wv}; } catch (e) { return null; } }
/* RYU 2026-12-18 "원음과 내 음성의 유사성을 점수로, 대략적으로": no speech recognition, so it compares the SOUND only —
   speed (spoken length), rhythm (loud/soft flow incl. pauses) and intonation (pitch rise and fall, e.g. a question's end). Rough on purpose: stars + ~score + one tip. */
function feat(a){ const sr = a.sr, x = a.x, hop = Math.round(sr * .02), win = hop * 2, rms = [];
  for (let i = 0; i + win <= x.length; i += hop){ let e = 0; for (let j = i; j < i + win; j++) e += x[j] * x[j]; rms.push(Math.sqrt(e / win)); }
  const mx = Math.max(...rms, 1e-9), on = rms.map(v => v > mx * .12); let s0 = on.indexOf(true), s1 = on.lastIndexOf(true); if (s0 < 0) return null;
  const env0 = rms.slice(s0, s1 + 1).map(v => v / mx), f00 = [];
  for (let k = s0; k <= s1; k++){ const i = k * hop, n = Math.round(sr * .04); if (i + n + 200 > x.length || rms[k] < mx * .25){ f00.push(null); continue; }
    let best = 0, bl = 0; for (let l = Math.floor(sr / 400); l <= Math.ceil(sr / 75); l++){ let c = 0, e1 = 0, e2 = 0; for (let j = 0; j < n; j++){ const p = x[i + j], q = x[i + j + l]; c += p * q; e1 += p * p; e2 += q * q; } const r = c / Math.sqrt(e1 * e2 + 1e-12); if (r > best){ best = r; bl = l; } }
    f00.push(best > .55 && bl ? 12 * Math.log2(sr / bl) : null); }
  /* RYU 2026-12-18 "두 문장이나 쉼표에서 쉬는 시간이 길고 짧음이 평가에 영향": a pause inside the sentence (≥ .16 s under 8% of the loudest) is shortened to .06 s
     before speed / rhythm / intonation are compared, so the parts are matched with each other; the pause difference only takes a few points (score() pz) */
  const env = [], f0 = []; let pause = 0, np = 0;
  for (let k = 0; k < env0.length;){ if (env0[k] < .08){ let e = k; while (e < env0.length && env0[e] < .08) e++; if (e - k >= 8 && k > 0 && e < env0.length){ pause += (e - k) * .02; np++; for (let j = k; j < k + 3; j++){ env.push(env0[j]); f0.push(null); } k = e; continue; } }
    env.push(env0[k]); f0.push(f00[k]); k++; }
  return {env, len: env.length * .02, f0, pause, np}; }
const rs = (a, n) => Array.from({length: n}, (_, i) => a[Math.min(a.length - 1, Math.floor(i * a.length / n))]);
function corr(a, b){ const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++){ c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return va && vb ? c / Math.sqrt(va * vb) : 0; }
const fill = a => { const v = a.filter(x => x != null); if (v.length < 4) return null; const med = v.slice().sort((p, q) => p - q)[v.length >> 1]; let last = med; return a.map(x => x == null ? last : (last = x)).map(x => x - med); };
const end = c => { const n = c.length, t = c.slice(Math.floor(n * .7)); return t[t.length - 1] - Math.min(...t); };   // rise at the end (semitones)
/* RYU 2026-12-18 "한국 사람이 말해도 80점을 넘기 어렵다, 사기를 꺾지 않도록, 하지만 발전은 보이게": the model is a machine voice, so a person never matches it exactly.
   Gentler: speed counts only beyond ±11% (band .15 in log2), rhythm / pitch lines are smoothed and may slide a little (best of ±2 steps), the 0–100 maps start lower,
   and the total is lifted by a curve (raw^.8: 50 → 57, 70 → 75) that keeps the order, so getting better still shows. Calibrated on the Lao female vs male clips of the
   same sentence (avg 96, was 82) against different sentences (avg 59, was 38). Pauses: at most −10. */
const sm = a => a.map((v, i) => (a[i - 1] ?? v) * .25 + v * .5 + (a[i + 1] ?? v) * .25);
const bestc = (a, b, sh) => { let m = -1; for (let s = -sh; s <= sh; s++){ const x = [], y = []; for (let i = 0; i < a.length; i++){ const j = i + s; if (j >= 0 && j < b.length){ x.push(a[i]); y.push(b[j]); } } m = Math.max(m, corr(x, y)); } return m; };
function score(M, Me){ const A = feat(M), B = feat(Me); if (!A || !B) return null;
  const ratio = B.len / A.len, sp = Math.max(0, 100 - Math.max(0, Math.abs(Math.log2(ratio)) - .15) * 110);
  const rh = Math.max(0, Math.min(100, (bestc(sm(rs(A.env, 60)), sm(rs(B.env, 60)), 2) - .05) / .6 * 100));
  const ca = fill(A.f0), cb = fill(B.f0); let it = null, tip = "";
  if (ca && cb){ const a = rs(ca, 40), b = rs(cb, 40); it = Math.max(0, Math.min(100, bestc(sm(a), sm(b), 1) / .65 * 100)); if (end(a) > 2.5 && end(b) < 1.2) tip = "Raise your voice at the end, like the model."; }
  const pd = B.pause - A.pause, pz = Math.round(Math.min(10, Math.max(0, Math.abs(pd) - .2) * 15 + (A.np !== B.np ? 3 : 0)));
  if (pz >= 6 && !tip && ratio <= 1.25 && ratio >= .8) tip = pd > 0 ? "You pause too long. Pause briefly, like the model." : "Pause briefly where the model pauses.";
  const raw = it == null ? sp * .45 + rh * .55 : sp * .3 + rh * .4 + it * .3, tot = Math.max(0, Math.round(100 * Math.pow(raw / 100, .8) - pz));
  if (!tip) tip = ratio > 1.25 ? "A little slow. Try a bit faster." : ratio < .8 ? "A little fast. Slow down a bit." : rh < 45 ? "Copy where the model pauses and stresses." : it != null && it < 40 ? "Follow the model's rise and fall." : tot >= 85 ? "Very close to the model!" : "Good. Listen once more and try again.";
  return {tot, stars: Math.max(1, Math.min(5, Math.round(tot / 20))), sp: Math.round(sp), rh: Math.round(rh), it: it == null ? null : Math.round(it), pz, tip}; }
/* v1.233.0 단어 확인 (RYU 2026-12-22 "단어장의 문장에 대해서도 이 방법으로 … SW와 Jey 모두"; = JeyCampus v1.212.0, src/rec.js): the sound comparison alone gives high marks to wrong sentences too,
   so the browser's speech recognition in the language being learned (en-US) listens as well. Total = words 60 % + sound 40 %.
   Not on iPhone / iPad (recognition mutes the recording there); not for Kinyarwanda (no browser recognises it); Android may give the microphone to only one of the two → whichever is missing is left out. */
const RSR = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
/* number words: the recogniser often writes 7 for the word, so when it wrote digits a number word counts as heard (the value itself is not checked) */
const RNUM = "zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|oclock";
/* one spelling for what sounds the same; digits stay */
const rpNorm = t => String(t).normalize("NFKC").toLowerCase()
  .replace(/[’‘]/g, "'").replace(/\bwon't\b/g, "will not").replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/\b(it|that|he|she|what|where|there|how|who)'s\b/g, "$1 is")
  .replace(/(\d)[.,:](?=\d)/g, "$1").replace(/[^\p{L}\p{M}\d]/gu, "");
const rpSplit = t => t.replace(/[(（][^)）]*[)）]/g, " ").split(/\s+/).filter(w => rpNorm(w));
/* which words of the sentence were heard: sentence and heard text side by side letter by letter (edit distance), then counted word by word; a word may miss one letter in seven.
   null = nothing to compare */
function rpWords(text, alts){ const W = rpSplit(text), num = new RegExp("^(?:" + RNUM + ")+$"); if (!W.length) return null; let best = null;
  for (const h of alts){ let hn = rpNorm(h); if (!hn) continue;
    const dig = /\d/.test(hn), own = [], T = []; let last = 0; W.forEach((w, i) => { let x = rpNorm(w); const isN = /^\d+$/.test(x) || num.test(x); if (/^\d+$/.test(x) && !dig) return; if (isN && dig && !(/^\D+$/.test(x) && hn.includes(x))){ if (!last){ T.push("#"); own.push(i); } last = 1; return; } last = 0; for (const ch of x.replace(/\d+/g, dig ? "#" : "")){ T.push(ch); own.push(i); } });
    const Hd = [...hn.replace(/\d+/g, "#")], n = T.length, m = Hd.length; if (!n) continue; const d = Array.from({length: n + 1}, (_, i) => { const x = new Array(m + 1).fill(0); x[0] = i; return x; });
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (T[i - 1] === Hd[j - 1] ? 0 : 1));
    const err = W.map(() => 0), len = W.map(() => 0); own.forEach(i => len[i]++); let i = n, j = d[n].indexOf(Math.min(...d[n])); const z = j;
    while (i > 0){ if (j && d[i][j] === d[i - 1][j - 1] + (T[i - 1] === Hd[j - 1] ? 0 : 1)){ if (T[i - 1] !== Hd[j - 1]) err[own[i - 1]]++; i--; j--; } else if (d[i][j] === d[i - 1][j] + 1){ err[own[i - 1]]++; i--; } else { if (i < n && own[i - 1] === own[i]) err[own[i - 1]]++; j--; } }
    const ok = err.map((e, k) => e <= Math.floor(len[k] / 7)), pts = ok.reduce((a, o, k) => a + len[k] * (o ? 1 : .5 * Math.max(0, 1 - 2 * err[k] / len[k])), 0), extra = Math.min(.4, (m - z + j) / n * .2), pc = Math.max(0, Math.round(100 * (pts / n - extra)));
    if (!best || pc > best.pc) best = {W, ok, pc, h}; }
  return best; }
/* words + sound → what the card shows */
function rpTotal(sc, wd){ if (!sc && !wd) return null; const t = !wd ? sc.tot : !sc ? wd.pc : Math.round(wd.pc * .6 + sc.tot * .4), bad = wd ? wd.W.filter((_, i) => !wd.ok[i]) : [];
  return {...(sc || {}), tot: t, stars: Math.max(1, Math.min(5, Math.round(t / 20))), wd, snd: !!sc, tip: bad.length ? (bad.length > 2 || bad.length === wd.W.length ? "원음을 다시 듣고 천천히 또박또박 말해 보세요." : bad.map(w => "‘" + w.replace(/[.,?!;·¿¡။។।。！？，]/g, "") + "’").join(", ") + " — 한 번 더 듣고 말해 보세요.") : !sc ? "모든 단어가 잘 들렸어요!" : sc.tot >= 95 ? "원음과 아주 비슷해요!" : U(sc.tip)}; }
/* listen beside the recorder; done() = up to 3 readings of what was said, [] when nothing came */
function rpListen(track){ if (!RSR) return null; let sr; const fin = {}; let over = 0, wake = null; const vc = window.HE_VC && HE_VC.on(); if (vc) HE_VC.set(false);
  const end = () => { if (over) return; over = 1; if (vc) HE_VC.set(true); if (wake) wake(); };
  try { sr = new RSR(); sr.lang = "en-US"; sr.continuous = true; sr.interimResults = true; sr.maxAlternatives = 3; sr.onresult = e => { for (let i = 0; i < e.results.length; i++) fin[i] = [...e.results[i]].map(a => a.transcript); }; sr.onerror = e => { if (!/no-speech/.test(e.error)) end(); }; sr.onend = end;
    try { sr.start(track); } catch (e) { sr.start(); } } catch (e) { end(); return null; }
  return {stop: () => { try { sr.stop(); } catch (e) { end(); } }, kill: () => { try { sr.abort(); } catch (e) {} end(); },
    done: async () => { if (!over) await new Promise(r => { wake = r; setTimeout(r, 2500); }); try { sr.abort(); } catch (e) {} end(); const L = Object.values(fin); return L.length ? [0, 1, 2].map(k => L.map(a => a[k] || a[0]).join(" ")).filter((x, i, a) => x.trim() && a.indexOf(x) === i) : []; }}; }
/* what the learner sees of it: the sentence word by word, green = heard, red = not heard */
const rpHTML = wd => `<small>단어 확인</small>${wd.W.map((w, i) => `<${wd.ok[i] ? "u" : "s"} lang="en">${esc(w)}</${wd.ok[i] ? "u" : "s"}>`).join(" ")}<small>${wd.ok.filter(Boolean).length}/${wd.W.length}</small>${wd.ok.every(Boolean) ? "" : `<small class="rphr">이렇게 들렸어요: <span lang="en">${esc(wd.h)}</span></small>`}`;
/* first 🎙 on a browser that can check words: say where the voice goes, then record */
const RCK = "he-recweb", rcOk = () => { try { return localStorage.getItem(RCK) === "1"; } catch (e) { return true; } };
const priv = () => RSR ? "단어 확인을 위해 목소리가 브라우저 회사(크롬은 구글)로 가요. 앱은 저장하지 않아요" : U("Only on this device, never uploaded");
/* RYU 2026-12-18 "발전되는 모습은 평가가 되어야": the last score of each sentence stays on this device (number only), the box shows 지난번 n점 → ▲/▼ */
const SCK = "he-recsc", lastSc = t => { try { return (JSON.parse(localStorage.getItem(SCK) || "{}"))[t]; } catch (e) { return null; } };
const keepSc = (t, n) => { try { const o = JSON.parse(localStorage.getItem(SCK) || "{}"); delete o[t]; o[t] = n; const k = Object.keys(o); k.slice(0, Math.max(0, k.length - 300)).forEach(x => delete o[x]); localStorage.setItem(SCK, JSON.stringify(o)); } catch (e) {} };
/* model = the sentence's own clip out of the audio packs (app.js AUD / AP) */
const clip = async ln => { const s = side(ln), src = AUD[clipKey(s.say, s.v)]; if (!src) return null; return src.slice(0, 5) === "data:" ? src : AP.url(src.slice(0, src.indexOf("."))); };
async function model(ln){ try { const u = await clip(ln); if (!u) return null; const r = await fetch(u); return await peaksOf(await r.arrayBuffer(), 40, 1); } catch (e) { return null; } }
/* the 🎙 buttons: same box as the line's 🔊, right under it, or beside the second sentence of a pair (absolute, so the sentence layout never moves) */
function place(){ document.querySelectorAll(SEL).forEach(ln => { const sp = SP(ln); if (!sp || !want(ln)) return;
    let b = ln.querySelector(":scope>.rmic"); if (!OK){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("button"); b.type = "button"; b.className = "rmic"; b.setAttribute("aria-label", U("Record my voice")); b.title = U("Record my voice"); b.innerHTML = MIC; ln.appendChild(b); ln.classList.add("hasrmic"); }
    const w = sp.offsetWidth, h = sp.offsetHeight; if (!w) return;
    let st = sp.offsetTop, top = st + h + 8;
    if (pair(ln) && ln.dataset.me === "0"){   // 직장생활 (RYU 2026-12-24): the learner says the first sentence → 🎙 beside it, 🔊 beside the second
      if (ln.recA === undefined) ln.recA = true;
      const ya = Math.round(lineY(ln, ".turn.g") - h / 2), yb = Math.max(ya + h + 6, Math.round(lineY(ln, ".turn.s") - h / 2));
      sp.style.translate = "0 " + (yb - st) + "px"; top = ya; st = yb; }
    else if (pair(ln)){ const y1 = lineY(ln, ".turn.g") - h / 2;   // a pair: 🔊 beside the first sentence, 🎙 beside the second
      sp.style.translate = "0 " + Math.round(y1 - st) + "px"; st = Math.round(y1); top = Math.max(st + h + 6, Math.round(lineY(ln, ".turn.s") - h / 2)); }
    else if (ln.querySelector(":scope>.lm .k")){   // one sentence (RYU 2026-12-24 "공백 부분 최소화"): 🔊 level with the sentence's first line, 🎙 just under it, so the row grows less
      sp.style.translate = ""; st = sp.offsetTop; const y1 = Math.max(0, Math.round(lineY(ln, ":scope>.lm") - h / 2));
      sp.style.translate = "0 " + (y1 - st) + "px"; st = y1; top = st + h + 6; }
    b.style.width = w + "px"; b.style.height = h + "px"; b.style.left = sp.offsetLeft + "px"; b.style.top = top + "px";
    const need = Math.max(top, st) + h + 4; if (ln.offsetHeight < need) ln.style.minHeight = need + "px"; }); }
/* centre of a sentence's first line, from the top of its row (layout px) */
function lineY(ln, sel){ const K = ln.querySelector(sel + " .k"), R = ln.getBoundingClientRect(), k = R.height / ln.offsetHeight || 1, q = K.getBoundingClientRect(), lh = parseFloat(getComputedStyle(K).lineHeight) * q.height / (K.offsetHeight || 1);
  return (q.top + Math.min(q.height, lh || q.height) / 2 - R.top) / k - ln.clientTop; }
let pt = 0; const placeSoon = () => { clearTimeout(pt); pt = setTimeout(() => { if (BOX && !BOX.line.isConnected) drop(); place(); align(); }, 60); };
function drop(){ stopRec(true); if (BOX){ try { URL.revokeObjectURL(BOX.url); } catch (e) {} } BOX = null; if (ME){ try { ME.pause(); } catch (e) {} } if (MA){ try { MA.pause(); } catch (e) {} } document.querySelectorAll(".rbox").forEach(x => x.remove()); document.querySelectorAll(".rmic.on").forEach(x => x.classList.remove("on")); }
/* RYU 2026-12-18: on phones the box starts where the word-note paper tape starts (less empty room on the left) */
function align(){ document.querySelectorAll("#view .rbox").forEach(b => { b.style.marginLeft = b.style.marginTop = ""; if (innerWidth > 600) return; const ln = b.closest(".line"), g = ln && ln.querySelector(":scope>.gl.chips"), m = ln && ln.querySelector(":scope>.rmic");
  if (g && m){ const o = m.getBoundingClientRect().bottom + 8 - b.getBoundingClientRect().top; if (o > 0) b.style.setProperty("margin-top", Math.round(o + (parseFloat(getComputedStyle(b).marginTop) || 0)) + "px", "important"); }   // a short sentence: the box starts under the 🎙
  if (!g) return;
  const dx = g.getBoundingClientRect().left - b.getBoundingClientRect().left; if (dx < 0) b.style.marginLeft = Math.round(dx) + "px"; }); }
function boxOf(ln){ let b = ln.querySelector(".rbox"); if (!b){ document.querySelectorAll(".rbox").forEach(x => x.remove()); b = document.createElement("div"); b.className = "rbox"; (innerWidth > 600 ? ln : ln.querySelector(".lm") || ln).appendChild(b); requestAnimationFrame(align); }   /* PC/pad: under the sentence and its notes, full width */ return b; }
/* RYU 2026-12-22 "녹음 버튼을 누르면 화면이 올라가서 원래 문장이 안 보여": opening a box closes the one under an earlier sentence, which pulled the page up by its height.
   keepAt = the sentence stays exactly where it was; fitBox = then move only as much as needed to show the box, never pushing the sentence's first line under the pinned menu bar.
   Once the reader moves the page by hand (RH) it is left alone. */
let RH = 0; ["touchmove", "wheel"].forEach(n => addEventListener(n, () => { RH = Date.now(); }, {passive: true, capture: true}));
function keepAt(ln, y){ window.scrollTo({top: scrollY + ln.getBoundingClientRect().top - y, behavior: "instant"}); }   // always, so a smooth scroll still running stops too
function barH(){ const k = $("stick"); if (!k) return 0; const h = k.hidden; if (h) k.hidden = false; const b = k.getBoundingClientRect().bottom; if (h) k.hidden = true; return Math.max(0, b); }
function fitBox(ln, t0){ requestAnimationFrame(() => { const b = ln.querySelector(".rbox"); if (!b || !ln.isConnected || RH > t0) return; const k = document.querySelector("#dock .dkbar") || $("dock"), kr = k && k.getBoundingClientRect(), H = kr && kr.height && kr.top > innerHeight / 2 ? Math.min(innerHeight, kr.top) : innerHeight;
  const room = ln.getBoundingClientRect().top - barH() - 12, d = Math.min(room, Math.max(0, b.getBoundingClientRect().bottom - H + 12)); if (Math.abs(d) > 2) window.scrollTo({top: scrollY + d, behavior: "smooth"}); }); }   // absolute: scrollBy would add to a smooth scroll still running
/* RYU 2026-12-22 "다음 문장 스피커를 클릭하는 등 녹음 문장을 지나면 녹음기를 닫기 → 닫고 다음 문장 위치 잡기": called by the player before another line plays.
   The box under any other line closes and the new line stays where it is; true = the player then puts it at its height */
function passed(el){ const b = document.querySelector("#view .rbox"); if (!b || !el || !el.isConnected) return false; const ln = b.closest(".line"); if (ln && (ln === el || ln.contains(el))){ if (REC) drop(); return false; }   // its own 🔊 keeps the box; while recording it would record the model
  const y = el.getBoundingClientRect().top; drop(); keepAt(el, y); return true; }
/* record */
async function startRec(ln){ const T0 = Date.now(), y0 = ln.getBoundingClientRect().top; PT0 = 0; drop(); stopPlay(); const mic = ln.querySelector(".rmic"), box = boxOf(ln);
  if (RSR && !rcOk()){ box.className = "rbox rask"; box.innerHTML = `<b>말한 단어까지 확인해 드려요</b><span>${esc(priv())}.</span><div class="rbt"><button type="button" class="ra" data-rec="ok">🎙 알겠어요, 녹음하기</button></div><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; keepAt(ln, y0); fitBox(ln, T0); return; }
  box.className = "rbox rwait"; box.innerHTML = `<span class="rdot"></span><b>${esc(U("Allow the microphone…"))}</b>`; keepAt(ln, y0); fitBox(ln, T0);
  let stream; try { try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) {} stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); }
  catch (e) { box.className = "rbox rerr"; box.innerHTML = `<b>${esc(U("The microphone is not allowed."))}</b> <span>${esc(U("Allow the microphone for this site, then press 🎙 again."))}</span><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; fitBox(ln, T0); restore(); return; }
  await new Promise(r => setTimeout(r, 200)); if (!box.isConnected || REC){ stream.getTracks().forEach(t => t.stop()); return; }   // the click and the noise of the opening microphone stay out
  const ko = side(ln).say, mt = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const mr = new MediaRecorder(stream, mt ? {mimeType: mt} : undefined), parts = [], mp = model(ln);
  const C = window.AudioContext || window.webkitAudioContext; let ac = null, an = null, raf = 0; try { ac = new C(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an); } catch (e) {}
  let top = 0; const ls = rpListen(stream.getAudioTracks()[0]); REC = {ln, mr, stream, ac, ls, t0: Date.now()}; mic.classList.add("on"); mic.setAttribute("aria-label", U("Stop recording"));
  const lim = Math.min(20, Math.max(5, Math.ceil(ko.length / 8) + 3));   // about 8 letters a second for a learner, plus room (interview answers are long)
  box.className = "rbox ron"; box.innerHTML = `<span class="rdot"></span><b>${esc(U("Recording"))} <span class="rt">0:00</span></b><small>${esc(U("When you finish, press 🎙 again (it stops by itself after {n} s)", {n: lim}))} · ${esc(priv())}</small><span class="rwv live">${"<i></i>".repeat(40)}</span>`; fitBox(ln, T0);
  const lv = box.querySelector(".live"), lvl = []; const tickL = () => { if (!REC || REC.mr !== mr) return; let v = 0; if (an){ const a = new Uint8Array(an.fftSize); an.getByteTimeDomainData(a); for (const x of a) v = Math.max(v, Math.abs(x - 128) / 128); }
      top = Math.max(top, v); lvl.push(Math.min(1, v * 1.6)); if (lvl.length > 40) lvl.shift(); /* RYU 2026-12-18 "녹음 중에 패드 화면이 조금씩 아래로": rebuilding the bars 12×/s fired every #view observer (notes re-align etc.) → only heights and the clock's text change now, no new elements */
      const ib = lv.children, o = 40 - lvl.length; for (let i = 0; i < 40; i++) ib[i].style.height = Math.max(8, Math.round((i < o ? 0 : lvl[i - o]) * 100)) + "%"; const s = Math.floor((Date.now() - REC.t0) / 1000), t = box.querySelector(".rt"), ts = "0:" + String(s).padStart(2, "0"); if (t && t.firstChild && t.firstChild.data !== ts) t.firstChild.data = ts;
      if (s >= lim) return stopRec(); raf = setTimeout(tickL, 80); }; tickL();
  mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  mr.onstop = async () => { clearTimeout(raf); const R0 = REC; if (!R0 || R0.mr !== mr || R0.cancel) return; const bl = new Blob(parts, {type: mr.mimeType || mt || "audio/webm"}); if (!bl.size && !ls) return fail(ln);
    if (ls){ box.className = "rbox rwait"; box.innerHTML = `<span class="rdot"></span><b>점수를 매기고 있어요…</b>`; }
    const me = an && top < .01 ? null : await peaksOf(await bl.arrayBuffer(), 40, 1), url = URL.createObjectURL(me && me.wv || bl), md = await mp, hd = ls ? await ls.done() : []; if (R0.cancel){ URL.revokeObjectURL(url); return; } REC = null;   // closed meanwhile (another line plays): no box
    let sc = null; try { if (md && me) sc = score(md, me); } catch (e) {}
    const wd = hd.length ? rpWords(ko, hd) : null; if (!wd && !me && ls) return fail(ln); sc = rpTotal(sc, wd);
    const tx = ko + (wd ? "#w" : ""), prev = lastSc(tx); if (sc) keepSc(tx, sc.tot);
    BOX = {line: ln, url, me, md, sc, prev}; draw(); fitBox(ln, T0); };
  mr.start(); }
function restore(){ try { if (navigator.audioSession) navigator.audioSession.type = window.VC_REC ? "play-and-record" : "playback"; } catch (e) {} }
function stopRec(cancel){ if (!REC) return; const r = REC; if (r.ls) cancel ? r.ls.kill() : r.ls.stop(); if (cancel){ r.cancel = 1; REC = null; } try { if (r.mr.state !== "inactive") r.mr.stop(); } catch (e) {} r.stream.getTracks().forEach(t => t.stop()); try { r.ac && r.ac.state !== "closed" && r.ac.close(); } catch (e) {} restore();
  const m = r.ln.querySelector(".rmic"); if (m){ m.classList.remove("on"); m.setAttribute("aria-label", U("Record my voice")); } }
function fail(ln){ REC = null; const b = boxOf(ln); b.className = "rbox rerr"; b.innerHTML = `<b>${esc(U("Nothing was recorded. Try again."))}</b><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; }
const sec = d => d ? (Math.round(d * 10) / 10).toFixed(1) : "";
function draw(){ if (!BOX || !BOX.line.isConnected) return; const b = boxOf(BOX.line), M = BOX.md, Me = BOX.me;
  const scH = BOX.sc ? `<div class="rsc"><span class="st" aria-label="${BOX.sc.stars} / 5">${"★".repeat(BOX.sc.stars)}<i>${"★".repeat(5 - BOX.sc.stars)}</i></span><b>${esc(U("About {n} points", {n: BOX.sc.tot}))}</b>${BOX.prev != null ? `<em class="rpv${BOX.sc.tot > BOX.prev ? " up" : ""}">지난번 ${BOX.prev}점${BOX.sc.tot !== BOX.prev ? ` ${BOX.sc.tot > BOX.prev ? "▲" : "▼"}${Math.abs(BOX.sc.tot - BOX.prev)}` : ""}</em>` : ""}${BOX.sc.wd ? `<div class="rwd">${rpHTML(BOX.sc.wd)}</div>` : ""}${!BOX.sc.snd ? "" : `<small>${esc(U("speed"))} ${BOX.sc.sp} · ${esc(U("rhythm"))} ${BOX.sc.rh}${BOX.sc.it != null ? ` · ${esc(U("intonation"))} ${BOX.sc.it}` : ""}${BOX.sc.pz ? ` · ${esc(U("pause"))} −${BOX.sc.pz}` : ""}</small>`}<span class="rtip">💡 ${esc(U(BOX.sc.tip))}</span></div>` : `<div class="rsc"><small>${esc(priv())}</small></div>`;
  /* RYU 2026-12-18: PC/pad = one full row, the two voices on the left, score + buttons on the right (phone: one column) */
  b.className = "rbox rcmp"; b.innerHTML = `<button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>
    <div class="rl"><div class="rr ro"><button type="button" class="rpb" data-rec="m" aria-label="${esc(U("Play the model"))}">${PLAY}</button>${bars(M && M.pk, 40)}<span class="rtm"><b class="ko">원음</b> ${sec(M && M.dur)}${M ? esc(U("s")) : ""}</span></div>
    <div class="rr rme"><button type="button" class="rpb" data-rec="me" aria-label="${esc(U("Play my voice"))}">${PLAY}</button>${bars(Me && Me.pk, 40)}<span class="rtm"><b class="ko">나</b> ${sec(Me && Me.dur)}${Me ? esc(U("s")) : ""}</span></div></div>
    <div class="rs">${scH}<div class="rbt"><button type="button" class="ra" data-rec="ab">${esc(U("Model, then me"))}</button><button type="button" data-rec="again">↻ ${esc(U("Record again"))}</button>${pair(BOX.line) ? `<button type="button" data-rec="talk">대화로 듣기</button>` : ""}${canSwap(BOX.line) ? `<button type="button" data-rec="swap">⇄ ${BOX.line.recA ? "B" : "A"} 문장 녹음</button>` : ""}</div></div>`; }
/* the other sentence of a pair, before (or after) my recording: the two talk to each other */
const other = async ln => { ln.recA = !ln.recA; try { return await clip(ln); } finally { ln.recA = !ln.recA; } };
const playM = o => new Promise(async res => { if (MA) try { MA.pause(); } catch (e) {} let u = null; try { u = BOX && await (o ? other(BOX.line) : clip(BOX.line)); } catch (e) {} if (!u) return res();
  MA = new Audio(u); MA.setAttribute("playsinline", ""); MA.onended = MA.onerror = () => res(); const p = MA.play(); if (p && p.catch) p.catch(() => res()); });
const playMe = () => new Promise(res => { if (!BOX) return res(); if (ME) try { ME.pause(); } catch (e) {} ME = new Audio(BOX.url); ME.setAttribute("playsinline", ""); ME.onended = ME.onerror = () => res(); const p = ME.play(); if (p && p.catch) p.catch(() => res()); });
const on = (k, v) => { const b = BOX && BOX.line.querySelector(`.rbox [data-rec="${k}"]`); if (b) b.classList.toggle("now", v); };
async function act(k, ln){
  if (k === "x"){ drop(); return; }
  if (k === "ok"){ try { localStorage.setItem(RCK, "1"); } catch (e) {} startRec(ln); return; }
  if (k === "swap"){ const l = BOX ? BOX.line : ln; l.recA = !l.recA; startRec(l); return; }
  if (k === "again"){ startRec(BOX ? BOX.line : ln); return; }
  if (!BOX) return; if (ME) try { ME.pause(); } catch (e) {} if (MA) try { MA.pause(); } catch (e) {} stopPlay();
  const tok = ++TK;
  if (k === "m"){ on("m", 1); await playM(); on("m", 0); }
  else if (k === "me"){ on("me", 1); await playMe(); on("me", 0); }
  else if (k === "ab"){ on("ab", 1); on("m", 1); await playM(); on("m", 0); if (tok !== TK) return on("ab", 0); await new Promise(r => setTimeout(r, 350)); on("me", 1); await playMe(); on("me", 0); on("ab", 0); }
  else if (k === "talk"){ on("talk", 1); const seq = BOX.line.recA ? [playMe, () => playM(1)] : [() => playM(1), playMe]; for (const f of seq){ if (tok !== TK) break; on("me", f === playMe); await f(); on("me", 0); if (f === seq[0]) await new Promise(r => setTimeout(r, 250)); } if (tok === TK || !BOX) on("talk", 0); }
}
document.addEventListener("click", e => { if (!e.target.closest) return; const t = e.target.closest(".rmic,[data-rec]"); if (!t){ if (e.target.closest(".rbox")) e.stopPropagation(); return; } e.preventDefault(); e.stopPropagation();   // a tap inside the box does not play the row
  const ln = t.closest(".line"); if (t.classList.contains("rmic")){ if (REC && REC.ln === ln) stopRec(); else startRec(ln); return; } act(t.dataset.rec, ln); }, true);
const mo = new MutationObserver(placeSoon); const v = $("view"); if (v) mo.observe(v, {childList: true, subtree: true});
addEventListener("resize", placeSoon); document.addEventListener("visibilitychange", () => { if (document.hidden) stopRec(); });
placeSoon();
window.HE_REC = {W: {SR: RSR, words: rpWords}, place, drop, passed, side, state: () => ({REC, BOX}), _t: {peaksOf, score, model, draw, total: rpTotal, set: b => { BOX = b; }}};
})();

/* ---------- HotelEng v2.22.0 (RYU 2026-12-12 "world 의 디자인, 통계, 음성인식, 기기연결을 Hotel 에 이식"): PC side panels, ranking, 기기 연결 and the
   grouped 사용 통계 page. Made by tools/port/mkside.py from PhasaKAO v3.115 src/side.js (= JeyCampus v1.152 / SpeakWorld v1.120–v1.156), Korean words.
   HotelEng's app.js is one top-level script, so this sees S, P, ORDER, at, go, stopPlay, save, drawMine, render, ST, STATS_URL directly. ---------- */
(() => {
const LG = "ko";
window.SIDE_TX = {ko: {"Check the code. e.g. {c}": "코드를 확인해 주세요. 예: {c}", "Checking…": "확인 중…", "Close": "닫기", "Combined record": "모두 합친 기록", "Connect another device": "다른 기기 더 연결", "Connect devices": "기기 연결", "Connect this device?": "이 기기를 연결할까요?", "Connect": "연결", "Connected devices: {n}": "연결된 기기 {n}대", "Connected · {n}": "연결됨 · {n}대", "Connecting joins the records of both devices.": "연결하면 두 기기의 기록이 합쳐져요.", "Connecting…": "연결하는 중…", "Copied": "복사됨", "Copy": "복사", "Disconnect this device": "이 기기 연결 끊기", "Enter the other device's code": "다른 기기의 코드 넣기", "If you have a code from another device": "다른 기기에서 받은 코드가 있으면", "If you study in the app on your home screen: on iPhone and iPad the installed app and Safari keep separate records. Open the installed app and enter this code under ⚙ My learning setup › Connect devices.": "홈 화면에 설치한 앱으로 공부한다면, 아이폰·아이패드는 설치한 앱과 사파리의 기록이 따로 있어요. 설치한 앱을 열고 ⚙ 학습 설정 › 기기 연결 칸에 이 코드를 넣어 주세요.", "In the home-screen app, a QR photo opens Safari, not this app. Enter here the code shown on your PC under ⚙ My learning setup › Connect devices.": "홈 화면 앱은 카메라로 QR을 찍으면 사파리로 열려서 이 앱에는 연결되지 않아요. PC에서 ⚙ 학습 설정 › 기기 연결에 보이는 코드를 여기에 넣어 주세요.", "It joins the record of {n} other device(s). This device keeps its own record too.": "다른 기기 {n}대의 기록과 합쳐져요. 이 기기의 기록도 그대로 남아요.", "It leaves the code {c} it is connected to now.": "지금 연결된 코드 {c}에서는 빠져요.", "Later": "나중에", "No device uses this code. Please check it.": "이 코드로 연결된 기기가 없어요. 코드를 다시 확인해 주세요.", "No name or e-mail is collected. Only devices that know the code can see this record, so do not share it.": "이름·이메일은 받지 않아요. 코드를 아는 기기만 이 기록을 볼 수 있으니 다른 사람에게 알려 주지 마세요.", "Not connected": "연결 안 됨", "On the other device, open the app and enter it under ⚙ My learning setup › Connect devices.": "다른 기기에서 앱을 열고 ⚙ 학습 설정 › 기기 연결 아래 칸에 넣어요.", "One record for PC, tablet and phone": "PC·패드·폰 기록을 하나로", "Opened the lesson you were studying on {d}": "{d}에서 보던 묶음으로 왔어요", "Or enter this code": "또는 이 코드를 넣으세요", "Please try again when you are online.": "인터넷에 연결된 뒤 다시 해 주세요.", "Please wait a moment": "잠시만 기다려 주세요", "Record code": "기록 코드", "Remove": "빼기", "Scan with the other device's camera": "다른 기기의 카메라로 찍으세요", "Tap again to disconnect": "한 번 더 누르면 끊어요", "Tap again to remove": "한 번 더 누르면 빼요", "The app opens and asks “Connect this device?”. Do it once; after that the devices keep in step by themselves.": "앱이 열리고 “이 기기를 연결할까요?”라고 물어요. 한 번만 하면 그 뒤로는 저절로 맞춰져요.", "The record code joins your devices": "기록 코드로 기기를 하나로 맞춰요", "This device is disconnected. The joined record stays on this device.": "이 기기의 연결을 끊었어요. 지금까지 합친 기록은 이 기기에 남아요.", "This device": "이 기기", "This is this device's code. Enter it on the other device.": "이 기기의 코드예요. 다른 기기에서 넣어 주세요.", "To connect this device first": "이 기기를 먼저 연결하려면", "Windows PC": "Windows 컴퓨터", "Your record after joining": "합친 뒤 내 기록", "another device": "다른 기기", "computer": "컴퓨터", "days studied": "공부한 날", "e.g. {c}": "예: {c}", "lessons studied": "공부한 묶음", "now": "지금", "study time": "공부 시간", "synced {t}": "{t} 맞춤", "yesterday {t}": "어제 {t}", "{h} h {m} min": "{h}시간 {m}분", "{h} h": "{h}시간", "{m} min": "{m}분", "{n} h ago": "{n}시간 전", "{n} min ago": "{n}분 전", "Android phone": "Android 폰", "phone": "휴대폰", "Android tablet": "Android 태블릿", "tablet": "태블릿", "this computer": "이 컴퓨터", "this tablet": "이 태블릿", "this phone": "이 휴대폰"}};
const MINE = {day: d => dayStr(d), fresh: () => todayRec(), streak: () => streak(),
  prog: (Lo, f) => { const n = Lo.filter(f).length, all = Lo.length; return {n, all, bar: all ? Math.max(n ? 1.5 : 0, Math.round(1000 * n / all) / 10) : 0}; }};
const IDX = ORDER.map(c => [c, B[c].t, "", isInfo(c) ? "info" : ""]), byCode = at;
const setSayLo = () => {}, drawAll = () => { try { render(); } catch (e) {} };
const H = document.documentElement, LK = "he-", TL = "en";
const TXL = (window.SIDE_TX || {})[LG] || {};
const tx = (s, o) => { let v = TXL[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const LOC = {en: "en-US", zh: "zh-CN", vi: "vi-VN", my: "my-MM", uz: "uz-Latn-UZ", bn: "bn-BD", ne: "ne-NP", mn: "mn-MN", hi: "hi-IN", lo: "lo-LA"}[LG] || "en-US";
const NF = n => Number(n || 0).toLocaleString("en-US");
const store = {get: (k, d) => { try { const v = localStorage.getItem(LK + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: (k, v) => { try { if (v == null) localStorage.removeItem(LK + k); else localStorage.setItem(LK + k, JSON.stringify(v)); } catch (e) {} }};
const day = () => MINE.day(new Date());
const local = () => /^(localhost|127\.)/.test(location.hostname);
const playing = () => !!P.mode && !P.paused;
const lessons = () => IDX.filter(r => r[3] !== "info");
const today = () => MINE.fresh(S.td, () => ({l: 0, q: 0, s: {}}));
/* "1 h 5 min", "12 min" in the explanation language */
const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? (m ? tx("{h} h {m} min", {h, m}) : tx("{h} h", {h})) : tx("{m} min", {m: Math.max(m, s > 0 ? 1 : 0)}); };
const p2 = n => String(n).padStart(2, "0");

/* v1.137.4 RYU 2026-12-10 ("한국어 앱이니까 국가 관계없이 한국어로"): the side panels speak Korean in every explanation language */
const KO = {"{h} h {m} min": "{h}시간 {m}분", "{h} h": "{h}시간", "{m} min": "{m}분", "Me": "나", "Today": "오늘", "7 days": "최근 7일", "All": "전체", "Loading the ranking…": "순위를 불러오는 중이에요.", "The ranking shows when you are online.": "인터넷에 연결되면 순위가 보여요.", "of {n} learners in all languages": "모든 언어 학습자 {n}명 중", "of {n} who studied in the last 7 days": "최근 7일 동안 공부한 {n}명 중", "of {n} who studied today": "오늘 공부한 {n}명 중", "Not ranked yet · study 1 minute to join": "아직 순위에 없어요 · 1분 이상 공부하면 들어가요", "{t} more to reach #{n}": "{t} 더 하면 {n}위", "{t} ahead of #{n}": "{n}위와 {t} 차이", "Others show as Korean animal nicknames, never names.": "이름 대신 동물 별명만 보여요.", "A new count starts at midnight.": "매일 0시에 새로 세요.", "Same days as the 7-day chart on the right.": "오른쪽 최근 7일과 같은 기간이에요.", "My ranking": "나의 순위", "{t} left to pass #{n} today": "오늘 {n}위까지 {t} 남았어요", "You are {b}#1{/b} today": "오늘 {b}1위{/b}예요", "h": "시간", "min": "분", "Today's study": "오늘 공부", "My study time": "나의 공부 시간", "goal 1,000 h": "1천 시간까지", "{p} of 1,000 hours": "1천 시간의 {p}", "about {n} days to {m} h": "{m}시간까지 약 {n}일", "Days studied": "공부한 날", "days": "일", "In a row": "연속", "Lessons": "묶음", "{n} learners studied today": "오늘 {n}명이 함께 공부했어요", "counted from {d}": "{d}부터 센 기록", "(earlier {n} min from usage records)": "(예전 {n}분은 사용 기록으로 계산)", "Time now": "지금 시각", "Today: {n} lessons": "오늘 {n}묶음", "{n} quizzes": "퀴즈 {n}번", "Last 7 days": "최근 7일", "total {t}": "합계 {t}", "studying": "공부 중", "resting": "쉬는 중"};
const tk = (s, o) => { let v = KO[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const fk = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? (m ? tk("{h} h {m} min", {h, m}) : tk("{h} h", {h})) : tk("{m} min", {m: Math.max(m, s > 0 ? 1 : 0)}); };
/* ===== study time, ranking and the side panels ===== */
const TK = "time", VK = "visit", IDLE = 60e3, PLAYMAX = 30 * 60e3, AWAY = 30 * 60e3;
let T = store.get(TK, null); if (!T || typeof T.t !== "number") T = {t: 0, d: {}, s: day(), since: Date.now()};
if (!T.since) T.since = Date.now();
/* the time before this device timed itself, once from the stats sheet (Code.gs ?mytime: this device's own events, sittings under 10 min apart + 2 min) */
function past(){ if (T.pd || !STATS_URL || !navigator.onLine || local()) return; const id = ST.meta().id; if (!id) return;
  fetch(STATS_URL + "?mytime=1&id=" + encodeURIComponent(id) + "&before=" + T.since, {cache: "no-store"}).then(r => r.json()).then(o => { if (!o || !o.ok || T.pd) return;
    const sec = Math.max(0, Math.round(+o.sec || 0)); T.past = sec; T.t += sec; T.pd = 1;
    Object.keys(o.d || {}).forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(k)){ T.d[k] = (T.d[k] || 0) + (+o.d[k] || 0); if (k < T.s) T.s = k; } });
    dirty++; save(); key = ""; draw(); }).catch(() => {}); }
setTimeout(past, 6000);
/* 나의 순위 (Code.gs rank_): today / last 7 days / all; linked devices = one learner (the record code); others are Korean animal nicknames */
const RKK = "rank", RMK = "rkm", RKMS = {d: "Today", w: "7 days", a: "All"};
let RK = store.get(RKK, null), RM = store.get(RMK, "w"), rkAt = 0, rkBusy = 0; const rk0 = Date.now(); if (!RKMS[RM]) RM = "w";
const last7 = () => { const o = []; for (let i = 6; i >= 0; i--){ const x = new Date(); x.setDate(x.getDate() - i); o.push(MINE.day(x)); } return o; };
let O = {t: 0, n: 0, d: {}};   // other linked devices' own time / days / visits (sync below)
const allDays = () => { const DD = Object.assign({}, T.d); for (const k in O.d) DD[k] = (DD[k] || 0) + O.d[k]; return DD; };
const mySec = () => { const td = day(), DD = allDays(), dd = {}; let w = 0; last7().forEach(k => { if (DD[k]){ dd[k] = Math.round(DD[k]); w += DD[k]; } }); return {d: DD[td] || 0, w, a: T.t + O.t, dd}; };
function rank(f){ if (rkBusy || !STATS_URL || !navigator.onLine || local() || (!f && (!L || L.hidden))) return;
  const id = ST.meta().id, g = syncState(), k = okCode(g.code) ? g.code : id; if (!k) return; const m = mySec(); rkBusy = 1; rkAt = Date.now();
  fetch(STATS_URL + "?rank=1&tl=" + TL + "&k=" + encodeURIComponent(k) + "&id=" + encodeURIComponent(id || "") + "&dk=" + day() + "&ds=" + Math.round(m.d) + "&dd=" + encodeURIComponent(JSON.stringify(m.dd)) + "&t=" + Math.round(m.a), {cache: "no-store"})
    .then(r => r.json()).then(o => { rkBusy = 0; if (!o || !o.ok) return; RK = {at: Date.now(), dk: day(), v: 2, d: o.d, w: o.w, a: o.a}; store.set(RKK, RK); key = ""; draw(); document.dispatchEvent(new Event("herank")); }).catch(() => { rkBusy = 0; }); }
/* all JeyCampus learners (the 학습 통계 "All languages" number), asked at most every 6 h */
const CNT = "sidecnt"; let CN = store.get(CNT, null);
function count(){ if (!STATS_URL || !navigator.onLine || local() || (CN && Date.now() - CN.at < 6 * 3600e3)) return;
  CN = Object.assign(CN || {n: 0, td: null}, {at: Date.now()});
  fetch(STATS_URL + "?stats=1", {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || !d.totals) return; const dl = d.daily || [], last = dl[dl.length - 1];
    CN = {at: Date.now(), n: +d.totals.devices || 0, td: last ? [String(last[0]), +last[1] || 0] : null}; store.set(CNT, CN); key = ""; draw(); }).catch(() => {}); }
function rkList(md){ if (!RK || !RK[md]) return null; if ((md === "d" || md === "w") && RK.dk !== day()) return null;
  const me = mySec()[md], o = RK[md]; return {n: o.n, me: o.me, rows: (o.rows || []).map(r => ({no: r[0], nm: r[3] ? tk("Me") : r[1], t: r[3] ? Math.max(me, r[2]) : r[2], me: !!r[3]}))}; }
function rkCard(){ const md = RM, x = rkList(md);
  const seg = `<span class="rkseg">${Object.keys(RKMS).map(m => `<button type="button" data-rkm="${m}" class="${m === md ? "on" : ""}" aria-pressed="${m === md}">${esc(tk(RKMS[m]))}</button>`).join("")}</span>`;
  let body;
  if (!x) body = `<div class="s">${esc(tk(navigator.onLine ? "Loading the ranking…" : "The ranking shows when you are online."))}</div>`;
  else { const ln = Math.max(x.n, CN && CN.n || 0);
    const of = md === "a" ? tk("of {n} learners in all languages", {n: NF(ln)}).replace("모든 언어 학습자", "전체 학습자") : tk(md === "w" ? "of {n} who studied in the last 7 days" : "of {n} who studied today", {n: NF(x.n)});
    const head = x.me ? `<div class="rkh"><span class="big"><em>#</em>${x.me}</span><span class="of">${esc(of)}</span></div>` : `<div class="rkh"><span class="of">${esc(tk("Not ranked yet · study 1 minute to join"))}</span></div>`;
    const li = []; x.rows.forEach((r, i) => { const nx = x.rows[i + 1];
      li.push(`<li class="${r.me ? "me " : ""}r${r.no}"><span class="no">${r.no}</span><span class="nm${r.me ? "" : " ko"}">${esc(r.nm)}</span><span class="tm">${esc(fk(r.t))}</span></li>`);
      if (nx && nx.me) li.push(`<li class="gap">${tk("{t} more to reach #{n}", {t: "<b>" + esc(fk(r.t - nx.t + 60)) + "</b>", n: r.no})}</li>`);
      else if (r.me && nx) li.push(`<li class="gap">${tk("{t} ahead of #{n}", {t: "<b>" + esc(fk(r.t - nx.t)) + "</b>", n: nx.no})}</li>`); });
    body = head + (li.length ? `<ul class="rk">${li.join("")}</ul>` : "") + `<div class="note">${esc(tk("Others show as Korean animal nicknames, never names."))}${md === "d" ? " " + esc(tk("A new count starts at midnight.")) : md === "w" ? " " + esc(tk("Same days as the 7-day chart on the right.")) : ""}</div>`; }
  return `<div class="sc rkc"><div class="hd">${esc(tk("My ranking"))}${seg}</div>${body}</div>`; }
/* right panel: time left to pass the learner just above today (or the lead over 2nd when 1st) */
function rkNext(){ const x = rkList("d"); if (!x || !x.me) return ""; const i = x.rows.findIndex(r => r.me); if (i < 0) return ""; const me = mySec().d, up = x.rows[i - 1], dn = x.rows[i + 1];
  if (up){ const left = Math.max(0, up.t - me + 60); return left > 0 ? `<div class="nxt">${tk("{t} left to pass #{n} today", {t: `<b>${Math.floor(left / 3600)}:${p2(Math.floor(left / 60) % 60)}:${p2(Math.floor(left % 60))}</b>`, n: up.no})}</div><div class="pbar"><i style="width:${Math.min(100, me / (up.t + 60) * 100).toFixed(1)}%"></i></div>` : ""; }
  return `<div class="nxt">${tk("You are {b}#1{/b} today", {b: "<b>", "/b": "</b>"})}${dn ? " · " + tk("{t} ahead of #{n}", {t: esc(fk(me - dn.t)), n: 2}) : ""}</div>`; }
let VS = store.get(VK, null); if (!VS || typeof VS.n !== "number") VS = {n: 0, at: 0};
let lastIn = Date.now(), dirty = 0, on = false;
const visit = () => { const n = Date.now(); if (n - (VS.at || 0) > AWAY) VS.n++; VS.at = n; store.set(VK, VS); }; visit();
const save = () => { if (!dirty) return; dirty = 0; const ks = Object.keys(T.d).sort(); while (ks.length > 60) delete T.d[ks.shift()];
  if (T.r){ const lo = Math.floor(Date.now() / 60e3) - 60 * 1440; T.r = T.r.filter(x => x[1] >= lo).slice(-3000); } store.set(TK, T); store.set(VK, VS); };
["pointerdown", "keydown", "wheel", "scroll", "touchstart"].forEach(t => addEventListener(t, () => { lastIn = Date.now(); }, {passive: true, capture: true}));
document.addEventListener("visibilitychange", () => { if (document.hidden) save(); else { visit(); lastIn = Date.now(); } }); addEventListener("pagehide", save);
const active = () => { if (document.hidden || H.classList.contains("introon") || H.classList.contains("introwait")) return false; const n = Date.now(); return n - lastIn < IDLE || (playing() && n - lastIn < PLAYMAX); };
const hm = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h}<em>${esc(tk("h"))}</em> ${m}<em>${esc(tk("min"))}</em>` : `${m}<em>${esc(tk("min"))}</em>`; };
const MS = [1, 10, 100, 1000];
const mq = matchMedia("(hover:hover) and (pointer:fine) and (min-width:900px)");
const mqT = matchMedia("(hover:none) and (pointer:coarse) and (orientation:landscape) and (min-width:1100px)");
let L = null, R = null, key = "";
function build(){ if (L) return; L = document.createElement("aside"); R = document.createElement("aside"); L.className = "sidep sidel notr"; R.className = "sidep sider notr";
  L.setAttribute("aria-label", tk("My ranking")); R.setAttribute("aria-label", tk("Today's study")); document.body.append(L, R);
  L.addEventListener("click", e => { const rb = e.target.closest("[data-rkm]"); if (!rb) return; RM = rb.dataset.rkm; store.set(RMK, RM); key = ""; draw(); if (Date.now() - rkAt > 60e3) rank(); }); }
function left(){ if (window.GDSIDE && GDSIDE.on()) return GDSIDE.left();   /* 학습안내 (src/guide.js, = SW v1.157.0): a learner new to Jey sees everyone's numbers */
  const Lo = lessons(), seen = S.seen || {}, pr = MINE.prog(Lo, r => seen[r[0]]), TT = T.t + O.t, hrs = TT / 3600;
  const tdn = CN && CN.td && CN.td[0] === day() ? CN.td[1] : null;
  const lp = Math.min(100, Math.max(0, Math.log10(Math.max(hrs, 1)) / 3 * 100)), nx = MS.find(m => m > hrs) || 1000;
  const DD = allDays(), ds = Object.keys(DD).sort().slice(-14), avg = ds.length ? ds.reduce((a, k) => a + DD[k], 0) / ds.length : 0, eta = avg > 60 ? Math.ceil((nx - hrs) * 3600 / avg) : 0;
  const tile = (k, v, u) => `<div><div class="k">${esc(k)}</div><div class="n sm">${v}<em>${esc(u)}</em></div></div>`, st = MINE.streak(S.days);
  return rkCard() + `<div class="sc"><div class="hd">${esc(tk("My study time"))}<small>${esc(tk("goal 1,000 h"))}</small></div><div class="n">${hm(TT)}</div><div class="lad" style="--lp:${lp.toFixed(1)}%">${MS.map(m => `<span class="${hrs >= m ? "ok" : ""}"><i></i>${m === 1000 ? "1천" : m}</span>`).join("")}</div>` +
    `<div class="s">${tk("{p} of 1,000 hours", {p: `<b>${(hrs / 10).toFixed(1)}%</b>`})}${eta ? " · " + esc(tk("about {n} days to {m} h", {n: NF(eta), m: NF(nx)})) : ""}</div></div>` +
    `<div class="sc g2 g3">${tile(tk("Days studied"), NF((S.days || []).length), tk("days"))}${tile(tk("In a row"), st, tk("days"))}${tile(tk("Lessons"), NF(pr.n), "/ " + NF(pr.all))}` +
    `<div class="w"><div class="bar"><i style="width:${pr.bar}%"></i></div></div>` +
    `<div class="s w">${tdn ? esc(tk("{n} learners studied today", {n: NF(tdn)})) + " · " : ""}${esc(tk("counted from {d}", {d: new Date(T.s + "T12:00:00").toLocaleDateString("ko-KR", {month: "short", day: "numeric"})}))}${T.past >= 60 ? " " + esc(tk("(earlier {n} min from usage records)", {n: NF(Math.round(T.past / 60))})) : ""}</div></div>`; }
const wd = x => { try { return x.toLocaleDateString("ko-KR", {weekday: "narrow"}); } catch (e) { return "SMTWTFS"[x.getDay()]; } };
function right(){ if (window.GDSIDE && GDSIDE.on()) return `<div class="sc"><div class="hd">${esc(tk("Time now"))}<span class="sdt" data-sdate></span></div><div class="clk" data-sclk></div></div>` + GDSIDE.right();   /* … and the path they chose */
  const t = today(), td = day(), wk = []; for (let i = 6; i >= 0; i--){ const x = new Date(); x.setDate(x.getDate() - i); const k = MINE.day(x); wk.push([wd(x), ((T.d[k] || 0) + (O.d[k] || 0)) / 60, k === td]); }
  const mx = Math.max(10, ...wk.map(w => w[1])), wsum = wk.reduce((a, w) => a + w[1], 0) * 60, nl = Object.keys(t.s || {}).length;
  return `<div class="sc"><div class="hd">${esc(tk("Time now"))}<span class="sdt" data-sdate></span></div><div class="clk" data-sclk></div></div>` +
    `<div class="sc"><div class="hd">${esc(tk("Today's study"))}<span class="live" data-slive></span></div><div class="tmr" data-stmr></div><div class="s">${esc(tk("Today: {n} lessons", {n: nl}))}${t.q ? " · " + esc(tk("{n} quizzes", {n: t.q})) : ""}</div><div data-snxt>${rkNext()}</div></div>` +
    `<div class="sc"><div class="hd">${esc(tk("Last 7 days"))}<small>${esc(wsum >= 60 ? tk("total {t}", {t: fk(wsum)}) : tk("min"))}</small></div><div class="wk">${wk.map(w => `<span class="${w[2] ? "td" : ""}" title="${Math.round(w[1])}"><b>${w[1] < 1 ? "" : Math.round(w[1])}</b><i style="height:${Math.max(3, w[1] / mx * 30).toFixed(1)}px"></i>${esc(w[0])}</span>`).join("")}</div></div>`; }
const cls = v => { if (H.classList.contains("hasside") !== v) H.classList.toggle("hasside", v); };
/* sideways tablet (= SpeakWorld v1.123.2): the whole page drawn at 92% (html.tabz) so the narrower body keeps more room and its text is a little smaller */
let PZ = 1; const tz = v => { if (H.classList.contains("tabz") !== v) H.classList.toggle("tabz", v); }, off = () => { cls(false); tz(false); if (L){ L.hidden = R.hidden = true; } };
/* widths in screen px, the same as SpeakWorld's (body at most 1,144 px; no panels when the body would be under 910 px, tablets 590) */
function place(){ const tab = !mq.matches && mqT.matches; if ((!mq.matches && !tab) || H.classList.contains("introon")){ off(); return; }
  tz(tab); const z = parseFloat(getComputedStyle(H).zoom) || 1, vw = (window.visualViewport && visualViewport.width) || innerWidth, side = tab ? Math.max(190, vw * .145) : Math.max(226, vw * .16), appW = Math.min(tab ? 810 : 1144, vw - 2 * side);
  if (appW < (tab ? 590 : 910)){ off(); return; }
  build(); H.style.setProperty("--sidepw", (appW / z) + "px"); cls(true);
  PZ = tab ? .9 : 1; const pz = PZ, sd = (vw - appW) / 2, w = Math.min(290, sd - (tab ? 22 : 36));
  [L, R].forEach(e => { const was = e.hidden; e.hidden = false; if (was) key = ""; e.style.zoom = pz / z; e.style.width = (w / pz) + "px"; e.classList.toggle("nar", w / pz < 240); e.classList.toggle("tb", tab); });
  L.style.left = Math.max(8, sd - w - (tab ? 11 : 18)) / pz + "px"; R.style.left = (vw - sd + (tab ? 11 : 18)) / pz + "px"; pos(); }
function draw(){ if (!L || L.hidden) return; const t = today(); const k = [T.t >> 6, O.t, VS.n, (S.days || []).length, Object.keys(S.seen || {}).length, Object.keys(t.s || {}).length, t.q, CN && CN.at, RK && RK.at, RM, day(), window.GDSIDE ? GDSIDE.k() : ""].join(); if (k === key) return; key = k;
  L.innerHTML = left(); R.innerHTML = right(); fit(); tick(1); }
/* at most 2/3 of the screen height: the small notes give way first */
function fit(){ const lim = innerHeight * 2 / 3 - 92, over = () => L.getBoundingClientRect().height > lim; [".g2>.s.w", ".rkc .note"].forEach(q => { const e = L.querySelector(q); if (e && over()) e.remove(); }); }
/* the clock = 7-segment LCD digits (unlit segments faint), as SpeakWorld v1.135.0 */
const SEGS = {0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg"}, SEGP = {a: "M3 1h12l-2 3H5z", b: "M16 2v13l-2.5-2V5z", c: "M16 17v13l-2.5-2v-8z", d: "M3 31h12l-2-3H5z", e: "M2 17v13l2.5-2v-8z", f: "M2 2v13l2.5-2V5z", g: "M3.5 16l2-1.8h7l2 1.8-2 1.8h-7z"};
const SEG = n => `<svg class="sg" viewBox="0 0 18 32">${Object.keys(SEGP).map(k => `<path d="${SEGP[k]}"${SEGS[n].includes(k) ? ' class="on"' : ""}/>`).join("")}</svg>`;
function tick(only){ const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
  if (!only){ const a = active(); if (a){ const k = day(); T.d[k] = (T.d[k] || 0) + 1; T.t++; dirty++;
      /* active minutes as ranges T.r [[from, to]] (minute numbers), so linked devices open at the same time count once */
      const mi = Math.floor(Date.now() / 60e3), rr = T.r || (T.r = []), l = rr[rr.length - 1]; if (l && mi - l[1] <= 1 && mi >= l[0]) l[1] = mi; else rr.push([mi, mi]); if (dirty >= 15) save(); }
    if (a !== on){ on = a; if (R) R.classList.toggle("on", a); } }
  if (!R || R.hidden) return; const q = x => R.querySelector(x);
  const c = q("[data-sclk]"); if (c){ const dw = ["SUN","MON","TUE","WED","THU","FRI","SAT"][d.getDay()], v = p2(h) + p2(m) + p2(s) + dw;  /* = SW v1.151.2 (RYU chose C): English weekday under the seconds, date in the title */ if (c.dataset.v !== v){ c.dataset.v = v; c.setAttribute("aria-label", `${p2(h)}:${p2(m)}:${p2(s)}`); c.innerHTML = `<span class="lcd" aria-hidden="true"><span class="hm">${SEG(v[0])}${SEG(v[1])}<svg class="sgc" viewBox="0 0 6 32"><circle cx="3" cy="10" r="1.8" class="on"/><circle cx="3" cy="22" r="1.8" class="on"/></svg>${SEG(v[2])}${SEG(v[3])}</span><span class="sw"><span class="ss">${SEG(v[4])}${SEG(v[5])}</span><i class="dw">${dw}</i></span></span>`; } }
  const dt = q("[data-sdate]"); if (dt){ let s2 = ""; try { s2 = `${d.getMonth() + 1}월 ${d.getDate()}일`; } catch (e) { s2 = d.toDateString(); } if (dt.textContent !== s2) dt.textContent = s2; }
  const tm = q("[data-stmr]"), ts = (T.d[day()] || 0) + (O.d[day()] || 0); if (tm) tm.textContent = `${Math.floor(ts / 3600)}:${p2(Math.floor(ts / 60) % 60)}:${p2(ts % 60)}`;
  const lv = q("[data-slive]"), lh = on ? "<i></i>" + esc(tk("studying")) : esc(tk("resting")); if (lv && lv.innerHTML !== lh) lv.innerHTML = lh;
  const nx = q("[data-snxt]"); if (nx && on){ const x = rkNext(); if (nx.innerHTML !== x) nx.innerHTML = x; }
  if (Date.now() - rkAt > (RK ? 5 * 60e3 : 30e3) && Date.now() - rk0 > 8e3){ rank(); count(); } }
/* on the page top the panels start under the title band, then move up with the page and stay at the sticky-bar place */
let pq = 0; const pos = () => { pq = 0; if (!L || L.hidden) return; const hd = document.querySelector("#app header.top"), hb = hd && hd.offsetParent ? hd.getBoundingClientRect().bottom : 0, t = Math.round(Math.max(PZ < 1 ? 84 : 92, hb + 16) / PZ) + "px"; if (L.style.top !== t){ L.style.top = R.style.top = t; } };
addEventListener("scroll", () => { if (!pq){ pq = 1; requestAnimationFrame(pos); } }, {passive: true});
place(); pos(); addEventListener("resize", () => { place(); key = ""; draw(); pos(); }); mq.addEventListener && mq.addEventListener("change", place); mqT.addEventListener && mqT.addEventListener("change", () => { place(); key = ""; draw(); pos(); });
new MutationObserver(place).observe(H, {attributes: true, attributeFilter: ["class"]});
let s5 = 0; setInterval(() => { tick(); if (s5++ % 5 === 0) draw(); }, 1000); draw();
const SIDEP = window.SIDEP = {time: () => T, visits: () => VS, redraw: () => { key = ""; draw(); }, others: o => { O = o || {t: 0, n: 0, d: {}}; key = ""; draw(); }, rec: () => ({t: T.t, d: T.d, n: VS.n, r: T.r || []})};

/* ===== 기기 연결 (connect devices): one learner's PC, tablet and phone share one record (SpeakWorld v1.122.0–v1.124.0, 시안 B: QR + code).
   A device makes a record code (e.g. sagwa-gorae-482: two Korean words in Latin letters, so every keyboard can type it) under
   ⚙ My learning setup › Connect devices; the other device scans its QR (the app opens with ?sync=<code> and asks "Connect this device?") or types it.
   Each device keeps ONE row in the stats sheet's "sync" tab (Code.gs syncGet_ / syncPut_): lessons opened (+ first day), study days, ☆ words
   (with add / remove times), its own study time, days and visits, the lesson it is on and the shared settings. On open (after ~7 s), every 3 min
   while on screen, and when hidden: send this device's row and take the others'. Opened lessons / days / ☆ are joined into this device
   (mistakes stay per device); study time and visits stay per device and are added up for the side panels; a minute two devices share counts once.
   kolearn-sync {code, id (this device), devs, at, ok}. No names or e-mails. ===== */
const GK = "sync", SK = "systar", OK = "syo", EVERY = 3 * 60e3;
const WA = "sagwa bada haneul gureum namu noeul baram hosu deulkkot yeonpil usan gicha pungseon moja sigye deungdae gangmul dalbit byeolbit supgil pado nunkkot danpung bori gamja ttalgi subak gyul bam solbang".split(" "),
  WB = "gorae tokki sasum yeou chamsae sudal penguin panda geobuk ori nabi hama girin saja gom daram dolgorae bueong kokkiri goyangi gangaji haemseuteo aengmu durumi bandi gaeguri munoe haema neoguri ossori".split(" ");
const okCode = c => /^[a-z]{2,9}-[a-z]{2,9}-\d{3}$/.test(c || "");
function syncState(){ return store.get(GK, null) || {}; }
if (!STATS_URL){ window.HE_SYNC = null; return; }
const gget = syncState, gput = g => store.set(GK, g);
let G = gget(); if (!G.id){ G.id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16); gput(G); }
const M = ST.meta(), rnd = n => Math.floor(Math.random() * n);
const mkCode = () => WA[rnd(WA.length)] + "-" + WB[rnd(WB.length)] + "-" + (100 + rnd(900));
/* typed codes: "sagwa gorae 482", "SagwaGorae482", "sagwa-gorae-482" → "sagwa-gorae-482" */
function norm(s){ s = String(s || "").toLowerCase(); const d = (s.match(/\d{3}/) || [])[0], w = s.match(/[a-z]+/g) || []; if (!d) return "";
  if (w.length === 2) return w[0] + "-" + w[1] + "-" + d;
  if (w.length === 1){ const x = w[0]; for (let i = 2; i < x.length - 1; i++) if (WA.includes(x.slice(0, i)) && WB.includes(x.slice(i))) return x.slice(0, i) + "-" + x.slice(i) + "-" + d; }
  return ""; }
/* ☆ words with times: SS[k] = +t (starred at t) / −t (removed at t); the newer time wins between devices. The word itself rides along in sd. */
let SS = store.get(SK, {});
function stamp(){ const n = Date.now(), ST0 = S.star || {}; let ch = 0; for (const k in ST0) if (!(SS[k] > 0)){ SS[k] = n; ch = 1; } for (const k in SS) if (SS[k] > 0 && !ST0[k]){ SS[k] = -n; ch = 1; }
  const ks = Object.keys(SS).filter(k => SS[k] < 0); if (ks.length > 1500){ ks.sort((a, b) => SS[b] - SS[a]).slice(1500).forEach(k => delete SS[k]); ch = 1; } if (ch) store.set(SK, SS); }
/* the lesson being studied and the shared settings (times · speed · explanation voice; theme, text size and volume stay per device); newest wins */
const setNow = () => ({rep: String(S.rep), rate: String(S.rate), lo: true}), sj = o => JSON.stringify([o.rep, o.rate, o.lo]);
let SET = store.get("syset", null); if (!SET || !SET.at) SET = Object.assign(setNow(), {at: 0}); let setK = sj(setNow());
let PS = store.get("sypos", null); if (!PS || !PS.b) PS = {b: S.code, at: 0}; let lastB = S.code, fresh = 1;
setInterval(() => { const k = sj(setNow()); if (k !== setK){ setK = k; SET = Object.assign(setNow(), {at: Date.now()}); store.set("syset", SET); }
  if (S.code !== lastB){ lastB = S.code; PS = {b: lastB, at: Date.now()}; store.set("sypos", PS); } }, 1500);
function applySet(x){ const sel = (id, v) => { const e = document.getElementById(id); if (e && String(e.value) !== String(v)){ e.value = String(v); e.dispatchEvent(new Event("change", {bubbles: true})); } };
  if (/^[0-5]$/.test(x.rep)) sel("repSel", x.rep); if (+x.rate >= .7 && +x.rate <= 2) sel("rateSel", x.rate); if (typeof x.lo === "boolean" && x.lo !== (S.sayLo !== false)) setSayLo(x.lo);
  SET = Object.assign(setNow(), {at: x.at}); setK = sj(setNow()); store.set("syset", SET); }
function follow(recs, devs){ let best = null; (recs || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; const p = x.d.pos, st = x.d.set;
    if (st && +st.at > SET.at) applySet(st); if (p && byCode.has(p.b) && +p.at > PS.at && (!best || +p.at > +best.p.at)) best = {p, id: x.id}; });
  const go1 = fresh; fresh = 0; if (!best || !go1 || best.p.b === S.code || playing()) return;
  PS = {b: best.p.b, at: +best.p.at}; lastB = best.p.b; store.set("sypos", PS); if (P.mode) stopPlay(); go(best.p.b);
  const d = (devs || []).find(v => v.id === best.id); tip(tx("Opened the lesson you were studying on {d}", {d: d ? dname(d.dev, d.os) : tx("another device")})); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) fresh = 1; });
function mine(){ stamp(); const r = SIDEP.rec(), sd = {}; for (const k in S.star || {}) sd[k] = S.star[k];
  return {v: 1, seen: S.seen || {}, days: S.days || [], star: SS, sd, t: Math.round(r.t || 0), td: r.d || {}, n: r.n || 0, r: (r.r || []).slice(-1200), pos: PS, set: SET, gd: store.get("guide", null), gk: store.get("guideck", {}), gt: store.get("guidet", {})}; }   /* 학습안내 choices + path ticks travel too (= SW v1.157.13) */
/* join other devices' rows into this one; O = their own time / days / visits */
function join(recs){ let ch = 0, sc = 0; const O2 = {t: 0, n: 0, d: {}}, dd = new Set(S.days || []); S.seen = S.seen || {}; S.star = S.star || {};
  (recs || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; const d = x.d;
    for (const k in d.seen || {}){ if (!byCode.has(k) || !d.seen[k]) continue; if (!S.seen[k]){ S.seen[k] = 1; ch = 1; }   /* HotelEng: seen = 1 */ }
    (d.days || []).forEach(v => { if (/^\d{4}-\d\d-\d\d$/.test(v) && !dd.has(v)){ dd.add(v); ch = 1; } });
    for (const k in d.star || {}){ const v = +d.star[k]; if (v && Math.abs(v) > Math.abs(SS[k] || 0)){
        if (v > 0){ const w = (d.sd || {})[k]; if (!Array.isArray(w)) continue; S.star[k] = w; } else delete S.star[k]; SS[k] = v; sc = 1; } }
    O2.t += Math.max(0, +d.t || 0); O2.n += Math.max(0, +d.n || 0); for (const k in d.td || {}) if (/^\d{4}-\d\d-\d\d$/.test(k)) O2.d[k] = (O2.d[k] || 0) + Math.max(0, +d.td[k] || 0); });
  /* a minute that 2+ devices were studying in counts once; overlap per day is kept in kolearn-syov (it stays off after the ranges age out) */
  { const OV = Object.assign(store.get("syov", {}), overlap(recs, O2.d)); store.set("syov", OV); let tot = 0; for (const k in OV){ tot += OV[k]; if (O2.d[k]) O2.d[k] = Math.max(0, O2.d[k] - OV[k]); } O2.t = Math.max(0, O2.t - tot); }
  /* 학습안내 (= SW v1.157.13): the newer choices win; each tick / untick carries its time (kolearn-guidet), the newer one wins per lesson */
  { let gc = 0; const GD = store.get("guide", null), GK = store.get("guideck", {}), GT = store.get("guidet", {});
    (recs || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; const d = x.d;
      if (d.gd && d.gd.o && (!GD || +d.gd.at > +GD.at)){ store.set("guide", d.gd); gc = 1; }
      const rk = d.gk || {}, rt = d.gt || {}; new Set(Object.keys(rk).concat(Object.keys(rt))).forEach(b => { if (!byCode.has(b)) return; const r = +rt[b] || 0, l = +GT[b] || 0;
        if (r > l){ if (rk[b]) GK[b] = rk[b]; else delete GK[b]; GT[b] = r; gc = 1; } else if (!r && !l && rk[b] && !GK[b]){ GK[b] = rk[b]; gc = 1; } }); });
    if (gc){ store.set("guideck", GK); store.set("guidet", GT); try { window.GDSYNC && GDSYNC(); } catch (e) {} } }
  if (ch) S.days = [...dd].sort().slice(-400); if (sc) store.set(SK, SS); if (ch || sc){ save0(); try { drawMine(); drawAll(); } catch (e) {} }
  store.set(OK, O2); SIDEP.others(O2); return O2; }
const save0 = () => save();
/* seconds per day that 2+ devices were studying in the same minute (counted once): {day: seconds}, at most the others' time that day */
function overlap(recs, od){ const per = {}, self = SIDEP.rec().r, out = {}, add = (rs, i) => (Array.isArray(rs) ? rs : []).slice(-3000).forEach(x => { const a = Math.floor(+x[0]), b = Math.min(Math.floor(+x[1]), a + 1440); if (!(a > 0) || !(b >= a)) return;
    for (let m = a; m <= b; m++){ const k = MINE.day(new Date(m * 60e3)), o = per[k] || (per[k] = new Map()); o.set(m, (o.get(m) || 0) | (1 << i)); } });
  add(self, 0); (recs || []).filter(x => x && x.id !== G.id && x.d).slice(0, 20).forEach((x, i) => add(x.d.r, i + 1));
  for (const k in per){ let ov = 0; per[k].forEach(v => { let c = 0; while (v){ c += v & 1; v >>>= 1; } if (c > 1) ov += (c - 1) * 60; }); out[k] = Math.min(ov, od[k] || 0); } return out; }
const body = d => JSON.stringify({sync: d});
function push(beacon){ if (!okCode(G.code) || !navigator.onLine) return; const b = body({code: G.code, id: G.id, tl: TL, dev: M.dev, os: M.os, d: mine()});
  if (beacon && navigator.sendBeacon){ navigator.sendBeacon(STATS_URL, new Blob([b], {type: "text/plain"})); return; }
  return fetch(STATS_URL, {method: "POST", mode: "no-cors", body: b, keepalive: b.length < 60000}).then(() => 1, () => 0); }
const get = c => fetch(STATS_URL + "?sync=1&code=" + encodeURIComponent(c) + "&tl=" + TL, {cache: "no-store"}).then(r => r.json()).then(o => { if (!o || !o.ok) throw 0; return o; });
/* one at a time; a call while one runs waits for it and then runs again */
let cur = null;
function sync(){ if (cur) return cur.then(() => sync()); if (!okCode(G.code) || !navigator.onLine) return Promise.resolve();
  return cur = get(G.code).then(o => { /* this device was taken off the list on another device (Remove) → stop syncing here (its record stays) */
      if (G.ok && !(o.devs || []).some(d => d.id === G.id)){ G = Object.assign(gget(), {code: "", devs: [], at: 0, ok: 0}); gput(G); store.set(OK, null); store.set("syov", {}); SIDEP.others(null); if (box) sheet(); return; }
      join(o.recs); try { follow(o.recs, o.devs); } catch (e) {} const dv = (o.devs || []).filter(d => d.id !== G.id).concat([{id: G.id, dev: M.dev, os: M.os, at: Date.now()}]); G = Object.assign(gget(), {devs: dv, at: Date.now()}); gput(G); return push(); })
    .then(r => { if (r && !G.ok){ G = Object.assign(gget(), {ok: 1}); gput(G); } }).catch(() => {}).then(() => { cur = null; redraw(); }); }
if (okCode(G.code)){ const o = store.get(OK, null); if (o) SIDEP.others(o); setTimeout(sync, 7000); }
setInterval(() => { if (!document.hidden) sync(); }, EVERY);
document.addEventListener("visibilitychange", () => { if (document.hidden) push(true); else if (okCode(G.code) && Date.now() - (G.at || 0) > 60e3) sync(); });
addEventListener("online", () => sync());
/* ---- the sheet ---- */
const QRJ = "lib/qrcode.js?v=2.0.4"; let qrP = null;
const loadQR = () => qrP || (qrP = new Promise((ok, no) => { if (window.qrcode) return ok(); const s = document.createElement("script"); s.src = QRJ; s.onload = ok; s.onerror = () => { qrP = null; no(); }; document.head.appendChild(s); }));
const link = c => location.origin + location.pathname + "?sync=" + encodeURIComponent(c);
function qrSvg(t){ const q = qrcode(0, "M"); q.addData(t); q.make(); const n = q.getModuleCount(); let p = ""; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-label="QR"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${p}" fill="#111"/></svg>`; }
const IC = {computer: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', tablet: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>'};
const svg = (p, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const LINK = '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>';
const dname = (dev, os) => os === "iOS" ? (dev === "tablet" ? "iPad" : "iPhone") : dev === "phone" ? tx(os === "Android" ? "Android phone" : "phone") : dev === "tablet" ? tx(os === "Android" ? "Android tablet" : "tablet") : (os === "Mac" ? "Mac" : os === "Windows" ? tx("Windows PC") : tx("computer"));
const ago = t => { if (!t) return ""; const s = (Date.now() - t) / 1000; if (s < 90) return tx("now"); if (s < 3600) return tx("{n} min ago", {n: Math.round(s / 60)}); const a = new Date(t), n = new Date();
  if (a.toDateString() === n.toDateString()) return tx("{n} h ago", {n: Math.round(s / 3600)}); const y = new Date(n); y.setDate(n.getDate() - 1); if (a.toDateString() === y.toDateString()) return tx("yesterday {t}", {t: p2(a.getHours()) + ":" + p2(a.getMinutes())});
  try { return a.toLocaleDateString(LOC, {month: "short", day: "numeric"}); } catch (e) { return a.toDateString(); } };
function sums(extra){ /* lessons, time, days after joining (extra = rows not joined yet, for the "Connect this device?" preview) */
  const seen = new Set(Object.keys(S.seen || {})), dd = new Set(S.days || []); let t = SIDEP.rec().t + (extra ? 0 : ((store.get(OK, {}) || {}).t || 0));
  (extra || []).forEach(x => { if (!x || x.id === G.id || !x.d) return; Object.keys(x.d.seen || {}).forEach(k => { if (byCode.has(k)) seen.add(k); }); (x.d.days || []).forEach(v => dd.add(v)); t += Math.max(0, +x.d.t || 0); });
  if (extra){ const od = {}; extra.forEach(x => { if (x && x.id !== G.id && x.d) for (const k in x.d.td || {}) od[k] = (od[k] || 0) + Math.max(0, +x.d.td[k] || 0); }); const ov = overlap(extra, od); for (const k in ov) t -= ov[k]; }
  const LL = new Set(lessons().map(r => r[0])); return {b: [...seen].filter(k => LL.has(k)).length, t, d: dd.size}; }
const sumH = s => `<div class="sy-sum"><div><b>${NF(s.b)}</b><span>${esc(tx("lessons studied"))}</span></div><div><b>${esc(fmt(s.t))}</b><span>${esc(tx("study time"))}</span></div><div><b>${NF(s.d)}</b><span>${esc(tx("days studied"))}</span></div></div>`;
/* an iPhone camera opens the QR link in Safari, and a home-screen app on iPhone / iPad keeps its own storage apart from Safari → say so there */
const IOSWEB = M.os === "iOS" && !M.pwa;
let box = null, view = "";
/* while the sheet shows the QR / code (no other device yet), look every 5 s; once the other device has joined, take its record */
let wT = 0; const wait = () => { clearInterval(wT); wT = setInterval(() => { if (!box || !okCode(G.code) || (G.devs || []).some(d => d.id !== G.id) || document.hidden){ if (!box) clearInterval(wT); return; }
  get(G.code).then(o => { if ((o.devs || []).some(d => d.id !== G.id)){ clearInterval(wT); sync(); } }, () => {}); }, 5000); };
function close(){ clearInterval(wT); if (box){ box.remove(); box = null; } H.classList.remove("syon"); }
function open(v, arg){ if (window.LSETS) LSETS.close();
  if (!box){ box = document.createElement("div"); box.id = "sysh"; box.className = "notr"; box.innerHTML = '<div class="sybg" data-syx></div><div class="syp" role="dialog" aria-modal="true"></div>'; document.body.appendChild(box);
    box.querySelector(".syp").setAttribute("aria-label", tx("Connect devices"));
    box.addEventListener("click", click); box.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") close(); if (e.key === "Enter" && e.target.matches(".sy-in input")) enter(); }); box.addEventListener("keyup", e => e.stopPropagation()); }
  H.classList.add("syon"); view = v; sheet(arg); if (v !== "ask") wait(); }
const head = (t, s) => `<div class="syh"><span class="syi">${svg(LINK, 26)}</span><div><b>${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ""}</div></div>`;
const codeH = (c, cp) => `<div class="sy-code"><b>${esc(c)}</b>${cp ? `<button type="button" class="sy-btn" data-sycp>${esc(tx("Copy"))}</button>` : ""}</div>`;
const inBox = () => `<div class="sy-in"><input type="text" inputmode="text" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="${esc(tx("e.g. {c}", {c: "sagwa-gorae-482"}))}" aria-label="${esc(tx("Record code"))}"><button type="button" class="sy-btn" data-syin>${esc(tx("Connect"))}</button></div><p class="sy-err" hidden></p>`;
const NOTE = () => `<p class="sy-note">${esc(tx("No name or e-mail is collected. Only devices that know the code can see this record, so do not share it."))}</p>`;
const foot = () => `<div class="syf"><button type="button" class="sy-x" data-syx>${esc(tx("Close"))}</button></div>`;
const isDk = () => H.dataset.theme === "dark" || (H.dataset.theme !== "light" && matchMedia("(prefers-color-scheme:dark)").matches);
function sheet(arg){ if (!box) return; const p = box.querySelector(".syp"); box.classList.toggle("dk", isDk());
  const devs = (G.devs || []).slice().sort((a, b) => (b.id === G.id) - (a.id === G.id) || b.at - a.at), con = okCode(G.code) && devs.filter(d => d.id !== G.id).length > 0;
  if (view === "ask"){ const c = arg.code, o = arg.o; p.innerHTML = head(tx("Connect this device?"), tx("The record code joins your devices")) + codeH(c, false) +
      `<p class="sy-note sy-n0">${esc(o ? tx("It joins the record of {n} other device(s). This device keeps its own record too.", {n: Math.max(1, (o.devs || []).filter(d => d.id !== G.id).length)}) : tx("Connecting joins the records of both devices."))}</p>` +
      (o ? `<div class="sy-h">${esc(tx("Your record after joining"))}</div>` + sumH(sums(o.recs)) : "") +
      (G.code && G.code !== c && con ? `<p class="sy-note">${esc(tx("It leaves the code {c} it is connected to now.", {c: G.code}))}</p>` : "") +
      (IOSWEB ? `<p class="sy-note sy-ios">${esc(tx("If you study in the app on your home screen: on iPhone and iPad the installed app and Safari keep separate records. Open the installed app and enter this code under ⚙ My learning setup › Connect devices."))}</p>` : "") +
      `<button type="button" class="sy-main" data-syok="${esc(c)}">${esc(tx("Connect"))}</button><div class="sy-c"><button type="button" class="sy-link" data-syx>${esc(tx("Later"))}</button></div>`; return; }
  if (!okCode(G.code)){ G.code = mkCode(); G.devs = []; G.ok = 0; gput(G); push(); }
  const v0 = view, qr = window.qrcode ? qrSvg(link(G.code)) : '<i class="sy-qw"></i>'; if (!window.qrcode) loadQR().then(() => { if (box && view === v0) sheet(); }, () => {});
  const qrH = `<div class="sy-qr"><div class="sy-qi">${qr}</div><div><div class="big">${esc(tx("Scan with the other device's camera"))}</div><div class="sm">${esc(tx("The app opens and asks “Connect this device?”. Do it once; after that the devices keep in step by themselves."))}</div></div></div>`;
  const sub = tx("One record for PC, tablet and phone");
  if (con && view !== "add"){ p.innerHTML = head(tx("Connect devices"), sub) +
      `<div class="sy-h">${esc(tx("Connected devices: {n}", {n: devs.length}))}${G.at ? ` <span class="sy-ok">· ${esc(tx("synced {t}", {t: ago(G.at)}))}</span>` : ""}</div><ul class="sy-dev">` +
      devs.map(d => `<li><div class="ic">${svg(IC[d.dev] || IC.computer)}</div><span>${esc(d.id === G.id ? tx(M.dev === "computer" ? "this computer" : M.dev === "tablet" ? "this tablet" : "this phone") : dname(d.dev, d.os))}<small>${esc(d.id === G.id ? dname(M.dev, M.os) + " · " + tx("now") : ago(d.at))}</small></span>${d.id === G.id ? `<em>${esc(tx("This device"))}</em>` : `<button type="button" class="sy-rm" data-syrm="${esc(d.id)}">${esc(tx("Remove"))}</button>`}</li>`).join("") + "</ul>" +
      `<div class="sy-h">${esc(tx("Combined record"))}</div>` + sumH(sums()) +
      `<div class="sy-h">${esc(tx("Record code"))}</div>` + codeH(G.code, true) +
      `<div class="sy-row2"><button type="button" class="sy-btn" data-syadd>${esc(tx("Connect another device"))}</button><button type="button" class="sy-link" data-syoff>${esc(tx("Disconnect this device"))}</button></div>` + foot(); return; }
  /* on iPhone / iPad the camera opens the QR link in Safari, and a home-screen app keeps its own record → the installed app shows the code box FIRST */
  if (M.os === "iOS" && M.pwa && view !== "add"){ p.innerHTML = head(tx("Connect devices"), sub) +
      `<div class="sy-h">${esc(tx("Enter the other device's code"))}</div>` + inBox() +
      `<p class="sy-note sy-ios">${esc(tx("In the home-screen app, a QR photo opens Safari, not this app. Enter here the code shown on your PC under ⚙ My learning setup › Connect devices."))}</p>` +
      `<div class="sy-or">${esc(tx("To connect this device first"))}</div>` + qrH + codeH(G.code, true) + NOTE() + foot(); return; }
  p.innerHTML = head(tx("Connect devices"), sub) + qrH + `<div class="sy-h">${esc(tx("Or enter this code"))}</div>` + codeH(G.code, true) +
    `<p class="sy-note sy-n0">${esc(tx("On the other device, open the app and enter it under ⚙ My learning setup › Connect devices."))}</p>` +
    (view === "add" ? "" : `<div class="sy-or">${esc(tx("If you have a code from another device"))}</div>` + inBox()) + NOTE() + foot(); }
function err(t){ const e = box && box.querySelector(".sy-err"); if (e){ e.hidden = !t; e.textContent = t || ""; } }
function enter(){ const i = box.querySelector(".sy-in input"), c = norm(i && i.value); if (!c){ err(tx("Check the code. e.g. {c}", {c: "sagwa-gorae-482"})); return; } if (c === G.code){ err(tx("This is this device's code. Enter it on the other device.")); return; } ask(c); }
function ask(c){ const b = box && box.querySelector("[data-syin]"); if (b){ b.disabled = true; b.textContent = tx("Checking…"); }
  get(c).then(o => { if (!(o.devs || []).some(d => d.id !== G.id)){ if (box && view !== "ask"){ err(tx("No device uses this code. Please check it.")); if (b){ b.disabled = false; b.textContent = tx("Connect"); } return; } open("ask", {code: c, o: null}); return; } open("ask", {code: c, o}); },
    () => { if (b){ b.disabled = false; b.textContent = tx("Connect"); } if (box && view !== "ask") err(tx("Please try again when you are online.")); else open("ask", {code: c, o: null}); }); }
function connect(c){ const old = G.code; if (old && old !== c) fetch(STATS_URL, {method: "POST", mode: "no-cors", body: body({code: old, id: G.id, del: 1})}).catch(() => {});
  G = Object.assign(gget(), {code: c, devs: [], at: 0, ok: 0}); gput(G); view = ""; if (box) box.querySelector(".syp").innerHTML = head(tx("Connecting…"), tx("Please wait a moment"));
  sync().then(() => { if (!box) open(""); else sheet(); }); }
function offDev(){ if (!okCode(G.code)) return; fetch(STATS_URL, {method: "POST", mode: "no-cors", body: body({code: G.code, id: G.id, del: 1})}).catch(() => {});
  G = Object.assign(gget(), {code: "", devs: [], at: 0, ok: 0}); gput(G); store.set(OK, null); store.set("syov", {}); SIDEP.others(null); close(); tip(tx("This device is disconnected. The joined record stays on this device.")); }
function click(e){ const t = e.target.closest("button,[data-syx]"); if (!t) return;
  if (t.hasAttribute("data-syx")){ close(); return; }
  if (t.hasAttribute("data-sycp")){ const c = G.code; (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => { t.textContent = tx("Copied"); }, () => { const r = document.createRange(), b = box.querySelector(".sy-code b"); r.selectNodeContents(b); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }); return; }
  if (t.hasAttribute("data-syin")){ enter(); return; }
  if (t.hasAttribute("data-syok")){ connect(t.dataset.syok); return; }
  if (t.hasAttribute("data-syadd")){ view = "add"; sheet(); return; }
  /* take another device off the code (e.g. the Safari copy on an iPhone): press twice */
  if (t.hasAttribute("data-syrm")){ if (!t.dataset.sure){ t.dataset.sure = 1; t.textContent = tx("Tap again to remove"); return; } const id = t.dataset.syrm;
    fetch(STATS_URL, {method: "POST", mode: "no-cors", body: body({code: G.code, id, del: 1})}).catch(() => {}).then(() => setTimeout(sync, 1500));
    G = Object.assign(gget(), {devs: (G.devs || []).filter(d => d.id !== id)}); gput(G); sheet(); redraw(); return; }
  if (t.hasAttribute("data-syoff")){ if (t.dataset.sure){ offDev(); return; } t.dataset.sure = 1; t.textContent = tx("Tap again to disconnect"); } }
function tip(t){ const d = document.createElement("div"); d.className = "sytip notr"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.classList.add("out"), 2600); setTimeout(() => d.remove(), 3000); }
function redraw(){ document.querySelectorAll("[data-syst]").forEach(b => { const x = stTxt(); if (b.innerHTML !== x) b.innerHTML = x; }); if (box && view === "") sheet(); }
const stTxt = () => { const n = okCode(G.code) ? (G.devs || []).length : 0; return n >= 2 ? `<span class="ok">${esc(tx("Connected · {n}", {n}))}</span> <i>›</i>` : `${esc(tx("Not connected"))} <i>›</i>`; };
/* the ⚙ sheet and the intro's settings card get the row "Connect devices" before the sample row; both redraw their card, so it is put back each time */
const ROW = () => `<div class="row syrow"><div class="lab">${esc(tx("Connect devices"))}<small>PC·패드·폰 기록을 하나로</small></div><button type="button" class="sy-st" data-syst>${stTxt()}</button></div>`;
new MutationObserver(() => { document.querySelectorAll("#lsets .passbody,#intro .pass .passbody").forEach(b => { if (b.querySelector(".syrow")) return; const sm = b.querySelector(":scope>.sample"); if (sm) sm.insertAdjacentHTML("beforebegin", ROW()); else b.insertAdjacentHTML("beforeend", ROW()); }); }).observe(document.body, {childList: true, subtree: true});
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-syst]"); if (!b) return; e.preventDefault(); e.stopPropagation(); open(""); }, true);
/* opened from a QR / link: ?sync=<code> (waits until the intro / wait screen is gone) */
{ const m = /[?&]sync=([^&#]*)/.exec(location.search); if (m){ let c = ""; try { c = norm(decodeURIComponent(m[1])); } catch (e) {}
  try { history.replaceState(null, "", location.pathname + location.search.replace(/[?&]sync=[^&#]*/, "").replace(/^&/, "?") + location.hash); } catch (e) {}
  if (okCode(c)){ const go2 = () => { if (c === G.code){ open(""); return; } open("ask", {code: c, o: null}); get(c).then(o => { if (box && view === "ask") sheet({code: c, o}); }, () => {}); };
    const w = () => H.classList.contains("introwait") || H.classList.contains("introon") || document.getElementById("boot"); const t0 = Date.now(), iv = setInterval(() => { if (!w() || Date.now() - t0 > 8000){ clearInterval(iv); go2(); } }, 200); } } }
window.HE_SYNC = {open: () => open(""), sync, state: () => G, join, mine};
/* ---------- v1.148.0 (RYU 2026-12-11, = SpeakWorld v1.156.0–v1.156.2, chose A 시상대): 학습 통계 grouped into titled cards (lit head, no left line;
   explanation-language title + Korean small, like the page's cards) and a 학습 시간 순위 card on top: podium 1·2·3 + my rank + my numbers.
   The core stats page (src/core/stats.js) is shared with PhasaKAO, so the regrouping happens here, after core draws (#statsPage gets a fresh .stwrap).
   The ranking card speaks Korean like the side panels (RYU 2026-12-10). The page asks for the ranking itself (rank(1)), so phones get it too. */
(() => {
  const GR = [["who", "학습자", "", ["학습자", "다시 온 학습자"], ["날마다", "달마다", "공부하는 시간"]],
    ["what", "무엇을 공부하나", "", ["묶음 열람", "1인당 묶음", "음성 재생"], ["많이 본 묶음", "메뉴별 열람"]],
    ["quiz", "퀴즈·TOEIC·면접", "", ["퀴즈 완료", "퀴즈 평균", "TOEIC 문제 세트", "모의 면접 질문"], ["퀴즈 점수 분포"]],
    ["dev", "기기", "", [], ["기기", "운영체제"]],
    ["sv", "만족도 설문", "", [], ["만족도 설문", "가장 도움 된 메뉴", "응답자 구성", "학습자 한마디"]]];
  const RKN = {d: "오늘", w: "최근 7일", a: "전체"};
  const ko = e => { if (!e) return ""; const h = e.querySelector(":scope > h3"); if (h) return (h.firstChild && h.firstChild.textContent || "").trim(); const k = e.querySelector(":scope > span"); return k ? k.textContent.trim() : ""; };   /* HotelEng stats.js: card title = h3's first text, tile label = its span */
  const head = (en, k) => `<div class="stgh"><b>${esc(en)}</b>${k ? `<span>${esc(k)}</span>` : ""}</div>`;
  const mk = (id, en, k) => { const g = document.createElement("section"); g.className = "stgrp"; g.dataset.g = id; g.innerHTML = head(en, k) + `<div class="stgb"></div>`; return g; };
  const hm = s => fk(s);
  function rankBody(){ const R = RK, md = RM, md0 = md;
    let o = R && R[md]; if (o && (md === "d" || md === "w") && R.dk !== day()) o = null;
    const seg = `<div class="strkhd"><span class="strkseg" role="group" aria-label="순위 기간">${Object.keys(RKN).map(m => `<button type="button" data-strk="${m}" class="${m === md0 ? "on" : ""}" aria-pressed="${m === md0}">${RKN[m]}</button>`).join("")}</span></div>`;
    let b;
    if (!o) b = `<p class="stnote">${esc(tk(navigator.onLine ? "Loading the ranking…" : "The ranking shows when you are online."))}</p>`;
    else { const me = mySec()[md], fix = r => r[3] ? [r[0], "나", Math.max(me, r[2]), 1] : r, near = (o.rows || []).map(fix), top = (o.top || near.filter(r => r[0] <= 3)).map(fix), mine = near.find(r => r[3]), by = n => top.find(r => r[0] === n);
      const med = n => `<i class="stmd m${n}">${n}</i>`, ln = md === "a" ? Math.max(o.n, CN && CN.n || 0) : o.n;
      const of = md === "a" ? tk("of {n} learners in all languages", {n: NF(ln)}).replace("모든 언어 학습자", "전체 학습자") : tk(md === "w" ? "of {n} who studied in the last 7 days" : "of {n} who studied today", {n: NF(o.n)});
      const up = mine && o.me > 1 ? near.find(r => r[0] === o.me - 1) : null;
      b = (top.length ? `<div class="stpod">${[2, 1, 3].map(n => { const r = by(n); return r ? `<div class="pd p${n}${r[3] ? " me" : ""}">${med(n)}<span class="nm">${esc(r[1])}</span><span class="t">${esc(hm(r[2]))}</span><span class="st"></span></div>` : `<div class="pd p${n} empty"><span class="st"></span></div>`; }).join("")}</div>` : "") +
        (mine ? `<div class="strkme"><span class="no"><b>${o.me}</b>위</span><span class="of">${esc(of)}</span><span class="tm">${esc(hm(mine[2]))}</span>${up ? `<span class="stgap">${tk("{t} more to reach #{n}", {t: "<b>" + esc(hm(up[2] - mine[2] + 60)) + "</b>", n: up[0]})}</span>` : ""}</div>`
          : `<p class="stnote">${esc(tk("Not ranked yet · study 1 minute to join"))}</p>`); }
    const my = mySec(), t = my.a;
    return seg + b + `<div class="sttiles stmy">${[[t >= 36000 ? Math.floor(t / 3600) + "시간" : hm(t), "내 공부 시간"], [NF((S.days || []).length), "공부한 날"], [NF(VS.n + (O.n || 0)), "접속 횟수"]].map(x => `<div class="sttile"><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join("")}</div>`; }
  function regroup(box){ const w = box.querySelector(":scope > .stwrap"); if (!w || w.classList.contains("stg")) return; w.classList.add("stg");
    const kids = [...w.children], tiles = kids.find(e => e.classList.contains("sttiles")), cards = kids.filter(e => e.classList.contains("stcard")), notes = kids.filter(e => e.tagName === "P");
    const rg = mk("rank", "학습 시간 순위", ""); rg.querySelector(".stgb").innerHTML = rankBody();
    const out = [rg], used = new Set();
    GR.forEach(([id, en, k, tl, cl]) => { const g = mk(id, en, k), gb = g.querySelector(".stgb");
      const ts = tiles ? [...tiles.children].filter(t => tl.includes(ko(t))) : [];
      if (ts.length){ const tw = document.createElement("div"); tw.className = "sttiles"; ts.forEach(t => { tw.append(t); used.add(t); }); gb.append(tw); }
      cards.filter(c => cl.includes(ko(c))).forEach(c => { c.classList.add("stsub"); gb.append(c); used.add(c); });
      if (gb.children.length) out.push(g); });
    const rest = cards.filter(c => !used.has(c)), restT = tiles ? [...tiles.children] : [];
    if (rest.length || restT.length){ const g = mk("etc", "기타", ""), gb = g.querySelector(".stgb"); if (restT.length){ const tw = document.createElement("div"); tw.className = "sttiles"; tw.append(...restT); gb.append(tw); } rest.forEach(c => { c.classList.add("stsub"); gb.append(c); }); out.push(g); }
    if (tiles) tiles.remove(); w.replaceChildren(...notes.filter(p => p.classList.contains("stlang")), ...out, ...notes.filter(p => !p.classList.contains("stlang"))); }
  const redo = () => { const w = document.querySelector("#statsPage .stwrap.stg .stgrp[data-g=rank] .stgb"); if (w) w.innerHTML = rankBody(); };
  document.addEventListener("herank", redo);
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#statsPage [data-strk]"); if (!b || b.dataset.strk === RM) return; RM = b.dataset.strk; store.set(RMK, RM); key = ""; draw(); redo(); });
  let seen = null;
  const look = () => { const box = document.getElementById("statsPage"); if (!box){ seen = null; return; } regroup(box);
    if (box !== seen){ seen = box; try { new MutationObserver(() => regroup(box)).observe(box, {childList: true}); } catch (e) {} if (window.__RANK_DEMO){ RK = window.__RANK_DEMO; redo(); } else if (Date.now() - rkAt > 60e3) rank(1); } };
  const v = document.getElementById("view"); if (v) try { new MutationObserver(look).observe(v, {childList: true, subtree: true}); } catch (e) {}
  look();
})();
})();

/* v1.137.0 (= SpeakWorld v1.135.1): with the PC side panels the page menu box is narrower than the sticky bar's inner box, so the sticky tab
   row takes the page tab row's left and right edges */
(() => { const H = document.documentElement; let raf = 0;
  const fit = () => { raf = 0; const si = document.querySelector("#stick .stin"), g = document.querySelector("#stickG"), mb = document.querySelector("#app .menubox #groups"); if (!si || !g || !mb) return;
    if (!H.classList.contains("hasside")){ if (si.style.paddingLeft){ si.style.removeProperty("padding-left"); si.style.removeProperty("padding-right"); } return; }
    for (let i = 0; i < 3; i++){ const a = mb.getBoundingClientRect(), b = g.getBoundingClientRect(); if (!a.width || !b.width) return; const dl = a.left - b.left, dr = b.right - a.right; if (Math.abs(dl) < .6 && Math.abs(dr) < .6) return;
      const cs = getComputedStyle(si), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight), z = (si.getBoundingClientRect().width / (parseFloat(cs.width) || 1)) || 1;
      si.style.setProperty("padding-left", Math.max(0, pl + dl / z) + "px", "important"); si.style.setProperty("padding-right", Math.max(0, pr + dr / z) + "px", "important"); } };
  const go = () => { if (!raf) raf = requestAnimationFrame(fit); };
  addEventListener("scroll", go, {passive: true}); addEventListener("resize", () => { const si = document.querySelector("#stick .stin"); if (si){ si.style.removeProperty("padding-left"); si.style.removeProperty("padding-right"); } go(); });
  new MutationObserver(go).observe(H, {attributes: true, attributeFilter: ["class"]}); })();
/* v1.137.0 (= SpeakWorld v1.135.2): when the tab row or the sub row changes size (side panels, zoom, fonts), the chosen one is brought into view again */
(() => { if (!window.ResizeObserver) return; let t = 0; const again = () => { clearTimeout(t); t = setTimeout(() => { try { showIn(document.querySelector('#groups [aria-pressed="true"]')); showIn(document.querySelector('#subs [aria-selected="true"]')); } catch (e) {} }, 60); };
  const ro = new ResizeObserver(again); ["groups", "subs"].forEach(s => { const e = document.getElementById(s); if (e) ro.observe(e); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); })();
/* v1.137.0 (= SpeakWorld v1.139.0): on PC the notes panel of an example / dialogue line starts level with the Korean sentence */
(() => { let q = 0; function run(){ q = 0; const on = innerWidth >= 900; document.querySelectorAll("#view :is(.word.wc,.dlg.dc) .line.cl>.gl.chips").forEach(n => { n.style.removeProperty("margin-top"); if (!on) return;
    const t = n.parentElement.querySelector(".lm>.k"); if (!t) return; const nr = n.getBoundingClientRect(), z = (nr.height / (n.offsetHeight || 1)) || 1, d = (t.getBoundingClientRect().top - nr.top) / z;
    if (Math.abs(d) > .5) n.style.setProperty("margin-top", (parseFloat(getComputedStyle(n).marginTop) + d).toFixed(1) + "px", "important"); }); }
  function sched(){ if (!q) q = requestAnimationFrame(() => setTimeout(run, 60)); }
  const v = document.getElementById("view"); if (v) new MutationObserver(sched).observe(v, {childList: true, subtree: true}); addEventListener("resize", sched); if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched); sched(); })();
/* v1.137.5 RYU 2026-12-10 (= SpeakWorld v1.139.3): the sticky band's end | lines sit the same distance from the first and last tab TEXT as the
   inner | lines (tab buttons are equal width, so 4-letter 기초회화 vs 3-letter 도움말 looked uneven). When the row is wider than the band (› arrow; Jey PC today) only the left line moves, and only while the row is at its start. */
(() => { let q = 0;
  const txt = b => { for (const n of b.childNodes){ if (n.nodeType === 3 && n.textContent.trim()){ const r = document.createRange(); r.selectNodeContents(n); const R = r.getBoundingClientRect(); if (R.width) return R; } }
    const s = b.querySelector("span,b"); return (s || b).getBoundingClientRect(); };
  function run(){ q = 0; const hs = document.querySelector("#stick .hs"), G = document.getElementById("stickG"), g = [...document.querySelectorAll("#stickG .group")].filter(x => x.offsetWidth);
    if (!hs || !G || g.length < 2) return; const off = () => { hs.style.removeProperty("--hsl"); hs.style.removeProperty("--hsr"); };
    const ov = G.scrollWidth > G.clientWidth + 1; if (ov && G.scrollLeft > 1) return off();
    const R = hs.getBoundingClientRect(); if (!R.width || !hs.offsetWidth) return; const z = R.width / hs.offsetWidth, a = txt(g[0]), b = txt(g[g.length - 1]), d = g[1].getBoundingClientRect().left - a.right;
    if (!(d > 0)) return off(); hs.style.setProperty("--hsl", ((a.left - d - R.left) / z).toFixed(1) + "px"); if (ov) hs.style.removeProperty("--hsr"); else hs.style.setProperty("--hsr", ((R.right - b.right - d) / z).toFixed(1) + "px"); }
  function sched(){ if (!q) q = requestAnimationFrame(() => { run(); setTimeout(run, 400); }); }
  addEventListener("scroll", sched, {passive: true, capture: true}); addEventListener("resize", sched); if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched); })();
/* v1.139.0 (RYU 2026-12-11): 묶음 목록 height = room left on screen below the button, above the dock (min 220 px) */
(() => { const fit = () => { const l = document.getElementById("bselList"); if (!l || l.hidden) return; l.style.maxHeight = "";
    const r = l.getBoundingClientRect(), z = r.height && l.offsetHeight ? r.height / l.offsetHeight : 1, dk = document.querySelector(".dock,#dock"), dt = dk && dk.getBoundingClientRect().top > innerHeight / 2 ? dk.getBoundingClientRect().top : innerHeight;
    const room = Math.max(220, dt - r.top - 12) / z; if (l.scrollHeight > room) l.style.setProperty("max-height", room.toFixed(0) + "px", "important");
    const on = l.querySelector('[aria-selected="true"]'); if (on) l.scrollTop = on.offsetTop - l.clientHeight / 2 + on.offsetHeight / 2; };
  (function w(n){ const l = document.getElementById("bselList"); if (!l){ if (n < 60) setTimeout(() => w(n + 1), 200); return; }
    new MutationObserver(() => requestAnimationFrame(fit)).observe(l, {attributes: true, attributeFilter: ["hidden"]}); addEventListener("resize", fit); })(0); })();

/* v1.144.0 = SW v1.151.5: faint big Korean watermark in the section card heads (짝말 / 대화 / 확인 문제 / 관련 묶음) */
(function(){
  let tm = 0;
  function mark(){
    document.querySelectorAll("#view .sec>h3, #view .relbox>.relhd").forEach(h => {
      const nx = h.nextElementSibling; if (!h.classList.contains("relhd") && !(nx && nx.matches(".pairs,.dlg,.qa"))) return;
      if (h.querySelector(".mgw")) return; const k = h.querySelector(".kosm"); if (!k) return;
      const w = document.createElement("span"); w.className = "mgw"; w.setAttribute("aria-hidden", "true"); w.textContent = k.textContent; h.appendChild(w);
    });
  }
  const v = document.getElementById("view"); if (!v) return;
  try { new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(mark, 60); }).observe(v, {childList: true, subtree: true}); } catch (e) {}
  mark();
})();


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

/* HotelEng intro page (v1.68, RYU 2026-11-27): PhasaKAO's intro (kor-app src/intro.js, approved design) with Korean text,
   no character and no meaning-voice switch. Shown when the app opens without a lesson link, once per visit; a refresh keeps
   whichever screen was showing. The settings card writes straight into the app's saved state (window.HE, from src/app.js).
   Pictures: RYU sends them later. Until then each slot shows a drawn placeholder with its number (PICS below = file per slot). */
(function(){
"use strict";
const HE = window.HE; if (!HE) return;
const S = HE.S, URL_APP = "hoteleng.pages.dev";
/* picture slots: file in img/intro/ once RYU has sent it (null = placeholder) */
/* RYU's photos 2026-11-27 (picked by Claude from 25): Temasek welcome programme (hero), Together programme group (install band),
   PC rows under the menus: wine service, Conrad Singapore talk, HR mock interview, PMS practice, banquet set-up, job shadowing */
const PICS = {hero: "welcome-s.jpg", heroPad: "welcome.jpg", heroPc: "welcome.jpg", inst: "together.jpg", s1: null, s2: null, s3: null,
  g1: "wine.jpg", g2: "conrad.jpg", g3: "interview.jpg", g4: "pms.jpg", g5: "banquet-s.jpg", g6: "shadowing.jpg"};
const SLOT = {hero: "① 휴대폰 첫 화면 배경", heroPad: "② 태블릿 첫 화면 배경", heroPc: "③ PC 첫 화면 배경", inst: "④ 설치 안내 배경",
  s1: "⑤ PC 작은 사진 1", s2: "⑥ PC 작은 사진 2", s3: "⑦ PC 작은 사진 3", g1: "⑧ PC 메뉴 아래 사진 1", g2: "⑨ PC 메뉴 아래 사진 2", g3: "⑩ PC 메뉴 아래 사진 3"};
function pic(k){
  if (PICS[k]) return "img/intro/" + PICS[k];
  const big = /^(hero|heroPad|heroPc|inst)$/.test(k), W = big ? 1200 : 480, H = big ? 800 : 300;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1E5B88"/><stop offset="1" stop-color="#0C2440"/></linearGradient></defs>`
    + `<rect width="${W}" height="${H}" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="${big ? 3 : 2}" transform="translate(${W * .58} ${H * .2}) scale(${H / 160})"><path d="M0 120h150M30 120V20h60v100M30 20l30-12 30 12M60 8V0M10 120V50h20M90 50h20v70"/>`
    + `<g fill="#fff" fill-opacity=".18">${[0, 1, 2, 3, 4].map(r => [0, 1, 2].map(c => `<rect x="${38 + c * 16}" y="${30 + r * 17}" width="8" height="10"/>`).join("")).join("")}</g></g>`
    + `<text x="${W * .05}" y="${H * (big ? .07 : .9)}" font-family="sans-serif" font-size="${big ? 34 : 22}" fill="#fff" fill-opacity=".75">사진 자리 ${SLOT[k]}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
/* the app's menus: [group no, tile text, name, short note] */
const TILE = {"기초회화": ["Hi", "인사·숫자·기본 문장"], "호텔기본": ["Hotel", "부서·직무·호텔 용어"], "프런트": ["Desk", "예약·체크인·체크아웃"], "객실·시설": ["Room", "하우스키핑·시설 안내"],
  "식음료": ["F&B", "레스토랑·바·룸서비스"], "고객응대": ["Care", "불만·응급·실무"], "TOEIC": ["TOEIC", "LC·RC 1,000문제"], "영어면접": ["Job", "자기소개·모의 면접"], "도움말": ["?", "사용법·통계·의견"]};
const MENUS = HE.groups.map(g => [g[0], (TILE[g[1]] || [g[1].slice(0, 2)])[0], g[1], (TILE[g[1]] || ["", ""])[1], g[2]]);
const LEARN = 6;
const x = {
 hello: "Welcome! 어서 오세요!", sub: "호텔 현장에서 바로 쓰는 영어, 주제별로 쉽게",
 lead: "기초 회화부터 프런트·객실·식음료·고객 응대 실무 영어, TOEIC, 영어면접까지. 원어민 음성과 한국어 뜻, 주요 단어 메모로 공부해요.",
 st: ["묶음", "단어", "문장", "학습자"], free: "Global Hotelier",
 s1: "재생 설정", s1n: "공부하면서 언제든 바꿀 수 있어요. 이 기기에 저장됩니다.",
 pass: "내 학습 설정", rep: "반복", repN: "몇 번 들을지", spd: "배속", spdN: "느리게 · 빠르게", vol: "음량", volN: "작게 · 크게", theme: "화면", themeN: "밝기", th: ["자동", "밝게", "어둡게"], fz: "글자 크기", fzN: "읽기 편하게", listen: "들어 보기",
 start: "시작하기", how: "사용법",
 s2: "공부 방법", s2n: "모든 묶음은 세 가지 보기로 공부해요.", h3: [["문장연습", "대화·예문 듣고 따라 하기", "listen"], ["단어카드", "단어 카드로 뜻 익히기", "cards"], ["확인퀴즈", "10문제로 확인", "quiz"]], h3k: ["S", "W", "Q"],
 inside: "메뉴", learn: "호텔 영어", live: "시험·취업",
 it: "HotelEng를 홈 화면에 추가", itn: "앱처럼 전체 화면으로 열리고, 음성을 저장하면 인터넷 없이도 들을 수 있어요. 앱 스토어는 필요 없어요.", det: "지금 쓰는 기기",
 dlt: "내려받기", dla: "앱 설치", dlad: "다른 앱처럼 전체 화면으로 열려요.", inst: "설치", seehow: "방법 보기",
 dlv: "음성 모두 저장", dlvd: "오프라인에서 듣기용 영어 음성. Wi‑Fi에서 받으세요.", save: "저장",
 qr: "휴대폰으로 열기", qrd: "휴대폰 카메라로 찍으면 열려요.", copy: "복사", copied: "주소를 복사했어요",
 foot: "호텔경영학과 학생을 위한 무료 영어 앱",
 steps: {ios: ["Safari에서 이 페이지를 여세요.", "아래쪽 공유 버튼 {share}을 누르세요.", "아래로 내려 “홈 화면에 추가”를 고르세요.", "“추가”를 누르면 홈 화면에 HotelEng가 생겨요."],
  android: ["아래 “설치”를 누르세요.", "안 보이면 Chrome 메뉴 {dots}에서 “앱 설치”를 고르세요.", "“설치”를 누른 뒤 홈 화면에서 HotelEng를 여세요."],
  ipad: ["Safari에서 이 페이지를 여세요.", "오른쪽 위 공유 버튼 {share}을 누르세요.", "“홈 화면에 추가” → “추가”를 누르세요."],
  chrome: ["Chrome이나 Edge 주소창 끝의 설치 아이콘 {inst}을 누르세요.", "“설치”를 누르면 HotelEng가 따로 창으로 열리고 바탕화면에 바로가기가 생겨요."],
  safari: ["Mac Safari에서 파일 메뉴를 여세요.", "“Dock에 추가” → “추가”를 누르세요."]}
};
const ICON = {
 play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
 stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
 arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>',
 inst: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M12 8v6M9 11l3 3 3-3"/></svg>',
 dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/></svg>',
 phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/></svg>',
 pc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/></svg>',
 poster: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
 bell: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 46h44M14 46a18 18 0 0 1 36 0"/><path d="M32 22v-4M28 18h8"/><path d="M8 52h48"/></svg>',
 listen: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 36v-4a20 20 0 0 1 40 0v4"/><rect x="10" y="36" width="10" height="16" rx="4"/><rect x="44" y="36" width="10" height="16" rx="4"/></svg>',
 cards: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="12" width="30" height="40" rx="5" transform="rotate(-8 29 32)"/><rect x="22" y="14" width="30" height="40" rx="5"/><path d="M30 28h14M30 36h10"/></svg>',
 quiz: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="20"/><path d="m23 32 6 6 12-13"/></svg>'
};

/* the device: install steps for it are shown first */
const ua = navigator.userAgent || "";
const isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const REAL = isIPad ? "ipad" : /iPhone|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "android" : "atab") : /Mac/.test(ua) ? "mac" : "pc";
const os = {phone: REAL === "android" ? "android" : "ios", pad: REAL === "atab" ? "atab" : "ipad", pc: REAL === "mac" ? "safari" : "chrome"};
const standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
let bip = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); bip = e; });

const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const kb = s => esc(s).replace(/\{(share|inst|dots)\}/g, (m, k) => '<span class="kbd">' + ICON[k] + '</span>');
const fmt = n => Number(n).toLocaleString("en-US");
const rep = () => String(S.rep == null || S.rep === "" ? 2 : S.rep), rate = () => String(S.rate || 1), theme = () => S.theme || "auto", fz = () => S.fz || 1;
function isDark(){ const th = theme(); if (th === "dark") return true; if (th === "light") return false; return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
/* no separate landscape layout (RYU 2026-11-27): a phone on its side keeps the phone layout */
function devOf(){ const w = window.innerWidth, touch = navigator.maxTouchPoints > 0, sm = Math.min(screen.width, screen.height);
  if (touch && sm < 600) return "phone"; return w < 700 ? "phone" : w < 1100 ? "pad" : "pc"; }

function heroCopy(){ return `
  <span class="badge"><img src="icon-192.png" alt="">HotelEng</span>
  <h1 class="ko">호텔서비스 영어</h1>
  <p class="losub">${esc(x.sub)}</p>
  <p class="lead">${esc(x.lead)}</p>
  <div class="stats"><div><b>${fmt(HE.n.b)}</b><span>${x.st[0]}</span></div><div><b>${fmt(HE.n.w)}</b><span>${x.st[1]}</span></div><div><b>${fmt(HE.n.s)}</b><span>${x.st[2]}</span></div><div><b data-learners>${learners()}</b><span>${x.st[3]}</span></div></div>`; }

/* RYU 2026-11-28: "메뉴" out, "학습자" last = devices counted by the anonymous stats (same number as 도움말 > 통계), from the saved copy at once, then refreshed once per visit */
let LRN = null, LRNF = false;
const lfmt = n => Number(n).toLocaleString("en-US");
function learners(){ if (LRN == null){ try { const d = JSON.parse(localStorage.getItem("hoteleng-statspage") || "null"); if (d && d.totals && d.totals.devices) LRN = +d.totals.devices; } catch (e) {} getLearners(); } return LRN ? lfmt(LRN) : "–"; }
function getLearners(){ if (LRNF) return; LRNF = true; try { if (typeof STATS_URL === "undefined" || !STATS_URL || !navigator.onLine) return;
  fetch(STATS_URL + "?stats=1", {cache: "no-store"}).then(r => r.json()).then(d => { if (!d || !d.totals) return; try { localStorage.setItem("hoteleng-statspage", JSON.stringify(d)); } catch (e) {}
    if (d.totals.devices){ LRN = +d.totals.devices; document.querySelectorAll("#intro [data-learners]").forEach(b => { b.textContent = lfmt(LRN); }); } }).catch(() => {}); } catch (e) {} }
function brand(){ return `<div class="brand"><img src="icon-192.png" alt=""><div><b>HotelEng</b><span>Hotel Service English<span class="bko"> · 호텔서비스 영어</span></span></div></div>`; }
/* RYU 2026-12-05: the top pill says "Global Hotelier" (was 무료) */
function free(long){ return `<span class="freepill"><i></i>${x.free}${long ? " · " + esc(x.hello) : ""}</span>`; }
/* RYU 2026-12-05 "제목 아이콘 & 기호": on iPad the 공부 방법 card beside the settings card gets the same pale band + icon box */
const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A1.5 1.5 0 0 1 3.5 4H9a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5h-6A1.5 1.5 0 0 1 2 16z"/><path d="M22 5.5A1.5 1.5 0 0 0 20.5 4H15a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5h6a1.5 1.5 0 0 0 1.5-1.5z"/></svg>';
function step(n, k, note){ return `<div class="sh">${n ? `<span class="n">${n}</span>` : ""}<div><h2>${esc(x[k])}</h2>${note ? `<p>${esc(x[note])}</p>` : ""}</div></div>`; }
function seg(name, opts, cur, cls){ return `<div class="seg${cls ? " " + cls : ""}" role="group">${opts.map(([v, l]) => `<button type="button" data-${name}="${v}" class="${String(v) === String(cur) ? "on" : ""}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join("")}</div>`; }
function pass(withCta){
  return `<div class="pass">
  <div class="passhead"><span class="ph pico pgear" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span><div><div class="pn">${esc(x.pass)}<small>Study settings</small></div></div></div>
  <div class="tear" aria-hidden="true"></div>
  <div class="passbody">
   <div class="row"><div class="lab">${esc(x.rep)}<small>${esc(x.repN)}</small></div>${seg("rep", [1, 2, 3, 4, 5, 0].map(n => [n, n ? n + "회" : "∞"]), rep())}</div>
   <div class="row full"><div class="rate"><div class="lab">${esc(x.spd)}<small>${esc(x.spdN)}</small></div><div class="rtrack"><input type="range" min="0.7" max="1.5" step="0.1" value="${rate()}" data-rate aria-label="${esc(x.spd)}"><div class="ticks" aria-hidden="true">${[0.7, 1, 1.5].map(v => `<span style="left:${((v - 0.7) / 0.8 * 100).toFixed(2)}%">${v.toFixed(1)}</span>`).join("")}</div></div><output>×${(+rate()).toFixed(1)}</output></div></div>
   <div class="row full"><div class="rate vol"><div class="lab">${esc(x.vol)}<small>${esc(x.volN)}</small></div><div class="rtrack"><input type="range" min="0" max="100" step="5" value="${volP()}" data-vol aria-label="${esc(x.vol)}"><div class="ticks" aria-hidden="true">${[0, 50, 100].map(v => `<span style="left:${v}%">${v}</span>`).join("")}</div></div><output>${volP()}%</output></div></div>
   <div class="sample"><button type="button" class="play" data-act="sample" aria-label="${esc(x.listen)}">${playing ? ICON.stop : ICON.play}</button><div><div class="s1 en">${esc(SAMPLE_EN)}</div><div class="s2">${esc(SAMPLE_KO)}</div></div></div>
   <div class="row"><div class="lab">${esc(x.theme)}<small>${esc(x.themeN)}</small></div>${seg("theme", [["auto", x.th[0]], ["light", x.th[1]], ["dark", x.th[2]]], theme(), "txt")}</div>
   <div class="row"><div class="lab">${esc(x.fz)}<small>${esc(x.fzN)}</small></div>${seg("fz", [[0.9, "A−"], [1, "A"], [1.15, "A+"], [1.3, "A++"]], fz())}</div>
  </div>
  ${"" /* RYU 2026-12-05 grouping: no third 시작하기 inside the card on PC (top band + hero already have it) */}
 </div>`; }
/* department character (RYU 2026-11-27) with a short greeting */
function mascot(){ return `<div class="mascot"><img src="img/intro/mascot.png" alt="호텔경영학과 캐릭터" width="420" height="337"><div class="bub"><b>Welcome to HotelEng!</b><span>호텔 현장 영어, 오늘 한 묶음부터 같이 시작해요.</span></div></div>`; }
function how3(){ return `<div class="how3">${x.h3.map((h, i) => `<div class="hstep"><span class="k">${x.h3k[i]}</span><span class="hico">${ICON[h[2]]}</span><b>${esc(h[0])}</b><small>${esc(h[1])}</small></div>`).join("")}</div>`; }
function menus(){ const tile = (m, i) => `<button type="button" class="mt${i >= LEARN ? " live" : ""}" data-area="${m[0]}"><span class="g"${m[1].length > 3 ? ' style="font-size:.6em"' : ""}>${esc(m[1])}</span><span class="t"><b>${esc(m[2])}</b><small>${esc(m[3])}</small></span></button>`;
  return `<div class="menus"><div class="mgl">${esc(x.learn)}</div>${MENUS.slice(0, LEARN).map(tile).join("")}<div class="mgl">${esc(x.live)}</div>${MENUS.slice(LEARN).map((m, i) => tile(m, i + LEARN)).join("")}</div>`; }
function osTabs(dev){ const o = dev === "phone" ? [["ios", "iPhone"], ["android", "Android"]] : dev === "pad" ? [["ipad", "iPad"], ["atab", "Android"]] : [["chrome", "Chrome · Edge"], ["safari", "Mac Safari"]];
  return `<div class="otabs" role="group">${o.map(([k, l]) => `<button type="button" data-os="${dev}:${k}" class="${os[dev] === k ? "on" : ""}">${l}</button>`).join("")}</div>`; }
function steps(dev){ const k = os[dev] === "atab" ? "android" : os[dev]; return `<ol class="steps">${x.steps[k].map(s => `<li><span>${kb(s)}</span></li>`).join("")}</ol>`; }
function detectChip(dev){ const name = {phone: {ios: "iPhone · Safari", android: "Android · Chrome"}, pad: {ipad: "iPad · Safari", atab: "Android 태블릿"}, pc: {chrome: "PC · Chrome/Edge", safari: "Mac · Safari"}}[dev][os[dev]];
  return `<span class="detect"><i>${dev === "pc" ? ICON.pc : ICON.phone}</i>${esc(x.det)}: <b>${name}</b></span>`; }
function downloads(dev){ const ios = (dev === "phone" && os.phone === "ios") || (dev === "pad" && os.pad === "ipad") || (dev === "pc" && os.pc === "safari");
  const hasAudio = !!document.querySelector(".dla");
  return `<div class="dls">
   <div class="dl"><span class="ic"><img src="icon-192.png" alt=""></span><span class="tx"><b>${esc(x.dla)}</b><small>${esc(x.dlad)}</small></span>${standalone ? '<span class="go ok" aria-label="설치됨">✓</span>' : `<button type="button" class="go y" data-act="${ios ? "how" : "install"}">${esc(ios ? x.seehow : x.inst)}</button>`}</div>
   ${hasAudio ? `<div class="dl"><span class="ic">${ICON.audio}</span><span class="tx"><b>${esc(x.dlv)}</b><small>${esc(x.dlvd)}</small><small class="dlmsg" data-dlmsg></small></span><button type="button" class="go" data-act="audio">${esc(x.save)}</button></div>` : ""}
  </div>`; }
/* v2.2.0 RYU 2026-12-05 "설치 방법 글씨들이 산만하게 흩어진 느낌, 그룹핑" (= SpeakWorld v1.87.0): the install area = cards with the same pale
   top band + icon box as the language/settings cards: 홈 화면에 설치 (device, OS tabs, steps) · 휴대폰으로 열기 (PC: QR + address) ·
   내려받기 (one card, rows split by hairlines; address last on phone/iPad). CSS end of intro.css. */
function igrp(cls, ico, t, sub, body){ return `<section class="ig ${cls}"><div class="igh"><span class="igi">${ico}</span><div><h3>${t}</h3>${sub ? `<p>${sub}</p>` : ""}</div></div><div class="igb">${body}</div></section>`; }
/* v2.8.1 (RYU 2026-12-07 "PC인데 세로 화면에서는 iPad 잡힌다", = SpeakWorld v1.99.2): the install steps follow the real device (REAL, from the
   browser's own name + touch points), not the window width; the width only picks the page layout. */
const RDEV = REAL === "ios" || REAL === "android" ? "phone" : REAL === "ipad" || REAL === "atab" ? "pad" : "pc";
function instBox(dev){ const pc = dev === "pc", d = RDEV;
  return `<div class="inst igrid">${igrp("igs", ICON.inst, "홈 화면에 설치", "앱 스토어 없이, 앱처럼 전체 화면으로 열려요.", detectChip(d) + osTabs(d) + steps(d))}${pc ? igrp("igq", ICON.phone, esc(x.qr), esc(x.qrd), `<div class="qrbox"><img src="img/qr.svg" alt="QR ${URL_APP}"></div>${addr()}`) : ""}${igrp("igd", ICON.audio, esc(x.dlt), ["앱", document.querySelector(".dla") && "음성", !pc && "주소"].filter(Boolean).join(" · "), downloads(d) + (pc ? "" : addr()))}</div>`; }
function addr(){ return `<div class="addr"><span class="au">${URL_APP}</span><button type="button" data-act="copy">${esc(x.copy)}</button></div>`; }
function foot(){ return `<div class="foot"><div><b>HotelEng</b> · 호텔서비스 영어<div>${esc(x.foot)}</div><div>${URL_APP} · ${esc(HE.ver)} · Copyleft</div></div>${HE.logo || ""}</div>`; }
function cta(){ return `<button type="button" class="btn pri pill" data-act="start"><span class="bp">${ICON.play}</span><span>${esc(x.start)}</span></button>`; }   /* RYU 2026-12-05: top-right start = the other apps' pill with the dark play dot */
/* v2.0 (= PhasaKAO v3.66 / SpeakWorld v1.47.0, RYU chose C): phone start button = floating yellow pill with a dark play dot */
function ctaP(){ return `<button type="button" class="btn pri" data-act="start"><span class="bp">${ICON.play}</span><span>${esc(x.start)}</span></button>`; }
/* v2.3.0 RYU 2026-12-05 "HotelEng 도 다른 앱과 일관성 있게 (캡슐…)": 설치 방법 + 시작하기 pinned to the bottom as one floating capsule
   (= SpeakWorld v1.83.0 / PhasaKAO v3.88.0, CSS core design §72); the in-page start buttons (PC hero, iPad row, phone sticky, PC card) are gone */
const DOCK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
function dock(){ const how = standalone ? "" : `<button type="button" class="btn dhow" data-act="how">${DOCK_IC}<span>설치 방법</span></button>`;
  return `<div class="dock"><div class="dk-in">${how}<button type="button" class="btn pri dgo" data-act="start"><span class="bp">${ICON.play}</span><span>${esc(x.start)}</span></button></div></div>`; }
function howBtn(cls){ return `<button type="button" class="btn ${cls}" data-act="how">${esc(x.how)}</button>`; }
const img = (k, alt, cls, st) => `<img${cls ? ` class="${cls}"` : ""} src="${pic(k)}" alt="${esc(alt || "")}"${st ? ` style="${st}"` : ""}>`;

/* ---- the three layouts ---- */
function phone(){ return `
 <div class="hero">${img("hero", "", "bg")}
  <div class="tband"><div class="top">${brand()}${free(false)}</div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="sec">${pass(false)}</div>
 <div class="sec">${step(0, "s2", "s2n")}${how3()}${mascot()}</div>
 <div class="sec"><div class="sh"><div><h2>${esc(x.inside)}</h2></div></div>${menus()}</div>
 <div class="sec ihd"><div class="sh"><div><h2>설치 방법 <span class="kosub">앱 설치 · 음성 저장</span></h2></div></div></div>
 ${instBox("phone")}
 ${foot()}
 ${dock()}`; }
function pad(){ return `
 <div class="hero">${img("heroPad", "", "bg")}
  <div class="tband"><div class="top">${brand()}<span class="nr">${free(false)}${cta()}</span></div></div>
  <div class="copy">${heroCopy()}</div></div>
 <div class="wrap">
  <div class="duo">
   <section class="ig hcard2"><div class="igh"><span class="igi">${BOOK}</span><div><h3>${esc(x.s2)}</h3><p>${esc(x.s2n)}</p></div></div><div class="igb">${how3()}${mascot()}</div></section>
   ${pass(false)}
  </div>
  <div class="sec tmenu"><div class="sh"><div><h2>${esc(x.inside)}</h2></div></div>${menus()}</div>
 </div>
 <div class="sec ihd"><div class="sh"><div><h2>설치 방법 <span class="kosub">앱 설치 · 음성 저장</span></h2></div></div></div>
 ${instBox("pad")}
 <div class="frow">${foot()}</div>
 ${dock()}`; }
function pc(){ return `
 <div class="hero">${img("heroPc", "", "bg")}<span class="glow2"></span>
  <div class="tband"><div class="nav">${brand()}<span class="nm">${[0, 2, 6, 7].map(i => `<a href="#" data-area="${MENUS[i][0]}">${esc(MENUS[i][2])}</a>`).join("")}</span><span class="nr">${free(false)}${cta()}</span></div></div>
  <div class="hgrid">
   <div class="copy">${heroCopy()}</div>
   <div class="passwrap">${pass(true)}</div>
  </div></div>
 <div class="band">
  <div class="hblk" style="display:grid;gap:12px;align-content:start"><h2>${esc(x.s2)}</h2>${how3()}${mascot()}</div>
  <div><h2 style="margin-bottom:12px">${esc(x.inside)}</h2>${menus()}<div class="gal">${img("g1", "와인 서비스 실습")}${img("g2", "콘래드 싱가포르 특강")}${img("g3", "호텔 인사담당자 모의 면접")}${img("g4", "프런트 PMS 실습")}${img("g5", "연회 테이블 세팅")}${img("g6", "코트야드 메리어트 잡섀도잉")}</div></div>
 </div>
 <div class="sec ihd"><div class="sh"><div><h2>설치 방법 <span class="kosub">앱 설치 · 음성 저장</span></h2></div></div></div>
 ${instBox("pc")}
 <div class="frow">${foot()}</div>
 ${dock()}`; }

/* ---- show, redraw, close ---- */
let box = null, curDev = null, sbox = null, scss = false;   // sbox: v2.14.0 lesson settings sheet (see setsOpen)
function render(){
  setsDraw();   // v2.14.0: the lesson's settings sheet (phone) shows the same card
  if (!box) return;
  const d = devOf(), y = box.scrollTop;
  box.className = "m " + (d === "phone" ? "P" : d === "pad" ? "T" : "D") + (isDark() ? " dk" : "");
  box.style.setProperty("--fz", fz());
  box.innerHTML = '<div class="wrapin">' + (d === "phone" ? phone() : d === "pad" ? pad() : pc()) + "</div>";
  box.scrollTop = d === curDev ? y : 0; curDev = d;
  mirrorDl();
}
function open(){
  if (sbox) setsClose();
  if (box) return;
  box = document.createElement("div"); box.id = "intro"; box.lang = "ko"; box.className = "notr"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "HotelEng");
  document.body.appendChild(box); document.documentElement.classList.add("introon");
  render();
  try { sessionStorage.setItem("he-intro", "open"); } catch (e) {}
}
function close(){
  stopSample();
  try { sessionStorage.setItem("he-intro", "closed"); } catch (e) {}
  if (box){ box.remove(); box = null; } document.documentElement.classList.remove("introon");
}
let rT = 0;
window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (box && devOf() !== curDev) render(); }, 150); });
if (window.matchMedia){ const mq = matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", () => { if (box && theme() === "auto") render(); }); }

/* sample: one of the app's own recorded sentences, repeated × at the chosen speed */
const SAMPLE_EN = "Good evening. Welcome to our hotel.", SAMPLE_KO = "안녕하세요(저녁 인사). 저희 호텔에 오신 것을 환영합니다.";
let RUN = 0, playing = false;
function stopSample(){ RUN++; if (playing){ playing = false; try { HE.quiet(); } catch (e) {} } }
async function sample(){
  if (playing){ stopSample(); render(); return; }
  const me = ++RUN, on = () => playing && RUN === me;
  playing = true; render(); const n = +rep() || Infinity;   // 0 = ∞ until stopped (v1.78)
  for (let i = 0; i < n && on(); i++){
    await HE.speak(SAMPLE_EN, "f");
    if (on()) await new Promise(r => setTimeout(r, 175));   // pause halved (v1.78)
  }
  if (RUN === me){ playing = false; render(); }
}
function toast(msg){ if (!box) return; const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; box.appendChild(el); setTimeout(() => el.remove(), 2200); }
/* the app's own "음성 mp3 내려받기" link does the work; its progress text is copied here */
function mirrorDl(){ const src = document.querySelector("p.dlp .dls"), dst = box && box.querySelector("[data-dlmsg]"); if (src && dst) dst.textContent = src.textContent; }
{ const src = document.querySelector("p.dlp .dls"); if (src && window.MutationObserver) new MutationObserver(mirrorDl).observe(src, {childList: true, characterData: true, subtree: true}); }
function goArea(a){ const m = MENUS.find(m => String(m[0]) === String(a)); close(); if (m) HE.go(S.lastA && S.lastA[m[0]] ? S.lastA[m[0]] : m[4]); setTimeout(() => scrollTo(0, 0), 80); }

document.addEventListener("click", ev => {
  const inS = !!sbox && sbox.contains(ev.target);
  if (inS && ev.target.closest("[data-sets-close]")){ setsClose(); return; }
  if (!inS && (!box || !box.contains(ev.target))) return;
  const b = ev.target.closest("button,a"); if (!b || b.disabled) return;
  if (b.dataset.rep){ HE.setRep(b.dataset.rep); render(); return; }
  if (b.dataset.theme){ S.theme = b.dataset.theme; HE.save(); HE.applyPrefs(); render(); return; }
  if (b.dataset.fz){ S.fz = +b.dataset.fz; HE.save(); HE.applyPrefs(); render(); return; }
  if (b.dataset.os){ const [d, k] = b.dataset.os.split(":"); os[d] = k; render(); return; }
  if (b.dataset.area){ ev.preventDefault(); goArea(b.dataset.area); return; }
  const a = b.dataset.act; if (!a) return;
  ev.preventDefault();
  if (a === "start") close();
  else if (a === "sample") sample();
  else if (a === "copy"){ const done = () => toast(x.copied); try { navigator.clipboard.writeText("https://" + URL_APP + "/").then(done, done); } catch (e) { done(); } }
  else if (a === "install"){ if (bip){ bip.prompt(); bip.userChoice.then(() => { bip = null; }, () => {}); } else { const el = box.querySelector(".steps"); if (el) el.scrollIntoView({behavior: "smooth", block: "center"}); } }
  else if (a === "audio"){ const d = document.querySelector(".dla"); if (d) d.click(); }
  else if (a === "how"){ const el = box.querySelector(".steps"); if (el) el.scrollIntoView({behavior: "smooth", block: "center"}); }
});
/* volume (RYU 2026-11-27): vol.js (window.AVOL) sets one level for all app sound; iPhone/iPad included */
function volP(){ try { return window.AVOL ? AVOL.pct() : 100; } catch (e) { return 100; } }
document.addEventListener("input", ev => { if ((box || sbox) && ev.target.matches("#intro [data-vol],#lsets [data-vol]")){ const v = +ev.target.value; try { if (window.AVOL) AVOL.set(v / 100); } catch (e) {} const o = ev.target.closest(".rate").querySelector("output"); if (o) o.textContent = v + "%"; } });
document.addEventListener("input", ev => { if ((box || sbox) && ev.target.matches("#intro [data-rate],#lsets [data-rate]")){ const v = (+ev.target.value).toFixed(1); HE.setRate(v); const o = ev.target.closest(".rate").querySelector("output"); if (o) o.textContent = "×" + (+v).toFixed(1); } });
document.addEventListener("change", ev => { if ((box || sbox) && ev.target.matches("#intro [data-rate],#lsets [data-rate]")) render(); });
/* v2.14.0 (RYU 2026-12-08, = SpeakWorld v1.107.0, PhasaKAO v3.106.0): on phones the lesson's 반복 · 배속 row is gone; the bottom dock's ⚙
   (core phone.js) opens this same 내 학습 설정 card (pass()) in a narrower sheet over the lesson, 닫기 goes back. The card's look is intro.css,
   copied once for #lsets (the #intro rules that style the card's parts; root #intro rules give only their colour variables). */
function setsCss(){ if (scss) return; scss = true;
  const TOK = /\.(pass[\w-]*|row|seg|sw|rate|lab|rtrack|ticks|vol|scarf|ph|pgear|vc|full|txt|on)\b|\boutput\b|input\[type="?range/;
  const ROOT = /^(html[^\s]*\s+)?#intro(\.[\w-]+|:not\([^)]*\))*$/;
  const split = t => { const o = []; let d = 0, c = ""; for (const ch of t){ if (ch === "(") d++; else if (ch === ")") d--; if (ch === "," && !d){ o.push(c.trim()); c = ""; } else c += ch; } if (c.trim()) o.push(c.trim()); return o; };
  const walk = rules => { let out = ""; for (const r of rules){
    if (r.media && r.cssRules){ const inner = walk(r.cssRules); if (inner) out += "@media " + r.conditionText + "{" + inner + "}"; continue; }
    if (!r.selectorText || r.selectorText.indexOf("#intro") < 0) continue;
    const parts = split(r.selectorText).filter(p => p.indexOf("#intro") >= 0);
    const root = parts.filter(p => ROOT.test(p)), kids = parts.filter(p => !ROOT.test(p) && TOK.test(p));
    if (kids.length) out += kids.map(p => p.replace(/#intro/g, "#lsets")).join(",") + "{" + r.style.cssText + "}";
    if (root.length){ let v = ""; for (let i = 0; i < r.style.length; i++){ const n = r.style[i]; if (n.startsWith("--")) v += n + ":" + r.style.getPropertyValue(n) + ";"; } if (v) out += root.map(p => p.replace(/#intro/g, "#lsets")).join(",") + "{" + v + "}"; } }
    return out; };
  let css = ""; for (const sh of document.styleSheets){ try { css += walk(sh.cssRules); } catch (e) {} }
  const st = document.createElement("style"); st.id = "lsets-css"; st.textContent = css; document.head.appendChild(st); }
function setsDraw(){ if (!sbox) return; const p = sbox.querySelector(".lsp"), y = p.scrollTop;
  sbox.className = "m P notr" + (isDark() ? " dk" : ""); sbox.lang = "ko"; sbox.style.setProperty("--fz", fz());
  p.innerHTML = pass(false) + '<div class="lsfoot"><button type="button" class="lsok" data-sets-close>닫기</button></div>'; p.scrollTop = y; }
function setsOpen(){ setsCss(); if (!sbox){ sbox = document.createElement("div"); sbox.id = "lsets";
    sbox.innerHTML = '<div class="lsbg" data-sets-close></div><div class="lsp" role="dialog" aria-modal="true" aria-label="' + x.pass + '"></div>'; document.body.appendChild(sbox); }
  setsDraw(); document.documentElement.classList.add("lsetson"); }
window.LSETS = {open: () => setsOpen(), close: () => setsClose()};   /* v2.22.0: for 기기 연결 / voice commands (src/side.js, src/vc.js), as PhasaKAO */
function setsClose(){ stopSample(); if (sbox){ sbox.remove(); sbox = null; } document.documentElement.classList.remove("lsetson"); }
/* v2.19.0 RYU 2026-12-08 (= core keys v1.5): while the sheet is open, O or Esc closes it; Tab, and Enter / Space on its own controls, still work; other keys wait */
document.addEventListener("keydown", ev => { if (!sbox) return;
  if (ev.key === "Escape" || (!ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.code === "KeyO" || /^[oOㅐ]$/.test(ev.key || "")))){ ev.preventDefault(); ev.stopImmediatePropagation(); setsClose(); return; }
  if (ev.key === "Tab" || ((ev.key === "Enter" || ev.key === " ") && ev.target.closest && ev.target.closest("#lsets"))) return;
  ev.stopImmediatePropagation(); }, true);
window.LSETS = {open: setsOpen, close: setsClose};
/* while the intro is open, the app's keys stay off; Esc closes it */
document.addEventListener("keydown", ev => { if (!box) return; if (ev.key === "Escape") close(); else if (!/^(Tab|Enter| )$/.test(ev.key) && !ev.target.closest("#intro input")) ev.stopImmediatePropagation(); }, true);

/* open: no lesson link in the address and not yet closed in this visit; a refresh keeps whichever screen was showing */
let st = null; try { st = sessionStorage.getItem("he-intro"); } catch (e) {}
const h0 = window.HE_HASH0 != null ? window.HE_HASH0 : location.hash;   // the address as it was before app.js added the bundle
if (st === "open" || (h0.length <= 1 && st !== "closed")) open();
HE.intro = open;
/* v2.22.0: for the voice commands (src/vc.js, as PhasaKAO intro.js): 크게/작게 and 문장 · 단어 · 퀴즈 · 찾기 from the intro */
HE.fzStep = d => { const L = [0.9, 1, 1.15, 1.3]; let i = L.indexOf(fz()); if (i < 0) i = 1; const j = Math.max(0, Math.min(L.length - 1, i + d)); if (j !== i){ S.fz = L[j]; HE.save(); HE.applyPrefs(); if (box || sbox) render(); } return ["A−", "A", "A+", "A++"][j]; };
HE.introClose = () => { if (box) close(); };
/* v2.20.0 RYU 2026-12-08 (= SpeakWorld v1.114–1.116, Jey v1.131.0, KAO v3.112.0): the department character on the intro hops (깡총) twice under the mouse;
   a click or a finger tap → hop + "Hello! Welcome to our hotel!" in a child's voice (img/intro/hi-en.mp3, Edge TTS en-US-AnaNeural) and its speech bubble pops.
   The hop plays even with "reduce motion" on (it only comes when the user points or taps). No blink: this picture has no closed-eye twin. */
{ const hop = e => { if (e.classList.contains("hehop")) return; e.classList.add("hehop"); setTimeout(() => e.classList.remove("hehop"), 1020); };
  const pic = t => t instanceof HTMLImageElement && t.closest("#intro .mascot") ? t : null;
  document.addEventListener("pointerover", ev => { const e = ev.pointerType === "mouse" && pic(ev.target); if (e) hop(e); });
  let hiA = null;
  document.addEventListener("click", ev => { const e = pic(ev.target); if (!e) return; e.classList.remove("hehop"); void e.offsetWidth; hop(e);
    try { if (hiA) hiA.pause(); hiA = new Audio("img/intro/hi-en.mp3"); hiA.setAttribute("playsinline", ""); const p = hiA.play(); if (p && p.catch) p.catch(() => {}); } catch (x) {}
    const b = e.parentElement.querySelector(".bub"); if (b){ b.classList.remove("say"); void b.offsetWidth; b.classList.add("say"); } }); }
})();

/* HotelEng v2.22.0 (RYU 2026-12-12 "world 의 … 음성인식 … Hotel 에 이식", wake word chosen by RYU: "호경아" = 호텔경영): voice commands, made by
   tools/port/mkvc.py from PhasaKAO v3.115 src/vc.js (= JeyCampus v1.132–v1.135 = SpeakWorld v1.117–v1.128). Korean commands, Korean notice.
   window.HE_PL = HotelEng's player (src/app.js), HE.fzStep / HE.introClose (src/intro.js). Answers = img/vc/ans/*.mp3 (the cute child-voice clips
   of JeyCampus / PhasaKAO). Mascot = the 호텔경영학과 mascot (img/intro/mascot.png). Storage he-vc / he-vc-ok.
   ---- PhasaKAO / JeyCampus notes below ---- */
/* PhasaKAO v3.115.0 (RYU 2026-12-12 "jey 의 … 음성인식(명령) 기능 … KAO에 이식", wake word chosen by RYU: "호!경!아!"): JeyCampus v1.132–v1.135
   src/vc.js with the elephant. Commands are the same Korean words; the notice, list and pill in Lao. window.PK_PL = core play (src/app.js),
   PK.fzStep / PK.introClose (src/intro.js). Answers = img/vc/ans/*.mp3 (JeyCampus's cute child-voice clips). Storage pk-vc / pk-vc-ok.
   The wake word has three syllables, so the sound-by-sound check allows two jamo off (Jey's two-syllable 제이 allowed one).
   ---- JeyCampus notes below ---- */
/* v1.132.3 RYU 2026-12-09: the name is shown as “호!경!아!” everywhere (= SpeakWorld “말!랑!아!”: said syllable by syllable it is heard far better).
   v1.132.0 RYU 2026-12-09 ("이 기능을 그대로 Jey에도 넣자", "제이는 제이야 라고 부르면 됨"): 음성 명령 시험판, ported from SpeakWorld
   v1.117.0–v1.117.3 (world app.js, window.SW_VC). Off by default; turned on in ⚙ 나의 학습 설정 (the intro card and the #lsets sheet,
   row after 뜻 음성). The first time a notice (mic only while the app is open, speech goes to the browser maker, earphones help, iPhone may
   not work), then the browser's own mic question. On/off lasts this visit only (sessionStorage jc-vc): closing the app turns it off;
   the notice-seen mark (localStorage jc-vc-ok) stays.
   Web Speech API in Korean (ko-KR): the commands are Korean words, the same as SpeakWorld (for JeyCampus learners also a speaking
   practice); the notice, list and pill are in the explanation language (VT below), the Korean words stay Korean.
   "제이야" (the mascot's name) first, always: playback pauses, the page dims, 제이 hops up above the dock and answers (네! / 부르셨어요? …,
   device Korean voice, raised pitch), then waits ~8 s for a command; no command → playback goes on. "제이야 다음" in one breath works too.
   Commands: 다음 · 이전 · 다시 · 멈춰 · 계속 · 시작 · 다음 묶음 · 이전 묶음.
   시작 = from the first line that starts on screen, the way the user was listening (one line by the 횟수 setting / 묶음 / 연속).
   계속 = the paused line, only if it is still on screen; otherwise = 시작. Nothing playing + 다음 / 이전 / 다시 / 계속 = 시작.
   While on: the dock gets a red edge and a pill above it (tap = command list, Off); the playing line's 🔊 is a small 제이.
   Earphone / lock-screen ⏭ ⏮ = next / previous sentence: already so in core play (msSync → skipBy). Needs window.PK_PL (src/app.js). */
(function(){
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, H = document.documentElement, KEY = "he-vc", OK = "he-vc-ok", RED = "#D9363E";
const PL = window.HE_PL; if (!PL) return;
const P = PL.P, LG = "ko";
const VT = {
 ko: {nm:"음성 명령", trial:"시험판", nosup:"이 브라우저에서는 쓸 수 없어요 (Chrome · Edge · 삼성 인터넷)", off:"끄기", wait:"말씀하세요", helpT:"이렇게 말해요",
  h:["먼저 불러요. 멈추고 대답한 뒤 기다려요","다음 문장","이전 문장","이 문장 한 번 더","멈춤 (그만 · 정지)","지금 화면에 보이는 곳부터","멈춘 곳부터 계속","이 묶음 첫 문장부터","다음 묶음","이전 묶음"],
  helpP:"“호!경!아! 다음”처럼 한 번에 말해도 돼요. 🎧 이어폰을 쓰면 더 잘 알아들어요.",
  askT:"음성 명령을 켤까요?", askL:"묶음을 듣다가 “호!경!아!” 하고 부르면 멈추고 대답해요. 그다음 “다음”, “이전”, “다시”, “멈춰”라고 말하면 손을 쓰지 않고 넘길 수 있어요.",
  li:["마이크는 <b>이 앱이 열려 있을 때만</b> 들어요. 끄면 바로 멈춰요.","말을 글자로 바꾸려고 <b>브라우저 회사(Chrome = Google)</b>로 보내요. 앱은 녹음을 저장하지 않아요.","앱이 읽는 영어 소리를 명령으로 잘못 들을 수 있어요. <b>이어폰</b>을 쓰면 정확해요.","아이폰·아이패드(Safari)에서는 아직 잘 안 될 수 있어요."],
  nx:"다음에 브라우저가 마이크 허용을 물어요.", later:"나중에", on:"켜기", ok:"확인", nomic:"여기서는 마이크를 쓸 수 없어서 음성 명령을 껐어요."},
 en: {nm:"Voice commands", trial:"Trial", nosup:"Not available in this browser (use Chrome · Edge · Samsung Internet)", off:"Off", wait:"Speak now", helpT:"Say it like this",
  h:["Call first. The elephant stops, answers and waits","Next sentence","Previous sentence","This sentence once more","Stop (그만 · 정지)","Play from what is on the screen now","Go on from where it stopped","From the first sentence of this lesson","Next lesson","Previous lesson"],
  helpP:"You can say it in one go, like “코!끼!리!야! 다음”. 🎧 Earphones help it hear you.",
  askT:"Turn on voice commands?", askL:"While a lesson plays, call “호!경!아!” and The elephant stops and answers. Then say “다음”, “이전”, “다시” or “멈춰” to move on without your hands. The commands are Korean words, so it is speaking practice too.",
  li:["The mic listens <b>only while this app is open</b>. Turning it off stops it at once.","To turn speech into text it is sent to <b>the browser maker (Chrome = Google)</b>. The app saves no recordings.","It may take the app’s own voice for a command. <b>Earphones</b> make it accurate.","On iPhone / iPad (Safari) it may not work well yet."],
  nx:"Next, the browser asks to allow the microphone.", later:"Later", on:"Turn on", ok:"OK", nomic:"The microphone can’t be used here, so voice commands are off."},
 zh: {nm:"语音指令", trial:"试用版", nosup:"此浏览器不支持（请用 Chrome · Edge · 三星浏览器）", off:"关闭", wait:"请说", helpT:"这样说",
  h:["先叫它。Jey 会停下、回答并等待","下一句","上一句","这一句再来一次","停止（그만 · 정지）","从现在屏幕上看到的地方播放","从停下的地方继续","从本课第一句开始","下一课","上一课"],
  helpP:"也可以一口气说，例如“코!끼!리!야! 다음”。🎧 戴耳机更容易听清。",
  askT:"要打开语音指令吗？", askL:"课程播放时叫一声“호!경!아!”，Jey 会停下并回答。接着说“다음”“이전”“다시”或“멈춰”，不用手也能操作。指令都是韩语，也是口语练习。",
  li:["麦克风<b>只在本应用打开时</b>收听。关闭后立即停止。","为了把语音变成文字，声音会发送给<b>浏览器公司（Chrome 为 Google）</b>。本应用不保存录音。","应用自己的声音可能被误听为指令。使用<b>耳机</b>更准确。","在 iPhone / iPad（Safari）上可能还不太好用。"],
  nx:"接下来浏览器会询问是否允许使用麦克风。", later:"以后再说", on:"打开", ok:"确定", nomic:"这里无法使用麦克风，语音指令已关闭。"},
 vi: {nm:"Lệnh bằng giọng nói", trial:"Bản thử", nosup:"Trình duyệt này không hỗ trợ (hãy dùng Chrome · Edge · Samsung Internet)", off:"Tắt", wait:"Hãy nói", helpT:"Hãy nói như sau",
  h:["Gọi trước. Jey dừng lại, trả lời và chờ","Câu tiếp theo","Câu trước","Câu này thêm một lần","Dừng (그만 · 정지)","Phát từ phần đang thấy trên màn hình","Tiếp tục từ chỗ đã dừng","Từ câu đầu tiên của bài này","Bài tiếp theo","Bài trước"],
  helpP:"Có thể nói liền một lần, ví dụ “코!끼!리!야! 다음”. 🎧 Dùng tai nghe sẽ nghe rõ hơn.",
  askT:"Bật lệnh bằng giọng nói?", askL:"Khi bài học đang phát, hãy gọi “호!경!아!”, Jey sẽ dừng và trả lời. Sau đó nói “다음”, “이전”, “다시” hoặc “멈춰” để điều khiển mà không cần tay. Lệnh là từ tiếng Hàn nên cũng là luyện nói.",
  li:["Micrô <b>chỉ nghe khi ứng dụng đang mở</b>. Tắt là dừng ngay.","Để chuyển lời nói thành chữ, âm thanh được gửi đến <b>hãng trình duyệt (Chrome là Google)</b>. Ứng dụng không lưu bản ghi.","Có thể nhầm giọng của chính ứng dụng là lệnh. Dùng <b>tai nghe</b> sẽ chính xác hơn.","Trên iPhone / iPad (Safari) có thể chưa hoạt động tốt."],
  nx:"Tiếp theo, trình duyệt sẽ hỏi cho phép dùng micrô.", later:"Để sau", on:"Bật", ok:"OK", nomic:"Không dùng được micrô ở đây nên lệnh giọng nói đã tắt."},
 uz: {nm:"Ovozli buyruqlar", trial:"Sinov", nosup:"Bu brauzerda ishlamaydi (Chrome · Edge · Samsung Internet dan foydalaning)", off:"Oʻchirish", wait:"Gapiring", helpT:"Shunday deng",
  h:["Avval chaqiring. Jey toʻxtaydi, javob beradi va kutadi","Keyingi gap","Oldingi gap","Shu gapni yana bir marta","Toʻxtatish (그만 · 정지)","Hozir ekranda koʻringan joydan ijro","Toʻxtagan joydan davom ettirish","Shu darsning birinchi gapidan","Keyingi dars","Oldingi dars"],
  helpP:"Bir nafasda ham aytish mumkin: “코!끼!리!야! 다음”. 🎧 Quloqchin bilan yaxshiroq eshitadi.",
  askT:"Ovozli buyruqlar yoqilsinmi?", askL:"Dars ijro etilayotganda “호!경!아!” deb chaqiring — Jey toʻxtab javob beradi. Keyin “다음”, “이전”, “다시” yoki “멈춰” desangiz, qoʻl tegizmasdan boshqarasiz. Buyruqlar koreyscha soʻzlar, demak bu gapirish mashqi ham.",
  li:["Mikrofon <b>faqat ilova ochiq paytda</b> eshitadi. Oʻchirsangiz darhol toʻxtaydi.","Nutqni matnga aylantirish uchun ovoz <b>brauzer kompaniyasiga (Chrome — Google)</b> yuboriladi. Ilova yozuvni saqlamaydi.","Ilovaning oʻz ovozini buyruq deb oʻylashi mumkin. <b>Quloqchin</b> bilan aniqroq.","iPhone / iPad (Safari) da hali yaxshi ishlamasligi mumkin."],
  nx:"Keyin brauzer mikrofonga ruxsat soʻraydi.", later:"Keyinroq", on:"Yoqish", ok:"OK", nomic:"Bu yerda mikrofondan foydalanib boʻlmaydi, ovozli buyruqlar oʻchirildi."},
 bn: {nm:"ভয়েস কমান্ড", trial:"পরীক্ষামূলক", nosup:"এই ব্রাউজারে চলে না (Chrome · Edge · Samsung Internet ব্যবহার করুন)", off:"বন্ধ", wait:"এখন বলুন", helpT:"এভাবে বলুন",
  h:["আগে ডাকুন। Jey থেমে উত্তর দিয়ে অপেক্ষা করবে","পরের বাক্য","আগের বাক্য","এই বাক্য আরেকবার","থামান (그만 · 정지)","এখন স্ক্রিনে যা দেখা যাচ্ছে সেখান থেকে বাজান","যেখানে থেমেছিল সেখান থেকে চালান","এই পাঠের প্রথম বাক্য থেকে","পরের পাঠ","আগের পাঠ"],
  helpP:"একবারে বলতেও পারেন, যেমন “코!끼!리!야! 다음”। 🎧 ইয়ারফোন থাকলে ভালো শোনে।",
  askT:"ভয়েস কমান্ড চালু করবেন?", askL:"পাঠ বাজার সময় “호!경!아!” বলে ডাকুন, Jey থেমে উত্তর দেবে। তারপর “다음”, “이전”, “다시” বা “멈춰” বললে হাত ছাড়াই চালাতে পারবেন। কমান্ডগুলো কোরিয়ান শব্দ, তাই এটা কথা বলার অনুশীলনও।",
  li:["মাইক <b>শুধু অ্যাপ খোলা থাকলে</b> শোনে। বন্ধ করলে সঙ্গে সঙ্গে থামে।","কথাকে লেখায় বদলাতে শব্দ <b>ব্রাউজার কোম্পানির (Chrome হলে Google)</b> কাছে পাঠানো হয়। অ্যাপ কোনো রেকর্ডিং রাখে না।","অ্যাপের নিজের শব্দকে কমান্ড ভাবতে পারে। <b>ইয়ারফোন</b> দিলে ঠিকঠাক হয়।","iPhone / iPad (Safari)-এ এখনো ভালো না চলতে পারে।"],
  nx:"এরপর ব্রাউজার মাইক ব্যবহারের অনুমতি চাইবে।", later:"পরে", on:"চালু করুন", ok:"ঠিক আছে", nomic:"এখানে মাইক ব্যবহার করা যাচ্ছে না, তাই ভয়েস কমান্ড বন্ধ।"},
 mn: {nm:"Дуут тушаал", trial:"Туршилт", nosup:"Энэ хөтөч дэмжихгүй (Chrome · Edge · Samsung Internet ашиглана уу)", off:"Унтраах", wait:"Хэлээрэй", helpT:"Ингэж хэлээрэй",
  h:["Эхлээд дууд. Jey зогсоод хариулж хүлээнэ","Дараагийн өгүүлбэр","Өмнөх өгүүлбэр","Энэ өгүүлбэрийг дахин нэг удаа","Зогсоох (그만 · 정지)","Одоо дэлгэц дээр харагдаж буй хэсгээс тоглуулах","Зогссон газраас үргэлжлүүлэх","Энэ хичээлийн эхний өгүүлбэрээс","Дараагийн хичээл","Өмнөх хичээл"],
  helpP:"“코!끼!리!야! 다음” гэх мэтээр нэг дор хэлж болно. 🎧 Чихэвчтэй бол илүү сайн сонсоно.",
  askT:"Дуут тушаалыг асаах уу?", askL:"Хичээл тоглож байхад “호!경!아!” гэж дуудвал Jey зогсоод хариулна. Дараа нь “다음”, “이전”, “다시”, “멈춰” гэвэл гар хүрэхгүйгээр удирдана. Тушаалууд солонгос үг тул ярианы дасгал ч болно.",
  li:["Микрофон <b>зөвхөн апп нээлттэй үед</b> сонсоно. Унтраавал шууд зогсоно.","Яриаг бичвэр болгохын тулд дуу <b>хөтчийн компанид (Chrome бол Google)</b> илгээгдэнэ. Апп бичлэг хадгалахгүй.","Аппын өөрийн дууг тушаал гэж андуурч болно. <b>Чихэвч</b> хэрэглэвэл илүү зөв.","iPhone / iPad (Safari) дээр одоогоор сайн ажиллахгүй байж магадгүй."],
  nx:"Дараа нь хөтөч микрофон зөвшөөрөхийг асууна.", later:"Дараа", on:"Асаах", ok:"OK", nomic:"Энд микрофон ашиглах боломжгүй тул дуут тушаал унтарлаа."},
 ne: {nm:"आवाज आदेश", trial:"परीक्षण", nosup:"यो ब्राउजरमा चल्दैन (Chrome · Edge · Samsung Internet प्रयोग गर्नुहोस्)", off:"बन्द", wait:"अब बोल्नुहोस्", helpT:"यसरी भन्नुहोस्",
  h:["पहिले बोलाउनुहोस्। Jey रोकिन्छ, जवाफ दिन्छ र पर्खन्छ","अर्को वाक्य","अघिल्लो वाक्य","यही वाक्य फेरि एक पटक","रोक्नुहोस् (그만 · 정지)","अहिले स्क्रिनमा देखिएको ठाउँबाट बजाउनुहोस्","रोकिएको ठाउँबाट जारी राख्नुहोस्","यो पाठको पहिलो वाक्यबाट","अर्को पाठ","अघिल्लो पाठ"],
  helpP:"“코!끼!리!야! 다음” जस्तै एकैचोटि पनि भन्न सकिन्छ। 🎧 इयरफोनले राम्रो सुन्छ।",
  askT:"आवाज आदेश खोल्ने?", askL:"पाठ बजिरहेको बेला “호!경!아!” भनेर बोलाउनुहोस्, Jey रोकिएर जवाफ दिन्छ। त्यसपछि “다음”, “이전”, “다시” वा “멈춰” भन्दा हात नचलाई अघि बढ्न सकिन्छ। आदेशहरू कोरियाली शब्द हुन्, त्यसैले बोल्ने अभ्यास पनि हुन्छ।",
  li:["माइकले <b>यो एप खुला हुँदा मात्र</b> सुन्छ। बन्द गर्नासाथ रोकिन्छ।","बोलीलाई अक्षरमा बदल्न आवाज <b>ब्राउजर कम्पनी (Chrome भए Google)</b> मा पठाइन्छ। एपले रेकर्डिङ राख्दैन।","एपकै आवाजलाई आदेश ठान्न सक्छ। <b>इयरफोन</b> लगाउँदा सही हुन्छ।","iPhone / iPad (Safari) मा अझै राम्रोसँग नचल्न सक्छ।"],
  nx:"त्यसपछि ब्राउजरले माइक अनुमति माग्छ।", later:"पछि", on:"खोल्नुहोस्", ok:"ठिक छ", nomic:"यहाँ माइक प्रयोग गर्न मिलेन, त्यसैले आवाज आदेश बन्द भयो।"},
 hi: {nm:"आवाज़ कमांड", trial:"ट्रायल", nosup:"इस ब्राउज़र में नहीं चलता (Chrome · Edge · Samsung Internet इस्तेमाल करें)", off:"बंद", wait:"अब बोलिए", helpT:"ऐसे बोलिए",
  h:["पहले बुलाइए। Jey रुककर जवाब देगा और इंतज़ार करेगा","अगला वाक्य","पिछला वाक्य","यही वाक्य एक बार और","रोकें (그만 · 정지)","अभी स्क्रीन पर दिख रही जगह से चलाएँ","जहाँ रुका था वहीं से चलाएँ","इस पाठ के पहले वाक्य से","अगला पाठ","पिछला पाठ"],
  helpP:"“코!끼!리!야! 다음” की तरह एक साथ भी बोल सकते हैं। 🎧 ईयरफ़ोन से बेहतर सुनता है।",
  askT:"आवाज़ कमांड चालू करें?", askL:"पाठ चलते समय “호!경!아!” कहकर बुलाइए, Jey रुककर जवाब देगा। फिर “다음”, “이전”, “다시” या “멈춰” कहें तो हाथ लगाए बिना आगे बढ़ सकते हैं। कमांड कोरियाई शब्द हैं, इसलिए यह बोलने का अभ्यास भी है।",
  li:["माइक <b>सिर्फ़ ऐप खुला रहने तक</b> सुनता है। बंद करते ही रुक जाता है।","बोली को लिखावट में बदलने के लिए आवाज़ <b>ब्राउज़र कंपनी (Chrome में Google)</b> को भेजी जाती है। ऐप कोई रिकॉर्डिंग नहीं रखता।","ऐप की अपनी आवाज़ को कमांड समझ सकता है। <b>ईयरफ़ोन</b> से सही चलता है।","iPhone / iPad (Safari) पर अभी ठीक से न चले ऐसा हो सकता है।"],
  nx:"इसके बाद ब्राउज़र माइक की अनुमति माँगेगा।", later:"बाद में", on:"चालू करें", ok:"ठीक है", nomic:"यहाँ माइक इस्तेमाल नहीं हो सकता, इसलिए आवाज़ कमांड बंद है।"},
 my: {nm:"အသံဖြင့် ညွှန်ကြားချက်", trial:"စမ်းသပ်", nosup:"ဤဘရောက်ဇာတွင် မရပါ (Chrome · Edge · Samsung Internet သုံးပါ)", off:"ပိတ်", wait:"ပြောပါ", helpT:"ဤသို့ ပြောပါ",
  h:["အရင်ခေါ်ပါ။ Jey ရပ်ပြီး ဖြေကာ စောင့်မည်","နောက်စာကြောင်း","ရှေ့စာကြောင်း","ဒီစာကြောင်း နောက်တစ်ခါ","ရပ်ရန် (그만 · 정지)","ယခု မျက်နှာပြင်ပေါ်ရှိ နေရာမှ ဖွင့်ရန်","ရပ်ခဲ့သည့်နေရာမှ ဆက်ရန်","ဤသင်ခန်းစာ၏ ပထမဆုံးစာကြောင်းမှ","နောက်သင်ခန်းစာ","ရှေ့သင်ခန်းစာ"],
  helpP:"“코!끼!리!야! 다음” ကဲ့သို့ တစ်ခါတည်း ပြောလည်း ရသည်။ 🎧 နားကြပ်သုံးလျှင် ပိုကြားသည်။",
  askT:"အသံဖြင့် ညွှန်ကြားချက် ဖွင့်မလား?", askL:"သင်ခန်းစာ ဖွင့်နေစဉ် “호!경!아!” ဟု ခေါ်လျှင် Jey ရပ်ပြီး ဖြေမည်။ ထို့နောက် “다음”, “이전”, “다시” သို့မဟုတ် “멈춰” ဟုပြောလျှင် လက်မသုံးဘဲ ထိန်းနိုင်သည်။ ညွှန်ကြားချက်များမှာ ကိုရီးယားစကားလုံးဖြစ်၍ စကားပြောလေ့ကျင့်မှုလည်း ဖြစ်သည်။",
  li:["မိုက်သည် <b>ဤအက်ပ် ဖွင့်ထားစဉ်သာ</b> နားထောင်သည်။ ပိတ်လျှင် ချက်ချင်းရပ်သည်။","စကားကို စာအဖြစ်ပြောင်းရန် အသံကို <b>ဘရောက်ဇာ ကုမ္ပဏီ (Chrome ဆိုလျှင် Google)</b> သို့ ပို့သည်။ အက်ပ်က အသံသွင်းချက် မသိမ်းပါ။","အက်ပ်၏ ကိုယ်ပိုင်အသံကို ညွှန်ကြားချက်ဟု ထင်နိုင်သည်။ <b>နားကြပ်</b>သုံးလျှင် ပိုမှန်သည်။","iPhone / iPad (Safari) တွင် မကောင်းသေးနိုင်ပါ။"],
  nx:"ထို့နောက် ဘရောက်ဇာက မိုက်ခွင့်ပြုရန် မေးမည်။", later:"နောက်မှ", on:"ဖွင့်မည်", ok:"OK", nomic:"ဤနေရာတွင် မိုက်မသုံးနိုင်၍ အသံညွှန်ကြားချက် ပိတ်ထားသည်။"},
 lo: {nm:"ຄຳສັ່ງດ້ວຍສຽງ", trial:"ທົດລອງ", nosup:"ບຣາວເຊີນີ້ໃຊ້ບໍ່ໄດ້ (ໃຊ້ Chrome · Edge · Samsung Internet)", off:"ປິດ", wait:"ເວົ້າໄດ້ເລີຍ", helpT:"ເວົ້າແບບນີ້",
  h:["ເອີ້ນກ່ອນ. ຊ້າງນ້ອຍຈະຢຸດ, ຕອບ ແລ້ວລໍຖ້າ","ປະໂຫຍກຕໍ່ໄປ","ປະໂຫຍກກ່ອນ","ປະໂຫຍກນີ້ອີກເທື່ອໜຶ່ງ","ຢຸດ (그만 · 정지)","ຫຼິ້ນຈາກບ່ອນທີ່ເຫັນໃນໜ້າຈໍຕອນນີ້","ຫຼິ້ນຕໍ່ຈາກບ່ອນທີ່ຢຸດ","ຈາກປະໂຫຍກທຳອິດຂອງບົດນີ້","ບົດຕໍ່ໄປ","ບົດກ່ອນ"],
  helpP:"ເວົ້າເທື່ອດຽວກໍໄດ້ ເຊັ່ນ “코!끼!리!야! 다음”. 🎧 ໃສ່ຫູຟັງຈະໄດ້ຍິນຊັດກວ່າ.",
  askT:"ເປີດຄຳສັ່ງດ້ວຍສຽງບໍ?", askL:"ຕອນບົດຮຽນກຳລັງຫຼິ້ນ ໃຫ້ເອີ້ນ “호!경!아!” ແລ້ວຊ້າງນ້ອຍຈະຢຸດ ແລະຕອບ. ຈາກນັ້ນເວົ້າ “다음”, “이전”, “다시” ຫຼື “멈춰” ກໍຄວບຄຸມໄດ້ໂດຍບໍ່ໃຊ້ມື. ຄຳສັ່ງເປັນຄຳເກົາຫຼີ ຈຶ່ງເປັນການຝຶກເວົ້ານຳ.",
  li:["ໄມຟັງ <b>ສະເພາະຕອນເປີດແອັບນີ້</b>. ປິດແລ້ວຢຸດທັນທີ.","ເພື່ອປ່ຽນສຽງເປັນຕົວໜັງສື ສຽງຈະຖືກສົ່ງໄປ <b>ບໍລິສັດບຣາວເຊີ (Chrome ແມ່ນ Google)</b>. ແອັບບໍ່ເກັບການບັນທຶກ.","ອາດຟັງສຽງຂອງແອັບເອງເປັນຄຳສັ່ງ. ໃຊ້ <b>ຫູຟັງ</b> ຈະຖືກຕ້ອງກວ່າ.","ໃນ iPhone / iPad (Safari) ອາດຍັງໃຊ້ບໍ່ດີ."],
  nx:"ຕໍ່ໄປ ບຣາວເຊີຈະຖາມອະນຸຍາດໄມ.", later:"ໄວ້ກ່ອນ", on:"ເປີດ", ok:"ຕົກລົງ", nomic:"ໃຊ້ໄມບ່ອນນີ້ບໍ່ໄດ້ ຈຶ່ງປິດຄຳສັ່ງດ້ວຍສຽງ."}
};
const X = VT[LG] || VT.en;
/* v1.134.0 RYU 2026-12-10 (= SpeakWorld v1.127.0): 중지 (full stop) + screens 문장 · 단어 · 퀴즈 · 홈 · 설정 · 찾기. Their list lines: [중지, 홈, 설정, 찾기]
   and the two group names; 문장 · 단어 · 퀴즈 take the mode buttons' own words */
const VT2 = {ko: [["재생을 완전히 멈춤", "첫 화면", "학습 설정 (한 번 더 = 닫기)", "찾기"], ["재생", "화면"]], en: [["Stop playing completely", "Home screen", "Study settings (say again = close)", "Search · Translate"], ["Playback", "Screens"]],
 zh: [["完全停止播放", "首页", "学习设置（再说一次 = 关闭）", "查找 · 翻译"], ["播放", "画面"]],
 vi: [["Dừng hẳn việc phát", "Màn hình đầu", "Cài đặt học (nói lại = đóng)", "Tìm · Dịch"], ["Phát", "Màn hình"]],
 uz: [["Ijroni butunlay toʻxtatish", "Bosh ekran", "Oʻqish sozlamalari (yana = yopish)", "Qidirish · Tarjima"], ["Ijro", "Ekranlar"]],
 bn: [["বাজানো পুরোপুরি বন্ধ", "শুরুর পাতা", "শেখার সেটিংস (আবার বললে বন্ধ)", "খোঁজা · অনুবাদ"], ["বাজানো", "পাতা"]],
 mn: [["Тоглуулахыг бүрэн зогсоох", "Нүүр хуудас", "Суралцах тохиргоо (дахин = хаах)", "Хайх · Орчуулах"], ["Тоглуулах", "Дэлгэц"]],
 ne: [["बजाउन पूरै बन्द", "सुरुको पृष्ठ", "सिकाइ सेटिङ (फेरि भने बन्द)", "खोज · अनुवाद"], ["बजाउने", "पृष्ठ"]],
 hi: [["चलाना पूरी तरह बंद", "शुरुआती पेज", "सीखने की सेटिंग (फिर कहें = बंद)", "खोज · अनुवाद"], ["चलाना", "पेज"]],
 my: [["ဖွင့်ခြင်းကို လုံးဝရပ်", "ပင်မစာမျက်နှာ", "လေ့လာမှု ဆက်တင် (ထပ်ပြော = ပိတ်)", "ရှာ · ဘာသာပြန်"], ["ဖွင့်ခြင်း", "စာမျက်နှာ"]],
 lo: [["ຢຸດການຫຼິ້ນທັງໝົດ", "ໜ້າທຳອິດ", "ຕັ້ງຄ່າການຮຽນ (ເວົ້າອີກ = ປິດ)", "ຊອກ · ແປ"], ["ຫຼິ້ນ", "ໜ້າຈໍ"]]};
const X2 = VT2[LG] || VT2.en;
/* v1.135.0 RYU 2026-12-10 ("모두 넣어줘"): group 설정 — 빠르게·느리게, 한 번…다섯 번, 뜻, 크게·작게 */
const VT3 = {ko: ["설정", ["배속 한 단계", "반복 횟수 (“무한” = ∞)", "이 문장 뜻 한 번", "글자 크기 한 단계"]], en: ["Settings", ["Speed one step", "Repeat count (“무한” = ∞)", "Meaning of this sentence once", "Text size one step"]],
 zh: ["设置", ["语速调一档", "重复次数（“무한” = ∞）", "这一句的意思说一次", "字体大小调一档"]],
 vi: ["Cài đặt", ["Tốc độ một nấc", "Số lần lặp (“무한” = ∞)", "Nghĩa của câu này một lần", "Cỡ chữ một nấc"]],
 uz: ["Sozlamalar", ["Tezlik bir pogʻona", "Takrorlar soni (“무한” = ∞)", "Shu gapning maʼnosi bir marta", "Matn oʻlchami bir pogʻona"]],
 bn: ["সেটিংস", ["গতি এক ধাপ", "কতবার বাজবে (“무한” = ∞)", "এই বাক্যের অর্থ একবার", "লেখার আকার এক ধাপ"]],
 mn: ["Тохиргоо", ["Хурд нэг шат", "Давтах тоо (“무한” = ∞)", "Энэ өгүүлбэрийн утга нэг удаа", "Үсгийн хэмжээ нэг шат"]],
 ne: ["सेटिङ", ["गति एक तह", "दोहोर्याउने पटक (“무한” = ∞)", "यो वाक्यको अर्थ एक पटक", "अक्षरको आकार एक तह"]],
 hi: ["सेटिंग", ["गति एक कदम", "दोहराने की गिनती (“무한” = ∞)", "इस वाक्य का अर्थ एक बार", "अक्षरों का आकार एक कदम"]],
 my: ["ဆက်တင်", ["အမြန်နှုန်း တစ်ဆင့်", "ထပ်ခါ အရေအတွက် (“무한” = ∞)", "ဒီစာကြောင်း၏ အဓိပ္ပာယ် တစ်ခါ", "စာလုံးအရွယ် တစ်ဆင့်"]],
 lo: ["ຕັ້ງຄ່າ", ["ຄວາມໄວ ໜຶ່ງຂັ້ນ", "ຈຳນວນເທື່ອຊ້ຳ (“무한” = ∞)", "ຄວາມໝາຍຂອງປະໂຫຍກນີ້ ໜຶ່ງເທື່ອ", "ຂະໜາດຕົວໜັງສື ໜຶ່ງຂັ້ນ"]]};
const X3 = VT3[LG] || VT3.en;
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const sget = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, sput = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };
const IMG = "img/intro/mascot.png";
const st = document.createElement("style"); st.textContent =
 '.vctag{display:inline-block;vertical-align:2px;margin-left:5px;font-size:11.5px;font-weight:700;line-height:1;padding:3px 7px;border-radius:99px;border:1px solid color-mix(in srgb,#E07A00 55%,transparent);color:#C76A00;background:transparent}' +
 'html.vcon #dock .dkbar{box-shadow:0 -6px 22px rgba(10,30,60,.10),0 0 0 2px color-mix(in srgb,' + RED + ' 45%,transparent)}' +
 '#vcpill{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--vcb,70px) + 10px);z-index:31;align-items:center;gap:8px;padding:5px 6px 5px 5px;border-radius:999px;background:var(--sheet);color:var(--ink);border:1.5px solid color-mix(in srgb,' + RED + ' 45%,var(--line));box-shadow:0 8px 24px rgba(10,30,60,.18);white-space:nowrap;font-size:13px;max-width:calc(100vw - 24px);box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
 'html.vcon.dkon:not(.introon):not(.introwait):not(.lsetson) #vcpill{display:flex}' +
 '#vcpill .vci{width:28px;height:28px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:color-mix(in srgb,' + RED + ' 13%,transparent);color:' + RED + ';font-weight:800;font-size:15px}#vcpill .vci svg{width:15px;height:15px}' +
 '#vcpill.live .vci{animation:vcpulse 1.6s ease-in-out infinite}@keyframes vcpulse{50%{box-shadow:0 0 0 5px color-mix(in srgb,' + RED + ' 16%,transparent)}}' +
 '#vcpill .vct{overflow:hidden;text-overflow:ellipsis;min-width:0}#vcpill .vct b{font-weight:700}#vcpill .vct small{color:var(--muted);font-size:12.5px;margin-left:5px}' +
 '#vcpill .vcoff{flex:none;height:28px;padding:0 11px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--ink);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer}' +
 '#vcpill.ok{border-color:color-mix(in srgb,#1F9D55 55%,var(--line))}#vcpill.ok .vci{background:color-mix(in srgb,#1F9D55 15%,transparent);color:#1F9D55;animation:none}#vcpill.ok .vct b{color:#1F9D55}' +
 '#vcpill.wait{border-color:color-mix(in srgb,var(--accent) 55%,var(--line))}#vcpill.wait .vci{background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent)}' +
 '#vchelp{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--vcb,70px) + 58px);z-index:32;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - var(--vcb,70px) - 80px);overflow:auto;box-sizing:border-box;background:var(--sheet);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 40px rgba(10,30,60,.22);padding:12px 16px 10px;font-size:14px}' +
 '#vchelp .h{display:flex;align-items:center;gap:7px;margin-bottom:6px;font-weight:700;font-size:15.5px}#vchelp .h svg{width:17px;height:17px;color:' + RED + '}' +
 '#vchelp{max-height:calc(100vh - var(--vcb,70px) - 74px);overflow:auto;overscroll-behavior:contain}#vchelp .g{margin:10px 0 2px;font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.04em}' +
 '@media (min-width:700px){#vchelp{width:min(640px,calc(100vw - 32px))}#vchelp .cols{display:grid;grid-template-columns:1.15fr 1fr;gap:0 22px}}' +
 '#vchelp .r{display:flex;gap:10px;padding:6px 0;border-top:1px dashed var(--line);color:var(--muted)}#vchelp .r b{min-width:84px;flex:none;color:var(--accent)}#vchelp p{margin:7px 0 0;font-size:12.5px;color:var(--muted)}#vchelp p.hd{font-style:italic}' +
 '#vcdim{position:fixed;inset:0;z-index:29;background:rgba(10,20,40,.32);opacity:0;pointer-events:none;transition:opacity .25s}html.vcwait #vcdim{opacity:1}html[data-theme=dark] #vcdim{background:rgba(0,0,0,.5)}@media (prefers-color-scheme:dark){html:not([data-theme=light]) #vcdim{background:rgba(0,0,0,.5)}}' +
 '#vcmas{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(var(--vcb,70px) + 52px);z-index:33;width:76px;pointer-events:none;animation:vcin .25s ease-out both}@keyframes vcin{from{opacity:0;translate:0 24px}}' +
 '#vcmas.out{animation:vcout .3s ease-in both}@keyframes vcout{to{opacity:0;translate:0 24px}}' +
 '#vcmas img{width:76px;height:auto;display:block;filter:drop-shadow(0 6px 10px rgba(10,30,60,.25));transform-origin:50% 100%}#vcmas img.hop{animation:vcjump .75s ease-out}' +
 '@keyframes vcjump{0%{transform:none}20%{transform:translateY(4%) scale(1.06,.92)}45%{transform:translateY(-30%) scale(.95,1.06)}70%{transform:translateY(0) scale(1.05,.95)}85%{transform:translateY(-6%)}100%{transform:none}}' +
 'html.vcwait #vcmas img:not(.hop){animation:vcglow 1.6s ease-in-out infinite}@keyframes vcglow{50%{filter:drop-shadow(0 0 14px rgba(255,214,90,.9)) drop-shadow(0 6px 10px rgba(10,30,60,.25))}}' +
 '#vcmas .bb{position:absolute;right:70px;bottom:78px;background:var(--sheet);color:var(--ink);border:1.5px solid var(--accent);border-radius:16px 16px 4px 16px;padding:7px 12px;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 6px 18px rgba(10,30,60,.16)}' +
 '.vcask{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center}.vcask .bg{position:absolute;inset:0;background:rgba(10,20,40,.45)}' +
 '.vcask .bx{position:relative;width:min(400px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:var(--sheet);color:var(--ink);border-radius:22px;padding:20px 20px 16px;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
 '.vcask .ic{width:48px;height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,' + RED + ' 12%,transparent);color:' + RED + ';margin-bottom:10px}.vcask .ic svg{width:26px;height:26px}' +
 '.vcask h3{margin:0 0 6px;font-size:19px}.vcask .ld{margin:0 0 8px;font-size:14.5px;line-height:1.5}.vcask ul{margin:0;padding:0 0 0 18px;font-size:13.5px;line-height:1.5;color:var(--muted)}.vcask li{margin:3px 0}.vcask li b{color:var(--ink)}' +
 '.vcask .nx{font-size:12.5px;color:var(--muted);margin:10px 0;text-align:center}.vcask .bt{display:flex;gap:10px}.vcask .bt button{flex:1;height:46px;border-radius:14px;font:inherit;font-size:16px;font-weight:700;background:transparent;cursor:pointer}' +
 '.vcask .no{border:1px solid var(--line);color:var(--muted)}.vcask .yes{border:2px solid var(--accent);color:var(--accent)}' +
 '#lsets .row.vcrow .lab small.vcno,#intro .row.vcrow .lab small.vcno{color:' + RED + '}' +
 /* the playing line's 🔊 = small 제이, hopping onto each new line it follows (only while 음성 명령 is on) */
 'html.vcon #view .now>.spk{position:relative;overflow:visible!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}' +
 'html.vcon #view .now>.spk>*{opacity:0}' +
 'html.vcon #view .now>.spk::after{content:"";position:absolute;left:-14%;right:-14%;top:-48%;bottom:-6%;background:url(' + IMG + ') center bottom/contain no-repeat;transform-origin:50% 100%;animation:vchop .7s ease-out both;filter:drop-shadow(0 3px 4px rgba(10,30,60,.22));pointer-events:none}' +
 '@keyframes vchop{0%{transform:translateY(-70%) scale(.85,1.1);opacity:.2}45%{transform:translateY(0) scale(1.12,.86);opacity:1}65%{transform:translateY(-14%) scale(.96,1.05)}85%{transform:translateY(0) scale(1.04,.96)}100%{transform:none}}';
document.head.appendChild(st);
/* the pill, list and 제이 stand on the dock's real top edge */
setInterval(() => { if (!H.classList.contains("vcon")) return; const d = document.querySelector("#dock .dkbar"); if (!d || !d.offsetParent) return; const k = parseFloat(getComputedStyle(H).zoom) || 1, v = Math.max(0, Math.round(innerHeight - d.getBoundingClientRect().top / k)) + "px"; if (H.style.getPropertyValue("--vcb") !== v) H.style.setProperty("--vcb", v); }, 300);
/* the last way of listening (one line / 묶음 / 연속), for 시작 */
const mdOf = () => P.mode === "single" ? "one" : P.chain ? "chain" : "bundle";   /* HotelEng: P.mode single / seq, P.chain set by playEls */
let lastMd = "one"; setInterval(() => { if (P.mode) lastMd = mdOf(); }, 400);
let noPhr = false, recT = 0, resT = 0, on = false, rec = null, live = false, ends = [], waitT = 0, wasPlay = false, mas = null, okT = 0, sess = 0;
const dim = document.createElement("div"); dim.id = "vcdim"; document.body.appendChild(dim);
const pill = document.createElement("div"); pill.id = "vcpill"; pill.setAttribute("role", "status"); document.body.appendChild(pill);
const IDLE = '<b lang="ko">“호!경!아!”</b><small lang="ko">→ 다음 · 이전 · 다시 · 멈춰</small>';
const pset = (cls, ico, html) => { pill.className = (live ? "live " : "") + cls; pill.innerHTML = '<span class="vci">' + ico + '</span><span class="vct">' + html + '</span><button type="button" class="vcoff">' + esc(X.off) + '</button>'; };
const idle = () => { if (waitT) return; pset("", MIC, IDLE); };
const flash = t => { clearTimeout(okT); pset("ok", "✓", '<b lang="ko">“' + t + '”</b>'); okT = setTimeout(idle, 1600); };
pill.addEventListener("click", e => { if (e.target.closest(".vcoff")){ setOn(false); return; } const hp = document.getElementById("vchelp"); if (hp){ hp.remove(); return; }
 const W = ["호!경!아!", "다음", "이전", "다시", "멈춰", "시작", "계속", "처음", "건너", "돌아"], row = (w, t) => '<div class="r"><b lang="ko">“' + w + '”</b><span>' + esc(t) + '</span></div>';
 const ml = (m, f) => { const b = document.querySelector('.seg button[data-mode="' + m + '"] .ll'); return (b && b.textContent.trim()) || f; };
 const d = document.createElement("div"); d.id = "vchelp"; d.innerHTML = '<div class="h">' + MIC + esc(X.helpT) + ' <span class="vctag">' + esc(X.trial) + '</span></div>' +
  row(W[0], X.h[0]) + '<div class="cols"><div><div class="g">' + esc(X2[1][0]) + '</div>' + [1, 2, 3, 4, 6].map(i => row(W[i], X.h[i])).join("") + row("중지", X2[0][0]) + [5, 7, 8, 9].map(i => row(W[i], X.h[i])).join("") + '</div>' +
  '<div><div class="g">' + esc(X2[1][1]) + '</div>' + row("문장", ml("learn", "Sentences")) + row("단어", ml("cards", "Words")) + row("퀴즈", ml("quiz", "Quiz")) + row("홈", X2[0][1]) + row("설정", X2[0][2]) + row("찾기", X2[0][3]) + '<div class="g">' + esc(X3[0]) + '</div>' + row("빠르게 · 느리게", X3[1][0]) + row("한 번 … 다섯 번", X3[1][1]) + row("뜻", X3[1][2]) + row("크게 · 작게", X3[1][3]) + '</div></div>' + '<p>' + esc(X.helpP) + '</p>' + (HEARD.length ? '<p class="hd">🎙 ' + HEARD.map(x => '“' + esc(x) + '”').join(" · ") + '</p>' : '');
 d.addEventListener("click", () => d.remove()); document.body.appendChild(d); });
/* commands (Korean; a few English-sounding words as the Korean recogniser writes them) */
/* v1.132.4 RYU 2026-12-09 (= SpeakWorld v1.117.8): 다음 묶음 / 이전 묶음 → 건너 / 돌아 ("다음 묶음" ran 다음 at once: words act while still being said);
   처음 = the first sentence of this lesson, the way of listening kept (like 시작) */
const CMD = [["nb", /^(건너|건너가|건너뛰어|건너뛰기|건너요)$/], ["pb", /^(돌아|돌아가|돌아가기|돌아와)$/], ["first", /^(처음|처음부터|맨처음|첨)$/], ["next", /^(다음|다음거|다음문장|넘겨|넘어가|넥스트|next)$/], ["prev", /^(이전|이전거|이전문장|앞에|앞으로|뒤로|전|백|back)$/],
 ["again", /^(다시|다시해|한번더|또|다시듣기|반복|어게인|again)$/], ["stop", /^(멈춰|멈춤|그만|정지|스톱|stop|잠깐|잠깐만)$/], ["start", /^(시작|시작해|여기부터|여기서부터|스타트|start)$/], ["go", /^(계속|재생|플레이|play|계속해)$/],
 /* v1.134.0 RYU 2026-12-10: 중지 = full stop (멈춰 only pauses) + screens */
 ["halt", /^(중지|중지해|완전정지|끝|끝내|끝내기|종료)$/], ["m_learn", /^(문장|문장연습|문장으로|문장연습으로|문장화면)$/], ["m_cards", /^(단어|단어카드|단어로|단어카드로|단어화면|카드)$/], ["m_quiz", /^(퀴즈|확인퀴즈|퀴즈로|퀴즈화면|문제)$/],
 ["home", /^(홈|홈으로|홈화면|인트로|처음화면|첫화면)$/], ["sets", /^(설정|학습설정|설정화면|세팅|옵션)$/], ["srch", /^(찾기|번역|검색|찾기화면|번역화면|찾아|찾아줘)$/],
 /* v1.135.0 RYU 2026-12-10 ("모두 넣어줘", = SpeakWorld v1.128.0): 빠르게/느리게 (speed one step), 한 번…다섯 번/무한 (count), 뜻 (the line's meaning once), 크게/작게 (text size) */
 ["fast", /^(빠르게|빨리|더빨리|더빠르게|빠르게해)$/], ["slow", /^(느리게|천천히|더천천히|더느리게|느리게해)$/], ["mean", /^(뜻|뜻은|뜻이뭐야|무슨뜻|무슨뜻이야|뜻알려)$/], ["big", /^(크게|더크게|글자크게|글씨크게)$/], ["small", /^(작게|더작게|글자작게|글씨작게)$/],
 ["r1", /^(한번|1번|일번|한번만|1회|일회)$/], ["r2", /^(두번|2번|2회|이회)$/], ["r3", /^(세번|3번|삼번|3회|삼회)$/], ["r4", /^(네번|4번|사번|4회|사회)$/], ["r5", /^(다섯번|5번|오번|5회|오회)$/], ["r0", /^(무한|무한반복|무한대|끝없이|계속반복)$/]];
const LAB = {nb: "건너", pb: "돌아", first: "처음", next: "다음", prev: "이전", again: "다시", stop: "멈춰", go: "계속", start: "시작", halt: "중지", m_learn: "문장", m_cards: "단어", m_quiz: "퀴즈", home: "홈", sets: "설정", srch: "찾기", fast: "빠르게", slow: "느리게", mean: "뜻", big: "크게", small: "작게", r1: "한 번", r2: "두 번", r3: "세 번", r4: "네 번", r5: "다섯 번", r0: "무한"};
/* RYU: "제이야". The recogniser may write it 제이야 / 제이 야 / J야 / 재이야 / 제이아 */
/* v1.132.2 RYU 2026-12-09 (= SpeakWorld v1.117.5, "특히 제이는 반응을 안 해"): the name is found more loosely. The recogniser often writes a short
   name a little wrong (재이야, 제이 아, 제야, J야 …), so the words are also compared sound by sound (자모): two syllables in a row within one sound
   of 제·이, followed by a calling ending (아/야), a command or nothing; every alternative is checked; Chrome 140+ is told to expect the name
   (SpeechRecognitionPhrase, dropped on "phrases-not-supported"); a fresh listening session every ~25 s at a quiet moment (long Chrome sessions
   drift while they write down the lesson's own sound); the command list shows what was heard lately. */
const WAKE = /(호경|호겸|호견|후경|호결|호교|hokyung|hogyeong)\s?(아|야|이야)/i, VOC = /^[아야]/;   /* HotelEng: 호경아 (the ending is required: 호경 alone is too short) */
const jm = c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? null : [Math.floor(k / 588), Math.floor(k % 588 / 28), k % 28]; }, WJ = ["호", "경"].map(jm), WN = WJ.length;
function wk(t){ const w = t.match(WAKE); if (w) return t.indexOf(w[0]) + w[0].length;
 const H = []; for (let i = 0; i < t.length; i++){ const j = jm(t[i]); if (j) H.push([j, i]); }
 for (let i = 0; i + WN - 1 < H.length; i++){ if (H[i + WN - 1][1] - H[i][1] > 2 * (WN - 1)) continue; let d = 0, d2 = 0; for (let q = 0; q < WN; q++){ let e = 0; for (let r = 0; r < 3; r++) if (H[i + q][0][r] !== WJ[q][r]) e++; d += e; if (e > 1) d2 = 1; }
  if (d > 1 || d2) continue;   /* HotelEng: two syllables (like Jey's 제이) = one jamo off at most */ const L1 = H[i + WN - 1][1], nx = H[i + WN] && H[i + WN][1] === L1 + 1 ? t[H[i + WN][1]] : "", voc = VOC.test(nx), e = L1 + 1 + (voc ? 1 : 0), tail = t.slice(e).trim();
  const ws = tail.split(/\s+/), cmd = !tail || !!find(ws.slice(0, 2).join(""), false) || !!find(ws[0], false); if (voc || cmd) return e; }
 return -1; }
const HEARD = [];
const norm = s => s.toLowerCase().replace(/[\s.,!?~·'"]/g, "").replace(/(요|해줘|해주세요|해요|주세요)$/, "");
const find = (s, loose) => { const n = norm(s); for (const [k, re] of CMD) if (re.test(n)) return k;
 if (loose) for (const [k, re] of CMD){ const w = re.source.slice(2, -2).split("|"); if (w.some(x => x.length > 1 && n.includes(x))) return k; } return null; };
const inView = el => { if (!el || !el.isConnected || !el.offsetParent) return false; const r = el.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 60; };
const S = () => (window.HE && window.HE.S) || {};
/* the lines (or cards) 묶음 재생 would play, in order (= core play queue()) */
function items(){ if (S().mode === "cards") return [...document.querySelectorAll("#view .wcard")];
 const lis = document.querySelector("#view .dlg.lis"); return [...document.querySelectorAll(lis ? "#view .dlg.lis [data-say]" : "#view [data-say]")].filter(el => lis || !el.closest(".dlg")); }
function topItem(its){ const sk = document.getElementById("stick"), T = sk && !sk.hidden ? Math.max(0, sk.getBoundingClientRect().bottom) : 0;
 const R = el => el.offsetParent ? el.getBoundingClientRect() : null;
 let j = its.findIndex(el => { const r = R(el); return r && r.top >= T - 8 && r.top < innerHeight * .75; });   // the first one that starts on screen
 if (j < 0) j = its.findIndex(el => { const r = R(el); return r && r.bottom > T + 24 && r.top < innerHeight * .75; });   // else one cut at the top
 return its[Math.max(0, j)]; }
let fMd = null, qf = 0;
function run(k){
 /* v1.134.0: screen commands first leave whatever covers the page (settings sheet, intro, Search · Translate) */
 if (k === "sets"){ if (H.classList.contains("lsetson")){ window.LSETS && LSETS.close(); } else { if (P.mode && !P.paused) PL.togglePause(); window.LSETS && LSETS.open(); } flash(LAB[k]); return; }
 if (k === "halt" || k === "home" || k === "srch" || /^m_/.test(k)){ if (H.classList.contains("lsetson") && window.LSETS) LSETS.close(); try { if (P.mode) PL.stopPlay(); } catch (e) {}
  const intro = H.classList.contains("introon"), leave = () => { if (intro && window.HE && HE.introClose) HE.introClose(); };
  if (k === "home"){ if (!intro){ const h = document.querySelector("#dock .dkhome"); if (h) h.click(); else if (window.HE && HE.intro) HE.intro(); } }
  else if (k === "srch"){ leave(); setTimeout(() => { const q = document.querySelector("#dock .dksrch") || document.getElementById("stickQ"); if (q) q.click(); }, intro ? 900 : 0); }
  else if (k !== "halt"){ const m = k.slice(2); leave(); setTimeout(() => { if (H.classList.contains("xlon") && window.APP_LEAVE) APP_LEAVE(); const b = document.querySelector('.seg button[data-mode="' + m + '"]'); if (b && S().mode !== m) b.click(); }, intro ? 400 : 0); }
  flash(LAB[k]); return; }
 /* v1.135.0: settings by voice (playback goes on); the flash shows the new value */
 const sel = (id, f) => { const r = document.getElementById(id); if (!r) return ""; const i = f(r); if (i >= 0 && i < r.options.length && i !== r.selectedIndex){ r.selectedIndex = i; r.dispatchEvent(new Event("change", {bubbles: true})); } return r.options[r.selectedIndex].textContent.replace(/\s/g, ""); };
 if (k === "fast" || k === "slow"){ const v = sel("rateSel", r => r.selectedIndex + (k === "fast" ? 1 : -1)); flash(LAB[k] + " " + v); return; }
 if (/^r[0-5]$/.test(k)){ sel("repSel", r => [...r.options].findIndex(o => o.value === k.slice(1))); flash(LAB[k] + " 반복"); return; }
 if (k === "big" || k === "small"){ const v = window.HE && HE.fzStep ? HE.fzStep(k === "big" ? 1 : -1) : ""; flash(LAB[k] + (v ? " " + v : "")); return; }
 if (H.classList.contains("lsetson")) return;
 /* 뜻: the meaning (explanation language) of the line playing now, else of the line on top of the screen, said once; the lesson stops */
 if (k === "mean"){ let el = document.querySelector("#view .now"); if (!el){ const its = items(); el = its.length ? topItem(its) : null; }
  const lo = el && (el.dataset.lo || ((el.querySelector(".m") || {}).textContent || "").trim());   /* HotelEng: the Korean meaning is the line's .m */
  if (lo){ if (P.mode) PL.stopPlay(); PL.mark(el); PL.speakOne(lo, true).then(() => { if (!P.mode) PL.mark(null); }); } flash(LAB[k]); return; }
 if (k === "next" || k === "prev"){ if (P.mode){ if (P.paused) PL.togglePause(); PL.skipBy(k === "next" ? 1 : -1); } else { run("start"); return; } }
 else if (k === "again"){ if (!P.mode){ run("start"); return; }
  const cur = document.querySelector("#view .now");
  if (P.mode === "single"){ if (cur){ PL.stopPlay(); if (cur.classList.contains("wcard")) PL.playCard(cur); else PL.playSingle(cur); } }
  else if (cur){ P.jumpEl = cur; P.skip = 1; if (P.paused) PL.togglePause(); PL.quiet(); } }   // the list plays this line again from its start
 else if (k === "stop"){ if (P.mode && !P.paused) PL.togglePause(); }
 /* 계속: the paused line only while it is still on screen; after the page moved = 시작 (what is on screen now) */
 else if (k === "go"){ if (P.mode && inView(document.querySelector("#view .now"))){ if (P.paused) PL.togglePause(); } else { run("start"); return; } }
 /* 시작: from the line now at the top of the screen, the way the user was listening */
 else if (k === "start" || k === "first"){ const md = fMd || (P.mode ? mdOf() : k === "first" ? "one" : lastMd); fMd = null; /* v1.132.5 RYU: 처음 keeps 묶음/연속 only while one is playing */ if (P.mode) PL.stopPlay(); const its = items();
  if (!its.length){ if (document.querySelector("#ctlrep:not([hidden])")) PL.playBundle(false); }
  else { const el = k === "first" ? its[0] : topItem(its); if (md === "one"){ if (el.classList.contains("wcard")) PL.playCard(el); else PL.playSingle(el); } else PL.playBundle(md === "chain", el); } }
 else if (k === "nb" || k === "pb"){ /* v1.132.6 RYU: 건너/돌아 keep the way of listening (one line → first line of that 묶음 alone) */ const was = !!P.mode, md = was ? mdOf() : null; document.dispatchEvent(new KeyboardEvent("keydown", {key: k === "nb" ? "." : ",", code: k === "nb" ? "Period" : "Comma", bubbles: true, cancelable: true}));
  if (was) setTimeout(() => { if (P.mode) return; fMd = md; run("first"); }, 700); }
 if (!qf) flash(LAB[k]); }
/* 제이야 */
/* v1.132.1 RYU 2026-12-09 "말랑이와 제이는 좀 귀여운 목소리로": the answers are short recordings in the same cute child's voice as the intro greeting
   (img/vc/ans/*.mp3 = the app's own Korean clips, silence cut, pitched up ×1.26 with ffmpeg, like hi-ko.mp3); the device voice only if one fails */
const ANS = [["네!", "ne"], ["예!", "ye"], ["안녕하세요!", "annyeong"], ["말씀하세요!", "malsseum"], ["네, 말씀하세요!", "ne-malsseum"]]; let ansLast = "", ansA = null;
/* v1.132.8 RYU 2026-12-09 ("폰과 패드에서 한번도 재생하지 않은 상태에서 처음, 계속 등을 하면 … 소리가 안나"): phones and iPads let a sound element
   play only after a tap started it once; a spoken command is not a tap. While voice is on, any tap (also the one that turns voice on) starts the
   lesson player (core play v1.14 prime) and the answer player once with a silent clip; answers reuse one element. */
function ansEl(){ if (!ansA){ ansA = new Audio(); ansA.setAttribute("playsinline", ""); } return ansA; }
function prime(){ if (!on) return; try { PL.prime && PL.prime(); } catch (e) {} const a = ansEl(); if (!a._u){ a._u = 1; try { a.src = "img/vc/ans/ne.mp3"; a.volume = 0; const p = a.play(); if (p && p.then) p.then(() => { a.pause(); a.volume = 1; }, () => { a._u = 0; a.volume = 1; }); } catch (e) { a._u = 0; a.volume = 1; } }
 try { if (window.speechSynthesis && !prime.ss){ prime.ss = 1; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {} }
["touchend", "click", "keydown"].forEach(n => document.addEventListener(n, () => prime(), true));
function say(a){ try { ansEl(); ansA.pause(); ansA.volume = 1; ansA.src = "img/vc/ans/" + a[1] + ".mp3"; let fell = false; const fb = () => { if (!fell){ fell = true; tts(a[0]); } }; ansA.onerror = fb; const p = ansA.play(); if (p && p.catch) p.catch(fb); } catch (e) { tts(a[0]); } }
function tts(t){ try { if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().find(x => /^ko([-_]|$)/i.test(x.lang)); u.lang = "ko-KR"; if (v) u.voice = v; u.pitch = 1.7; u.rate = 1.08; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
function masOff(){ H.classList.remove("vcwait"); if (!mas) return; const m = mas; mas = null; m.classList.add("out"); setTimeout(() => m.remove(), 300); }
const resumes = k => k === "nb" || k === "pb" || k === "fast" || k === "slow" || k === "big" || k === "small" || /^r[0-5]$/.test(k);   // v1.134.0: every other command decides playback itself
function wake(cmd){ clearTimeout(waitT); waitT = 0;
 if (!mas) wasPlay = !!P.mode && !P.paused; if (P.mode && !P.paused) PL.togglePause();
 if (!mas){ mas = document.createElement("div"); mas.id = "vcmas"; mas.innerHTML = '<div class="bb" lang="ko"></div><img src="' + IMG + '" alt="">'; document.body.appendChild(mas); }
 const im = mas.querySelector("img"); im.classList.remove("hop"); void im.offsetWidth; im.classList.add("hop"); im.addEventListener("animationend", () => im.classList.remove("hop"), {once: true});
 if (cmd){ mas.querySelector(".bb").textContent = "네!"; setTimeout(() => { if (P.mode && P.paused && wasPlay && resumes(cmd)) PL.togglePause(); run(cmd); setTimeout(masOff, 900); }, 250); return; }
 H.classList.add("vcwait"); const c = ANS.filter(x => x[0] !== ansLast), a = c[Math.floor(Math.random() * c.length)]; ansLast = a[0]; mas.querySelector(".bb").textContent = a[0]; say(a);
 pill.className = "wait" + (live ? " live" : ""); pill.innerHTML = '<span class="vci">' + MIC + '</span><span class="vct"><b>' + esc(X.wait) + '</b><small lang="ko">다음 · 이전 · 다시 · 멈춰 · 시작</small></span><button type="button" class="vcoff">' + esc(X.off) + '</button>';
 waitT = setTimeout(() => { waitT = 0; masOff(); idle(); if (wasPlay && P.mode && P.paused) PL.togglePause(); }, 8000); }
function heard(t){ if (!t) return;
 const we = wk(t); if (we >= 0){ wake(find(t.slice(we), true)); return; }
 if (waitT){ const k = find(t, true); if (!k) return; clearTimeout(waitT); waitT = 0; if (wasPlay && P.mode && P.paused && resumes(k)) PL.togglePause(); run(k); setTimeout(masOff, 700); return; }
 const k = find(t, false); if (k) run(k); }
/* the recogniser: acts on the words while they are still being said (iPhone gives the final result 1–2 s late);
   a command counts only after "제이야" (the lesson's own Korean voice can not set one off) */
function start(){ if (!on || !SR || rec || document.hidden) return; sess++; const my = sess;
 try { rec = new SR(); rec.lang = "ko-KR"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 5; } catch (e) { rec = null; return; }
 if (!noPhr && window.SpeechRecognitionPhrase){ try { rec.phrases = [new SpeechRecognitionPhrase("호경아", 5), new SpeechRecognitionPhrase("호경", 4)].concat(["다음", "이전", "다시", "멈춰", "계속", "시작", "처음", "건너", "돌아", "중지", "문장", "단어", "퀴즈", "홈", "설정", "찾기", "빠르게", "느리게", "뜻", "크게", "작게", "한 번", "세 번", "무한"].map(x => new SpeechRecognitionPhrase(x, 2))); } catch (e) {} }
 rec.onstart = () => { live = true; stopAsk = 0; recT = resT = Date.now(); pill.classList.add("live"); };
 const hs = {}; rec.onresult = e => { if (my !== sess) return; resT = Date.now(); for (let i = e.resultIndex; i < e.results.length; i++){ const r = e.results[i], hh = hs[i] || (hs[i] = {}); if (hh.end) continue;
   let t = r[0].transcript.trim(); for (let a = 1; a < r.length; a++){ const x = (r[a].transcript || "").trim(); if (wk(t) < 0 && wk(x) >= 0) t = x; }
   if (r.isFinal && t){ HEARD.unshift(t); HEARD.length = Math.min(HEARD.length, 5); }
   const we = wk(t);
   if (we >= 0){ const rest = t.slice(we), k = find(rest, true); if (!hh.w){ hh.w = 1; if (k){ hh.end = 1; wake(k); } else wake(null); } else if (k && waitT){ hh.end = 1; heard(rest); } if (r.isFinal) hh.end = 1; continue; }
   if (waitT){ const k = find(t, true); if (k){ hh.end = 1; heard(t); } else if (r.isFinal) hh.end = 1; continue; }
   if (r.isFinal) hh.end = 1; } };
 rec.onerror = e => { if (e.error === "phrases-not-supported"){ noPhr = true; return; } if (e.error === "not-allowed" || e.error === "service-not-allowed"){ setOn(false); put(OK, null); alert0(X.nomic); } };
 const me = rec; rec.onend = () => { if (rec !== me) return; live = false; pill.classList.remove("live"); rec = null; if (!on) return; const n = Date.now(); ends = ends.filter(x => n - x < 10000); ends.push(n); setTimeout(start, ends.length > 6 ? 3000 : 80); };
 recS = Date.now(); try { rec.start(); } catch (e) { rec = null; } }
/* v1.132.5 RYU 2026-12-09 (SpeakWorld 5-07-05: after a long run of repeats it stopped hearing until voice was turned off and on): with lesson audio
   playing there was never a quiet moment, so the session was never renewed, and a session that hung (no start, no end after stop) stayed dead.
   Watchdog: renew at a quiet moment (see v1.132.7 below); restart hard if a session does not start in 6 s or end 3 s after stop;
   start one if none is running. Not on iPhone/iPad (each restart shows the mic banner there; iOS ends sessions itself). */
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); let recS = 0, stopAsk = 0;
const renew = hard => { const r = rec; if (!r) return; if (hard){ sess++; try { r.onend = null; r.abort(); } catch (e) {} rec = null; live = false; pill.classList.remove("live"); stopAsk = 0; setTimeout(start, 120); return; } stopAsk = Date.now(); try { r.stop(); } catch (e) { renew(true); } };
setInterval(() => { if (!on || document.hidden) return; const n = Date.now();
 if (!rec){ if (!ends.length || n - ends[ends.length - 1] > 3500) start(); return; }
 if (!live){ if (n - recS > 6000) renew(true); return; }
 if (stopAsk){ if (n - stopAsk > 3000) renew(true); return; }
 if (IOS || waitT || mas) return;
 if ((n - recT > 12000 && n - resT > 900) || n - recT > 25000) renew(false); }, 1000);
/* v1.132.7 RYU 2026-12-09 ("긴문장을 여러번 반복한 후에는 몇차례 불러야 듣는 경우", "40초 … 더 줄여보는 것", "긴문장은 반복시 약간 더 시간을"):
   renew at a quiet moment after 12 s (was 25) or anyway after 25 s (was 40); while voice is on, a line longer than 2.5 s gets
   0.4–1.2 s more between its repeats (core play v1.13 APP_XGAP) — room to call 제이야 and a quiet moment for the renew */
window.APP_XGAP = ms => on && ms > 2500 ? Math.min(1200, 400 + (ms - 2500) * .3) : 0;
function stop(){ sess++; if (rec){ try { rec.abort(); } catch (e) {} rec = null; } live = false; }
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
function alert0(t){ const d = document.createElement("div"); d.className = "vcask"; d.innerHTML = '<div class="bg"></div><div class="bx"><div class="ic">' + MIC + '</div><p class="ld">' + esc(t) + '</p><div class="bt"><button type="button" class="yes">' + esc(X.ok) + '</button></div></div>'; d.addEventListener("click", e => { if (e.target.closest(".yes,.bg")) d.remove(); }); document.body.appendChild(d); }
/* v1.133.2 RYU 2026-12-09 (iPad: no reaction while a sentence played at full volume, heard only after the volume halved): the sound session is
   "play-and-record" while voice is on (core vol v1.4 keeps it so), "playback" when off */
function asess(){ window.VC_REC = on; try { const a = navigator.audioSession; if (a) a.type = on ? "play-and-record" : "playback"; } catch (e) {} }
function setOn(v){ on = !!v && !!SR; asess(); if (on) prime(); sput(KEY, on ? "1" : null); H.classList.toggle("vcon", on); clearTimeout(waitT); waitT = 0; masOff(); const hp = document.getElementById("vchelp"); if (hp) hp.remove();
 if (on){ idle(); start(); } else stop();
 document.querySelectorAll("#lsets [data-vc],#intro [data-vc]").forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }); }
function ask(){ const d = document.createElement("div"); d.className = "vcask"; d.innerHTML = '<div class="bg"></div><div class="bx" role="dialog" aria-modal="true"><div class="ic">' + MIC + '</div><h3>' + esc(X.askT) + ' <span class="vctag">' + esc(X.trial) + '</span></h3>' +
  '<p class="ld">' + esc(X.askL) + '</p><ul>' + X.li.map(l => '<li>' + l + '</li>').join("") + '</ul>' +
  '<p class="nx">' + esc(X.nx) + '</p><div class="bt"><button type="button" class="no">' + esc(X.later) + '</button><button type="button" class="yes">' + esc(X.on) + '</button></div></div>';
 d.addEventListener("click", e => { if (e.target.closest(".no,.bg")){ d.remove(); return; } if (e.target.closest(".yes")){ d.remove(); put(OK, "1"); setOn(true); } });
 d.addEventListener("keydown", e => e.stopPropagation(), true); document.body.appendChild(d); const y = d.querySelector(".yes"); if (y) y.focus(); }
/* the row on the learning-setup card (intro and the ⚙ sheet redraw the card on each change, so it is put back each time), after 뜻 음성 */
const ROW = () => '<div class="row vcrow"><div class="lab">' + esc(X.nm) + '<span class="vctag">' + esc(X.trial) + '</span>' + (SR ? '<small lang="ko">“호!경!아!” → 다음 · 이전 · 다시 · 멈춰</small>' : '<small class="vcno">' + esc(X.nosup) + '</small>') + '</div><button type="button" class="sw' + (on ? " on" : "") + '" data-vc role="switch" aria-checked="' + on + '" aria-label="' + esc(X.nm) + '"' + (SR ? "" : " disabled") + '></button></div>';
new MutationObserver(() => { document.querySelectorAll("#lsets .passbody,#intro .pass .passbody").forEach(b => { if (b.querySelector(".vcrow")) return;
 const sy = b.querySelector(":scope>.syrow") || b.querySelector(":scope>.sample"); if (sy) sy.insertAdjacentHTML("beforebegin", ROW()); else b.insertAdjacentHTML("beforeend", ROW()); }); }).observe(document.body, {childList: true, subtree: true});
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("#lsets [data-vc],#intro [data-vc]"); if (!b) return; e.preventDefault(); e.stopPropagation(); if (!SR) return; if (on) setOn(false); else if (get(OK)) setOn(true); else ask(); }, true);
window.HE_VC = {on: () => on, set: setOn, heard, first: md => { fMd = md; qf = 1; try { run("first"); } finally { qf = 0; } }};
if (sget(KEY) && get(OK) && SR){ on = true; asess(); H.classList.add("vcon"); idle(); start(); document.addEventListener("pointerdown", () => { if (on && !rec) start(); }, {once: true}); } else idle();
})();

/* core ipin v1.0 (master: kor-app src/core/ipin.js). Shared by PhasaKAO and JeyCampus. = SpeakWorld v1.74.0 (RYU 2026-12-04): intro top band fixed while scrolling (CSS: core design §71) */
/* core ipin v1.0 (RYU 2026-12-04): the intro's top band (.tband) stays put while the intro scrolls. It becomes position:fixed (.pin, CSS core design §71). It moves out of the hero
   into an empty div.hero.tbhost just before it (the hero is its own stacking layer, which would keep the band under the first section that overlaps the photo;
   the host keeps the .hero rules for the band's text), and a spacer .tbsp of the same height and bottom margin keeps its place in the hero.
   --isb = the intro's scrollbar width so the band does not cover the scrollbar; .sc once scrolled */
(function(){
  const pin = () => { const I = document.getElementById("intro"); if (!I) return; const t = I.querySelector(".hero:not(.tbhost) > .tband"); if (!t) return; const H = t.parentNode;
    const sp = document.createElement("div"); sp.className = "tbsp"; sp.setAttribute("aria-hidden", "true"); sp.style.marginBottom = getComputedStyle(t).marginBottom;
    const host = document.createElement("div"); host.className = "hero tbhost";
    const fit = () => { sp.style.height = t.offsetHeight + "px"; I.style.setProperty("--isb", Math.max(0, I.offsetWidth - I.clientWidth) + "px"); };
    H.insertBefore(sp, t); H.parentNode.insertBefore(host, H); host.appendChild(t); t.classList.add("pin"); fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(t);
    t.classList.toggle("sc", I.scrollTop > 4);
    if (!I.dataset.pinsc){ I.dataset.pinsc = "1"; I.addEventListener("scroll", () => { const b = I.querySelector(".tband.pin"); if (b) b.classList.toggle("sc", I.scrollTop > 4); }, {passive: true}); } };
  new MutationObserver(pin).observe(document.body, {childList: true, subtree: true}); pin();
})();

/* core stick v1.1 (master: kor-app src/core/stick.js). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   The menu bar that stays at the top while reading down (design A, RYU 2026-11-24; first in the hotel English app v1.51).
   Needs in the page: #stick (hidden) > … #stickG (empty nav), #stickT, #stickQ, and the page menu .menubox > #groups, .search, #q.
   It takes over exactly when the page menu row reaches the bar's menu row, in both directions (JeyCampus v1.31.23, RYU),
   checked on scroll once per frame. A tap on the bar's menu presses the same button in the page menu.
   The look (position, size, colour, no blur on iPad) is each app's own CSS, because the apps zoom the page differently.
   Per-app values from window.APPCFG.stick (app-config.js):
     title()  text for the bar's lesson line (#stickT)       watch  ids of more elements whose change refreshes the bar
     strip    attributes removed from the copied buttons      stop   true = taps on the bar do not reach the page's click handlers */
(function(){
  if (window.__stick) return; window.__stick = 1;
  var C = (window.APPCFG && window.APPCFG.stick) || {}, $ = function(id){ return document.getElementById(id); };
  var st = $("stick"), mb = document.querySelector(".menubox"), sg = $("stickG"), g = $("groups");
  if (!st || !mb || !sg || !g) return;
  var sync = function(){
    sg.innerHTML = g.innerHTML;
    sg.querySelectorAll(".glide").forEach(function(x){ x.remove(); });
    (C.strip || []).forEach(function(a){ sg.querySelectorAll("[" + a + "]").forEach(function(b){ b.removeAttribute(a); }); });
    var t = $("stickT"); if (t && C.title) t.textContent = C.title();
    var on = sg.querySelector('[aria-pressed="true"]'); if (on && !st.hidden) on.scrollIntoView({block: "nearest", inline: "center"});
  };
  var T = 8, raf = 0;
  var check = function(){ raf = 0; var show = g.getBoundingClientRect().top <= T + 0.5; if (show === !st.hidden) return; st.hidden = !show;
    if (show){ sync(); var r = st.querySelector(".groups"); if (r){ var t = r.getBoundingClientRect().top; if (t > 0 && t < 80) T = t; } } };
  addEventListener("scroll", function(){ if (!raf) raf = requestAnimationFrame(check); }, {passive: true});
  addEventListener("resize", function(){ st.hidden = true; T = 8; check(); });
  check();
  var re = function(){ if (!st.hidden) sync(); };
  new MutationObserver(re).observe(g, {childList: true, subtree: true, attributes: true});
  (C.watch || []).forEach(function(id){ var e = $(id); if (e) new MutationObserver(re).observe(e, {childList: true, subtree: true, characterData: true}); });
  sg.addEventListener("click", function(e){ var t = e.target.closest(".group"); if (!t) return; if (C.stop) e.stopPropagation();
    var i = [].indexOf.call(sg.querySelectorAll(".group"), t), o = g.querySelectorAll(".group")[i]; if (o) o.click();
    /* v1.1 (RYU 2026-12-01): the search box now sits INSIDE the hero (overflow hidden); scrollIntoView also scrolled the hero itself,
       so the title went out of sight and the mascot rose behind the search box. Scroll only the window. */
    var sr = document.querySelector(".search"); if (sr) window.scrollTo(0, Math.max(0, sr.getBoundingClientRect().top + (window.scrollY || 0))); });
  /* v1.1: guard: the hero never keeps an inner scroll (a focus or find-in-page could scroll it too) */
  var hd = document.querySelector(".search"); hd = hd && hd.closest("header");
  if (hd) hd.addEventListener("scroll", function(){ if (hd.scrollTop || hd.scrollLeft){ hd.scrollTop = 0; hd.scrollLeft = 0; } }, {passive: true});
  var q = $("stickQ"); if (q) q.addEventListener("click", function(e){ if (C.stop) e.stopPropagation(); window.scrollTo(0, 0); $("q").focus(); });
})();

/* core menu v1.0 (master: kor-app src/core/menu.js). Shared by PhasaKAO, JeyCampus, PhasaLAO.
   Edit only this master, raise the version, then run  node tools/core-copy.js  to copy it to the other apps.
   Helpers for the sideways menu rows #groups, #subs and the sticky bar's #stickG, on a computer with a mouse only
   (hotel English app v1.55-v1.57, RYU 2026-11-24):
   - glide: a soft pill with a line under it slides along #groups / #stickG after the mouse;
   - arrows: a row that does not fit gets a round arrow button at the end that has more (wrapped in div.hs), and the
     mouse wheel moves the row sideways too.
   The look is each app's own CSS (.glide, .hs, .hsb). Per-app values from window.APPCFG.menu (app-config.js):
     follow  true = when the pressed menu button changes, the row scrolls just enough to show it
     stop    true = a tap on an arrow does not reach the page's other click handlers */
(function(){
  if (window.__menu) return; window.__menu = 1;
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var C = (window.APPCFG && window.APPCFG.menu) || {}, $ = function(id){ return document.getElementById(id); };
  var mk = function(tag, cls){ var e = document.createElement(tag); e.className = cls; return e; };
  ["groups", "stickG"].forEach(function(id){ var nav = $(id); if (!nav) return;
    var gl = function(){ var e = nav.querySelector(".glide"); if (!e){ e = mk("span", "glide"); e.setAttribute("aria-hidden", "true"); nav.appendChild(e); } return e; };
    var at = function(e, t){ e.style.left = t.offsetLeft + "px"; e.style.width = t.offsetWidth + "px"; e.style.top = t.offsetTop + "px"; e.style.height = t.offsetHeight + "px"; };
    nav.addEventListener("mouseover", function(ev){ var t = ev.target.closest(".group"); if (!t || !nav.contains(t)) return; var e = gl();
      if (e.style.opacity !== "1"){ e.style.transition = "none"; at(e, t); e.offsetWidth; e.style.transition = ""; }
      at(e, t); e.style.opacity = "1"; });
    nav.addEventListener("mouseleave", function(){ var e = nav.querySelector(".glide"); if (e) e.style.opacity = "0"; });
  });
  var chev = function(d){ var b = mk("button", "hsb " + (d < 0 ? "l" : "r")); b.type = "button"; b.setAttribute("aria-label", d < 0 ? "왼쪽 메뉴 보기" : "오른쪽 메뉴 보기"); b.hidden = true;
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7") + '"/></svg>'; return b; };
  ["groups", "subs", "stickG"].forEach(function(id){ var nav = $(id); if (!nav) return;
    var w = mk("div", "hs"); nav.parentNode.insertBefore(w, nav); w.appendChild(nav);
    var l = chev(-1), r = chev(1); w.append(l, r);
    var upd = function(){ var m = nav.scrollWidth - nav.clientWidth, x = nav.scrollLeft; l.hidden = !(m > 2 && x > 2); r.hidden = !(m > 2 && x < m - 2); w.classList.toggle("ml", !l.hidden); w.classList.toggle("mr", !r.hidden); };
    var mv = function(d){ nav.scrollBy({left: d * Math.max(120, nav.clientWidth * .6), behavior: "smooth"}); };
    l.addEventListener("click", function(e){ if (C.stop) e.stopPropagation(); mv(-1); }); r.addEventListener("click", function(e){ if (C.stop) e.stopPropagation(); mv(1); });
    nav.addEventListener("scroll", upd, {passive: true});
    nav.addEventListener("wheel", function(e){ if (nav.scrollWidth - nav.clientWidth < 3 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.preventDefault(); nav.scrollLeft += e.deltaY; }, {passive: false});
    addEventListener("resize", upd);
    var show = !C.follow ? upd : function(){ var t = nav.querySelector('[aria-pressed="true"],[aria-selected="true"]');
      if (t){ var a = t.offsetLeft - 40, z = t.offsetLeft + t.offsetWidth + 40 - nav.clientWidth; if (nav.scrollLeft > a) nav.scrollLeft = Math.max(0, a); else if (nav.scrollLeft < z) nav.scrollLeft = z; } upd(); };
    new MutationObserver(function(){ requestAnimationFrame(show); }).observe(nav, {childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed", "aria-selected"]});
    if (C.follow) requestAnimationFrame(show);
    if ("ResizeObserver" in window) new ResizeObserver(upd).observe(nav);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
    upd();
  });
})();


// 당겨서 새로고침 (RYU 2026-11-27): 폰·패드에서 화면 맨 위에서 아래로 당겼다 놓으면 새로고침. 설치한 앱(홈 화면)에도 동작.
(function(){
  if(window.__ptr)return;window.__ptr=1;
  if(!("ontouchstart" in window)&&!(navigator.maxTouchPoints>0))return;
  var TH=70,MAX=110,de=document.documentElement;
  var css=document.createElement("style");
  css.textContent="html,body{overscroll-behavior-y:contain}"+
   "#ptr{position:fixed;left:50%;top:0;z-index:2147483000;width:40px;height:40px;margin-left:-20px;border-radius:50%;"+
   "background:rgba(40,44,52,.88);color:#fff;display:flex;align-items:center;justify-content:center;"+
   "box-shadow:0 2px 10px rgba(0,0,0,.25);transform:translateY(-52px);opacity:0;pointer-events:none}"+
   "#ptr svg{width:22px;height:22px;transition:transform .15s}#ptr.go{background:rgba(26,115,232,.95)}"+
   "#ptr.spin svg{animation:ptrs .8s linear infinite}@keyframes ptrs{to{transform:rotate(360deg)}}";
  (document.head||de).appendChild(css);
  var el=null;
  function mk(){if(el)return el;el=document.createElement("div");el.id="ptr";el.setAttribute("aria-hidden","true");
   el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
   document.body.appendChild(el);return el}
  function top0(){return (window.scrollY||de.scrollTop||0)<=0}
  function blocked(t){
    if(!t||!t.closest)return false;
    if(t.closest("input,select,textarea,[contenteditable=''],[contenteditable=true],#player,.player,[role=slider]"))return true;
    for(var n=t;n&&n!==document.body&&n!==de;n=n.parentElement){
      if(n.scrollTop>0){var oy=getComputedStyle(n).overflowY;if(oy==="auto"||oy==="scroll")return true}
    }
    return false}
  var sx=0,sy=0,on=false,pull=false,d=0,busy=false;
  function show(){var e=mk(),y=Math.min(d,MAX);e.style.transition="none";e.style.opacity=Math.min(1,y/40);
    e.style.transform="translateY("+(y-46)+"px)";e.querySelector("svg").style.transform="rotate("+(y/TH*270)+"deg)";
    e.classList.toggle("go",y>=TH)}
  function hide(){if(!el)return;el.style.transition="transform .2s,opacity .2s";el.style.transform="translateY(-52px)";el.style.opacity="0";el.classList.remove("go")}
  function refresh(){busy=true;var e=mk();e.classList.add("spin");e.style.transition="transform .2s";e.style.transform="translateY("+(TH-46)+"px)";
    var go=function(){location.reload()};
    try{var sw=navigator.serviceWorker;if(sw&&sw.getRegistration){
      Promise.race([sw.getRegistration().then(function(r){return r&&r.update()}),new Promise(function(r){setTimeout(r,1500)})]).then(go,go);return}}catch(_){}
    setTimeout(go,150)}
  document.addEventListener("touchstart",function(e){on=pull=false;d=0;
    if(busy||e.touches.length!==1||!top0()||blocked(e.target))return;
    try{var s=getSelection();if(s&&String(s).length)return}catch(_){}
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;on=true},{passive:true});
  document.addEventListener("touchmove",function(e){if(!on)return;
    if(e.touches.length!==1){on=false;if(pull){pull=false;hide()}return}
    var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(!pull){if(dy<=0||!top0()){on=false;return}
      if(dy<12)return;
      if(Math.abs(dx)>dy*0.7){on=false;return}
      pull=true;sy=e.touches[0].clientY}
    dy=e.touches[0].clientY-sy;
    if(dy<=0){d=0;show();return}
    if(e.cancelable)e.preventDefault();
    d=dy*0.5;show()},{passive:false});
  function end(){if(!on)return;on=false;if(!pull)return;pull=false;if(d>=TH)refresh();else hide();d=0}
  document.addEventListener("touchend",end,{passive:true});
  document.addEventListener("touchcancel",function(){on=false;if(pull){pull=false;hide()}d=0},{passive:true});
})();
