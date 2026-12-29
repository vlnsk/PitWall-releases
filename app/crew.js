/* Облік команди: хто був, години тренера/спотера, ставки → зарплатна таблиця місяця.
   Розділ з'являється лише після введення зарплатного ключа; імена й ставки приходять зі скрипта таблиці
   (цей файл публікується у відкритому репозиторії, тому жодних імен і сум тут немає). */
window.PWCrew = function (X) {
'use strict';
var esc = X.esc, num = X.num, fmt = X.fmt, uid = X.uid, val = X.val;
var U = { ev: 'за подію', day: 'за день', h: 'за годину' };
var OLD = 'оновіть скрипт таблиці';
var UI = { tab: 'in', row: '', extra: false, exP: null, staff: '', note: '' };
function S() { return X.S(); }
function usd(n) { return '$' + fmt(n); }
function plus(d, n) { var t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

function normalize(s) {
  s.staff = s.staff || []; s.tow = s.tow || { payee: '', rates: {} }; s.tow.rates = s.tow.rates || {};
  s.pay = s.pay || {}; s.pay.key = s.pay.key || ''; s.pay.q = s.pay.q || {}; s.pay.err = s.pay.err || ''; s.pay.last = +s.pay.last || 0; s.pay.v = +s.pay.v || 0; s.pay.fx = s.pay.fx || '';
  s.events.forEach(function (e) { if (e.crew) crewFix(e.crew); });
}
function crewFix(c) { c.on = c.on || {}; c.tow = c.tow || {}; c.extra = c.extra || []; c.split = c.split || {}; c.venue = c.venue || ''; c.sent = c.sent || ''; c.tab = c.tab || ''; c.closed = !!c.closed; return c; }
function crew(e) { var c = e.crew = crewFix(e.crew || {}); align(e, c); return c; }
/* Подію перенесли на іншу дату: відмічені дні зсуваються разом з нею. */
function align(e, c) {
  if (c.closed || !e.start || c.d0 === e.start) return;
  if (c.d0) { var n = Math.round((Date.parse(e.start) - Date.parse(c.d0)) / 864e5); Object.keys(c.on).forEach(function (k) { c.on[k].days = (c.on[k].days || []).map(function (d) { return plus(d, n); }); }); }
  c.d0 = e.start;
}
function on() { return !!S().pay.key; }

/* ---------- розрахунок ---------- */
function days(e) {
  if (!e.start) return [];
  var a = [e.start], end = e.end && e.end > e.start ? e.end : e.start;
  while (a[a.length - 1] < end && a.length < 10) a.push(plus(a[a.length - 1], 1));
  return a;
}
function venueOf(e) {
  var c = e.crew || {}; if (c.venue) return c.venue; if (e.venue) return e.venue;
  var n = String(e.name || '').toLowerCase(), v = '';
  S().venues.forEach(function (x) { if (n.indexOf(x.toLowerCase()) >= 0) v = x; });
  return v;
}
function label(e) {
  var d = days(e), f = d[0] || '', l = d[d.length - 1] || '', p = function (x) { return x.slice(8) + '.' + x.slice(5, 7); };
  var dt = !f ? '' : f === l ? p(f) : f.slice(0, 7) === l.slice(0, 7) ? f.slice(8) + '-' + p(l) : p(f) + '-' + p(l), v = venueOf(e);
  return dt + ' ' + (X.isTrain(e) ? 'Тренування' : (e.name || 'Змагання').trim()) + (v ? ' (' + v + ')' : '');
}
function rateOf(p, e) { return (X.isTrain(e) ? p.train : p.race) || { r: '', u: 'ev', pp: false }; }
function dayList(c, id, e) { var o = c.on[id], d = days(e); return !o ? [] : d.length === 1 ? d : d.filter(function (x) { return (o.days || []).indexOf(x) >= 0; }); }
/* Один рядок = одна виплата за одну подію, як на вкладці «НАРАХУВАННЯ». */
function calc(e) {
  if (e.crew && e.crew.closed && e.crew.snap) return e.crew.snap;
  var c = crew(e), all = X.active(e).map(function (p) { return p.id; }), tr = X.isTrain(e), out = [];
  var pick = function (key, def) { var s = c.split[key]; return s ? all.filter(function (id) { return s.indexOf(id) >= 0; }) : def; };
  S().staff.forEach(function (p) {
    if (!c.on[p.id]) return;
    var t = rateOf(p, e), ids = pick(p.id, all), n = t.u === 'h' ? +c.on[p.id].h || 0 : t.u === 'day' ? dayList(c, p.id, e).length : 1;
    var what = t.u === 'h' ? 'година' : t.u === 'day' ? (tr ? 'день тренування' : 'день гонки') : tr ? 'тренування' : 'гонка';
    out.push({ key: p.id, payee: p.name, what: what + (t.pp ? ' × пілот' : ''), rate: num(t.r), qty: n * (t.pp ? ids.length : 1), pids: ids, note: t.r === '' || t.r == null ? 'Ставку не задано' : '' });
  });
  var towed = all.filter(function (id) { return c.tow[id]; }), v = venueOf(e), tr0 = S().tow.rates[v];
  if (towed.length) out.push({ key: 'tow', payee: S().tow.payee || 'Доставка', what: 'доставка, авто', rate: num(tr0), qty: towed.length, pids: towed, note: tr0 == null || tr0 === '' ? 'Ставку доставки для «' + (v || '?') + '» не задано' : '' });
  c.extra.forEach(function (x) { out.push({ key: x.id, payee: x.payee, what: x.what, rate: +x.amt, qty: 1, pids: pick(x.id, all.filter(function (id) { return x.pids.indexOf(id) >= 0; })), note: '' }); });
  charged(e).forEach(function (l) { out.push({ key: 'c:' + l.id, payee: l.chg.to || l.cat, what: l.note || l.cat, rate: usdOf(l), qty: 1, pids: pick('c:' + l.id, all.filter(function (id) { return l.chg.pids.indexOf(id) >= 0; })), note: fmt(l.amt) + ' ₴ за курсом ' + fmt(l.chg.fx) }); });
  return out;
}
/* Витрата у ₴, яку списують з пілотів: у нарахування йде сума в $ за курсом, від 10 $ без центів. */
function charged(e) { return X.logs(e).filter(function (l) { return l.t === 'expense' && l.chg; }); }
function inUsd(a, fx) { var u = fx > 0 ? a / fx : 0; return u >= 10 ? Math.round(u) : Math.round(u * 100) / 100; }
function usdOf(l) { return inUsd(+l.amt || 0, +l.chg.fx); }
function amt(r) { return Math.round(r.rate * r.qty * 100) / 100; }
function totals(rows) {
  var pay = {}, ch = {}, t = 0, lost = 0;
  rows.forEach(function (r) {
    var a = amt(r); t += a; pay[r.payee] = (pay[r.payee] || 0) + a;
    if (!r.pids.length) lost += a; r.pids.forEach(function (id) { ch[id] = (ch[id] || 0) + a / r.pids.length; });
  });
  return { pay: pay, charge: ch, total: t, lost: lost };
}

/* ---------- синхронізація: завжди повний стан події, тому повтори безпечні ---------- */
var busy = false, tm = null;
function has(e) { var c = e.crew; return charged(e).length > 0 || (!!c && (Object.keys(c.on).length > 0 || Object.keys(c.tow).some(function (k) { return c.tow[k]; }) || c.extra.length > 0)); }
function recs(e) { return X.logs(e).some(function (l) { return l.t !== 'clip'; }); }
/* Елемент черги: rows — рядки «НАРАХУВАННЯ» (немає поля = не чіпати), tab — аркуш події (1 записати, 0 прибрати). */
function touch(e) {
  if (!on() || !e || (!e.crew && !recs(e))) return;
  var c = crew(e), m = (e.start || '').slice(0, 7), q = S().pay.q, any = has(e), it, k;
  if (c.closed) m = c.sent || c.tab || m;
  else uniq([c.sent, c.tab]).forEach(function (o) { if (o && o !== m) { q[e.id + '|' + o] = { id: e.id, month: o, label: label(e), rows: [], tab: 0 }; c.sent = c.tab = ''; } });
  var pay = !c.closed && (any || c.sent), tab = any || recs(e) || c.tab;
  if (!m || (!pay && !tab)) { X.save(); return; }
  k = e.id + '|' + m; it = { id: e.id, month: m, label: label(e) };
  if (pay) { it.rows = payRows(e); c.sent = any ? m : ''; } else if (q[k] && q[k].rows) it.rows = q[k].rows;
  if (tab) { it.tab = 1; c.tab = m; }
  q[k] = it; X.save(); soon(1500);
}
function payRows(e) {
  return calc(e).map(function (r) {
    return { key: r.key, payee: r.payee, what: r.what, rate: r.rate, qty: r.qty, note: r.note, pilots: r.pids.map(nameOf).filter(Boolean) };
  });
}
function nameOf(id) { var p = X.pilotById(id); return p ? p.name : ''; }
function touchOpen() { S().events.forEach(function (e) { if (has(e) && !(e.crew && e.crew.closed)) touch(e); }); }
/* Один раз після оновлення скрипта: аркуші для подій цього місяця й пізніших, які вже мають записи. */
function backfill() { var P = S().pay, m = X.dayStr(Date.now()).slice(0, 7); if (P.bf) return; P.bf = 1; S().events.forEach(function (e) { if ((e.start || '').slice(0, 7) >= m) touch(e); }); }

/* ---------- аркуш події ---------- */
function been(e, k) {
  var p = null, c = e.crew || {}; S().staff.forEach(function (x) { if (x.id === k) p = x; }); if (!p || !c.on || !c.on[k]) return '';
  if (rateOf(p, e).u === 'h') return fmt(+c.on[k].h || 0) + ' год';
  return (rateOf(p, e).u === 'day' ? dayList(c, k, e) : days(e)).map(function (d) { return d.slice(8); }).join(', ');
}
function line(l) {
  var n = l.note ? ', ' + l.note : '', lt = fmt(+l.l || 0) + ' л';
  switch (l.t) {
    case 'run': return 'Заїзд: ' + (l.pilot || '') + (l.no ? ' №' + l.no : '');
    case 'time': return 'Час: ' + X.desc(l.ms) + n;
    case 'tire_replace': return 'Гума: ' + (l.pilot || '') + ' ' + fmt(l.qty) + ' шт';
    case 'tire_mount': return 'Шиномонтаж: +' + fmt(l.qty) + ' шт';
    case 'fuel_barrel': return 'Паливо: у бочку ' + lt + n;
    case 'fuel_canister': return 'Паливо: з бочки в каністру ' + lt + n;
    case 'can_new': return 'Паливо: нова каністра №' + (l.n || '?') + ', ' + lt;
    case 'can_use': return 'Паливо: каністра №' + l.n + ', ' + lt;
    case 'can_fill': return 'Паливо: долили в каністру №' + l.n + ', ' + lt;
  }
  return '';
}
function tabOf(e) {
  var rows = calc(e), t = totals(rows), logs = X.logs(e).slice().sort(function (a, b) { return a.ts - b.ts; }), tyres = {}, log = [], last = null, by = {};
  logs.forEach(function (l) {
    if (l.t === 'tire_replace') tyres[l.pilot] = (tyres[l.pilot] || 0) + (+l.qty || 0);
    var s = line(l), at = X.stamp(l); if (!s) return; at = at.slice(8, 10) + '.' + at.slice(5, 7) + ' ' + at.slice(11);
    if (last && l.t === 'tire_replace' && last.t === l.t && last.row[0] === at) last.row[1] += s.replace('Гума: ', ', ');
    else { last = { t: l.t, row: [at, s] }; log.push(last.row); }
  });
  rows.forEach(function (r) { by[r.key] = r; });
  var ps = X.active(e).map(function (p) { var c = X.carOf(p, e), n = tyres[p.name] || 0; delete tyres[p.name]; return [p.name, c ? c.name : '', n, Math.round((t.charge[p.id] || 0) * 100) / 100]; });
  Object.keys(tyres).forEach(function (n) { ps.push([n, '', tyres[n], 0]); });
  return {
    title: label(e), pilots: ps, log: log,
    crew: rows.filter(function (r) { return r.key.indexOf('c:') !== 0; }).map(function (r) { return [r.payee, been(e, r.key), r.key === 'tow' ? 'доставка, ' + fmt(r.qty) + ' авто' : r.what, amt(r)]; }),
    exp: logs.filter(function (l) { return l.t === 'expense'; }).map(function (l) { var r = by['c:' + l.id]; return [(l.cat || 'Інше') + (l.note ? ', ' + l.note : ''), +l.amt || 0, r ? r.pids.map(nameOf).join(', ') : '', r ? amt(r) : '']; })
  };
}

/* ---------- витрата «списати з пілотів» ---------- */
function snap(f) { var a = document.getElementById('xfx'), b = document.getElementById('xto'); if (a) f.fx = a.value; if (b) f.chgTo = b.value; }
function chargeForm(f) {
  if (!on()) return '';
  var h = '<div class="rw tg2"><span>Списати з пілотів</span><button class="sw' + (f.chg ? ' on' : '') + '" data-act="cwChg" aria-pressed="' + !!f.chg + '" aria-label="Списати з пілотів"></button></div>';
  if (!f.chg) return h;
  var fx = f.fx == null ? S().pay.fx : f.fx, ps = X.active(X.ev());
  return h + (ps.length ? '<div class="cwr">' + ps.map(function (p) { return pbtn('cwChgP', p.id, '', f.chgP.indexOf(p.id) >= 0, esc(p.name)); }).join('') + '</div>' : '<div class="empty">Обери учасників у налаштуваннях.</div>') +
    '<div class="f2"><label>Курс, ₴ за $<input id="xfx" type="number" inputmode="decimal" value="' + esc(fx) + '"></label><label>Кому платимо<input id="xto" value="' + esc(f.chgTo || '') + '" placeholder="' + esc(f.cat) + '"></label></div><div class="hint" id="xusd">' + chgSum(f.amt, fx) + '</div>';
}
function chgSum(a, fx) { var u = inUsd(num(a), num(fx)); return u ? 'У «НАРАХУВАННЯ»: ' + usd(u) : 'Вкажи суму й курс'; }
function input() { var f = document.getElementById('xfx'), o = document.getElementById('xusd'); if (f && o) o.textContent = chgSum(val('xa'), f.value); }
function charge(f) {
  if (!on() || !f.chg) return null;
  var e = X.ev(), fx = num(f.fx == null ? S().pay.fx : f.fx);
  if (e.crew && e.crew.closed) return 'Подію закрито: спершу відкрий її в «Хто був»';
  if (!f.chgP.length) return 'Обери, з кого списати'; if (!(fx > 0)) return 'Вкажи курс';
  S().pay.fx = fx; return { pids: f.chgP.slice(), fx: fx, to: (f.chgTo || '').trim() };
}
function locked(id) { return S().log.some(function (l) { if (l.id !== id || !l.chg) return false; return S().events.some(function (e) { return e.id === l.ev && e.crew && e.crew.closed; }); }); }

/* ---------- «Нова подія»: закрити поточну; повертає скасування ---------- */
function finish(e) {
  if (!on() || !has(e) || (e.crew && e.crew.closed)) return null;
  var was = JSON.stringify(e.crew || null); close(e);
  return function () { e.crew = JSON.parse(was) || undefined; if (!e.crew) delete e.crew; touch(e); };
}
function close(e) { var c = crew(e); Object.keys(c.on).forEach(function (k) { stop(c.on[k]); }); touch(e); c.snap = calc(e); c.closed = true; X.save(); }
function drop(e) { var q = S().pay.q; Object.keys(q).forEach(function (k) { if (q[k].id === e.id) delete q[k]; }); if (e.crew && e.crew.tab) { q[e.id + '|' + e.crew.tab] = { id: e.id, month: e.crew.tab, label: label(e), rows: [], tab: 0 }; soon(1500); } }
function soon(ms) { clearTimeout(tm); tm = setTimeout(function () { sync(false); }, ms); }
function post(pay) {
  var P = S().pay, sy = S().sync; pay.key = P.key;
  return fetch(sy.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: sy.token, pay: pay }) }).then(function (r) { return r.json(); }, function () { throw { net: true, message: 'немає зв’язку' }; }).then(function (r) {
    if (r && r.ok && !r.pay) throw new Error(OLD);
    if (!r || !r.ok) throw new Error(r && r.error || 'помилка');
    P.v = +r.pay.v || 21; return r.pay;
  });
}
function sync(manual) {
  var P = S().pay, ks = Object.keys(P.q);
  if (!on() || !ks.length) return Promise.resolve();
  if (!S().sync.url) { P.err = 'не підключено таблицю'; paint(); return Promise.resolve(); }
  if (busy) { soon(1500); return Promise.resolve(); }
  busy = true; var bad = '', net = false;
  /* Місяць, з якого подію прибрано, йде першим; помилка однієї події не блокує інші. */
  var gone = function (k) { var r = P.q[k].rows; return P.q[k].tab === 0 || (r && !r.length) ? 0 : 1; };
  ks.sort(function (a, b) { return gone(a) - gone(b); });
  /* Старий скрипт не знає про аркуші й сприйняв би запит без rows як «прибрати все», тому спершу версія. */
  return (P.v >= 22 ? Promise.resolve() : post({ ping: 1 }).then(function () { if (P.v >= 22) backfill(); }, function (e) { bad = String(e.message || e); net = true; })).then(function () { return ks.reduce(function (pr, k) {
    return pr.then(function () {
      var it = P.q[k], b, e = null; if (!it || net) return;
      b = { id: it.id, month: it.month, label: it.label, rows: it.rows };
      if (it.tab != null) {
        if (P.v < 22) { if (!it.rows) { bad = OLD; return; } }
        else if (it.tab) { S().events.forEach(function (x) { if (x.id === it.id) e = x; }); if (e) b.tab = tabOf(e); } else b.tab = 0;
      }
      return post(b).then(function () { if (it.tab != null && P.v < 22) { bad = OLD; return; } if (P.q[k] === it) delete P.q[k]; P.last = Date.now(); }, function (e) { bad = String(e.message || e); net = !!e.net; });
    });
  }, Promise.resolve()); }).then(function () {
    busy = false; P.err = bad; X.save(); paint(); if (net) soon(30000); else if (!bad && Object.keys(P.q).length) soon(1500);
    if (manual) X.toast(bad || 'Записано в таблицю');
  });
}
function stat() {
  var P = S().pay, n = Object.keys(P.q).length;
  if (P.err && n) return ['r', 'Не записано: ' + P.err];
  if (n) return ['', 'Записую в таблицю…'];
  return P.last ? ['g', 'У таблиці · ' + X.hhmm(P.last)] : ['', ''];
}
function paint() { var el = document.getElementById('cwst'); if (el) { var s = stat(); el.className = 'tm ' + s[0]; el.textContent = s[1]; } }

