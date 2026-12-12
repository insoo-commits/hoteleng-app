/**
 * HotelEng (호텔서비스 영어) usage statistics: receives the app's anonymous events and writes them to this Google Sheet.
 * Setup (once): paste this file into Extensions > Apps Script, run setup(), then Deploy > New deployment >
 * Web app (Execute as: Me, Who has access: Anyone). Send the web app URL (…/exec) to Claude: it goes into STATS_URL in the app.
 *
 * Sheet "events": one row per event.
 *   received (server time) | device time | device id | event | lesson | value 1 | value 2 | device | OS | app version | language | installed
 *   events: open (value 1 = phone/tablet/computer, value 2 = installed/browser) · lesson (lesson opened)
 *            *           quiz (value 1 = right, value 2 = questions) · toeic (same, TOEIC practice set) · play (value 1 = lesson/all)
 * Sheet "summary": totals and tables made with formulas from "events".
 * Sheet "survey" (v1.11): one row per answer of the in-app satisfaction survey.
 *   received | device id | stars (1-5) | most helpful menu | recommend (yes/maybe/no) | comment | app version | device | OS | language
 * After changing this file: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy (the URL stays the same).
 * v2.22.0 (RYU 2026-12-12, = PhasaKAO v3.115 / JeyCampus / SpeakWorld): GET ?rank=1 (나의 순위 + 1·2·3위), ?mytime=1 (this device's past study time),
 *   ?sync=1 and POST {sync:…} (기기 연결, sheet "sync"); sheet "rank" is made by the first ranking request. After pasting: Deploy > Manage deployments >
 *   edit > Version: New version > Deploy (the URL stays the same).
 */
var EVENTS = 'events', SUMMARY = 'summary';
var HEAD = ['received', 'device time', 'device id', 'event', 'lesson', 'value 1', 'value 2', 'device', 'OS', 'app version', 'language', 'installed'];
var OK_EVENTS = {open: 1, lesson: 1, quiz: 1, toeic: 1, play: 1, mock: 1};
var SURVEY = 'survey', SHEAD = ['received', 'device id', 'stars', 'most helpful menu', 'recommend', 'comment', 'app version', 'device', 'OS', 'language'];

function doPost(e) {
  var sy0 = null; try { sy0 = JSON.parse(e.postData.contents).sync; } catch (err) {}
  if (sy0) { try { return json_(syncPut_(sy0)); } catch (err) { return json_({ok: false}); } }   // 기기 연결 (v2.22.0): its own lock
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var id = clean_(d.id, 40), now = new Date(), rows = [];
    (d.ev || []).slice(0, 200).forEach(function (x) {
      if (!x || !OK_EVENTS[x[1]]) return;
      rows.push([now, clean_(x[0], 30), id, x[1], code_(x[2]), num_(x[3]), num_(x[4]),
        clean_(d.dev, 12), clean_(d.os, 12), clean_(d.v, 30), clean_(d.lang, 12), d.pwa ? 'yes' : '']);
    });
    if (rows.length) {
      var sh = sheet_(EVENTS);
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
    }
    var sv = d.survey;
    if (sv && sv.stars >= 1 && sv.stars <= 5) {
      var ss = sheet_(SURVEY);
      if (ss.getLastRow() === 0) ss.getRange(1, 1, 1, SHEAD.length).setValues([SHEAD]).setFontWeight('bold');
      ss.appendRow([now, id, Math.round(sv.stars), clean_(sv.menu, 10), clean_(sv.rec, 10), clean_(sv.text, 300), clean_(d.v, 30), clean_(d.dev, 12), clean_(d.os, 12), clean_(d.lang, 12)]);
      CacheService.getScriptCache().remove('stats');
    }
    return ContentService.createTextOutput('ok ' + rows.length);
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    lock.releaseLock();
  }
}

