/* Screens. All money rules are in engine.js. */
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const inr = n => { n = r2(n); const s = Math.abs(n).toLocaleString('en-IN', Number.isInteger(n) ? {} : {minimumFractionDigits: 2, maximumFractionDigits: 2}); return (n < 0 ? '−' : '') + '₹' + s; };
const whole = n => inr(Math.floor(r2(n) + 1e-6)); // big numbers are in whole rupees
const short = n => n >= 100000 ? r2(Math.round(n / 1000) / 100) + 'L' : Math.round(n).toLocaleString('en-IN');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const monName = k => MONTHS[+k.slice(5) - 1] + (k.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + k.slice(0, 4));
const monYear = k => MONTHS[+k.slice(5) - 1] + ' ' + k.slice(0, 4);
const dText = d => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]}` + (d.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + d.slice(0, 4));
const dLong = d => `${DAYS[at(d).getDay()]}, ${dText(d)}`;
const dayName = d => { const n = daysBetween(d, today()); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n === -1 ? 'Tomorrow' : dLong(d); };
const pastDay = d => { const n = daysBetween(d, today()); return n > 1 && n < 7 ? DAYS[at(d).getDay()] : n >= 7 ? dText(d) : dayName(d); }; // short, for lists
const dueText = b => { const n = b.days ?? daysBetween(today(), b.due); return n < 0 ? `late since ${dText(b.due)}` : n === 0 ? 'due today' : n === 1 ? 'due tomorrow' : n < 7 ? 'due ' + DAYS[at(b.due).getDay()] : 'due ' + dText(b.due); };
const cap = s => s[0].toUpperCase() + s.slice(1);
const IC = {"home": "M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z", "cal": "M5 6h14v14H5zM5 10.5h14M9 3.5V8M15 3.5V8", "safe": "M4 5h16v14H4zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M7 19v2M17 19v2", "flag": "M6 21V4.5h12l-2.8 4 2.8 4H6", "plus": "M12 5v14M5 12h14", "back": "M14.5 5 8 12l6.5 7", "basket": "M4 10h16l-1.6 9.5H5.6zM8 10l3-6M16 10l-3-6", "bag": "M5 8h14l1 12H4zM9 11V7a3 3 0 0 1 6 0v4", "into": "M4.5 15v4.5h15V15M12 4v10M8 10.5l4 4 4-4", "card": "M3.5 6h17v12.5h-17zM3.5 10h17M7 15h3", "fuel": "M5 20V4.5h8V20zM3.5 20h11M7.5 8h3M13 11h2.5v5.5a1.5 1.5 0 0 0 3 0V9L16 6.5", "film": "M4 5.5h16v13H4zM8 5.5v13M16 5.5v13M4 12h16", "fork": "M7 4v16M4.5 4v4.5a2.5 2.5 0 0 0 5 0V4M16.5 20V4c-2 1-3 3.5-3 6.5V13h3", "gym": "M7 7v10M4 9.5v5M17 7v10M20 9.5v5M7 12h10", "bolt": "M13 3 5.5 13.5H11L10 21l8-11h-5.5z", "laptop": "M5 5.5h14v10H5zM3 19h18", "shield": "M12 3.5 19 6v5.5c0 4.5-3 7.3-7 9-4-1.7-7-4.5-7-9V6z", "chart": "M5 19v-6M10 19V9M15 19v-8M20 19V5", "lock": "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", "camera": "M4 8h4l1.5-2.5h5L16 8h4v11H4zM12 10.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6", "phone": "M7.5 3.5h9v17h-9zM11 17.5h2", "bike": "M6 13.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 13.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 16.5l4-7h5l3 7M10 9.5l3 7H6M14 6.5h2", "hist": "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.5l3 2", "check": "M5 12.5l4.5 4.5L19 7.5", "people": "M12 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M5 20c.5-3.5 3-5 7-5s6.500 1.500 7 5", "pie": "M12 4a8 8 0 1 0 8 8h-8zM15 4.500A8 8 0 0 1 19.500 9H15z", "cloud": "M7 18.500a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1 3.500 3.500 0 0 1 0 7z", "more": "M5.5 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M12 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M18.500 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3", "del": "M9 5.5h11v13H9l-5.500-6.500zM12 9.500l5 5M17 9.500l-5 5", "close": "M6 6l12 12M18 6 6 18", "go": "M9.500 5.500 16 12l-6.500 6.500", "minus": "M5 12h14", "search": "M10.5 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 20 20", "swap": "M4 8.500h14M14.500 5 18 8.500 14.500 12M20 15.500H6M9.500 12 6 15.500 9.500 19", "home2": "M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z", "down": "M6 9.500l6 6 6-6"};
const svg = (n, s = 22, c = '') => `<svg aria-hidden="true"${c ? ` class="${c}"` : ''} width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
// A picture for a category, a bill, an account or a goal, from its name.
const ICONS = [[/youtube|hotstar/i, 'film'], [/icloud|drive\b|google one/i, 'cloud'], [/claude|adobe|chatgpt/i, 'laptop'], [/trading/i, 'chart'], [/recharge/i, 'phone'], [/grocer|vegetable|milk/i, 'basket'], [/petrol|fuel|diesel/i, 'fuel'], [/gym|sport/i, 'gym'], [/card/i, 'card'], [/phone|mobile/i, 'phone'], [/camera/i, 'camera'], [/laptop|computer|\bemi\b/i, 'laptop'], [/rent|house|home/i, 'home'], [/bill|electric|power|internet|wifi|gas|water/i, 'bolt'], [/eat|food|cafe|coffee|lunch|dinner/i, 'fork'], [/shop|cloth|shoe/i, 'bag'], [/movie|film|netflix/i, 'film'], [/bike|cycle|scooter|car\b|travel|cab/i, 'bike'], [/emergency|insur|health|medic/i, 'shield'], [/\brd\b|recurring/i, 'cal'], [/\bfd\b|fixed dep/i, 'lock'], [/mutual|\bsip\b|stock|fund|invest/i, 'chart']];
const iconOf = (name, other = 'more') => (ICONS.find(x => x[0].test(name || '')) || [0, other])[1];
const btn = (a, label, v = '', cls = 'btn') => `<button type="button" class="${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const quiet = (a, label, v = '') => btn(a, label, v, 'quiet');
const seg = (a, list, on, label) => `<div class="seg" role="group" aria-label="${label}">${list.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<button type="button" data-a="${a}" data-v="${esc(v)}" aria-pressed="${v === on}" class="${v === on ? 'on' : ''}">${esc(t)}</button>`; }).join('')}</div>`;
const rb = (a, icon, label, v = '', c = '') => `<button type="button" class="rb ${c}" data-a="${a}" data-v="${esc(v)}" aria-label="${esc(label)}">${svg(icon, 20)}</button>`;
const head = (t, back = 'Back', more = '') => `<header class="top">${rb('back', back === 'Close' ? 'close' : 'back', back)}<h1>${esc(t)}</h1>${more || '<i></i>'}</header>`;
const tabHead = (t, more = '') => `<header class="top tab"><h1>${t}</h1>${more}</header>`;
const sec = (t, more = '') => `<div class="sec"><h2>${t}</h2>${more}</div>`;
const field = (label, inner) => `<label class="f"><span>${label}</span>${inner}</label>`;
// Long amounts get smaller type, so they always fit on one line.
const fit = (s, max = 48, f = .62, room = 40) => `font-size:${Math.min(Math.round(max * Z), Math.floor((Math.min(innerWidth, 480) - room) / (String(s).length * f)))}px`;
const big = (a, b, c = '', f = .62) => `<section class="big"><h1><span>${a}</span> <b style="${fit(b, 48, f)}">${b}</b></h1>${c ? `<p>${c}</p>` : ''}</section>`;
const line = (t, sub, v, a = '', dv = '', icon = '') => `<${a ? `button type="button" data-a="${a}" data-v="${esc(dv)}"` : 'div'} class="line">${icon ? svg(icon, 24) : ''}<span><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><strong>${v}</strong></${a ? 'button' : 'div'}>`;
const card = inner => inner ? `<div class="card">${inner}</div>` : '';
const tile = (icon, amt, label, more = '', tap = '') => { const el = tap ? 'button' : 'div'; return `<${el} class="tile"${tap ? ` type="button" data-a="${tap[0]}" data-v="${esc(tap[1] || '')}"` : ''}><span class="th">${icon ? svg(icon, 28, 'tint') : ''}${more}</span><span><b>${amt}</b><small>${label}</small></span></${el}>`; };
// The one dark card. The whole card can be tapped through its name.
const dark = (label, amt, foot, tap = '') => `<div class="dark"><section><h2>${tap ? `<button type="button" data-a="${tap[0]}" data-v="${esc(tap[1])}">${esc(label)}</button>` : esc(label)}</h2><b style="${fit(amt, 48, .62, 80)}">${amt}</b><div class="foot">${foot}</div></section></div>`;
const facts = l => l.map(([a, b]) => `<p><small>${a}</small>${b}</p>`).join('');
const bar = p => `<div class="bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const pri = (label, a, v = '') => `<button type="button" class="pri" data-a="${a}" data-v="${esc(v)}">${label}</button>`;
const empty = (icon, t, text, b) => `<section class="empty"><i>${svg(icon, 22)}</i><h2>${t}</h2><p>${text}</p>${b}</section>`;
const pill = (a, label, v = '', say = '', c = '') => `<button type="button" class="pill ${c}" data-a="${a}" data-v="${esc(v)}"${say ? ` aria-label="${esc(say)}"` : ''}>${label}</button>`;
// Something to pay or to get back: a picture, a name, an amount and one button.
const payRow = (icon, t, sub, amt, tap, more) => `<section class="pay">${svg(icon, 24)}<h2>${tap ? `<button type="button" data-a="${tap[0]}" data-v="${esc(tap[1] || '')}">${esc(t)}</button>` : esc(t)}<small>${esc(sub)}</small></h2><strong>${amt}</strong>${more}</section>`;
const nav = on => `<nav class="nav" aria-label="Main">${[['home', 'home', 'Today'], ['topay', 'cal', 'To pay'], ['savings', 'safe', 'Savings'], ['goals', 'flag', 'Goals'], ['menu', 'more', 'More']].map(([p, i, t]) => `<button type="button" data-a="tab1" data-v="${p}"${p === on ? ' aria-current="page"' : ''}>${svg(i, 22, i === 'cal' || i === 'safe' ? 'line-only' : '')}${t}</button>`).join('')}</nav>`;
const page1 = (inner, foot, on = 'menu') => `${inner}<div class="grow"></div>${foot || ''}${nav(on)}`;
const act = (label, a = 'save', off = false, v = '') => `<div class="act"><button type="button" class="pri" data-a="${a}" data-v="${esc(v)}" ${off ? 'disabled' : ''}>${label}</button></div>`;

// Text follows the text size chosen on the phone. Z is how much bigger or smaller it is than normal.
let Z = 1;
function textProbe() { const p = document.createElement('span'), apple = CSS.supports('font', '-apple-system-body') && matchMedia('(pointer:coarse)').matches; p.style.cssText = `position:absolute;visibility:hidden;font:${apple ? '-apple-system-body' : 'medium sans-serif'}`; document.body.append(p); const n = parseFloat(getComputedStyle(p).fontSize); p.remove(); return n > 0 ? n / (apple ? 17 : 16) : 1; }
function textSize() { const was = Z; Z = Math.min(1.7, Math.max(.85, textProbe())); const h = document.documentElement; h.style.fontSize = r2(17 * Z) + 'px'; h.dataset.text = Z >= 1.2 ? 'large' : ''; return Z !== was; }

let ui = {month: null, day: null, act: {q: '', f: 'All', m: '', c: '', a: '', n: 150, open: false}, ins: null, d: null, set: null}, undo = null, timer = 0;
function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.tx)) return d; } catch (e) {} return null; }
function save() { S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { toast('Not saved: the phone storage is full. Back up now.'); return false; } }
function toast(t, fn) { undo = fn || null; const el = $('#toast'); el.innerHTML = `<span role="status">${esc(t)}</span>${fn ? '<button type="button" data-a="undo">Undo</button>' : ''}`; el.hidden = false; clearTimeout(timer); timer = setTimeout(() => { el.hidden = true; }, fn ? 6000 : 2600); }
const keepState = () => JSON.stringify(S);
function change(fn, text) { const was = keepState(); fn(); sortTx(); save(); toast(text, () => { use(JSON.parse(was)); save(); render(); }); }

/* ---------- moving between screens ---------- */
const page = () => { const h = decodeURIComponent(location.hash.slice(1) || 'home'); const i = h.indexOf('/'); return i < 0 ? [h, ''] : [h.slice(0, i), h.slice(i + 1)]; };
let trail = 0, motion = ''; // motion: how the next screen comes in
function go(p, arg = '') { const h = '#' + p + (arg ? '/' + encodeURIComponent(arg) : ''); if (decodeURIComponent(location.hash) === decodeURIComponent(h)) render(true); else { trail++; $('#toast').hidden = true; motion = 'fwd'; location.hash = h; } }
function back() { if (trail > 0) { trail--; motion = 'rev'; history.back(); } else done(S.pots ? 'home' : 'start'); }
// Back over the bill's own screen too, which is not needed any more.
function back2() { if (trail > 1) { trail -= 2; motion = 'rev'; history.go(-2); } else done(S.pots ? 'bills' : 'setbills'); }
function done(p = 'home') { trail = 0; motion = motion || 'fade'; history.replaceState(null, '', '#' + p); render(true); }
window.addEventListener('hashchange', () => render(true));
const needPots = () => { if (S.pots) return false; done(S.tx.length || S.accounts.some(a => a.base) ? 'setbills' : 'start'); return true; };

/* ---------- Today ---------- */
function notices(s) {
  const out = [], n = (t, v, a, dv = '', label = '') => out.push(`<button type="button" class="note" data-a="${a}" data-v="${esc(dv)}"><span>${t}</span><b>${v}</b></button>`);
  if (s.over > 0) n(`<b>You spent too much.</b> ${s.short > 0 ? 'There is not enough for your bills' : 'Savings and goals are paying for it'}`, inr(s.over), 'tab1', 'topay');
  else if (s.late) n(`<b>No new money yet.</b> Spread over 7 more days`, 'Add', 'newmoney');
  if (Math.abs(s.drift) >= 10) n(s.drift > 0 ? '<b>Not split yet.</b> Tap to split it' : '<b>Missing from your accounts.</b> Tap to correct', inr(Math.abs(s.drift)), 'drift');
  const d = S.lastBackup ? Math.floor((clock() - S.lastBackup) / 864e5) : null; if (S.tx.length >= 5 && !out.length && (d === null || d >= 14)) n(`<b>${d === null ? 'No backup yet' : 'Last backup ' + d + ' days ago'}</b>`, 'Back up', 'go', 'backup');
  return out.slice(0, 2).join('');
}
const nearDay = d => { const n = daysBetween(today(), d); return n < 0 ? 'late' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 7 ? DAYS[at(d).getDay()] : dText(d); };
function billTile(s) {
  const x = payList()[0], b = x ? {t: x.kind === 'card' ? 'Card bill' : x.name, due: x.date, amt: x.amt, kind: x.kind} : soonBills(s).map(y => ({...y, kind: /card/i.test(y.t) ? 'card' : 'bill'}))[0];
  if (b) return tile(b.kind === 'card' ? 'card' : iconOf(b.t, 'bolt'), inr(b.amt), b.due < today() ? `<em>${esc(b.t)}, late</em>` : `${esc(b.t)}, ${nearDay(b.due)}`, '', b.kind === 'card' ? ['go', 'cards'] : ['tab1', 'topay']);
  return S.accounts.some(isCard) ? tile('card', inr(0), 'Card bill', '', ['go', 'cards']) : tile('bolt', inr(0), 'Bills to pay', '', ['tab1', 'topay']);
}
function home() {
  if (needPots()) return; const s = potState(), t = inr(s.safe.needs + s.safe.wants), kept = r2(payList().reduce((a, x) => a + x.amt, 0)), last = S.tx.filter(isSpend).slice(0, 3), isNew = !S.tx.length && !S.accounts.some(a => balance(a));
  const pot = (p, icon) => tile(icon, inr(s.safe[p]), POT[p] + (s.safe[p] < 1 && s.next[p] >= 1 && s.days > 1 ? `<br>${inr(s.next[p])} from tomorrow` : ''), rb('newspend', 'plus', 'I spent on ' + p, p, 'ink'));
  return page1(`<header class="top day"><p>${dLong(today())}</p></header>` + big('You can spend today', t, isNew ? 'Add your money to begin' : s.short > 0 ? `You are ${inr(s.short)} short for bills` : kept > 0 ? `${inr(kept)} is kept aside for bills` : `To last until ${dText(s.until)}`)
    + (isNew ? '<div class="stack">' + empty('into', 'Add the money you have', 'It is split into needs, wants, savings and goals for you.', pri('Add money', 'newmoney')) + '</div>'
      : `<div class="stack">${notices(s)}<div class="grid2">${pot('needs', 'basket')}${pot('wants', 'bag')}${billTile(s)}${tile('into', 'Money in', 'Split 4 ways', '', ['newmoney'])}</div></div>` + sec('Last spent', last.length ? btn('history', 'See all', '', '') : '') + (last.length ? `<div class="rows">${last.map(txRow).join('')}</div>` : '<p class="none">Nothing yet. Tap + when you spend.</p>')),
    +localStorage.getItem(WIDGET) ? quiet('widgetsend', 'Sync widget') : '', 'home');
}

/* ---------- To pay ---------- */
function payList() {
  const s = potState(), cards = S.accounts.filter(isCard).map(a => { const b = cardBill(a); return b && b.due <= s.until ? {kind: 'card', id: a.name, name: S.accounts.filter(isCard).length > 1 ? a.name + ' bill' : 'Credit card bill', date: b.due, amt: b.amt} : null; }).filter(Boolean);
  return [...cards, ...s.dues].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
}
const dueKey = x => [x.kind, x.date, x.id].join('|');
function topay() {
  if (needPots()) return; const s = potState(), l = payList(), t = whole(l.reduce((a, x) => a + x.amt, 0)), top = tabHead('To pay', rb('go', 'plus', 'Add a bill', 'bill'));
  if (!l.length) return page1(top + '<div class="stack">' + (S.bills.length || S.plans.some(p => planLeft(p).n > 0) || S.accounts.some(isCard) ? empty('check', 'Nothing to pay', `You are free of bills until ${dText(s.until)}.`, '') : empty('cal', 'Nothing to pay', 'Add rent, gym or a phone bill. The money is kept aside for you.', pri('Add a bill', 'go', 'bill'))) + '</div>', S.bills.length ? quiet('go', 'See all bills', 'bills') : '', 'topay');
  return page1(top + big(`You must pay by ${dText(s.until)}`, t, s.short > 0 ? `<em>You are ${inr(s.short)} short</em>` : 'Already kept aside') + sec('Coming up')
    + `<div class="list">${l.map((x, i) => payRow(x.kind === 'card' ? 'card' : x.kind === 'emi' ? iconOf(x.name.replace(/ EMI$/, ''), 'laptop') : iconOf(x.name, 'cal'), x.name, (x.date < today() ? 'Late since ' + dText(x.date) : cap(nearDay(x.date))) + (isCard(acctOf(x.from)) ? `, ${x.from}` : ''), inr(x.amt), x.kind === 'card' ? ['go', 'cards'] : x.kind === 'emi' ? ['go', 'emis'] : ['go', 'bill/' + x.id], x.kind === 'emi' ? '<small class="auto">Added by itself</small>' : pill('paydue', 'I paid it', dueKey(x), `I paid ${x.name}`, i ? 'alt' : ''))).join('')}</div>`, quiet('go', 'See all bills', 'bills'), 'topay');
}
function pay() {
  const d = ui.d, n = num(d.amt), from = S.accounts.filter(a => d.kind === 'card' ? isFree(a) && !isCard(a) : d.to ? !isCard(a) && a.name !== d.to : !isSaving(a));
  return head(d.name, 'Close') + amtView() + `<p class="say">${!(n > 0) ? 'Type an amount' : d.kind === 'card' ? 'You counted this when you used the card, so it is not spent twice.' : d.to ? `This goes to ${esc(d.to)}.` : `Due ${dLong(d.due)}`}</p>` + segRow('Paid by', from.map(a => a.name)) + keys() + act('I paid it', 'save', !(n > 0));
}

/* ---------- Savings ---------- */
function savings() {
  if (needPots()) return; const s = potState(), f = fundAcct(), l = S.accounts.filter(isSaving), tot = r2(l.reduce((a, x) => a + balance(x), 0)), month = monthlyIncome() * S.pots.pct.needs / 100, fb = f ? balance(f) : 0, m = month > 0 ? Math.floor(fb / month + 1e-6) : 0, rest = l.filter(a => a !== f), ready = Math.floor(s.left.save);
  const say = !f ? 'Start with this one' : m >= 1 ? `Enough for ${m} ${m === 1 ? 'month' : 'months'} of needs` : month > 0 && fb > 0 ? 'Less than 1 month of needs' : 'For real emergencies only';
  const top = tabHead('Savings', rb('account', 'plus', 'Add RD, FD or mutual fund', '+Savings'));
  if (!l.length) return page1(top + '<div class="stack">' + empty('safe', 'No savings yet', 'Start with an emergency fund, for days you do not expect.', pri('Add savings', 'moveto', FUND)) + '</div>', '', 'savings');
  return page1(top + big('You have saved', whole(tot), 'Money you do not touch') + `<div class="stack">${dark(f ? f.name : 'Emergency fund', whole(fb), `<p>${say}</p>` + (ready >= 1 && (!f || m < 6) ? pill('moveto', 'Add', f ? f.name : FUND, 'Add to emergency fund') : ''), f ? ['account', f.name] : '')}${ready >= 1 ? `<button type="button" class="note" data-a="moveto" data-v=""><span><b>Ready to move</b> to savings</span><b>${inr(ready)}</b></button>` : ''}</div>`
    + (rest.length ? sec('Other savings') + `<div class="rows">${rest.map(a => row(iconOf(a.name, 'safe'), a.name, '', whole(balance(a)), '', '', 'account', a.name)).join('')}</div>` : ''), '', 'savings');
}

/* ---------- Goals ---------- */
const whenText = w => w === 'now' ? 'You can buy it now' : w ? monYear(w) : 'Add money to see when';
function goals() {
  if (needPots()) return; const l = goalList(), g = l[0], top = tabHead('Goals', rb('go', 'plus', 'Add a goal', 'goal'));
  if (!g) return page1(top + '<div class="stack">' + empty('flag', 'What do you want to buy?', 'Add its price and see when you can buy it.', pri('Add your first goal', 'go', 'goal')) + '</div>', '', 'goals');
  const t = g.when === 'now' ? 'now' : g.when ? monYear(g.when) : 'later', name = esc(g.name.toLowerCase() === g.name.toUpperCase() ? g.name : g.name[0].toLowerCase() + g.name.slice(1));
  return page1(top + big(`You can buy the ${name}${g.when && g.when !== 'now' ? ' in' : ''}`, t, g.when === 'now' ? 'You have saved enough' : g.when ? `${inr(Math.ceil(g.price - g.got))} to go` : 'Add money that came in to see when', .54) + sec('All goals')
    + `<div class="list">${l.map(x => `<section class="goal"><div>${svg(iconOf(x.name, 'flag'), 24, 'tint')}<h2><button type="button" data-a="go" data-v="goal/${esc(x.id)}">${esc(x.name)}</button></h2><strong>${inr(x.price)}</strong></div>${x.got > 0 || x === g ? bar(x.got / x.price * 100) : ''}<p><span>${x.got > 0 || x === g ? whole(x.got) + ' saved' : 'After the one before'}</span><span>${whenText(x.when)}</span></p>${x.when === 'now' ? pill('buygoal', 'I bought it', x.id) : ''}</section>`).join('')}</div>`, '', 'goals');
}
function goalForm(id) {
  const g = S.goals.find(x => x.id === id); if (id && !g) return done('goals'); const i = S.goals.indexOf(g);
  return head(g ? g.name : 'New goal') + field('What do you want to buy?', inp('gname', g ? g.name : '', 'maxlength="24" autocomplete="off" placeholder="Camera"')) + field('Price', inp('gprice', g ? plainAmt(g.price) : '', NUMI + ' placeholder="₹0"')) + '<div class="grow"></div>'
    + (g ? `<div class="quiets">${i > 0 ? quiet('goalfirst', 'Save for this first', id) : ''}${quiet('buygoal', 'I bought it', id)}${btn('goaldel', 'Remove this goal', id, 'quiet red')}</div>` : '') + act('Save', 'goalsave', false, id);
}

/* ---------- I spent ---------- */
const keys = () => `<div class="pads">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'Delete'].map(k => `<button type="button" data-a="key" data-v="${k}"${k === '.' ? ' aria-label="Point"' : k === 'Delete' ? ' aria-label="Delete last number"' : ''}>${k === 'Delete' ? svg('del', 26) : k}</button>`).join('')}</div>`;
const amtKey = () => page()[0] === 'tradeshare' ? 'tx' : 'amt';
function press(k) { const f = amtKey(); let v = ui.d[f]; if (k === 'Delete') v = ui.d.fresh ? '' : v.slice(0, -1); else { if (ui.d.fresh) v = ''; if (k === '.') v = v.includes('.') ? v : (v || '0') + '.'; else if (v.includes('.') ? v.split('.')[1].length < 2 : v.length < 7) v = v === '0' ? k : v + k; } ui.d[f] = v; ui.d.fresh = false; render(); }
const amtText = () => { const [a, b] = ui.d[amtKey()].split('.'); return '₹' + Number(a || 0).toLocaleString('en-IN') + (b === undefined ? '' : '.' + b); };
const amtView = () => { const s = amtText(); return `<div class="amt ${ui.d[amtKey()] ? '' : 'zero'}" aria-live="polite" style="${fit(s, 48)}">${s}</div>`; };
const segRow = (label, names) => `<div class="by"><span>${label}</span>${seg('acct', names, ui.d.acct, label)}</div>`;
const noteRow = ph => `<div class="two"><input data-f="desc" aria-label="Note" placeholder="${ph}" value="${esc(ui.d.desc)}" maxlength="80" autocomplete="off"><input type="date" data-f="date" data-r="1" aria-label="Date" value="${ui.d.date}" max="${ui.d.date > today() ? ui.d.date : today()}"></div>`;
const payAccts = () => S.accounts.filter(a => !isSaving(a));
const firstAcct = list => (list.find(a => a.name === S.lastAcct) || list[0] || {name: ''}).name;
const plainAmt = n => String(r2(n));
function draft(type, t, o = {}) {
  const a = type === 'money' || type === 'pay' ? payAccts().filter(x => !isCard(x)) : payAccts();
  ui.d = {type, id: t ? t.id : '', orig: t || null, amt: t ? plainAmt(t.amt) : '', desc: t ? t.desc : '', date: t ? t.date.slice(0, 10) : today(), acct: t ? t.acct : firstAcct(a), to: t ? t.to : '', cat: t ? t.cat : '', src: t ? t.cat : S.lastSrc && S.lastSrc !== PAYOUT ? S.lastSrc : SOURCES[0], person: t ? t.person : '', newName: '', pot: t ? potOf(t) : '', rest: t && t.parts && t.parts.wants ? 'wants' : 'goals', fresh: !!t, ...o};
}
function openTx(t) {
  if (t.type === 'Transfer') draft('move', t, {tab: 'Moved'}); else if (t.cat === 'Lending' || t.cat === 'Borrowing') draft('move', t, {tab: 'People', kind: t.cat === 'Lending' ? (t.type === 'Expense' ? 'Lent' : 'Got back') : t.type === 'Income' ? 'Borrowed' : 'Paid back'});
  else if (isRefund(t)) draft('move', t, {tab: 'Refund', cat: t.grp || 'Other'}); else if (t.type === 'Income') draft('money', t); else draft('spend', t); go(ui.d.type);
}
const useAccts = list => { const l = list.map(a => a.name); if (ui.d.acct && !l.includes(ui.d.acct) && ui.d.orig) l.push(ui.d.acct); return l; };
const moreRow = (text, inner) => ui.d.more ? `<div class="details">${inner}</div>` : `<button type="button" class="more" data-a="more" aria-expanded="false"><span>${esc(text)}</span><b>Add details</b></button>`;
const allCats = () => [...new Set([...S.cats.needs, ...S.cats.wants])];
const potWithout = (d, n, parts) => whatIf(s => { s.tx = s.tx.filter(t => t.id !== d.id); if (n > 0) s.tx.push({...(parts ? {parts} : {}), tags: '', person: '', to: '', desc: '', type: 'Expense', live: true, id: 'new', amt: n, acct: d.acct, cat: 'Other', pot: d.pot, date: d.date + 'T12:00', made: d.orig ? d.orig.made : +clock() + 1}); }, potState);
function spendSay(d, n) {
  if (d.orig && (isEmi(d.orig) || d.orig.lock)) return ['A fixed payment', 'It comes from the money kept aside'];
  if (d.orig && !counted(d.orig)) return ['An older entry', 'Today’s amounts stay the same'];
  const a = potWithout(d, 0), P = d.pot; if (P === 'goals') return n > a.left.goals + 1 ? [`${inr(r2(n - a.left.goals))} more than you saved`, 'The rest comes from wants and needs'] : ['From your goals', `${whole(r2(a.left.goals - n))} left for other goals`]; if (P === 'save') return ['From your savings', '']; if (P === 'trade') { const h = a.left.trade, miss = r2(n - h); if (!(miss > 0)) return [`${inr(r2(h - n))} left for trading`, '']; const has = a.left[d.rest]; return [`${inr(miss)} more than you have for trading`, has < miss ? `${POT[d.rest]} has only ${inr(has)}` : `${POT[d.rest]} pays the rest`]; }
  const b = potWithout(d, n), other = P === 'needs' ? 'wants' : 'needs', until = dText(a.until);
  if (b.over > a.over) return [`${inr(r2(b.over - a.over))} too much`, `${inr(r2(a.left.needs + a.left.wants))} must last until ${until}`];
  const from = r2(a.left[other] - b.left[other]); if (from > 0) return [`${cap(P)} ${P === 'needs' ? 'are' : 'are'} used up`, `${inr(from)} comes from ${other}`];
  const card1 = isCard(acctOf(d.acct)) && n > 0 ? `${inr(n)} kept for your card bill` : '';
  if (d.date !== today()) return [`${inr(b.left[P])} left for ${P}`, card1 || `until ${until}`];
  const rem = r2(a.safe[P] - n); if (rem >= 0) return [`${inr(rem)} left for ${P} today`, card1];
  return [`${inr(-rem)} over for today`, b.days > 1 ? `From tomorrow, ${inr(b.next[P])} a day` : `${inr(b.left[P])} left for ${P}`];
}
function spend() {
  if (!S.pots) return needPots(); const d = ui.d, n = num(d.amt), P = d.pot, list = [...new Set([...(S.cats[P] || S.cats.wants), ...(d.cat ? [d.cat] : [])])], [a, b] = spendSay(d, n), fixed = d.orig && (isEmi(d.orig) || d.orig.lock), tr = P === 'trade', short5 = tr && n > 0 && (!d.orig || counted(d.orig)) && !!tradeParts(n, potWithout(d, 0).left.trade, d.rest);
  const [x, y] = n > 0 ? [a, b] : ['Type an amount', a];
  return head(d.orig ? 'Edit' : tr ? 'From Trading' : 'I spent on ' + P, 'Close') + amtView() + `<div class="left" aria-live="polite"><p class="${n > 0 && /over|too much|used up|more than you have/.test(x) ? 'red' : ''}">${x}</p><p>${y}</p></div>`
    + (tr ? `<div class="opts small four">${TCATS.map(([v, l]) => `<button type="button" aria-pressed="${v === d.cat}" data-a="cat" data-v="${esc(v)}">${l}</button>`).join('')}</div>` + (short5 ? `<div class="by"><span>Take the rest from</span>${seg('rest', ['goals', 'wants'].map(p => [p, POT[p]]), d.rest, 'Take the rest from')}</div>` : '') : fixed || P === 'goals' || P === 'save' ? '' : `<div class="cats ${P} ${list.length > 4 ? 'many' : ''}" role="group" aria-label="What was it for">${list.map(c => `<button type="button" data-a="cat" data-v="${esc(c)}" aria-pressed="${c === d.cat}">${svg(iconOf(c), 24)}<span>${esc(c)}</span></button>`).join('')}</div>`)
    + segRow('Paid by', useAccts(d.orig ? S.accounts : payAccts()))
    + moreRow([dayName(d.date), d.desc].filter(Boolean).join(', '), (fixed || tr || P === 'goals' || P === 'save' ? '' : seg('pot', [['needs', 'Need'], ['wants', 'Want']], P, 'Need or want') + `<div class="two one"><input data-f="newCat" aria-label="New category" placeholder="New category" maxlength="14" value="${esc(d.newCat || '')}" autocomplete="off"></div>`) + noteRow('Note') + (d.orig ? `<div class="quiets">${btn('del', 'Delete this entry', d.id, 'quiet red')}</div>` : ''))
    + keys() + act('Save', 'save', !(n > 0));
}

/* ---------- Money came in ---------- */
const pctNow = () => S.pots ? pctOf(ui.pk) : ui.set ? ui.set.pct : PCT;
function splitFor(d, n, end) {
  const o = d.orig; if (!S.pots || !isFree(acctOf(d.acct)) || (o && !counted(o))) return null;
  const old = o && o.split && o.split.pct && setOf(o.cat) === setOf(d.src) ? o.split : null, pct = old ? old.pct : pctFor(d.src), ta = d.ta !== undefined ? d.ta : old ? old.ta : undefined, exact = pct.trade !== undefined && ta !== undefined && ta !== null;
  return {...(exact ? splitExact(n, pct, ta) : splitBy(n, pct)), pct: {...pct}, ...(exact ? {ta} : {}), end: end !== undefined ? end : o && o.split ? o.split.end : ''};
}
const PI = {needs: 'basket', wants: 'bag', save: 'safe', goals: 'flag', trade: 'chart'};
const shares = (x, pct, edit) => { const five = pct.trade !== undefined; return `<div class="card shares${five ? ' five' : ''}" aria-live="polite">${(five ? POTS5 : POTS).map(p => { const v = inr(x[p] || 0), on = edit && p === 'trade', in1 = `${svg(PI[p], 24)}<span><b>${POT[p]}</b> ${x.ta === undefined ? pct[p] + '%' : p === 'trade' ? 'this time' : ''}</span>`; return on ? `<button type="button" data-a="tradeshare" aria-label="Trading ${v}, change">${in1}<strong><u>${v}</u></strong></button>` : `<div>${in1}<strong>${v}</strong></div>`; }).join('')}</div>`; };
function money() {
  if (!S.pots) return needPots(); const d = ui.d, n = num(d.amt), x = splitFor(d, n), src = [...new Set([...SOURCES, ...(S.customIncome || []), d.src])].filter(Boolean);
  return head(d.orig ? 'Edit money in' : 'Money in', 'Close') + amtView() + `<p class="say">${n > 0 ? x && !d.orig ? (d.src === PAYOUT ? 'This is how your payout is split' : 'This is how it is split') : 'Money that came in' : 'Type an amount'}</p>` + (x ? shares(x, x.pct, n > 0) : `<p class="say">${isSaving(acctOf(d.acct)) ? 'This account is savings, so all of it is saved.' : 'This is an older entry, so it is not split.'}</p>`)
    + (d.orig || !x ? '' : `<div class="by"><span>From</span>${seg('payout', [['w', 'Work'], ['o', 'Other'], ['t', 'Trading']], setOf(d.src), 'From')}</div>`)
    + moreRow([d.acct, d.src, dayName(d.date)].filter(Boolean).join(', '), segRow('Into', useAccts(d.orig ? S.accounts : S.accounts.filter(a => !isCard(a)))) + `<div class="two one"><select data-f="src" data-r="1" aria-label="Where from">${src.map(y => `<option ${y === d.src ? 'selected' : ''}>${esc(y)}</option>`).join('')}<option value="+" ${d.src ? '' : 'selected'}>Another source</option></select></div>${d.src === '' ? `<div class="two one"><input data-f="newName" maxlength="24" aria-label="Name of the source" placeholder="Name of the source" value="${esc(d.newName)}"></div>` : ''}${noteRow('Note')}<div class="quiets">${d.orig ? btn('del', 'Delete this entry', d.id, 'quiet red') : (x ? quiet('go', 'Change percentages', 'percent/' + setOf(d.src)) : '') + quiet('newmove', 'Refund, or money from a person')}</div>`)
    + keys() + (d.orig || !x ? act('Save', 'save', !(n > 0)) : act('Next', 'tolong', !(n > 0)));
}
const monthEnd = n => addDays(addMonths(today(), n), -1);
function longOptions() {
  const s = potState(), o = [['1 week', addDays(today(), 6)], ['2 weeks', addDays(today(), 13)], ['1 month', monthEnd(1)], ['2 months', monthEnd(2)]];
  return s && !s.late && s.days > 1 && !ui.set ? [[`Until ${dText(s.per.end)}`, 'same'], ...o] : o;
}
function tradeshare() {
  const d = ui.d; if (!d || d.type !== 'money' || !(num(d.amt) > 0)) return S.pots ? done('money') : needPots();
  const n = num(d.amt), v = num(d.tx), over = v > n, x = splitFor({...d, ta: Math.min(v, n)}, n);
  return head('Trading, this time', 'Back') + amtView() + `<p class="say ${over ? 'red' : ''}" aria-live="polite">${over ? `Only ${inr(n)} came in` : `From ${inr(n)}. The rest is split as usual.`}</p>` + shares(x, x.pct) + `<div class="quiets">${quiet('tradeusual', `Use my ${x.pct.trade}%`)}</div>` + keys() + act('Use this amount', 'tradeuse', over);
}
function howlong() {
  const st = ui.set, d = ui.d; if (!st && (!d || d.type !== 'money' || !(num(d.amt) > 0))) return S.pots ? done('money') : needPots();
  const h = st || d; if (!h.until) { const s = potState(); h.until = s && !st && !s.late && s.days > 5 ? 'same' : monthEnd(1); }
  const before = potState(), n = st ? 0 : num(d.amt), x = whatIf(s => { if (st) s.pots = startPots(st.pct, h.until, st.all); else s.tx.push({id: 'new', type: 'Income', live: true, amt: n, acct: d.acct, to: '', tags: '', person: '', desc: '', cat: 'Other Work', date: nowLocal(), made: +clock() + 1, split: splitFor(d, n, h.until === 'same' ? '' : h.until)}); }, () => ({...potState(), have: s0()}));
  function s0() { return S.pots.have; }
  const nx = {needs: Math.floor(x.left.needs / x.days), wants: Math.floor(x.left.wants / x.days)}, t = inr(nx.needs + nx.wants), had = before && !st ? r2(before.left.needs + before.left.wants) : 0, kept = sumDue(x.dues), opts = longOptions(), own = !opts.some(o => o[1] === h.until);
  return head('How long must it last?', 'Back') + `<div class="opts">${opts.map(([l, v], i) => `<button type="button" class="${i === 0 && opts.length === 5 ? 'wide' : ''}" data-a="until" data-v="${v}" aria-pressed="${h.until === v}">${l}</button>`).join('')}</div><label class="pickday ${own ? 'on' : ''}"><span>${own ? 'Until ' + dText(h.until) : 'Another day'}</span><input type="date" data-f="until" data-r="1" aria-label="Another day" min="${today()}" max="${addDays(today(), 365)}" value="${own ? h.until : ''}"></label>`
    + `<div aria-live="polite">${big('You can spend each day', t, `until ${dText(x.per.end)}`).replace(/h1>/g, 'h2>')}</div><div class="stack"><div class="grid2 low">${tile('basket', inr(nx.needs), 'Needs')}${tile('bag', inr(nx.wants), 'Wants')}</div></div>`
    + `<p class="foot1">${had >= 1 ? `This includes ${inr(had)} you still had. ` : ''}${kept > 0 ? `${inr(kept)} is kept aside for bills and EMIs. ` : ''}${x.short > 0 ? `You are ${inr(x.short)} short for them.` : ''}</p>`
    + (st ? `<div class="by">${seg('setall', [['', 'Only for spending'], ['1', 'Split all 4 ways']], st.all ? '1' : '', 'How to split it')}</div><p class="foot1">${inr(x.have)} is in your bank and cash now, less card dues. ${st.all ? 'Part of it goes to savings and goals.' : 'Choose this if you already saved this month.'}</p>` : '') + '<div class="grow"></div>' + act('Done', st ? 'setdone' : 'save');
}
function percent(arg) {
  if (!ui.pk) ui.pk = !S.pots ? 'o' : ['w', 'o', 't'].includes(arg) ? arg : 'w'; const l = ui.pk === 'o' ? POTS : POTS5;
  const p = ui.pct || (ui.pct = {...pctNow()}), sum = l.reduce((a, k) => a + p[k], 0);
  return head('My percentages', ui.set ? 'Back' : 'Close') + (S.pots ? seg('pctset', [['w', 'Work'], ['o', 'Other'], ['t', 'Payouts']], ui.pk, 'For') + '<div class="gap8"></div>' : '') + `<div class="stack"><div class="card">${l.map(k => `<div class="pct">${svg(PI[k], 24)}<h2>${POT[k]}</h2>${rb('pctless', 'minus', `Less for ${POT[k]}`, k)}<b>${p[k]}%</b>${rb('pctmore', 'plus', `More for ${POT[k]}`, k)}</div>`).join('')}</div></div><div class="grow"></div><p class="sumup" aria-live="polite">${sum === 100 ? 'Adds up to 100%' : sum < 100 ? 100 - sum + '% left to share' : sum - 100 + '% too much'}</p>` + act(ui.set ? 'Next' : 'Save', 'pctsave', sum !== 100);
}

/* ---------- Trading ---------- */
// The names as they are saved, and as they show on the buttons.
const TCATS = [['Trading account', 'Account'], ['Trading reset', 'Reset'], ['Trading fees', 'Fees'], ['Trading, other', 'Other']];
function trading() {
  if (needPots()) return; const s = potState(), x = tradeList(), share = pctOf('t').trade, ws = pctOf('w').trade, top = head('Trading'), buy = pri('I bought an account', 'newtrade');
  if (!x.list.length) return page1(top + '<div class="stack">' + empty('chart', 'Nothing for trading yet', share || ws ? `${ws}% of work income and ${share}% of payouts are kept here for new accounts.` : 'Give Trading a share in My percentages first.', share || ws ? pri('Add a payout', 'newpayout') : pri('My percentages', 'go', 'percent/w')) + `</div><div class="quiets">${quiet('newtrade', 'I bought an account')}</div>`);
  return page1(top + big('For new accounts', inr(s.left.trade), 'Not part of what you can spend today') + `<div class="stack">${card(line('Came in', 'From work and payouts', inr(x.got)) + line('Spent', 'Accounts, resets and fees', inr(x.spent)))}${buy}</div><div class="quiets">${quiet('newpayout', 'Add a payout')}</div>` + sec('Entries')
    + `<div class="rows">${x.list.slice(0, 50).map(({t, v}) => row(t.split ? 'into' : 'chart', t.split ? (t.cat === PAYOUT ? 'Payout' : t.cat) : (TCATS.find(c => c[0] === t.cat) || [0, t.cat])[1], [pastDay(t.date.slice(0, 10)), t.desc].filter(Boolean).join(', '), (t.split ? '+' : '−') + inr(Math.abs(v)), Math.abs(v) < t.amt ? 'of ' + inr(t.amt) : '', t.split ? 'gr' : 'red', 'edit', t.id)).join('')}</div>`);
}

/* ---------- History ---------- */
const kindOf = t => t.type === 'Transfer' ? 'Moved' : t.person && (t.cat === 'Lending' || t.cat === 'Borrowing') ? 'People' : isIncome(t) || isRefund(t) ? 'Received' : 'Spent';
const row = (icon, t, sub, amt, sub2, c, a, v) => `<button type="button" class="tx" data-a="${a}" data-v="${esc(v)}"><i>${svg(icon, 20)}</i><span><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><strong class="${c}">${amt}${sub2 ? `<small>${sub2}</small>` : ''}</strong></button>`;
function txRow(t) {
  const kd = kindOf(t), plus = t.type === 'Income', p = potOf(t), name = kd === 'Moved' ? t.desc || `To ${t.to || '?'}` : kd === 'People' ? t.person : isRefund(t) ? 'Refund' : kd === 'Received' ? t.cat || 'Money came in' : isEmi(t) || t.lock || p === 'goals' ? t.desc || t.cat : t.cat || 'Other';
  const sub = kd === 'Moved' ? (t.desc ? `${t.acct} to ${t.to}` : '') : kd === 'People' ? (t.cat === 'Lending' ? (plus ? 'Paid you back' : 'You lent') : plus ? 'You borrowed' : 'You paid back') : isEmi(t) || t.lock ? '' : t.desc;
  const spent = kd === 'Spent', icon = kd === 'Moved' ? 'swap' : kd === 'People' ? 'people' : kd === 'Received' ? 'into' : isEmi(t) ? iconOf(t.desc, 'laptop') : p === 'goals' ? iconOf(t.desc, 'flag') : iconOf(t.cat === 'Bills' ? t.desc : t.cat, t.cat === 'Bills' ? 'bolt' : 'more');
  return row(icon, name, [pastDay(t.date.slice(0, 10)), sub].filter(Boolean).join(', '), (plus ? '+' : kd === 'Moved' ? '' : '−') + inr(t.amt), spent ? {needs: 'Needs', wants: 'Wants', goals: 'Goals', save: 'Savings', trade: 'Trading'}[p] : '', plus ? 'gr' : spent ? 'red' : '', 'edit', t.id);
}
function activity() {
  const f = ui.act, q = f.q.trim().toLowerCase(), qn = q.replace(/[,₹]/g, ''), cur = mk(today()), months = [...new Set([cur, ...S.tx.map(t => mk(t.date))])].sort().reverse(), one = !f.open && !f.c && !f.a;
  const hit = S.tx.filter(t => (!f.m || mk(t.date) === f.m) && (f.f === 'All' || (POT[f.f] ? kindOf(t) === 'Spent' && potOf(t) === f.f : kindOf(t) === f.f)) && (!f.c || (isRefund(t) ? t.grp || 'Other' : isSpend(t) ? t.cat || 'Other' : '') === f.c) && (!f.a || t.acct === f.a || t.to === f.a) && (!q || `${t.desc} ${t.cat} ${t.acct} ${t.to} ${t.person} ${t.tags} ${t.grp || ''}`.toLowerCase().includes(q) || (qn && String(t.amt).includes(qn))));
  const got = f.f === 'Received', total = Math.max(0, r2(hit.reduce((a, t) => a + (got ? t.amt : isSpend(t) ? t.amt : isRefund(t) ? -t.amt : 0), 0))), sel = `<label class="month">${f.m ? 'in ' : ''}<select data-m="1" aria-label="Month"><option value="">In all months</option>${months.map(k => `<option value="${k}" ${k === f.m ? 'selected' : ''}>${monName(k)}</option>`).join('')}</select>${svg('down', 16)}</label>`;
  let h = head('History', 'Back', rb('search', f.open ? 'close' : 'search', f.open ? 'Hide search' : 'Search')) + big(got ? 'You got' : POT[f.f] ? 'You spent on ' + f.f : 'You spent', whole(total)) + sel;
  if (f.open) h += `<div class="two one"><input type="search" data-q="1" aria-label="Search entries" placeholder="Search" value="${esc(f.q)}"></div>`;
  h += '<div class="gap"></div>' + seg('filter', f.open ? ['All', 'Spent', 'Received', 'People', 'Moved'] : ['All', ['needs', 'Needs'], ['wants', 'Wants']], f.f, 'Show');
  if (f.c || f.a) h += `<div class="btns">${btn('clear', `Only ${esc(f.c || f.a)}. Show all`)}</div>`;
  h += `<div class="rows top8">${hit.slice(0, f.n).map(txRow).join('')}</div>`;
  if (!hit.length) h += S.tx.length ? `<p class="none">${one && f.f === 'All' ? 'Nothing in this month.' : 'No entries match.'}</p>` : empty('hist', 'Nothing spent yet', 'Everything you spend will show here, day by day.', pri('Go to Today', 'tab1', 'home')); if (hit.length > f.n) h += `<div class="quiets">${quiet('showmore', 'Show more')}</div>`;
  return page1(h);
}

/* ---------- Menu and its screens ---------- */
function menu() {
  const l = (icon, t, a, v = '', amt = '') => `<button type="button" class="mi" data-a="${a}" data-v="${v}">${svg(icon, 24)}<b>${t}</b><small>${amt}</small>${svg('go', 16)}</button>`, sum = (x, f) => r2(x.reduce((a, y) => a + f(y), 0));
  const owe = Math.max(0, -sum(S.accounts.filter(isCard), balance)), emi = sum(S.plans.filter(p => planLeft(p).n > 0), p => planLeft(p).next.total), fixed = billsMonth();
  return page1(tabHead('More') + sec('What you owe') + card(l('card', 'Credit card', 'go', 'cards', owe ? inr(owe) : '') + l('laptop', 'EMIs', 'go', 'emis', emi ? inr(emi) + ' a month' : '') + l('bolt', 'Bills', 'go', 'bills', fixed ? inr(fixed) + ' a month' : '') + l('people', 'People', 'go', 'people'))
    + sec('Your money') + card(l('safe', 'Bank and cash', 'go', 'accounts') + (S.pots ? l('chart', 'Trading', 'go', 'trading', inr(potState().left.trade)) : '') + l('hist', 'History', 'history') + l('cal', 'Calendar', 'calendar') + l('chart', 'Where it went', 'go', 'insights') + l('swap', 'Refund or move money', 'newmove'))
    + sec('This app') + card(l('pie', 'My percentages', 'go', 'percent') + (S.budget ? l('minus', 'Category limits', 'go', 'limits') : '') + l('phone', 'iPhone widget', 'go', 'widget') + l('cloud', 'Backup', 'go', 'backup')));
}
function cards() {
  const l = S.accounts.filter(isCard), s = potState(), acts = x => `<div class="acts">${x.map(([icon, t, a, v]) => `<button type="button" data-a="${a}" data-v="${esc(v)}">${svg(icon, 24)}<span>${t}</span></button>`).join('')}</div>`, add = rb('account', 'plus', 'Add a credit card', '+Credit card');
  if (!l.length) return page1(head('Credit card', 'Back', add) + '<div class="stack">' + empty('card', 'No credit card yet', 'Add your card, and the money for its bill is kept aside.', pri('Add a credit card', 'account', '+Credit card')) + '</div>');
  return page1(head('Credit card', 'Back', add) + l.map(a => {
    const b = cardBill(a), owe = r2(Math.max(0, -balance(a))), c = S.cards[a.name], dates = c && c.billDay, next = r2(Math.max(0, owe - (b ? b.amt : 0))), short = b && s ? Math.min(b.amt, s.short) : 0, last = S.tx.filter(t => t.acct === a.name && isSpend(t)).slice(0, 3);
    return `<div class="stack">${dark(l.length > 1 ? 'You owe on ' + a.name : 'You owe', whole(owe), dates ? facts([['This bill', inr(b ? b.amt : 0)], ...(b ? [[b.days < 0 ? 'Late since' : 'Pay by', dText(b.due)]] : []), ['Next bill', inr(next)]]) : '<p>Add the card dates to see the bill</p>')}${acts([...(b ? [['check', 'I paid it', 'paycard', a.name]] : []), ['cal', 'Card dates', 'account', a.name], ['laptop', 'EMIs', 'go', 'emis']])}`
      + (b ? `<section class="goal"><div><h2>Kept aside for this bill</h2><strong>${inr(r2(b.amt - short))}</strong></div>${bar((b.amt - short) / b.amt * 100)}<p><span>${short > 0 ? inr(short) + ' short' : 'You can pay all of it'}</span></p></section>` : '') + '</div>' + (last.length ? sec('Last spent on it', btn('acctx', 'See all', a.name, '')) + `<div class="rows">${last.map(txRow).join('')}</div>` : '');
  }).join(''));
}
function emis() {
  const run = S.plans.filter(p => planLeft(p).n > 0), fin = S.plans.filter(p => !planLeft(p).n), left = run.reduce((a, p) => a + planLeft(p).principal, 0), top = head('EMIs', 'Back', rb('emi', 'plus', 'Add an EMI'));
  if (!S.plans.length) return page1(top + '<div class="stack">' + empty('laptop', 'No EMIs', 'Add one, and each payment is kept aside and added by itself.', pri('Add an EMI', 'emi')) + '</div>');
  return page1(top + big('Left to pay', whole(left), run.length ? '' : 'No EMIs running') + `<div class="stack">${run.map(p => { const L = planLeft(p); return `<section class="goal"><div>${svg(iconOf(p.item, 'laptop'), 24)}<h2>${esc(p.item)}</h2><strong>${inr(L.next.total)} <small>a month</small></strong></div>${bar(L.paid / L.total * 100)}<p><span>${L.paid} of ${L.total} paid</span><span>${L.total - L.paid} left</span></p></section>` + card(line('Next', '', dText(L.next.date)) + line('Last', '', dText(L.last.date)) + line('Interest', '', +p.rate ? p.rate + '% a year' : 'None') + line('Left', '', inr(L.principal))) + `<div class="quiets">${quiet('payoff', 'I paid it off early', p.id)}${quiet('emi', 'Change', p.id)}</div>`; }).join('')}${card(fin.map(p => line(p.item, p.closed ? 'Paid off early' : p.stopped ? 'Stopped' : 'Fully paid', inr(+p.principal), 'emi', p.id)).join(''))}</div>`);
}
const billsMonth = () => r2(S.bills.reduce((v, b) => v + ((b.every || '1m') === '1m' && billNext(b).length ? b.amt : 0), 0));
const billSub = (b, d) => [d < today() ? 'Late since ' + dText(d) : dText(d), (b.every || '1m') === '1m' ? '' : EVERY[b.every].toLowerCase(), isCard(acctOf(b.from)) ? b.from : '', b.stop ? 'stops from ' + monName(b.stop) : ''].filter(Boolean).join(', ');
function bills() {
  const paid = paidDates(), l = S.bills.map(b => [b, billNext(b, 1, false, paid)[0]]), on = l.filter(x => x[1]).sort((a, b) => a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0), off = l.filter(x => !x[1]), cardsL = S.accounts.filter(isCard), wk = addDays(today(), 6);
  const top = head('Bills', 'Back', rb('go', 'plus', 'Add a bill', 'bill')), rows = x => card(x.map(([b, d]) => line(b.name, billSub(b, d), inr(b.amt), 'go', 'bill/' + b.id, iconOf(b.name, 'cal'))).join(''));
  const cc = cardsL.length ? sec('Card bills') + card(cardsL.map(a => { const b = cardBill(a), dates = (S.cards[a.name] || {}).billDay, owe = Math.max(0, -balance(a)); return line(a.name, b ? (b.days < 0 ? 'Late since ' : 'Pay by ') + dText(b.due) : dates ? 'Nothing to pay yet' : 'Add the bill dates', inr(b ? b.amt : owe), dates ? 'go' : 'account', dates ? 'cards' : a.name, 'card'); }).join('')) : '';
  if (!l.length) return page1(top + '<div class="stack">' + empty('bolt', 'No bills yet', 'Add wifi, a subscription, rent or an RD. The money is kept aside first.', pri('Add a bill', 'go', 'bill')) + '</div>' + cc);
  const n = on[0], soon = on.filter(x => x[1] <= wk), later = on.filter(x => x[1] > wk), when = n && nearDay(n[1]), month = billsMonth();
  return page1(top + big('Every month', whole(month), n ? `${esc(n[0].name)} is ${when === 'late' ? 'late' : 'next, ' + (/^to/.test(when) ? when : 'on ' + when)}` : 'Nothing to pay')
    + (soon.length ? sec('Next 7 days') + rows(soon) : '') + (later.length ? sec('Later') + rows(later) : '') + cc
    + (off.length ? sec('Stopped') + `<div class="card">${off.map(([b]) => `<div class="line">${svg(iconOf(b.name, 'cal'), 24)}<button type="button" class="name" data-a="go" data-v="bill/${esc(b.id)}"><b>${esc(b.name)}</b><small>${b.stop ? 'Stopped from ' + monName(b.stop) : 'Stopped'}</small></button>${pill('billagain', 'Start again', b.id, 'Start ' + b.name + ' again', 'alt')}</div>`).join('')}</div>` : ''));
}
// One bill: when it is next, and how to stop it.
function billScreen(id) {
  if (!id) return billForm(''); const b = S.bills.find(x => x.id === id); if (!b) return back();
  const d = billNext(b)[0], last = billLast(b), to = acctOf(b.to), l = (t, v) => line(t, '', esc(v));
  return head(b.name) + big(d ? 'Next payment' : 'Stopped', inr(b.amt), d ? (d < today() ? `<em>Late since ${dText(d)}</em>` : dLong(d)) : b.stop ? 'From ' + monName(b.stop) : '')
    + `<div class="stack">${card(l('Repeats', EVERY[b.every || '1m']) + (b.stop && d ? l('Stops from', monName(b.stop)) : '') + (isFree(acctOf(b.from)) ? l('Paid from', b.from) : '') + l('Comes from', isSaving(to) ? 'Savings' : POT[b.pot || 'needs']) + (to ? l('Saved in', b.to) : '') + (last ? line('Last payment', dText(last.date.slice(0, 10)), inr(last.amt)) : ''))}</div><div class="grow"></div>`
    + `<div class="quiets">${d ? (b.stop ? quiet('billagain', 'Do not stop it', id) : quiet('go', 'Stop this bill', 'billstop/' + id)) : quiet('go', 'Change', 'billedit/' + id)}</div>` + (d ? act('Change', 'go', false, 'billedit/' + id) : act('Start again', 'billagain', false, id));
}
// The months you can stop from are the months of the next payments.
function billStop(id) {
  const b = S.bills.find(x => x.id === id); if (!b) return back(); const ds = billNext(b, 6, true), ks = [...new Set(ds.map(mk))].slice(0, 3); if (!ks.length) return back();
  const on = ks.includes(ui.stop) ? ui.stop : ks[0], skip = ds.find(d => mk(d) >= on), before = ds.filter(d => mk(d) < on).pop(), last = billLast(b), lastD = before || (last && last.date.slice(0, 10)), e = b.every || '1m';
  return head('Stop ' + b.name, 'Close') + big(e === '1m' ? 'You save each month' : 'You save ' + EVERY[e].toLowerCase(), inr(b.amt)) + sec('Stop from') + `<div class="gap8"></div>` + seg('stopfrom', ks.map(k => [k, monName(k)]), on, 'Stop from')
    + `<div class="stack">${card((lastD ? line('Last payment', '', dText(lastD)) : '') + line('First one you skip', '', dText(skip)))}</div><p class="foot1">${isSaving(acctOf(b.to)) ? 'Stop it at your bank too. This app cannot do it for you.' : `Cancel it with ${esc(b.name)} too. This app cannot cancel it for you.`}</p><div class="grow"></div>` + act('Stop from ' + monName(on), 'billstop', false, id + '|' + on);
}
// What is typed in the form is kept in ui.b, so choosing Needs or Wants does not clear it.
function billRead() { const o = ui.b; for (const [k, id] of [['name', 'bname'], ['amt', 'bamt'], ['every', 'bevery'], ['next', 'bnext'], ['from', 'bfrom'], ['to', 'bto']]) if ($('#' + id)) o[k] = val(id); return o; }
function billForm(id) {
  const b = S.bills.find(x => x.id === id), sv = S.accounts.filter(isSaving), cash = S.accounts.filter(isFree); if (id && !b) return back();
  if (!ui.b || ui.b.id !== id) { const next = b ? billNext(b)[0] || billNext(b, 1, true)[0] || '' : ''; ui.b = {id, name: b ? b.name : '', amt: b ? plainAmt(b.amt) : '', every: b ? b.every || '1m' : '1m', next, was: next, from: b && isFree(acctOf(b.from)) ? b.from : (S.accounts.find(x => x.kind === 'Bank') || S.accounts[0]).name, to: b ? b.to : '', pot: b ? (isSaving(acctOf(b.to)) ? 'save' : b.pot || 'needs') : 'needs'}; }
  const o = ui.b, save = o.pot === 'save', opts = (l, on) => l.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${v === on ? 'selected' : ''}>${esc(t)}</option>`; }).join('');
  return head(b ? b.name : 'New bill', 'Close') + field('Name', inp('bname', o.name, 'maxlength="24" autocomplete="off" placeholder="Wifi, rent, RD"')) + field('Amount', inp('bamt', o.amt, NUMI + ' placeholder="₹0"')) + field('Repeats', `<select id="bevery">${opts(Object.entries(EVERY), o.every)}</select>`) + field('Next payment', inp('bnext', o.next, 'type="date"'))
    + field('Paid from', `<select id="bfrom">${opts(cash.filter(a => !save || !isCard(a)).map(a => a.name), o.from)}</select>`) + sec('Comes from') + '<div class="gap8"></div>' + seg('billpot', ['needs', 'wants', 'save'].map(p => [p, POT[p]]), o.pot, 'Comes from')
    + (save ? (sv.length ? field('Saved in', `<select id="bto">${opts(sv.map(a => a.name), o.to)}</select>`) : '<p class="foot1">First add your RD in Savings. Then choose it here.</p>') : '') + '<div class="grow"></div>' + (b ? `<div class="quiets">${btn('billdel', 'Remove this bill', id, 'quiet red')}</div>` : '') + act('Save', 'billsave', save && !sv.length, id);
}
function accounts() {
  const own = S.accounts.filter(a => isFree(a) && !isCard(a)), tot = r2(own.reduce((a, x) => a + balance(x), 0)), s = potState(), mine = s ? Math.min(r2(s.left.needs + s.left.wants), Math.max(0, tot)) : 0, T = totals();
  return page1(head('Bank and cash', 'Back', rb('account', 'plus', 'Add an account', '+Bank')) + big('You have', inr(Math.floor(tot + 1e-6)), s ? 'But not all of it is yours to spend' : '') + `<div class="stack">${s ? `<div class="grid2 low">${tile('bag', whole(mine), 'To spend until ' + dText(s.until))}${tile('lock', whole(tot - Math.floor(mine)), 'Kept for bills, savings and goals')}</div>` : ''}${card(own.map(a => line(a.name, S.checked['a:' + a.name] ? 'Checked ' + dayName(S.checked['a:' + a.name]).replace(/^(Today|Yesterday)$/, x => x.toLowerCase()) : '', inr(balance(a)), 'account', a.name, a.kind === 'Cash' ? 'into' : 'safe')).join(''))}${card(line('Net worth', 'All you own, less all you owe', inr(Math.round(T.net))))}</div><p class="foot1">Tap an account to correct its balance.</p>`);
}
function peopleScreen() {
  const ps = people().map(p => ({n: p.name, v: owed(p.name)})), T = totals(), z = ps.filter(p => !p.v), on = ps.filter(p => p.v).sort((a, b) => b.v - a.v), top = head('People', 'Back', rb('newlend', 'plus', 'Lent or borrowed'));
  if (!ps.length) return page1(top + '<div class="stack">' + empty('people', 'Nobody owes you', 'Add it here when you lend or borrow money.', pri('Lent or borrowed', 'newlend')) + '</div>');
  return page1(top + (T.toMe || !T.iOwe ? big('You will get back', whole(T.toMe)) : big('You owe', whole(T.iOwe))) + `<div class="stack">${on.map(p => p.v > 0 ? payRow('people', p.n, 'Owes you', inr(p.v), ['person', p.n], pill('settle', 'Got paid', 'Got back|' + p.n, 'Got paid by ' + p.n)) : payRow('people', p.n, 'You owe', inr(-p.v), ['person', p.n], pill('settle', 'I paid it', 'Paid back|' + p.n, 'I paid ' + p.n, 'alt'))).join('')}${card(z.map(p => line(p.n, '', 'Settled', 'person', p.n, 'people')).join(''))}</div>`);
}
function insights() {
  const cur = mk(today()), ks = [0, 1, 2, 3, 4, 5].map(i => shiftMonth(cur, -i)), k = ks.includes(ui.ins) ? ui.ins : cur, s = stats(k), c = {}; for (const t of S.tx) if (mk(t.date) === k && (isSpend(t) || isRefund(t))) { const n = isRefund(t) ? t.grp || 'Other' : t.cat || 'Other'; c[n] = r2((c[n] || 0) + (isRefund(t) ? -t.amt : t.amt)); }
  const ord = o => Object.entries(o).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), cats = ord(c), ln = l => l.length ? l.map(x => `<div class="ln"><span>${esc(x[0])}</span><span class="b">${x[1]}</span></div>`).join('') : '<div class="ln">Nothing here yet.</div>', rep = (t, l) => `<details><summary>${t}${svg('go', 18)}</summary>${ln(l)}</details>`, run = S.plans.filter(p => planLeft(p).n > 0);
  return page1(head('Where it went') + seg('insmonth', ks.map(x => [x, MONTHS[+x.slice(5) - 1].slice(0, 3)]), k, 'Month') + big(cats.length ? 'Most went to' : 'Nothing spent in', cats.length ? esc(cats[0][0]) : monName(k), `${inr(s.out)} spent, ${inr(s.inc)} came in`, .54) + `<div class="stack">${card(cats.map(([n, v]) => line(n, '', inr(v), 'inscat', k + '|' + n, iconOf(n))).join(''))}${card(rep('Top places', Object.values(s.place).sort((a, b) => b.amt - a.amt).slice(0, 10).map(p => [`${p.name}, ${p.n} ${p.n === 1 ? 'time' : 'times'}`, inr(p.amt)])) + rep('Regular costs', regular().slice(0, 12).map(p => [`${p.name}, ${p.months} of 6 months`, inr(p.avg) + ' a month'])) + rep('Where money came from', ord(s.bySrc).map(x => [x[0], inr(x[1])])) + rep('Paid from', ord(s.byAcct).map(x => [x[0], inr(x[1])])) + rep('Day of the week', [1, 2, 3, 4, 5, 6, 0].map(i => [DAYS[i], inr(s.dow[i])])) + rep('Cost of credit', [['Interest, fees and GST', inr(s.fees)], ['EMIs each month', inr(run.reduce((a, p) => a + planLeft(p).next.total, 0))]]))}</div>`);
}

