// Money widget for iPhone. Paste this into the free app Scriptable and name the script Money.
// Tap Needs or Wants on the widget to add spending. Tap "Sync widget" in Money to bring it in and send the new amounts back.
// Tinted and clear Home Screens turn every solid box white, so the boxes here are see-through and the text is solid.
const C = {bg: new Color("#ffffff"), ink: new Color("#131a33"), mu: new Color("#4f566b"), needs: new Color("#1c3170", 0.14), needsText: new Color("#1c3170"), wants: new Color("#ffa05c", 0.32), wantsText: new Color("#5a2808")};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const files = FileManager.local();
const path = files.joinPath(files.documentsDirectory(), "money-widget.json"), waitingPath = files.joinPath(files.documentsDirectory(), "money-waiting.json");

const noon = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const gap = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// Indian commas: 1,20,000
const rupees = n => { const s = String(Math.round(n)); return "₹" + (s.length < 4 ? s : s.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ",") + "," + s.slice(-3)); };
const dayText = d => `${noon(d).getDate()} ${MONTHS[noon(d).getMonth()]}`;
const dueText = (d, t) => { const n = gap(t, d); return n < 0 ? "late" : n === 0 ? "due today" : n === 1 ? "due tomorrow" : "due " + WEEK[noon(d).getDay()]; };