/** GET ?stats=1: totals only (no device ids, no single scores) for the app's public 학습 통계 page. Cached 10 minutes. */
function doGet(e) {
  if (e && e.parameter && e.parameter.sync) return json_(syncGet_(e.parameter));     // v2.22.0: 기기 연결 records of one code
  if (e && e.parameter && e.parameter.rank) { try { return json_(rank_(e.parameter)); } catch (err) { return json_({ok: false}); } }   // v2.22.0: 나의 순위
  if (e && e.parameter && e.parameter.mytime) return json_(myTime_(e.parameter));   // v2.22.0: this device's past study time
  if (!e || !e.parameter || !e.parameter.stats) return ContentService.createTextOutput('HotelEng stats endpoint is working.');
  var cache = CacheService.getScriptCache(), hit = cache.get('stats');
  var json = hit || JSON.stringify(stats_());
  if (!hit) cache.put('stats', json, 600);
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** GET ?mytime=1&id=<device id>&tl=<study language>&before=<ms> (app v1.121.0, RYU 2026-12-09): the study time of ONE device before the app
 *  started timing it itself, estimated from that device's own events (device time). Events less than 10 minutes apart are one sitting;
 *  a sitting lasts from its first to its last event plus 2 minutes. Only the device that knows its random id asks for it; no other numbers go out.
 *  Answer: {ok, sec, d: {day: seconds}, n: sittings}. Cached 10 minutes per device + language. */
function myTime_(p) {
  var id = clean_(p.id, 40), tl = 'en', before = Number(p.before) || Date.now();
  if (!id || !tl) return {ok: false};
  var cache = CacheService.getScriptCache(), key = 'mt:' + id + ':' + tl, hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var sh = sheet_(EVENTS), n = sh.getLastRow(), ts = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, HEAD.length).getValues().forEach(function (r) {
    if (String(r[2]) !== id || r[3] === 'tr') return;   // HotelEng: one study language (en)
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) { t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000; }
    else { t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime(); }
    if (!isNaN(t) && t < before) ts.push([t, m ? m[1] + '-' + m[2] + '-' + m[3] : '']);
  });
  ts.sort(function (a, b) { return a[0] - b[0]; });
  var GAP = 10 * 60000, TAIL = 2 * 60000, sec = 0, d = {}, k = 0, s0 = null, prev = null, day0 = '';
  var close = function () { if (s0 === null) return; var add = Math.round((Math.min(prev + TAIL, before) - s0) / 1000); sec += add; d[day0] = (d[day0] || 0) + add; k++; };
  ts.forEach(function (x) {
    if (s0 === null || x[0] - prev > GAP) { close(); s0 = x[0]; day0 = x[1] || Utilities.formatDate(new Date(x[0]), 'Asia/Seoul', 'yyyy-MM-dd'); }
    prev = x[0];
  });
  close();
  var out = {ok: true, sec: sec, d: d, n: k};
  cache.put(key, JSON.stringify(out), 600);
  return out;
}

/* ===== 기기 연결 (app v1.122.0, RYU 2026-12-09 시안 B: QR + 코드) =====
   One learner's devices share a record code (e.g. sagwa-gorae-482, made on the device). Each device keeps ONE row per study language
   in sheet "sync" with its own record (bundles seen/done, study days, stars, its own study time and visits) as JSON. No names or e-mails.
   GET  ?sync=1&code=&tl=  -> {ok, devs:[{id, dev, os, at}], recs:[{id, d}]}  (devs = every device on the code, recs = rows of this language)
   POST {sync:{code, id, tl, dev, os, d}}  -> upsert this device's row;  {sync:{code, id, del:1}} -> remove this device from the code.
   Only someone who knows the code can read its rows. */