/* ---------- iPhone widget ---------- */
// The widget lives in the free app Scriptable, because iPhone has no widgets for web apps. It gets its amounts through a link that opens Scriptable.
const WIDGET = KEY + '.widget';
const widgetLink = () => 'scriptable:///run/Money?d=' + encodeURIComponent(JSON.stringify(widgetData()));
function widgetScreen() {
  if (!S.pots) return needPots(); if (!ui.script) fetch('widget.js').then(r => r.ok ? r.text() : '').then(t => { ui.script = t; }).catch(() => {});
  const s = potState(), b = soonBills(s)[0], t = inr(s.safe.needs + s.safe.wants), step = (n, h, p, x = '') => `<li><b>${h}</b><p>${p}</p>${x}</li>`;
  return head('iPhone widget') + `<div class="wid" aria-label="How the widget looks"><div><span>You can spend</span><b style="font-size:${Math.min(50, Math.floor((Math.min(innerWidth, 340) - 170) / (t.length * .6)))}px">${t}</b><span>today</span></div><div class="wt"><p class="wn">Needs<i>+</i><b>${inr(s.safe.needs)}</b></p><p class="ww">Wants<i>+</i><b>${inr(s.safe.wants)}</b></p></div><small>${b ? `<b>${esc(b.t)} ${dueText(b)}, ${inr(b.amt)}</b>` : ''} Updated today</small></div>`
    + `<ol class="steps">${step(1, 'Get Scriptable', 'It is a free app. iPhone does not allow widgets from web apps, so it shows the widget for you.', '<a class="btn" href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">Open App Store</a>')}${step(2, 'Copy the widget', 'In Scriptable, tap +, then paste. Tap the name at the top and change it to Money.', btn('widgetcopy', 'Copy the widget'))}${step(3, 'Send your amounts', 'Tap Sync widget below. Scriptable opens and says it is updated.')}${step(4, 'Add it to your Home Screen', 'Hold an empty spot, tap Edit, Add Widget, then Scriptable. Choose the medium size. Then hold the new widget, tap Edit Widget, and choose Money as the script.')}</ol><p class="foot1">To add spending from the widget, tap Needs or Wants on it. Then tap Sync widget on Today, and allow paste if iPhone asks. Your amounts stay on this iPhone.</p><div class="grow"></div>` + act('Sync widget', 'widgetsend');
}