/* ---------- шторка ---------- */
function pbtn(act, id, extra, isOn, txt, dis) { return '<button class="cwp' + (isOn ? ' on' : '') + '" data-act="' + act + '" data-id="' + esc(id) + '" ' + extra + ' aria-pressed="' + !!isOn + '"' + (dis ? ' disabled' : '') + '>' + txt + '</button>'; }
function sheet() {
  var e = X.ev(), c = crew(e), h = X.shHead('Хто був'), s = stat();
  h += '<div class="cwh"><b>' + esc(label(e)) + '</b><span id="cwst" class="tm ' + s[0] + '">' + esc(s[1]) + '</span></div>';
  if (!e.start) return h + '<div class="hint">Вкажи дату події: за нею обирається таблиця місяця.</div><div class="f2"><label>Початок<input id="cwd1" type="date"></label><label>Кінець<input id="cwd2" type="date" value="' + esc(e.end || '') + '"></label></div><button class="go" data-act="cwDate">Далі</button>';
  h += '<div class="segn"><button data-act="cwTab" data-v="in"' + (UI.tab === 'in' ? ' class="on"' : '') + '>Відмітки</button><button data-act="cwTab" data-v="sum"' + (UI.tab === 'sum' ? ' class="on"' : '') + '>Підсумок</button></div>';
  return h + (UI.tab === 'in' ? marks(e, c) : summary(e, c));
}
function marks(e, c) {
  var ps = X.active(e), ds = days(e), v = venueOf(e), dis = c.closed, h = '';
  if (dis) h += '<div class="hint">Подію закрито. Щоб щось змінити, відкрий її у «Підсумку».</div>';
  h += '<div class="kl">Чиє авто їхало на лаветі команди</div>' + (ps.length ? '<div class="cwr">' + ps.map(function (p) { return pbtn('cwTow', p.id, '', c.tow[p.id], esc(p.name), dis); }).join('') + '</div>' : '<div class="empty">Обери учасників у налаштуваннях.</div>');
  if (ps.some(function (p) { return c.tow[p.id]; }) || !v) h += '<label>Автодром<select data-cw="venue"' + (dis ? ' disabled' : '') + '><option value="">Обери</option>' + S().venues.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>';
  h += '<div class="kl">Команда</div>';
  h += S().staff.map(function (p) {
    var t = rateOf(p, e), o = c.on[p.id], r = '';
    if (t.u === 'h') {
      r = !o ? pbtn('cwOn', p.id, '', false, 'Був', dis) : '<button class="cwp q" data-act="cwH" data-id="' + p.id + '" data-v="-0.5" aria-label="Менше годин"' + (dis ? ' disabled' : '') + '>−</button><b class="cwn">' + (o.sw ? 'іде…' : fmt(+o.h || 0) + ' год') + '</b><button class="cwp q" data-act="cwH" data-id="' + p.id + '" data-v="0.5" aria-label="Більше годин"' + (dis ? ' disabled' : '') + '>+</button>' + pbtn('cwSw', p.id, '', o.sw, o.sw ? 'Стоп' : 'Старт', dis) + '<button class="cwp q" data-act="cwOn" data-id="' + p.id + '" aria-label="Не був"' + (dis ? ' disabled' : '') + '>×</button>';
    } else if (t.u === 'day' && ds.length > 1) r = ds.map(function (d) { return pbtn('cwDay', p.id, 'data-v="' + d + '"', o && (o.days || []).indexOf(d) >= 0, d.slice(8), dis); }).join('');
    else r = pbtn('cwOn', p.id, '', !!o, o ? 'Був ✓' : 'Був', dis);
    return '<div class="cwl"><span>' + esc(p.name) + '</span><div class="cwr">' + r + '</div></div>';
  }).join('') || '<div class="empty">Додай людей у налаштуваннях: «Персонал і ставки».</div>';
  return h + '<button class="go" data-act="cwTab" data-v="sum">До підсумку</button>';
}
function summary(e, c) {
  var rows = calc(e), t = totals(rows), h = '', warn = [];
  if (!rows.length) h += '<div class="empty">Ще нікого не відмічено.</div>';
  rows.forEach(function (r) { if (r.key.indexOf('c:') === 0) return; if (r.note) warn.push(r.payee + ': ' + r.note.charAt(0).toLowerCase() + r.note.slice(1)); else if (/^година/.test(r.what) && !r.qty) warn.push(r.payee + ': години ще не внесено'); });
  if (t.lost) warn.push(usd(t.lost) + ' ні з кого не списано');
  h += rows.map(function (r) {
    var op = UI.row === r.key, ps = X.active(e), names = r.pids.map(function (id) { var p = X.pilotById(id); return p ? p.name : ''; }).join(', ');
    return '<div class="cws"><button class="cwt" data-act="cwRow" data-id="' + esc(r.key) + '"><span>' + esc(r.payee) + '<small>' + esc(r.what) + ' · ' + usd(r.rate) + ' × ' + fmt(r.qty) + '<br>з кого: ' + esc(names || 'ні з кого') + '</small></span><b>' + usd(amt(r)) + '</b></button>' +
      (op && !c.closed ? '<div class="cwr">' + (r.key === 'tow' ? '<span class="tm">Авто на лаветі відмічаються у «Відмітках»</span>' : ps.map(function (p) { return pbtn('cwSplit', p.id, 'data-k="' + esc(r.key) + '"', r.pids.indexOf(p.id) >= 0, esc(p.name)); }).join('')) + (c.extra.some(function (x) { return x.id === r.key; }) ? '<button class="cwp" data-act="cwExDel" data-id="' + esc(r.key) + '">Видалити</button>' : '') + '</div>' : '') + '</div>';
  }).join('');
  if (warn.length) h += '<div class="tm warn">' + warn.map(esc).join('<br>') + '</div>';
  if (rows.length) h += '<div class="cwz"><div><div class="kl">Виплатити</div>' + Object.keys(t.pay).map(function (k) { return '<p><span>' + esc(k) + '</span><b>' + usd(t.pay[k]) + '</b></p>'; }).join('') + '<p class="t"><span>Разом</span><b>' + usd(t.total) + '</b></p></div>' +
    '<div><div class="kl">Списати</div>' + Object.keys(t.charge).map(function (id) { var p = X.pilotById(id); return '<p><span>' + esc(p ? p.name : '?') + '</span><b>' + usd(t.charge[id]) + '</b></p>'; }).join('') + '</div></div>';
  if (c.closed) return h + '<button class="go s" data-act="cwOpen">Відкрити подію знову</button>';
  if (UI.extra) h += '<div class="cwx"><label>Кому<input id="cwx1" list="cwdl" placeholder="імʼя або сервіс"></label><datalist id="cwdl">' + uniq(S().staff.map(function (p) { return p.name; }).concat(S().tow.payee || [])).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist><label>За що<input id="cwx2" placeholder="евакуатор, доплата"></label><label>Сума, $<input id="cwx3" type="number" inputmode="decimal"></label><div class="kl">З кого списати</div><div class="cwr">' + X.active(e).map(function (p) { return pbtn('cwExP', p.id, '', UI.exP.indexOf(p.id) >= 0, esc(p.name)); }).join('') + '</div><div class="f2"><button class="btn" data-act="cwExAdd">Додати</button><button class="btn s" data-act="cwEx">Скасувати</button></div></div>';
  else h += '<button class="go s" data-act="cwEx">+ Інша сума</button>';
  return h + (rows.length ? '<button class="go" data-act="cwClose">Закрити подію</button>' : '');
}