var SYNC = 'sync', SYHEAD = ['code', 'device id', 'study language', 'device', 'OS', 'updated', 'record (json)'];
function syCode_(c) { c = String(c || '').replace(/\s+/g, '').toLowerCase().slice(0, 30); return /^[a-z]{2,9}-[a-z]{2,9}-\d{3}$/.test(c) ? c : ''; }
function sySheet_() { var sh = sheet_(SYNC); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, SYHEAD.length).setValues([SYHEAD]).setFontWeight('bold'); return sh; }
function syncGet_(p) {
  var code = syCode_(p.code), tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '';
  if (!code) return {ok: false, err: 'code'};
  var sh = sySheet_(), n = sh.getLastRow(), devs = {}, recs = [];
  if (n >= 2) sh.getRange(2, 1, n - 1, SYHEAD.length).getValues().forEach(function (r) {
    if (String(r[0]) !== code) return;
    var id = String(r[1]), at = r[5] instanceof Date ? r[5].getTime() : Number(r[5]) || 0;
    if (!devs[id] || devs[id].at < at) devs[id] = {id: id, dev: String(r[3]), os: String(r[4]), at: at};
    if (tl && String(r[2]) === tl) { try { recs.push({id: id, d: JSON.parse(String(r[6]))}); } catch (err) {} }
  });
  return {ok: true, devs: Object.keys(devs).map(function (k) { return devs[k]; }), recs: recs};
}
function syncPut_(b) {
  var code = syCode_(b.code), id = clean_(b.id, 40);
  if (!code || !id) return {ok: false, err: 'code'};
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = sySheet_(), n = sh.getLastRow(), rows = n >= 2 ? sh.getRange(2, 1, n - 1, 3).getValues() : [];
    if (b.del) { for (var i = rows.length - 1; i >= 0; i--) if (String(rows[i][0]) === code && String(rows[i][1]) === id) sh.deleteRow(i + 2); return {ok: true}; }
    var tl = /^[a-z]{2,3}$/.test(b.tl || '') ? b.tl : '', d = JSON.stringify(b.d || {});
    if (!tl || d.length > 45000) return {ok: false, err: 'big'};
    var row = [code, id, tl, clean_(b.dev, 12), clean_(b.os, 12), new Date(), d];
    for (var j = 0; j < rows.length; j++) if (String(rows[j][0]) === code && String(rows[j][1]) === id && String(rows[j][2]) === tl) { sh.getRange(j + 2, 1, 1, SYHEAD.length).setValues([row]); return {ok: true}; }
    sh.appendRow(row); return {ok: true};
  } finally { lock.releaseLock(); }
}

/** 나의 순위 (app v1.125.0, RYU 2026-12-10 "내가 5등이면 4, 5, 6등 … 바로 위는 몇 시간", "등수는 매일 셀 수 없니"): study time ranking per study language.
   v1.126.0 (RYU 2026-12-10 "좌측은 이번주 우측은 최근 7일이라서 숫자가 다른 것이 바람직하지 않다" → 둘 다 최근 7일): the week ranking is now the last 7 days.
   GET ?rank=1&tl=<lang>&k=<record code, or this device's id>&id=<device id>&dk=<today yyyy-MM-dd>&dd=<json {day: seconds} of the last 7 days>&t=<seconds in all>
   -> keeps one row per learner (k) and language: linked devices send the record code, so they are ONE learner; a device that joins a code
   drops its own old row. Per day the bigger number stays (a device that has not seen the others' time yet cannot lower it); days older than 8 are dropped.
   Answers {ok, d, w, a} (today, the last 7 days up to today, all time), each {n, me, rows}; rows = [rank, nickname ('' = me), seconds, 1 if me] around me
   (me ±1; 1st → 1·2·3; last → the two above; not ranked yet → top 3). Only 1 minute or more counts. Days are the device's own calendar.
   Codes and ids never leave the sheet: others are shown by an animal nickname made from a hash. */