/* ---------- first start ---------- */
function start() {
  if (S.pots) return done('home'); const old = ui.old; return `<div class="hero">${empty('into', 'Know what you can spend', 'Every time money comes in, it is split for you.', '')}</div><div class="grow"></div><div class="quiets">${old ? quiet('new', 'Start from zero') : ''}${quiet('pick', 'Load a backup')}</div>` + (old ? act('Use my earlier data', 'useold') : act('Start', 'new'));
}
const first = () => head('What do you have now?', 'Back') + [['Bank', 'Bank'], ['Cash', 'Cash'], ['Savings', 'Emergency fund, if you have one'], ['Card', 'Credit card: what you owe now, if any']].map(([n, t]) => field(t, inp('n' + n, '', NUMI + ' placeholder="₹0"'))).join('') + '<p class="foot1">You can add an RD, FD and more accounts later.</p><div class="grow"></div>' + act('Next', 'newok');
function setbills() {
  if (S.pots) return done('home'); if (!ui.set) ui.set = {pct: {...PCT}, all: true, until: ''}; const run = S.plans.filter(p => planLeft(p).n > 0);
  return head('What must you pay?', 'Back') + '<p class="foot1">Rent, gym, phone bill, an RD. This money is kept aside first.</p>' + `<div class="stack">${card(S.accounts.filter(isCard).map(a => line(a.name, (S.cards[a.name] || {}).billDay ? `Pay by day ${S.cards[a.name].dueDay}` : 'Tap to add the bill dates', inr(Math.max(0, -balance(a))), 'account', a.name)).join('') + S.bills.map(b => [b, billNext(b)[0]]).filter(x => x[1]).map(([b, d]) => line(b.name, billSub(b, d), inr(b.amt), 'go', 'bill/' + b.id)).join('') + run.map(p => line(p.item + ' EMI', 'Added by itself', inr(planLeft(p).next.total), 'emi', p.id)).join(''))}</div><div class="grow"></div><div class="quiets">${quiet('go', 'Add a bill', 'bill')}${quiet('emi', 'Add an EMI')}</div>` + act(S.bills.length || run.length ? 'Next' : 'Nothing, go on', 'go', false, 'percent');
}