/* ---------- налаштування ---------- */
function setTitle() { return ['Персонал і ставки', on() ? S().staff.length + ' ' + X.plur(S().staff.length, 'людина', 'людини', 'людей') : 'не підключено']; }
function setBody() {
  var P = S().pay, h = '';
  h += '<label>Зарплатний ключ<input id="cwk" autocomplete="off" autocapitalize="characters" value="' + esc(P.key) + '" placeholder="зі скрипта таблиці"></label><button class="btn' + (on() ? ' s' : '') + '" data-act="cwKey">' + (on() ? 'Перевірити звʼязок' : 'Підключити') + '</button>';
  if (UI.note) h += '<div class="tm">' + esc(UI.note) + '</div>';
  if (!on()) return h + '<div class="tm">Ключ показує функція payKey у скрипті таблиці. Без ключа облік команди прихований.</div>';
  h += '<div class="kl">Люди</div>' + S().staff.map(function (p) {
    if (UI.staff === p.id) return form(p);
    var d = function (t) { return t && t.r !== '' && t.r != null ? usd(num(t.r)) + ' ' + U[t.u] + (t.pp ? ' з пілота' : '') : 'не задано'; };
    return '<div class="crow"><span>' + esc(p.name) + '<br><small class="tm">Тренування: ' + d(p.train) + '<br>Гонка: ' + d(p.race) + '</small></span><button class="ib" data-act="cwSt" data-id="' + p.id + '" aria-label="Редагувати">' + X.PEN + '</button></div>';
  }).join('') + (UI.staff === 'new' ? form({ id: 'new', name: '', train: { r: '', u: 'ev' }, race: { r: '', u: 'day' } }) : '<button class="btn s" data-act="cwSt" data-id="new">+ Додати людину</button>');
  h += '<div class="kl">Доставка лаветом, $ за авто</div><label>Кому платимо<input id="cwtp" data-cw="tow" value="' + esc(S().tow.payee) + '"></label><div class="f2">' + S().venues.map(function (v, i) { return '<label>' + esc(v) + '<input data-cw="towr" data-v="' + esc(v) + '" type="number" inputmode="decimal" value="' + esc(S().tow.rates[v] == null ? '' : S().tow.rates[v]) + '"></label>'; }).join('') + '</div>';
  return h + '<div class="tm">Нові ставки діють для відкритих подій. Закриті не змінюються.</div>';
}
function form(p) {
  var f = function (k, t) { t = t || { r: '', u: 'ev' }; return '<div class="f2"><label>' + (k === 't' ? 'Тренування' : 'Гонка') + ', $<input id="cws' + k + 'r" type="number" inputmode="decimal" value="' + esc(t.r == null ? '' : t.r) + '"></label><label>За що<select id="cws' + k + 'u">' + Object.keys(U).map(function (u) { return '<option value="' + u + '"' + (u === t.u ? ' selected' : '') + '>' + U[u] + '</option>'; }).join('') + '</select></label></div><label class="cwc"><input id="cws' + k + 'p" type="checkbox"' + (t.pp ? ' checked' : '') + '>З кожного пілота окремо</label>'; };
  return '<div class="cwx"><label>Імʼя, як у таблиці<input id="cwsn" value="' + esc(p.name) + '"></label>' + f('t', p.train) + f('r', p.race) + '<div class="f2"><button class="btn" data-act="cwStSave" data-id="' + p.id + '">Зберегти</button><button class="btn s" data-act="cwSt" data-id="">Скасувати</button></div>' + (p.id === 'new' ? '' : '<button class="btn d" data-act="cwStDel" data-id="' + p.id + '">Видалити</button>') + '</div>';
}