var RANK = 'rank', RKHEAD = ['learner (code or device id)', 'study language', 'last day', 'that day (s)', 'days (json)', '7 days (s)', 'total (s)', 'updated', 'device id'];
var RKAN = '고래 토끼 사슴 여우 참새 수달 펭귄 판다 거북 오리 나비 하마 기린 사자 곰 다람쥐 돌고래 부엉이 코끼리 고양이 강아지 햄스터 앵무새 두루미 반딧불 개구리 문어 해마 너구리 오소리 고슴도치 알파카'.split(' ');
function rkSheet_() { var sh = sheet_(RANK); if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, RKHEAD.length).setValues([RKHEAD]).setFontWeight('bold'); return sh; }
function rkNick_(k, tl) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, 'herank|' + tl + '|' + k), a = ((b[0] & 255) << 8) | (b[1] & 255), c = ((b[2] & 255) << 8) | (b[3] & 255);
  return RKAN[a % RKAN.length] + ' ' + ('000' + (c % 10000)).slice(-4);
}
function rkDay_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd') : String(v).replace(/^'/, ''); }
/* the 7 dates ending with dk, oldest first */
function rkWin_(dk) { var t = Date.UTC(+dk.slice(0, 4), +dk.slice(5, 7) - 1, +dk.slice(8, 10)), out = []; for (var i = 6; i >= 0; i--) out.push(new Date(t - i * 86400000).toISOString().slice(0, 10)); return out; }
function rkDays_(v) { var s = String(v || ''); if (s.charAt(0) !== '{') return {}; try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
/* merge two {day: seconds} maps (bigger wins per day), keep only days from `from` on */
function rkMerge_(a, b, from) { var o = {}; [a, b].forEach(function (m) { for (var k in m) if (/^\d{4}-\d\d-\d\d$/.test(k) && k >= from) o[k] = Math.max(o[k] || 0, Math.max(0, Math.min(86400, Math.round(Number(m[k]) || 0)))); }); return o; }
function rkRow_(k, tl, days, t, id, dk) {
  var last = Object.keys(days).sort().pop() || dk, sum = 0, w = rkWin_(dk); w.forEach(function (d) { sum += days[d] || 0; });
  return [k, tl, "'" + last, days[last] || 0, JSON.stringify(days), sum, t, new Date(), id];
}
function rank_(p) {
  var re = /^\d{4}-\d\d-\d\d$/, tl = /^[a-z]{2,3}$/.test(p.tl || '') ? p.tl : '', k = syCode_(p.k) || clean_(p.k, 40), id = clean_(p.id, 40),
    dk = re.test(p.dk || '') ? p.dk : '';
  if (!tl || !k || !dk) return {ok: false, err: 'bad'};
  var dd = {}; try { dd = JSON.parse(String(p.dd || '{}').slice(0, 2000)) || {}; } catch (e) { dd = {}; }
  if (p.ds && !dd[dk]) dd[dk] = Number(p.ds) || 0;   // an app from before v1.126.0 sends only today's seconds
  var t = Math.max(0, Math.min(20000 * 3600, Math.round(Number(p.t) || 0))), win = rkWin_(dk), from = rkWin_(win[0])[0];
  var sh = rkSheet_(), lock = LockService.getScriptLock(), rows;
  lock.waitLock(25000);
  try {
    if (PropertiesService.getScriptProperties().getProperty('rankSeed') !== '3') { rankSeed_(sh); PropertiesService.getScriptProperties().setProperty('rankSeed', '3'); }
    var n = sh.getLastRow(); rows = n >= 2 ? sh.getRange(2, 1, n - 1, RKHEAD.length).getValues() : [];
    var mine = -1, drop = [];
    rows.forEach(function (r, i) { if (String(r[1]) !== tl) return; if (String(r[0]) === k) mine = i; else if (id && k !== id && String(r[0]) === id) drop.push(i); });
    var o = mine >= 0 ? rows[mine] : null, row = rkRow_(k, tl, rkMerge_(o ? rkDays_(o[4]) : {}, dd, from), Math.max(t, o ? Number(o[6]) || 0 : 0), id, dk);
    if (o) sh.getRange(mine + 2, 1, 1, RKHEAD.length).setValues([row]); else sh.appendRow(row);
    if (o) rows[mine] = row; else rows.push(row);
    for (var j = drop.length - 1; j >= 0; j--) { sh.deleteRow(drop[j] + 2); rows.splice(drop[j], 1); }
  } finally { lock.releaseLock(); }
  var list = function (val) {
    var L = [];
    rows.forEach(function (r) { if (String(r[1]) !== tl) return; var v = val(r); if (v >= 60) L.push({k: String(r[0]), v: v, at: r[7] instanceof Date ? r[7].getTime() : 0}); });
    L.sort(function (a, b) { return b.v - a.v || a.at - b.at; });
    var me = -1; for (var i = 0; i < L.length; i++) if (L[i].k === k) { me = i; break; }
    var from = me < 0 ? 0 : Math.max(0, Math.min(me - 1, L.length - 3)), out = [];
    for (var x = from; x < Math.min(L.length, from + 3); x++) out.push([x + 1, L[x].k === k ? '' : rkNick_(L[x].k, tl), L[x].v, L[x].k === k ? 1 : 0]);
    /* v1.148.0 (RYU 2026-12-11): the 학습 통계 page shows the top 3 too (nicknames only) */
    var top = []; for (var y = 0; y < Math.min(3, L.length); y++) top.push([y + 1, L[y].k === k ? '' : rkNick_(L[y].k, tl), L[y].v, L[y].k === k ? 1 : 0]);
    return {n: L.length, me: me + 1, rows: out, top: top};
  };
  return {ok: true, d: list(function (r) { return rkDays_(r[4])[dk] || 0; }), w: list(function (r) { var m = rkDays_(r[4]), s = 0; win.forEach(function (d) { s += m[d] || 0; }); return s; }),
    a: list(function (r) { return Number(r[6]) || 0; })};
}

/* v1.126.0: the seed runs once more (rankSeed=3) and turns every row into a day map for the last-7-days ranking.
   v1.125.2 (RYU 2026-12-10 "기존에 접속한 기록을 가져올 수는 없니?"): once, on the first ranking request, every device's past study time
   is worked out from "events" (same rule as myTime_: sittings = events under 10 min apart + 2 min) and written into "rank".
   Devices linked by a record code (sheet "sync") become one learner under that code. A learner who already has a row keeps the bigger total
   and their own today / week numbers. To run it again: delete the script property rankSeed (Project Settings > Script properties). */
function rankSeed_(sh) {
  var ev = sheet_(EVENTS), n = ev.getLastRow(), by = {}, now = Date.now();
  var code = {}, sy = sheet_(SYNC), sn = sy.getLastRow();
  if (sn >= 2) sy.getRange(2, 1, sn - 1, 3).getValues().forEach(function (r) { var c = syCode_(r[0]); if (c) code[String(r[1])] = c; });
  var ghost = {};   // HotelEng: no ghost devices
  var all = n >= 2 ? ev.getRange(2, 1, n - 1, HEAD.length).getValues() : [];
  var tlOf = function () { return 'en'; };   // HotelEng: one board, everyone learns English
  all.forEach(function (r) {
    var id = String(r[2]), tl = tlOf(r);
    if (!id || !/^[a-z]{2,3}$/.test(tl) || r[3] === 'tr') return;
    if (ghost[id + '|' + tl] && ghost[id + '|' + tl].only) return;
    var m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)([+-])(\d\d):(\d\d)$/.exec(String(r[1])), t;
    if (m) t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60000;
    else t = (r[0] instanceof Date ? r[0] : new Date(r[0])).getTime();
    if (isNaN(t) || t > now) return;
    (by[id + '|' + tl] || (by[id + '|' + tl] = [])).push([t, m ? m[1] + '-' + m[2] + '-' + m[3] : '']);
  });
  var today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), from = rkWin_(rkWin_(today)[0])[0], L = {};
  Object.keys(by).forEach(function (key) {
    var id = key.split('|')[0], tl = key.split('|')[1], ts = by[key].sort(function (a, b) { return a[0] - b[0]; });
    var GAP = 10 * 60000, TAIL = 2 * 60000, sec = 0, d = {}, s0 = null, prev = null, day0 = '';
    var close = function () { if (s0 === null) return; var add = Math.round((Math.min(prev + TAIL, now) - s0) / 1000); sec += add; d[day0] = (d[day0] || 0) + add; };
    ts.forEach(function (x) { if (s0 === null || x[0] - prev > GAP) { close(); s0 = x[0]; day0 = x[1] || Utilities.formatDate(new Date(x[0]), 'Asia/Seoul', 'yyyy-MM-dd'); } prev = x[0]; });
    close();
    if (sec < 60) return;
    var k = (code[id] || id) + '|' + tl, o = L[k] || (L[k] = {k: code[id] || id, tl: tl, t: 0, days: {}, id: id});
    o.t += sec; for (var dd in d) if (dd >= from) o.days[dd] = (o.days[dd] || 0) + d[dd];
  });
  var sn2 = sh.getLastRow(), rows = sn2 >= 2 ? sh.getRange(2, 1, sn2 - 1, RKHEAD.length).getValues() : [], at = {};
  for (var gi = rows.length - 1; gi >= 0; gi--) { var gk = String(rows[gi][0]) + '|' + String(rows[gi][1]); if (ghost[gk] && ghost[gk].only) { sh.deleteRow(gi + 2); rows.splice(gi, 1); } }
  rows.forEach(function (r, i) { at[String(r[0]) + '|' + String(r[1])] = i; });
  /* v1.126.0: rows from before (week columns) become day maps: the events' days, merged with what the row already had (bigger wins) */
  var out = rows.map(function (r) { var k = String(r[0]) + '|' + String(r[1]), o = L[k], m = rkDays_(r[4]);
    if (!String(r[4] || '').match(/^\{/) && rkDay_(r[2]) >= from) m[rkDay_(r[2])] = Number(r[3]) || 0;
    return rkRow_(String(r[0]), String(r[1]), rkMerge_(m, o ? o.days : {}, from), Math.max(Number(r[6]) || 0, o ? o.t : 0), String(r[8] || ''), today); });
  Object.keys(L).forEach(function (k) { if (at[k] == null) { var o = L[k]; out.push(rkRow_(o.k, o.tl, rkMerge_({}, o.days, from), o.t, o.id, today)); } });
  if (out.length) sh.getRange(2, 1, out.length, RKHEAD.length).setValues(out);
  sh.getRange(1, 1, 1, RKHEAD.length).setValues([RKHEAD]);
}