/* ---------- other entries: people, moved money, refunds ---------- */
const FUND = 'Emergency fund', PK = ['Lent', 'Got back', 'Borrowed', 'Paid back'];
// Which of the four a transfer, a loan or a refund changes. Empty when it changes none.
function potChoice(d) {
  if (!S.pots || (d.orig && (!counted(d.orig) || d.orig.lock))) return null; const f = isFree(acctOf(d.acct)), t = isFree(acctOf(d.to)); let list, def = 'wants', label;
  if (d.tab === 'Moved') { if (!d.to || f === t) return null; list = f ? ['save', 'needs', 'wants'] : ['needs', 'wants', 'save']; label = f ? 'Take it from' : 'Put it in'; if (f) def = 'save'; }
  else { if (!f) return null; list = ['needs', 'wants']; label = d.tab === 'People' && (d.kind === 'Lent' || d.kind === 'Paid back') ? 'Take it from' : 'Put it in'; if (d.tab === 'Refund') def = needOrWant(d.cat); }
  return {list, label, on: list.includes(d.pot) ? d.pot : def};
}
const optGrid = (a, list, on) => `<div class="opts small ${list.length === 4 ? 'four' : ''}">${list.map(x => `<button type="button" aria-pressed="${x === on}" data-a="${a}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
function moveScreen() {
  const d = ui.d, n = num(d.amt), tabs = d.id || d.only ? '' : seg('tab', ['People', 'Moved', 'Refund'], d.tab, 'Type of entry'); let mid = '', info = '', ok = n > 0;
  if (d.tab === 'People') {
    const ps = people().map(p => p.name), who = d.isNew ? d.newName.trim() : d.person; ok = ok && !!who && !!d.kind;
    if (who && d.kind) { const v = r2(owed(who, d.id) + ({Lent: n, 'Got back': -n, Borrowed: -n, 'Paid back': n})[d.kind]); info = v > 0 ? `${who} will owe you ${inr(v)}.` : v < 0 ? `You will owe ${who} ${inr(-v)}.` : `You and ${who} will be settled.`; } else info = 'Write or choose a name'; if (!(n > 0)) info = 'Type an amount';
    mid = optGrid('kind', PK, d.kind) + (ps.length ? '<div class="gap"></div>' + seg('person', [...ps, ['+', 'New person']], d.isNew ? '+' : d.person, 'Person') : '') + (d.isNew ? `<div class="two one"><input data-f="newName" maxlength="30" aria-label="Name" placeholder="Name" value="${esc(d.newName)}" autocomplete="off"></div>` : '') + `<p class="say" aria-live="polite">${esc(info)}</p>` + segRow(d.kind === 'Got back' || d.kind === 'Borrowed' ? 'Into' : 'Paid by', S.accounts.map(a => a.name));
  } else if (d.tab === 'Moved') {
    const all = S.accounts.map(a => a.name); if (d.ef && !all.includes(FUND)) all.push(FUND); const t = acctOf(d.to) || (d.to === FUND ? {kind: 'Savings'} : undefined);
    info = !d.to ? 'Choose where the money went.' : isCard(t) ? 'You counted this when you used the card, so it is not spent twice.' : isSaving(t) ? 'Move it in your bank app too.' : 'Nothing is spent. Only the place changes.'; ok = ok && !!d.to && d.to !== d.acct && !!acctOf(d.acct);
    if (!(n > 0)) info = 'Type an amount';
    mid = segRow('From', all.filter(x => acctOf(x))) + `<div class="by"><span>To</span>${seg('to', all.filter(x => x !== d.acct), d.to, 'To')}</div><p class="say" aria-live="polite">${info}</p>`;
  } else { ok = ok && !!d.cat; mid = `<div class="gap"></div>` + seg('cat', [...new Set([...allCats(), ...(d.cat ? [d.cat] : [])])], d.cat, 'What was it for') + `<p class="say" aria-live="polite">${!(n > 0) ? 'Type an amount' : d.cat ? 'You get this back to spend. It is not income.' : 'What was it for?'}</p>` + segRow('Into', useAccts(payAccts())); }
  const pc = potChoice(d), pots = pc ? `<div class="by"><span>${pc.label}</span>${seg('pot', pc.list.map(p => [p, POT[p]]), pc.on, pc.label)}</div>` : '';
  return head(d.orig ? 'Edit' : d.only && d.tab === 'People' ? 'Lent or borrowed' : d.only ? 'Move money' : 'Other entry', 'Close') + amtView() + tabs + mid + pots + moreRow([dayName(d.date), d.desc].filter(Boolean).join(', '), noteRow('Note') + (d.orig ? `<div class="quiets">${btn('del', 'Delete this entry', d.id, 'quiet red')}</div>` : '')) + keys() + act('Save', 'save', !ok);
}
function saveEntry() {
  const d = ui.d, n = r2(num(d.amt)), o = d.orig; if (!(n > 0)) return; const same = o && o.date.slice(0, 10) === d.date, date = same ? o.date : d.date + 'T' + (d.date === today() ? nowLocal().slice(11) : '12:00');
  const t = {...(o || {tags: '', person: '', to: '', live: true}), id: o ? o.id : uid(), date, amt: n, desc: d.desc.trim(), acct: d.acct, upd: Date.now()}; let text = 'Saved ' + inr(n), land = 'home';
  if (!o) t.made = +clock();
  if (d.type === 'spend') { t.type = 'Expense'; const nc = (d.newCat || '').trim(), hit = allCats().find(c => c.toLowerCase() === nc.toLowerCase()); if (nc) d.cat = hit || nc; if (!o || o.cat !== d.cat) t.cat = d.cat || 'Other'; if (!o || counted(o) || d.pot !== potOf(o)) t.pot = d.pot; if (d.goal) { text = d.name + ' bought'; land = 'goals'; } delete t.parts; if (d.pot === 'trade') { if (!o || counted(o)) { const x = isFree(acctOf(d.acct)) && tradeParts(n, potWithout(d, 0).left.trade, d.rest); if (x) t.parts = x; } land = 'trading'; } }
  else if (d.type === 'pay') {
    text = d.name + ' paid'; land = 'topay'; t.desc = d.name; if (d.kind === 'card') { t.type = 'Transfer'; t.to = d.id0; t.cat = 'Transfer'; }
    else { t.lock = d.id0; t.lockFor = d.due; if (d.to) { t.type = 'Transfer'; t.to = d.to; t.cat = 'Savings and Investments'; t.pot = 'save'; } else { t.type = 'Expense'; t.cat = 'Bills'; t.pot = d.pot === 'wants' ? 'wants' : 'needs'; } }
  }
  else if (d.type === 'money') { t.type = 'Income'; const nm = d.newName.trim(); if (!d.src && !nm) return toast('Write the name of the source'); t.cat = d.src || nm; const sp = splitFor(d, n, o ? undefined : d.until && d.until !== 'same' ? d.until : ''); if (sp) t.split = sp; else delete t.split; text = inr(n) + (sp && !o ? ' split' : ' saved'); }
  else if (d.tab === 'People') { let who = d.isNew ? d.newName.trim() : d.person; const hit = people().find(p => p.name.toLowerCase() === who.toLowerCase()); if (hit) who = hit.name; t.person = who; t.type = d.kind === 'Lent' || d.kind === 'Paid back' ? 'Expense' : 'Income'; t.cat = d.kind === 'Lent' || d.kind === 'Got back' ? 'Lending' : 'Borrowing'; if (d.only) land = 'people'; }
  else if (d.tab === 'Moved') { t.type = 'Transfer'; t.to = d.to; t.cat = d.to === FUND || isSaving(acctOf(d.to)) ? 'Savings and Investments' : 'Transfer'; if (d.only) land = 'savings'; }
  else { t.type = 'Income'; t.cat = 'Refund'; t.grp = d.cat; }
  const pc = d.type === 'move' ? potChoice(d.to === FUND && !acctOf(FUND) ? {...d, pot: d.pot || 'save'} : d) : null; if (pc) t.pot = pc.on; else if (d.type === 'move' && d.to === FUND && !acctOf(FUND)) t.pot = 'save';
  change(() => {
    if (t.type === 'Transfer' && t.to === FUND && !acctOf(FUND)) { S.accounts.push({name: FUND, kind: 'Savings', base: 0, upd: Date.now()}); S.fund = FUND; }
    if (d.type === 'money' && !d.src) S.customIncome = [...new Set([...(S.customIncome || []), t.cat])];
    if (d.type === 'spend' && (d.newCat || '').trim() && !allCats().includes(t.cat) && S.cats[d.pot]) S.cats = {...S.cats, [d.pot]: [...S.cats[d.pot], t.cat]};
    if (d.goal) S.goals = S.goals.filter(g => g.id !== d.goal);
    if (d.tab === 'People' && !S.people.some(p => p.name === t.person)) S.people.push({name: t.person, rel: 'Friend', opening: 0});
    S.tx = S.tx.filter(x => x.id !== t.id); S.tx.push(t); if (!o && d.type !== 'move') { S.lastAcct = d.acct; if (d.type === 'money') S.lastSrc = t.cat; }
  }, text); ui.d = null; if (o) back(); else done(land);
}

