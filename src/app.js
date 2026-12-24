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