function stats_() {
  var TZ = 'Asia/Seoul', sh = sheet_(EVENTS), n = sh.getLastRow() - 1;
  var rows = n > 0 ? sh.getRange(2, 1, n, HEAD.length).getValues() : [];
  var dev = {}, days = {}, months = {}, lessons = {}, areas = {}, hours = [], hist = [0, 0, 0, 0, 0];
  for (var i = 0; i < 24; i++) hours.push(0);
  var t = {devices: 0, returning: 0, lessons: 0, quizzes: 0, quizAvg: null, toeic: 0, toeicAvg: null, mocks: 0, plays: 0, opens: 0, installed: 0, perLearner: null};
  var qR = 0, qN = 0, tR = 0, tN = 0, spS = 0, first = null;
  rows.forEach(function (r) {
    var when = r[0] instanceof Date ? r[0] : new Date(r[0]); if (isNaN(when)) return;
    var id = String(r[2]), ev = r[3], code = codeOf_(r[4]), day = Utilities.formatDate(when, TZ, 'yyyy-MM-dd'), mon = day.slice(0, 7);
    if (!first || when < first) first = when;
    var d = dev[id] || (dev[id] = {days: {}, dev: '', os: '', pwa: false, lang: ''});
    d.days[day] = 1; if (r[7]) d.dev = r[7]; if (r[8]) d.os = r[8]; if (r[11] === 'yes') d.pwa = true;
    var D = days[day] || (days[day] = {ids: {}, lessons: 0}); D.ids[id] = 1;
    var M = months[mon] || (months[mon] = {ids: {}, lessons: 0}); M.ids[id] = 1;
    hours[+Utilities.formatDate(when, TZ, 'H')]++;
    if (ev === 'open') { t.opens++; if (code) d.lang = code; }   // app v1.31.20+: explanation language in the lesson column
    else if (ev === 'lesson') { t.lessons++; D.lessons++; M.lessons++; lessons[code] = (lessons[code] || 0) + 1; var a = code.split('-')[0]; areas[a] = (areas[a] || 0) + 1; }
    else if (ev === 'quiz') { var R = +r[5], N = +r[6]; if (N > 0) { t.quizzes++; qR += R; qN += N; hist[Math.min(4, Math.floor(5 * R / N))]++; } }
    else if (ev === 'toeic') { var R2 = +r[5], N2 = +r[6]; if (N2 > 0) { t.toeic++; tR += R2; tN += N2; } }
    else if (ev === 'mock') t.mocks++;
    else if (ev === 'play') t.plays++;
  });
  var devs = {}, oss = {}, langs = {};
  Object.keys(dev).forEach(function (id) {
    var d = dev[id]; t.devices++; if (Object.keys(d.days).length > 1) t.returning++; if (d.pwa) t.installed++;
    var dv = d.dev || 'other', os = d.os || 'other'; devs[dv] = (devs[dv] || 0) + 1; oss[os] = (oss[os] || 0) + 1; if (d.lang) langs[d.lang] = (langs[d.lang] || 0) + 1;
  });
  if (qN) t.quizAvg = Math.round(1000 * qR / qN) / 10;
  if (tN) t.toeicAvg = Math.round(1000 * tR / tN) / 10;
  if (t.devices) t.perLearner = Math.round(10 * t.lessons / t.devices) / 10;
  var pairs = function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); };
  var dayList = Object.keys(days).sort().slice(-60).map(function (k) { return [k, Object.keys(days[k].ids).length, days[k].lessons]; });
  var monList = Object.keys(months).sort().map(function (k) { return [k, Object.keys(months[k].ids).length, months[k].lessons]; });
  return {updated: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm') + ' KST', first: first ? Utilities.formatDate(first, TZ, 'yyyy-MM-dd') : '',
    survey: survey_(), totals: t, daily: dayList, monthly: monList, top: pairs(lessons).slice(0, 15), areas: pairs(areas), devices: pairs(devs), os: pairs(oss), langs: pairs(langs), quizHist: hist, hours: hours};
}