function parse(raw) {
  let d; try { d = JSON.parse(raw); } catch (e) { d = JSON.parse(decodeURIComponent(raw)); }
  const day = s => /^\d{4}-\d\d-\d\d$/.test(s), ok = d && d.v === 2 && day(d.from) && Array.isArray(d.days) && d.days.length && d.days.every(x => x.length === 3 && x.every(Number.isFinite) && x[2] > 0) && Array.isArray(d.bills) && d.bills.every(b => day(b[1]) && Number.isFinite(b[2])) && ["needs", "wants"].every(p => Array.isArray(d.cats[p])) && Array.isArray(d.accts) && Array.isArray(d.got);
  if (!ok) throw new Error("These are not amounts from Money"); return d;
}
function load() { try { return files.fileExists(path) ? parse(files.readString(path)) : null; } catch (e) { return null; } }
// Spending added on the widget that Money does not have yet.
function waiting() { try { const l = files.fileExists(waitingPath) ? JSON.parse(files.readString(waitingPath)) : []; return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function keep(l, clear) { files.writeString(waitingPath, JSON.stringify(l)); if (l.length || clear) Pasteboard.copy("money-widget:" + JSON.stringify(l)); }
function todayOf(d) {
  const t = iso(new Date()), i = d ? gap(d.from, t) : -1; if (!d || i < 0 || i >= d.days.length) return null;
  const left = {needs: d.days[i][0], wants: d.days[i][1]}, wait = waiting();
  // Spending from today comes off today. Older spending is shared over the days that are left, as Money does it.
  for (const e of wait) left[e.pot] -= e.date.slice(0, 10) === t ? e.amt : e.amt / d.days[i][2];
  const needs = Math.max(0, Math.floor(left.needs + 1e-6)), wants = Math.max(0, Math.floor(left.wants + 1e-6)), bill = d.bills.filter(b => gap(t, b[1]) <= 5).sort((a, b) => a[1] < b[1] ? -1 : 1)[0];
  return {needs, wants, all: needs + wants, bill: bill ? {name: String(bill[0]), when: dueText(bill[1], t), amt: bill[2]} : null, updated: wait.length ? `${wait.length} to sync` : i === 0 ? "Updated today" : i === 1 ? "Updated yesterday" : "Updated " + dayText(d.from)};
}
const link = what => { const u = URLScheme.forRunningScript(); return u + (u.includes("?") ? "&" : "?") + "add=" + what; };

function text(to, s, font, color, fit = 0.5) { const t = to.addText(s); t.font = font; if (color) t.textColor = color; t.lineLimit = 1; t.minimumScaleFactor = fit; return t; }
function tile(to, name, amt, bg, color, w, h, tap) {
  const s = to.addStack(); if (tap) s.url = link(tap); s.layoutVertically(); s.backgroundColor = bg; s.cornerRadius = 12; s.size = new Size(w, h); s.setPadding(5, 10, 5, 6);
  const a = s.addStack(); text(a, name, Font.mediumSystemFont(12), color); a.addSpacer(); if (tap) text(a, "+", Font.semiboldSystemFont(15), color);
  const b = s.addStack(); text(b, rupees(amt), Font.semiboldSystemFont(17), color); b.addSpacer();
}
function build(family) {
  const w = new ListWidget(), m = todayOf(load()), lock = String(family).startsWith("accessory");
  const next = new Date(); next.setHours(24, 1, 0, 0); w.refreshAfterDate = new Date(Math.min(+next, Date.now() + 15 * 60000)); w.url = link("menu"); // new amount every midnight, new spending within minutes
  if (!lock) { w.backgroundColor = C.bg; w.setPadding(14, 14, 12, 14); }
  if (!m) { text(w, "Money", Font.semiboldSystemFont(lock ? 14 : 18), lock ? null : C.ink); const t = w.addText("Open Money and tap Sync widget"); t.font = Font.mediumSystemFont(lock ? 12 : 14); t.minimumScaleFactor = 0.6; if (!lock) t.textColor = C.mu; return w; }
  if (family === "accessoryInline") { text(w, `Spend ${rupees(m.all)} today`, Font.mediumSystemFont(14)); return w; }
  if (family === "accessoryCircular") { const t = text(w, rupees(m.all), Font.semiboldSystemFont(18), null, 0.4); t.centerAlignText(); return w; }
  if (lock) { text(w, "You can spend", Font.mediumSystemFont(12)); text(w, rupees(m.all) + " today", Font.semiboldSystemFont(20)); text(w, `Needs ${rupees(m.needs)}, wants ${rupees(m.wants)}`, Font.mediumSystemFont(12)); return w; }
  if (family === "small") {
    text(w, "You can spend", Font.mediumSystemFont(13), C.ink); text(w, rupees(m.all), Font.semiboldSystemFont(38), C.ink, 0.4); text(w, m.updated, Font.mediumSystemFont(11), C.mu);
    w.addSpacer(); const r = w.addStack(); tile(r, "Needs", m.needs, C.needs, C.needsText, 62, 48); r.addSpacer(); tile(r, "Wants", m.wants, C.wants, C.wantsText, 62, 48); return w;
  }
  const top = w.addStack(); top.centerAlignContent();
  const left = top.addStack(); left.layoutVertically(); text(left, "You can spend", Font.mediumSystemFont(15), C.ink); text(left, rupees(m.all), Font.semiboldSystemFont(50), C.ink, 0.4); text(left, "today", Font.mediumSystemFont(15), C.ink);
  top.addSpacer(); const right = top.addStack(); right.layoutVertically(); tile(right, "Needs", m.needs, C.needs, C.needsText, 112, 48, "needs"); right.addSpacer(6); tile(right, "Wants", m.wants, C.wants, C.wantsText, 112, 48, "wants");
  w.addSpacer(); const foot = w.addStack(); foot.centerAlignContent();
  if (m.bill) { text(foot, `${m.bill.name} ${m.bill.when}, ${rupees(m.bill.amt)}`, Font.semiboldSystemFont(12), C.ink, 0.7); foot.addSpacer(8); }
  text(foot, m.updated, Font.mediumSystemFont(12), C.mu, 0.7); return w;
}

// Type an amount, then tap what it was for. That saves it.
async function add(pot) {
  const d = load(); if (!d) return say("Open Money first", "Tap Sync widget in Money. Then you can add spending here.");
  const a = new Alert(), cats = d.cats[pot].length ? d.cats[pot] : ["Other"]; a.title = "I spent on " + pot; a.message = "Type the amount, then tap what it was for."; a.addTextField("₹0").setDecimalPadKeyboard();
  cats.forEach(c => a.addAction(c)); a.addCancelAction("Cancel"); const c = await a.presentAlert(); if (c < 0) return;
  const amt = Math.round(Number(a.textFieldValue(0).replace(/[₹,\s]/g, "")) * 100) / 100; if (!(amt > 0 && amt < 1e7)) return say("Not saved", "Type an amount first, for example 120.");
  let acct = d.accts[0] || ""; if (d.accts.length > 1) { const b = new Alert(); b.title = `${rupees(amt)}, ${cats[c]}`; b.message = "Paid by"; d.accts.forEach(x => b.addAction(x)); b.addCancelAction("Cancel"); const n = await b.presentAlert(); if (n < 0) return; acct = d.accts[n]; }
  const now = new Date(); keep([...waiting(), {id: "w" + now.getTime().toString(36) + Math.random().toString(36).slice(2, 7), date: iso(now) + "T" + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0"), amt, pot, cat: cats[c], acct}]);
  const m = todayOf(load()); await say("Saved " + rupees(amt), m ? `${rupees(m[pot])} left for ${pot} today. Tap Sync widget in Money when you open it.` : "Tap Sync widget in Money when you open it.");
}
async function say(title, message) { const a = new Alert(); a.title = title; a.message = message; a.addAction("OK"); await a.presentAlert(); }
async function menu() {
  const l = waiting(), last = l[l.length - 1], a = new Alert(); a.title = "Money"; if (l.length) a.message = `${l.length} to sync. Open Money and tap Sync widget.`;
  a.addAction("I spent on needs"); a.addAction("I spent on wants"); a.addAction("See the widget"); if (last) a.addDestructiveAction(`Remove ${rupees(last.amt)}, ${last.cat}`); a.addCancelAction("Close");
  const n = await a.presentAlert(); if (n === 0) await add("needs"); else if (n === 1) await add("wants"); else if (n === 2) await build("medium").presentMedium(); else if (n === 3) { keep(l.slice(0, -1), true); await say("Removed", `${rupees(last.amt)}, ${last.cat}`); }
}
async function receive(raw) {
  let d; try { d = parse(raw); } catch (e) { return say("Not updated", "The amounts could not be read. In Money, open More, iPhone widget and copy the widget again."); }
  files.writeString(path, JSON.stringify(d)); const l = waiting().filter(e => !d.got.includes(e.id)); keep(l); const m = todayOf(d);
  await say(l.length ? "One more step" : "Widget updated", l.length ? `${l.length} to sync. Go back to Money and tap Sync widget once more, then allow paste.` : m ? `You can spend ${rupees(m.all)} today. The widget can take a few minutes to change.` : "Saved.");
}

const q = args.queryParameters || {};
if (config.runsInWidget) Script.setWidget(build(config.widgetFamily));
else if (q.d) await receive(q.d);
else if (q.add === "needs" || q.add === "wants") await add(q.add);
else await menu();
Script.complete();
