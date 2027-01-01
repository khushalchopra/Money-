// Money widget for iPhone. Paste this into the free app Scriptable and name the script Money.
// The Money app sends the amounts when you tap "Update widget". They stay on this iPhone.
const C = {bg: new Color("#ffffff"), ink: new Color("#131a33"), mu: new Color("#4f566b"), needs: new Color("#1c3170"), white: new Color("#ffffff"), wants: new Color("#ffb988"), wantsText: new Color("#37190a")};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const files = FileManager.local();
const path = files.joinPath(files.documentsDirectory(), "money-widget.json");

const noon = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const gap = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// Indian commas: 1,20,000
const rupees = n => { const s = String(Math.round(n)); return "₹" + (s.length < 4 ? s : s.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ",") + "," + s.slice(-3)); };
const dayText = d => `${noon(d).getDate()} ${MONTHS[noon(d).getMonth()]}`;
const dueText = (d, t) => { const n = gap(t, d); return n < 0 ? "late" : n === 0 ? "due today" : n === 1 ? "due tomorrow" : "due " + WEEK[noon(d).getDay()]; };

function parse(raw) {
  let d; try { d = JSON.parse(raw); } catch (e) { d = JSON.parse(decodeURIComponent(raw)); }
  const day = s => /^\d{4}-\d\d-\d\d$/.test(s), ok = d && d.v === 1 && day(d.from) && Array.isArray(d.days) && d.days.length && d.days.every(x => x.length === 2 && x.every(Number.isFinite)) && Array.isArray(d.bills) && d.bills.every(b => day(b[1]) && Number.isFinite(b[2]));
  if (!ok) throw new Error("These are not amounts from Money"); return d;
}
function load() { try { return files.fileExists(path) ? parse(files.readString(path)) : null; } catch (e) { return null; } }
function todayOf(d) {
  const t = iso(new Date()), i = d ? gap(d.from, t) : -1; if (!d || i < 0 || i >= d.days.length) return null;
  const [needs, wants] = d.days[i], bill = d.bills.filter(b => gap(t, b[1]) <= 5).sort((a, b) => a[1] < b[1] ? -1 : 1)[0];
  return {needs, wants, all: needs + wants, bill: bill ? {name: String(bill[0]), when: dueText(bill[1], t), amt: bill[2]} : null, updated: i === 0 ? "Updated today" : i === 1 ? "Updated yesterday" : "Updated " + dayText(d.from)};
}

function text(to, s, font, color, fit = 0.5) { const t = to.addText(s); t.font = font; if (color) t.textColor = color; t.lineLimit = 1; t.minimumScaleFactor = fit; return t; }
function tile(to, name, amt, bg, color, w, h) {
  const s = to.addStack(); s.layoutVertically(); s.backgroundColor = bg; s.cornerRadius = 12; s.size = new Size(w, h); s.setPadding(5, 10, 5, 6);
  const a = s.addStack(); text(a, name, Font.mediumSystemFont(12), color); a.addSpacer();
  const b = s.addStack(); text(b, rupees(amt), Font.semiboldSystemFont(17), color); b.addSpacer();
}
function build(family) {
  const w = new ListWidget(), m = todayOf(load()), lock = String(family).startsWith("accessory");
  const next = new Date(); next.setHours(24, 1, 0, 0); w.refreshAfterDate = next; // the amount changes every midnight
  if (!lock) { w.backgroundColor = C.bg; w.setPadding(14, 14, 12, 14); }
  if (!m) { text(w, "Money", Font.semiboldSystemFont(lock ? 14 : 18), lock ? null : C.ink); const t = w.addText("Open Money and tap Update widget"); t.font = Font.mediumSystemFont(lock ? 12 : 14); t.minimumScaleFactor = 0.6; if (!lock) t.textColor = C.mu; return w; }
  if (family === "accessoryInline") { text(w, `Spend ${rupees(m.all)} today`, Font.mediumSystemFont(14)); return w; }
  if (family === "accessoryCircular") { const t = text(w, rupees(m.all), Font.semiboldSystemFont(18), null, 0.4); t.centerAlignText(); return w; }
  if (lock) { text(w, "You can spend", Font.mediumSystemFont(12)); text(w, rupees(m.all) + " today", Font.semiboldSystemFont(20)); text(w, `Needs ${rupees(m.needs)}, wants ${rupees(m.wants)}`, Font.mediumSystemFont(12)); return w; }
  if (family === "small") {
    text(w, "You can spend", Font.mediumSystemFont(13), C.ink); text(w, rupees(m.all), Font.semiboldSystemFont(38), C.ink, 0.4); text(w, m.updated, Font.mediumSystemFont(11), C.mu);
    w.addSpacer(); const r = w.addStack(); tile(r, "Needs", m.needs, C.needs, C.white, 62, 48); r.addSpacer(); tile(r, "Wants", m.wants, C.wants, C.wantsText, 62, 48); return w;
  }
  const top = w.addStack(); top.centerAlignContent();
  const left = top.addStack(); left.layoutVertically(); text(left, "You can spend", Font.mediumSystemFont(15), C.ink); text(left, rupees(m.all), Font.semiboldSystemFont(50), C.ink, 0.4); text(left, "today", Font.mediumSystemFont(15), C.ink);
  top.addSpacer(); const right = top.addStack(); right.layoutVertically(); tile(right, "Needs", m.needs, C.needs, C.white, 112, 48); right.addSpacer(6); tile(right, "Wants", m.wants, C.wants, C.wantsText, 112, 48);
  w.addSpacer(); const foot = w.addStack(); foot.centerAlignContent();
  if (m.bill) { text(foot, `${m.bill.name} ${m.bill.when}, ${rupees(m.bill.amt)}`, Font.semiboldSystemFont(12), C.ink, 0.7); foot.addSpacer(8); }
  text(foot, m.updated, Font.mediumSystemFont(12), C.mu, 0.7); return w;
}

const sent = args.queryParameters && args.queryParameters.d;
if (config.runsInWidget) Script.setWidget(build(config.widgetFamily));
else if (sent) {
  const a = new Alert();
  try { files.writeString(path, JSON.stringify(parse(sent))); const m = todayOf(load()); a.title = "Widget updated"; a.message = m ? `You can spend ${rupees(m.all)} today. The widget changes in a moment.` : "Saved."; }
  catch (e) { a.title = "Not updated"; a.message = "The amounts could not be read. Open Money and tap Update widget again."; }
  a.addAction("OK"); await a.presentAlert();
} else await build("medium").presentMedium();
Script.complete();
