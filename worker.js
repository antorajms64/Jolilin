const S = {
users: ["phone10","name","phone","password_hash","district","sec_question","sec_answer_hash","msg_privacy","created_at"],
ads: ["id","role","district","village","local_body_type","main_category","sub_category","shift","salary_range","salary","education","experience","gender","accommodation","work_from_home","job","phone","owner_name","owner_phone10","photo","created_at"],
conversations: ["id","ad_id","ad_job","ad_district","ad_village","ad_salary","ad_role","p1_phone10","p1_name","p1_phone_full","p2_phone10","p2_name","p2_phone_full","initiator_phone10","chat_status","last_message_text","last_message_at","created_at"],
messages: ["id","conv_id","sender_phone10","sender_name","receiver_phone10","text","type","status","created_at"],
phone_requests: ["id","conv_id","ad_id","ad_job","requester_phone10","requester_name","target_phone10","target_name","target_phone_full","status","created_at","updated_at"],
notifications: ["id","recipient_phone10","actor_phone10","actor_name","type","title","body","conv_id","ref_id","is_read","created_at"],
blocked_users: ["id","blocker_phone10","blocked_phone10","blocked_name","created_at"],
user_reports: ["id","reporter_phone10","reported_phone10","reported_name","conv_id","reason","details","created_at"],
site_pages: ["slug","title","badge","subtitle","html","updated_at"]
};
const DA = {
"തിരുവനന്തപുരം": ["തിരുവനന്തപുരം","thiruvananthapuram","trivandrum"],
"കൊല്ലം": ["കൊല്ലം","kollam"],
"പത്തനംതിട്ട": ["പത്തനംതിട്ട","pathanamthitta"],
"ആലപ്പുഴ": ["ആലപ്പുഴ","alappuzha"],
"കോട്ടയം": ["കോട്ടയം","kottayam"],
"ഇടുക്കി": ["ഇടുക്കി","idukki"],
"എറണാകുളം": ["എറണാകുളം","ernakulam","kochi"],
"തൃശ്ശൂർ": ["തൃശ്ശൂർ","thrissur"],
"പാലക്കാട്": ["പാലക്കാട്","palakkad"],
"മലപ്പുറം": ["മലപ്പുറം","malappuram"],
"കോഴിക്കോട്": ["കോഴിക്കോട്","kozhikode","calicut"],
"വയനാട്": ["വയനാട്","wayanad"],
"കണ്ണൂർ": ["കണ്ണൂർ","kannur"],
"കാസർഗോഡ്": ["കാസർഗോഡ്","kasaragod"]
};
const DDL = [
"CREATE TABLE IF NOT EXISTS users (phone10 TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, password_hash TEXT NOT NULL, district TEXT NOT NULL, sec_question TEXT DEFAULT '', sec_answer_hash TEXT DEFAULT '', msg_privacy TEXT DEFAULT 'everyone', created_at TEXT DEFAULT (datetime('now')))",
"CREATE TABLE IF NOT EXISTS ads (id TEXT PRIMARY KEY, role TEXT NOT NULL DEFAULT 'employer', district TEXT NOT NULL, village TEXT NOT NULL, local_body_type TEXT DEFAULT '', main_category TEXT DEFAULT '', sub_category TEXT DEFAULT '', shift TEXT DEFAULT 'Full Time', salary_range TEXT DEFAULT '', salary TEXT NOT NULL, education TEXT DEFAULT 'Any', experience TEXT DEFAULT 'Any', gender TEXT DEFAULT 'Any', accommodation TEXT DEFAULT 'No', work_from_home TEXT DEFAULT 'No', job TEXT NOT NULL, phone TEXT NOT NULL, owner_name TEXT DEFAULT '', owner_phone10 TEXT NOT NULL, photo TEXT DEFAULT '', created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS conversations (id TEXT PRIMARY KEY, ad_id TEXT DEFAULT '', ad_job TEXT DEFAULT '', ad_district TEXT DEFAULT '', ad_village TEXT DEFAULT '', ad_salary TEXT DEFAULT '', ad_role TEXT DEFAULT 'employer', p1_phone10 TEXT NOT NULL, p1_name TEXT DEFAULT '', p1_phone_full TEXT DEFAULT '', p2_phone10 TEXT NOT NULL, p2_name TEXT DEFAULT '', p2_phone_full TEXT DEFAULT '', initiator_phone10 TEXT DEFAULT '', chat_status TEXT DEFAULT 'active', last_message_text TEXT DEFAULT '', last_message_at TEXT NOT NULL, created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, conv_id TEXT NOT NULL, sender_phone10 TEXT NOT NULL, sender_name TEXT DEFAULT '', receiver_phone10 TEXT NOT NULL, text TEXT NOT NULL, type TEXT DEFAULT 'text', status TEXT DEFAULT 'sent', created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS phone_requests (id TEXT PRIMARY KEY, conv_id TEXT NOT NULL, ad_id TEXT DEFAULT '', ad_job TEXT DEFAULT '', requester_phone10 TEXT NOT NULL, requester_name TEXT DEFAULT '', target_phone10 TEXT NOT NULL, target_name TEXT DEFAULT '', target_phone_full TEXT DEFAULT '', status TEXT DEFAULT 'pending', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, recipient_phone10 TEXT NOT NULL, actor_phone10 TEXT DEFAULT '', actor_name TEXT DEFAULT '', type TEXT DEFAULT 'new_message', title TEXT DEFAULT '', body TEXT DEFAULT '', conv_id TEXT DEFAULT '', ref_id TEXT DEFAULT '', is_read INTEGER DEFAULT 0, created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS blocked_users (id TEXT PRIMARY KEY, blocker_phone10 TEXT NOT NULL, blocked_phone10 TEXT NOT NULL, blocked_name TEXT DEFAULT '', created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS user_reports (id TEXT PRIMARY KEY, reporter_phone10 TEXT DEFAULT '', reported_phone10 TEXT DEFAULT '', reported_name TEXT DEFAULT '', conv_id TEXT DEFAULT '', reason TEXT DEFAULT '', details TEXT DEFAULT '', created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS site_pages (slug TEXT PRIMARY KEY, title TEXT DEFAULT '', badge TEXT DEFAULT '', subtitle TEXT DEFAULT '', html TEXT DEFAULT '', updated_at TEXT DEFAULT '')",
"CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT DEFAULT '', updated_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS admin_broadcasts (id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, emoji TEXT DEFAULT '🎉', target TEXT DEFAULT 'all', show_popup INTEGER DEFAULT 1, link TEXT DEFAULT '', sent_count INTEGER DEFAULT 0, created_at TEXT NOT NULL)",
"CREATE TABLE IF NOT EXISTS daily_visits (visit_date TEXT NOT NULL, visitor_id TEXT NOT NULL, platform TEXT NOT NULL DEFAULT 'web', is_logged_in INTEGER DEFAULT 0, user_phone10 TEXT DEFAULT '', page_views INTEGER DEFAULT 1, first_seen TEXT NOT NULL, last_seen TEXT NOT NULL, PRIMARY KEY (visit_date, visitor_id))",
"CREATE TABLE IF NOT EXISTS jl_live_kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, updated_at INTEGER NOT NULL)",
"CREATE INDEX IF NOT EXISTS idx_dv_date ON daily_visits (visit_date)",
"CREATE INDEX IF NOT EXISTS idx_nt_rec ON notifications (recipient_phone10)"
];
let ready = false;
async function initDb(db) {
if (ready) return;
await db.batch(DDL.map(s => db.prepare(s)));
ready = true;
}
const AO = new Set([
"https://jolilink.com",
"https://www.jolilink.com",
"https://localhost",
"http://localhost",
"capacitor://localhost",
"file://"
]);
const okOrg = o =>
!o ||
o === "null" ||
AO.has(o) ||
/^https:\/\/[a-z0-9-]+\.(pages|workers)\.dev$/i.test(o) ||
/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(o);
const sh = q => {
const o = q.headers.get("Origin") || "";
return {
"Access-Control-Allow-Origin": o && okOrg(o) ? o : "https://jolilink.com",
"Vary": "Origin",
"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
"Access-Control-Allow-Headers": "Content-Type, X-JoliLink-Key, X-Admin-Key",
"X-Content-Type-Options": "nosniff",
"X-Frame-Options": "DENY",
"Referrer-Policy": "strict-origin-when-cross-origin",
"Cache-Control": "no-store"
};
};
const jr = (q, b, st = 200, extraHdr = null) =>
new Response(JSON.stringify(b), {
status: st,
headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, sh(q), extraHdr || {})
});
const hr = (q, ok, t, m) =>
new Response(
"<!DOCTYPE html><html lang=ml><head><meta charset=UTF-8><meta name=viewport content=width=device-width,initial-scale=1></head><body style=font-family:sans-serif;padding:24px;text-align:center><h2 style=color:" +
(ok ? "#065f46" : "#991b1b") +
">" + t + "</h2><p>" + m + "</p></body></html>",
{ status: ok ? 200 : 500, headers: Object.assign({ "Content-Type": "text/html; charset=utf-8" }, sh(q)) }
);
const rl = new Map();
function hitRL(ip, bk, mx, ms) {
const n = Date.now();
if (rl.size > 2000) {
for (const [k, v] of rl.entries()) if (v.r <= n) rl.delete(k);
}
const k = bk + ":" + ip;
const x = rl.get(k);
if (!x || x.r <= n) {
rl.set(k, { c: 1, r: n + ms });
return false;
}
return ++x.c > mx;
}
function eqS(a, b) {
const x = String(a || ""), y = String(b || "");
if (!x || x.length !== y.length) return false;
let d = 0;
for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
return d === 0;
}
function chkAdm(q, env, ip) {
if (!env.ADMIN_KEY || String(env.ADMIN_KEY).trim().length < 6) {
return { ok: false, st: 503, err: "ADMIN_KEY Secret സെറ്റ് ചെയ്യുക." };
}
const fk = "af:" + ip, fr = rl.get(fk);
if (fr && fr.r > Date.now() && fr.c >= 6) {
return { ok: false, st: 429, err: "10 മിനിറ്റ് ബ്ലോക്ക് ചെയ്തു." };
}
if (!eqS(q.headers.get("X-Admin-Key") || "", String(env.ADMIN_KEY).trim())) {
hitRL(ip, "af", 6, 600000);
return { ok: false, st: 401, err: "തെറ്റായ Admin Key!" };
}
rl.delete(fk);
return { ok: true };
}
async function rj(q) {
const l = Number(q.headers.get("Content-Length") || 0);
if (l > 2097152) throw new Error("Too large");
const t = await q.text();
if (t.length > 2097152) throw new Error("Too large");
return t ? JSON.parse(t) : {};
}
function cln(t, c, v) {
if (v === undefined || v === null) return null;
if (typeof v === "boolean") return v ? 1 : 0;
if (typeof v !== "string") return v;
if (c === "photo") {
if (/(<script|javascript:|vbscript:|data:text\/html|onerror\s*=|onload\s*=)/i.test(v)) {
throw new Error("Blocked photo");
}
return v;
}
if ((t === "site_pages" && c === "html") || c === "password_hash" || c === "sec_answer_hash") return v;
return v
.replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
.replace(/<\s*\/?\s*(script|iframe|object|embed|form|meta|base)[^>]*>/gi, "")
.replace(/\b(javascript|vbscript)\s*:/gi, "")
.replace(/\bon[a-z]+\s*=/gi, "");
}
const sv = v => (v === undefined || v === null ? null : typeof v === "boolean" ? (v ? 1 : 0) : v);
const ist = (d = 0) => new Date(Date.now() + 19800000 - d * 86400000).toISOString().slice(0, 10);
function bw(t, fl, of, reqEq = false) {
const ac = S[t], c = [], p = [];
let eq = 0;
if (Array.isArray(fl)) {
for (const f of fl) {
if (!f || !ac.includes(f.col)) throw new Error("Bad col");
if (f.op === "eq") { c.push(f.col + " = ?"); p.push(sv(f.val)); eq++; }
else if (f.op === "neq") { c.push(f.col + " != ?"); p.push(sv(f.val)); }
}
}
if (of && typeof of === "string") {
const oc = [];
for (const pt of of.split(",")) {
const s = pt.trim();
if (!s) continue;
const m = s.match(/^([a-zA-Z0-9_]+)\.(eq|neq)\.(.*)$/);
if (!m || !ac.includes(m[1])) throw new Error("Bad or");
if (m[2] === "eq") eq++;
oc.push(m[1] + (m[2] === "neq" ? " != ?" : " = ?"));
p.push(m[3].trim());
}
if (oc.length) c.push("(" + oc.join(" OR ") + ")");
}
if (reqEq && eq === 0) throw new Error("Bulk blocked");
return { sql: c.length ? " WHERE " + c.join(" AND ") : "", params: p };
}
const KERALA_DISTRICTS = [
"Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha",
"Kottayam", "Idukki", "Ernakulam", "Thrissur",
"Palakkad", "Malappuram", "Kozhikode", "Wayanad",
"Kannur", "Kasaragod"
];
const DEFAULT_CNG_DISTRICTS = {
Thiruvananthapuram: 99.00, Kollam: 99.00, Pathanamthitta: 105.00, Alappuzha: 99.00,
Kottayam: 105.00, Idukki: 105.00, Ernakulam: 105.00, Thrissur: 105.00,
Palakkad: 105.00, Malappuram: 105.00, Kozhikode: 105.00, Wayanad: 105.00,
Kannur: 105.00, Kasaragod: 105.00
};
const DEFAULT_LPG_DISTRICTS = {
Thiruvananthapuram: 862.00, Kollam: 861.50, Pathanamthitta: 863.00, Alappuzha: 861.00,
Kottayam: 861.50, Idukki: 865.00, Ernakulam: 860.00, Thrissur: 861.50,
Palakkad: 864.00, Malappuram: 865.50, Kozhikode: 866.50, Wayanad: 869.00,
Kannur: 868.00, Kasaragod: 869.50
};
const FETCH_HDR = {
"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
"Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
"Accept-Language": "en-IN,en;q=0.9"
};
async function fetchTextSafe(url, timeoutMs = 8000) {
const ctrl = new AbortController();
const tid = setTimeout(() => ctrl.abort(), timeoutMs);
try {
const res = await fetch(url, { headers: FETCH_HDR, signal: ctrl.signal });
if (!res.ok) return "";
return await res.text();
} catch {
return "";
} finally {
clearTimeout(tid);
}
}
async function kvGet(env, key) {
await initDb(env.DB);
const row = await env.DB.prepare("SELECT v, updated_at FROM jl_live_kv WHERE k = ?").bind(key).first();
if (!row) return null;
try {
return { data: JSON.parse(row.v), updatedAt: Number(row.updated_at) || 0 };
} catch {
return null;
}
}
async function kvSet(env, key, obj) {
await initDb(env.DB);
await env.DB.prepare(
"INSERT INTO jl_live_kv (k, v, updated_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at"
).bind(key, JSON.stringify(obj), Date.now()).run();
}
function parseDistrictFuelFromHtml(html, minVal = 70, maxVal = 160) {
const out = {};
const clean = String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
for (const dist of KERALA_DISTRICTS) {
const aliases = dist === "Thiruvananthapuram"
? "(?:Thiruvananthapuram|Trivandrum)"
: dist === "Pathanamthitta"
? "(?:Pathanamthitta|Pathananthitta)"
: dist === "Ernakulam"
? "(?:Ernakulam|Kochi|Cochin)"
: dist === "Kozhikode"
? "(?:Kozhikode|Calicut)"
: dist;
const re = new RegExp(aliases + "\\s*(?:₹|Rs\\.?\\s*)?(\\d{2,4}\\.\\d{2})", "i");
const m = clean.match(re);
if (m) {
const val = Number(m[1]);
if (val >= minVal && val <= maxVal) out[dist] = val;
}
}
return out;
}
async function syncGoldAndFuel(env) {
const prev = (await kvGet(env, "live_rates"))?.data || {};
const next = { ...prev };
const todayIst = new Date().toLocaleDateString("en-IN", {
day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata"
});
try {
const gSources = [
"https://www.keralagold.com/kerala-gold-rate-per-gram.htm",
"https://www.goodreturns.in/gold-rates/kerala.html"
];
let k22 = 0;
for (const src of gSources) {
const raw = await fetchTextSafe(src);
if (!raw) continue;
const gHtml = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const m22 = gHtml.match(/Today[^0-9]{0,25}(?:Rs\.?|₹)?\s*([\d,]{4,6})/i)
|| gHtml.match(/22\s*(?:Carat|Karat|K)[^₹R]{0,60}(?:Rs\.?|₹)\s*([\d,]{4,6})/i);
const val = m22 ? Math.round(Number(m22[1].replace(/,/g, ""))) : 0;
if (val > 4000 && val < 50000) { k22 = val; break; }
}
let silver1g = (prev.gold && Number(prev.gold.silver1g) > 40) ? Number(prev.gold.silver1g) : 104;
try {
const sRaw = await fetchTextSafe("https://www.goodreturns.in/silver-rates/kerala.html");
if (sRaw) {
const sClean = sRaw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const sm = sClean.match(/1\s*gram[^₹R]{0,30}(?:₹|Rs\.?)\s*(\d{2,3}(?:\.\d{1,2})?)/i);
if (sm) {
const sv = Math.round(Number(sm[1]));
if (sv >= 50 && sv <= 400) silver1g = sv;
}
}
} catch {}
if (k22 > 4000) {
next.gold = {
k22,
k24: Math.round(k22 * (24 / 22)),
k18: Math.round(k22 * (18 / 22)),
pavan: k22 * 8,
silver1g,
silver1kg: silver1g * 1000,
date: todayIst,
source: "Auto Online Sync"
};
}
} catch {}
try {
const [pHtml, dHtml, cHtml, lHtml] = await Promise.all([
fetchTextSafe("https://www.ndtv.com/fuel-prices/petrol-price-in-kerala-state"),
fetchTextSafe("https://www.goodreturns.in/diesel-price-in-kerala-s18.html"),
fetchTextSafe("https://www.goodreturns.in/cng-price-in-kerala-s18.html"),
fetchTextSafe("https://www.goodreturns.in/lpg-price-in-kerala-s18.html")
]);
const pMap = parseDistrictFuelFromHtml(pHtml, 85, 160);
const dMap = parseDistrictFuelFromHtml(dHtml, 75, 150);
const cMap = parseDistrictFuelFromHtml(cHtml, 60, 150);
const lMap = parseDistrictFuelFromHtml(lHtml, 500, 1600);
const prevDist = (prev.fuel && prev.fuel.districts) ? { ...prev.fuel.districts } : {};
let updatedCount = 0;
for (const dist of KERALA_DISTRICTS) {
const cur = prevDist[dist] ? { ...prevDist[dist] } : {};
if (pMap[dist]) { cur.p = pMap[dist]; updatedCount++; }
if (dMap[dist]) { cur.d = dMap[dist]; updatedCount++; }
if (cMap[dist]) { cur.c = cMap[dist]; updatedCount++; }
else if (!cur.c) { cur.c = DEFAULT_CNG_DISTRICTS[dist] || 105.00; }
if (lMap[dist]) { cur.lpg = lMap[dist]; updatedCount++; }
else if (!cur.lpg) { cur.lpg = DEFAULT_LPG_DISTRICTS[dist] || 862.00; }
if (cur.p && cur.d) prevDist[dist] = cur;
}
if (updatedCount >= 6) {
next.fuel = {
districts: prevDist,
date: todayIst,
source: "Auto 14-District Sync (Petrol, Diesel, CNG & LPG)"
};
}
} catch {}
if (next.gold || next.fuel) {
await kvSet(env, "live_rates", next);
}
return next;
}
async function syncKeralaLottery(env) {
const extract4s = chunk => Array.from(new Set((chunk || "").match(/\b\d{4}\b/g) || []));
try {
const listHtml = await fetchTextSafe("https://www.onmanorama.com/topic/general-topics/5/kerala-lottery.html");
if (!listHtml) return null;
const linkM = listHtml.match(/href="(https:\/\/www\.onmanorama\.com\/news\/kerala\/\d{4}\/\d{2}\/\d{2}\/[^"]*lottery[^"]*\.html)"/i)
|| listHtml.match(/href="(\/news\/kerala\/\d{4}\/\d{2}\/\d{2}\/[^"]*lottery[^"]*\.html)"/i);
if (!linkM) return null;
const artUrl = linkM[1].startsWith("http") ? linkM[1] : ("https://www.onmanorama.com" + linkM[1]);
const rawArt = await fetchTextSafe(artUrl);
if (!rawArt) return null;
const artHtml = rawArt.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const p1 = artHtml.match(/1st\s*Prize[^A-Z0-9]{0,40}([A-Z]{2}\s*\d{6})/i);
const p2 = artHtml.match(/2nd\s*Prize[^A-Z0-9]{0,40}([A-Z]{2}\s*\d{6})/i);
const p3 = artHtml.match(/3rd\s*Prize[^A-Z0-9]{0,40}([A-Z]{2}\s*\d{6})/i);
const codeM = artHtml.match(/\b((?:SK|KR|SM|BT|SS|DL|KN|BR)-\d{2,3})\b/i);
if (!p1) return null;
const sliceBetween = (a, b) => {
const m = artHtml.match(new RegExp(a + "([\\s\\S]{0,2400}?)" + b, "i"));
return m ? extract4s(m[1]) : [];
};
const draw = {
code: codeM ? codeM[1].toUpperCase() : "KL-LATEST",
name: codeM ? ("Kerala Lottery (" + codeM[1].toUpperCase() + ")") : "Kerala Lottery Latest",
date: new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" }).replace(/\//g, "-"),
first: p1[1].replace(/\s+/g, " "),
firstAmt: "₹1,00,00,000",
consolationAmt: "₹5,000",
second: p2 ? p2[1].replace(/\s+/g, " ") : "—",
secondAmt: "₹30,00,000",
third: p3 ? p3[1].replace(/\s+/g, " ") : "—",
thirdAmt: "₹5,00,000",
p4: sliceBetween("4th\\s*Prize", "5th\\s*Prize"),
p5: sliceBetween("5th\\s*Prize", "6th\\s*Prize"),
p6: sliceBetween("6th\\s*Prize", "7th\\s*Prize"),
p7: sliceBetween("7th\\s*Prize", "8th\\s*Prize"),
p8: sliceBetween("8th\\s*Prize", "9th\\s*Prize"),
p9: sliceBetween("9th\\s*Prize", "(?:How\\s+to|Disclaimer|WINNERS|Verify|$)"),
source: artUrl
};
const prev = (await kvGet(env, "lottery_draws"))?.data || [];
const merged = [draw, ...prev.filter(d => d.code !== draw.code)].slice(0, 14);
await kvSet(env, "lottery_draws", merged);
return merged;
} catch {
return null;
}
}
async function runLiveCron(event, env) {
if (!env.DB) return;
if (event && event.cron === "30 4 * * *") {
await syncGoldAndFuel(env);
} else {
await syncKeralaLottery(env);
}
}
export default {
async fetch(q, env, ctx) {
const o = q.headers.get("Origin") || "";
if (o && !okOrg(o)) {
return new Response('{"ok":false,"error":"Forbidden"}', {
status: 403,
headers: { "Content-Type": "application/json" }
});
}
if (q.method === "OPTIONS") {
return new Response(null, { status: 204, headers: sh(q) });
}
const ip = q.headers.get("CF-Connecting-IP") || "x";
const u = new URL(q.url);
const wh = (q.headers.get("Accept") || "").includes("text/html");
const m = q.method;
const p = u.pathname;
if (m === "GET" && p === "/api/live-updates") {
if (!env.DB) return jr(q, { ok: false, error: "DB Missing" }, 500);
if (hitRL(ip, "lv", 60, 60000)) return jr(q, { ok: false, error: "Too many requests" }, 429);
try {
let saved = await kvGet(env, "live_rates");
const ageMs = saved ? (Date.now() - saved.updatedAt) : Infinity;
const wantForce = u.searchParams.get("force") === "1";
if (!saved || !saved.data || (!saved.data.gold && !saved.data.fuel)) {
await syncGoldAndFuel(env);
saved = await kvGet(env, "live_rates");
} else if (ageMs > 6 * 3600 * 1000 || (wantForce && ageMs > 10 * 60 * 1000)) {
if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(syncGoldAndFuel(env));
else { await syncGoldAndFuel(env); saved = await kvGet(env, "live_rates"); }
}
return jr(
q,
{ ok: true, ...(saved?.data || {}), updatedAt: saved?.updatedAt || null },
200,
{ "Cache-Control": "public, max-age=180" }
);
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "GET" && p === "/api/lottery-latest") {
if (!env.DB) return jr(q, { ok: false, error: "DB Missing" }, 500);
if (hitRL(ip, "lt", 60, 60000)) return jr(q, { ok: false, error: "Too many requests" }, 429);
try {
let saved = await kvGet(env, "lottery_draws");
const ageMs = saved ? (Date.now() - saved.updatedAt) : Infinity;
const wantForce = u.searchParams.get("force") === "1";
if (!saved || !Array.isArray(saved.data) || !saved.data.length) {
await syncKeralaLottery(env);
saved = await kvGet(env, "lottery_draws");
} else if (ageMs > 30 * 60 * 1000 && (wantForce || ageMs > 3 * 3600 * 1000)) {
if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(syncKeralaLottery(env));
else { await syncKeralaLottery(env); saved = await kvGet(env, "lottery_draws"); }
}
return jr(
q,
{ ok: true, draws: saved?.data || [], updatedAt: saved?.updatedAt || null },
200,
{ "Cache-Control": "public, max-age=180" }
);
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "POST" && p === "/api/admin/live-override") {
const a = chkAdm(q, env, ip);
if (!a.ok) return jr(q, { ok: false, error: a.err }, a.st);
if (!env.DB) return jr(q, { ok: false, error: "DB Missing" }, 500);
try {
const b = await rj(q);
if (b.rates) await kvSet(env, "live_rates", b.rates);
if (Array.isArray(b.draws)) await kvSet(env, "lottery_draws", b.draws);
return jr(q, { ok: true });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 400);
}
}
if (m === "GET" && p === "/api/health") {
if (!env.DB) return wh ? hr(q, false, "DB Missing", "Add D1 DB") : jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const sec = {
admin_locked: Boolean(env.ADMIN_KEY && String(env.ADMIN_KEY).trim().length >= 6),
origin_lock: true,
rate_limit: true,
xss_shield: true,
bulk_delete_guard: true,
live_updates: true
};
return wh
? hr(q, true, "JoliLink Secured Cloudflare D1 Live!", "All 13 tables & Live Auto-Updates ready! Admin Lock: " + (sec.admin_locked ? "ACTIVE" : "SET ADMIN_KEY"))
: jr(q, { ok: true, status: "live", tables: 13, security: sec });
} catch (e) {
return wh ? hr(q, false, "D1 Error", String(e.message || e)) : jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "POST" && p === "/api/admin/verify") {
const a = chkAdm(q, env, ip);
return a.ok ? jr(q, { ok: true, verified: true }) : jr(q, { ok: false, error: a.err }, a.st);
}
if (m === "POST" && p === "/api/visit") {
if (hitRL(ip, "v", 30, 60000)) return jr(q, { ok: false }, 429);
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const b = await rj(q);
const vid = String(b.visitor_id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
if (!vid) return jr(q, { ok: false }, 400);
const pf = b.platform === "app" ? "app" : "web";
const lg = b.is_logged_in ? 1 : 0;
const ph = String(b.user_phone10 || "").replace(/\D/g, "").slice(-10);
const td = ist(0);
const nw = new Date().toISOString();
await env.DB.prepare(
"INSERT INTO daily_visits (visit_date,visitor_id,platform,is_logged_in,user_phone10,page_views,first_seen,last_seen) VALUES (?,?,?,?,?,1,?,?) ON CONFLICT(visit_date,visitor_id) DO UPDATE SET page_views=daily_visits.page_views+1,last_seen=excluded.last_seen,platform=CASE WHEN daily_visits.platform='app' THEN 'app' ELSE excluded.platform END,is_logged_in=MAX(daily_visits.is_logged_in,excluded.is_logged_in),user_phone10=CASE WHEN excluded.user_phone10!='' THEN excluded.user_phone10 ELSE daily_visits.user_phone10 END"
).bind(td, vid, pf, lg, ph, nw, nw).run();
return jr(q, { ok: true, date: td, platform: pf });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "GET" && p === "/api/admin/analytics") {
const a = chkAdm(q, env, ip);
if (!a.ok) return jr(q, { ok: false, error: a.err }, a.st);
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const td = ist(0), yd = ist(1), s30 = ist(29), s7 = ist(6);
const r = await env.DB.prepare(
"SELECT visit_date,COUNT(*) AS total_unique,SUM(CASE WHEN platform='web' THEN 1 ELSE 0 END) AS web_unique,SUM(CASE WHEN platform='app' THEN 1 ELSE 0 END) AS app_unique,SUM(CASE WHEN is_logged_in=1 THEN 1 ELSE 0 END) AS logged_in_unique,SUM(page_views) AS total_views FROM daily_visits WHERE visit_date>=? GROUP BY visit_date ORDER BY visit_date DESC"
).bind(s30).all();
const days = r.results || [];
const emp = { total_unique: 0, web_unique: 0, app_unique: 0, logged_in_unique: 0, total_views: 0 };
const sum = mn => days.reduce((x, d) => {
if (d.visit_date >= mn) {
x.total_unique += +d.total_unique || 0;
x.web_unique += +d.web_unique || 0;
x.app_unique += +d.app_unique || 0;
x.total_views += +d.total_views || 0;
}
return x;
}, { total_unique: 0, web_unique: 0, app_unique: 0, total_views: 0 });
return jr(q, {
ok: true,
today_date: td,
today: days.find(d => d.visit_date === td) || emp,
yesterday: days.find(d => d.visit_date === yd) || emp,
last7: sum(s7),
last30: sum(s30),
days: days.slice(0, 14)
});
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "GET" && p === "/api/ticker") {
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key='top_ticker' LIMIT 1").first();
let tk = { enabled: false, text_ml: "", text_en: "", bg_color: "#D8125B", text_color: "#FFFFFF", link: "", speed: 24 };
if (row && row.value) { try { Object.assign(tk, JSON.parse(row.value)); } catch {} }
return jr(q, { ok: true, ticker: tk });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "POST" && p === "/api/admin/ticker") {
const a = chkAdm(q, env, ip);
if (!a.ok) return jr(q, { ok: false, error: a.err }, a.st);
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const b = await rj(q);
const rlk = String(b.link || "").trim().slice(0, 300);
const tk = {
enabled: Boolean(b.enabled),
text_ml: cln("site_settings", "value", String(b.text_ml || "").trim().slice(0, 400)),
text_en: cln("site_settings", "value", String(b.text_en || "").trim().slice(0, 400)),
bg_color: /^#[0-9a-fA-F]{3,8}$/.test(String(b.bg_color || "")) ? b.bg_color : "#D8125B",
text_color: "#FFFFFF",
link: /^https?:\/\//i.test(rlk) ? rlk : "",
speed: Math.min(Math.max(Number(b.speed) || 24, 10), 60)
};
await env.DB.prepare("INSERT OR REPLACE INTO site_settings (key,value,updated_at) VALUES ('top_ticker',?,?)")
.bind(JSON.stringify(tk), new Date().toISOString()).run();
return jr(q, { ok: true, ticker: tk });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "GET" && p === "/api/broadcasts") {
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const r = await env.DB.prepare("SELECT * FROM admin_broadcasts ORDER BY created_at DESC LIMIT 20").all();
return jr(q, { ok: true, broadcasts: r.results || [] });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "POST" && p === "/api/admin/broadcast") {
const a = chkAdm(q, env, ip);
if (!a.ok) return jr(q, { ok: false, error: a.err }, a.st);
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const b = await rj(q);
const ti = cln("admin_broadcasts", "title", String(b.title || "").trim().slice(0, 140));
const bd = cln("admin_broadcasts", "body", String(b.body || "").trim().slice(0, 600));
const em = String(b.emoji || "🎉").trim().slice(0, 8);
const tg = String(b.target || "all").trim().slice(0, 60);
const sp = b.show_popup === false ? 0 : 1;
const rlk = String(b.link || "").trim().slice(0, 300);
const lk = /^https?:\/\//i.test(rlk) ? rlk : "";
if (!ti || !bd) return jr(q, { ok: false, error: "Title & message required" }, 400);
const nw = new Date().toISOString();
const id = "wish_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
let ur;
if (tg && tg !== "all") {
const ns = DA[tg] || [tg];
ur = await env.DB.prepare("SELECT phone10 FROM users WHERE " + ns.map(() => "LOWER(district) LIKE ?").join(" OR "))
.bind(...ns.map(n => "%" + n.toLowerCase() + "%")).all();
} else {
ur = await env.DB.prepare("SELECT phone10 FROM users").all();
}
const rc = (ur.results || []).map(r => r.phone10).filter(Boolean);
const ft = (em ? em + " " : "") + ti;
const nsql = "INSERT OR REPLACE INTO notifications (id,recipient_phone10,actor_phone10,actor_name,type,title,body,conv_id,ref_id,is_read,created_at) VALUES (?,?,'ADMIN','JoliLink','admin_wish',?,?,'',?,0,?)";
for (let i = 0; i < rc.length; i += 50) {
const ch = rc.slice(i, i + 50);
await env.DB.batch(ch.map((x, j) => env.DB.prepare(nsql).bind(id + "_" + (i + j), x, ft, bd, id, nw)));
}
const bc = { id, title: ti, body: bd, emoji: em, target: tg, show_popup: sp, link: lk, sent_count: rc.length, created_at: nw };
await env.DB.prepare("INSERT INTO admin_broadcasts (id,title,body,emoji,target,show_popup,link,sent_count,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
.bind(id, ti, bd, em, tg, sp, lk, rc.length, nw).run();
return jr(q, { ok: true, broadcast: bc, sent_count: rc.length });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "POST" && p === "/api/admin/broadcast-delete") {
const a = chkAdm(q, env, ip);
if (!a.ok) return jr(q, { ok: false, error: a.err }, a.st);
if (!env.DB) return jr(q, { ok: false }, 500);
try {
await initDb(env.DB);
const b = await rj(q);
const id = String(b.id || "").trim();
if (!id) return jr(q, { ok: false }, 400);
await env.DB.batch([
env.DB.prepare("DELETE FROM admin_broadcasts WHERE id=?").bind(id),
env.DB.prepare("DELETE FROM notifications WHERE ref_id=?").bind(id)
]);
return jr(q, { ok: true, deleted: id });
} catch (e) {
return jr(q, { ok: false, error: String(e.message || e) }, 500);
}
}
if (m === "POST" && p === "/api/query") {
if (!env.DB) return jr(q, { data: null, error: { message: "DB missing" } }, 500);
try {
await initDb(env.DB);
const b = await rj(q), t = b.table, a = b.action, ac = S[t];
if (!t || !ac) return jr(q, { data: null, error: { message: "Bad table" } }, 400);
const wr = a !== "select";
if (hitRL(ip, wr ? "qw" : "qr", wr ? 40 : 180, 60000)) {
return jr(q, { data: null, error: { message: "Too many requests" } }, 429);
}
if (t === "site_pages" && wr) {
const ad = chkAdm(q, env, ip);
if (!ad.ok) return jr(q, { data: null, error: { message: ad.err } }, ad.st);
}
if (a === "select") {
let cs = "*";
if (b.select && b.select !== "*") {
const rq = String(b.select).split(",").map(x => x.trim()).filter(Boolean);
for (const x of rq) if (!ac.includes(x)) return jr(q, { data: null, error: { message: "Bad col" } }, 400);
cs = rq.join(",");
}
const w = bw(t, b.filters, b.orFilter, false);
let sql = "SELECT " + cs + " FROM " + t + w.sql;
if (b.order && b.order.col && ac.includes(b.order.col)) {
sql += " ORDER BY " + b.order.col + (b.order.ascending ? " ASC" : " DESC");
}
if (typeof b.limit === "number" && b.limit > 0) sql += " LIMIT " + Math.min(Math.floor(b.limit), 1000);
else if (b.single) sql += " LIMIT 1";
const r = await env.DB.prepare(sql).bind(...w.params).all();
const rows = r.results || [];
return jr(q, { data: b.single ? (rows[0] || null) : rows, error: null });
}
if (a === "insert" || a === "upsert") {
const d = b.data;
if (!d || typeof d !== "object") return jr(q, { data: null, error: { message: "No data" } }, 400);
const en = Object.entries(d).filter(x => ac.includes(x[0]));
if (!en.length) return jr(q, { data: null, error: { message: "No cols" } }, 400);
const vs = en.map(x => cln(t, x[0], x[1]));
await env.DB.prepare(
(a === "upsert" ? "INSERT OR REPLACE" : "INSERT") + " INTO " + t + " (" + en.map(x => x[0]).join(",") + ") VALUES (" + en.map(() => "?").join(",") + ")"
).bind(...vs).run();
return jr(q, { data: d, error: null });
}
if (a === "update") {
const d = b.data;
if (!d || typeof d !== "object") return jr(q, { data: null, error: { message: "No data" } }, 400);
const en = Object.entries(d).filter(x => ac.includes(x[0]));
const w = bw(t, b.filters, b.orFilter, true);
if (!en.length || !w.sql) return jr(q, { data: null, error: { message: "Bad update" } }, 400);
const vs = en.map(x => cln(t, x[0], x[1]));
await env.DB.prepare("UPDATE " + t + " SET " + en.map(x => x[0] + " = ?").join(",") + w.sql)
.bind(...vs, ...w.params).run();
return jr(q, { data: d, error: null });
}
if (a === "delete") {
const w = bw(t, b.filters, b.orFilter, true);
if (!w.sql) return jr(q, { data: null, error: { message: "Bad delete" } }, 400);
await env.DB.prepare("DELETE FROM " + t + w.sql).bind(...w.params).run();
return jr(q, { data: { deleted: true }, error: null });
}
return jr(q, { data: null, error: { message: "Bad action" } }, 400);
} catch (e) {
return jr(q, { data: null, error: { message: String(e.message || e) } }, 400);
}
}
if (env.ASSETS) return env.ASSETS.fetch(q);
if (m === "GET" && p === "/") {
if (!env.DB) return hr(q, false, "DB Missing", "Add D1 DB");
try {
await initDb(env.DB);
return hr(q, true, "JoliLink Secured Cloudflare D1 Live!", "Database, Live Auto-Updates & security firewall active!");
} catch (e) {
return hr(q, false, "D1 Error", String(e.message || e));
}
}
return jr(q, { data: null, error: { message: "Not found" } }, 404);
},
async scheduled(event, env, ctx) {
ctx.waitUntil(runLiveCron(event, env));
}
};
