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
  "식음료": ["F&B", "레스토랑·바·룸서비스"], "고객응대·실무": ["Care", "불만·응급·실무"], "TOEIC": ["TOEIC", "LC·RC 1,000문제"], "영어면접": ["Job", "자기소개·모의 면접"], "도움말": ["?", "사용법·통계·의견"]};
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
