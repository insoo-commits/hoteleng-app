/* 교재 PDF (HotelEng) — keeps one PDF per 소분류 (sub) up to date in book/.

     node tools/book/make.js [--force] [--sub 3-02 …] [--jobs N] [--dry]

   For every sub: h = hash of GENERATOR + book.css + the book's HTML (tools/book/book.js). Printed again only when h differs
   from book/index.json, or its PDF is missing / not the size the index says. PDFs of subs that no longer exist are removed.
     book/<sub>.pdf     e.g. book/3-02.pdf (A4, Chromium page.pdf, then made smaller and date-free by places.py)
     book/index.json    {"v": data.js hash, "subs": {"3-02": {"t": "프런트 · 체크인", "p": pages, "b": bytes, "h": hash,
                         "at": {"3-02-01": 2, …}}}}   (at = 1-based first page of each bundle, in book order; read by src/book.js)
   No dates anywhere. Exit code 1 if a book could not be printed (its old entry is kept while its old PDF is there).
   Needs: playwright (Chromium), python3 + pypdf. Fonts: Google Fonts (Noto Sans, Noto Sans KR) — when they cannot be reached
   the app's Pretendard is used instead, except on CI (env CI) or with BOOK_STRICT_FONTS=1, where the book then fails. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto"), {execFileSync} = require("child_process");
const {chromium} = require("playwright");
const B = require("./book.js");
const GENERATOR = "1";   // raise to print every book again (after a change in make.js / places.py)
const HERE = __dirname, ROOT = path.join(HERE, "../.."), OUT = path.join(ROOT, "book"), INDEX = path.join(OUT, "index.json");
const PY = process.env.PYTHON || "python3", LIMIT = 25 * 1024 * 1024;   // Cloudflare Pages: 25 MiB a file
const STRICT = !!(process.env.CI || process.env.BOOK_STRICT_FONTS);

const A = {force: false, dry: false, sub: [], jobs: Math.max(1, Math.min(3, os.cpus().length))};
{ let cur = null;
  for (const a of process.argv.slice(2)){
    if (a === "--force" || a === "--dry"){ A[a.slice(2)] = true; cur = null; }
    else if (a === "--sub" || a === "--jobs") cur = a.slice(2);
    else if (cur === "sub") A.sub.push(a);
    else if (cur === "jobs"){ A.jobs = Math.max(1, parseInt(a, 10) || 1); cur = null; }
    else { console.error("unknown argument: " + a + "\nusage: node tools/book/make.js [--force] [--sub 3-02 …] [--jobs N] [--dry]"); process.exit(2); }
  }
}
const hash = (...parts) => { const h = crypto.createHash("sha256"); for (const p of parts){ h.update(p); h.update("\0"); } return h.digest("hex").slice(0, 16); };
const readIndex = () => { try { const j = JSON.parse(fs.readFileSync(INDEX, "utf8")); return j && j.subs && typeof j.subs === "object" ? j.subs : {}; } catch (e){ return {}; } };
const look = (f, ...a) => JSON.parse(execFileSync(PY, ["-I", path.join(HERE, "places.py"), f, ...a], {maxBuffer: 1 << 26}).toString());
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const DATA = B.load(ROOT), P = B.plan(DATA), css = fs.readFileSync(path.join(HERE, "book.css"), "utf8");
  if (P.length < 10) throw new Error("only " + P.length + " subs found in data.js: stopping before anything is removed");
  for (const k of A.sub) if (!P.some(s => s.code === k)) throw new Error("no such sub (or one without a book): " + k);
  const names = new Set(P.map(s => s.code)), old = readIndex(), v = crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, "data.js"))).digest("hex").slice(0, 8);
  fs.mkdirSync(OUT, {recursive: true});

  /* 1. what has to be printed; PDFs of subs that are gone */
  let removed = 0;
  for (const f of fs.readdirSync(OUT)) if (f.endsWith(".pdf") && !names.has(f.slice(0, -4))){ removed++; console.log(f + ": no longer a sub — removed"); if (!A.dry) fs.rmSync(path.join(OUT, f)); }
  const jobs = [], done = {}, keep = {};
  for (const s of P){
    if (A.sub.length && !A.sub.includes(s.code)) continue;
    const html = B.html(DATA, s), h = hash(GENERATOR, css, html), o = old[s.code], pdf = path.join(OUT, s.code + ".pdf");
    const why = A.force ? "forced" : !o ? "new" : o.h !== h ? "changed" : !fs.existsSync(pdf) ? "PDF missing" : fs.statSync(pdf).size !== o.b ? "PDF is not the indexed file" : "";
    if (why) jobs.push({s, html, h, why, dest: pdf});
  }
  const asked = A.sub.length || P.length;
  console.log(asked + " books: " + (asked - jobs.length) + " up to date, " + jobs.length + " to print");
  if (A.dry){ for (const j of jobs) console.log("would print " + j.s.code + " " + j.s.title + " (" + j.why + ")"); return; }

  /* 2. print, a few pages of one Chromium side by side */
  let printed = 0, failed = 0, fontWarn = false;
  if (jobs.length){
    const t0 = Date.now(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hebook-")), browser = await chromium.launch(), ctx = await browser.newContext();
    const HTML = new Map(), BAD = new Map(), cache = new Map();
    /* Google Fonts asked with a plain user agent, so that fixed TTF files come back (not many woff2 pieces); each file once */
    const web = async r => {
      const u = r.request().url(), id = (r.request().frame() && r.request().frame().url().match(/\/b\/([^/]+)\.html/) || [])[1];
      if (!cache.has(u)){
        let got = null, err = "";
        for (let i = 0; i < 3 && !got; i++){
          try { const x = await r.fetch({headers: {"user-agent": "x"}, timeout: 30000}); if (x.ok()) got = {status: 200, headers: x.headers(), body: await x.body()}; else err = "HTTP " + x.status(); }
          catch (e){ err = String(e.message || e).split("\n")[0]; }
          if (!got) await sleep(1000 * (i + 1));
        }
        if (!got){ if (STRICT && id) BAD.get(id).push(u + " (" + err + ")"); else fontWarn = true; return r.abort().catch(() => {}); }
        cache.set(u, got);
      }
      return r.fulfill(cache.get(u)).catch(() => {});
    };
    await ctx.route("https://fonts.googleapis.com/**", web);
    await ctx.route("https://fonts.gstatic.com/**", web);
    await ctx.route("http://book.local/**", r => {
      const u = decodeURIComponent(new URL(r.request().url()).pathname), m = u.match(/^\/b\/([^/]+)\.html$/);
      if (m && HTML.has(m[1])) return r.fulfill({body: HTML.get(m[1]), contentType: "text/html; charset=utf-8"});
      const f = path.join(ROOT, u);
      if (!u.startsWith("/fonts/") || !f.startsWith(ROOT + path.sep) || !fs.existsSync(f)) return r.fulfill({status: 404, body: ""});
      return r.fulfill({path: f, headers: {"access-control-allow-origin": "*"}});
    });
    const print = async (page, j) => {
      const id = j.s.code, f = path.join(tmp, id + ".pdf"), n = j.s.codes.length;
      HTML.set(id, j.html); BAD.set(id, []);
      try {
        await page.goto("http://book.local/b/" + id + ".html", {waitUntil: "networkidle", timeout: 180000});
        await page.evaluate(() => document.fonts.ready);
        const lost = await page.evaluate(() => [...document.fonts].filter(x => x.status === "error").map(x => x.family + " " + x.weight));
        if (BAD.get(id).length || (STRICT && lost.length)) throw new Error("could not load: " + [...BAD.get(id), ...lost.map(x => "font " + x)].join("; "));
        const pr = () => page.pdf({path: f, format: "A4", preferCSSPageSize: true, printBackground: true, outline: true, tagged: true});
        const starts = a => { const s = []; for (let i = 0; i < n; i++){ const p = a.at["n" + i]; if (!p) throw new Error("bundle " + j.s.codes[i] + " has no place in the PDF"); s.push(p); } return s; };
        await pr(); const a0 = look(f), s0 = starts(a0);
        await page.evaluate(a => document.querySelectorAll("[data-p]").forEach(e => { e.textContent = a[e.dataset.p] || ""; }), a0.at); await pr();
        const end = look(f, "save", "HotelEng " + id + " " + j.s.title), s1 = starts(end);
        if (end.n !== a0.n || s0.join() !== s1.join()) throw new Error("pages moved when the page numbers were written into the contents");
        if (s1[0] < 2) throw new Error("the first bundle starts on page " + s1[0]);
        const size = fs.statSync(f).size; if (size > LIMIT) throw new Error((size / 1048576).toFixed(1) + " MiB: over Cloudflare's 25 MiB a file");
        fs.copyFileSync(f, j.dest);
        const at = {}; j.s.codes.forEach((c, i) => at[c] = s1[i]);
        done[id] = {t: j.s.title, p: end.n, b: size, h: j.h, at}; printed++;
        console.log(id + " " + j.s.title + ": " + end.n + "쪽 " + Math.round(size / 1024) + "KB (" + j.why + ")");
      } catch (e){
        failed++; console.error("FAIL " + id + ": " + String(e && e.message || e).split("\n")[0]);
        const o = old[id]; if (o && fs.existsSync(j.dest) && fs.statSync(j.dest).size === o.b) keep[id] = true;
      } finally { HTML.delete(id); BAD.delete(id); fs.rmSync(f, {force: true}); }
    };
    const queue = jobs.slice();
    await Promise.all(Array.from({length: Math.min(A.jobs, jobs.length)}, async () => { const page = await ctx.newPage(); for (let j; (j = queue.shift());) await print(page, j); await page.close(); }));
    await browser.close(); fs.rmSync(tmp, {recursive: true, force: true});
    if (fontWarn) console.log("note: Google Fonts could not be reached — printed with the app's Pretendard instead of Noto Sans KR");
    console.log("printed " + printed + " of " + jobs.length + " in " + Math.round((Date.now() - t0) / 1000) + "s");
  }

  /* 3. the index: subs in menu order, fixed key order, no dates */
  const mine = new Set(jobs.map(j => j.s.code)), subs = {};
  for (const s of P){ const e = done[s.code] || (mine.has(s.code) ? (keep[s.code] ? old[s.code] : null) : old[s.code]); if (e) subs[s.code] = {t: s.title, p: e.p, b: e.b, h: e.h, at: e.at}; }
  const text = JSON.stringify({v, subs}) + "\n", same = fs.existsSync(INDEX) && fs.readFileSync(INDEX, "utf8") === text;
  if (!same) fs.writeFileSync(INDEX, text);
  const changed = printed > 0 || removed > 0 || !same;
  console.log((changed ? "changed" : "nothing changed") + ": " + printed + " printed, " + removed + " removed, " + failed + " failed");
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "changed=" + changed + "\nprinted=" + printed + "\nfailed=" + failed + "\n");
  if (failed) process.exit(1);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