/* ---------- дії ---------- */
function id(b) { return b.getAttribute('data-id'); }
function edit(fn) { return function (b) { var e = X.ev(), c = crew(e); if (c.closed) return X.toast('Подію закрито'); if (fn(b, c, e) === false) return; X.save(); touch(e); X.shRender(); }; }
function stop(o) { if (o.sw) { o.h = (+o.h || 0) + Math.max(0.5, Math.round((Date.now() - o.sw) / 18e5) / 2); o.sw = 0; } }
var A = {
  cwTab: function (b) { UI.tab = b.getAttribute('data-v'); UI.row = ''; UI.extra = false; X.shRender(); },
  cwTow: edit(function (b, c, e) { var k = id(b); if (c.tow[k]) delete c.tow[k]; else c.tow[k] = true; }),
  cwOn: edit(function (b, c, e) { var k = id(b), o = c.on[k]; if (o) { if (o.sw || o.h) { var h = o; X.toast('Відмітку знято', function () { c.on[k] = h; X.save(); touch(e); X.shRender(); }); } delete c.on[k]; } else c.on[k] = { days: days(e), h: 0 }; }),
  cwDay: edit(function (b, c) { var k = id(b), d = b.getAttribute('data-v'), o = c.on[k] || { days: [], h: 0 }, i = o.days.indexOf(d); if (i >= 0) o.days.splice(i, 1); else o.days.push(d); if (o.days.length) c.on[k] = o; else delete c.on[k]; }),
  cwH: edit(function (b, c) { var o = c.on[id(b)]; if (!o) return false; if (o.sw) { X.toast('Спершу натисни «Стоп»'); return false; } o.h = Math.max(0, Math.min(24, (+o.h || 0) + (+b.getAttribute('data-v')))); }),
  cwSw: edit(function (b, c) { var o = c.on[id(b)]; if (!o) return false; if (o.sw) stop(o); else o.sw = Date.now(); }),
  cwDate: function () { var e = X.ev(), a = val('cwd1'), z = val('cwd2'); if (!a) return X.toast('Вкажи дату початку'); e.start = a; e.end = z && z >= a ? z : a; X.save(); X.enqEvent(e); X.render(); X.shRender(); },
  cwRow: function (b) { UI.row = UI.row === id(b) ? '' : id(b); X.shRender(); },
  cwSplit: edit(function (b, c, e) { var k = b.getAttribute('data-k'), cur = []; calc(e).forEach(function (r) { if (r.key === k) cur = r.pids.slice(); }); var i = cur.indexOf(id(b)); if (i >= 0) cur.splice(i, 1); else cur.push(id(b)); c.split[k] = cur; }),
  cwEx: function () { UI.extra = !UI.extra; UI.exP = X.active(X.ev()).map(function (p) { return p.id; }); X.shRender(); },
  cwExP: function (b) { var i = UI.exP.indexOf(id(b)); if (i >= 0) UI.exP.splice(i, 1); else UI.exP.push(id(b)); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); },
  cwExAdd: edit(function (b, c) { var n = val('cwx1').trim(), w = val('cwx2').trim(), a = num(val('cwx3')); if (!n || !a) { X.toast(n ? 'Вкажи суму' : 'Вкажи, кому'); return false; } c.extra.push({ id: uid('x'), payee: n, what: w || 'інше', amt: a, pids: UI.exP.slice() }); UI.extra = false; }),
  cwExDel: edit(function (b, c) { var k = id(b); c.extra = c.extra.filter(function (x) { return x.id !== k; }); delete c.split[k]; }),
  cwClose: function () {
    var e = X.ev(), c = crew(e); if (Object.keys(c.on).some(function (k) { return c.on[k].sw; })) return X.toast('Іде відлік годин: натисни «Стоп»');
    close(e); UI.row = ''; X.shRender(); X.toast('Подію закрито, суми зафіксовано');
  },
  cwOpen: function () { var e = X.ev(), c = crew(e); c.closed = false; delete c.snap; X.save(); touch(e); X.shRender(); X.toast('Подію відкрито. Рядки в таблиці знову веде додаток'); },
  cwChg: function () { var f = X.f(); snap(f); f.chg = !f.chg; f.chgP = f.chgP || []; if (f.chg && !f.chgP.length) { var a = X.active(X.ev()); if (a.length === 1) f.chgP = [a[0].id]; } X.keep(); X.shRender(); },
  cwChgP: function (b) { var f = X.f(), i = f.chgP.indexOf(id(b)); if (i >= 0) f.chgP.splice(i, 1); else f.chgP.push(id(b)); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); },
  cwKey: function () {
    var P = S().pay, k = val('cwk').trim().toUpperCase(), old = P.key;
    if (!k) { P.key = ''; X.save(); X.render(); return X.toast('Облік вимкнено'); }
    if (!S().sync.url) return X.toast('Спершу підключи таблицю в розділі «Дані»');
    P.key = k; P.v = 0; UI.note = 'Перевіряю…'; X.render();
    post({ ping: 1 }).then(function (r) {
      if (!S().staff.length && r.staff) { S().staff = r.staff.map(function (p) { p.id = uid('s'); return p; }); S().tow = { payee: r.tow.payee, rates: r.tow.rates }; }
      UI.note = 'Звʼязок є. Остання таблиця: ' + r.file; P.err = ''; if (P.v >= 22) backfill(); X.save(); X.render(); soon(300);
    }, function (e) { P.key = e.net ? k : old; UI.note = 'Не вдалося: ' + (e.message || e); X.save(); X.render(); });
  },
  cwSt: function (b) { UI.staff = id(b); X.render(); },
  cwStSave: function (b) {
    var n = val('cwsn').trim(), k = id(b), p = null; if (!n) return X.toast('Вкажи імʼя');
    var g = function (z) { var r = val('cws' + z + 'r').trim(); return { r: r === '' ? '' : num(r), u: val('cws' + z + 'u'), pp: document.getElementById('cws' + z + 'p').checked }; };
    S().staff.forEach(function (x) { if (x.id === k) p = x; }); if (!p) { p = { id: uid('s') }; S().staff.push(p); }
    p.name = n; p.train = g('t'); p.race = g('r'); UI.staff = ''; X.save(); touchOpen(); X.render(); X.toast('Збережено');
  },
  cwStDel: function (b) { var k = id(b), old = S().staff.slice(); S().staff = old.filter(function (x) { return x.id !== k; }); UI.staff = ''; X.save(); touchOpen(); X.render(); X.toast('Видалено', function () { S().staff = old; X.save(); touchOpen(); X.render(); }); }
};
function change(t) {
  var k = t.getAttribute && t.getAttribute('data-cw'); if (!k) return false;
  var e = X.ev();
  if (k === 'venue') { crew(e).venue = t.value; X.save(); touch(e); X.shRender(); }
  if (k === 'tow') { S().tow.payee = t.value.trim(); X.save(); touchOpen(); }
  if (k === 'towr') { var v = t.getAttribute('data-v'); if (t.value === '') delete S().tow.rates[v]; else S().tow.rates[v] = num(t.value); X.save(); touchOpen(); }
  return true;
}
return { normalize: normalize, on: on, sheet: sheet, setBody: setBody, setTitle: setTitle, actions: A, change: change, input: input, touch: touch, has: has, finish: finish, drop: drop, locked: locked, snap: snap, chargeForm: chargeForm, charge: charge, usdOf: usdOf, soon: soon, calc: calc, tabOf: tabOf, totals: totals, label: label, reset: function () { UI.tab = 'in'; UI.row = ''; UI.extra = false; } };
};