/* ---------- forms ---------- */
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
const inp = (id, v, o = '') => `<input id="${id}" value="${esc(v)}" ${o}>`, NUMI = 'inputmode="decimal"', KINDS = ['Bank', 'Cash', 'Savings', 'Investments', 'Credit card', 'Other'];
const sel = (id, list, on, o = '') => `<select id="${id}" ${o}>${list.map(x => `<option ${x === on ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
function account(name) {
  const a = name[0] === '+' ? null : acctOf(name), kd = ui.akind || (a ? a.kind : KINDS.includes(name.slice(1)) ? name.slice(1) : 'Bank'), c = a && S.cards[a.name] || {}, b = a ? balance(a) : 0, used = a && (S.tx.some(t => t.acct === a.name || t.to === a.name) || S.plans.some(p => p.acct === a.name)), card = kd === 'Credit card', sv = a && isSaving(a);
  if (name && name[0] !== '+' && !a) return back();
  return head(a ? a.name : card ? 'New credit card' : 'New account') + field('Name', inp('aname', ui.aname ?? (a ? a.name : ''), `maxlength="30" autocomplete="off" placeholder="${card ? 'Name of the card' : kd === 'Savings' ? 'RD, FD, mutual fund' : 'Name'}"`)) + field('Type', sel('akind', KINDS, kd, 'data-kind="1"')) + field(card ? 'What you owe on it now' : 'Real balance now', inp('abal', a ? plainAmt(card ? -b : b) : '', NUMI + ' placeholder="₹0"')) + (a ? `<p class="foot1">The app says ${inr(card ? -b : b)}. If the real amount is different, you may have missed an entry.</p>` : '')
    + (card ? field('Bill date, day of the month', inp('cbill', c.billDay || '', 'inputmode="numeric" placeholder="For example 1"')) + field('Pay by, day of the month', inp('cdue', c.dueDay || '', 'inputmode="numeric" placeholder="For example 15"')) + field('Card limit, if you want', inp('climit', c.limit || '', NUMI)) + '<p class="foot1">You find these on your card bill. Today shows the bill 5 days before it is due.</p>' : '')
    + '<div class="grow"></div>' + (a ? `<div class="quiets">${sv ? quiet('moveto', 'Add money', a.name) + quiet('movefrom', 'Take money out', a.name) + (fundAcct() === a ? '' : quiet('setfund', 'Use as emergency fund', a.name)) : ''}${quiet('acctx', 'See its entries', a.name)}${used || S.accounts.length < 2 ? '' : btn('acctdel', 'Remove', a.name, 'quiet red')}</div>` : '') + act(a ? 'Save' : 'Add', 'acctsave', false, a ? name : '');
}
function saveAcct(orig) {
  const a0 = acctOf(orig), name = val('aname'), kind = val('akind'), raw = num(val('abal')); if (!name) return toast('Write a name'); if (name[0] === '+') return toast('The name cannot start with +'); if (S.accounts.some(x => x !== a0 && x.name.toLowerCase() === name.toLowerCase())) return toast('You already have an account with this name');
  let less = 0; const bd = Math.round(num(val('cbill'))), dd = Math.round(num(val('cdue'))); if (kind === 'Credit card' && (bd || dd) && !(bd >= 1 && bd <= 31 && dd >= 1 && dd <= 31)) return toast('Both card dates must be days from 1 to 31');
  change(() => {
    let a = a0; if (!a) { a = {name, kind, base: 0}; S.accounts.push(a); }
    else if (a.name !== name) { const o = a.name; for (const t of S.tx) { if (t.acct === o) { t.acct = name; t.upd = Date.now(); } if (t.to === o) { t.to = name; t.upd = Date.now(); } } for (const p of S.plans) if (p.acct === o) p.acct = name; for (const b of S.bills) { if (b.to === o) b.to = name; if (b.from === o) b.from = name; } if (S.cards[o]) { S.cards[name] = S.cards[o]; delete S.cards[o]; } if (S.checked['a:' + o]) delete S.checked['a:' + o]; if (S.lastAcct === o) S.lastAcct = name; if (S.fund === o) S.fund = name; a.name = name; }
    const was = a.base; a.kind = kind; a.base = r2(a.base + (kind === 'Credit card' ? -raw : raw) - balance(a)); a.upd = Date.now(); S.checked['a:' + name] = today(); if (kind === 'Credit card') S.cards[name] = {limit: num(val('climit')), billDay: bd, dueDay: dd, from: !a0 || was !== a.base ? today() : (S.cards[name] || {}).from};
    // Money that turns out to be missing, or already owed on a card, comes off the daily amount at once.
    touch(); if (S.pots) { const d = potState().drift; if (d < -0.005) { less = -d; fixDrift(); } }
  }, a0 ? 'Account saved' : 'Account added'); if (less) $('#toast').querySelector('span').textContent = inr(less) + ' less to spend'; ui.akind = ui.aname = undefined; back();
}
function person(name) { const v = owed(name), list = S.tx.filter(t => t.person === name); return page1(head(name) + big(v > 0 ? 'Owes you' : v < 0 ? 'You owe' : 'Settled', whole(Math.abs(v))) + `<div class="rows top8">${list.slice(0, 100).map(txRow).join('')}</div>` + field('Not right? Write what they owe you now. Use minus if you owe them.', inp('powe', plainAmt(v), 'inputmode="text"')) + `<div class="quiets">${quiet('personsave', 'Correct it', name)}</div>`); }
function emiForm(id) {
  const p = S.plans.find(x => x.id === id), old = p && (p.posted || p.closed || p.stopped || p.offset), g = p || {item: '', principal: '', months: '', rate: '', fee: '', first: addMonths(today(), 1), acct: (S.accounts.find(isCard) || S.accounts[0]).name}; if (id && !p) return back();
  return head(p ? p.item : 'New EMI') + field('What did you buy?', inp('eitem', g.item, 'maxlength="40" autocomplete="off" placeholder="Laptop"')) + field('Paid from', sel('eacct', S.accounts.map(a => a.name), g.acct)) + (old ? `<p class="foot1">${inr(+g.principal)} over ${g.months} months${+g.rate ? ` at ${g.rate}% a year` : ', no interest'}. Payments have started, so this cannot change. If it is wrong, remove this EMI and add it again.</p>` : field('Full price', inp('eprice', g.principal, NUMI + ' data-e="1" placeholder="₹0"')) + field('Number of months', inp('emonths', g.months, 'inputmode="numeric" data-e="1" placeholder="12"')) + (p ? '' : field('Months already paid', inp('epaid', '', 'inputmode="numeric" data-e="1" placeholder="0"'))) + field('Interest, % a year. Empty for a no-cost EMI', inp('erate', +g.rate || '', NUMI + ' data-e="1"')) + (p ? '' : field('Processing fee still to pay, if any', inp('efee', g.fee || '', NUMI + ' data-e="1"'))) + field('Next payment on', inp('efirst', g.first, 'type="date"')) + '<p class="foot1" id="ecost" aria-live="polite" style="min-height:52px"></p>') + '<p class="foot1">Each payment is added by itself on its date.</p><div class="grow"></div>' + (p ? `<div class="quiets">${btn('emidel', 'Remove this EMI', p.id, 'quiet red')}</div>` : '') + act('Save', 'emisave', false, id);
}
const emiRead = () => ({principal: r2(num(val('eprice'))), months: Math.round(num(val('emonths'))), rate: Math.max(0, num(val('erate'))), fee: Math.max(0, num(val('efee'))), first: val('efirst'), paid: Math.max(0, Math.round(num(val('epaid'))))});
// An EMI that is already running: only the payments still to come are kept, with the same monthly amount.
function emiRest(e) { const {paid, ...x} = e; if (!paid) return x; return {...x, principal: r2(schedule({...x, first: x.first || today()}).slice(paid).reduce((a, y) => a + y.principal, 0)), months: x.months - paid, offset: paid}; }
function emiCost() { const el = $('#ecost'); if (!el) return; const e = emiRead(); if (!(e.principal > 0) || !(e.months > 0) || e.months > 120 || e.paid >= e.months) { el.textContent = ''; return; } const x = emiRest({...e, first: e.first || today()}), c = planCost(x); el.innerHTML = `<b>${inr(c.monthly)} a month, ${x.months} ${x.months === 1 ? 'payment' : 'payments'} left</b><br>${c.extra > 0 ? inr(c.extra) + ' extra still to pay, with GST' : 'No extra cost'}`; }
function payoffScreen(id) { const p = S.plans.find(x => x.id === id); if (!p) return back(); const L = planLeft(p); return head('Paid off early') + big(esc(p.item), whole(L.principal), 'was left to pay') + field('How much did you pay to close it?', inp('oamt', plainAmt(L.principal), NUMI)) + field('Paid from', sel('oacct', S.accounts.map(a => a.name), p.acct)) + '<div class="grow"></div>' + act('Save', 'payoffok', false, id); }

/* ---------- calendar and category limits ---------- */
const dueOn = () => { const m = {}; for (const x of S.pots ? dueList(addDays(today(), 60)) : []) { const y = m[x.date]; m[x.date] = {s: x.kind === 'emi' ? 'EMI' : 'Bill', t: `${y ? y.t + ', ' : ''}${x.name} ${inr(x.amt)}`}; } for (const a of S.accounts.filter(isCard)) { const b = cardBill(a); if (b) m[b.due] = {s: 'Card', t: `${m[b.due] ? m[b.due].t + ', ' : ''}${a.name} bill ${inr(b.amt)}`}; } return m; };
function calendar() {
  const cur = mk(today()), due = dueOn(), t0 = today(), k = ui.month || cur, first = (at(k + '-01').getDay() + 6) % 7, days = Array.from({length: daysIn(k)}, (_, i) => `${k}-${pad(i + 1)}`), v = days.map(daySpend), d = ui.day && mk(ui.day) === k ? ui.day : null, list = d ? S.tx.filter(t => t.date.slice(0, 10) === d) : [];
  return page1(head('Calendar') + `<div class="calhead"><button type="button" data-a="month" data-v="${shiftMonth(k, -1)}" aria-label="Month before">${svg('back', 20)}</button><h2>${monName(k)}</h2><button type="button" data-a="month" data-v="${shiftMonth(k, 1)}" aria-label="Next month" ${k >= shiftMonth(cur, 1) ? 'disabled' : ''}>${svg('go', 20)}</button></div>`
    + `<div class="cal names" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${'<span></span>'.repeat(first)}${days.map((x, i) => `<button type="button" data-a="day" data-v="${x}" aria-label="${dText(x)}, spent ${inr(v[i])}${due[x] ? ', ' + esc(due[x].t) : ''}" class="${x === d ? 'on ' : ''}${v[i] || due[x] ? 'has' : ''}${x > t0 ? ' later' : ''}">${i + 1}<b>${due[x] ? due[x].s : v[i] ? short(v[i]) : ''}</b></button>`).join('')}</div>`
    + (d ? `${sec(`${dayName(d)}, ${inr(daySpend(d))} spent`)}${due[d] ? `<p class="none">${esc(due[d].t)}</p>` : ''}<div class="rows">${list.map(txRow).join('')}</div>` : '<p class="say">Tap a day to see it.</p>'));
}
function limits() {
  const m = budget(mk(today())); if (!m) return done('menu');
  return page1(head('Category limits') + `<div class="stack">${card([...m.cats, 'Bills'].map(n => { const g = m.g[n]; return line(n, `of ${inr(Math.max(0, g.have))}`, g.left < 0 ? inr(-g.left) + ' over' : inr(g.left), 'newspend', n); }).join(''))}</div><div class="quiets">${quiet('go', 'Edit limits', 'limitplan')}</div>`);
}
function planDraft() { const p = planFor(mk(today())), s = p || suggestPlan(); ui.p = {pct: s.pct, bills: s.bills, cats: s.cats.map(c => [...c]), tip: '', name: ''}; }
function plan() {
  if (!ui.p) planDraft(); const p = ui.p, r = (n, v, key) => `<div class="set"><span><b>${esc(n)}</b></span><button type="button" data-a="less" data-v="${key}" aria-label="Less for ${esc(n)}">${svg('minus', 20)}</button><input inputmode="numeric" data-p="${key}" aria-label="${esc(n)}" value="${key === 'pct' ? v + '%' : inr(v)}"><button type="button" data-a="more" data-v="${key}" aria-label="More for ${esc(n)}">${svg('plus', 20)}</button></div>`;
  return head('Category limits') + `<div class="stack">${card(r('Savings', p.pct, 'pct') + r('Bills', p.bills, 'bills') + p.cats.map((c, i) => r(c[0], c[1], i)).join(''))}</div>` + (p.cats.length < 8 ? `<div class="two"><input data-name="1" maxlength="14" placeholder="New category" aria-label="Name of the new category" value="${esc(p.name)}">${btn('addcat', 'Add')}</div>` : '') + `<p class="foot1" aria-live="polite">${esc(p.tip || 'Press minus at zero to remove one.')}</p><div class="grow"></div>` + act('Save', 'useplan');
}
const getP = k => k === 'pct' || k === 'bills' ? ui.p[k] : ui.p.cats[+k][1];
function setP(k, v) { v = Math.max(0, r2(v)); if (k === 'pct') ui.p.pct = Math.min(80, Math.round(v)); else if (k === 'bills') ui.p[k] = v; else ui.p.cats[+k][1] = v; ui.p.tip = ''; }

/* ---------- backup ---------- */
function backupScreen() {
  const f = ui.file, since = S.lastBackup ? S.tx.filter(t => (t.upd || 0) > S.lastBackup).length : S.tx.length, prev = localStorage.getItem(KEY + '.before'), ln = (a, b) => `<div class="ln"><span>${a}</span><span class="b">${b}</span></div>`;
  return head('Backup') + (f && f.info.bills !== undefined ? `<div class="stack">${card(ln('File', esc(f.name)) + ln('New bills', f.info.bills) + (f.info.had ? ln('Already on this phone', f.info.had) : ''))}</div><p class="foot1">Only bills are added. Nothing else changes.</p><div class="grow"></div>` + act('Add these bills', 'loadok', !f.info.bills) : f ? `<div class="stack">${card(ln('File', esc(f.name)) + ln('Entries in the file', f.info.file) + ln('Entries kept from this phone', f.info.kept) + (f.info.twice ? ln('Double EMI payments left out', f.info.twice) : '') + (f.bad ? ln('Lines that could not be read', f.bad) : '') + ln('After loading', `${f.info.total} entries`))}</div><p class="foot1">Nothing changes until you press Load. What you have now is kept, so you can go back.</p><div class="grow"></div><div class="quiets">${quiet('pick', 'Choose another file')}</div>` + act('Load this file', 'loadok')
    : big('Last backup', S.lastBackup ? dText(dayOf(new Date(S.lastBackup))) : 'Never', `${since} ${since === 1 ? 'entry' : 'entries'} added or changed since then. Everything is only on this phone, so save the file in iCloud Drive.`, .54) + `<div class="grow"></div><div class="quiets">${quiet('pick', 'Load a backup')}${prev ? quiet('unload', 'Undo the last load') : ''}${quiet('csv', 'Export as CSV')}${btn('wipe', ui.wipe ? 'Press again to erase everything' : 'Erase all data', '', 'quiet red')}</div><p class="foot1" style="text-align:center">${S.tx.length} entries. Version ${APP_VERSION}.</p>` + act('Back up now', 'backup'));
}
async function share(name, text, type) { const file = new File([text], name, {type}); if (navigator.canShare && navigator.canShare({files: [file]}) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({files: [file]}); return true; } catch (e) { if (e.name === 'AbortError') return false; } } const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return true; }
const stamp = () => nowLocal().replace('T', '-').replace(':', '');
$('#file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { ui.file = {name: f.name, ...readFile(await f.text())}; if (page()[0] === 'backup') render(); else go('backup'); } catch (x) { ui.file = null; toast(x.message); render(); } });

/* ---------- actions ---------- */
const bankAcct = () => (S.accounts.find(a => a.kind === 'Bank') || S.accounts.find(a => isFree(a) && !isCard(a)) || S.accounts[0]).name;
const A = {
  // Brings in spending typed on the widget, then sends the new amounts back. Anything else that was copied is ignored.
  widgetsend: async () => {
    let text = ''; if (+localStorage.getItem(WIDGET)) try { text = await navigator.clipboard.readText(); } catch (e) {}
    let n = 0; const was = keepState(); n = takeWidget(text); if (n) { sortTx(); save(); toast(`${n} ${n === 1 ? 'entry' : 'entries'} added from the widget`, () => { use(JSON.parse(was)); save(); render(); }); }
    localStorage.setItem(WIDGET, Date.now()); render(); location.href = widgetLink();
  },
  widgetcopy: () => { if (!ui.script) return toast('Not ready yet. Try again in a moment.'); navigator.clipboard.writeText(ui.script).then(() => toast('Copied. Now paste it in Scriptable.'), () => toast('Could not copy. Try again.')); },
  go: v => { const i = v.indexOf('/'); if (v === 'limitplan') ui.p = null; if (/^percent/.test(v)) { ui.pct = ui.pct2 = null; ui.pk = ''; } if (v === 'backup') ui.file = null; if (/^bill/.test(v)) ui.b = ui.stop = null; if (i < 0) go(v); else go(v.slice(0, i), v.slice(i + 1)); }, back, undo: () => { const f = undo; undo = null; $('#toast').hidden = true; if (f) f(); }, tab1: v => { $('#toast').hidden = true; done(v); },
  history: () => { ui.act = {q: '', f: 'All', m: mk(today()), c: '', a: '', n: 150, open: false}; go('activity'); }, search: () => { const f = ui.act; f.open = !f.open; f.q = ''; f.f = 'All'; render(); if (f.open) $('[data-q]').focus(); }, calendar: () => { ui.month = ui.day = null; go('calendar'); }, month: v => { ui.month = v; ui.day = null; render(); }, day: v => { ui.month = mk(v); ui.day = v; render(); },
  more: () => { ui.d.more = true; render(); }, key: press, cat: v => { ui.d.cat = v; ui.d.newCat = ''; render(); }, acct: v => { ui.d.acct = v; if (ui.d.to === v && ui.d.type === 'move') ui.d.to = ''; render(); }, to: v => { ui.d.to = v; render(); }, kind: v => { ui.d.kind = v; render(); }, pot: v => { const d = ui.d; d.pot = v; if (d.type === 'spend' && !S.cats[v].includes(d.cat)) d.cat = S.cats[v][0] || 'Other'; render(); },
  tab: v => { ui.d.tab = v; ui.d.cat = ''; if (v === 'Refund' && isSaving(acctOf(ui.d.acct))) ui.d.acct = firstAcct(payAccts()); render(); }, person: v => { if (page()[0] === 'move') { ui.d.isNew = v === '+'; ui.d.person = v === '+' ? '' : v; render(); if (v === '+') { const e = $('[data-f=newName]'); if (e) e.focus(); } } else go('person', v); }, save: saveEntry,
  newspend: v => { const p = S.cats[v] ? v : needOrWant(v); draft('spend', null, {pot: p, cat: S.cats[v] ? S.cats[p][0] || 'Other' : v}); go('spend'); }, newmoney: () => { draft('money'); go('money'); }, tolong: () => { if (!ui.d.src && !ui.d.newName.trim()) return toast('Write the name of the source'); go('howlong'); },
  newmove: () => { const p = people()[0]; draft('move', null, {tab: 'Refund', kind: 'Lent', person: p ? p.name : '', isNew: !p}); go('move'); }, newlend: () => { const p = people()[0]; draft('move', null, {tab: 'People', only: true, kind: 'Lent', person: p ? p.name : '', isNew: !p}); go('move'); },
  settle: v => { const i = v.indexOf('|'), who = v.slice(i + 1); draft('move', null, {tab: 'People', only: true, kind: v.slice(0, i), person: who, amt: plainAmt(Math.abs(owed(who))), fresh: true}); go('move'); },
  moveto: v => { const s = potState(), ef = !fundAcct(), ready = s ? Math.floor(s.left.save) : 0; draft('move', null, {tab: 'Moved', only: true, pot: 'save', ef, to: v, amt: ready >= 1 ? plainAmt(ready) : '', fresh: true, acct: bankAcct()}); go('move'); }, movefrom: v => { draft('move', null, {tab: 'Moved', only: true, pot: 'needs', acct: v, to: bankAcct()}); go('move'); }, setfund: v => { change(() => { S.fund = v; }, v + ' is your emergency fund'); render(); },
  paydue: v => { const x = payList().find(y => dueKey(y) === v); if (!x) return render(); draft('pay', null, {kind: x.kind, name: x.name, id0: x.id, due: x.date, to: x.to || '', pot: x.pot, ...(x.from ? {acct: x.from} : {}), amt: plainAmt(x.amt), fresh: true}); go('pay'); }, paycard: v => { const b = cardBill(acctOf(v)); if (!b) return render(); draft('pay', null, {kind: 'card', name: v + ' bill', id0: v, due: b.due, amt: plainAmt(b.amt), fresh: true}); go('pay'); },
  drift: () => { change(fixDrift, 'Corrected'); render(); }, until: v => { (ui.set || ui.d).until = v; render(); }, setall: v => { ui.set.all = !!v; render(); }, setdone: () => { const s = ui.set; change(() => { S.pots = startPots(s.pct, s.until, s.all); }, 'You are ready'); undo = null; $('#toast').querySelector('button')?.remove(); ui.set = null; done(); },
  pctset: v => { const p = ui.pct, l = ui.pk === 'o' ? POTS : POTS5; if (v === ui.pk) return; if (l.reduce((a, k) => a + p[k], 0) !== 100) return toast('First make it add up to 100%'); ui.pct2 = {...ui.pct2, [ui.pk]: p}; ui.pk = v; ui.pct = ui.pct2[v] || {...pctNow()}; render(); },
  tradeshare: () => { const d = ui.d, x = splitFor(d, num(d.amt)); d.tx = plainAmt(x.trade); d.fresh = true; go('tradeshare'); }, tradeuse: () => { ui.d.ta = num(ui.d.tx); ui.d.fresh = false; back(); }, tradeusual: () => { ui.d.ta = null; ui.d.fresh = false; back(); },
  payout: v => { const d = ui.d, bank = S.accounts.find(x => x.kind === 'Bank'); if (v === setOf(d.src) && d.src) return; if (v === 't' && bank && (acctOf(d.acct) || {}).kind !== 'Bank') d.acct = bank.name; const last = S.tx.filter(t => WORK.includes(t.cat)).sort((a, b) => a.date < b.date ? 1 : -1)[0]; d.ta = undefined; d.src = v === 't' ? PAYOUT : v === 'w' ? (last ? last.cat : WORK[0]) : 'Gift'; render(); }, newpayout: () => { draft('money'); A.payout('t'); go('money'); },
  newtrade: () => { draft('spend', null, {pot: 'trade', cat: TCATS[0][0], rest: 'goals'}); go('spend'); }, rest: v => { ui.d.rest = v; render(); },
  pctless: k => { ui.pct[k] = Math.max(0, ui.pct[k] - 5); render(); }, pctmore: k => { ui.pct[k] = Math.min(100, ui.pct[k] + 5); render(); }, pctsave: () => { const p = {...ui.pct}; if (ui.set) { ui.set.pct = p; return go('howlong'); } const q = {...ui.pct2, [ui.pk]: p}; change(() => { S.pots = {...S.pots, ...(q.o ? {pct: q.o} : {}), ...(q.w ? {wpct: q.w} : {}), ...(q.t ? {tpct: q.t} : {})}; }, 'Used from the next money'); back(); },
  goalsave: id => { const name = val('gname'), price = r2(num(val('gprice'))); if (!name) return toast('Write what you want to buy'); if (!(price > 0)) return toast('Write the price'); change(() => { const g = S.goals.find(x => x.id === id); if (g) Object.assign(g, {name, price, upd: Date.now()}); else S.goals.push({id: uid(), name, price, upd: Date.now()}); }, 'Goal saved'); back(); },
  goaldel: id => { change(() => { S.goals = S.goals.filter(g => g.id !== id); }, 'Goal removed'); back(); }, goalfirst: id => { change(() => { const g = S.goals.find(x => x.id === id); S.goals = [g, ...S.goals.filter(x => x !== g)]; }, 'This one is first now'); done('goals'); }, buygoal: id => { const g = S.goals.find(x => x.id === id); draft('spend', null, {pot: 'goals', cat: 'Goals', desc: g.name, name: g.name, goal: id, amt: plainAmt(g.price), fresh: true}); go('spend'); },
  billsave: id => {
    const o = billRead(), name = o.name, amt = r2(num(o.amt)); if (!name) return toast('Write a name'); if (!(amt > 0)) return toast('Write the amount'); if (!/^\d{4}-\d\d-\d\d$/.test(o.next)) return toast('Choose the next payment date');
    change(() => { const b = S.bills.find(x => x.id === id), x = {name, amt, every: o.every, from: o.from, to: o.pot === 'save' ? o.to : '', pot: o.pot === 'wants' ? 'wants' : 'needs', upd: Date.now()}; if (!b || o.next !== o.was || o.every !== (b.every || '1m')) Object.assign(x, {since: o.next, day: +o.next.slice(8)}); if (b) Object.assign(b, x); else S.bills.push({id: uid(), ...x}); }, 'Bill saved'); ui.b = null; back();
  },
  billdel: id => { change(() => { S.bills = S.bills.filter(b => b.id !== id); }, 'Bill removed'); ui.b = null; back2(); }, billpot: p => { billRead().pot = p; render(); }, stopfrom: k => { ui.stop = k; render(); },
  billstop: v => { const [id, k] = v.split('|'), b = S.bills.find(x => x.id === id); change(() => { b.stop = k; b.upd = Date.now(); }, `${b.name} stops from ${monName(k)}`); back2(); }, billagain: id => { const b = S.bills.find(x => x.id === id); change(() => billAgain(b), b.name + ' is on again'); render(); },
  pick: () => $('#file').click(), new: () => go('first'), newok: () => { ui.set = null; const e = num(val('nSavings')); S.accounts = [{name: 'Bank', kind: 'Bank', base: r2(num(val('nBank')))}, {name: 'Cash', kind: 'Cash', base: r2(num(val('nCash')))}, ...(e > 0 ? [{name: FUND, kind: 'Savings', base: r2(e)}] : []), ...(num(val('nCard')) > 0 ? [{name: 'Credit card', kind: 'Credit card', base: -r2(num(val('nCard')))}] : [])]; S.cards = {}; if (e > 0) S.fund = FUND; for (const a of S.accounts) S.checked['a:' + a.name] = today(); touch(); save(); go('setbills'); }, useold: () => { use(ui.old); ui.old = null; ui.set = null; postDue(); save(); done('setbills'); },
  less: k => { const v = getP(k); if (v <= 0 && !isNaN(k)) { const n = ui.p.cats[+k][0]; if (n === 'Other') ui.p.tip = 'Other stays, because it holds everything without a category.'; else { ui.p.cats.splice(+k, 1); ui.p.tip = n + ' removed.'; } } else setP(k, v - (k === 'pct' ? 5 : 500)); render(); }, more2: () => {},
  addcat: () => { const p = ui.p, n = p.name.trim(); if (!n) p.tip = 'Write a name first.'; else if (['bills', 'savings', ...p.cats.map(c => c[0].toLowerCase())].includes(n.toLowerCase())) p.tip = 'You already have ' + n + '.'; else { p.cats.push([n, 1000]); p.name = ''; p.tip = ''; } render(); }, useplan: () => { const p = ui.p; if (!(p.bills + p.cats.reduce((a, c) => a + c[1], 0) > 0)) return toast('Write at least one amount'); change(() => savePlan(p, null), 'Limits saved'); ui.p = null; back(); },
  filter: v => { ui.act.f = v; render(); }, showmore: () => { ui.act.n += 200; render(); }, clear: () => { ui.act.c = ui.act.a = ''; render(); }, edit: v => { const t = S.tx.find(x => x.id === v); if (t) openTx(t); }, del: v => { const t = S.tx.find(x => x.id === v); if (!t) return; change(() => { S.tx = S.tx.filter(x => x.id !== v); S.moves = S.moves.filter(x => x.tx !== v); }, `${t.desc || t.cat || 'Entry'} deleted`); ui.d = null; back(); },
  insmonth: v => { ui.ins = v; render(); }, inscat: v => { const i = v.indexOf('|'); ui.act = {q: '', f: 'All', m: v.slice(0, i), c: v.slice(i + 1), a: '', n: 150, open: false}; go('activity'); }, acctx: v => { ui.act = {q: '', f: 'All', m: '', c: '', a: v, n: 150, open: false}; go('activity'); },
  account: v => { ui.akind = ui.aname = undefined; go('account', v || '+Bank'); }, acctsave: saveAcct, acctdel: v => { change(() => { S.accounts = S.accounts.filter(a => a.name !== v); delete S.cards[v]; }, v + ' removed'); back(); }, personsave: v => { const n = parseFloat(val('powe').replace(/[,₹\s]/g, '').replace('−', '-')); if (!isFinite(n)) return toast('Write a number'); change(() => { let p = S.people.find(x => x.name === v); if (!p) { p = {name: v, rel: 'Friend', opening: 0}; S.people.push(p); } p.opening = r2((+p.opening || 0) + n - owed(v)); p.upd = Date.now(); }, 'Corrected'); render(); },
  emi: v => go('emi', v || ''), payoff: v => go('payoff', v), payoffok: v => { const p = S.plans.find(x => x.id === v), n = num(val('oamt')); if (!(n > 0)) return toast('Write how much you paid'); const acct = val('oacct'); change(() => { payOff(p, n, acct); p.upd = Date.now(); }, 'EMI closed'); back(); },
  emisave: v => {
    const p = S.plans.find(x => x.id === v), item = val('eitem'), acct = val('eacct'); if (!item) return toast('Write what you bought'); const old = p && (p.posted || p.closed || p.stopped || p.offset), raw = old ? null : emiRead();
    if (raw) { if (!(raw.principal > 0)) return toast('Write the price'); if (!(raw.months >= 1 && raw.months <= 120)) return toast('Months must be from 1 to 120'); if (raw.paid >= raw.months) return toast('All the months are already paid'); if (!raw.first) return toast('Choose the next payment date'); } const e = raw ? emiRest(raw) : {};
    change(() => { if (p) { if (!old) delete e.fee; Object.assign(p, {item, acct, ...e, upd: Date.now()}); } else { const q = {id: uid(), item, acct, cat: 'Bills', ...e, posted: 0, upd: Date.now()}; S.plans.push(q); if (q.fee > 0) S.tx.push({id: `emi-${q.id}-fee`, date: nowLocal(), desc: `${item}, EMI processing fee and GST`, cat: 'Bank and Card Fees', type: 'Expense', amt: r2(q.fee * (1 + GST)), acct, to: '', tags: 'emi', person: '', live: true, made: +clock(), plan: q.id, upd: Date.now()}); } postDue(); }, 'EMI saved'); back(); },
  emidel: v => { change(() => { S.plans = S.plans.filter(p => p.id !== v); S.tx = S.tx.filter(t => t.plan !== v); }, 'EMI and its payments removed'); done(S.pots ? 'emis' : 'setbills'); },
  backup: async () => { const at0 = Date.now(), copy = {...S, savedAt: at0, lastBackup: at0}; if (await share(`money-backup-${stamp()}.json`, JSON.stringify(copy), 'application/json')) { S.lastBackup = at0; save(); toast('Backup made'); render(); } }, csv: () => share(`money-${stamp()}.csv`, toCsv(), 'text/csv'),
  loadok: () => { const d = ui.file.data; try { localStorage.setItem(KEY + '.before', JSON.stringify(S)); } catch (e) { return toast('Not enough storage to keep a copy first. Nothing was changed.'); } use(d); postDue(); if (!save()) return; const nb = ui.file.info.bills; ui.file = ui.set = null; done(!S.pots ? 'setbills' : nb ? 'bills' : 'home'); toast(nb ? nb + ' bills added' : S.tx.length + ' entries loaded'); }, unload: () => { const d = localStorage.getItem(KEY + '.before'); if (!d) return; use(JSON.parse(d)); localStorage.removeItem(KEY + '.before'); save(); toast('Your data from before is back'); render(); },
  wipe: () => { if (!ui.wipe) { ui.wipe = true; setTimeout(() => { ui.wipe = false; }, 5000); return render(); } ui.wipe = false; localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.before'); localStorage.removeItem(WIDGET); use(blank()); ui.set = null; toast('All data erased'); done('start'); }
};
// "More" means two things: open the details of an entry, or raise a limit.
A.more = (open => k => { if (page()[0] === 'limitplan') { setP(k, getP(k) + (k === 'pct' ? 5 : 500)); render(); } else open(); })(A.more); delete A.more2;
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b.dataset.v || ''); });
document.addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.q) { ui.act.q = t.value; ui.act.n = 150; render(); } else if (d.name) ui.p.name = t.value; else if (d.f && !d.r) { ui.d[d.f] = t.value; if (d.f === 'newName' && page()[0] === 'move') render(); } else if (d.e) emiCost(); });
document.addEventListener('change', e => { const t = e.target, d = t.dataset; if (d.m) { ui.act.m = t.value; render(); } else if (d.p !== undefined) { setP(d.p, num(t.value.replace('%', ''))); render(); } else if (d.kind) { ui.akind = t.value; ui.aname = val('aname'); render(); } else if (d.r) { if (d.f === 'until') { if (t.value >= today()) (ui.set || ui.d).until = t.value; } else if (d.f === 'src') { ui.d.src = t.value === '+' ? '' : t.value; ui.d.ta = undefined; } else if (t.value) ui.d[d.f] = t.value; render(); } });
document.addEventListener('focusin', e => { if (e.target.dataset.p !== undefined) { e.target.value = e.target.value.replace(/[₹,%]/g, ''); e.target.select(); } });
document.addEventListener('focusout', e => { const d = e.target.dataset; if (d.p !== undefined && ui.p) { const v = getP(d.p); if (num(e.target.value) === v) e.target.value = d.p === 'pct' ? v + '%' : inr(v); } });
const ENTRY = ['spend', 'money', 'move', 'pay'], BUSY = [...ENTRY, 'howlong', 'tradeshare', 'percent', 'limitplan', 'account', 'emi', 'payoff', 'person', 'first', 'bill', 'billedit', 'billstop', 'goal', 'backup'];
document.addEventListener('keydown', e => { const p = page()[0]; if (/^(INPUT|SELECT)$/.test(e.target.tagName)) { if (e.key === 'Enter' && e.target.dataset.name) A.addcat(); return; } if (!ENTRY.includes(p) || !ui.d || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[0-9.]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') { e.preventDefault(); press('Delete'); } else if (e.key === 'Escape') back(); });

const SCREENS = {home, topay, pay, savings, goals, goal: goalForm, spend, money, howlong, tradeshare, percent, trading, activity, menu, cards, emis, bills, bill: billScreen, billedit: billForm, billstop: billStop, accounts, account, people: peopleScreen, person, insights, calendar, limits, limitplan: plan, move: moveScreen, emi: emiForm, payoff: payoffScreen, backup: backupScreen, widget: widgetScreen, start, first, setbills};
// When an amount on a main screen changes, it counts from the old one to the new one. The right amount is always set at the end.
const shown = {};
function countTo(p) {
  if (!['home', 'topay', 'savings'].includes(p)) return; const still = document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches;
  app.querySelectorAll(p === 'home' ? '.big b, .tile b' : '.big b').forEach((el, i) => {
    const text = el.textContent; if (!/^₹[\d,]+$/.test(text)) return; const k = p + i, to = num(text), size = el.style.fontSize, was = shown[k]; shown[k] = {to, size}; if (still || !was || was.to === to) return;
    const from = was.to, old = inr(from); if (parseFloat(was.size) < parseFloat(size)) el.style.fontSize = was.size; // the longer amount must fit too
    const t0 = performance.now(), end = () => { el.textContent = text; el.style.fontSize = size; }; el.textContent = old;
    const step = t => { const x = Math.min(1, Math.max(0, (t - t0) / 600)); if (x >= 1) return end(); el.textContent = inr(Math.round(from + (to - from) * (1 - (1 - x) ** 3))); requestAnimationFrame(step); };
    requestAnimationFrame(step); setTimeout(end, 700);
  });
}
function render(fresh) {
  let [p, arg] = page(); if (!SCREENS[p]) p = 'home'; if (ENTRY.includes(p) && (!ui.d || ui.d.type !== p)) return done(p === 'pay' ? 'topay' : 'home'); if (p !== 'limitplan') ui.p = null; if (p !== 'percent') { ui.pct = ui.pct2 = null; ui.pk = ''; }
  const f = document.activeElement, id = f && app.contains(f) ? (f.id ? '#' + f.id : ['a', 'v', 'f', 'p', 'q', 'm', 'name'].filter(k => f.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(f.dataset[k])}"]`).join('')) : '', pos = f && /^(text|search)$/.test(f.type) ? f.selectionStart : null, y = scrollY, sx = [...app.querySelectorAll('.seg')].map(s => s.scrollLeft), op = [...app.querySelectorAll('details')].map(d => d.open);
  let html; try { html = SCREENS[p](arg); } catch (e) { console.error(e); html = head('This screen has a problem', 'Back') + `<p class="foot1">Your entries are safe. Tell Claude this: ${esc(p + ': ' + e.message)}</p><div class="quiets">${quiet('go', 'Back up', 'backup')}</div>`; } if (typeof html !== 'string') return; app.innerHTML = html; app.dataset.page = p; app.dataset.in = fresh === true ? motion : ''; motion = ''; countTo(p);
  if (fresh === true) scrollTo(0, 0); else { scrollTo(0, y); app.querySelectorAll('.seg').forEach((s, i) => { s.scrollLeft = sx[i] || 0; }); app.querySelectorAll('details').forEach((d, i) => { d.open = !!op[i]; }); if (id) { let el; try { el = app.querySelector(id); } catch (e) {} if (el) { el.focus({preventScroll: true}); if (pos !== null && el.setSelectionRange && el.dataset.p === undefined) try { el.setSelectionRange(pos, pos); } catch (e) {} } } }
  app.querySelectorAll('.seg .on').forEach(b => { const s = b.parentElement; if (b.offsetLeft + b.offsetWidth > s.scrollLeft + s.clientWidth + s.offsetLeft) s.scrollLeft = b.offsetLeft - s.offsetLeft - 8; }); emiCost();
}
// The earlier app keeps its own data. It is only copied when you ask for it.
const mine = load(); if (!mine) for (const k of ['money.v11', 'money.v1']) { if (ui.old) break; try { const d = JSON.parse(localStorage.getItem(k)); if (d && Array.isArray(d.tx) && d.tx.length) ui.old = d; } catch (e) {} }
use(mine || blank());
if (postDue()) { save(); toast('EMI payment added'); }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { textSize(); const n = postDue(); touch(); if (n) save(); if (!BUSY.includes(page()[0])) render(); } });
window.addEventListener('storage', e => { if (e.key === KEY && e.newValue) { use(JSON.parse(e.newValue)); render(); } });
window.addEventListener('resize', () => { textSize(); if (!/^(INPUT|SELECT)$/.test((document.activeElement || {}).tagName)) render(); });
textSize(); render(true);
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { const last = +sessionStorage.getItem('reloadedAt') || 0; if (had && Date.now() - last > 15000 && !BUSY.includes(page()[0])) { sessionStorage.setItem('reloadedAt', Date.now()); location.reload(); } });
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(r => { r.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
}
