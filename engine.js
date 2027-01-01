"use strict";
/* Money app: all calculations. No screens here, so everything can be tested on its own. */
const KEY = 'money.v20', APP_VERSION = '27 (1 Jan 2027)', GST = 0.18;
const NEUTRAL = new Set(['Lending', 'Borrowing', 'Savings and Investments', 'Transfer']);
const SOURCES = ['Account Work', 'Video Editing', 'Trading Profit', 'Other Work', 'Gift', 'Interest'];
const RENAMED = {'Petrol and Car': 'Petrol', 'Gifts and Donation': 'Gifts Given'};
// Where the categories of the old app go when the plan has no category with the same name.
const OLD_TO_NEW = {'Food and Dining': 'Food', 'Petrol and Car': 'Petrol', 'Bills and Utilities': 'Bills', 'Subscriptions': 'Bills', 'Eating out': 'Food', 'Insurance': 'Bills', 'Bank and Card Fees': 'Bills', 'Others': 'Other'};
const START_CATS = ['Groceries', 'Food', 'Petrol', 'Shopping', 'Other'];

let clock = () => new Date();
let S = null, memo = {};
const pad = n => String(n).padStart(2, '0');
const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
const dayOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dayOf(clock());
const nowLocal = () => { const d = clock(); return `${dayOf(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const mk = iso => iso.slice(0, 7);
const at = iso => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const shiftMonth = (k, n) => { const [y, m] = k.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const daysIn = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const addDays = (iso, n) => { const d = at(iso); d.setDate(d.getDate() + n); return dayOf(d); };
const daysBetween = (a, b) => Math.round((at(b) - at(a)) / 864e5);
const addMonths = (iso, n) => { const k = shiftMonth(mk(iso), n); return `${k}-${pad(Math.min(+iso.slice(8, 10), daysIn(k)))}`; };
const uid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const num = s => { const n = parseFloat(String(s ?? '').replace(/[,₹\s]/g, '').replace('−', '-')); return isFinite(n) ? n : 0; };

function blank() { return {app: 'money', version: 2, anchor: nowLocal(), accounts: [{name: 'Bank', kind: 'Bank', base: 0}, {name: 'Cash', kind: 'Cash', base: 0}], tx: [], people: [], plans: [], cards: {}, moves: [], budget: null, pots: null, bills: [], goals: [], fund: '', cats: {needs: ['Groceries', 'Petrol', 'Bills', 'Gym'], wants: ['Eating out', 'Shopping', 'Movies', 'Other']}, checked: {}, lastBackup: null, lastAcct: 'Bank', unit: 'rs'}; }
// Brings data from any version into one shape. "live" says if an entry changes the account balances.
function normal(d) {
  const o = {...blank(), ...d, version: 2}; if (d.version !== 2 && d.anchor) o.since = String(d.anchor).slice(0, 10);
  if (!o.budget || typeof o.budget.months !== 'object' || !o.budget.months || !Object.keys(o.budget.months).length || !o.budget.start) o.budget = null; // the old app had another "budget"
  // The earlier app divided by amounts. Its locked payments become fixed bills, and the money is divided again at the start.
  if (o.pots && o.pots.v !== 2) { const l = o.pots.plan && Array.isArray(o.pots.plan.locked) ? o.pots.plan.locked : []; if (!Array.isArray(d.bills)) o.bills = l.map(x => ({id: String(x.id || uid()), name: String(x.name || 'Bill'), amt: num(x.amt), to: x.to || '', day: 1, since: today()})); o.pots = null; }
  if (o.pots && (!o.pots.pct || !o.pots.base || !o.pots.end)) o.pots = null;
  for (const k of ['accounts', 'tx', 'people', 'plans', 'moves', 'bills', 'goals']) o[k] = (Array.isArray(o[k]) ? o[k] : []).map(x => ({...x}));
  o.cards = {...(o.cards || {})}; o.checked = {...(o.checked || {})}; delete o.categories;
  const c0 = blank().cats, c = o.cats || {}; o.cats = {needs: Array.isArray(c.needs) ? [...c.needs] : c0.needs, wants: Array.isArray(c.wants) ? [...c.wants] : c0.wants};
  for (const b of o.bills) {
    b.amt = Math.abs(num(b.amt)); b.day = Math.min(31, Math.max(1, Math.round(num(b.day)) || 1)); b.since = /^\d{4}-\d\d-\d\d$/.test(b.since) ? b.since : today();
    b.every = EVERY[b.every] ? b.every : '1m'; b.from = String(b.from || ''); b.pot = b.pot === 'wants' ? 'wants' : 'needs'; if (!/^\d{4}-\d\d$/.test(b.stop || '')) delete b.stop;
  }
  for (const g of o.goals) g.price = Math.abs(num(g.price));
  for (const a of o.accounts) a.base = num(a.base);
  for (const t of o.tx) {
    t.id = String(t.id || uid()); t.amt = Math.abs(num(t.amt)); t.date = String(t.date || nowLocal()); if (t.date.length === 10) t.date += 'T12:00';
    for (const k of ['desc', 'cat', 'acct', 'to', 'tags', 'person']) t[k] = t[k] == null ? '' : String(t[k]);
    if (t.cat === 'Gifts and Donation') t.cat = 'Gifts Given';
    if (!['Expense', 'Income', 'Transfer'].includes(t.type)) t.type = 'Expense';
    t.live = !!(t.live || (d.version !== 2 && t.date > (d.anchor || '')));
  }
  return o;
}
const touch = () => { memo = {}; };
const sortTx = () => { S.tx.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0); touch(); };
function use(d) { S = normal(d); sortTx(); return S; }

/* ---------- accounts, people, net worth ---------- */
const acctOf = n => S.accounts.find(a => a.name === n);
const isCard = a => !!a && a.kind === 'Credit card';
const isSaving = a => !!a && (a.kind === 'Savings' || a.kind === 'Investments');
function effect(t, name) { let v = 0; if (t.acct === name) v += t.type === 'Income' ? t.amt : -t.amt; if (t.type === 'Transfer' && t.to === name) v += t.amt; return v; }
function balance(a, until) { let b = +a.base || 0; for (const t of S.tx) if (t.live && (!until || t.date.slice(0, 10) <= until)) b += effect(t, a.name); return r2(b); }
function people() { const m = new Map(S.people.map(p => [p.name, p])); for (const t of S.tx) if (t.person && !m.has(t.person)) m.set(t.person, {name: t.person, rel: 'Friend', opening: 0}); return [...m.values()]; }
// More than 0: they owe you. Less than 0: you owe them. "skip" leaves out the entry being edited.
function owed(name, skip) {
  const p = S.people.find(x => x.name === name); let v = p ? +p.opening || 0 : 0;
  for (const t of S.tx) { if (t.person !== name || t.id === skip) continue; if (t.cat === 'Lending') v += t.type === 'Expense' ? t.amt : -t.amt; else if (t.cat === 'Borrowing') v += t.type === 'Income' ? -t.amt : t.amt; }
  return r2(v);
}
function totals() {
  let have = 0, dues = 0; for (const a of S.accounts) { const b = balance(a); if (isCard(a)) dues -= b; else have += b; }
  const ps = people().map(p => owed(p.name)), toMe = ps.filter(v => v > 0).reduce((a, v) => a + v, 0), iOwe = -ps.filter(v => v < 0).reduce((a, v) => a + v, 0);
  const emi = S.plans.reduce((a, p) => a + planLeft(p).principal, 0);
  return {have: r2(have), dues: r2(dues), toMe: r2(toMe), iOwe: r2(iOwe), emi: r2(emi), net: r2(have - dues + toMe - iOwe - emi)};
}

/* ---------- EMIs ---------- */
function schedule(p) {
  const n = Math.max(1, Math.round(+p.months || 1)), P = +p.principal || 0, r = (+p.rate || 0) / 1200, out = []; let bal = P;
  const emi = r2(r ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n);
  for (let i = 0; i < n; i++) { const int = r2(bal * r), pr = i === n - 1 ? r2(bal) : r2(emi - int); bal = r2(bal - pr); out.push({principal: pr, interest: int, total: r2(pr + int * (1 + GST)), date: addMonths(p.first, i)}); }
  return out;
}
function planLeft(p) { const s = schedule(p), left = p.stopped || p.closed ? [] : s.slice(p.posted || 0); return {n: left.length, principal: r2(left.reduce((a, x) => a + x.principal, 0)), next: left[0] || null, last: left[left.length - 1] || null, total: p.total || (p.offset || 0) + s.length, paid: (p.offset || 0) + (p.posted || 0)}; }
function planCost(p) { const s = schedule(p), interest = r2(s.reduce((a, x) => a + x.interest, 0)), fee = +p.fee || 0; return {monthly: s[0].total, extra: r2((interest + fee) * (1 + GST))}; }
function postDue() {
  let n = 0; const t0 = today();
  for (const p of S.plans) { if (p.stopped || p.closed) continue; const s = schedule(p), tot = p.total || (p.offset || 0) + s.length;
    while ((p.posted || 0) < s.length && s[p.posted || 0].date <= t0) { const i = p.posted || 0, x = s[i];
      const put = (id, o) => { if (!S.tx.some(t => t.id === id)) S.tx.push({id, type: 'Expense', acct: p.acct, to: '', tags: 'emi', person: '', live: true, made: +clock(), plan: p.id, ...o}); };
      put(`emi-${p.id}-${i}`, {date: x.date + 'T12:00', desc: `${p.item}, EMI ${(p.offset || 0) + i + 1} of ${tot}`, cat: p.cat || 'Bills', amt: x.principal});
      if (x.interest > 0) put(`emi-${p.id}-${i}-int`, {date: x.date + 'T12:01', desc: `${p.item}, EMI interest and GST`, cat: 'Bank and Card Fees', amt: r2(x.interest * (1 + GST))});
      p.posted = i + 1; n++; } }
  if (n) sortTx(); return n;
}
// Paying off early: the real payment is recorded, so net worth only changes by the difference.
function payOff(p, amt, acct) { const left = planLeft(p).principal; if (amt > 0) S.tx.push({id: `emi-${p.id}-off`, date: nowLocal(), desc: `${p.item}, EMI paid off early`, cat: p.cat || 'Bills', type: 'Expense', amt: r2(amt), acct, to: '', tags: 'emi', person: '', live: true, made: +clock(), plan: p.id}); p.closed = today(); sortTx(); return r2(left - amt); }

/* ---------- card bills ---------- */
// The bill is what you owed on the bill date, less what you paid after it. It stays until it is paid, also when it is late.
function cardBill(a) {
  const c = S.cards[a.name]; if (!c || !c.billDay || !c.dueDay) return null;
  const t0 = today(), day = (k, d) => `${k}-${pad(Math.min(d, daysIn(k)))}`; let st = day(mk(t0), c.billDay); if (st > t0) st = day(shiftMonth(mk(t0), -1), c.billDay);
  const look = s => { const due = day(shiftMonth(mk(s), c.dueDay > c.billDay ? 0 : 1), c.dueDay); let paid = 0; for (const t of S.tx) if (t.live && t.date.slice(0, 10) > s && t.date.slice(0, 10) <= t0) { const v = effect(t, a.name); if (v > 0) paid += v; } return {acct: a.name, due, days: daysBetween(t0, due), amt: r2(Math.max(0, -balance(a, s) - paid))}; };
  const ps = day(shiftMonth(mk(st), -1), c.billDay), known = [c.from || '', S.since || ''].sort()[1], before = ps >= known ? look(ps) : {amt: 0}; if (before.amt > 0 && before.days < 0) return before;
  const now = look(st); return now.amt > 0 ? now : null;
}

/* ---------- the plan ---------- */
const planFor = k => { if (!S.budget) return null; const ks = Object.keys(S.budget.months).sort(); let p = null; for (const x of ks) if (x <= k) p = S.budget.months[x]; return p || S.budget.months[ks[0]]; };
const isRefund = t => t.type === 'Income' && t.cat === 'Refund';
const isIncome = t => t.type === 'Income' && t.cat !== 'Refund' && !NEUTRAL.has(t.cat);
const isSpend = t => t.type === 'Expense' && !NEUTRAL.has(t.cat);
function groupOf(t, cats) {
  if (!isSpend(t) && !isRefund(t)) return null; if (t.plan || /\bemi\b/.test(t.tags)) return 'Bills';
  const c = isRefund(t) ? t.grp || 'Other' : t.cat; if (c === 'Bills') return c;
  const hit = cats.find(x => x.toLowerCase() === c.toLowerCase()); if (hit) return hit;
  const m = OLD_TO_NEW[c]; return m === 'Bills' || cats.includes(m) ? m : 'Other';
}
const catNames = k => { const p = planFor(k || mk(today())); return p ? p.cats.map(c => c[0]) : START_CATS; };
function savePlan(plan, open) { const k = mk(today()); if (!S.budget) S.budget = {start: k, open: 0, months: {}}; S.budget.months[k] = {pct: plan.pct, bills: plan.bills, cats: plan.cats.map(c => [c[0], c[1]])}; if (open != null) S.budget.open = open; touch(); }
function planNeed(p) { const t = p.bills + p.cats.reduce((a, c) => a + c[1], 0); return Math.ceil(t / (1 - p.pct / 100)); }
// EMI payments that fall in the 10 days after a payment comes in.
function emiDue(from, to) { let v = 0; for (const p of S.plans) { if (p.stopped || p.closed) continue; for (const x of schedule(p)) if (x.date >= from && x.date <= to) v += x.total; } return v; }

// One month of the plan. Money is divided only when it has come in.
function budget(k) {
  if (!S.budget || k < S.budget.start) return null; if (memo[k]) return memo[k];
  const prev = k > S.budget.start ? budget(shiftMonth(k, -1)) : null, plan = planFor(k), cats = plan.cats.map(c => c[0]), names = ['Bills', ...cats];
  const g = {}, cut = {}; if (prev) for (const n of prev.names) if (prev.g[n].left < 0) { const to = names.includes(n) ? n : 'Other'; cut[to] = (cut[to] || 0) - prev.g[n].left; }
  for (const n of names) { const base = n === 'Bills' ? plan.bills : plan.cats.find(c => c[0] === n)[1]; g[n] = {plan: base, cut: Math.min(base, r2(cut[n] || 0)), limit: r2(Math.max(0, base - (cut[n] || 0))), got: 0, moved: 0, spent: 0, left: 0}; }
  const m = {k, plan, names, cats, g, saved: 0, income: 0, count: 0, extra: 0, hole: 0, pool: 0, moves: 0};
  m.pool = r2(prev ? prev.end : S.budget.open || 0);
  const list = S.tx.filter(t => mk(t.date) === k).reverse();
  const divide = (amt, day) => {
    if (m.hole > 0) { const h = Math.min(m.hole, amt); m.hole = r2(m.hole - h); amt = r2(amt - h); }
    const gap = n => r2(g[n].limit - g[n].got);
    const soon = emiDue(day, addDays(day, 10)); if (soon > 0 && amt > 0) { let sp = 0; for (const t of list) if (t.date.slice(0, 10) < day && groupOf(t, cats) === 'Bills' && !isSaving(acctOf(t.acct))) sp += isRefund(t) ? -t.amt : t.amt; const x = r2(Math.max(0, Math.min(amt, gap('Bills'), soon - (g.Bills.got - sp)))); g.Bills.got = r2(g.Bills.got + x); amt = r2(amt - x); }
    const tot = r2(names.reduce((a, n) => a + gap(n), 0)), use = Math.min(amt, tot); let rest = use;
    if (use > 0) { const share = names.map(n => [n, use === tot ? gap(n) : Math.floor(use * gap(n) / tot)]); for (const [n, v] of share) { g[n].got = r2(g[n].got + v); rest = r2(rest - v); } for (const n of names.slice().sort((a, b) => gap(b) - gap(a))) { if (rest <= 0) break; const v = Math.min(rest, gap(n)); g[n].got = r2(g[n].got + v); rest = r2(rest - v); } }
    m.extra = r2(m.extra + amt - use);
  };
  if (m.pool > 0) divide(m.pool, k + '-01'); else m.hole = -m.pool || 0;
  for (const t of list) if (isIncome(t) && !isSaving(acctOf(t.acct))) { const sv = Math.min(t.amt, Math.round(t.amt * plan.pct / 100)); m.saved = r2(m.saved + sv); m.income = r2(m.income + t.amt); m.count++; divide(r2(t.amt - sv), t.date.slice(0, 10)); }
  for (const t of list) { const n = groupOf(t, cats); if (n && !isSaving(acctOf(t.acct))) g[n].spent = r2(g[n].spent + (isRefund(t) ? -t.amt : t.amt)); }
  for (const x of S.moves) if (mk(x.date) === k) { const a = names.includes(x.from) ? x.from : 'Other', b = names.includes(x.to) ? x.to : 'Other'; g[a].moved = r2(g[a].moved - x.amt); g[b].moved = r2(g[b].moved + x.amt); m.moves++; }
  for (const n of names) { g[n].have = r2(g[n].got + g[n].moved); g[n].left = r2(g[n].have - g[n].spent); }
  m.left = r2(cats.reduce((a, n) => a + g[n].left, 0)); m.end = r2(m.extra - m.hole + names.reduce((a, n) => a + g[n].left, 0));
  m.daysLeft = k === mk(today()) ? daysIn(k) - +today().slice(8) + 1 : daysIn(k); m.perDay = Math.max(0, Math.floor(m.left / m.daysLeft));
  return memo[k] = m;
}
// Runs a "what if" without changing the real data.
function whatIf(fn, out) { const keep = S; S = {...S, tx: S.tx.slice(), moves: S.moves.slice()}; touch(); try { fn(S); sortTx(); return out(); } finally { S = keep; touch(); } }
// A first plan from the last 3 full months, rounded to 500.
function suggestPlan() {
  const cur = mk(today()), ks = [1, 2, 3].map(i => shiftMonth(cur, -i)).filter(k => S.tx.some(t => mk(t.date) === k && isSpend(t))), sum = {}; if (!ks.length) return {pct: 20, bills: 0, cats: START_CATS.map(c => [c, 0]), from: 0};
  for (const t of S.tx) if (ks.includes(mk(t.date))) { const n = groupOf(t, START_CATS); if (n && !t.plan) sum[n] = (sum[n] || 0) + (isRefund(t) ? -t.amt : t.amt); }
  const av = n => Math.max(0, Math.round((sum[n] || 0) / ks.length / 500) * 500); const emi = S.plans.reduce((a, p) => a + (planLeft(p).next ? planLeft(p).next.total : 0), 0); return {pct: 20, bills: Math.ceil((av('Bills') + emi) / 500) * 500, cats: START_CATS.map(c => [c, av(c)]), from: ks.length};
}

/* ---------- needs, wants, savings, goals ---------- */
// S.pots holds the percentages and what was there at the start. Every payment carries its own share in t.split, so editing or deleting it always adds up.
// Bills, EMIs and RDs are not a pot. Until they are paid, they are held back from Needs or Wants (or from Savings, for an RD).
const POTS = ['needs', 'wants', 'save', 'goals'];
// Trading is a fifth share. Only trading payouts fill it, and new accounts, resets and fees come out of it.
const POTS5 = [...POTS, 'trade'], PAYOUT = 'Trading Profit', TPCT = {needs: 30, wants: 10, save: 30, goals: 10, trade: 20};
// Work income also gives Trading a share. Gifts and other money do not.
const WORK = ['Account Work', 'Video Editing', 'Other Work'], WPCT = {needs: 40, wants: 10, save: 35, goals: 5, trade: 10};
const setOf = src => src === PAYOUT ? 't' : WORK.includes(src) ? 'w' : 'o';
const pctOf = k => !S.pots ? PCT : k === 't' ? S.pots.tpct || TPCT : k === 'w' ? S.pots.wpct || WPCT : S.pots.pct;
const pctFor = src => pctOf(setOf(src));
const POT = {needs: 'Needs', wants: 'Wants', save: 'Savings', goals: 'Goals', trade: 'Trading'};
const PCT = {needs: 40, wants: 15, save: 35, goals: 10};
const isFree = a => !!a && !isSaving(a);
const freeNow = () => r2(S.accounts.filter(isFree).reduce((v, a) => v + balance(a), 0)); // bank and cash, less what is owed on cards
const needOrWant = c => /grocer|petrol|bill|health|medic|insur|work tool|fees|gym|rent\b|educat/i.test(c || '') ? 'needs' : 'wants';
const isEmi = t => !!t.plan || /\bemi\b/.test(t.tags || '');
const potOf = t => isEmi(t) ? 'needs' : POTS5.includes(t.pot) ? t.pot : isSpend(t) ? needOrWant(t.cat) : isRefund(t) ? needOrWant(t.grp) : t.type === 'Transfer' && isSaving(acctOf(t.to)) ? 'save' : 'wants';
const counted = t => !!(S.pots && t.live && t.made > S.pots.made);
const freeChange = t => (isFree(acctOf(t.acct)) ? (t.type === 'Income' ? t.amt : -t.amt) : 0) + (t.type === 'Transfer' && isFree(acctOf(t.to)) ? t.amt : 0);

// Shares in whole rupees. Savings takes what is left after rounding, or the largest share if Savings is 0%.
function splitBy(amt, pct) {
  const o = {}; let rest = r2(amt); for (const p of pct.trade ? POTS5 : POTS) { o[p] = Math.round(amt * pct[p] / 100); rest = r2(rest - o[p]); }
  const to = pct.save ? 'save' : POTS.slice().sort((a, b) => pct[b] - pct[a])[0]; o[to] = r2(o[to] + rest); return o;
}
// How often a bill repeats: a number of months (m) or days (d).
const EVERY = {'1m': 'Every month', '28d': 'Every 28 days', '56d': 'Every 56 days', '84d': 'Every 84 days', '3m': 'Every 3 months', '6m': 'Every 6 months', '12m': 'Every year'};
// The dates of a bill, from its first payment up to a day. "stop" is the first month without a payment.
function billDates(b, to, all) {
  const n = parseInt(b.every || '1m'), out = [], m0 = mk(b.since);
  for (let i = 0; i < 2000; i++) {
    let d; if (/d$/.test(b.every || '')) d = addDays(b.since, i * n); else { const k = shiftMonth(m0, i * n); d = `${k}-${pad(Math.min(b.day, daysIn(k)))}`; }
    if (d > to || (!all && b.stop && mk(d) >= b.stop)) break; if (d >= b.since) out.push(d);
  }
  return out;
}
const paidDates = () => new Set(S.tx.filter(t => t.lock).map(t => t.lock + '|' + t.lockFor));
// The next payments that are not paid yet, oldest first. Empty when the bill is stopped.
function billNext(b, count = 1, all = false, paid = paidDates()) { return billDates(b, addMonths(today(), 14 * Math.max(1, count)), all).filter(d => !paid.has(b.id + '|' + d)).slice(0, count); }
// Starting again leaves out the payments that were skipped while it was stopped.
function billAgain(b) { const d = billDates({...b, stop: ''}, addMonths(today(), 14)).find(x => x >= today()); delete b.stop; if (d) b.since = d; b.upd = Date.now(); }
// The last time it was paid: by "I paid it", or an entry that starts with the same name.
function billLast(b) { const n = b.name.trim().toLowerCase(); return S.tx.find(t => t.lock === b.id || (n.length > 2 && isSpend(t) && (t.desc.toLowerCase() + ' ').startsWith(n + ' '))) || null; }
// Unpaid fixed payments and EMIs up to a day, oldest first.
function dueList(to) {
  const out = [], paid = paidDates();
  for (const b of S.bills) for (const date of billDates(b, to)) {
    if (paid.has(b.id + '|' + date)) continue; const dest = acctOf(b.to), src = acctOf(b.from);
    out.push({kind: 'bill', id: b.id, name: b.name, date, amt: b.amt, to: dest ? b.to : '', from: isFree(src) ? b.from : '', pot: isSaving(dest) ? 'save' : b.pot === 'wants' ? 'wants' : 'needs'});
  }
  for (const p of S.plans) { if (p.stopped || p.closed || !isFree(acctOf(p.acct))) continue; for (const x of schedule(p).slice(p.posted || 0)) if (x.date <= to) out.push({kind: 'emi', id: p.id, name: p.item + ' EMI', date: x.date, amt: x.total, to: '', pot: 'needs'}); }
  return out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
}
const sumDue = (l, pot) => r2(l.reduce((a, x) => a + (!pot || x.pot === pot ? x.amt : 0), 0));
function potState() {
  const P = S.pots; if (!P) return null;
  const t0 = today(), raw = {trade: 0, ...P.base}, list = S.tx.filter(counted), spent = {needs: 0, wants: 0}; let per = {made: P.made, end: P.end};
  for (const t of list) if (t.split && t.split.end && t.made > per.made) per = {made: t.made, end: t.split.end};
  for (const t of list) {
    if (t.split) { for (const p of POTS5) raw[p] += t.split[p] || 0; continue; }
    const v = freeChange(t), p = potOf(t); if (!v) continue;
    if (t.parts) { for (const q of POTS5) { const x = t.parts[q] || 0; raw[q] -= x; if (spent[q] !== undefined && t.made > per.made && t.date.slice(0, 10) === t0) spent[q] += x; } continue; } // one payment from two shares
    raw[p] += v;
    if (t.made > per.made && t.date.slice(0, 10) === t0 && spent[p] !== undefined && !t.lock && !isEmi(t) && (v < 0 || isRefund(t))) spent[p] -= v;
  }
  for (const p of POTS5) raw[p] = r2(raw[p]);
  // No new money by the planned day: spread what is left over 7 more days, every day again.
  const n = daysBetween(t0, per.end) + 1, late = n < 1, days = late ? 7 : n, until = late ? addDays(t0, 6) : per.end, dues = dueList(until);
  const left = {...raw}; left.needs = r2(left.needs - sumDue(dues, 'needs')); left.wants = r2(left.wants - sumDue(dues, 'wants')); left.save = r2(left.save - sumDue(dues, 'save'));
  // When one runs out, Wants and then Needs cover it. After that it eats into savings and goals ("over"), and what nothing covers is "short".
  let miss = 0; for (const p of POTS5) if (left[p] < 0) { miss -= left[p]; left[p] = 0; }
  const take = p => { const v = Math.min(miss, left[p]); left[p] = r2(left[p] - v); miss = r2(miss - v); return v; };
  take('wants'); take('needs'); const over = r2(miss); take('save'); take('goals'); take('trade');
  const safe = {}, next = {};
  for (const p of ['needs', 'wants']) { const s = Math.max(0, spent[p]); safe[p] = Math.max(0, Math.floor(Math.min(left[p], (left[p] + s) / days - s) + 1e-6)); next[p] = Math.floor(left[p] / (late ? 7 : Math.max(1, days - 1)) + 1e-6); }
  return {raw, left, over, short: r2(miss), per, days, late, until, dues, safe, next, spent, drift: r2(freeNow() - P.off - POTS5.reduce((a, p) => a + raw[p], 0))};
}
// The start: what is in bank and cash now, less card dues. "all" splits it four ways, otherwise it is only for spending (an RD that is due is kept first).
function startPots(pct, end, all) {
  const free = freeNow(), have = Math.max(0, free); let base;
  if (all) base = splitBy(have, pct); else { const rd = Math.min(have, sumDue(dueList(end), 'save')), x = pct.needs + pct.wants, rest = r2(have - rd), needs = x ? Math.round(rest * pct.needs / x) : rest; base = {needs, wants: r2(rest - needs), save: rd, goals: 0}; }
  return {v: 2, made: +clock(), end, pct: {...pct}, base, off: r2(free - have), have};
}
// Money that is in the accounts but not on the screens (or the other way round) after a balance was corrected.
// An exact amount for Trading, this time only. The other shares divide the rest in their usual sizes.
function splitExact(amt, pct, ta) {
  const t = r2(Math.max(0, Math.min(amt, ta))), sum = POTS.reduce((a, p) => a + pct[p], 0), q = {}; for (const p of POTS) q[p] = sum ? pct[p] * 100 / sum : p === 'save' ? 100 : 0;
  return {...splitBy(r2(amt - t), q), trade: t};
}
// A trading payment that is bigger than the trading money: what is there is used first, and "rest" pays what is missing.
function tradeParts(amt, have, rest) { const x = r2(Math.max(0, Math.min(amt, have))); return x >= amt ? null : {trade: x, [rest === 'wants' ? 'wants' : 'goals']: r2(amt - x)}; }
// What came into Trading, what went out, and every entry that changed it.
function tradeList() {
  const list = S.tx.filter(t => counted(t) && freeChange(t) && ((t.split && t.split.trade) || potOf(t) === 'trade')).map(t => ({t, v: t.split ? t.split.trade : t.parts ? -(t.parts.trade || 0) : freeChange(t)}));
  return {list, got: r2(list.reduce((a, x) => a + Math.max(0, x.v), 0)), spent: r2(list.reduce((a, x) => a + Math.max(0, -x.v), 0))};
}
function fixDrift() {
  const s = potState(), d = s.drift, b = {...S.pots.base}; if (d > 0) { const x = splitBy(d, S.pots.pct); for (const p of POTS) b[p] = r2(b[p] + x[p]); }
  else { const w = Math.min(-d, s.left.wants); b.wants = r2(b.wants - w); b.needs = r2(b.needs + d + w); } S.pots = {...S.pots, base: b};
}
// What usually comes in each month: the last 3 full months, counted from the first one with income.
function monthlyIncome() {
  const cur = mk(today()), sum = k => S.tx.reduce((a, t) => a + (mk(t.date) === k && isIncome(t) ? t.amt : 0), 0), ks = [3, 2, 1].map(i => sum(shiftMonth(cur, -i))), i = ks.findIndex(v => v > 0);
  return i >= 0 ? ks.slice(i).reduce((a, v) => a + v, 0) / (3 - i) : sum(cur) || (S.pots ? S.pots.have : 0);
}
// Goals fill one after the other. "when" is a month, "now", or empty when nothing comes in for goals.
function goalList() {
  const s = potState(); let money = s ? s.left.goals : 0, need = 0; const rate = monthlyIncome() * (S.pots ? S.pots.pct.goals : 0) / 100;
  return S.goals.map(g => { const got = Math.min(g.price, money); money = r2(money - got); need += g.price - got; const n = Math.ceil(need / rate - 1e-6);
    return {...g, got, when: need < 0.005 ? 'now' : rate > 0 && n <= 600 ? shiftMonth(mk(today()), n) : ''}; });
}
const fundAcct = () => S.accounts.find(a => isSaving(a) && a.name === S.fund) || S.accounts.find(a => isSaving(a) && /emergency/i.test(a.name));

/* ---------- reports ---------- */
function placeOf(t) { let s = t.desc.replace(/\(.*?\)/g, '').split(/\s[\u2013\u2014-]\s|,\s/)[0].trim().replace(/^(upi|pos)\s+/i, ''); if (!s) return null; const w = s.split(/\s+/).slice(0, 3).join(' '); return {key: w.toLowerCase(), name: w[0].toUpperCase() + w.slice(1)}; }
function stats(k) {
  const r = {inc: 0, out: 0, byCat: {}, bySrc: {}, byAcct: {}, place: {}, dow: [0, 0, 0, 0, 0, 0, 0], fees: 0}, cats = catNames(k), add = (o, n, v) => { o[n] = r2((o[n] || 0) + v); };
  for (const t of S.tx) { if (mk(t.date) !== k) continue;
    if (isIncome(t)) { r.inc = r2(r.inc + t.amt); add(r.bySrc, t.cat || 'Other Work', t.amt); }
    else if (isSpend(t) || isRefund(t)) { const v = isRefund(t) ? -t.amt : t.amt; r.out = r2(r.out + v); add(r.byCat, groupOf(t, cats), v); add(r.byAcct, t.acct, v); r.dow[at(t.date).getDay()] += v; if (t.cat === 'Bank and Card Fees') r.fees = r2(r.fees + v); const p = placeOf(t); if (p && v > 0) { const x = r.place[p.key] || (r.place[p.key] = {name: p.name, amt: 0, n: 0}); x.amt = r2(x.amt + v); x.n++; } } }
  return r;
}
function regular() { const cur = mk(today()), ks = [0, 1, 2, 3, 4, 5].map(i => shiftMonth(cur, -i)), m = {}; for (const k of ks) for (const [key, p] of Object.entries(stats(k).place)) { const x = m[key] || (m[key] = {name: p.name, amt: 0, months: 0}); x.amt += p.amt; x.months++; } return Object.values(m).filter(x => x.months >= 3).map(x => ({name: x.name, avg: r2(x.amt / x.months), months: x.months})).sort((a, b) => b.avg - a.avg); }
const daySpend = d => r2(S.tx.reduce((a, t) => t.date.slice(0, 10) === d && isSpend(t) ? a + t.amt : a, 0));

/* ---------- backup files ---------- */
// Joins a file with the data on this phone. Nothing on the phone is lost, and no EMI payment is added twice.
function merge(file, phone) {
  const f = normal(file), p = normal(phone), stamp = file.savedAt || file.lastBackup || 0, byId = new Map(f.tx.map(t => [t.id, t])); let kept = 0;
  for (const t of p.tx) { const o = byId.get(t.id); if (!o) { byId.set(t.id, t); kept++; } else if ((t.upd || 0) > (o.upd || 0)) byId.set(t.id, t); }
  const seen = new Map(), tx = []; let twice = 0;
  for (const t of byId.values()) { if (t.plan) { const key = [t.plan, t.date.slice(0, 10), (/interest|processing fee|paid off early/i.exec(t.desc) || ['part'])[0].toLowerCase()].join('|'); if (seen.has(key)) { twice++; continue; } seen.set(key, 1); } tx.push(t); }
  const join = (a, b, key) => { const m = new Map(a.map(x => [x[key], x])); for (const x of b) { const o = m.get(x[key]); if (!o || (x.upd || 0) > Math.max(o.upd || 0, stamp)) m.set(x[key], x); } return [...m.values()]; };
  const fresh = !p.tx.length && !p.budget, accounts = fresh ? f.accounts : join(f.accounts, p.accounts, 'name');
  const plans = join(f.plans, p.plans, 'id').map(x => { const a = f.plans.find(y => y.id === x.id), b = p.plans.find(y => y.id === x.id); return {...x, posted: Math.max(a ? a.posted || 0 : 0, b ? b.posted || 0 : 0), closed: (a && a.closed) || (b && b.closed) || undefined, stopped: !!((a && a.stopped) || (b && b.stopped))}; });
  const out = {...f, tx, accounts, plans, people: join(f.people, p.people, 'name'), moves: join(f.moves, p.moves, 'id').filter(x => !x.tx || tx.some(t => t.id === x.tx)), cards: {...f.cards, ...p.cards}, checked: {...f.checked, ...p.checked}, budget: p.budget || f.budget, pots: p.pots || f.pots, bills: p.pots ? join(f.bills, p.bills, 'id') : f.bills, goals: p.pots ? join(f.goals, p.goals, 'id') : f.goals, fund: p.fund || f.fund, cats: {needs: [...new Set([...f.cats.needs, ...p.cats.needs])], wants: [...new Set([...f.cats.wants, ...p.cats.wants])]}, lastBackup: p.lastBackup || f.lastBackup, unit: p.unit};
  return {data: out, info: {file: f.tx.length, kept: kept - 0, twice, total: tx.length, accounts: accounts.length}};
}
function csvCell(v) { v = String(v ?? ''); return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }
const COLS = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Account', 'To account', 'Tags', 'Person', 'Refund to', 'In balance', 'Id'];
const toCsv = () => [COLS].concat(S.tx.map(t => [t.date.replace('T', ' '), t.desc, t.cat, t.type, t.amt, t.acct, t.to, t.tags, t.person, t.grp || '', t.live ? 'Yes' : 'No', t.id])).map(r => r.map(csvCell).join(',')).join('\n');
function parseCsv(text) { const out = []; let row = [], c = '', q = false; text = text.replace(/^\uFEFF/, ''); for (let i = 0; i < text.length; i++) { const x = text[i]; if (q) { if (x === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { row.push(c); c = ''; } else if (x === '\n' || x === '\r') { if (x === '\r' && text[i + 1] === '\n') i++; row.push(c); out.push(row); row = []; c = ''; } else c += x; } if (c || row.length) { row.push(c); out.push(row); } return out.filter(r => r.some(x => x.trim())); }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Dates like 05/12/2026 are read the Indian way: day, month, year.
function parseDate(s) {
  s = String(s || '').trim(); let y, m, d, hh = 12, mi = 0, x;
  if ((x = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/))) { y = +x[1]; m = +x[2]; d = +x[3]; if (x[4]) { hh = +x[4]; mi = +x[5]; } }
  else if ((x = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})(?:[ ,T]+(\d{1,2}):(\d{2}))?/))) { d = +x[1]; m = +x[2]; y = +x[3]; if (y < 100) y += 2000; if (x[4]) { hh = +x[4]; mi = +x[5]; } }
  else if ((x = s.match(/^(\d{1,2})[ \-]([A-Za-z]{3})[a-z]*[ \-,]+(\d{4})(?:[ ,]+(\d{1,2}):(\d{2}))?/))) { d = +x[1]; m = MON.findIndex(z => z.toLowerCase() === x[2].toLowerCase()) + 1; y = +x[3]; if (x[4]) { hh = +x[4]; mi = +x[5]; } }
  else return null;
  if (m < 1 || m > 12 || d < 1 || d > daysIn(`${y}-${pad(m)}`) || hh > 23 || mi > 59) return null; return `${y}-${pad(m)}-${pad(d)}T${pad(hh)}:${pad(mi)}`;
}
// Reads a file and says what will happen, before anything is changed.
// A file with only bills: adds the ones this phone does not have, and changes nothing else.
function addBills(d) {
  const o = normal(S), key = b => b.name.trim().toLowerCase(), have = new Set(o.bills.flatMap(b => [b.id, key(b)])), add = normal({version: 2, bills: d.bills}).bills.filter(b => b.id && b.name && b.amt > 0 && !have.has(b.id) && !have.has(key(b)));
  o.bills.push(...add); return {data: o, info: {bills: add.length, had: d.bills.length - add.length, total: o.tx.length}, bad: 0};
}
function readFile(text) {
  if (/^\s*[{[]/.test(text)) { let d; try { d = JSON.parse(text); } catch (e) { throw new Error('This file is damaged and cannot be read.'); } if (d && d.add === 'bills' && Array.isArray(d.bills)) return addBills(d); if (!d || !Array.isArray(d.tx)) throw new Error('This file is not a Money backup.'); return {...merge(d, S), bad: 0}; }
  const rows = parseCsv(text), h = (rows.shift() || []).map(x => x.trim().toLowerCase()), col = (r, ...n) => { for (const x of n) { const i = h.indexOf(x); if (i >= 0) return (r[i] || '').trim(); } return ''; };
  if (['date', 'amount', 'type'].some(n => !h.includes(n))) throw new Error('A CSV file needs the columns Date, Amount and Type.');
  const old = new Map(S.tx.map(t => [t.id, t])); let bad = 0; const tx = [];
  rows.forEach((r, i) => { const date = parseDate(col(r, 'date')), amt = Math.abs(num(col(r, 'amount'))), type = (x => x[0] ? x[0].toUpperCase() + x.slice(1).toLowerCase() : '')(col(r, 'type')); if (!date || !(amt > 0) || !['Expense', 'Income', 'Transfer'].includes(type)) { bad++; return; }
    const id = col(r, 'id') || 'c' + i + '-' + date + '-' + amt, o = old.get(id), inb = col(r, 'in balance').toLowerCase();
    tx.push({...(o || {}), id, date, amt, type, desc: col(r, 'description', 'note'), cat: col(r, 'category'), acct: col(r, 'account'), to: col(r, 'to account'), tags: col(r, 'tags'), person: col(r, 'person'), grp: col(r, 'refund to') || (o && o.grp) || undefined, live: inb ? inb === 'yes' : o ? o.live : date > (S.anchor || ''), upd: Date.now()}); });
  const ids = new Set(tx.map(t => t.id)), keep = S.tx.filter(t => !ids.has(t.id)), accounts = S.accounts.slice(); for (const t of tx) for (const n of [t.acct, t.to]) if (n && !accounts.some(a => a.name === n)) accounts.push({name: n, kind: 'Bank', base: 0});
  return {data: {...S, tx: tx.concat(keep), accounts}, info: {file: tx.length, kept: keep.length, twice: 0, total: tx.length + keep.length, accounts: accounts.length}, bad};
}

/* ---------- iPhone widget ---------- */
// Bills to show on Today: card bills and fixed bills due within 5 days, oldest first.
function soonBills(s) {
  const cards = S.accounts.filter(isCard); return [...cards.map(a => [a, cardBill(a)]).filter(x => x[1] && x[1].days <= 5).map(([a, b]) => ({t: cards.length > 1 ? a.name + ' bill' : 'Card bill', due: b.due, amt: b.amt})),
    ...s.dues.filter(x => x.kind === 'bill' && daysBetween(today(), x.date) <= 5).map(x => ({t: x.name, due: x.date, amt: x.amt}))].sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
}
// What Today will show on each of the next days if nothing more is added. Worked out with the app's own rules, one day at a time.
function widgetData(n = 45) {
  const real = clock, from = today(), days = [], bills = new Map();
  try { for (let i = 0; i < n; i++) { const d = addDays(from, i); if (i) clock = () => at(d + 'T12:00'); touch(); const s = potState(); days.push([s.safe.needs, s.safe.wants, s.days]); for (const b of soonBills(s)) if (!bills.has(b.t + b.due)) bills.set(b.t + b.due, [b.t.slice(0, 24), b.due, b.amt]); } }
  finally { clock = real; touch(); }
  const pay = S.accounts.filter(a => !isSaving(a)).map(a => a.name);
  return {v: 2, from, days, bills: [...bills.values()].slice(0, 30), cats: {needs: S.cats.needs.slice(0, 8), wants: S.cats.wants.slice(0, 8)}, accts: [...pay.filter(a => a === S.lastAcct), ...pay.filter(a => a !== S.lastAcct)].slice(0, 6), got: (S.seen || []).slice(-60)};
}
// Spending typed on the widget arrives as copied text. Returns how many new entries were added. Each one is only ever added once.
function takeWidget(text) {
  if (typeof text !== 'string' || !text.startsWith('money-widget:')) return 0; let l; try { l = JSON.parse(text.slice(13)); } catch (e) { return 0; } if (!Array.isArray(l)) return 0;
  const seen = new Set([...(S.seen || []), ...S.tx.map(t => t.id)]), pay = S.accounts.filter(a => !isSaving(a)), fresh = [];
  for (const e of l.slice(0, 200)) {
    if (!e || !/^w[a-z0-9]{6,24}$/.test(e.id) || seen.has(e.id) || !(e.amt > 0 && e.amt < 1e7) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(e.date) || (e.pot !== 'needs' && e.pot !== 'wants')) continue;
    const a = pay.find(x => x.name === e.acct) || pay[0]; if (!a) continue; seen.add(e.id); fresh.push({id: e.id, date: e.date, desc: '', cat: String(e.cat || 'Other').slice(0, 24), type: 'Expense', amt: r2(e.amt), acct: a.name, to: '', tags: '', person: '', live: true, made: +clock() + fresh.length, upd: Date.now(), pot: e.pot});
  }
  if (fresh.length) { S.tx.push(...fresh); S.seen = [...(S.seen || []), ...fresh.map(t => t.id)].slice(-300); touch(); } return fresh.length;
}