/** survey totals for the public page: no comments, no device ids */
function survey_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SURVEY), out = {n: 0, avg: null, dist: [0, 0, 0, 0, 0], recPct: null};
  if (!sh || sh.getLastRow() < 2) return out;
  var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues(), sum = 0, rec = 0, recN = 0;
  rows.forEach(function (r) { var st = Number(r[2]); if (!(st >= 1 && st <= 5)) return; out.n++; sum += st; out.dist[st - 1]++;
    if (r[4]) { recN++; if (r[4] === 'yes') rec++; } });
  if (out.n) out.avg = Math.round(10 * sum / out.n) / 10;
  if (recN) out.recPct = Math.round(100 * rec / recN);
  return out;
}

/** Run once from the editor: makes the two sheets with headers and summary formulas. */
function setup() {
  var ev = sheet_(EVENTS);
  ev.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
  ev.setFrozenRows(1);
  var s = sheet_(SUMMARY);
  s.clear();
  var E = EVENTS + '!';
  var rows = [
    ['HotelEng usage', ''],
    ['Devices (users)', '=COUNTUNIQUE(' + E + 'C2:C)'],
    ['App opens', '=COUNTIF(' + E + 'D2:D,"open")'],
    ['Lessons opened', '=COUNTIF(' + E + 'D2:D,"lesson")'],
    ['Quizzes finished', '=COUNTIF(' + E + 'D2:D,"quiz")'],
    ['Quiz average (%)', '=IFERROR(ROUND(100*SUMIF(' + E + 'D2:D,"quiz",' + E + 'F2:F)/SUMIF(' + E + 'D2:D,"quiz",' + E + 'G2:G),1),"")'],
    ['TOEIC sets finished', '=COUNTIF(' + E + 'D2:D,"toeic")'],
    ['TOEIC average (%)', '=IFERROR(ROUND(100*SUMIF(' + E + 'D2:D,"toeic",' + E + 'F2:F)/SUMIF(' + E + 'D2:D,"toeic",' + E + 'G2:G),1),"")'],
    ['Mock interview questions', '=COUNTIF(' + E + 'D2:D,"mock")'],
    ['Audio plays', '=COUNTIF(' + E + 'D2:D,"play")'],
    ['First event', '=IFERROR(MIN(' + E + 'A2:A),"")'],
    ['Last event', '=IFERROR(MAX(' + E + 'A2:A),"")']
  ];
  s.getRange(1, 1, rows.length, 2).setValues(rows);
  s.getRange('A1').setFontWeight('bold').setFontSize(13);
  s.getRange('B11:B12').setNumberFormat('yyyy-mm-dd hh:mm');
  s.getRange('D1').setValue('By day').setFontWeight('bold');
  s.getRange('D2').setFormula('=IFERROR(QUERY(' + E + 'A2:D,"select toDate(A), count(D) where A is not null group by toDate(A) order by toDate(A) desc label toDate(A) \'day\', count(D) \'events\'",0),"")');
  s.getRange('G1').setValue('Lessons opened most').setFontWeight('bold');
  s.getRange('G2').setFormula('=IFERROR(QUERY(' + E + 'D2:E,"select E, count(D) where D = \'lesson\' group by E order by count(D) desc limit 30 label E \'lesson\', count(D) \'opens\'",0),"")');
  s.getRange('J1').setValue('Devices').setFontWeight('bold');
  s.getRange('J2').setFormula('=IFERROR(QUERY(' + E + 'D2:I,"select H, I, count(D) where D = \'open\' group by H, I order by count(D) desc label H \'device\', I \'OS\', count(D) \'opens\'",0),"")');
  s.setColumnWidth(1, 170);
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}
function clean_(v, max) {  // plain short text; a leading = + - @ would make a formula
  var s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
/** lesson code: written with a leading ' so Google Sheets keeps 1-01-01 as text (not a date) */
function code_(v) {
  var s = String(v == null ? '' : v).slice(0, 20);
  return s ? "'" + s.replace(/^[=+\-@']+/, '') : '';
}
/** read a code cell back; old cells that Sheets already turned into a date become yy-MM-dd again (1-01-01) */
function codeOf_(v) {
  if (v instanceof Date) { var y = v.getFullYear() % 100, m = v.getMonth() + 1, d = v.getDate();
    return (y < 10 ? String(y) : String(y)) + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; }
  return String(v || '').replace(/^'/, '');
}
function num_(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  return clean_(v, 12);
}
