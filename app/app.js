(function () {
'use strict';
var KEY = 'pw_v1';
var PRESETS = ['UDC Lviv', 'UDC Kyiv', 'Open Drift Kamianske', 'Open Drift Chayka', 'Street Liga', 'Bitlook'], NEW = 'Нова подія';
var TIRES = ['Таргум', 'Zestino', 'Ванлі'];
var CATS0 = ['Паливо', 'Шиномонтаж', 'Їжа', 'Епіцентр', 'Готель', 'Гума', 'Запчастини', 'Вода+Напої', 'Інше'];
var VENUES0 = ['ФЕО', 'Чайка', 'Колізей'];
var ICON = {
  spo: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3z"/>',
  dash: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
  fuel: '<path d="M5 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h14M15 9h2a2 2 0 012 2v5a1.5 1.5 0 003 0V8l-3-3"/>',
  cash: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
  pil: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4a3.5 3.5 0 010 7M18 14c2.5.6 4 2.4 4 6"/>',
  log: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  rep: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  spot: '<path d="M3 8a2 2 0 012-2h2.5l1.5-2h6l1.5 2H19a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.6"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'
};

function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.')); return isFinite(x) ? x : 0; }
function fmt(n) { return (Math.round(n * 100) / 100).toLocaleString('uk-UA'); }
function fmtH(n) { return Math.round(n).toLocaleString('uk-UA') + ' ₴'; }
function sum(a, f) { var s = 0; for (var i = 0; i < a.length; i++) s += (+f(a[i]) || 0); return s; }
function $(id) { return document.getElementById(id); }
function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
function dayStr(ts) { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date(ts)); } catch (e) { return new Date(ts).toISOString().slice(0, 10); } }
function hhmm(ts) { try { return new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kyiv' }).format(new Date(ts)); } catch (e) { return ''; } }
function dm(d) { var p = (d || '').split('-'); return p.length === 3 ? p[2] + '.' + p[1] : '—'; }

/* ---------- state ---------- */
function newEvent(o) {
  var e = { id: uid('e'), name: 'Новий етап', mode: 'comp', venue: '', tire: 'Таргум', start: '', end: '', budget: 0, tiresReady: 0, barrel: 0, fuelFmt: 'barrel', cans0: 0, pids: null, carMap: {}, cfg: [] };
  for (var k in o) e[k] = o[k];
  return e;
}
function fresh() {
  var e = newEvent({});
  var names = ['Антон', 'Артем', 'Богдан', 'Стефан', 'Кирилл', 'Влад'];
  return normalize({
    v: 2, cur: e.id, events: [e],
    pilots: names.map(function (n) { return { id: uid('p'), name: n, num: '', carId: '', notes: '' }; }),
    cars: [], sessions: ['Треня', 'Квала', 'TOP32'], cats: CATS0.slice(),
    tires: { fund: 0, bu: 0, written: 0 }, log: []
  });
}
/* Облік команди (crew.js): хто був, години, ставки → зарплатна таблиця */
var CW = window.PWCrew({ S: function () { return S; }, ev: ev, active: active, isTrain: isTrain, logs: logsOf, carOf: carOf, f: function () { return ui.f; }, keep: function () { snapF(); }, desc: dfmt, stamp: stamp, dayStr: dayStr, pilotById: pilotById, enqEvent: function (e) { enqEvent(e); }, save: save, render: function () { render(); }, shRender: function () { shRender(); }, shHead: shHead, toast: toast, esc: esc, num: num, fmt: fmt, uid: uid, val: val, hhmm: hhmm, plur: plur, get PEN() { return PEN; } });
var EX = window.PWExtra({ S: function () { return S; }, ev: ev, save: save, esc: esc, toast: toast, shHead: shHead, hget: function (u, f) { return hget(u, f); }, evListParse: function (h, b) { return evListParse(h, b); }, enqEvent: function (e) { enqEvent(e); }, render: function () { render(); }, shRender: function () { shRender(); }, shOpen: function (k) { shOpen(k); }, shClose: function () { shClose(); }, busy: function () { return !!(CAM.on || CAM.rec); }, NEW: NEW, hasData: function (e) { return logsOf(e).length > 0 || CW.has(e); }, nextEv: function () { A.nextEv(); return tUndo; }, get ui() { return ui; }, get host() { return UDL_HOST; } });
function normalize(s) {
  s.v = 2;
  s.venues = s.venues && s.venues.length ? s.venues : VENUES0.slice();
  CW.normalize(s);
  s.cap = +s.cap > 0 ? +s.cap : 20;
  s.chat = s.chat || [];
  s.clips = s.clips || [];
  s.sync = s.sync || {};
  var sy = s.sync; sy.url = sy.url || ''; sy.token = sy.token || ''; sy.auto = sy.auto !== false; sy.queue = sy.queue || []; sy.last = sy.last || 0; sy.err = sy.err || '';
  s.events.forEach(function (e) {
    e.mode = e.mode || 'comp'; e.venue = e.venue || ''; e.fuelFmt = e.fuelFmt || 'barrel'; e.cans0 = +e.cans0 || 0;
    if (!Array.isArray(e.pids)) e.pids = (s.pilots || []).map(function (p) { return p.id; });
    e.carMap = e.carMap || {}; e.cfg = Array.isArray(e.cfg) ? e.cfg : [];
  });
  s.cars = s.cars || [];
  s.cars.forEach(function (c) {
    c.pilotId = c.pilotId || ''; c.season = c.season || ''; c.purpose = c.purpose || 'comp'; c.photos = c.photos || []; c.parts = c.parts || [];
    c.desc = c.desc || ''; c.spec = c.spec || {};
  });
  s.ui = s.ui || {}; s.ui.day = !!s.ui.day; s.ui.big = !!s.ui.big; s.ui.spWifi = s.ui.spWifi !== false; s.tg = s.tg || { token: '', chat: '', thread: '', title: '', auto: false }; s.ui.spFree = !!s.ui.spFree;
  s.timer = s.timer || {}; s.timer.run = !!s.timer.run; s.timer.start = +s.timer.start || 0; s.timer.acc = +s.timer.acc || 0;
  (s.pilots || []).forEach(function (p) {
    p.photo = p.photo || '';
    if (p.carId) s.cars.forEach(function (c) { if (c.id === p.carId && !c.pilotId) c.pilotId = p.id; });
  });
  return s;
}
function load() {
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && (s.v === 1 || s.v === 2) && s.events && s.events.length) return normalize(s); } catch (e) {}
  return fresh();
}
var S = load();
(function () { var ch = 0; (S.clips || []).slice().reverse().forEach(function (c) { if (!c.title) { clipTitle(c); ch = 1; } if (!(S.log || []).some(function (l) { return l.t === 'clip' && l.clip === c.id; })) { logClip(c); ch = 1; } }); if (ch) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} })();
setTimeout(function () { (S.clips || []).filter(function (c) { return !(c.fx >= 2) && c.has !== false && (c.mime || '').indexOf('mp4') >= 0; }).reduce(function (pr, c) { return pr.then(function () { return vidFix(c).then(function (r) { if (r && isNative() && !r.gal && r.galOld) toGallery(r, true); }); }); }, Promise.resolve()); }, 6000);
(S.clips || []).forEach(function (c) { if (c.galSt === 'q' || c.galSt === 'up') c.galSt = ''; });
var TEAM_UDL = [['антон', 'anton-dziuba'], ['артем', 'artem-khorolskyi'], ['богдан', 'bohdan-chabak'], ['влад', 'vladyslav-konstantynovskyi'], ['стефан', 'stefan-blahovisnyi'], ['кирил', 'cheplyhin-kyrylo']];
(function () { var ch = 0; (S.pilots || []).forEach(function (p) { if (p.udl) return; var n = String(p.name || '').toLowerCase(); TEAM_UDL.forEach(function (t) { if (!p.udl && n.indexOf(t[0]) === 0) { p.udl = t[1]; ch = 1; } }); }); if (ch) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} })();
var ui = { spMode: 'cam', spPilot: '', spSes: '', setOpen: '', setGrp: 'ev', anim: true, slide: '', catEdit: -1, sh: null, f: {}, lf: 'all', tab: 'dash', edit: null, pay: 'cash', pilot: '', ses: '', cat: '', pSel: '', canSel: '' };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Не вдалося зберегти'); } }
function ev() { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === S.cur) return S.events[i]; S.cur = S.events[0].id; return S.events[0]; }
function evById(id) { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === id) return S.events[i]; return null; }
function logsOf(e) { return S.log.filter(function (l) { return l.ev === e.id; }); }
function L() { return logsOf({ id: S.cur }); }
function isTrain(e) { return (e || ev()).mode === 'train'; }
function pilotById(id) { for (var i = 0; i < S.pilots.length; i++) if (S.pilots[i].id === id) return S.pilots[i]; return null; }
function carById(id) { for (var i = 0; i < S.cars.length; i++) if (S.cars[i].id === id) return S.cars[i]; return null; }
function carsOf(p) { return S.cars.filter(function (c) { return c.pilotId === p.id; }); }
function carFor(p, e) {
  var want = isTrain(e) ? 'train' : 'comp', cs = carsOf(p), i;
  for (i = 0; i < cs.length; i++) if (cs[i].purpose === want) return cs[i];
  return cs[0] || carById(p.carId) || null;
}
function sessionsFor(e) { e = e || ev(); return isTrain(e) ? ['Треня'] : S.sessions.slice(); }
function isIn(p, e) { e = e || ev(); return e.pids.indexOf(p.id) >= 0; }
function active(e) { e = e || ev(); return S.pilots.filter(function (p) { return isIn(p, e); }); }
function carOf(p, e) { e = e || ev(); var id = e.carMap[p.id], c = id ? carById(id) : null; if (c && c.pilotId === p.id) return c; return carFor(p, e); }
function addToEvent(p) { var e = ev(); if (e.pids.indexOf(p.id) < 0) { e.pids.push(p.id); enqEvent(e); } }
function dispName(e) { var n = e.name || ''; if (isTrain(e)) { var m = n.replace(/^тренування\s+/i, ''); if (m) return m; } return n; }
function evSub(e) {
  var n = (e.name || '').toLowerCase(), dt = e.start ? dm(e.start) + (e.end ? '–' + dm(e.end) : '') : '';
  return [isTrain(e) ? e.venue : e.tire, dt].filter(function (x) { return x && n.indexOf(String(x).toLowerCase()) < 0; }).join(' · ');
}
function purposeRu(v) { return v === 'train' ? 'Тренування' : 'Змагання'; }

var tt, tUndo = null;
function toast(t, undo) {
  var e = $('toast'); $('tt').textContent = t; tUndo = undo || null; e.classList.toggle('u', !!undo); e.classList.add('show');
  clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('show'); tUndo = null; }, undo ? 5500 : 1800);
}
function applyPrefs() {
  document.body.classList.toggle('day', !!S.ui.day); document.body.classList.toggle('xl', !!S.ui.big);
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', S.ui.day ? '#f3f1ec' : '#0b0b0d');
  sysTheme();
}
/* 0.20: значки системних панелей Android — темні на світлому фоні; у камері Спотера й на повноекранній схемі фон завжди темний */
function sysTheme() { nat('theme', !!S.ui.day && !(spOn && !ui.spList) && !$('cfv')); }
var PALETTE = ['#2a2a2f', '#323238', '#3a3a41', '#26262b', '#2e2e34', '#36363d'];
function hue(name) { var h = 0, i; name = String(name || ''); for (i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0; return PALETTE[h % PALETTE.length]; }
function pav(p, cls) {
  if (typeof p === 'string') p = { name: p, photo: '' };
  return '<span class="av in sm ' + (cls || '') + '"' + (p.photo ? ' data-pid="' + p.photo + '"' : '') + ' style="background-color:' + hue(p.name) + '">' + esc(String(p.name || '?').charAt(0).toUpperCase()) + '</span>';
}

/* ---------- calc ---------- */
function cansState(e, list) {
  var cap = S.cap, cans = [], i;
  for (i = 0; i < (+e.cans0 || 0); i++) cans.push(cap);
  list.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (x) {
    if (x.t === 'can_new') cans.push(Math.min(cap, +x.l || 0));
    else if (x.t === 'can_use' && cans[x.n - 1] != null) cans[x.n - 1] = Math.max(0, cans[x.n - 1] - (+x.l || 0));
    else if (x.t === 'can_fill' && cans[x.n - 1] != null) cans[x.n - 1] = Math.min(cap, cans[x.n - 1] + (+x.l || 0));
  });
  return cans;
}
function calc() {
  var e = ev(), l = L();
  var rep = l.filter(function (x) { return x.t === 'tire_replace'; });
  var mnt = l.filter(function (x) { return x.t === 'tire_mount'; });
  var fb = l.filter(function (x) { return x.t === 'fuel_barrel'; });
  var fc = l.filter(function (x) { return x.t === 'fuel_canister'; });
  var cl = l.filter(function (x) { return /^can_/.test(x.t); });
  var ex = l.filter(function (x) { return x.t === 'expense'; });
  var tms = l.filter(function (x) { return x.t === 'time'; });
  var replaced = sum(rep, function (x) { return x.qty; }), mounted = sum(mnt, function (x) { return x.qty; });
  var barrelIn = (+e.barrel || 0) + sum(fb, function (x) { return x.l; }), out = sum(fc, function (x) { return x.l; });
  var spent = sum(ex, function (x) { return x.amt; });
  var byCat = {}; ex.forEach(function (x) { var k = x.cat || 'Інше'; byCat[k] = (byCat[k] || 0) + (+x.amt || 0); });
  var cans = cansState(e, cl), canTotal = sum(cans, function (x) { return x; });
  var cm = e.fuelFmt === 'cans';
  return {
    e: e, l: l, tms: tms, timeSaved: sum(tms, function (x) { return x.ms; }), timeMs: sum(tms, function (x) { return x.ms; }) + elapsed(), rep: rep, mnt: mnt, fb: fb, fc: fc, cl: cl, ex: ex, replaced: replaced, mounted: mounted,
    ready: (+e.tiresReady || 0) + mounted - replaced, barrelIn: barrelIn, out: out, left: barrelIn - out,
    cans: cans, canTotal: canTotal, cm: cm, fuelUsed: cm ? sum(cl.filter(function (x) { return x.t === 'can_use'; }), function (x) { return +x.l || 0; }) : out, fuelTotal: cm ? canTotal + sum(cl.filter(function (x) { return x.t === 'can_use'; }), function (x) { return +x.l || 0; }) : barrelIn, fuelNow: cm ? canTotal : barrelIn - out,
    spent: spent, budget: +e.budget || 0, byCat: byCat,
    cash: sum(ex.filter(function (x) { return x.pay === 'cash'; }), function (x) { return x.amt; }),
    card: sum(ex.filter(function (x) { return x.pay === 'card'; }), function (x) { return x.amt; })
  };
}

function desc(l) {
  if (l.t === 'run') return ['Заїзд', '#f2f2f2', esc(l.pilot || '—') + ' · ' + esc(l.ses || 'Треня'), l.no ? '№' + l.no : '+1'];
  if (l.t === 'clip') return ['Спотер', '#f2f2f2', esc(l.pilot || '—') + (l.tan ? ' · Парні' : '') + ' · ' + esc(l.ses || '—') + ' · заїзд ' + (l.run || 1), dfmt(l.dur || 0).replace(/^0:/, '0:')];
  if (l.t === 'tire_replace') return ['Заміна', '#f50a0b', esc(l.pilot || '—') + ' · ' + esc(l.ses || '—'), fmt(l.qty) + ' шт'];
  if (l.t === 'tire_mount') return ['Монтаж', '#f50a0b', esc(l.note || 'в готову'), '+' + fmt(l.qty) + ' шт'];
  if (l.t === 'fuel_barrel') return ['Бочка', '#c9c9cf', esc(l.note || 'у бочку'), '+' + fmt(l.l) + ' л'];
  if (l.t === 'fuel_canister') return ['Каністра', '#c9c9cf', esc(l.note || 'з бочки'), fmt(l.l) + ' л'];
  if (l.t === 'can_new') return ['Каністра', '#c9c9cf', 'нова №' + (l.n || '?'), '+' + fmt(l.l) + ' л'];
  if (l.t === 'can_use') return ['Каністра', '#c9c9cf', '№' + l.n + ' використано', '−' + fmt(l.l) + ' л'];
  if (l.t === 'can_fill') return ['Каністра', '#c9c9cf', '№' + l.n + ' долили', '+' + fmt(l.l) + ' л'];
  if (l.t === 'time') return ['Час', '#8e8e97', esc(l.note || 'тренування'), dfmt(l.ms)];
  return [esc(l.cat || 'Інше'), '#f2f2f2', esc(l.note || '') + (l.pay === 'cash' ? ' · гот' : l.pay === 'card' ? ' · безнал' : '') + (l.chg ? ' · з пілотів $' + fmt(CW.usdOf(l)) : ''), fmtH(l.amt)];
}
function feedRows(list, n) {
  var s = list.slice().sort(function (a, b) { return b.ts - a.ts; }).slice(0, n);
  if (!s.length) return '<div class="empty">Записів ще немає.</div>';
  return s.map(function (l) {
    var d = desc(l);
    var vc = clipFor(l);
    return '<div class="fr"><span class="tm">' + hhmm(l.ts) + '</span><span><span class="bg" style="color:' + d[1] + '">' + d[0] + '</span>' + d[2] + (vc ? ' <button class="vlink" data-act="spPlayId" data-id="' + vc.id + '" aria-label="Відео заїзду"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/></svg></button>' : '') + '</span><span class="am">' + d[3] + '</span><button class="x" data-act="del" data-id="' + l.id + '" aria-label="Видалити">×</button></div>';
  }).join('');
}
function canGrid(levels, cap) {
  if (!levels.length) return '<div class="empty">Каністр ще немає.</div>';
  return '<div class="cans">' + levels.map(function (l, i) {
    return '<div class="cn" style="--i:' + i + '"><div class="cw">' + canSvg(l, cap, i) + '<span class="cv">' + fmt(l) + '</span></div><small>№' + (i + 1) + '</small></div>';
  }).join('') + '</div>';
}

/* ---------- sync to Google Sheets (Apps Script web app) ---------- */
var USER_SVG = '<svg viewBox="0 0 48 48"><circle cx="24" cy="17" r="8"/><path d="M8 42c1-9 8-14 16-14s15 5 16 14"/></svg>';
var SPEC = [['engine', 'Двигун', 'напр. 2JZ-GTE 3.0 turbo'], ['power', 'Потужність', 'к.с.'], ['trans', 'КПП / трансмісія', ''], ['diff', 'Диференціал', ''], ['susp', 'Підвіска', ''], ['brakes', 'Гальма', ''], ['body', 'Кузов / аеро', ''], ['other', 'Інше', '']];
var CAR_SVG = '<svg viewBox="0 0 64 40"><path d="M5 29h54M9 29l6-11h22l9 11M19 29a4.5 4.5 0 109 0M41 29a4.5 4.5 0 109 0"/></svg>';
function sheetOf(l) { return /^tire/.test(l.t) ? 'Гума' : l.t === 'expense' ? 'Витрати' : l.t === 'time' ? 'Час' : 'Паливо'; }
function stamp(l) { return (l.day || dayStr(l.ts)) + ' ' + hhmm(l.ts); }
function rowFor(l) {
  var e = evById(l.ev), en = e ? e.name : '', p, car;
  if (l.t === 'tire_replace' || l.t === 'tire_mount') {
    p = null; S.pilots.forEach(function (x) { if (x.name === l.pilot) p = x; }); car = p ? carOf(p, e || ev()) : null;
    return [stamp(l), en, l.t === 'tire_mount' ? '' : (l.pilot || ''), car ? car.name : '', l.ses || '', l.t === 'tire_mount' ? 'Шиномонтаж' : 'Заміна', l.qty || 0, l.id];
  }
  if (l.t === 'expense') return [stamp(l), en, l.cat || 'Інше', l.amt || 0, l.pay === 'card' ? 'Безнал' : 'Готівка', l.note || '', l.id];
  if (l.t === 'time') return [stamp(l), en, dfmt(l.ms), Math.round((+l.ms || 0) / 60000), l.note || '', l.id];
  var act = { fuel_barrel: 'У бочку', fuel_canister: 'У каністру', can_new: 'Нова каністра', can_use: 'Використано', can_fill: 'Долили' }[l.t] || l.t;
  return [stamp(l), en, act, l.l || 0, l.n || '', l.note || '', l.id];
}
function q(item) { S.sync.queue.push(item); save(); setSyncUI(); syncSoon(1500); }
function enqLog(l) { if (l.t === 'clip' || l.t === 'run') return; q({ op: 'add', sheet: sheetOf(l), id: l.id, row: rowFor(l) }); }
function partText(e) { return active(e).map(function (p) { var c = carOf(p, e); return p.name + (c ? ' (' + c.name + ')' : ''); }).join(', '); }
function enqEvent(e) { CW.touch(e); q({ op: 'upsert', sheet: 'Події', id: e.id, row: [e.name, e.start || '', e.mode === 'train' ? 'Тренування' : 'Змагання', e.venue || '', e.tire || '', e.fuelFmt === 'cans' ? 'Тільки каністри' : 'Бочка + каністри', +e.budget || 0, null, e.id, partText(e)] }); }
function enqPilot(p) { var c = carFor(p); q({ op: 'upsert', sheet: 'Пілоти', id: p.id, row: [p.name, p.num || '', c ? c.name : '', p.notes || '', p.id, null] }); }
function specText(c) { var o = []; SPEC.forEach(function (f) { if (f[0] !== 'engine' && c.spec && c.spec[f[0]]) o.push(f[1] + ': ' + c.spec[f[0]]); }); if ((c.parts || []).length) o.push('Тюнінг: ' + c.parts.join(', ')); return o.join('; '); }
function enqCar(c) { var p = pilotById(c.pilotId); q({ op: 'upsert', sheet: 'Авто', id: c.id, row: [p ? p.name : '', c.name, c.season || '', purposeRu(c.purpose), (c.spec && c.spec.engine) || '', specText(c), null, [c.desc, c.notes].filter(Boolean).join(' · '), c.id] }); }
var syncing = false, syncT = null;
function syncSoon(ms) { clearTimeout(syncT); syncT = setTimeout(function () { syncNow(false); }, ms || 1500); }
function prep(it) {
  if (it.op !== 'photo') return Promise.resolve(it);
  return pGet(it.photoId).then(function (b) {
    if (!b) return { op: 'skip' };
    return blobB64(b).then(function (d) { var c = it.carId ? carById(it.carId) : null, p = c ? pilotById(c.pilotId) : (it.pilotId ? pilotById(it.pilotId) : null); return { op: 'photo', carId: it.carId || '', pilotId: it.pilotId || '', carName: c ? c.name : 'профіль', pilot: p ? p.name : '', name: it.photoId + '.jpg', data: d }; });
  }).catch(function () { return { op: 'skip' }; });
}
function syncNow(manual) {
  var sy = S.sync;
  if (!sy.url) { if (manual) toast('Вкажи адресу скрипта'); return Promise.resolve(); }
  if (syncing) return Promise.resolve();
  if (!sy.queue.length) { if (manual) toast('Черга порожня'); return Promise.resolve(); }
  if (!manual && !sy.auto) return Promise.resolve();
  syncing = true; setSyncUI();
  var batch = sy.queue.slice(0, 25);
  return Promise.all(batch.map(prep)).then(function (items) {
    return fetch(sy.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: sy.token, items: items }) }).then(function (r) { return r.json(); });
  }).then(function (r) {
    if (!r || !r.ok) throw new Error(r && r.error || 'помилка');
    sy.queue = sy.queue.filter(function (x) { return batch.indexOf(x) < 0; }); sy.last = Date.now(); sy.err = ''; save(); syncing = false; setSyncUI();
    if (sy.queue.length) syncSoon(300); else if (manual) toast('Синхронізовано');
    if (ui.tab === 'set' && !(document.activeElement && /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName))) render();
  }).catch(function (e) {
    syncing = false; sy.err = String(e && e.message || e); save(); setSyncUI(); syncSoon(30000);
    if (manual) toast('Немає звʼязку з таблицею');
  });
}
function setSyncUI() {
  var el = $('hSy'), sy = S.sync; if (!el) return;
  var st, cls = '';
  if (!sy.url) { st = 'таблиця не підключена'; cls = 'off'; }
  else if (syncing) { st = 'запис у таблицю…'; cls = 'amb'; }
  else if (sy.queue.length) { st = 'у черзі ' + sy.queue.length; cls = 'amb'; }
  else { st = 'синхронізовано'; }
  el.innerHTML = '<i class="dt ' + cls + '"></i>' + st;
}

/* ---------- photos (IndexedDB) ---------- */
var _db = null, urlCache = {};
function idb() {
  return new Promise(function (res, rej) {
    if (_db) return res(_db);
    var r = indexedDB.open('pw_photos', 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('p'); };
    r.onsuccess = function () { _db = r.result; res(_db); };
    r.onerror = function () { rej(r.error); };
  });
}
function pPut(id, blob) { return idb().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').put(blob, id); t.oncomplete = res; t.onerror = function () { rej(t.error); }; }); }); }
function pGet(id) { return idb().then(function (d) { return new Promise(function (res, rej) { var r = d.transaction('p').objectStore('p').get(id); r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }); }
function pDel(id) { return idb().then(function (d) { return new Promise(function (res) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(id); t.oncomplete = res; t.onerror = res; }); }); }
function pUrl(id) { if (urlCache[id]) return Promise.resolve(urlCache[id]); return pGet(id).then(function (b) { return b ? (urlCache[id] = URL.createObjectURL(b)) : ''; }).catch(function () { return ''; }); }
function blobB64(b) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(b); }); }
function hydrate() { $$('[data-pid]').forEach(function (el) { pUrl(el.getAttribute('data-pid')).then(function (u) { if (u && el.isConnected) { el.style.backgroundImage = 'url(' + u + ')'; el.classList.add('has'); } }); }); }
function shrink(file, max, qual) {
  return new Promise(function (res, rej) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var m = max || 1280, w = im.width, h = im.height, k = Math.min(1, m / Math.max(w, h)), c = document.createElement('canvas');
      c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); c.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/jpeg', qual || 0.8);
    };
    im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('img')); };
    im.src = url;
  });
}
function thumb(c, cls) {
  var pid = c.photos && c.photos[0];
  return '<div class="th ' + (cls || '') + '"' + (pid ? ' data-pid="' + pid + '"' : '') + '>' + CAR_SVG + '</div>';
}

/* ---------- views ---------- */
function addLog(o, quiet, msg) {
  o.id = uid('l'); o.ts = Date.now(); o.day = dayStr(o.ts); o.ev = S.cur;
  if (o.t === 'can_new') o.n = cansState(ev(), L().filter(function (x) { return /^can_/.test(x.t); })).length + 1;
  S.log.push(o); save(); enqLog(o); CW.touch(ev());
  if (quiet) { renderHdr(); } else { render(); toast(msg || 'Записано', function () { rmLog(o.id); toast('Скасовано'); }); }
  return o;
}
function rmLog(id) {
  var rec = null; S.log.forEach(function (x) { if (x.id === id) rec = x; });
  if (!rec) return null;
  S.log = S.log.filter(function (x) { return x.id !== id; }); save(); if (rec.t !== 'clip' && rec.t !== 'run') q({ op: 'del', sheet: sheetOf(rec), id: id }); CW.touch(evById(rec.ev)); render();
  return rec;
}
function kfmt(n) { return n >= 10000 ? (n / 1000).toFixed(1).replace('.', ',') + 'к' : fmt(n); }
var UPD = { api: 'https://api.github.com/repos/vlnsk/PitWall-releases/contents/version.json?ref=main', at: 0, src: 'https://raw.githubusercontent.com/vlnsk/PitWall-releases/main/version.json', info: null, err: false, busy: false };
function updNew() { return !!(isNative() && UPD.info && +UPD.info.code > +(window.APP_CODE || 0) && window.APP_CODE); }
function updCheck(manual) {
  if (UPD.busy) return; UPD.busy = true;
  UPD.at = Date.now();
  fetch(UPD.api, { cache: 'no-store', headers: { Accept: 'application/vnd.github.raw+json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(function () { return fetch(UPD.src + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }).then(function (j) {
    UPD.info = j; UPD.err = false;
    if (manual) toast(updNew() ? 'Є нова версія ' + (j.build || j.name) : 'Встановлена остання версія');
  }).catch(function () { UPD.err = true; if (manual) toast('Сервер оновлень недоступний'); }).then(function () { UPD.busy = false; if (ui.tab === 'set' || ui.tab === 'dash') render(); });
}
function updGo() { if (!UPD.info || !UPD.info.apk) return updCheck(true); toast('Завантажую оновлення…'); if (window.PWNative && PWNative.open) nat('open', UPD.info.apk); else location.href = UPD.info.apk; }
function alerts(c) {
  var a = [], sy = S.sync;
  if (c.budget && c.spent > c.budget) a.push(['e', 'Бюджет перевищено']);
  else if (c.budget && c.spent / c.budget > .85) a.push(['w', 'Бюджет ' + Math.round(c.spent / c.budget * 100) + '%']);
  if (((+c.e.tiresReady || 0) + c.mounted) > 0) { if (c.ready <= 0) a.push(['e', 'Готової гуми немає']); else if (c.ready <= 2) a.push(['w', 'Гуми лишилось ' + fmt(c.ready)]); }
  if (c.cm) { if (c.cans.length && c.canTotal < S.cap) a.push(['w', 'Пального менше каністри']); }
  else if (c.barrelIn > 0 && c.left < S.cap) a.push(['w', 'У бочці майже порожньо']);
  if (sy.url && sy.err) a.push(['e', 'Помилка таблиці']); else if (sy.url && sy.queue.length > 5) a.push(['w', 'Не відправлено: ' + sy.queue.length]);
  if (!a.length) return '';
  return '<div class="al">' + a.map(function (x) { return '<span class="' + x[0] + '">' + esc(x[1]) + '</span>'; }).join('') + '</div>';
}
var WH = '<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#wheel"/></svg>';
function canSvg(level, cap, i) {
  var pc = Math.max(0, Math.min(1, level / cap)), y = (46 - 32 * pc).toFixed(1), id = 'cc' + i, body = 'M7 14h17l9 7v21a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V16a2 2 0 0 1 2-2z';
  return '<svg viewBox="0 0 40 50" class="can" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + body + '"/></clipPath></defs>' +
    '<g clip-path="url(#' + id + ')"><rect x="0" y="12" width="40" height="36" class="cbg"/><rect class="cfl" x="0" y="' + y + '" width="40" height="' + (48 - y) + '"/></g>' +
    '<path class="cln" d="M5 25h28M5 34h28"/><path class="cbd" d="' + body + '"/><path class="cbd" d="M8 14V9a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v5"/><rect class="ccap" x="25" y="8" width="7" height="7" rx="1.5"/></svg>';
}
function updBar() { if (!isNative() && !isStandalone() && /iPhone|iPad|iPod/.test(navigator.userAgent)) return '<button class="upd" data-tab="set" data-open="ip"><b>Встановіть Pit Wall на екран</b><span>Як?</span></button>'; return updNew() ? '<button class="upd" data-act="update"><b>Нова версія ' + esc(UPD.info.build || UPD.info.name) + '</b><span>Оновити</span></button>' : ''; }
/* 0.17: заїзди на тренуванні — кожне відео Спотера + ручне «+1» */
function clipIds(l) { if (l.ids && l.ids.length) return l.ids; var names = String(l.pilot || '').split(' × '); return S.pilots.filter(function (p) { return names.indexOf(p.name) >= 0 || names.indexOf(spLabel([p])) >= 0; }).map(function (p) { return p.id; }); }
function runsOf(p, list) { var n = 0, v = 0; (list || L()).forEach(function (l) { if (l.t === 'run' && (l.pid === p.id || (!l.pid && l.pilot === p.name))) n++; else if (l.t === 'clip' && clipIds(l).indexOf(p.id) >= 0) { n++; v++; } }); return { n: n, v: v }; }
function plur(n, a1, a2, a5) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? a1 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? a2 : a5; }
function runWord(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'заїзд' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'заїзди' : 'заїздів'; }
function vDash() {
  var c = calc(), e = c.e, t = S.timer, el = elapsed(), ps = active(e);
  var pq = {}; c.rep.forEach(function (x) { pq[x.pilot] = (pq[x.pilot] || 0) + (+x.qty || 0); });
  var mx = 1; ps.forEach(function (p) { mx = Math.max(mx, pq[p.name] || 0); });
  var rail = ps.length ? '<div class="rw"><span class="kl">Пілоти · ' + ps.length + '</span></div><div class="rail' + (ps.length > 3 ? ' many' : ps.length === 3 ? ' three' : '') + '">' + ps.map(function (p, i) { var n = pq[p.name] || 0, car = carOf(p, e), r = isTrain(e) ? runsOf(p) : null; return '<div class="pr" style="--i:' + i + '"><button class="prm" data-act="goPilot" data-id="' + p.id + '">' + pav(p) + '<b>' + esc(p.name) + '</b></button><button class="prc" data-act="carPick" data-id="' + p.id + '"><span>' + (car ? esc(car.name) : 'обрати авто') + '</span><i></i></button><span class="am">' + fmt(n) + ' <span class="tm">шт' + (r ? '<span class="rn"> · ' + r.n + ' ' + runWord(r.n) + '</span>' : '') + '</span></span><div class="mb"><i style="width:' + (n / mx * 100) + '%"></i></div>' + (r ? '<button class="prr" data-act="runAdd" data-id="' + p.id + '" aria-label="Додати заїзд ' + esc(p.name) + '"><b>' + r.n + '</b><span>' + runWord(r.n) + '</span><i>+1</i></button>' : '') + '</div>'; }).join('') + '</div>' :
    '<div class="cd"><div class="empty-cta"><div class="kl">Пілоти</div><div class="empty">' + (S.pilots.length ? 'Обери, хто їде на цю подію, і з яким авто.' : 'Спочатку додай пілотів у вкладці «Команда».') + '</div><button class="btn s" data-tab="' + (S.pilots.length ? 'set' : 'pil') + '" data-open="pt">' + (S.pilots.length ? 'Обрати учасників' : 'Додати пілотів') + '</button></div></div>';
  var hero = '<div class="cd hero"><div class="rw"><span class="live' + (t.run ? ' on' : '') + '"><i></i>' + (t.run ? 'Сесія іде' : el ? 'Пауза' : 'Таймер') + '</span><button class="tgo" data-act="tmGo" aria-label="' + (t.run ? 'Пауза' : 'Старт') + '"><svg viewBox="0 0 24 24">' + (t.run ? '<path d="M8 5v14M16 5v14"/>' : '<path d="M8 5l11 7-11 7z"/>') + '</svg></button></div>' +
    '<div class="clock" id="hclk" data-act="shGo" data-v="time">' + dfmt(el) + '</div></div>';
  var fuel;
  if (c.cm) fuel = '<div class="rw"><span class="kl">Каністри · ' + fmt(S.cap) + ' л</span><span class="am">' + fmt(c.canTotal) + ' л <span class="tm">залишок</span></span></div>' + canGrid(c.cans.slice(0, 8), S.cap);
  else { var bp = c.barrelIn > 0 ? Math.max(0, Math.min(100, c.left / c.barrelIn * 100)) : 0; fuel = '<div class="bar-w"><div class="bcan">' + canSvg(bp, 100, 'b') + '</div><div style="display:flex;flex-direction:column;gap:6px;min-width:0"><div class="kl">Бочка</div><div class="big" style="font-size:32px">' + fmt(c.left) + '<small> л</small></div><div class="tm">в каністри: ' + fmt(c.out) + ' л</div></div></div>'; }
  var kpi = '<div class="cd">' + fuel + '</div>';
  var total = (+e.tiresReady || 0) + c.mounted, tiles = Math.min(24, Math.max(0, Math.round(total))), f = Math.max(0, Math.min(tiles, Math.round(c.ready))), u = Math.max(0, Math.min(tiles - f, Math.round(c.replaced))), tg = '', i;
  for (i = 0; i < tiles; i++) tg += '<i class="wh ' + (i < f ? 'f' : i < f + u ? 'u' : 'z') + '" style="--i:' + i + '">' + WH + '</i>';
  var tires = total <= 0 ?
    '<div class="cd"><div class="empty-cta"><div class="kl">Гума</div><div class="empty">Скільки шин на дисках на старті? Без цього залишок гуми не порахувати.</div><button class="btn s" data-tab="set" data-open="tc">Задати в налаштуваннях</button></div></div>' :
    '<div class="cd"><div class="rw"><span class="kl">Гума · ' + fmt(c.ready) + ' з ' + fmt(total) + '</span><span class="tm">замінено ' + fmt(c.replaced) + '</span></div><div class="tg" style="--c:' + Math.max(1, Math.min(12, tiles <= 12 ? tiles : Math.ceil(tiles / 2))) + ';--r:' + (tiles <= 12 ? 1 : 2) + '">' + tg + '</div></div>';
  return updBar() + '<section class="d-pil">' + rail + '</section>' + hero + alerts(c) + kpi.replace('<div class="cd">', '<div class="cd d-fuel">') + tires.replace('<div class="cd">', '<div class="cd d-tire">');
}
function logSeg(t) { return '<div class="seg2 rise" style="--d:0"><button data-tab="log" class="' + (t === 'log' ? 'on' : '') + '">Журнал</button><button data-tab="rep" class="' + (t === 'rep' ? 'on' : '') + '">Звіти</button></div>'; }
function vLog() {
  var c = calc(), F = { all: /./, tire: /^tire/, fuel: /^(fuel|can_)/, cash: /^expense$/, time: /^time$/, vid: /^(clip|run)$/ }, f = ui.lf || 'all';
  var names = [['all', 'Усе'], ['tire', 'Гума'], ['fuel', 'Паливо'], ['cash', 'Витрати'], ['time', 'Час'], ['vid', 'Заїзди']];
  var list = c.l.filter(function (x) { return F[f].test(x.t); }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 300), groups = [], today = dayStr(Date.now());
  list.forEach(function (x) { var g = groups.length && groups[groups.length - 1].d === x.day ? groups[groups.length - 1] : (groups.push({ d: x.day, a: [] }), groups[groups.length - 1]); g.a.push(x); });
  return logSeg('log') + '<div class="flt">' + names.map(function (n) { return '<button' + (f === n[0] ? ' class="on"' : '') + ' data-act="lf" data-v="' + n[0] + '">' + n[1] + '</button>'; }).join('') + '</div>' +
    '<div class="cd">' + (groups.length ? groups.map(function (g) { return '<div class="dh">' + (g.d === today ? 'Сьогодні' : dm(g.d)) + '</div>' + feedRows(g.a, 300); }).join('') : '<div class="empty">Записів ще немає. Натисни «+» і додай перший.</div>') + '</div>';
}
/* ---------- звіт ---------- */
var SCOL = ['#f50a0b', '#f2f2f2', '#8e8e97', '#56565d', '#b80708', '#c9c9cf'];
var CCOL = ['#f50a0b', '#f2f2f2', '#8e8e97', '#56565d', '#b80708', '#c9c9cf'];
function repData(c) {
  var sess = sessionsFor(c.e); c.rep.forEach(function (x) { if (x.ses && sess.indexOf(x.ses) < 0) sess.push(x.ses); });
  var names = S.pilots.map(function (p) { return p.name; }); c.rep.forEach(function (x) { if (x.pilot && names.indexOf(x.pilot) < 0) names.push(x.pilot); });
  var rows = names.map(function (n) { var per = sess.map(function (s) { return sum(c.rep.filter(function (x) { return x.pilot === n && x.ses === s; }), function (x) { return x.qty; }); }); return { n: n, per: per, t: sum(per, function (v) { return v; }) }; }).filter(function (r) { return r.t > 0; }).sort(function (a, b) { return b.t - a.t; });
  var cats = Object.keys(c.byCat).map(function (k) { return [k, c.byCat[k]]; }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
  var top = cats.slice(0, 5), rest = sum(cats.slice(5), function (x) { return x[1]; }); if (rest > 0) top.push(['Інше', rest]);
  return { sess: sess, rows: rows, cats: top };
}
function fuelLine(c) { return c.cm ? 'Каністри: ' + c.cans.length + ' шт · ' + fmt(c.canTotal) + ' л' : 'Бочка: ' + fmt(c.left) + ' л · в каністри ' + fmt(c.out) + ' л'; }
function runsReport() {
  var e = ev(), c = calc(), ps = active(e); if (!ps.length) return '';
  var rows = ps.map(function (p) {
    var r = runsOf(p), t = sum(c.rep.filter(function (x) { return x.pilot === p.name; }), function (x) { return +x.qty || 0; });
    var ts = L().filter(function (l) { return (l.t === 'run' && (l.pid === p.id || l.pilot === p.name)) || (l.t === 'clip' && clipIds(l).indexOf(p.id) >= 0); }).map(function (l) { return l.ts; }).sort(function (a, b) { return a - b; });
    var gap = ts.length > 1 ? Math.round((ts[ts.length - 1] - ts[0]) / (ts.length - 1) / 60000) : 0;
    return { p: p, n: r.n, v: r.v, t: t, per: t ? r.n / t : 0, gap: gap };
  }).sort(function (a, b) { return b.n - a.n; });
  var tot = rows.reduce(function (a, r) { return a + r.n; }, 0); if (!tot && !isTrain(e)) return '';
  return '<div class="cd rise rrun" style="--d:0"><div class="rw"><span class="kl">' + (isTrain(e) ? 'Тренування' : 'Подія') + ' · заїзди</span><span class="am">' + tot + ' <span class="tm">' + runWord(tot) + '</span></span></div>' +
    '<div class="rtab"><div class="rth"><span>Пілот</span><span>Заїзди</span><span>Гума</span><span>Заїзд/шина</span><span>Інтервал</span></div>' +
    rows.map(function (r) { return '<div class="rtr"><span>' + esc(r.p.name) + '</span><b>' + r.n + (r.v ? '<small>' + r.v + ' відео</small>' : '') + '</b><b>' + fmt(r.t) + '</b><b>' + (r.t ? fmt(Math.round(r.per * 10) / 10) : '—') + '</b><b>' + (r.gap ? r.gap + ' хв' : '—') + '</b></div>'; }).join('') + '</div>' +
    '<div class="tm">Заїзд = кожне відео зі Спотера або «+1» на картці пілота в Box. «Заїзд/шина» — скільки заїздів дає одна замінена шина; «Інтервал» — середній час між заїздами.</div></div>';
}
function vRep() {
  var ic = function (d2) { return '<svg viewBox="0 0 24 24">' + d2 + '</svg>'; };
  return logSeg('rep') + runsReport() + '<div class="rise" style="--d:0;display:flex;flex-direction:column;gap:10px"><span class="kl">Картка</span><canvas class="rcv" id="rcv"></canvas></div>' +
    '<div class="cd rise" style="--d:1"><span class="kl">Поділитись</span><div class="shr"><button data-act="shareCard">' + ic('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>') + 'Картка</button><button data-act="sharePdf">' + ic('<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>') + 'PDF</button><button data-act="xlsx">' + ic('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>') + 'Excel</button><button data-act="syGo">' + ic('<path d="M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.6-1A4.5 4.5 0 0117 18z"/>') + 'Таблиця</button></div></div>';
}
var imgC = {};
function pImg(pid) {
  if (!pid) return Promise.resolve(null);
  if (imgC[pid] !== undefined) return Promise.resolve(imgC[pid]);
  return pUrl(pid).then(function (u) { return new Promise(function (res) { if (!u) return res(null); var im = new Image(); im.onload = function () { imgC[pid] = im; res(im); }; im.onerror = function () { res(null); }; im.src = u; }); });
}
function loadImgs() { var f = []; try { if (document.fonts) f = [document.fonts.load('700 40px Tektur'), document.fonts.load('500 20px Inter')]; } catch (e) {} return Promise.all(S.pilots.map(function (p) { return pImg(p.photo); }).concat(f.map(function (x) { return x.catch(function () {}); }))); }
function paintReport(cv, W) { drawReport(cv, W); }
function reportRows(c, d) {
  var names = active(c.e).map(function (p) { return p.name; });
  d.rows.forEach(function (r) { if (names.indexOf(r.n) < 0) names.push(r.n); });
  return names.map(function (n) {
    var p = null; S.pilots.forEach(function (x) { if (x.name === n) p = x; });
    var r = null; d.rows.forEach(function (x) { if (x.n === n) r = x; });
    var car = p ? carOf(p, c.e) : null;
    return { n: n, p: p, car: car ? car.name : '', per: r ? r.per : d.sess.map(function () { return 0; }), t: r ? r.t : 0 };
  });
}
function drawReport(cv, W) {
  var c = calc(), d = repData(c), e = c.e, rows = reportRows(c, d).slice(0, 8), n = rows.length, H = Math.max(1180, 980 + 170 * n), k = W / 1080;
  cv.width = W; cv.height = Math.round(H * k); var x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0);
  var F = '"Tektur","Inter",sans-serif', M = '"Tektur",ui-monospace,monospace', Sn = '"Inter",system-ui,Roboto,Arial,sans-serif';
  var g = x.createLinearGradient(0, 0, 1080, H); g.addColorStop(0, '#1d1d23'); g.addColorStop(1, '#0b0b0d'); x.fillStyle = g; x.fillRect(0, 0, 1080, H);
  x.fillStyle = '#f50a0b'; x.fillRect(0, 0, 1080, 14);
  function T(t, px, py, font, col, al) { x.font = font; x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, px, py); }
  function box(bx, by, w, h) { x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); if (x.roundRect) x.roundRect(bx, by, w, h, 22); else x.rect(bx, by, w, h); x.fill(); }
  T('RACING ART', 60, 88, '800 30px ' + F, '#a0a0a8');
  var nm = String(dispName(e)).toUpperCase(), fs = 88; x.font = '800 ' + fs + 'px ' + F; while (x.measureText(nm).width > 960 && fs > 40) { fs -= 4; x.font = '800 ' + fs + 'px ' + F; }
  T(nm, 60, 178, '800 ' + fs + 'px ' + F, '#f3f3f3');
  var sub = [isTrain(e) && (e.name || '').toLowerCase().indexOf('тренуван') < 0 ? 'Тренування' : '', evSub(e)].filter(Boolean).join(' · ');
  T(sub, 60, 226, '600 30px ' + Sn, '#a0a0a8');
  [[fmt(c.replaced), 'ЗАМІН ГУМИ, ШТ'], [kfmt(c.spent), 'ВИТРАТИ, ₴'], [dfmt(c.timeMs), 'НА ТРЕКУ']].forEach(function (t, i) { var bx = 60 + i * 328; box(bx, 262, 308, 150); T(t[0], bx + 24, 346, '700 62px ' + M, '#f3f3f3'); T(t[1], bx + 24, 390, '700 24px ' + F, '#a0a0a8'); });
  var multi = d.sess.length > 1, y = 480; T(multi ? 'ПІЛОТИ · ЗАМІНИ ГУМИ ПО СЕСІЯХ' : 'ПІЛОТИ · ЗАМІНИ ГУМИ', 60, y, '800 34px ' + F, '#f50a0b');
  var mx = 1; rows.forEach(function (r) { mx = Math.max(mx, r.t); });
  rows.forEach(function (r, i) {
    var cy = y + 120 + i * 170, cx = 60 + 64, R = 64, im = r.p && r.p.photo ? imgC[r.p.photo] : null;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.2832); x.closePath(); x.clip();
    if (im) { var sc = Math.max(2 * R / im.width, 2 * R / im.height), w = im.width * sc, h = im.height * sc; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); }
    else { x.fillStyle = hue(r.n); x.fillRect(cx - R, cy - R, 2 * R, 2 * R); T(String(r.n).charAt(0).toUpperCase(), cx, cy + 24, '800 72px ' + F, '#fff', 'center'); }
    x.restore(); x.lineWidth = 5; x.strokeStyle = '#f50a0b'; x.beginPath(); x.arc(cx, cy, R, 0, 6.2832); x.stroke();
    T(r.n, 212, cy - 14, '800 60px ' + F, '#f3f3f3'); T(r.car || 'авто не обране', 212, cy + 24, '500 32px ' + Sn, '#8e8e98');
    var bx = 212, BW = 640; r.per.forEach(function (v, j) { if (!v) return; var w = v / mx * BW; x.fillStyle = SCOL[j % 6]; x.fillRect(bx, cy + 44, Math.max(6, w - 3), 22); bx += w; });
    if (!r.t) { x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(212, cy + 52, BW, 6); }
    T(fmt(r.t), 1020, cy + 14, '700 64px ' + M, r.t ? '#f3f3f3' : '#6f6f78', 'right');
  });
  if (!n) T('Учасників не обрано', 60, y + 66, '500 30px ' + Sn, '#a0a0a8');
  y = y + 70 + Math.max(1, n) * 170;
  if (multi) { var lx = 60; d.sess.forEach(function (s2, i) { x.fillStyle = SCOL[i % 6]; x.fillRect(lx, y - 24, 22, 22); T(s2, lx + 32, y - 4, '500 26px ' + Sn, '#a0a0a8'); lx += 60 + x.measureText(s2).width; }); y += 30; }
  y += 40; T('ГУМА І ПАЛИВО', 60, y, '800 34px ' + F, '#f50a0b');
  var total = (+e.tiresReady || 0) + c.mounted;
  [[fmt(c.ready) + (total > 0 ? ' / ' + fmt(total) : ''), 'ГУМА ЗАЛИШОК, ШТ'], [fmt(c.fuelUsed) + (c.fuelTotal > 0 ? ' / ' + fmt(c.fuelTotal) : '') + ' л', 'ПАЛИВО ВИКОРИСТАНО, Л']].forEach(function (t, i) { var bx = 60 + i * 498; box(bx, y + 28, 462, 150); T(t[0], bx + 28, y + 112, '700 62px ' + M, '#f3f3f3'); T(t[1], bx + 28, y + 156, '700 24px ' + F, '#a0a0a8'); });
  T(dm(dayStr(Date.now())) + '.' + dayStr(Date.now()).slice(0, 4) + '  ·  Racing Art', 60, H - 34, '500 24px ' + Sn, '#6f6f78');
}
function makePdf(jpg, w, h) {
  var enc = new TextEncoder(), parts = [], off = 0, offs = [], i;
  function add(u) { parts.push(u); off += u.length; }
  function st(s) { add(enc.encode(s)); }
  function obj(n, b) { offs[n] = off; st(n + ' 0 obj\n' + b + '\nendobj\n'); }
  st('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  var iw = 535, ih = iw * h / w, iy = 842 - 30 - ih;
  obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>');
  offs[4] = off; st('4 0 obj\n<</Type/XObject/Subtype/Image/Width ' + w + '/Height ' + h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + jpg.length + '>>\nstream\n'); add(jpg); st('\nendstream\nendobj\n');
  var cs = 'q ' + iw + ' 0 0 ' + ih.toFixed(2) + ' 30 ' + iy.toFixed(2) + ' cm /Im0 Do Q';
  obj(5, '<</Length ' + cs.length + '>>\nstream\n' + cs + '\nendstream');
  var xr = off; st('xref\n0 6\n0000000000 65535 f \n');
  for (i = 1; i <= 5; i++) st(('0000000000' + offs[i]).slice(-10) + ' 00000 n \n');
  st('trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n' + xr + '\n%%EOF');
  var out = new Uint8Array(off), p = 0; parts.forEach(function (u) { out.set(u, p); p += u.length; });
  return out;
}
/* ---------- шторка запису ---------- */
function pilotNames() { var n = active().map(function (p) { return p.name; }); L().forEach(function (x) { if (x.pilot && x.t !== 'clip' && x.t !== 'run' && n.indexOf(x.pilot) < 0 && !S.pilots.some(function (p) { return p.name === x.pilot; })) n.push(x.pilot); }); return n; }
function snapF() { var a = $('xa'), b = $('xn'), t = $('tn'); CW.snap(ui.f); if (a) ui.f.amt = a.value; if (b) ui.f.note = b.value; if (t) ui.f.tnote = t.value; }
function stepper(unit, step) { return '<div class="stp"><button data-act="fQty" data-v="-' + step + '" aria-label="Менше">−</button><div class="n"><span>' + fmt(ui.f.qty) + '</span><small>' + unit + '</small></div><button data-act="fQty" data-v="' + step + '" aria-label="Більше">+</button></div>'; }
function chipsQ(vals) { return '<div class="chips">' + vals.map(function (v) { return '<button data-act="fSet" data-v="' + v + '"' + (ui.f.qty === v ? ' class="on"' : '') + '>' + v + '</button>'; }).join('') + '</div>'; }
function shHead(t) { return '<div class="shh"><h4>' + t + '</h4><button class="back" data-act="shMenu">← Назад</button></div>'; }
function shRender() {
  var k = ui.sh, f = ui.f, c = calc(), h = '<div class="grab"></div>', sh = $('sheet');
  if (!k) return;
  if (k === 'menu') {
    var ic = function (d) { return '<svg viewBox="0 0 24 24">' + d + '</svg>'; };
    h += '<div class="kl">Що записати</div><div class="tiles">' +
      '<button class="tile" data-act="shGo" data-v="tire">' + ic(ICON.tire) + 'Гума<small>заміна · шиномонтаж</small></button>' +
      '<button class="tile" data-act="shGo" data-v="fuel">' + ic(ICON.fuel) + 'Паливо<small>' + (c.cm ? 'каністри' : 'бочка · каністри') + '</small></button>' +
      '<button class="tile" data-act="shGo" data-v="cash">' + ic(ICON.cash) + 'Витрата<small>готівка · безнал</small></button>' +
      '<button class="tile" data-act="shGo" data-v="time">' + ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>') + 'Час<small>секундомір сесії</small></button>' +
      (CW.on() ? '<button class="tile wide" data-act="shGo" data-v="crew">' + ic(ICON.pil) + 'Хто був<small>команда · години · виплати</small></button>' : '') + '</div>';
  } else if (k === 'tire') {
    h += shHead('Гума') + '<div class="segn"><button data-act="fMode" data-v="rep"' + (f.mode === 'rep' ? ' class="on"' : '') + '>Заміна</button><button data-act="fMode" data-v="mnt"' + (f.mode === 'mnt' ? ' class="on"' : '') + '>Шиномонтаж</button></div>';
    if (f.mode === 'rep') {
      var pn = pilotNames();
      h += (pn.length ? '<div class="pk">' + pn.map(function (n) { var p = null; S.pilots.forEach(function (x) { if (x.name === n) p = x; }); return '<button data-act="fPilot" data-v="' + esc(n) + '"' + (f.pilot === n ? ' class="on"' : '') + '>' + pav(p || n) + esc(n) + '</button>'; }).join('') + '</div>' : '<div class="empty">Обери учасників у налаштуваннях або додай пілотів у «Команда».</div>') +
        (sessionsFor().length > 1 ? '<div class="segn">' + sessionsFor().map(function (s) { return '<button data-act="fSes" data-v="' + esc(s) + '"' + (f.ses === s ? ' class="on"' : '') + '>' + esc(s) + '</button>'; }).join('') + '</div>' : '') + stepper('шт', 1) + chipsQ([1, 2, 4, 8]) +
        '<button class="go" data-act="doRep">Записати заміну</button>';
    } else h += stepper('шт', 1) + chipsQ([2, 4, 8, 16]) + '<button class="go" data-act="doMnt">Додати в готову</button>';
    h += '<div class="hint">Готова зараз: ' + fmt(c.ready) + ' шт</div>';
  } else if (k === 'fuel') {
    if (c.cm) {
      h += shHead('Паливо · каністри');
      h += c.cans.length ? '<div class="pk pkc">' + c.cans.map(function (l, i) { return '<button data-act="fCan" data-v="' + (i + 1) + '"' + (f.can === i + 1 ? ' class="on"' : '') + '><span class="am" style="font-size:15px;color:var(--txt)">№' + (i + 1) + '</span>' + fmt(l) + ' л</button>'; }).join('') + '</div>' : '<div class="empty">Каністр ще немає. Додай першу.</div>';
      h += stepper('л', 5) + chipsQ([5, 10, 15, S.cap]) + '<div class="f2"><button class="go" data-act="doCanUse">Використано</button><button class="go s" data-act="doCanFill">Долили</button></div><button class="go s" data-act="doCanNew">Нова каністра · ' + fmt(S.cap) + ' л</button>';
    } else {
      h += shHead('Паливо') + '<div class="segn"><button data-act="fMode" data-v="fb"' + (f.mode === 'fb' ? ' class="on"' : '') + '>У бочку</button><button data-act="fMode" data-v="fc"' + (f.mode === 'fc' ? ' class="on"' : '') + '>В каністру</button></div>' + stepper('л', 10) +
        (f.mode === 'fb' ? chipsQ([50, 100, 200]) + '<button class="go" data-act="doBarrel">Додати в бочку</button>' : chipsQ([10, S.cap, 30, 50]) + '<button class="go" data-act="doCanister">Записати каністру</button>') + '<div class="hint">У бочці: ' + fmt(c.left) + ' л</div>';
    }
  } else if (k === 'cash') {
    var cats = S.cats.slice(); Object.keys(c.byCat).forEach(function (z) { if (cats.indexOf(z) < 0) cats.push(z); });
    h += shHead('Витрата') + '<div class="chips">' + cats.map(function (z) { return '<button class="ch' + (f.cat === z ? ' on' : '') + '" data-act="fCat" data-v="' + esc(z) + '">' + esc(z) + '</button>'; }).join('') + '</div>' +
      '<label>Сума, ₴<input id="xa" type="number" inputmode="decimal" placeholder="0" value="' + esc(f.amt || '') + '" style="font:700 30px var(--mono)"></label>' +
      '<div class="segn"><button data-act="fPay" data-v="cash"' + (f.pay === 'cash' ? ' class="on"' : '') + '>Готівка</button><button data-act="fPay" data-v="card"' + (f.pay === 'card' ? ' class="on"' : '') + '>Безнал</button></div>' +
      '<label>Коментар<input id="xn" type="text" placeholder="за що" value="' + esc(f.note || '') + '"></label>' + CW.chargeForm(f) + '<button class="go" data-act="doExp">Додати витрату</button>';
  } else if (k === 'crew') {
    h += CW.sheet();
  } else if (k === 'udl') {
    h += EX.sheet();
  } else if (k === 'time') {
    var t = S.timer;
    h += shHead('Час сесії') + '<div class="timer' + (t.run ? ' live' : '') + '" id="tmd">' + dfmt(elapsed()) + '</div><div class="hint" style="text-align:center">' + (t.run ? 'іде запис часу' : elapsed() ? 'на паузі' : 'натисни «Старт», коли почалось тренування') + '</div>' +
      '<label>Нотатка до запису<input id="tn" placeholder="напр. ранкова сесія" value="' + esc(f.tnote || '') + '"></label>' +
      '<div class="f2"><button class="go" data-act="tmGo">' + (t.run ? 'Пауза' : elapsed() ? 'Продовжити' : 'Старт') + '</button><button class="go s" data-act="tmReset">Скинути</button></div><button class="go s" data-act="tmSave">Зберегти час у журнал</button>' +
      '<div class="hint">Збережено в журнал: ' + dfmt(c.timeSaved) + ' · записів: ' + c.tms.length + '</div>';
  }
  sh.innerHTML = h; hydrate();
}
function shOpen(k) {
  snapF(); var f = ui.f, names = pilotNames();
  if (ui.sh !== k) {
    if (k === 'tire') { f.mode = 'rep'; f.qty = 2; }
    if (k === 'fuel') { f.mode = 'fc'; f.qty = 10; f.can = 1; }
    if (k === 'cash') { f.amt = ''; f.note = ''; f.chg = false; f.chgP = []; f.chgTo = ''; }
    if (k === 'time') f.tnote = '';
    if (k === 'crew') CW.reset();
  }
  if (!f.pilot || names.indexOf(f.pilot) < 0) f.pilot = names[0] || '';
  if (!f.ses || sessionsFor().indexOf(f.ses) < 0) f.ses = sessionsFor()[0];
  if (!f.cat) f.cat = S.cats[0]; if (!f.pay) f.pay = 'cash';
  ui.sh = k; shRender(); $('toast').classList.remove('show'); tUndo = null;
  $('sheet').classList.add('on'); $('shade').classList.add('on'); $('fab').classList.add('open');
}
function shClose() { ui.sh = null; var s = $('sheet'); if (s) { s.classList.remove('on'); $('shade').classList.remove('on'); $('fab').classList.remove('open'); } }
function refresh() { render(); if (ui.sh) { snapF(); shRender(); } }
function qtyChips(id, vals, def) {
  return '<div class="chips">' + vals.map(function (v) { return '<button data-act="qv" data-t="' + id + '" data-v="' + v + '"' + (v === def ? ' class="on"' : '') + '>' + v + '</button>'; }).join('') + '</div>';
}
function opts(arr, sel, getV, getL) { return arr.map(function (x) { var v = getV(x); return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(getL(x)) + '</option>'; }).join(''); }
function seg(act, cur, items) { return '<div class="seg">' + items.map(function (i) { return '<button data-act="' + act + '" data-v="' + i[0] + '"' + (cur === i[0] ? ' class="on"' : '') + '>' + i[1] + '</button>'; }).join('') + '</div>'; }
function carCard(c) {
  var sp = c.spec || {}, line = [sp.engine, sp.power ? sp.power + ' к.с.' : ''].filter(Boolean).join(' · ');
  return '<button class="car" data-act="viewCar" data-id="' + c.id + '">' + thumb(c) + '<span class="ci"><b>' + esc(c.name) + (c.plate ? ' <em>' + esc(c.plate) + '</em>' : '') + '</b>' +
    '<span class="tm"><span class="tag">' + esc(c.season || '—') + '</span><span class="tag">' + purposeRu(c.purpose) + '</span></span>' +
    '<span class="tm">' + (line ? esc(line) : 'характеристики не вказані') + '</span></span><span class="chev">›</span></button>';
}
function carView(c) {
  var o = pilotById(c.pilotId), sp = c.spec || {}, rows = SPEC.filter(function (f) { return sp[f[0]]; }).map(function (f) { return '<div class="sr"><span>' + f[1] + '</span><b>' + esc(sp[f[0]]) + (f[0] === 'power' && /^\d+$/.test(String(sp[f[0]]).trim()) ? ' к.с.' : '') + '</b></div>'; }).join('');
  var ph = c.photos.length ? '<div class="strip">' + c.photos.map(function (pid) { return '<button class="th" data-act="viewPhoto" data-pid="' + pid + '" data-id="' + c.id + '" aria-label="Фото">' + CAR_SVG + '</button>'; }).join('') + '</div>' : '';
  return '<button class="back" data-act="cancel">← ' + (o ? esc(o.name) : 'Команда') + '</button>' +
    '<div class="cd rel"><button class="pen" data-act="editCar" data-id="' + c.id + '" aria-label="Редагувати авто">' + PEN + '</button>' +
    '<div class="cvn">' + esc(c.name) + (c.plate ? '<em>' + esc(c.plate) + '</em>' : '') + '</div><div class="tm"><span class="tag">' + esc(c.season || '—') + '</span><span class="tag">' + purposeRu(c.purpose) + '</span></div>' +
    (c.desc ? '<div class="cdesc">' + esc(c.desc) + '</div>' : '') + ph + '</div>' +
    '<div class="cd"><div class="kl">Специфікація</div>' + (rows || '<div class="empty">Характеристики ще не заповнені. Натисни олівець угорі.</div>') +
    ((c.parts || []).length ? '<div class="kl" style="margin-top:6px">Тюнінг і запчастини</div><div class="chips pt2">' + c.parts.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
    (c.notes ? '<div class="kl" style="margin-top:6px">Нотатки</div><div class="cdesc">' + esc(c.notes) + '</div>' : '') + '</div>';
}
function avatar(p, cls) { return '<div class="av ' + (cls || '') + '"' + (p && p.photo ? ' data-pid="' + p.photo + '"' : '') + ' id="' + (cls === 'lg' ? 'pav' : '') + '">' + USER_SVG + '</div>'; }
function stripHtml(photos, carId) {
  return photos.map(function (pid) { return '<button class="th" data-act="viewPhoto" data-pid="' + pid + '" data-id="' + carId + '" aria-label="Фото">' + CAR_SVG + '</button>'; }).join('') +
    '<button class="add" data-act="addPhoto" aria-label="Додати фото">+</button>';
}
var IG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>', ADDCAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15v-3l2-5h9l3 5h1a2 2 0 012 2v1"/><circle cx="7" cy="16" r="2"/><circle cx="15.5" cy="16" r="2"/><path d="M19 3v6M16 6h6"/></svg>';
function udlMe(p) { var h = p.udl && (S.udlHist || {})[p.udl], c = h && h.champs && h.champs.filter(function (x) { return x.ok && x.pos; })[0]; return c ? { place: c.pos, sum: c.total, champ: c.name } : null; }
function igUrl(v) { v = String(v || '').trim(); if (!v) return ''; if (/^https?:/i.test(v)) return v; return 'https://instagram.com/' + v.replace(/^@/, '').replace(/^instagram\.com\//i, ''); }
function wcard(p, i, big) {
  var e = ev(), car = carOf(p, e), on = isIn(p, e), c = calc(), a = sum(c.rep.filter(function (x) { return x.pilot === p.name; }), function (x) { return x.qty; }), me = udlMe(p);
  var tag = big ? 'div' : 'button';
  return '<' + tag + ' class="wc' + (big ? ' big' : '') + (on ? '' : ' off') + '" style="--i:' + i + (big || ui.wFrom === p.id ? ';view-transition-name:wcard' : '') + '"' + (big ? '' : ' data-act="pOpen" data-id="' + p.id + '"') + '>' +
    '<span class="wph"' + (p.photo ? ' data-pid="' + p.photo + '"' : '') + '></span>' +
    '<span class="wtop"><span class="wnm">' + esc(p.name) + '</span>' + (p.num ? '<span class="wnum">#' + esc(p.num) + '</span>' : '') + (!big && me ? '<span class="wrk">P' + me.place + '</span>' : '') + '</span>' +
    '<span class="wsub">' + esc(car ? car.name : 'авто не обране') + (on ? '' : ' · не їде') + '</span>' +
    (big ? '<span class="wact"><button class="wbtn rk" data-act="hist" data-id="' + p.id + '">' + (me ? 'Рейтинг · P' + me.place : 'Рейтинг') + '</button>' +
      (p.ig ? '<button class="wbtn ic" data-act="ig" data-id="' + p.id + '" aria-label="Instagram">' + IG_SVG + '</button>' : '') +
      '<button class="wbtn ic" data-act="newCar" data-id="' + p.id + '" aria-label="Додати авто">' + ADDCAR_SVG + '</button>' +
      '<button class="wbtn ic" data-act="editPilot" data-id="' + p.id + '" aria-label="Редагувати пілота">' + PEN + '</button></span>' : '') +
    '' +
    '<img class="wlg" src="logo.jpg" alt="">' + '</' + tag + '>';
}
function walOrder() { var e = ev(); return S.pilots.filter(function (p) { return isIn(p, e); }).concat(S.pilots.filter(function (p) { return !isIn(p, e); })); }
function vWallet(c) {
  var n = S.pilots.length;
  return '<div class="rw"><span class="kl">Команда · ' + n + '</span><button class="ch" data-act="newPilot">+ Пілот</button></div><div class="wal' + (ui.wRet ? ' ret' : '') + '" style="--n:' + n + '">' +
    walOrder().map(function (p, i) { return wcard(p, i, false); }).join('') + '</div>';
}
function vPil() {
  var c = calc(), all = S.log.filter(function (x) { return x.t === 'tire_replace'; });
  var ed = ui.edit;
  if (ed && ed.k === 'pilot') {
    var p = ed.id ? pilotById(ed.id) : { name: '', num: '', notes: '', photo: ed.pend || '' };
    return '<div class="cd sec"><h4>' + (ed.id ? 'Пілот' : 'Новий пілот') + '</h4>' +
      '<div class="avr">' + avatar(p, 'lg') + '<div class="avt"><button class="btn s" data-act="addPPhoto">Фото профілю</button><div class="tm">Фото пілота для профілю</div></div></div>' +
      '<input type="file" id="ppf" accept="image/*" hidden>' +
      '<div class="f2"><label>Імʼя<input id="pn" value="' + esc(p.name) + '"></label><label>Номер<input id="pu" value="' + esc(p.num) + '"></label></div>' +
      '<label>Профіль Instagram<input id="pg" inputmode="url" placeholder="https://instagram.com/… або @нік" value="' + esc(p.ig || '') + '"></label>' +
      '<label>Профіль на udl.com.ua<input id="pl" inputmode="url" placeholder="https://udl.com.ua/drivers/…" value="' + esc(p.udl ? 'https://udl.com.ua/drivers/' + p.udl : '') + '"></label>' +
      '<label>Нотатки<textarea id="po" rows="2">' + esc(p.notes) + '</textarea></label><button class="btn" data-act="savePilot">Зберегти</button>' +
      (ed.id ? '<button class="btn d" data-act="delPilot" data-id="' + ed.id + '">Видалити пілота</button>' : '') + '<button class="btn s" data-act="cancel">Скасувати</button></div>';
  }
  if (ed && ed.k === 'car') {
    var q = ed.id ? carById(ed.id) : { name: '', plate: '', desc: '', spec: {}, parts: [], notes: '', season: String(new Date().getFullYear()), purpose: isTrain() ? 'train' : 'comp', photos: ed.pend || [] };
    var owner = pilotById(ed.id ? q.pilotId : ed.pilotId), sp = q.spec || {};
    var strip = '<div class="cd"><div class="rw"><span class="kl">Фото авто</span><span class="tm" id="pcnt">' + q.photos.length + '</span></div><div class="strip" id="pstrip">' + stripHtml(q.photos, ed.id || '') + '</div></div>';
    return '<div class="cd sec"><h4>' + (ed.id ? 'Авто' : 'Нове авто') + (owner ? ' · ' + esc(owner.name) : '') + '</h4><label>Марка й модель<input id="cn" value="' + esc(q.name) + '"></label>' +
      '<div class="f2"><label>Сезон<input id="cy" value="' + esc(q.season) + '" inputmode="numeric"></label><label>Призначення<select id="cu2"><option value="comp"' + (q.purpose === 'comp' ? ' selected' : '') + '>Змагання</option><option value="train"' + (q.purpose === 'train' ? ' selected' : '') + '>Тренування</option></select></label></div>' +
      '<label>Номер<input id="cp" value="' + esc(q.plate) + '"></label>' +
      '<label>Опис<textarea id="cd2" rows="3" placeholder="Коротко про авто: стан, історія, особливості">' + esc(q.desc) + '</textarea></label></div>' + strip +
      '<div class="cd sec"><div class="kl kh">Специфікація</div>' +
      SPEC.map(function (f) { return '<label>' + f[1] + '<input id="sp_' + f[0] + '" value="' + esc(sp[f[0]] || '') + '"' + (f[2] ? ' placeholder="' + esc(f[2]) + '"' : '') + '></label>'; }).join('') +
      '<label>Тюнінг і запчастини (через кому)<input id="cr" value="' + esc((q.parts || []).join(', ')) + '"></label><label>Нотатки<textarea id="co" rows="2">' + esc(q.notes) + '</textarea></label></div>' +
      '<button class="btn" data-act="saveCar">Зберегти</button>' + (ed.id ? '<button class="btn d" data-act="delCar" data-id="' + ed.id + '">Видалити авто</button>' : '') + '<button class="btn s" data-act="cancel">Скасувати</button>' +
      '<input type="file" id="pf" accept="image/*" hidden>';
  }
  if (ed && ed.k === 'carView') { var cvv = carById(ed.id); if (cvv) return carView(cvv); ui.edit = null; }
  if (!S.pilots.length) return '<h4>Пілоти</h4><button class="btn s" data-act="newPilot">+ Пілот</button><div class="empty">Пілотів ще немає.</div>';
  if (!ui.pOpen) return vWallet(c);
  var sel = pilotById(ui.pSel) || S.pilots[0]; ui.pSel = sel.id;
  var chips = '<div class="pchips">' + S.pilots.map(function (p) { return '<button class="ch' + (p.id === sel.id ? ' on' : '') + '" data-act="selPilot" data-id="' + p.id + '">' + esc(p.name) + '</button>'; }).join('') + '<button class="ch" data-act="newPilot">+ Пілот</button></div>';
  var a = sum(c.rep.filter(function (x) { return x.pilot === sel.name; }), function (x) { return x.qty; }), b = sum(all.filter(function (x) { return x.pilot === sel.name; }), function (x) { return x.qty; });
  var cs = carsOf(sel);
  var orphans = S.cars.filter(function (x) { return !pilotById(x.pilotId); });
  return '<button class="back wb" data-act="pClose">← Команда</button><div id="pcard" class="pcard">' + wcard(sel, 0, true) +
    '<div class="cd"><div class="kl">Авто · ' + cs.length + '</div>' + (sel.notes ? '<div class="tm">' + esc(sel.notes) + '</div>' : '') +
    (cs.length ? cs.map(carCard).join('') : '<div class="empty">Авто ще немає. Додайте кнопкою з машинкою на картці.</div>') + '</div>' +
    '<div class="cd" id="pcomp">' + compCard(sel) + '</div>' +
    '<div class="dots">' + S.pilots.map(function (p) { return '<i' + (p.id === sel.id ? ' class="on"' : '') + '></i>'; }).join('') + '</div></div>' +
    (orphans.length ? '<div class="cd"><div class="kl">Авто без пілота</div>' + orphans.map(carCard).join('') + '</div>' : '');
}

/* ---------- chat ---------- */
function findPilot(t) {
  t = t.toLowerCase(); var best = null;
  S.pilots.forEach(function (p) { var n = p.name.toLowerCase(), st = n.slice(0, Math.max(3, n.length - 1)); if (t.indexOf(st) >= 0 && (!best || n.length > best.name.length)) best = p; });
  return best;
}
function sesOf(t) { if (/топ\s*32|top\s*32|топ/i.test(t)) return 'TOP32'; if (/квал/i.test(t)) return 'Квала'; if (/трен/i.test(t)) return 'Треня'; return ''; }
function nums(t) { return (t.match(/\d+[.,]?\d*/g) || []).map(num); }
var ALIAS = { 'бенз': 'Паливо', 'пальн': 'Паливо', 'заправ': 'Паливо', 'шиномонтаж': 'Шиномонтаж', 'їжа': 'Їжа', 'їж': 'Їжа', 'обід': 'Їжа', 'кава': 'Їжа', 'вода': 'Вода+Напої', 'напо': 'Вода+Напої', 'готель': 'Готель', 'ночів': 'Готель', 'запчаст': 'Запчастини', 'епіцентр': 'Епіцентр' };
function catOf(first) {
  var f = first.toLowerCase(), k, i;
  for (k in ALIAS) if (f.indexOf(k) === 0) return ALIAS[k];
  for (i = 0; i < S.cats.length; i++) if (S.cats[i].toLowerCase().slice(0, 4) === f.slice(0, 4)) return S.cats[i];
  return '';
}
function report() {
  var c = calc(), lines = [], top = null, m = {};
  c.rep.forEach(function (x) { m[x.pilot] = (m[x.pilot] || 0) + (+x.qty || 0); });
  Object.keys(m).forEach(function (k) { if (!top || m[k] > m[top]) top = k; });
  lines.push('<div class="ok">' + fmt(c.replaced) + ' шт замінено' + (top ? ' · найбільше ' + esc(top) + ', ' + fmt(m[top]) + ' шт' : '') + '</div>');
  lines.push('<div class="ok">' + fmtH(c.spent) + (c.budget ? ' · ' + Math.round(c.spent / c.budget * 100) + '% бюджету' : '') + '</div>');
  lines.push('<div class="nt">готова гума: ' + fmt(c.ready) + ' шт · ' + (c.cm ? 'у каністрах' : 'у бочці') + ': ' + fmt(c.fuelNow) + ' л</div>');
  return lines;
}
function tbl(name) { return '<div class="nt" style="color:var(--blu)">→ Таблиця · ' + name + '</div>'; }
function okl(a, b) { return '<div class="ok"><i>✓</i>' + a + (b ? ' <em>· ' + b + '</em>' : '') + '</div>'; }
function chatDo(text) {
  var t = text.trim(), lo = t.toLowerCase(), n = nums(t), p, e = ev(), c, i;
  if (/^(звіт|підсумок|статус)/.test(lo)) return report();
  if (/^авто\s/.test(lo)) {
    p = findPilot(lo.slice(4).split(':')[0]);
    if (!p) return ['<div class="ok">Не знайшов пілота. Приклад: авто Антона: BMW E36 тренування 2026</div>'];
    var body = t.indexOf(':') >= 0 ? t.slice(t.indexOf(':') + 1) : t.replace(/^авто\s+\S+\s*/i, '');
    var yr = (body.match(/\b20\d\d\b/) || [''])[0];
    var pur = /тренув/i.test(body) ? 'train' : 'comp';
    var name = body.replace(/шини?\s*\d{3}\s*\/\s*\d{2}\s*R\s*\d{2}/i, '').replace(yr, '').replace(/тренування|змагання/ig, '').replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!name) return ['<div class="ok">Вкажи марку й модель авто.</div>'];
    var car = { id: uid('c'), pilotId: p.id, name: name, plate: '', desc: '', spec: {}, parts: [], notes: '', season: yr || String(new Date().getFullYear()), purpose: pur, photos: [] };
    S.cars.push(car); save(); enqCar(car); enqPilot(p);
    return [okl('Авто додано', esc(p.name) + ' · ' + esc(name)), tbl('Авто')];
  }
  if (/^пілот\s/.test(lo)) {
    var nm = t.replace(/^пілот\s+/i, '').split(/[,;]| номер| №| #/i)[0].trim();
    if (!nm) return ['<div class="ok">Вкажи імʼя пілота.</div>'];
    p = null; S.pilots.forEach(function (x) { if (x.name.toLowerCase() === nm.toLowerCase()) p = x; });
    if (!p) { p = { id: uid('p'), name: nm, num: '', carId: '', notes: '' }; S.pilots.push(p); addToEvent(p); }
    var mn = t.match(/(?:номер|№|#)\s*(\d+)/i); if (mn) p.num = mn[1];
    save(); enqPilot(p); return [okl('Профіль', esc(p.name) + (p.num ? ' · #' + esc(p.num) : '')), tbl('Пілоти')];
  }
  if (/замін/.test(lo)) {
    p = findPilot(lo); if (!p) return ['<div class="ok">Не знайшов пілота.</div>'];
    if (!(n[0] > 0)) return ['<div class="ok">Вкажи кількість. Приклад: Антон замінив 2 на квалу</div>'];
    var ses = isTrain() ? 'Треня' : (sesOf(lo) || S.sessions[0]);
    addLog({ t: 'tire_replace', pilot: p.name, ses: ses, qty: n[0] }, true); c = calc();
    return [okl(esc(p.name) + ' · ' + esc(ses), fmt(n[0]) + ' шт'), '<div class="nt">готова гума: ' + fmt(c.ready) + ' шт</div>', tbl('Гума')];
  }
  if (/^(змонтува|монтаж)/.test(lo)) {
    if (!(n[0] > 0)) return ['<div class="ok">Вкажи кількість.</div>'];
    addLog({ t: 'tire_mount', qty: n[0], note: 'шиномонтаж' }, true); c = calc();
    return [okl('Шиномонтаж', '+' + fmt(n[0]) + ' шт'), '<div class="nt">готова гума: ' + fmt(c.ready) + ' шт</div>', tbl('Гума')];
  }
  if (/бочк/.test(lo)) {
    if (!(n[0] > 0)) return ['<div class="ok">Вкажи літри.</div>'];
    addLog({ t: 'fuel_barrel', l: n[0] }, true); c = calc();
    return [okl('У бочку', '+' + fmt(n[0]) + ' л'), '<div class="nt">у бочці: ' + fmt(c.left) + ' л</div>', tbl('Паливо')];
  }
  if (/каністр/.test(lo)) {
    c = calc();
    if (c.cm) {
      if (/нов|додал.*каністр|каністр\w*\s+\d+\s*л/.test(lo) && !/\d+\s+(залил|використ|взяли|долил|додал)/.test(lo)) {
        var l0 = n[0] > 0 ? n[0] : S.cap; addLog({ t: 'can_new', l: l0 }, true);
        return [okl('Нова каністра', '+' + fmt(l0) + ' л'), tbl('Паливо')];
      }
      var cn = n[0], lt = n[1];
      if (!(cn > 0) || !(lt > 0)) return ['<div class="ok">Приклад: каністра 3 залили 10л</div>'];
      if (c.cans[cn - 1] == null) return ['<div class="ok">Каністри №' + cn + ' немає.</div>'];
      var fill = /долил|додал/.test(lo);
      addLog({ t: fill ? 'can_fill' : 'can_use', n: cn, l: lt }, true); c = calc();
      return [okl('Каністра ' + cn, (fill ? '+' : '−') + fmt(lt) + ' л'), '<div class="nt">у каністрах: ' + fmt(c.canTotal) + ' л</div>', tbl('Паливо')];
    }
    if (!(n[0] > 0)) return ['<div class="ok">Вкажи літри.</div>'];
    addLog({ t: 'fuel_canister', l: n[0], qty: 1 }, true); c = calc();
    return [okl('Каністра з бочки', fmt(n[0]) + ' л'), '<div class="nt">у бочці: ' + fmt(c.left) + ' л</div>', tbl('Паливо')];
  }
  var first = lo.split(/\s+/)[0], cat = catOf(first);
  var amt = n.length ? n[0] : 0;
  if (cat && amt > 0) {
    var pay = /безнал|карт/.test(lo) ? 'card' : /гот|кеш|нал/.test(lo) ? 'cash' : ui.pay;
    var note = t.replace(/^\S+\s*/, '').replace(/\d+[.,]?\d*/, '').replace(/безнал[а-яіїєґ]*|карт[а-яіїєґ]*|готівк[а-яіїєґ]*|гот(?![а-яіїєґ])|кеш/ig, '').replace(/\s+/g, ' ').trim();
    addLog({ t: 'expense', cat: cat, amt: amt, pay: pay, note: note }, true); c = calc();
    return [okl(esc(cat), fmtH(amt) + ' (' + (pay === 'cash' ? 'гот' : 'безнал') + ')'), c.budget ? '<div class="nt">залишок бюджету: ' + fmtH(c.budget - c.spent) + '</div>' : '', tbl('Витрати')];
  }
  return ['<div class="ok">Не зрозумів. Приклади: «Антон замінив 2 на квалу», «їжа 850 готівка», «каністра 3 залили 10л», «авто Антона: BMW E36 тренування 2026», «звіт по етапу»</div>'];
}
/* ---------- settings ---------- */
var tmIv = null;
function pad2(n) { return ('0' + n).slice(-2); }
function dfmt(ms) { var s = Math.floor((+ms || 0) / 1000), h = Math.floor(s / 3600); return h + ':' + pad2(Math.floor(s % 3600 / 60)) + ':' + pad2(s % 60); }
function elapsed() { var t = S.timer; return t.acc + (t.run ? Date.now() - t.start : 0); }
function tTick() { var cv = $('rcv'); if (cv && S.timer.run) paintReport(cv, 540); var d = $('tmd'), h = $('hclk'); if (d) d.textContent = dfmt(elapsed()); if (h && elapsed()) h.firstChild.nodeValue = dfmt(elapsed()); if (!d && !h && !S.timer.run) { clearInterval(tmIv); tmIv = null; } }
function tmLoop() { clearInterval(tmIv); tmIv = null; if (S.timer.run) tmIv = setInterval(tTick, 500); }
function syncBody() {
  var sy = S.sync, st = !sy.url ? 'не підключено' : sy.err ? 'помилка: ' + esc(sy.err) : sy.queue.length ? 'у черзі ' + sy.queue.length : 'синхронізовано' + (sy.last ? ' · ' + hhmm(sy.last) : '');
  return '<div class="rw"><span class="kl">Google Таблиця</span><span class="am ' + (sy.err ? 'r' : sy.queue.length ? '' : 'g') + '">' + st + '</span></div>' +
    '<label>Адреса скрипта (Web app URL)<input id="sy" type="url" value="' + esc(sy.url) + '" placeholder="https://script.google.com/macros/s/…/exec"></label>' +
    '<label>Ключ (необовʼязково)<input id="st" type="text" value="' + esc(sy.token) + '"></label>' +
    '<div class="f2"><button class="btn s' + (sy.auto ? ' on' : '') + '" data-act="syAuto">Авто: ' + (sy.auto ? 'увімк' : 'вимк') + '</button><button class="btn s" data-act="sySave">Зберегти</button></div>' +
    '<div class="f2"><button class="btn" data-act="syNow">Синхронізувати</button><button class="btn s" data-act="syAll">Все заново</button></div>' +
    '<div class="tm">Записи йдуть у чергу й самі відправляються, коли є інтернет. «Все заново» ставить у чергу всі події, пілотів, авто й записи.</div>';
}
function sc(title, inner, right) { return '<div class="cd sec"><div class="rw"><span class="kl kh">' + title + '</span>' + (right || '') + '</div>' + inner + '</div>'; }
var PEN = '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>';
var BIN = '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6"/></svg>';
function partBlock(e, tr) {
  var ps = S.pilots, rows = ps.length ? ps.map(function (p) {
    var on = isIn(p, e), cs = carsOf(p), cur = carOf(p, e);
    var sel = !on ? '' : cs.length ? '<select data-car-of="' + p.id + '" aria-label="Авто ' + esc(p.name) + '">' + cs.map(function (c) { return '<option value="' + c.id + '"' + (cur && cur.id === c.id ? ' selected' : '') + '>' + esc(c.name) + ' · ' + purposeRu(c.purpose) + '</option>'; }).join('') + '</select>' : '<span class="tm">Авто ще не додано. <button class="lk" data-act="goPilot" data-id="' + p.id + '">Додати авто →</button></span>';
    return '<div class="prt' + (on ? ' on' : '') + '"><button class="pt" data-act="partTog" data-id="' + p.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + pav(p) + '<b>' + esc(p.name) + '</b><i class="ck"></i></button>' + sel + '</div>';
  }).join('') : '<div class="empty">Спочатку додай пілотів у вкладці «Команда».</div>';
  return '<div class="tm">' + (tr ? 'Хто їде на тренування' : 'Хто їде на змагання') + ': ' + active(e).length + ' з ' + ps.length + '</div>' + rows + (ps.length ? '<div class="f2"><button class="btn s" data-act="partAll">Усі їдуть</button><button class="btn s" data-act="partNone">Нікого</button></div>' : '');
}
/* 0.22: ієрархія налаштувань — група → розділ → поля. Відкрита одна група, щоб список вміщався без прокрутки. */
var SETG = [
  ['ev', 'Подія', 'Лише для поточної події', ['st', 'ev', 'pt', 'tc', 'cf']],
  ['tm', 'Команда', 'Спільне для всіх подій', ['pr', 'sk', 'cu', 'ip']],
  ['vd', 'Відео', 'Запис у Спотері й надсилання', ['sp', 'tg']],
  ['da', 'Дані', 'Таблиця, експорт і бекап', ['da', 'bk']],
  ['ap', 'Додаток', 'Вигляд і версія', ['vw', 'up']]
];
function setKeys(g) { return g[3].filter(function (k) { return k === 'up' ? isNative() : k === 'pr' ? isNative() || CW.on() : true; }); }
function setGrpOf(k) { for (var i = 0; i < SETG.length; i++) if (SETG[i][3].indexOf(k) >= 0) return SETG[i][0]; return SETG[0][0]; }
/* Відкритий розділ має лишатися на екрані: рядок стоїть там, де його натиснули, а прокрутка йде рівно настільки, щоб показати вміст.
   Рахуємо від меж #view: offsetTop дає відступ від body разом із шапкою, і рядок ховався під нею. */
function setShow(k, y) {
  var m = $('view'), h = m.querySelector('.ah[data-v="' + k + '"]'); if (!h) return;
  if (y != null) m.scrollTop += h.getBoundingClientRect().top - y;
  var c = h.parentNode.getBoundingClientRect(), v = m.getBoundingClientRect(), g = m.querySelector('.sgt'), top = c.top - (g ? g.getBoundingClientRect().bottom : v.top) - 4, over = c.bottom - v.bottom + 32;
  var d = top < 0 ? top : over > 0 && h.parentNode.classList.contains('on') ? Math.min(over, top) : 0;
  if (Math.abs(d) > 1) m.scrollBy({ top: d, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function stockSub() { var e = ev(), c = calc(); return fmt(c.ready) + '/' + fmt((+e.tiresReady || 0) + c.mounted) + ' · ' + (e.fuelFmt === 'cans' ? fmt(e.cans0 || 0) + ' кан.' : 'бочка ' + fmt(e.barrel || 0) + ' л'); }
var SI = {
  pr: ['#2a2a30', '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6 1.6 0 3 .5 4 1.4M18 12v9M20.5 14h-3.7a1.4 1.4 0 000 2.8h2.4a1.4 1.4 0 010 2.8H15"/>'],
  st: ['#2a2a30', '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'],
  ev: ['#2a2a30', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'],
  cf: ['#2a2a30', '<path d="M7 20a4 4 0 010-8h9a4 4 0 000-8H8M20 20H11"/><circle cx="5" cy="4" r="1.6"/><circle cx="7" cy="20" r="1.6"/>'],
  pt: ['#2a2a30', '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.5a3 3 0 010 5M18 14c2 .6 3 2.7 3 5"/>'],
  tc: ['#2a2a30', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/>'],
  bk: ['#2a2a30', '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'],
  sk: ['#2a2a30', '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'],
  cu: ['#2a2a30', '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>'],
  da: ['#2a2a30', '<path d="M7 18a4 4 0 01-.5-8 5.5 5.5 0 0110.6-1A4.5 4.5 0 0117 18z"/>'],
  tg: ['#2a2a30', '<path d="M21 4L3 11l6 2 2 7 3-4 5 4z"/><path d="M9 13l12-9"/>'],
  sp: ['#2a2a30', '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3z"/>'],
  up: ['#2a2a30', '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'],
  ip: ['#2a2a30', '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>'],
  vw: ['#2a2a30', '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>']
};
function vSet() {
  var e = ev(), tr = isTrain(e), sy = S.sync, o = ui.setOpen, c = calc();
  var sw = function (act, on) { return '<button class="sw' + (on ? ' on' : '') + '" data-act="' + act + '" aria-pressed="' + (on ? 'true' : 'false') + '"></button>'; };
  var num2 = function (id, label, v) { return '<label>' + label + '<input id="' + id + '" data-as="1" type="number" inputmode="decimal" value="' + (v || v === 0 && id === 'tf' ? v : '') + '"></label>'; };
  var B = {};
  B.st = '<label>Поточний етап<select id="es">' + opts(S.events, S.cur, function (x) { return x.id; }, function (x) { return (x.mode === 'train' ? '🏁 ' : '') + x.name + (x.start ? ' · ' + dm(x.start) : ''); }) + '</select></label><div class="tm">Минулі події лишаються тут: обери, щоб переглянути або доповнити.</div>';
  B.ev = (tr ? '' : '<button class="btn s" data-act="udlOpen">З календаря UDL</button>') + seg('setMode', e.mode, [['comp', 'Змагання'], ['train', 'Тренування']]) +
    (tr ? '<div class="kl">Автодром</div><div class="chips">' + S.venues.map(function (v) { return '<button class="ch' + (e.venue === v ? ' on' : '') + '" data-act="venue" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + '</div><div class="f2"><input id="nv" placeholder="Інший автодром або місто"><button class="btn s" data-act="addVenue">Додати</button></div>' : '') +
    '<label>Назва<input id="en" data-as="1" list="enl" placeholder="Нова подія" value="' + (e.name === NEW ? '' : esc(e.name)) + '"></label><datalist id="enl">' + PRESETS.map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>' +
    '<label>Рейтинг UDL (посилання на таблицю)<input id="eu" data-as="1" inputmode="url" placeholder="https://udl.com.ua/national-rankings?…" value="' + esc(e.udl || '') + '"></label>' +
    num2('eb', 'Бюджет, ₴', e.budget) +
    '<div class="f2"><label>Початок<input id="es1" data-as="1" type="date" value="' + esc(e.start) + '"></label><label>Кінець<input id="ee" data-as="1" type="date" value="' + esc(e.end) + '"></label></div>';
  B.cf = cfgBlock();
  B.pt = partBlock(e, tr);
  B.pr = CW.setBody();
  B.tc = '<div class="kl">Гума на старті</div><div class="f2"><label>Тип<select id="et" data-as="1">' + opts(TIRES, e.tire, function (x) { return x; }, function (x) { return x; }) + '</select></label>' + num2('er', 'На дисках, шт', e.tiresReady) + '</div>' +
    '<div class="kl" style="margin-top:6px">Паливо на старті</div>' + seg('setFuel', e.fuelFmt, [['barrel', 'Бочка + каністри'], ['cans', 'Тільки каністри']]) +
    '<div class="f2">' + num2('c0', 'Каністр, шт', e.cans0) + num2('cap', 'Каністра, л', S.cap) + '</div>' +
    (e.fuelFmt === 'cans' ? '' : num2('el', 'Бочка на старті, л', e.barrel));
  B.sk = '<div class="f3">' + num2('tf', 'Фонд', S.tires.fund) + num2('tb', 'БУ', S.tires.bu) + num2('tw', 'Списано', S.tires.written) + '</div><div class="tm">Гума команди між подіями. Зберігається автоматично.</div>';
  B.cu = S.cats.map(function (z, i) {
      return ui.catEdit === i ? '<div class="crow"><input id="ce" value="' + esc(z) + '" enterkeyhint="done"><button class="ib ok" data-act="catSave" data-i="' + i + '" aria-label="Зберегти">✓</button><button class="ib" data-act="catCancel" aria-label="Скасувати">×</button></div>' :
        '<div class="crow"><span>' + esc(z) + '</span><button class="ib" data-act="catEdit" data-i="' + i + '" aria-label="Редагувати">' + PEN + '</button><button class="ib d" data-act="catDel" data-i="' + i + '" aria-label="Видалити">' + BIN + '</button></div>';
    }).join('') + '<div class="f2"><input id="nc" placeholder="Нова категорія"><button class="btn s" data-act="addCat">Додати</button></div>';
  B.da = syncBody();
  B.bk = EX.body(sw) + '<div class="kl" style="margin-top:6px">Файлом на телефон</div><button class="btn" data-act="xlsx">Завантажити таблицю xlsx</button><button class="btn s" data-act="backup">Зберегти бекап</button>' +
    '<label>Відновити з бекапу<input id="rf" type="file" accept=".json,application/json"></label><div class="tm">Усі дані лежать у телефоні, інтернет потрібен лише для таблиці. Фото в бекап не входять, вони копіюються на Диск через скрипт.</div>';
  B.tg = '<div class="tm">Відео зі Спотера йдуть у гілку групи Telegram. Бот створюється в @BotFather і додається в групу адміном.</div>' +
    '<label>Токен бота<input id="tgk" type="password" autocomplete="off" placeholder="123456789:AA…" value="' + esc(S.tg.token) + '"></label>' +
    '<button class="btn s" data-act="tgSaveTok">Зберегти токен</button>' +
    (S.tg.token ? '<div class="rw"><span>Гілка</span><b>' + esc(S.tg.chat ? (S.tg.title || S.tg.chat) + (S.tg.thread ? ' · гілка ' + S.tg.thread : '') : 'не прив’язана') + '</b></div>' +
      '<button class="btn' + (S.tg.chat ? ' s' : '') + '" data-act="tgBind">' + (ui.tgBinding ? 'Чекаю /spotter у гілці…' : S.tg.chat ? 'Прив’язати іншу гілку' : 'Прив’язати гілку') + '</button>' +
      '<div class="tm">Натисніть і протягом хвилини напишіть <b>/spotter</b> у потрібній гілці (Спотерка).</div>' : '') +
    (S.tg.chat ? '<div class="rw tg2"><span>Надсилати автоматично<br><span class="tm">кожне нове відео одразу після зйомки</span></span>' + sw('togTgAuto', S.tg.auto) + '</div>' : '');
  var nClip = S.clips.length, nPend = S.clips.filter(function (x) { return x.st !== 'dr' && x.has !== false; }).length;
  B.sp = '<div class="rw"><span>Якість</span><b>' + QRES.filter(function (r) { return r[0] === qRes(); })[0][1] + ' · ' + qFps() + ' к/с</b></div><div class="tm">Змінюється в самому Спотері: тап по плашці якості вгорі.</div>' +
    '<div class="rw tg2"><span>Зберігати в Галерею<br><span class="tm">папка Movies/Racing Art</span></span>' + sw('togSpGal', S.ui.spGal !== false) + '</div>' +
    '<div class="rw tg2"><span>Плавний запис (фоновий кодер H.264)<br><span class="tm">' + (S.ui.spWcBad || WC.bad ? 'вимкнено автоматично: ' + esc(S.ui.spWcBad || 'помилка кодера') + ' — тап, щоб спробувати знову' : 'вимкніть, лише якщо відео не зберігаються') + '</span></span>' + sw('togSpWc', S.ui.spWc !== false && !S.ui.spWcBad && !WC.bad) + '</div>' +
    '<div class="rw tg2"><span>Запис за 3 с до натискання<br><span class="tm">камера весь час тримає в пам’яті кілька секунд</span></span>' + sw('togSpPre', S.ui.spPre !== false) + '</div><div class="tm">Відео: ' + nClip + ', очікують вивантаження: ' + nPend + '</div><div class="rw tg2"><span>Вантажити лише через Wi-Fi<br><span class="tm">щоб не витрачати мобільний трафік</span></span>' + sw('togSpWifi', S.ui.spWifi) + '</div><div class="rw tg2"><span>Звільняти пам’ять після Диска<br><span class="tm">відео лишається на Диску, з телефона видаляється</span></span>' + sw('togSpFree', S.ui.spFree) + '</div>' + '<button class="btn s" data-act="spLib">Відкрити відео</button>' + (nPend ? '<button class="btn s" data-act="spSyncNow">Вивантажити зараз</button>' : '') +
    '<div class="rw tg2"><span>Звук у відео<br><span class="tm">те саме, що значок мікрофона в Спотері</span></span>' + sw('togSpMic', !S.ui.spMicOff) + '</div>' +
    '<div class="kl">Діагностика запису</div><pre class="diag">' + esc((S.spDiag || []).slice(-25).join('\n') || 'Порожньо — відкрийте Спотер і зніміть кліп.') + '</pre><button class="btn s" data-act="spDiagCopy">Скопіювати діагностику</button>';
  var un = updNew();
  B.up = '<div class="rw"><span>Встановлено</span><b>' + esc(window.APP_BUILD || window.APP_V || 'dev') + '</b></div>' +
    '<div class="rw"><span>На сервері</span><b>' + (UPD.info ? esc(UPD.info.build || UPD.info.name) : UPD.err ? 'немає зв’язку' : 'перевіряю…') + '</b></div>' +
    (un ? '<button class="btn" data-act="update">Оновити до ' + esc(UPD.info.build || UPD.info.name) + '</button>' : '<button class="btn s" data-act="updCheck">Перевірити оновлення</button>') +
    '<div class="tm">Файл завантажиться в браузері. Відкрийте його і натисніть «Оновити»: дані лишаються на місці.</div>';
  B.ip = isNative() ? '<div class="tm">Пілоти з iPhone відкривають Pit Wall у Safari і додають на початковий екран. Посилання-запрошення переносить команду, профілі UDL і доступ до рейтингу.</div>' +
      '<div class="rw"><span>Адреса</span><b>' + esc(PWA_URL.replace('https://', '')) + '</b></div>' +
      (sy.url ? '' : '<div class="tm warn">Підключіть таблицю («Дані» → «Google Таблиця»): через ваш скрипт iPhone отримує рейтинг і історію з udl.com.ua.</div>') +
      '<div class="rw tg2"><span>Додати Telegram-бота<br><span class="tm">пілоти зможуть самі надсилати відео в «Спотерку»</span></span>' + sw('togJoinTg', !!S.ui.joinTg) + '</div>' +
      '<button class="btn" data-act="joinCopy">Надіслати запрошення пілотам</button><button class="btn s" data-act="joinCopyTxt">Скопіювати посилання</button>' +
      '<div class="tm">Посилання не відкриває доступ до вашої таблиці: пілоти тільки читають рейтинг. Токен бота додається лише з увімкненим перемикачем.</div>'
    : '<div class="rw"><span>Режим</span><b>' + (isStandalone() ? 'додаток на екрані' : 'браузер') + '</b></div>' +
      '<div class="rw"><span>Рейтинг UDL</span><b>' + (udlProxy() ? 'підключено' : 'немає проксі') + '</b></div>' +
      (isStandalone() ? '' : '<div class="tm">Safari → кнопка «Поділитися» → «На початковий екран». Далі запускайте з іконки — на весь екран.</div>') +
      '<label>Посилання-запрошення від команди<input id="jin" inputmode="url" placeholder="https://vlnsk.github.io/…#join=…"></label><button class="btn s" data-act="joinPaste">Застосувати</button>' +
      '<div class="tm">Оновлення приходять самі: відкрийте додаток з інтернетом.</div>';
  B.vw = '<div class="rw tg2"><span>Режим «День»<br><span class="tm">контрастний, для сонця на треку</span></span>' + sw('togDay', S.ui.day) + '</div><div class="rw tg2"><span>Великі кнопки<br><span class="tm">для рукавиць</span></span>' + sw('togBig', S.ui.big) + '</div>';
  var T = {
    st: ['Поточна подія', dispName(e)],
    ev: ['Параметри', (tr ? 'Тренування' + (e.venue ? ' · ' + e.venue : '') : 'Змагання') + (e.start ? ' · ' + dm(e.start) : '')],
    cf: ['Схема траси', (e.cfg || []).length ? (e.cfg.length + ' фото') : 'не додано'],
    pr: CW.setTitle(),
    pt: ['Учасники', active(e).length + ' з ' + S.pilots.length],
    tc: ['Гума й паливо', stockSub()],
    sk: ['Склад гуми', 'фонд ' + fmt(S.tires.fund || 0) + ' · БУ ' + fmt(S.tires.bu || 0)],
    cu: ['Категорії витрат', S.cats.length + ' ' + plur(S.cats.length, 'категорія', 'категорії', 'категорій')],
    da: ['Google Таблиця', !sy.url ? 'таблиця не підключена' : sy.err ? 'помилка' : sy.queue.length ? 'у черзі ' + sy.queue.length : 'синхронізовано'],
    bk: ['Експорт і бекап', EX.sub()],
    tg: ['Telegram', S.tg.chat ? (S.tg.title || 'підключено') : S.tg.token ? 'гілку не прив’язано' : 'не налаштовано'],
    sp: ['Запис відео', nClip + ' відео' + (nPend ? ', ' + nPend + ' у черзі' : '')],
    up: ['Оновлення', updNew() ? 'є нова версія' : (window.APP_V || 'dev')],
    ip: [isNative() ? 'Пілоти з iPhone' : 'iPhone', isNative() ? 'запрошення' : (isStandalone() ? 'встановлено' : 'додайте на екран')],
    vw: ['Вигляд', S.ui.day ? 'День' : 'Ніч']
  };
  var row = function (k) {
    var on = o === k;
    return '<div class="ac' + (on ? ' on' : '') + '"><button class="ah" data-act="setSec" data-v="' + k + '" aria-expanded="' + (on ? 'true' : 'false') + '"><span class="si" style="background:' + SI[k][0] + '"><svg viewBox="0 0 24 24">' + SI[k][1] + '</svg></span><span class="at">' + T[k][0] + '</span><small>' + esc(T[k][1]) + '</small><i class="chv"></i></button>' + (on ? '<div class="ab">' + B[k] + '</div>' : '') + '</div>';
  };
  var g = SETG.filter(function (z) { return z[0] === ui.setGrp; })[0] || SETG[0], dot = { da: !!sy.err || EX.err(), ap: isNative() && !!un };
  return '<div class="sgt" role="tablist">' + SETG.map(function (z) { var on = z === g; return '<button role="tab" data-act="setGrp" data-v="' + z[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '>' + z[1] + (dot[z[0]] ? '<i></i>' : '') + '</button>'; }).join('') + '</div>' +
    '<div class="acc">' + (g[0] === 'ev' ? '<button class="btn" data-act="nextEv">Нова подія</button>' + (A.udlOpen && e.name === NEW ? '<button class="btn s" data-act="udlOpen">З календаря UDL</button>' : '') : '') + '<div class="grt">' + g[2] + '</div><div class="grp">' + setKeys(g).map(row).join('') + '</div></div>';
}

/* ---------- render ---------- */
function renderHdr() {
  var e = ev(), tr = isTrain(e), t = $('hTire');
  $('hEv').textContent = dispName(e);
  var cb = $('hCfg'); if (cb) cb.hidden = !(e.cfg || []).length;
  t.textContent = tr ? 'Тренування' : 'Змагання'; t.className = 'chip ' + (tr ? 'tr' : 'cm');
  $('hSub').textContent = evSub(e);
  setSyncUI();
}
function render() {
  if (ui.setScroll) { ui.setScroll = false; setTimeout(function () { setShow(ui.setOpen); }, 420); }
  renderHdr();
  var v = { dash: vDash, log: vLog, rep: vRep, pil: vPil, set: vSet }[ui.tab]();
  var m = $('view'), top = m.scrollTop; m.innerHTML = v; m.scrollTop = top;
  $$('#tabs [data-tab]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === (ui.tab === 'rep' ? 'log' : ui.tab)); });
  $$('.gear').forEach(function (b) { b.classList.toggle('on', ui.tab === 'set'); });
  hydrate(); tabInd();
  m.classList.toggle('an', !!ui.anim); m.classList.toggle('fit', ui.tab === 'dash' && !ui.edit); var an = ui.anim; ui.anim = false;
  if (ui.tab === 'rep') { var cv = $('rcv'); if (cv) { paintReport(cv, 540); loadImgs().then(function () { var c2 = $('rcv'); if (c2 && ui.tab === 'rep') paintReport(c2, 540); }); } }
  if (ui.tab === 'pil') {
    var pc = $('pcard'); if (pc && ui.slide) { pc.classList.add(ui.slide === 'l' ? 'sl-l' : 'sl-r'); }
    ui.slide = '';
    var on = document.querySelector('.pchips .on'); if (on) { var ch = on.parentNode; ch.scrollLeft = on.offsetLeft - (ch.clientWidth - on.offsetWidth) / 2; }
  }
}
function vib(ms) { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) {} }
window.pwIns = function () {
  try {
    var a = String(window.PWNative.ins()).split(','), r = document.documentElement.style;
    r.setProperty('--sat', a[0] + 'px'); r.setProperty('--sab', a[1] + 'px'); r.setProperty('--sal', a[2] + 'px'); r.setProperty('--sar', a[3] + 'px');
  } catch (e) {}
};
function tabInd() {
  var t = $('tabs'), on = t && t.querySelector('[data-tab].on'), i = $('tbi');
  if (!t || !i) return;
  if (!on) { i.style.opacity = 0; return; }
  i.style.opacity = 1; i.style.width = on.offsetWidth * 0.56 + 'px'; i.style.transform = 'translateX(' + (on.offsetLeft + on.offsetWidth * 0.22) + 'px)';
}
window.addEventListener('resize', tabInd);
function countUp() {
  var els = $$('[data-cnt]'), t0 = Date.now(), D = 900;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function f(el, v) { var k = el.getAttribute('data-f'); el.textContent = k === 't' ? dfmt(v) : k === 'k' ? kfmt(v) : fmt(k === 'n' ? Math.round(v * 10) / 10 : v); }
  function step() {
    var p = Math.min(1, (Date.now() - t0) / D), z = 1 - Math.pow(1 - p, 3);
    els.forEach(function (el) { if (el.isConnected) f(el, +el.getAttribute('data-cnt') * z); });
    if (p < 1) requestAnimationFrame(step);
  }
  step();
}
function buildTabs() {
  var T = [['dash', 'Box'], ['log', 'Журнал'], ['', ''], ['spot', 'Спотер'], ['pil', 'Команда']];
  $('tabs').innerHTML = T.map(function (t) { if (t[0] === 'spot') return '<button class="tbsp" data-act="spOpen" aria-label="Спотер — камера"><svg viewBox="0 0 24 24">' + ICON.spot + '</svg>' + t[1] + '</button>'; return t[0] ? '<button data-tab="' + t[0] + '" aria-label="' + t[1] + '"><svg viewBox="0 0 24 24">' + ICON[t[0]] + '</svg>' + t[1] + '</button>' : '<span></span>'; }).join('') +
    '<i class="tbi" id="tbi"></i><button class="fab" id="fab" data-act="fab" aria-label="Додати запис"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-linecap="round"/></svg></button>';
}


/* ---------- Спотер: відео проїздів ---------- */
var CAM = { pre: [], out: null, marks: [], mk: null, start: 0, on: false, starting: false, rec: null, stream: null, video: null, canvas: null, ctx: null, raf: 0, chunks: [], t0: 0, facing: 'environment', z: 1, dz: 1, zcap: null, logo: null, tm: 0, recRot: 0, dw: 0, dh: 0, meta: null };
var SAVE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4 16v2.5A1.5 1.5 0 005.5 20h13a1.5 1.5 0 001.5-1.5V16"/></svg>';
var CLOUD_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.5a4.5 4.5 0 01-.6-8.96A6 6 0 0118 10.5a4 4 0 01-.5 8M12 20v-8M9 14.5l3-3 3 3"/></svg>';
var GAL_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/></svg>';
var CLIP_CH = 3 * 1024 * 1024, upBusy = false, upT = null, REC_LONG = 1920, REC_BPS = 8000000, MOT = { rot: 0, seen: false };
function mb(n) { return (n / 1048576).toFixed(n > 1e8 ? 0 : 1).replace('.', ','); }
function spPilots() { return active(ev()); }
function spSel() {
  var ps = spPilots(), ids = (ui.spIds || []).filter(function (id) { return ps.some(function (p) { return p.id === id; }); });
  if (!ui.spTan) ids = ids.slice(0, 1); else ids = ids.slice(0, 2);
  if (!ids.length && ps.length) ids = [ps[0].id];
  ui.spIds = ids;
  var ss = sessionsFor(ev()); if (ss.indexOf(ui.spSes) < 0) ui.spSes = ss[0] || '';
  return ids.map(pilotById).filter(Boolean);
}
function spCur() { return spSel()[0] || null; }
function spLabel(P) { return P.map(function (p) { return p.name; }).join(' × '); }
function spCars(P) { return P.map(function (p) { var c = carOf(p, ev()); return c ? c.name : ''; }).filter(Boolean).join(' × '); }
/* орієнтація: додаток тримає портрет, а положення телефона читаємо з датчика */
function onMotion(e) {
  var g = e.accelerationIncludingGravity; if (!g || g.x == null) return;
  MOT.seen = true; var x = g.x, y = g.y, r = MOT.rot;
  if (Math.abs(x) > 6.5 && Math.abs(x) > Math.abs(y) + 2) r = x > 0 ? 90 : -90;
  else if (y > 6.5 && y > Math.abs(x) + 2) r = 0;
  if (r !== MOT.rot) spSetRot(r);
}
function spSetRot(r) { MOT.rot = r; wcOpt({ rot: r }); var o = $('spm'); if (o) o.setAttribute('data-rot', String(r)); }
window.spRotTest = spSetRot; window.PWCAM = function () { return CAM; }; window.PWWC = function () { return { on: !!WC.w, ready: WC.ready, W: WC.W, bad: WC.bad }; };
function wmDraw(x, W, H) {
  var u = Math.min(W, H) / 1080, pad = 36 * u, P = CAM.meta ? CAM.meta.P : spSel(), lg = CAM.logo;
  var F = '"Tektur","Inter",sans-serif', I = '"Inter",system-ui,sans-serif';
  x.save(); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  var d = 84 * u, lx = W - pad - d, ly = pad;
  x.font = '700 ' + 30 * u + 'px ' + F; var tw = x.measureText('RACING ART').width;
  x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(lx - tw - 30 * u, ly + d * .22, tw + 30 * u + d / 2, d * .56);
  x.fillStyle = '#fff'; x.fillText('RACING ART', lx - tw - 16 * u, ly + d * .6);
  if (lg && lg.complete && lg.naturalWidth) { x.save(); x.beginPath(); x.arc(lx + d / 2, ly + d / 2, d / 2, 0, 6.2832); x.clip(); x.drawImage(lg, lx, ly, d, d); x.restore(); }
  else { x.fillStyle = '#f50a0b'; x.beginPath(); x.arc(lx + d / 2, ly + d / 2, d / 2, 0, 6.2832); x.fill(); }
  var l1 = spLabel(P).toUpperCase(), m = CAM.meta || {}, now = new Date(m.ts || Date.now());
  var l2 = [m.ses || ui.spSes, m.car != null ? m.car : spCars(P), ('0' + now.getDate()).slice(-2) + '.' + ('0' + (now.getMonth() + 1)).slice(-2) + '.' + now.getFullYear() + ' ' + hhmm(now.getTime())].filter(Boolean).join('  ·  ');
  x.font = '700 ' + 46 * u + 'px ' + F; var w1 = x.measureText(l1).width; x.font = '500 ' + 26 * u + 'px ' + I; var w2 = x.measureText(l2).width;
  var bw = Math.max(w1, w2) + 48 * u, bh = 112 * u, by = H - pad - bh;
  x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(pad, by, bw, bh); x.fillStyle = '#f50a0b'; x.fillRect(pad, by, 8 * u, bh);
  x.fillStyle = '#fff'; x.font = '700 ' + 46 * u + 'px ' + F; x.fillText(l1, pad + 28 * u, by + 54 * u);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '500 ' + 26 * u + 'px ' + I; x.fillText(l2, pad + 28 * u, by + 92 * u);
  if (CAM.mk && Date.now() - CAM.mk.at < 1600) {
    var mt = CAM.mk.k.toUpperCase(); x.font = '800 ' + 64 * u + 'px ' + F; var mw = x.measureText(mt).width;
    x.fillStyle = '#f50a0b'; x.fillRect((W - mw) / 2 - 30 * u, H * 0.14, mw + 60 * u, 96 * u); x.fillStyle = '#fff'; x.fillText(mt, (W - mw) / 2, H * 0.14 + 70 * u);
  }
  x.restore();
}
var WML = { k: '', c: null };
function wmKey(W, H) { var P = CAM.meta ? CAM.meta.P : spSel(), m = CAM.meta || {}; return [W, H, spLabel(P), m.ses || ui.spSes, m.car != null ? m.car : spCars(P), hhmm(m.ts || Date.now()), !!(CAM.logo && CAM.logo.complete && CAM.logo.naturalWidth)].join('|'); }
function wmLayer(W, H) {
  var k = wmKey(W, H); if (WML.k === k && WML.c) return WML.c;
  var c = WML.c && WML.c.width === W && WML.c.height === H ? WML.c : document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d'); x.clearRect(0, 0, W, H); wmDraw(x, W, H); WML.k = k; WML.c = c; return c;
}
function camDraw() {
  if (!CAM.on || !CAM.canvas) return;
  var v = CAM.video, c = CAM.canvas, x = CAM.ctx, W = c.width, H = c.height;
  if (v.readyState >= 2 && v.videoWidth) {
    var z = CAM.dz, sw = v.videoWidth / z, sh = v.videoHeight / z;
    x.save();
    if (CAM.recRot === 90) { x.translate(0, H); x.rotate(-Math.PI / 2); }
    else if (CAM.recRot === -90) { x.translate(W, 0); x.rotate(Math.PI / 2); }
    x.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, CAM.dw, CAM.dh);
    x.restore(); x.drawImage(wmLayer(W, H), 0, 0);
  }
  CAM.raf = requestAnimationFrame(camDraw);
}
function gum(c) { return navigator.mediaDevices.getUserMedia(c); }
var QRES = [[720, '720p'], [1080, '1080p'], [2160, '4K']], QFPS = [30, 60];
var QBPS = { 720: { 30: 5e6, 60: 7.5e6 }, 1080: { 30: 8e6, 60: 12e6 }, 2160: { 30: 30e6, 60: 45e6 } };
function qRes() { var r = +S.ui.spRes || 1080; return QBPS[r] ? r : 1080; }
function qFps() { return +S.ui.spFps === 60 ? 60 : 30; }
function qApply() { REC_LONG = Math.round(qRes() * 16 / 9); REC_BPS = S.ui.spLite ? Math.min(QBPS[qRes()][qFps()], qRes() >= 1080 ? 5e6 : 3.5e6) : QBPS[qRes()][qFps()]; }
function qLabel() {
  var tr = CAM.stream && CAM.stream.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {};
  var h = st.width && st.height ? Math.min(st.width, st.height) : qRes(), f = st.frameRate ? Math.round(st.frameRate) : qFps();
  return (h >= 2000 ? '4K' : h + 'p') + ' · ' + f;
}

/* 0.14: звук. Без дозволу RECORD_AUDIO Android-WebView мовчки відкривав камеру без мікрофона. */
function micPerm() { try { var t = window.PWNative && PWNative.perm && PWNative.perm(); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function micReady() {
  var p = micPerm(); if (!p || p.mic || !p.canAsk) return Promise.resolve();
  return new Promise(function (res) { var done = false, fin = function () { if (!done) { done = true; window.pwMic = null; res(); } }; window.pwMic = fin; setTimeout(fin, 20000); try { PWNative.askMic(); } catch (e) { fin(); } });
}
var MIC = { ctx: null, an: null, src: null, tm: 0, buf: null, lv: 0 };
function micMeter() {
  micStop(); var at = CAM.stream && CAM.stream.getAudioTracks()[0]; if (!at) { micPaint(); return; }
  try {
    var AC = window.AudioContext || window.webkitAudioContext; MIC.ctx = new AC(); MIC.an = MIC.ctx.createAnalyser(); MIC.an.fftSize = 512;
    MIC.src = MIC.ctx.createMediaStreamSource(new MediaStream([at])); MIC.src.connect(MIC.an); MIC.buf = new Uint8Array(MIC.an.fftSize);
    if (MIC.ctx.state === 'suspended') MIC.ctx.resume().catch(function () {});
    MIC.tm = setInterval(function () {
      if (!MIC.an) return; MIC.an.getByteTimeDomainData(MIC.buf); var pk = 0, i, v;
      for (i = 0; i < MIC.buf.length; i++) { v = Math.abs(MIC.buf[i] - 128); if (v > pk) pk = v; }
      MIC.lv = Math.max(pk / 128, MIC.lv * 0.7); micPaint();
    }, 120);
  } catch (e) { micPaint(); }
}
/* 0.17: вимикач мікрофона — доріжка лишається, але без звуку (можна перемикати навіть під час запису) */
function micOff() { return !!S.ui.spMicOff; }
function micApply() {
  var on = !micOff(), ts = [];
  if (CAM.stream) ts = ts.concat(CAM.stream.getAudioTracks());
  if (CAM.out) ts = ts.concat(CAM.out.getAudioTracks());
  if (WC.atr) ts.push(WC.atr);
  ts.forEach(function (t) { try { t.enabled = on; } catch (e) {} });
  micPaint();
}
function micStop() { clearInterval(MIC.tm); try { MIC.src && MIC.src.disconnect(); } catch (e) {} try { MIC.ctx && MIC.ctx.close(); } catch (e) {} MIC.ctx = MIC.an = MIC.src = null; MIC.lv = 0; }
function micPaint() {
  var el = $('spmic'); if (!el) return;
  if (CAM.noMic) { el.className = 'spmic rt off'; el.innerHTML = MIC_IC + '<span>Немає мікрофона</span>'; return; }
  if (micOff()) { el.className = 'spmic rt mute'; el.setAttribute('aria-pressed', 'false'); el.innerHTML = MICX_IC + '<span>Звук вимк.</span>'; return; }
  el.setAttribute('aria-pressed', 'true');
  var n = Math.round(Math.min(1, MIC.lv * 1.6) * 5), h = MIC_IC + '<span class="lvl">';
  for (var i = 0; i < 5; i++) h += '<i class="' + (i < n ? 'on' : '') + (i >= 4 && i < n ? ' hot' : '') + '"></i>';
  el.className = 'spmic rt'; el.innerHTML = h + '</span>';
}
var MICX_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M4 4l16 16"/></svg>';
var MIC_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
document.addEventListener('visibilitychange', function () { if (!document.hidden && spOn && CAM.noMic && !CAM.rec) { var p = micPerm(); if (p && p.mic) { camOff(); camStart(); } } });
function camStart() {
  if (CAM.on || CAM.starting) return Promise.resolve();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Камера недоступна'); return Promise.resolve(); }
  CAM.starting = true; spRender();
  if (!CAM.logo) { CAM.logo = new Image(); CAM.logo.src = 'logo.jpg'; }
  try { document.fonts && document.fonts.load('700 40px Tektur'); } catch (e) {}
  qApply(); var vc = { width: { ideal: REC_LONG }, height: { ideal: qRes() }, frameRate: { ideal: qFps() } };
  if (CAM.facing === 'environment' && LENS.cur && lensOn()) vc.deviceId = { exact: LENS.cur }; else vc.facingMode = { ideal: CAM.facing };
  var ac = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  var vz = Object.assign({ zoom: true }, vc);
  return micReady().then(function () { return gum({ video: vz, audio: ac }); }).catch(function () { return gum({ video: vc, audio: ac }); }).catch(function () { return gum({ video: vc, audio: false }); }).then(function (st) {
    CAM.starting = false; CAM.stream = st; CAM.on = true;
    CAM.noMic = !st.getAudioTracks().length; micMeter(); micApply();
    try { var vs = st.getVideoTracks()[0].getSettings(), as = st.getAudioTracks()[0] ? st.getAudioTracks()[0].getSettings() : null, pm = micPerm(); sdg('камера ' + (vs.width || '?') + '×' + (vs.height || '?') + '@' + Math.round(vs.frameRate || 0) + ' ' + (st.getVideoTracks()[0].label || '') + ' | мікрофон: ' + (as ? (as.sampleRate || '?') + 'Гц ' + (as.channelCount || '?') + 'к' : 'НЕМАЄ') + (pm ? ' | дозвіл mic=' + pm.mic : '') + ' | шлях: ' + (wcCan() ? 'фон' : 'сумісний' + (S.ui.spWcBad ? ' (' + S.ui.spWcBad + ')' : ''))); } catch (e) {} if (CAM.noMic) toast('Мікрофон недоступний — відео без звуку');
    var v = CAM.video; v.srcObject = st; v.play().catch(function () {});
    var tr = st.getVideoTracks()[0], cap = tr && tr.getCapabilities ? tr.getCapabilities() : {};
    CAM.zcap = cap && cap.zoom && cap.zoom.max > 1 ? { min: cap.zoom.min || 1, max: cap.zoom.max } : null;
    CAM.dz = 1;
    if (lensOn()) { if (!CAM.z || CAM.z < LENS.f) CAM.z = LENS.f; innerZoom(CAM.zIn || 1); CAM.zIn = 0; } else { CAM.z = 1; if (CAM.zcap) camZoom(1); }
    var first = !LENS.list && CAM.facing === 'environment';
    v.onplaying = function () { pvStart(); if (!wcInit()) setTimeout(preTick, 400); };
    if (first) lensProbe().then(function () { if (lensOn() && spOn && !CAM.rec) { var m1 = LENS.list.filter(function (l) { return l.dev === LENS.cur; })[0]; var tr0 = CAM.stream && CAM.stream.getVideoTracks()[0], st0 = tr0 && tr0.getSettings ? tr0.getSettings() : {}; if (m1 && st0.deviceId && st0.deviceId !== m1.dev) { camOff(); camStart(); } else spRender(); } });
    spRender();
  }).catch(function () { CAM.starting = false; toast('Немає доступу до камери'); spRender(); });
}
/* 0.12: оптичний зум — кожна фізична камера (0,6× / 1× / 3× на S24) як окремий об'єктив */
var LENS = { list: null, cur: '', f: 1, probing: false };
function lensProbe() {
  if (LENS.list || LENS.probing || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return Promise.resolve();
  LENS.probing = true;
  var info = {}; try { JSON.parse(nat('lenses') || '[]').forEach(function (l) { info[l.id] = l; }); } catch (e) {}
  return navigator.mediaDevices.enumerateDevices().then(function (ds) {
    var back = [];
    ds.forEach(function (d) {
      if (d.kind !== 'videoinput') return; var m = /camera2 (\d+)/.exec(d.label || ''), n = m && info[m[1]];
      if (n && n.facing === 'back' && n.eq) back.push({ dev: d.deviceId, cid: m[1], eq: n.eq, zmax: n.zmax || 1 });
      else if (!n && /back|rear|environment|тил/i.test(d.label || '')) back.push({ dev: d.deviceId, cid: '', eq: /ultra|wide.?angle|0\.5|ширококут/i.test(d.label) ? 13 : /tele/i.test(d.label) ? 0 : 26, zmax: 1, lab: d.label });
    });
    back = back.filter(function (b) { return b.eq > 0; });
    if (back.length < 2) { LENS.list = []; return; }
    var main = back.reduce(function (a, b) { return Math.abs(b.eq - 25) < Math.abs(a.eq - 25) ? b : a; }), seen = {};
    LENS.list = back.map(function (b) { var f = b.eq / main.eq; f = f < 1 ? Math.round(f * 10) / 10 : Math.round(f * 2) / 2; return { dev: b.dev, cid: b.cid, f: f, eq: Math.round(b.eq) }; })
      .sort(function (a, b) { return a.f - b.f; }).filter(function (l) { if (seen[l.f]) return false; seen[l.f] = 1; return true; });
    if (!LENS.cur) { var m1 = LENS.list.filter(function (l) { return l.f === 1; })[0]; if (m1) { LENS.cur = m1.dev; LENS.f = 1; } }
  }).catch(function () { LENS.list = []; }).then(function () { LENS.probing = false; });
}
function lensOn() { return CAM.facing === 'environment' && LENS.list && LENS.list.length > 1; }
function zStops() {
  var s = [];
  if (lensOn()) {
    LENS.list.forEach(function (l) { s.push(l.f); });
    var top = s[s.length - 1];
    if (!s.some(function (f) { return f >= 1.5 && f <= 2.5; })) s.push(2);
    if (top < 5) s.push(Math.max(5, top * 2));
    return s.sort(function (a, b) { return a - b; });
  }
  if (CAM.zcap) { if (CAM.zcap.min <= 0.6) s.push(0.6); s.push(1); if (CAM.zcap.max >= 2) s.push(2); if (CAM.zcap.max >= 3) s.push(3); if (CAM.zcap.max >= 5) s.push(5); }
  else s = [1, 2, 3];
  return s;
}
function lensFor(z) { var L = LENS.list[0]; LENS.list.forEach(function (l) { if (l.f <= z + 0.05) L = l; }); return L; }
function camZoom(z, pinch) {
  if (lensOn()) {
    var L = lensFor(z);
    if (pinch) { L = null; LENS.list.forEach(function (l) { if (l.dev === LENS.cur) L = l; }); L = L || lensFor(z); z = Math.max(L.f, z); }
    if (L.dev !== LENS.cur) {
      if (CAM.rec) return toast('Об’єктив змінюється до запису');
      LENS.cur = L.dev; LENS.f = L.f; CAM.z = z; CAM.zIn = z / L.f; camOff(); camStart(); return;
    }
    CAM.z = z; innerZoom(z / L.f); zPaint(); return;
  }
  var tr = CAM.stream && CAM.stream.getVideoTracks()[0];
  if (CAM.zcap) { z = Math.max(CAM.zcap.min, Math.min(CAM.zcap.max, z)); CAM.dz = 1; try { tr.applyConstraints({ advanced: [{ zoom: z }] }).catch(function () {}); } catch (e) {} }
  else { z = Math.max(1, Math.min(4, z)); CAM.dz = z; }
  CAM.z = z; wcOpt({ dz: CAM.dz }); zPaint();
}
function innerZoom(k) {
  var tr = CAM.stream && CAM.stream.getVideoTracks()[0]; k = Math.max(1, Math.min(4, k));
  if (CAM.zcap && k <= CAM.zcap.max) { CAM.dz = 1; try { tr.applyConstraints({ advanced: [{ zoom: Math.max(CAM.zcap.min, k) }] }).catch(function () {}); } catch (e) {} }
  else { if (CAM.zcap) try { tr.applyConstraints({ advanced: [{ zoom: 1 }] }).catch(function () {}); } catch (e) {} CAM.dz = k; }
  wcOpt({ dz: CAM.dz });
}
function zPaint() {
  var z = CAM.z, st = zStops(), zs = document.querySelectorAll('#spui .zc'), best = 0, i;
  st.forEach(function (s, k) { if (Math.abs(s - z) < Math.abs(st[best] - z)) best = k; });
  for (i = 0; i < zs.length; i++) { zs[i].classList.toggle('on', i === best); zs[i].textContent = i === best ? (Math.round(z * 10) / 10 + '').replace('.', ',') + '×' : (st[i] + '').replace('0.', '.').replace('.', ','); }
}
var PV = { raf: 0, gen: 0 };
function pvStart() { cancelAnimationFrame(PV.raf); PV.gen++; var c = $('spcv'); if (c) c.classList.add('on'); pvDraw(PV.gen); }
function pvDraw(g) {
  if (g !== PV.gen) return;
  var c = $('spcv'), v = CAM.video; if (!c || !v || !CAM.on) return;
  var d = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d);
  if (W && H && (c.width !== W || c.height !== H)) { c.width = W; c.height = H; }
  if (v.readyState >= 2 && v.videoWidth && W) {
    var x = c.getContext('2d'), vw = v.videoWidth, vh = v.videoHeight, sc = Math.max(W / vw, H / vh) * (CAM.dz || 1), sw = W / sc, sh = H / sc;
    x.save(); if (CAM.facing === 'user') { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, W, H); x.restore();
  }
  PV.raf = requestAnimationFrame(function () { pvDraw(g); });
}
function camOff() {
  cancelAnimationFrame(PV.raf); PV.gen++; wcClose(); micStop(); var pc = $('spcv'); if (pc) pc.classList.remove('on');
  preStop(); CAM.on = false; cancelAnimationFrame(CAM.raf); try { CAM.video && CAM.video.cancelVideoFrameCallback && CAM.video.cancelVideoFrameCallback(CAM.raf); } catch (e) {} CAM.out = null;
  if (CAM.stream) CAM.stream.getTracks().forEach(function (t) { t.stop(); }); CAM.stream = null;
  if (CAM.video) CAM.video.srcObject = null;
}
function camStop(save) { if (CAM.rec && CAM.rec.state !== 'inactive') { CAM.saveOnStop = save !== false; CAM.rec.stop(); } else camOff(); }
function preOn() { return S.ui.spPre !== false && !!window.MediaRecorder && qRes() < 2160; }
function recMime() { var m = ''; ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].forEach(function (x) { if (!m && MediaRecorder.isTypeSupported(x)) m = x; }); return m; }
function canvasSetup() {
  var v = CAM.video; if (!v || !v.videoWidth) return false;
  var s = Math.min(1, REC_LONG / Math.max(v.videoWidth, v.videoHeight)), dw = Math.round(v.videoWidth * s / 2) * 2, dh = Math.round(v.videoHeight * s / 2) * 2;
  CAM.recRot = MOT.rot; CAM.dw = dw; CAM.dh = dh;
  if (!CAM.canvas) { CAM.canvas = document.createElement('canvas'); CAM.ctx = CAM.canvas.getContext('2d'); }
  CAM.canvas.width = CAM.recRot ? dh : dw; CAM.canvas.height = CAM.recRot ? dw : dh;
  CAM.out = CAM.canvas.captureStream(qFps()); if (CAM.stream) CAM.stream.getAudioTracks().forEach(function (t) { CAM.out.addTrack(t); });
  cancelAnimationFrame(CAM.raf); camDraw(); return true;
}
function mkRec() {
  var mime = recMime(), r;
  try { r = new MediaRecorder(CAM.out, mime ? { mimeType: mime, videoBitsPerSecond: REC_BPS } : { videoBitsPerSecond: REC_BPS }); } catch (e) { return null; }
  var o = { r: r, t: Date.now(), chunks: [], mime: r.mimeType || mime || 'video/webm' };
  r.ondataavailable = function (e) { if (e.data && e.data.size) o.chunks.push(e.data); };
  try { r.start(1000); } catch (e) { return null; }
  return o;
}
function preStop() { CAM.pre.forEach(function (o) { try { o.r.ondataavailable = null; o.r.stop(); } catch (e) {} }); CAM.pre = []; }
function preTick() {
  if (!CAM.on || CAM.rec || !preOn() || WC.w) return;
  if (!CAM.canvas || !CAM.out || CAM.recRot !== MOT.rot) { preStop(); if (!canvasSetup()) return; }
  var now = Date.now();
  CAM.pre = CAM.pre.filter(function (o) { if (now - o.t > 6500) { try { o.r.ondataavailable = null; o.r.stop(); } catch (e) {} return false; } return true; });
  var nw = CAM.pre[CAM.pre.length - 1];
  if (!nw || now - nw.t >= 3000) { var o = mkRec(); if (o) CAM.pre.push(o); }
}
setInterval(preTick, 500);

/* 0.12: запис у фоновому потоці (rec-worker.js) — WebCodecs H.264 + MP4 */
var WC = { w: null, ready: false, bad: false, W: 0, H: 0, wmK: '', vtr: null, atr: null, tm: 0 };
function wcCan() { return !WC.bad && !S.ui.spWcBad && S.ui.spWc !== false && !!(window.MediaStreamTrackProcessor && window.VideoEncoder && window.OffscreenCanvas && window.Worker && window.VideoFrame); }
function wcInit() {
  wcClose(); if (!wcCan() || !CAM.stream || !CAM.on) return false;
  var vt = CAM.stream.getVideoTracks()[0]; if (!vt) return false;
  try {
    var v2 = vt.clone(), at = CAM.stream.getAudioTracks()[0], a2 = at ? at.clone() : null;
    var vp = new MediaStreamTrackProcessor({ track: v2 }), ap = a2 ? new MediaStreamTrackProcessor({ track: a2 }) : null;
    var w = new Worker('rec-worker.js');
    WC.w = w; WC.vtr = v2; WC.atr = a2; if (a2) a2.enabled = !micOff(); WC.ready = false; WC.W = WC.H = 0; WC.wmK = '';
    w.onmessage = wcMsg; w.onerror = function (e) { wcFail(e && e.message || 'worker'); };
    w.postMessage({ t: 'init', v: vp.readable, a: ap ? ap.readable : null, long: REC_LONG, fps: qFps(), bps: REC_BPS, rot: MOT.rot, dz: CAM.dz, pre: preOn(), preMs: 3000 }, ap ? [vp.readable, ap.readable] : [vp.readable]);
    clearInterval(WC.tm); WC.tm = setInterval(function () { wcWm(false); }, 5000);
    sdg('фоновий запис: старт');
    setTimeout(function () { if (WC.w === w && !WC.frames && !(CAM.rec && CAM.rec.wc)) wcFail('кадри з камери не надходять у фоновий потік'); }, 4000);
    return true;
  } catch (e) { wcFail(e); return false; }
}
function wcClose() {
  clearInterval(WC.tm); if (!WC.w) return;
  try { WC.w.postMessage({ t: 'close' }); } catch (e) {} try { WC.vtr && WC.vtr.stop(); } catch (e) {} try { WC.atr && WC.atr.stop(); } catch (e) {}
  WC.w = null; WC.ready = false; WC.vtr = WC.atr = null;
}
function wcOpt(o) { if (WC.w) try { WC.w.postMessage(Object.assign({ t: 'opt' }, o)); } catch (e) {} }
function wcFail(why) {
  sdg('фоновий запис вимкнено: ' + why);
  var wasRec = CAM.rec && CAM.rec.wc; WC.bad = true; wcClose();
  if (wasRec) { CAM.rec = null; clearInterval(CAM.tm); CAM.meta = null; toast('Запис перервано — перемикаю на сумісний режим'); }
  if (CAM.on) setTimeout(preTick, 300); if (spOn) spRender();
}
function wcWm(force) {
  if (!WC.w || !WC.W) return; var W = WC.W, H = WC.H, k = wmKey(W, H); if (!force && k === WC.wmK) return; WC.wmK = k;
  var c = wmLayer(W, H);
  if (window.createImageBitmap) createImageBitmap(c).then(function (bmp) { if (WC.w) WC.w.postMessage({ t: 'wm', bmp: bmp, W: W, H: H }, [bmp]); }).catch(function () {});
}
function wcMsg(e) {
  var m = e.data || {};
  if (m.t === 'dbg') { try { console.log('rec-worker', m.s); } catch (x) {} return; }
  if (m.t === 'aud') { WC.aud = m.codec || ''; sdg('аудіокодер: ' + (m.ok ? m.codec : 'немає')); if (!m.ok && CAM.stream && CAM.stream.getAudioTracks().length && !(CAM.rec && CAM.rec.wc)) wcFail('немає аудіокодера — сумісний режим зі звуком'); return; }
  if (m.t === 'ready') WC.ready = true;
  else if (m.t === 'size') { WC.W = m.W; WC.H = m.H; WC.codec = m.codec; wcWm(true); sdg('кодер ' + m.codec + ' ' + m.W + '×' + m.H); }
  else if (m.t === 'stat') { WC.frames = m.frames; }
  else if (m.t === 'fail') wcFail(m.why);
  else if (m.t === 'started') {
    if (!m.ok) { CAM.rec = null; CAM.meta = null; clearInterval(CAM.tm); toast('Камера ще запускається'); spRender(); return; }
    try { console.log('rec-worker started', m.codec, 'audio=' + (m.audio || '-'), 'pre=' + m.pre); } catch (x) {}
    if (CAM.meta) { CAM.meta.pre = m.pre; CAM.meta.ts = CAM.t0 - m.pre; } CAM.start = CAM.t0 - m.pre; spRender();
  } else if (m.t === 'done') {
    var meta = CAM.meta, dur = m.dur, keep = CAM.saveOnStop !== false;
    CAM.rec = null; CAM.chunks = []; CAM.saveOnStop = true; CAM.meta = null; clearInterval(CAM.tm); vib(60);
    if (!spOn) camOff();
    if (!m.ok || !keep || !meta || !m.blob || m.blob.size < 1000) { spRender(); return; }
    if (m.dropped > 10) try { console.warn('rec dropped', m.dropped); } catch (x) {}
    meta.au = micOff() ? 'вимк' : m.audio || ''; meta.path = 'фон'; meta.mic = !micOff() && !!(CAM.stream && CAM.stream.getAudioTracks().length);
    sdg('стоп [фон]: ' + Math.round(dur / 100) / 10 + 'с, кадрів ' + m.vn + ', пропущено ' + m.dropped + ', звук ' + (m.audio || '—') + ' ×' + m.an);
    clipStore(m.blob, 'video/mp4', dur, meta, m.land, [], function (id) { if (m.thumb) pPut('clipth_' + id, m.thumb); }, false);
  }
}
function wcRecStart(P, now) {
  CAM.meta = { P: P, pilot: spLabel(P), ids: P.map(function (p) { return p.id; }), car: spCars(P), ses: ui.spSes, ev: ev().id, evName: ev().name, ts: now, pre: 0, tan: P.length > 1 };
  CAM.t0 = now; CAM.start = now; CAM.marks = []; CAM.mk = null; CAM.mime = 'video/mp4';
  CAM.rec = { wc: true, state: 'recording', stop: function () { this.state = 'inactive'; if (WC.w) WC.w.postMessage({ t: 'stop', save: CAM.saveOnStop !== false }); else wcFail('closed'); } };
  wcWm(true);
  WC.w.postMessage({ t: 'start', pre: preOn() ? 3000 : 0, t0: now });
  clearInterval(CAM.tm); CAM.tm = setInterval(recTick, 500); vib([30, 40, 30]); spRender();
}
function recStart() {
  if (!CAM.on || CAM.rec) return;
  var P = spSel(); if (!P.length) return toast('Спочатку оберіть пілота');
  if (!window.MediaRecorder) return toast('Запис не підтримується');
  if (!CAM.video || !CAM.video.videoWidth) return toast('Камера ще запускається');
  var now = Date.now(), claim = null;
  if (WC.w && WC.ready && WC.W) return wcRecStart(P, now);
  if (preOn() && CAM.recRot === MOT.rot) CAM.pre.forEach(function (o) { if (!claim && now - o.t >= 2500) claim = o; });
  if (claim) { CAM.pre.forEach(function (o) { if (o !== claim) { try { o.r.ondataavailable = null; o.r.stop(); } catch (e) {} } }); CAM.pre = []; }
  else { preStop(); if (!canvasSetup()) return toast('Камера ще запускається'); claim = mkRec(); if (!claim) return toast('Запис не підтримується'); }
  CAM.rec = claim.r; CAM.chunks = claim.chunks; CAM.mime = claim.mime; CAM.start = claim.t; CAM.t0 = now; CAM.marks = []; CAM.mk = null;
  CAM.meta = { P: P, pilot: spLabel(P), ids: P.map(function (p) { return p.id; }), car: spCars(P), ses: ui.spSes, ev: ev().id, evName: ev().name, ts: claim.t, pre: now - claim.t, tan: P.length > 1 };
  CAM.rec.onstop = clipSaved;
  clearInterval(CAM.tm); CAM.tm = setInterval(recTick, 500); vib([30, 40, 30]); spRender();
}
function spMark(k) { if (!CAM.rec) return; var t = Date.now() - CAM.start; CAM.marks.push({ t: t, k: k }); CAM.mk = { k: k, at: Date.now() }; vib(15); spFlash(k); var el = $('mkn'); if (el) el.textContent = CAM.marks.length; }
function recTick() { var el = $('rtm'); if (el) { var s = Math.floor((Date.now() - CAM.t0) / 1000); el.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); } }
function clipSaved() {
  clearInterval(CAM.tm); cancelAnimationFrame(CAM.raf); vib(60);
  var dur = Date.now() - CAM.start, blob = new Blob(CAM.chunks, { type: CAM.mime }), meta = CAM.meta, keep = CAM.saveOnStop !== false, marks = CAM.marks.slice(), mime = CAM.mime;
  CAM.rec = null; CAM.chunks = []; CAM.saveOnStop = true; CAM.meta = null;
  var th = document.createElement('canvas'), cw = CAM.canvas.width, ch = CAM.canvas.height; th.width = 320; th.height = Math.round(320 * ch / cw); th.getContext('2d').drawImage(CAM.canvas, 0, 0, th.width, th.height);
  if (!spOn) camOff(); else setTimeout(preTick, 1500);
  if (!keep || blob.size < 1000) { spRender(); return; }
  meta.au = CAM.out && CAM.out.getAudioTracks().length ? (micOff() ? 'вимк' : 'mic') : ''; meta.path = 'сумісний'; meta.mic = meta.au === 'mic';
  sdg('стоп [сумісний]: ' + Math.round(dur / 100) / 10 + 'с, ' + mime + ', ' + Math.round(blob.size / 1024) + ' КБ');
  clipStore(blob, mime, dur, meta, !!CAM.recRot, marks, function (id) { th.toBlob(function (tb) { if (tb) pPut('clipth_' + id, tb); }, 'image/jpeg', 0.7); });
}
function clipStore(blob, mime, dur, meta, land, marks, thumb, fixed) {
  var id = uid('v'); thumb(id);
  pPut('clip_' + id, blob).then(function () {
    S.clips.unshift({ id: id, ev: meta.ev, evName: meta.evName, pilot: meta.pilot, ids: meta.ids, car: meta.car, ses: meta.ses, ts: meta.ts, dur: dur, size: blob.size, mime: String(mime).split(';')[0], st: 'ph', up: 0, url: '', has: true, land: !!land, marks: marks || [], pre: meta.pre || 0, fixed: !!fixed, au: meta.au || '' });
    if (S.tg.auto && S.tg.chat) S.clips[0].tg = 'q';
    var nc0 = S.clips[0]; clipTitle(nc0); logClip(nc0);
    save(); toast('Збережено · ' + nc0.title); spRender(); clipSoon(1200); var nc = S.clips[0]; clipCheck(nc, meta.path || '?', !!meta.mic); setTimeout(function () { toGallery(nc); }, 400); tgSoon(1500);
  }).catch(function (er) { try { console.error('clipSave', er && er.stack || er); } catch (x) {} toast('Не вистачило пам’яті телефона'); spRender(); });
}
function save_() { save(); }
function fsafe(t) { return String(t || '').replace(/[^\wА-Яа-яІіЇїЄєҐґ-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, ''); }
function galName(c) {
  var d = new Date(c.ts), ext = (c.mime || '').indexOf('webm') >= 0 ? '.webm' : '.mp4', z = function (n) { return ('0' + n).slice(-2); };
  return 'RacingArt_' + fsafe(c.pilot) + '_' + fsafe(c.ses) + (c.run ? '_zaizd' + c.run : '') + '_' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + ext;
}
function natSrv() { try { var t = window.PWNative && PWNative.srv && PWNative.srv(); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

/* 0.13: MediaRecorder пише фрагментований MP4 (тривалість у заголовку = 0) — Галерея й Telegram бачать лише перший шматок.
   Перед Галереєю / Telegram / Диском такий файл один раз пересобирається Android-ом у звичайний MP4 без перекодування. */
function mp4Frag(blob) {
  return blob.slice(0, Math.min(blob.size, 262144)).arrayBuffer().then(function (ab) {
    var d = new DataView(ab), p = 0, n = ab.byteLength, moovDur = -1, frag = false;
    function t4(o) { return String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3)); }
    while (p + 8 <= n) {
      var sz = d.getUint32(p), ty = t4(p + 4), hs = 8;
      if (sz === 1 && p + 16 <= n) { sz = d.getUint32(p + 8) * 4294967296 + d.getUint32(p + 12); hs = 16; }
      if (ty === 'moof' || ty === 'mvex') frag = true;
      if (ty === 'moov') { var q = p + hs, e = Math.min(n, p + sz); while (q + 8 <= e) { var s2 = d.getUint32(q), t2 = t4(q + 4); if (t2 === 'mvex') frag = true; if (t2 === 'mvhd') { var v = d.getUint8(q + 8); moovDur = v ? d.getUint32(q + 28) * 4294967296 + d.getUint32(q + 32) : d.getUint32(q + 24); } if (s2 < 8) break; q += s2; } }
      if (sz < 8) break; p += sz;
    }
    return frag || moovDur === 0;
  });
}
var fixing = {};
function vidFix(c) {
  if (!c || c.fx >= 2 || c.has === false || (c.mime || '').indexOf('mp4') < 0) return Promise.resolve(c);
  if (fixing[c.id]) return fixing[c.id];
  var pr = pGet('clip_' + c.id).then(function (blob) {
    if (!blob) return c;
    return mp4Job('fix', blob).then(function (r) {
      c.info = mp4Sum(r.info);
      if (!r.changed) { c.fixed = true; c.fx = 2; save(); return c; }
      if (c.del) return c;
      var nb = r.blob, hadA = r.info.tracks.some(function (t) { return t.type === 'audio' && t.n > 0; });
      if (!nb || nb.size < 1000) throw new Error('порожньо');
      sdg('виправлення ' + c.id + ': ' + mp4Sum(r.info) + (r.info.jumps ? ' · стрибків часу: ' + r.info.jumps : '') + (r.info.frag ? ' · фрагменти → звичайний MP4' : '') + (hadA ? ' · зі звуком' : ' · без звуку'));
      return pPut('clip_' + c.id, nb).then(function () { c.size = nb.size; c.fixed = true; c.fx = 2; c.mime = 'video/mp4'; if (c.gal) { c.gal = false; c.galOld = c.galUri; c.galSt = ''; } if (c.tg === 'ok') c.tg = ''; save(); return c; });
    });
  }).catch(function (e) { sdg('перезбірка ' + c.id + ' помилка: ' + (e && e.message)); return c; }).then(function (r) { delete fixing[c.id]; return r; });
  fixing[c.id] = pr; return pr;
}
/* перевірка кожного кліпу: є кадри? є звук? — інакше автоматично інший спосіб запису */
function clipCheck(c, path, micOn) {
  return vidFix(c).then(function () { return pGet('clip_' + c.id); }).then(function (b) { return b ? mp4Job('probe', b) : null; }).then(function (r) {
    if (!r) return; var I = r.info, v = I.tracks.filter(function (t) { return t.type === 'video'; })[0], a = I.tracks.filter(function (t) { return t.type === 'audio'; })[0];
    var fps = v && I.dur > 0 ? v.n / I.dur : 0, need = Math.max(5, qFps() * 0.4);
    if (c.dur && I.dur > c.dur / 1000 * 1.5 + 3) sdg('УВАГА ' + c.id + ': тривалість у файлі ' + I.dur.toFixed(1) + 'с, а знімали ' + (c.dur / 1000).toFixed(1) + 'с');
    c.info = mp4Sum(I); c.au = c.au === 'вимк' ? 'вимк' : a && a.n ? (a.codec || 'audio') : ''; save();
    sdg('кліп ' + c.id + ' [' + path + ']: ' + c.info + ' · ' + fps.toFixed(1) + ' к/с' + (micOn ? '' : ' · мікрофона не було'));
    if (fps < need) {
      if (path === 'фон') { WC.bad = true; S.ui.spWcBad = 'мало кадрів (' + fps.toFixed(1) + ' к/с)'; save(); toast('Відео смикалось — перемкнув запис у сумісний режим'); if (spOn && CAM.on && !CAM.rec) { camOff(); camStart(); } }
      else toast('Камера дала мало кадрів (' + fps.toFixed(0) + ' к/с) — надішліть діагностику');
    }
    if (micOn && !c.au) {
      if (path === 'фон') { WC.bad = true; S.ui.spWcBad = 'звук не записався'; save(); toast('Звук не записався — наступні відео в сумісному режимі'); if (spOn && CAM.on && !CAM.rec) { camOff(); camStart(); } }
      else toast('Звук не записався — надішліть діагностику (Налаштування → Спотер)');
    }
    spRender();
  }).catch(function (e) { sdg('перевірка ' + c.id + ' помилка: ' + (e && e.message)); });
}
/* 0.15: діагностика Спотера — що реально відбувається на телефоні (Налаштування → Спотер → Діагностика) */
function sdg(msg) { S.spDiag = S.spDiag || []; var d = new Date(); S.spDiag.push(('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) + ' ' + msg); if (S.spDiag.length > 80) S.spDiag.splice(0, S.spDiag.length - 80); try { console.log('[spotter] ' + msg); } catch (e) {} clearTimeout(sdg.t); sdg.t = setTimeout(save, 400); }
function mp4Job(op, blob) {
  return new Promise(function (res, rej) {
    var w; try { w = new Worker('mp4fix.js'); } catch (e) { return rej(e); }
    var t = setTimeout(function () { w.terminate(); rej(new Error('timeout')); }, 120000);
    w.onmessage = function (e) { clearTimeout(t); w.terminate(); if (e.data && e.data.ok) res(e.data); else rej(new Error(e.data && e.data.error || 'mp4')); };
    w.onerror = function (e) { clearTimeout(t); w.terminate(); rej(new Error(e && e.message || 'worker')); };
    w.postMessage({ id: 1, op: op, blob: blob });
  });
}
function mp4Sum(i) { if (!i) return '?'; return i.dur.toFixed(1) + 'с ' + i.tracks.map(function (t) { return t.type + ':' + t.codec + '×' + t.n; }).join(' ') + (i.frag ? ' frag' : ''); }
var galQ = [], galBusy = false;
// 0.11: Blob іде в Android одним потоком (127.0.0.1) — без base64 і без моста, пише фоновий потік у Movies/Racing Art.
function toGallery(c, manual) {
  if (!c || !isNative() || c.has === false) return;
  if (!manual && S.ui.spGal === false) return;
  if (galQ.indexOf(c.id) < 0) galQ.push(c.id);
  c.galSt = 'q'; galPaint(c); galNext();
}
function galNext() {
  if (galBusy || !galQ.length) return;
  if (CAM.rec) { setTimeout(galNext, 2000); return; }
  var id = galQ.shift(), c = null; (S.clips || []).forEach(function (x) { if (x.id === id) c = x; }); if (!c) return galNext();
  galBusy = true; c.galSt = 'up'; galPaint(c);
  function done(ok, uri) {
    galBusy = false; c.galSt = ok ? 'ok' : 'err'; c.gal = !!ok; if (uri) c.galUri = uri; if (ok) c.galOld = '';
    if (c.del) { if (ok && c.delGal) galDel(c); setTimeout(galNext, 300); return; } save(); galPaint(c); if (spOn && ui.spList) spRender(); else if ($('spov')) spoPlay(c.id, true);
    toast(ok ? 'Відео в Галереї · Movies/Racing Art' : 'Не вдалося зберегти в Галерею');
    setTimeout(galNext, 300);
  }
  vidFix(c).then(function () { return pGet('clip_' + c.id); }).then(function (blob) {
    if (!blob || c.del) { c.has = false; return done(false); }
    var sv = natSrv();
    if (!sv || !sv.port) return galLegacy(c, blob, done);
    var f = window.CapacitorWebFetch || fetch, u = 'http://127.0.0.1:' + sv.port + '/gallery?t=' + sv.tok + '&name=' + encodeURIComponent(galName(c)) + '&mime=' + encodeURIComponent((c.mime || 'video/mp4').split(';')[0]) + '&ts=' + c.ts + (c.galOld ? '&old=' + encodeURIComponent(c.galOld) : '');
    return f(u, { method: 'POST', body: blob }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) done(true, j.uri); else throw new Error(j && j.error || 'помилка'); })
      .catch(function () { galLegacy(c, blob, done); });
  }).catch(function () { done(false); });
}
// Запасний шлях (старий): шматки base64 через Filesystem. Повільний, лише якщо приймач недоступний.
function galLegacy(c, blob, done) {
  var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Filesystem;
  if (!P || !window.PWNative || !PWNative.gallery) return done(false);
  var ext = (c.mime || '').indexOf('webm') >= 0 ? '.webm' : '.mp4', tmp = 'gal_' + c.id + ext, n = Math.ceil(blob.size / CLIP_CH), i = 0;
  galCb[c.id] = function (ok) { done(ok); };
  function next() {
    if (i >= n) return P.getUri({ path: tmp, directory: 'CACHE' }).then(function (r) { PWNative.gallery(r.uri, galName(c), c.mime || 'video/mp4', c.id); });
    var part = blob.slice(i * CLIP_CH, (i + 1) * CLIP_CH);
    return b64Blob(part).then(function (dd) { var op = i === 0 ? P.writeFile({ path: tmp, data: dd, directory: 'CACHE' }) : P.appendFile({ path: tmp, data: dd, directory: 'CACHE' }); i++; return op; }).then(next);
  }
  next().catch(function () { delete galCb[c.id]; done(false); });
}
var galCb = {};
window.pwGallery = function (id, ok) { var f = galCb[id]; delete galCb[id]; if (f) f(!!ok); };
window.pwToast = function (t) { toast(t); };
/* 0.23: видалення відео. Копія в Галереї зникає лише за окремим вибором; Android звіряє папку й час запису в назві файлу (_РРРРММДД_ГГХХСС). */
function galDel(c) {
  if (!c.galUri || !window.PWNative || !PWNative.galDel) return;
  try { PWNative.galDel(c.galUri, galName(c).match(/_\d{8}_\d{6}/)[0], c.id); } catch (e) { window.pwGalDel(c.id, 'err'); }
}
window.pwGalDel = function (id, st) { toast(st === 'ok' ? 'Видалено і з Галереї телефона' : st === 'none' ? 'У Галереї телефона цього відео вже немає' : 'Не вдалося видалити з Галереї телефона'); };
function clipById(id) { return (S.clips || []).filter(function (c) { return c.id === id; })[0] || null; }
function clipDel(id, gal) {
  var c = clipById(id); if (!c) return;
  c.del = true; c.delGal = !!gal; galQ = galQ.filter(function (x) { return x !== id; });
  S.clips = S.clips.filter(function (x) { return x.id !== id; }); S.log = (S.log || []).filter(function (l) { return !(l.t === 'clip' && l.clip === id); });
  pDel('clip_' + id); pDel('clipth_' + id); if (urlCache['clipth_' + id]) { URL.revokeObjectURL(urlCache['clipth_' + id]); delete urlCache['clipth_' + id]; }
  save(); toast('Відео видалено');
  if (gal && c.gal) galDel(c);
}
function delClose() { var o = $('spdl'); if (o) o.remove(); return !!o; }
function delAsk(id) {
  var c = clipById(id); if (!c) return; delClose();
  var up = c.galSt === 'up', inGal = isNative() && (c.gal || up), can = inGal && (up || !!c.galUri) && !!(window.PWNative && PWNative.galDel), dr = c.st === 'dr';
  var keep = [inGal ? 'у Галереї телефона' : '', dr ? 'на Google Диску' : ''].filter(Boolean).join(' і ');
  var o = document.createElement('div'); o.id = 'spdl'; o.className = 'cpk spdl';
  o.innerHTML = '<div class="pkw" data-act="spDelNo"></div><div class="pk2 in" role="dialog" aria-label="Видалити відео"><div class="grab"></div><b class="dlh">Видалити відео?</b>' +
    '<div class="tm">' + esc(c.pilot) + ' · ' + esc(c.ses || '') + ' · ' + stamp({ ts: c.ts }) + '. Зникне з додатку разом із записом про заїзд у журналі. ' + (keep ? 'Копія ' + keep + ' залишиться.' : 'Іншої копії немає, повернути відео не вийде.') + '</div>' +
    '<button class="btn" data-act="spDelYes" data-id="' + c.id + '">' + (can ? 'Видалити лише з додатку' : 'Видалити') + '</button>' +
    (can ? '<button class="btn d" data-act="spDelYes" data-gal="1" data-id="' + c.id + '">Видалити і з Галереї телефона</button>' : '') +
    '<button class="btn s" data-act="spDelNo">Скасувати</button></div>';
  document.body.appendChild(o);
}
function galPaint(c) { var el = document.querySelector('[data-gst="' + c.id + '"]'); if (el) el.outerHTML = galSt(c); }
function galSt(c) {
  if (!isNative()) return '';
  var st = c.galSt || (c.gal ? 'ok' : ''), t = st === 'ok' ? 'У Галереї' : st === 'up' ? 'Зберігаю…' : st === 'q' ? 'У черзі' : st === 'err' ? 'Не збережено' : 'Не в Галереї';
  return '<span class="gst ' + (st || 'no') + '" data-gst="' + c.id + '">' + t + '</span>';
}
function clipSoon(ms) { clearTimeout(upT); upT = setTimeout(clipSync, ms || 800); }
function cellular() { var c = navigator.connection; return !!(c && c.type === 'cellular'); }
function b64Blob(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = function () { rej(r.error); }; r.readAsDataURL(blob); }); }
function clipRow(c) { return [stamp({ ts: c.ts }), c.evName || '', c.pilot, c.car, c.ses, dfmt(c.dur), +(c.size / 1048576).toFixed(1), c.url || '', c.id]; }
function clipProg(c) { var n = Math.max(1, Math.ceil(c.size / CLIP_CH)); return Math.min(100, Math.round((c.up || 0) / n * 100)); }
function clipPaint(c) { var el = document.querySelector('[data-cst="' + c.id + '"]'); if (el) el.outerHTML = clipSt(c); }
function clipSync(manual) {
  var sy = S.sync; if (upBusy || !sy.url) { if (manual && !sy.url) toast('Вкажи адресу скрипта'); return; }
  if (!manual && spOn && CAM.on) { clipSoon(20000); return; }
  if (!manual && S.ui.spWifi !== false && cellular()) return;
  if (typeof navigator.onLine === 'boolean' && !navigator.onLine) return;
  var c = null; S.clips.forEach(function (x) { if (!c && x.st !== 'dr' && x.has !== false) c = x; });
  if (!c) return;
  upBusy = true; c.st = 'up'; c.err = ''; clipPaint(c);
  (c.up ? Promise.resolve(c) : vidFix(c)).then(function () { return pGet('clip_' + c.id); }).then(function (blob) {
    if (!blob) { c.has = false; c.st = 'ph'; c.err = 'файл не знайдено'; throw new Error('no blob'); }
    var n = Math.ceil(blob.size / CLIP_CH);
    function next() {
      if (c.del) throw new Error('видалено');
      var i = c.up || 0; if (i >= n) return Promise.resolve({ done: true });
      var a = i * CLIP_CH, b = Math.min(blob.size, a + CLIP_CH);
      return b64Blob(blob.slice(a, b)).then(function (data) {
        var it = { op: 'clip', id: c.id, name: c.pilot + ' · ' + c.ses + ' · ' + stamp({ ts: c.ts }).replace(/[:\/]/g, '.') + (c.mime.indexOf('webm') >= 0 ? '.webm' : '.mp4'), mime: c.mime, idx: i, n: n, start: a, end: b, total: blob.size, data: data };
        return fetch(sy.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: sy.token, items: [it] }) }).then(function (r) { return r.json(); });
      }).then(function (r) {
        if (r && r.restart) { c.up = 0; return next(); }
        if (!r || !r.ok) throw new Error(r && (r.error || (r.errors && r.errors[0])) || 'помилка');
        c.up = i + 1; save(); clipPaint(c);
        if (r.done) { c.url = r.url || ''; return r; }
        return next();
      });
    }
    return Promise.resolve().then(next).then(function (r) {
      c.st = 'dr'; c.up = n; c.err = ''; if (c.tg === 'big') { c.tg = 'q'; tgSoon(500); }
      q({ op: 'upsert', sheet: 'Відео', id: c.id, row: clipRow(c) });
      if (S.ui.spFree) { pDel('clip_' + c.id); c.has = false; }
      save();
    });
  }).catch(function (e) {
    if (c.st === 'up') c.st = 'ph'; c.err = String(e && e.message || e); save(); setTimeout(function () { clipSoon(0); }, 60000);
  }).then(function () { upBusy = false; if (spOn) spRender(); var more = S.clips.some(function (x) { return x.st !== 'dr' && x.has !== false && !x.err; }); if (more) clipSoon(400); });
}
/* ---------- Telegram ---------- */
var TG_MAX = 49 * 1024 * 1024, tgBusy = false, TG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#f50a0b"/><path d="M5.6 11.6l10.9-4.3c.5-.2 1 .1.8.9l-1.9 8.8c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1l-6.5 4.1-2.8-.9c-.6-.2-.6-.6.2-.8z" fill="#fff"/></svg>';
function tgApi(m) { return 'https://api.telegram.org/bot' + S.tg.token + '/' + m; }
function wfetch(u, o) { return (window.CapacitorWebFetch || window.fetch).call(window, u, o); }
/* 0.15: назва відео й запис у журналі «Спотер» */
function clipTitle(c) {
  var n = 0; (S.clips || []).forEach(function (x) { if (x.ev === c.ev && x.pilot === c.pilot && (x.ses || '') === (c.ses || '') && x.ts <= c.ts) n++; });
  c.run = n || 1; var tan = String(c.pilot).indexOf(' × ') > 0;
  c.title = c.pilot + (tan ? ' · Парні' : '') + ' · ' + (c.ses || 'Заїзд') + ' · заїзд ' + c.run;
  return c.title;
}
function logClip(c) {
  if ((S.log || []).some(function (l) { return l.t === 'clip' && l.clip === c.id; })) return;
  S.log.push({ id: uid('l'), t: 'clip', ts: c.ts, day: dayStr(c.ts), ev: c.ev, clip: c.id, ids: c.ids || [], pilot: c.pilot, ses: c.ses, run: c.run, dur: c.dur, tan: String(c.pilot).indexOf(' × ') > 0 });
}
function tgCap(c) {
  var tan = String(c.pilot).indexOf(' × ') > 0, d = new Date(c.ts);
  return [c.pilot + (tan ? ' · Парні' : ''), c.ses + (c.run ? ' · заїзд ' + c.run : ''), (c.evName || '') + ' ' + ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2), c.car].filter(Boolean).join(' · ') + '\n#RacingArt';
}
function tgQueue(c) { if (!c || c.tg === 'ok') return; c.tg = 'q'; c.tgErr = ''; save(); tgSoon(300); }
var tgT = null; function tgSoon(ms) { clearTimeout(tgT); tgT = setTimeout(tgSync, ms || 500); }
function tgPaint(c) { var el = document.querySelector('[data-tgs="' + c.id + '"]'); if (el) el.outerHTML = tgBtn(c); }
function tgSync() {
  if (tgBusy || !S.tg.token || !S.tg.chat) return;
  if (CAM.rec) { tgSoon(5000); return; }
  if (typeof navigator.onLine === 'boolean' && !navigator.onLine) return;
  var c = null; (S.clips || []).forEach(function (x) { if (!c && x.tg === 'q') c = x; }); if (!c) return;
  tgBusy = true; c.tg = 'up'; tgPaint(c);
  var base = { chat_id: S.tg.chat }; if (S.tg.thread) base.message_thread_id = S.tg.thread;
  var p = (c.has === false ? Promise.resolve(null) : vidFix(c).then(function () { return pGet('clip_' + c.id); })).then(function (blob) {
    if (blob && blob.size <= TG_MAX) {
      var f = new FormData(); Object.keys(base).forEach(function (k) { f.append(k, base[k]); });
      f.append('caption', tgCap(c)); f.append('supports_streaming', 'true');
      f.append('video', blob, 'RacingArt_' + fsafe(c.pilot) + '_' + fsafe(c.ses) + (String(c.mime).indexOf('webm') >= 0 ? '.webm' : '.mp4'));
      return wfetch(tgApi('sendVideo'), { method: 'POST', body: f });
    }
    if (c.url) return wfetch(tgApi('sendMessage'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ text: tgCap(c) + '\n🎥 ' + c.url }, base)) });
    c.tg = 'big'; return null;
  }).then(function (r) {
    if (!r) return null; return r.json().then(function (j) { if (!j.ok) throw new Error(j.description || 'Telegram'); c.tg = 'ok'; c.tgMsg = j.result && j.result.message_id; toast('Відправлено в Telegram · ' + c.pilot); });
  }).catch(function (e) { c.tg = 'err'; c.tgErr = String(e && e.message || e); toast('Telegram: ' + c.tgErr); });
  p.then(function () { tgBusy = false; save(); tgPaint(c); if (spOn) spRender(); if ((S.clips || []).some(function (x) { return x.tg === 'q'; })) tgSoon(800); });
}
function tgBtn(c) {
  var st = c.tg || '', t = st === 'ok' ? 'У Telegram' : st === 'up' ? 'Надсилаю…' : st === 'q' ? 'У черзі' : st === 'big' ? 'Чекає Диск' : st === 'err' ? 'Повторити' : 'В Telegram';
  return '<button class="tgb ' + st + '" data-tgs="' + c.id + '" data-act="tgSend" data-id="' + c.id + '"' + (st === 'ok' || st === 'up' ? ' disabled' : '') + ' aria-label="' + t + '">' + TG_ICON + '<span>' + t + '</span></button>';
}
function tgBind() {
  if (!S.tg.token) return toast('Спершу вставте токен бота');
  ui.tgBinding = true; render(); var until = Date.now() + 60000, off = 0;
  function poll() {
    if (!ui.tgBinding) return;
    wfetch(tgApi('getUpdates?timeout=0&offset=' + off)).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.description || 'невірний токен');
      var hit = null; (j.result || []).forEach(function (u) { off = Math.max(off, u.update_id + 1); var m = u.message || u.channel_post; if (m && /^\/spotter/i.test(m.text || '')) hit = m; });
      if (hit) {
        S.tg.chat = String(hit.chat.id); S.tg.thread = hit.message_thread_id ? String(hit.message_thread_id) : '';
        var tn = hit.reply_to_message && hit.reply_to_message.forum_topic_created ? hit.reply_to_message.forum_topic_created.name : '';
        S.tg.title = (hit.chat.title || 'чат') + (tn ? ' / ' + tn : ''); ui.tgBinding = false; save(); render();
        wfetch(tgApi('getUpdates?offset=' + off));
        var body = { chat_id: S.tg.chat, text: 'Pit Wall підключено. Відео зі Спотера будуть тут.' }; if (S.tg.thread) body.message_thread_id = S.tg.thread;
        wfetch(tgApi('sendMessage'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        return toast('Гілку прив’язано: ' + S.tg.title);
      }
      if (Date.now() < until) setTimeout(poll, 2000); else { ui.tgBinding = false; render(); toast('Не побачив /spotter. Спробуйте ще раз'); }
    }).catch(function (e) { ui.tgBinding = false; render(); toast('Telegram: ' + (e && e.message || e)); });
  }
  poll();
}
function clipSt(c) {
  var t, k;
  if (c.st === 'dr') { t = 'На Диску'; k = 'dr'; } else if (c.st === 'up') { t = 'Вивантаження ' + clipProg(c) + '%'; k = 'up'; } else if (c.err) { t = 'Помилка, повторю'; k = 'er'; } else { t = c.has === false ? 'Файл видалено' : 'Лише в телефоні'; k = 'ph'; }
  return '<div class="cst ' + k + '" data-cst="' + c.id + '"><i></i>' + t + (c.st === 'up' ? '<div class="cpb"><b style="width:' + clipProg(c) + '%"></b></div>' : '') + '</div>';
}
var spOn = false, spPop = false;
function nat(fn, a) { try { if (window.PWNative && PWNative[fn]) return a === undefined ? PWNative[fn]() : PWNative[fn](a); } catch (e) {} }
function spOpen(list) {
  if (spOn) return; spOn = true; ui.spList = !!list; ui.spPick = false; shClose();
  var o = document.createElement('div'); o.id = 'spm'; o.className = 'spm'; o.setAttribute('data-rot', String(MOT.rot));
  o.innerHTML = '<canvas id="spcv" class="spvid"></canvas><video id="spvid" class="spsrc" playsinline muted autoplay poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></video><div id="spui"></div>';
  document.body.appendChild(o); CAM.video = $('spvid'); spTouch(o);
  nat('full', true); nat('spot', true); window.addEventListener('devicemotion', onMotion);
  try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function' && !S.ui.motOk) DeviceMotionEvent.requestPermission().then(function (r) { if (r === 'granted') { S.ui.motOk = 1; save(); } }).catch(function () {}); } catch (e) {}
  try { history.pushState({ sp: 1 }, ''); spPop = true; } catch (e) {}
  spRender(); if (!ui.spList) camStart();
}
function spExit() {
  if (!spOn) return; if (CAM.rec) camStop(true); else camOff();
  spOn = false; var o = $('spm'); if (o) o.remove(); CAM.video = null;
  nat('spot', false); sysTheme(); window.removeEventListener('devicemotion', onMotion); clipSoon(1500);
  if (spPop) { spPop = false; try { history.back(); } catch (e) {} }
  render();
}
window.addEventListener('popstate', function () { if (delClose()) { if (spOn) try { history.pushState({ sp: 1 }, ''); } catch (e) {} return; } if (!spOn) return; if (ui.spPick) { ui.spPick = false; spRender(); try { history.pushState({ sp: 1 }, ''); } catch (e) {} return; } spPop = false; spExit(); });
window.spKey = function () { if (spOn && !ui.spList && !ui.spPick) A.spRec(); };
function spFlash(t) { var f = $('spfl'); if (!f) return; f.textContent = t; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function spTouch(o) {
  var sx = 0, sy = 0, pd = 0, pz = 1, multi = false;
  o.addEventListener('touchstart', function (e) {
    if (ui.spList || ui.spPick) return;
    if (e.touches.length === 2) { multi = true; pd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); pz = CAM.z; return; }
    if (e.target.closest('button')) return; multi = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  o.addEventListener('touchmove', function (e) {
    if (e.touches.length === 2 && pd) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); camZoom(pz * d / pd, true); }
  }, { passive: true });
  o.addEventListener('touchend', function (e) {
    if (multi) { if (!e.touches.length) { multi = false; pd = 0; } return; }
    if (ui.spList || ui.spPick || CAM.rec || ui.spTan || e.target.closest('button') || !sx) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = 0;
    var a = MOT.rot === 90 ? dy : MOT.rot === -90 ? -dy : dx, b = MOT.rot ? dx : dy;
    if (Math.abs(a) < 60 || Math.abs(a) < Math.abs(b) * 1.4) return;
    var ps = spPilots(); if (ps.length < 2) return;
    var cur = spCur(), i = 0; ps.forEach(function (p, k) { if (cur && p.id === cur.id) i = k; });
    i = (i + (a < 0 ? 1 : -1) + ps.length) % ps.length; ui.spIds = [ps[i].id]; vib(10); spRender(); spFlash(ps[i].name);
  });
}
var ICS = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  flip: '<path d="M20 9V7a2 2 0 00-2-2h-3l-1.5-2h-3L9 5H6a2 2 0 00-2 2v2M4 15v2a2 2 0 002 2h12a2 2 0 002-2v-2"/><path d="M16 12l-4-3-4 3"/>',
  chev: '<path d="M7 10l5 5 5-5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'
};
function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
function spRender() {
  var o = $('spui'); if (!o) return; sysTheme();
  var e = ev(), P = spSel(), ss = sessionsFor(e), rec = !!CAM.rec, ps = spPilots();
  var pend = S.clips.filter(function (x) { return x.st !== 'dr' && x.has !== false; }).length;
  if (ui.spList) {
    if (CAM.on) camOff();
    var nat0 = isNative(), rows = S.clips.map(function (c) {
      return '<div class="gtile"><button class="gth" data-act="spPlay" data-id="' + c.id + '" data-pid="clipth_' + c.id + '" aria-label="Відтворити"><small>' + dfmt(c.dur).replace(/^0:/, '') + '</small>' + (c.gal ? '<i class="gok" aria-label="У Галереї"></i>' : '') + '</button>' +
        '<div class="gin"><b>' + esc(c.pilot) + '</b><span>' + esc(c.ses || '') + ' · ' + hhmm(c.ts) + ' · ' + mb(c.size) + ' МБ' + (c.au === '' ? ' · <em class="nos">без звуку</em>' : c.au === 'вимк' ? ' · звук вимк.' : '') + '</span><div class="gsts">' + galSt(c) + clipSt(c) + '</div></div>' +
        '<div class="gac">' + (nat0 && !c.gal && c.has !== false ? '<button class="ib" data-act="spGal" data-id="' + c.id + '" aria-label="Зберегти в Галерею">' + GAL_IC + '</button>' : '') + (S.tg.chat ? tgBtn(c) : '') +
        '<button class="ib d" data-act="spDel" data-id="' + c.id + '" aria-label="Видалити відео">' + BIN + '</button></div></div>';
    }).join('');
    var miss = nat0 ? S.clips.filter(function (c) { return !c.gal && c.has !== false; }).length : 0;
    o.innerHTML = '<div class="splh"><button class="spx" data-act="spExit" aria-label="Закрити">' + svg(ICS.x) + '</button><b>Галерея · ' + S.clips.length + '</b>' + '<div class="spha">' + (miss ? '<button class="ib" data-act="spGalAll" aria-label="Зберегти в Галерею телефона: ' + miss + '">' + SAVE_IC + '<em>' + miss + '</em></button>' : '') +
      (pend ? '<button class="ib" data-act="spSyncNow" aria-label="Вивантажити на Диск зараз: ' + pend + '">' + CLOUD_IC + '<em>' + pend + '</em></button>' : '') +
      (nat0 ? '<button class="ib" data-act="spPhotos" aria-label="Відкрити Галерею телефона">' + GAL_IC + '</button>' : '') + '</div></div>' +
      '<div class="splist ggrid">' + (rows || '<div class="empty">Відео ще немає. Поверніться до камери й зніміть перший проїзд.</div>') +
      '<div class="tm">' + (nat0 ? 'Кожне відео одразу копіюється в Галерею телефона: альбом «Racing Art» (Movies/Racing Art). ' : '') + 'На Google Диск вивантажується після виходу зі Спотера' + (S.ui.spWifi !== false ? ', коли є Wi-Fi' : '') + '.</div></div>' +
      '<div class="spdk"><button class="btn" data-act="spList">Камера</button></div>';
    hydrate(); return;
  }
  var lab = P.length ? spLabel(P) : 'Оберіть пілота', sub = [ui.spSes, spCars(P)].filter(Boolean).join(' · ');
  var zs = zStops().map(function (z) { var on = Math.abs(z - CAM.z) < 0.05; return '<button class="zc rt' + (on ? ' on' : '') + '" data-act="spZ" data-v="' + z + '">' + (on ? (z + '').replace('.', ',') + '×' : (z + '').replace('0.', '.').replace('.', ',')) + '</button>'; }).join('');
  var last = S.clips[0];
  var h = '<div class="spt"><button class="spx rt" data-act="spExit" aria-label="Закрити Спотер"' + (rec ? ' disabled' : '') + '>' + svg(ICS.x) + '</button>' +
    (rec ? '<div class="rec rt"><i></i><span id="rtm">0:00</span>' + (CAM.meta && CAM.meta.pre > 800 ? '<small>+' + Math.round(CAM.meta.pre / 1000) + ' с</small>' : '') + '</div>' : '<button class="spq rt" data-act="spQ">' + (CAM.on ? qLabel() : CAM.starting ? 'Камера…' : 'Камера вимкнена') + '</button>') +
    (CAM.on ? '<button class="spmic rt' + (CAM.noMic ? ' off' : micOff() ? ' mute' : '') + '" id="spmic" data-act="spMic" aria-label="Мікрофон: увімкнути або вимкнути звук">' + (CAM.noMic ? MIC_IC + '<span>Немає мікрофона</span>' : micOff() ? MICX_IC + '<span>Звук вимк.</span>' : MIC_IC + '<span class="lvl"><i></i><i></i><i></i><i></i><i></i></span>') + '</button>' : '<span class="spsp"></span>') + '</div>' +
    '<div class="spfl" id="spfl"></div>' +

    '<button class="tgt' + (rec ? ' tgr' : '') + '" data-act="spPick"' + (rec ? ' disabled' : '') + '><span class="tgi">' + P.map(function (p) { return pav(p); }).join('') + '</span><span class="tgt2"><b>' + esc(lab) + '</b><small>' + esc(sub || 'сесія не обрана') + '</small></span>' + (rec ? '' : '<i class="tgc">' + svg(ICS.chev) + '</i>') + '</button>' +
    '<div class="spbot"><div class="zrow">' + zs + '</div>' +
    '<div class="srow"><button class="thb rt" data-act="spList" aria-label="Відео"' + (rec ? ' disabled' : '') + '>' + (last ? '<span class="thi" data-pid="clipth_' + last.id + '"></span>' : svg(ICS.list)) + '<em>' + S.clips.length + '</em>' + (pend ? '<i class="pd"></i>' : '') + '</button>' +
    '<button class="rbtn' + (rec ? ' on' : '') + '" data-act="spRec" aria-label="' + (rec ? 'Зупинити запис' : 'Почати запис') + '"><i></i></button>' +
    '<button class="zb rt" data-act="spFlip" aria-label="Інша камера"' + (rec ? ' disabled' : '') + '>' + svg(ICS.flip) + '</button></div></div>';
  if (ui.spQ && !rec) {
    h += '<div class="pkw" data-act="spQ"></div><div class="pk2' + (ui.spQA ? ' in' : '') + '" role="dialog" aria-label="Якість відео"><div class="grab"></div><div class="kl">Розширення</div>' +
      '<div class="segn">' + QRES.map(function (r) { return '<button data-act="spRes" data-v="' + r[0] + '"' + (qRes() === r[0] ? ' class="on"' : '') + '>' + r[1] + '</button>'; }).join('') + '</div>' +
      '<div class="kl">Кадрів за секунду</div><div class="segn">' + QFPS.map(function (f) { return '<button data-act="spFps" data-v="' + f + '"' + (qFps() === f ? ' class="on"' : '') + '>' + f + '</button>'; }).join('') + '</div>' +
      '<div class="kl">Бітрейт</div><div class="segn"><button data-act="spLite" data-v="0"' + (!S.ui.spLite ? ' class="on"' : '') + '>Максимум</button><button data-act="spLite" data-v="1"' + (S.ui.spLite ? ' class="on"' : '') + '>Для Telegram</button></div>' +
      '<div class="tm">≈ ' + (qApply(), Math.round(REC_BPS / 8 / 1048576 * 60)) + ' МБ за хвилину' + (S.ui.spLite ? ', до 50 МБ влазить ≈ ' + Math.round(50 * 1048576 * 8 / REC_BPS) + ' с' : '') + '. ' + (qRes() === 2160 ? '4K: без запису до натискання, телефон гріється сильніше. ' : '') + (qFps() === 60 ? '60 к/с — плавніший занос, якщо камера телефона дає 60 у цьому режимі; фактичне значення видно на плашці. ' : '') + '</div>' +
      '<button class="btn" data-act="spQ">Готово</button></div>';
  }
  if (ui.spPick) {
    var sel = ui.spIds || [];
    h += '<div class="pkw" data-act="spPick"></div><div class="pk2' + (ui.spPickA ? ' in' : '') + '" role="dialog" aria-label="Кого знімаємо"><div class="grab"></div>' +
      '<div class="segn"><button data-act="spTan" data-v="0"' + (!ui.spTan ? ' class="on"' : '') + '>Соло</button><button data-act="spTan" data-v="1"' + (ui.spTan ? ' class="on"' : '') + '>Парні</button></div>' +
      (ui.spTan ? '<div class="tm">Перший — лід, другий — чейз.</div>' : '') +
      '<div class="pkg">' + (ps.length ? ps.map(function (p) { var k = sel.indexOf(p.id), car = carOf(p, e); return '<button class="pkp' + (k >= 0 ? ' on' : '') + '" data-act="spPilot" data-id="' + p.id + '">' + pav(p, 'lgx') + '<b>' + esc(p.name) + '</b><small>' + esc(car ? car.name : '') + '</small>' + (ui.spTan && k >= 0 ? '<em>' + (k ? 'ЧЕЙЗ' : 'ЛІД') + '</em>' : '') + '</button>'; }).join('') : '<div class="empty">Учасників не обрано. Налаштування → Учасники.</div>') + '</div>' +
      '<div class="segn">' + ss.map(function (x) { return '<button data-act="spSes" data-v="' + esc(x) + '"' + (x === ui.spSes ? ' class="on"' : '') + '>' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<button class="btn" data-act="spPick">Готово</button></div>';
  }
  o.innerHTML = h; hydrate();
  var ti = o.querySelector('.thi'); if (ti) { var pid = ti.getAttribute('data-pid'); pUrl(pid).then(function (u) { if (u) ti.style.backgroundImage = 'url(' + u + ')'; }); }
}
function spoPlay(id) {
  var c = null; S.clips.forEach(function (x) { if (x.id === id) c = x; }); if (!c) return;
  var old = $('spov'); if (old) old.remove();
  var o = document.createElement('div'); o.id = 'spov'; o.className = 'spov';
  function paint(url) {
    o.innerHTML = '<div class="spb">' + (url ? '<video src="' + url + '" controls playsinline autoplay></video>' : '<div class="empty">Файл у телефоні видалено' + (c.url ? '. Він на Диску.' : '') + '</div>') +
      '<div class="spa"><div class="tm">' + esc(c.pilot) + ' · ' + esc(c.ses) + ' · ' + stamp({ ts: c.ts }) + (c.pre > 800 ? ' · +' + Math.round(c.pre / 1000) + ' с до старту' : '') + '</div>' +
      ((c.marks || []).length ? '<div class="mkl">' + c.marks.map(function (m) { return '<button class="mk" data-seek="' + (m.t / 1000) + '">' + esc(m.k) + ' · ' + dfmt(m.t).replace(/^0:/, '') + '</button>'; }).join('') + '</div>' : '') +
      clipLinks(c) +
      (c.url ? '<button class="btn s" data-act="spDrive" data-id="' + c.id + '">Відкрити на Диску</button>' : '') +
      (isNative() && c.gal && c.galUri ? '<button class="btn s" data-act="spView" data-id="' + c.id + '">Відкрити в Галереї телефона</button>' : '') +
      (isNative() && !c.gal && url ? '<button class="btn s" data-act="spGal" data-id="' + c.id + '">Зберегти в Галерею телефона</button>' : '') +
      (S.tg.chat ? tgBtn(c) : '') +
      (!isNative() && url && navigator.canShare ? '<button class="btn s" data-act="spShare" data-id="' + c.id + '">Зберегти у Фото / Поділитися</button>' : '') +
      (c.st === 'dr' && c.has !== false ? '<button class="btn s" data-act="spFree" data-id="' + c.id + '">Звільнити пам’ять телефона</button>' : '') +
      '<button class="btn d" data-act="spDel" data-id="' + c.id + '">Видалити відео</button>' +
      '<button class="btn" data-act="spClose">Закрити</button></div></div>';
  }
  document.body.appendChild(o);
  o.addEventListener('click', function (e) { var b = e.target.closest('[data-seek]'), v = o.querySelector('video'); if (b && v) { try { v.currentTime = +b.getAttribute('data-seek'); v.play(); } catch (x) {} } });
  if (c.has === false) paint(''); else pGet('clip_' + c.id).then(function (b) { paint(b ? URL.createObjectURL(b) : ''); });
}
function clipTires(c) {
  return (S.log || []).filter(function (l) { return l.t === 'tire_replace' && l.ev === c.ev && (!c.ses || l.ses === c.ses) && String(c.pilot).split(' × ').indexOf(l.pilot) >= 0 && Math.abs(l.ts - c.ts) < 20 * 60000; });
}
function clipLinks(c) { var t = clipTires(c); return t.length ? '<div class="tm">Заміни гуми поруч: ' + t.map(function (l) { return hhmm(l.ts) + ' ' + esc(l.pilot) + ' · ' + fmt(l.qty) + ' шт'; }).join(', ') + '</div>' : ''; }
function clipFor(l) {
  var r = null; if (l.t === 'clip') { (S.clips || []).forEach(function (c) { if (c.id === l.clip) r = c; }); return r; }
  return null;
  (S.clips || []).forEach(function (c) { if (!r && c.ev === l.ev && (!c.ses || c.ses === l.ses) && String(c.pilot).split(' × ').indexOf(l.pilot) >= 0 && Math.abs(l.ts - c.ts) < 20 * 60000) r = c; });
  return r;
}
var DEF_UDL = 'https://udl.com.ua/national-rankings?championship=udc-winter-training-sessions-2026&class=semi-pro&organizer=ukrainian-drift-championship&scope=personal&year=2026';
function udlUrl() { var e = ev(); return e.udl || S.udlLast || DEF_UDL; }
function httpText(url) {
  var H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.CapacitorHttp;
  if (H && isNative()) return H.request({ url: url, method: 'GET', responseType: 'text', headers: { Accept: 'text/html' } }).then(function (r) { if (r.status >= 400) throw new Error('HTTP ' + r.status); return typeof r.data === 'string' ? r.data : String(r.data); });
  var px = udlProxy();
  if (px && /^https:\/\/udl\.com\.ua\//.test(url)) return fetch(px + (px.indexOf('?') < 0 ? '?' : '&') + 'u=' + encodeURIComponent(url), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) { if (/^\s*\{"ok":false/.test(t)) throw new Error(JSON.parse(t).error || 'проксі'); if (/^\s*\{"ok":true,"ping"/.test(t)) throw new Error('оновіть скрипт до v3.6'); return t; });
  return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }, function (e) { if (!isNative() && /udl\.com\.ua/.test(url)) throw new Error('потрібен проксі (Налаштування → iPhone)'); throw e; });
}
function udlProxy() { return isNative() ? '' : (S.udlProxy || (S.sync && S.sync.url) || ''); }
function cl(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
function udlParse(html) {
  var d = new DOMParser().parseFromString(html, 'text/html'), links = [].slice.call(d.querySelectorAll('a[href*="/drivers/"]')), rows = [], seen = {}, heads = [];
  var tb = null; [].slice.call(d.querySelectorAll('table')).forEach(function (t) { if (!tb && t.querySelector('a[href*="/drivers/"]')) tb = t; });
  var evl = []; if (tb) { var hr0 = tb.querySelector('thead tr') || tb.querySelector('tr'); if (hr0) [].slice.call(hr0.querySelectorAll('a[href*="/events/"]')).forEach(function (a) { evl.push(a.getAttribute('href')); }); }
  if (tb) { var hr = tb.querySelector('thead tr') || tb.querySelector('tr'); heads = hr ? [].slice.call(hr.children).map(function (x) { return cl(x.textContent); }) : []; }
  links.forEach(function (a) {
    var slug = (a.getAttribute('href').split('/drivers/')[1] || '').split(/[?#\/]/)[0]; if (!slug || seen[slug]) return;
    var row = a.closest('tr') || a.parentElement && a.parentElement.parentElement; if (!row) return; seen[slug] = 1;
    var cells = [].slice.call(row.children).map(function (x) { return cl(x.textContent); });
    var nums = cells.map(function (x) { return parseFloat(String(x).replace(',', '.')); });
    var place = parseInt(cells[0], 10); if (isNaN(place)) place = rows.length + 1;
    var sum = nums[nums.length - 1]; if (isNaN(sum)) sum = 0;
    var st = []; if (heads.length === cells.length) for (var i = 3; i < cells.length - 2; i++) if (cells[i] && !/^[-–—]?$/.test(cells[i]) && cells[i] !== '0') st.push({ h: heads[i], v: cells[i] });
    rows.push({ place: place, name: cl(a.textContent) || cells[1], slug: slug, team: cells[2] || '', sum: sum, st: st });
  });
  if (!rows.length) throw new Error('таблицю не знайдено');
  var title = cl((d.querySelector('h1') || {}).textContent || '');
  if (!evl.length) [].slice.call(d.querySelectorAll('a[href*="/events/"]')).forEach(function (a) { var h = a.getAttribute('href'); if (evl.indexOf(h) < 0) evl.push(h); });
  return { rows: rows, title: title, ts: Date.now(), evl: evl };
}
var DEF_EVT = 'https://udl.com.ua/events/udc-winter-round-1-hrupa-a/broadcast';
function evtUrl(r) {
  var e = ev(); if (e.udlEvt) return e.udlEvt;
  var l = r && r.evl && r.evl.length ? r.evl[r.evl.length - 1] : ''; if (!l) return DEF_EVT;
  var m = /\/events\/([^\/?#]+)/.exec(l); return m ? 'https://udl.com.ua/events/' + m[1] + '/broadcast' : DEF_EVT;
}
function battleParse(html, name) {
  var d = new DOMParser().parseFromString(html, 'text/html'), H = /^(\d+)\s+№\s*(\d+)\s+(.+?)\s+(\d+(?:[.,]\d+)?)$/, R = /^№\s*(\d+)\s+(.+?)\s+(\d+)\s*[-–:]\s*(\d+)\s+проти\s+(\d+)\s*[-–:]\s*(\d+)$/i;
  var secs = [], cur = null, all = d.body ? d.body.querySelectorAll('*') : [];
  function own(el, re) { var t = cl(el.textContent); if (!re.test(t)) return null; for (var k = 0; k < el.children.length; k++) if (re.test(cl(el.children[k].textContent))) return null; return t; }
  for (var i = 0; i < all.length; i++) {
    var el = all[i], t;
    if ((t = own(el, H))) { var m = H.exec(t); cur = { place: +m[1], num: m[2], name: m[3], pts: parseFloat(m[4].replace(',', '.')), b: [] }; secs.push(cur); continue; }
    if (cur && (t = own(el, R))) { var r = R.exec(t); cur.b.push({ num: r[1], opp: r[2], l: +r[3], c: +r[4], ol: +r[5], oc: +r[6] }); }
  }
  var first = String(name || '').toLowerCase(), sec = null;
  secs.forEach(function (x) { if (!sec && x.b.length && x.name.toLowerCase() === first) sec = x; });
  secs.forEach(function (x) { if (!sec && x.b.length && first && x.name.toLowerCase().indexOf(first.split(' ')[0]) >= 0 && x.name.toLowerCase().indexOf(first.split(' ').slice(-1)[0]) >= 0) sec = x; });
  var title = cl((d.querySelector('h1') || {}).textContent || '');
  return { sec: sec, title: title, n: secs.length, ts: Date.now() };
}
function udlTitle(url) { var m = /championship=([^&]+)/.exec(url), c = /class=([^&]+)/.exec(url); return (m ? decodeURIComponent(m[1]).replace(/-/g, ' ').toUpperCase() : 'Рейтинг') + (c ? ' · ' + c[1].toUpperCase() : ''); }
function udlOpen(pid, rb) {
  rb = true;
  var p = pilotById(pid); if (!p) return; var url = udlUrl(), old = $('udl'); if (old) old.remove();
  var o = document.createElement('div'); o.id = 'udl'; o.className = 'cpk';
  o.innerHTML = '<div class="pkw" data-close="1"></div><div class="pk2 in udlb" role="dialog" aria-label="Рейтинг"><div class="grab"></div><div id="udlc"><div class="empty">Завантажую рейтинг…</div></div></div>';
  o.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) return o.remove();
    var b = e.target.closest('[data-udl]'); if (b) { p.udl = b.getAttribute('data-udl'); rebind = false; save(); enqPilot(p); toast('Профіль UDL прив’язано'); o.remove(); return histOpen(pid); }
    if (e.target.closest('[data-rebind]')) { rebind = true; paint(S.udlCache && S.udlCache[url]); }
    if (e.target.closest('[data-hist]')) { o.remove(); return histOpen(pid); }
    var w = e.target.closest('[data-web]'); if (w) { if (window.PWNative && PWNative.open) nat('open', url); else window.open(url, '_blank'); }
    if (e.target.closest('[data-rel]')) { load(); }
    var ev2 = e.target.closest('[data-evt]'); if (ev2) { var u2 = ev2.getAttribute('data-evt'); if (window.PWNative && PWNative.open) nat('open', u2); else window.open(u2, '_blank'); }
  });
  document.body.appendChild(o);
  var rebind = !!rb, qv = '';
  function bindView(c, hd, r) {
    c.innerHTML = hd + '<div class="tm">Хто з бази UDL — ' + esc(p.name) + '? Один раз, далі запам’ятаю.</div><input id="udq" class="udq" type="search" placeholder="Пошук: прізвище або ім’я" autocomplete="off" value="' + esc(qv) + '"><div class="udl" id="udlist"><div class="tm">Завантажую базу пілотів…</div></div>' + (p.udl ? '<button class="lnk" data-close="1">Скасувати</button>' : '');
    var inp = $('udq'), base = (r ? r.rows : []).map(function (x) { return { slug: x.slug, name: x.name, sub: x.team, pl: x.place, sum: x.sum }; }), all = null;
    function draw() {
      var box = $('udlist'); if (!box) return; var q = udlNorm(qv).trim(), seen = {}, items = [];
      var first = udlNorm(p.name.split(' ')[0]), src = base.concat((all || []).map(function (x) { return { slug: x.slug, name: x.name, sub: x.car }; }));
      src.forEach(function (x) { if (seen[x.slug]) return; var n = udlNorm(x.name + ' ' + x.slug); if (q ? q.split(/\s+/).every(function (w) { return n.indexOf(w) >= 0; }) : n.indexOf(first) >= 0) { seen[x.slug] = 1; items.push(x); } });
      box.innerHTML = items.length ? items.slice(0, 40).map(function (x) { return '<button class="udr' + (x.slug === p.udl ? ' mine' : '') + '" data-udl="' + esc(x.slug) + '"><i>' + (x.pl || '') + '</i><span>' + esc(x.name) + '<small>' + esc(x.sub || '') + '</small></span>' + (x.sum != null ? '<b>' + fmt(x.sum) + '</b>' : '') + '</button>'; }).join('') : '<div class="tm">' + (all ? 'Нікого не знайдено.' : 'Завантажую базу пілотів…') + '</div>';
    }
    inp.addEventListener('input', function () { qv = inp.value; draw(); });
    draw(); drvAll().then(function (l) { all = l; draw(); }).catch(function () { all = []; draw(); });
  }
  function lastStage(me) {
    var x = me && me.st && me.st.length ? me.st[me.st.length - 1] : null; if (!x) return null;
    var pts = parseFloat(String(x.v).replace(',', '.')), pl = /Місце:?\s*(\d+)/i.exec(x.v);
    return { name: x.h.replace(/\s+\d{1,2}\s+\S+\.?$/, ''), pts: isNaN(pts) ? null : pts, place: pl ? +pl[1] : null };
  }
  function paint(r, err) {
    var c = $('udlc'); if (!c) return;
    if (!r && err && (rebind || !p.udl)) { if ($('udq')) return; bindView(c, '<div class="udh">' + avatar(p, 'md') + '<div><b class="udn">' + esc(p.name) + '</b><small>Прив’язка профілю UDL</small></div></div>', null); hydrate(); return; }
    if (!r) { c.innerHTML = '<div class="empty">' + (err ? 'Не вдалося завантажити: ' + esc(err) : 'Завантажую рейтинг…') + '</div><div class="f2"><button class="btn s" data-rel="1">Ще раз</button><button class="btn s" data-web="1">На сайті</button></div>'; return; }
    var me = null; r.rows.forEach(function (x) { if (p.udl && x.slug === p.udl) me = x; });
    var hd = '<div class="udh">' + avatar(p, 'md') + '<div><b class="udn">' + esc(me ? me.name : p.name) + '</b><small>' + esc(udlTitle(url)) + '</small></div></div>';
    if (rebind || !p.udl) { if ($('udq')) return; bindView(c, hd, r); hydrate(); return; }
    if (!me) {
      c.innerHTML = hd + '<div class="empty">' + esc(p.name) + ' не виступає в цьому рейтингу (' + esc(udlTitle(url)) + ').</div><div class="f2"><button class="btn" data-hist="1">Історія виступів</button><button class="btn s" data-rebind="1">Змінити профіль</button></div>';
      hydrate(); return;
    }
    var ls = lastStage(me);
    c.innerHTML = hd +
      '<div class="udbig"><span class="kl">Загальне місце</span><b>P' + me.place + '</b><small>з ' + r.rows.length + ' пілотів</small></div>' +
      '<div class="udk2"><div><span class="kl">Загальні очки</span><b>' + fmt(me.sum) + '</b></div>' +
      '<div><span class="kl">Останній етап</span><b>' + (ls && ls.place ? 'P' + ls.place : '—') + (ls && ls.pts != null ? ' · ' + fmt(ls.pts) : '') + '</b></div></div>' +
      '<div id="udbt" class="udbt"><div class="tm">Завантажую заїзди етапу…</div></div>' +
      '<div class="udf"><span class="tm">udl.com.ua · ' + hhmm(r.ts) + (err ? ' · офлайн' : '') + '</span><button class="lnk" data-rel="1">Оновити</button><button class="lnk" data-web="1">На сайті</button></div>';
    hydrate(); battles(r, me);
  }
  function battles(r, me) {
    var eu = evtUrl(r); S.udlBt = S.udlBt || {};
    function show(b, err) {
      var box = $('udbt'); if (!box) return;
      if (!b || !b.sec) { box.innerHTML = '<div class="tm">' + (err ? 'Заїзди етапу не завантажились.' : b ? 'Заїзди пілота на сторінці етапу не знайдено.' : 'Завантажую заїзди етапу…') + '</div><button class="lnk" data-evt="' + esc(eu) + '">Відкрити сітку етапу на сайті</button>'; return; }
      var x = b.sec, w = 0, lo = 0;
      var rows = x.b.map(function (t) { var mine = t.l + t.c, his = t.ol + t.oc, k = mine > his ? 'w' : mine < his ? 'l' : 'd'; if (k === 'w') w++; if (k === 'l') lo++;
        return '<div class="btr ' + k + '"><span class="bto"><small>№' + esc(t.num) + '</small>' + esc(t.opp) + '</span><span class="bts"><b>' + t.l + '·' + t.c + '</b><i>' + mine + ':' + his + '</i><b>' + t.ol + '·' + t.oc + '</b></span></div>'; }).join('');
      box.innerHTML = '<div class="bth"><span class="kl">' + esc(b.title || 'Етап') + '</span><span class="tm">' + w + ' перемог · ' + lo + ' поразок</span></div><div class="btl"><div class="btr bhd"><span class="bto">Суперник</span><span class="bts"><b>Лід·Чейз</b><i>Σ</i><b>Суперник</b></span></div>' + rows + '</div>' +
        '<button class="lnk" data-evt="' + esc(eu) + '">Відкрити сітку етапу на сайті</button>';
    }
    show(S.udlBt[eu + '|' + me.slug] || null);
    httpText(eu).then(function (h) { var b = battleParse(h, me.name); S.udlBt = {}; S.udlBt[eu + '|' + me.slug] = b; save(); show(b); }).catch(function () { show(S.udlBt[eu + '|' + me.slug] || null, true); });
  }
  function load() {
    S.udlCache = S.udlCache || {}; paint(S.udlCache[url] || null);
    httpText(url).then(function (h) { var r = udlParse(h); S.udlCache = {}; S.udlCache[url] = r; S.udlLast = url; save(); paint(r); })
      .catch(function (e) { paint(S.udlCache[url] || null, String(e && e.message || e)); });
  }
  load();
}
/* 0.08 — Історія виступів пілота (udl.com.ua: сторінка пілота + турнірні таблиці чемпіонатів) */
var UDL_HOST = 'https://udl.com.ua', HIST_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8M10 17h4v3h-4z"/></svg>';
var UA_MON = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
function uaDate(s) { var m = /(\d{1,2})\s+(\S+)\s+(\d{4})/.exec(s || ''); if (!m) return { t: 0, d: cl(s) }; var mo = UA_MON.indexOf(m[2].toLowerCase()); return { t: mo < 0 ? 0 : new Date(+m[3], mo, +m[1]).getTime(), d: (m[1].length < 2 ? '0' : '') + m[1] + '.' + (mo < 0 ? '??' : (mo < 9 ? '0' : '') + (mo + 1)) + '.' + m[3].slice(2) }; }
function hKey(s) { return cl(s).toLowerCase().replace(/[—–-]/g, '-').replace(/\s*·\s*/g, '·'); }
function slugOf(href, kind) { return (String(href || '').split('/' + kind + '/')[1] || '').split(/[?#\/]/)[0]; }
function drvParse(html) {
  var d = new DOMParser().parseFromString(html, 'text/html'), rows = [], st = {};
  [].slice.call(d.querySelectorAll('div')).forEach(function (el) {
    var t = cl(el.textContent).toLowerCase(), k = t === 'подій' ? 'ev' : t === 'перемог' ? 'win' : t === 'подіумів' ? 'pod' : '';
    if (k && !el.children.length && el.nextElementSibling && st[k] == null) { var n = parseInt(cl(el.nextElementSibling.textContent), 10); if (!isNaN(n)) st[k] = n; }
  });
  [].slice.call(d.querySelectorAll('a[href*="/events/"]')).forEach(function (a) {
    var cell = a.parentElement, row = cell && cell.parentElement; if (!row || row.children.length !== 3 || row.children[0] !== cell) return;
    var sp = cell.querySelector('span'), dt = uaDate(cl(row.children[1].textContent)), pt = cl(row.children[2].textContent), pl = parseInt(pt, 10);
    rows.push({ ev: slugOf(a.getAttribute('href'), 'events'), name: cl(a.textContent), champ: sp ? cl(sp.textContent) : '', date: dt.d, t: dt.t, place: isNaN(pl) ? null : pl });
  });
  var img = d.querySelector('img[alt^="Фото пілота"]');
  return { name: cl((d.querySelector('h1') || {}).textContent || ''), stats: st, photo: img ? img.getAttribute('src') : '', rows: rows };
}
function chListParse(html) {
  var d = new DOMParser().parseFromString(html, 'text/html'), map = {};
  [].slice.call(d.querySelectorAll('a[href*="/championships/"]')).forEach(function (a) {
    var slug = slugOf(a.getAttribute('href'), 'championships'), img = a.querySelector('img'), h = a.querySelector('h3'); if (!slug || (!img && !h)) return;
    var cls = ''; [].slice.call(a.querySelectorAll('span')).forEach(function (s) { var t = cl(s.textContent); if (!cls && /^(semi-pro|pro(\s*-?\s*\d)?)$/i.test(t)) cls = t.toUpperCase(); });
    var y = /(\d{4})\s*рік/.exec(a.textContent || ''), o = { slug: slug, cls: cls, year: y ? +y[1] : 0, title: cl(h ? h.textContent : img.getAttribute('alt')) };
    if (img && img.getAttribute('alt')) map[hKey(img.getAttribute('alt'))] = o;
    if (h) map[hKey(cl(h.textContent) + (o.year ? ' ' + o.year : ''))] = map[hKey(cl(h.textContent) + (o.year ? ' ' + o.year : ''))] || o;
  });
  return map;
}
function standParse(html, slug) {
  var d = new DOMParser().parseFromString(html, 'text/html'), head = null;
  [].slice.call(d.querySelectorAll('div')).forEach(function (el) {
    if (head || el.children.length || cl(el.textContent) !== 'Поз.') return;
    var h = el.parentElement && el.parentElement.parentElement; if (h && h.nextElementSibling && h.nextElementSibling.querySelector('a[href*="/drivers/"]')) head = h;
  });
  if (!head) throw new Error('таблицю не знайдено');
  var stages = [].slice.call(head.querySelectorAll('[title]')).map(function (x) { var c = x.querySelector('div'); return { t: x.getAttribute('title'), city: c ? cl(c.textContent) : '' }; });
  var rows = [].slice.call(head.nextElementSibling.children).filter(function (r) { return r.querySelector('a[href*="/drivers/"]'); }), me = null;
  rows.forEach(function (r) {
    var a = r.querySelector('a[href*="/drivers/"]'); if (me || slugOf(a.getAttribute('href'), 'drivers') !== slug) return;
    var pos = parseInt(cl((r.querySelector('.unskew-text') || r.querySelector('div')).textContent), 10), fx = r.querySelector('.flex-1'), tot = parseFloat(cl(r.lastElementChild.textContent).replace(',', '.'));
    var cells = fx ? [].slice.call(fx.children).map(function (c) { var tip = c.querySelector('[role="tooltip"]'), sp = c.querySelector('span'), v = parseFloat(cl(sp ? sp.textContent : c.textContent).replace(',', '.')); return { v: isNaN(v) ? null : v, info: tip ? cl(tip.textContent) : '' }; }) : [];
    me = { pos: isNaN(pos) ? null : pos, total: isNaN(tot) ? 0 : tot, cells: cells };
  });
  return { stages: stages, me: me, n: rows.length, title: cl((d.querySelector('h1') || {}).textContent || '') };
}
/* 0.17: сторінка етапу (/events/<slug>/broadcast) — «Таблиця дня»: кожен з кожним, у клітинці бали лід-чейз */
function dayParse(html, name) {
  var d = new DOMParser().parseFromString(html, 'text/html'), tb = null;
  [].slice.call(d.querySelectorAll('table')).forEach(function (t) { if (!tb && t.tHead && /ЛІД/i.test(t.tHead.textContent) && /ЧЕЙЗ/i.test(t.tHead.textContent)) tb = t; });
  if (!tb) throw new Error('таблицю дня не знайдено');
  var heads = [].slice.call(tb.tHead.rows[0].cells).map(function (c) { return cl(c.getAttribute('title') || c.textContent); }), n = heads.length - 5;
  var rows = [].slice.call(tb.tBodies[0].rows).map(function (r) {
    var c = [].slice.call(r.cells), nm = r.querySelector('[data-pilot-name]') || r.querySelector('[title]'), pl = r.querySelector('[data-place]');
    var cells = c.slice(1, 1 + n).map(function (x) { var m = /(\d+)\s*[-–]\s*(\d+)/.exec(cl(x.textContent)); return m ? [+m[1], +m[2]] : null; });
    var q = cl((c[c.length - 2] || {}).textContent || ''), qm = /([+-]?\d+)/.exec(q), qp = /(\d+)\s*місц/.exec(q);
    return { name: cl(nm ? (nm.getAttribute('title') || nm.textContent) : c[0].textContent), num: (/№\s*(\d+)/.exec(c[0].textContent) || [])[1] || '', place: pl ? parseInt(cl(pl.textContent), 10) : null,
      cells: cells, lead: parseInt(cl(c[c.length - 4].textContent), 10) || 0, chase: parseInt(cl(c[c.length - 3].textContent), 10) || 0, qual: qm ? +qm[1] : null, qplace: qp ? +qp[1] : null, total: parseFloat(cl(c[c.length - 1].textContent)) || 0 };
  });
  var key = String(name || '').toLowerCase().split(/\s+/).filter(Boolean), me = -1;
  rows.forEach(function (r, i) { var n2 = r.name.toLowerCase(); if (me < 0 && key.length && key.every(function (k) { return n2.indexOf(k) >= 0; })) me = i; });
  var title = cl(d.title || '').replace(/^Трансляція\s*[—-]\s*/, '').replace(/\s*-\s*Ukraine Drift Leagues\s*$/i, '');
  if (me < 0) return { title: title, n: rows.length, me: null };
  var R = rows[me], col = me, b = [];
  // стовпці таблиці йдуть у тому ж порядку, що й рядки
  rows.forEach(function (o, j) { if (j === me) return; var a = R.cells[j], z = o.cells[col]; if (!a) return; var s1 = a[0] + a[1], s2 = z ? z[0] + z[1] : null; b.push({ opp: o.name, num: o.num, l: a[0], c: a[1], ol: z ? z[0] : null, oc: z ? z[1] : null, res: s2 === null ? '' : s1 > s2 ? 'w' : s1 < s2 ? 'l' : 'd' }); });
  return { title: title, n: rows.length, me: { place: R.place, lead: R.lead, chase: R.chase, qual: R.qual, qplace: R.qplace, total: R.total, b: b } };
}
/* ---------- 0.20: усі змагання UDL. Сторінка пілота не показує подій поза чемпіонатами (DSL New Year Drift Day),
   тому список /events звіряється з сіткою й таблицею кожного етапу. ---------- */
var UDL_EVERY = 36e5, memo = {};
function hget(u, force) {
  var m = memo[u]; if (m && !force && Date.now() - m.t < 3e5) return m.p;
  var o = memo[u] = { t: Date.now(), p: httpText(u) };
  o.p.catch(function () { if (memo[u] === o) delete memo[u]; }); setTimeout(function () { if (memo[u] === o) delete memo[u]; }, 3e5);
  return o.p;
}
function pool(items, n, fn) { var i = 0; function run() { if (i >= items.length) return Promise.resolve(); return Promise.resolve(fn(items[i++])).then(run); } var a = []; while (n--) a.push(run()); return Promise.all(a); }
/* у списку подій немає року: список іде від нових до старих; усе, що нижче першої завершеної, — у минулому */
function evDate(txt, past, before) {
  var re = /(\d{1,2})\s+([а-яіїєґ]{3})[а-яіїєґ]*\.?/gi, m, a = [], now = Date.now();
  while ((m = re.exec(txt))) { var mo = -1; UA_MON.forEach(function (x, i) { if (x.slice(0, 3) === m[2].toLowerCase()) mo = i; }); if (mo >= 0) a.push([+m[1], mo]); }
  if (!a.length) return null;
  var y = new Date(now).getFullYear() + 1, mk = function (q, yy) { return new Date(yy, q[1], q[0]).getTime(); };
  if (past) while (mk(a[0], y) > Math.min(now, before + 3 * 864e5)) y--; else while (mk(a[0], y - 1) > now - 60 * 864e5) y--;
  var e = a[1] || a[0], t = mk(a[0], y), end = mk(e, y); if (end < t) end = mk(e, y + 1);
  return { t: t, end: end };
}
var EVD = /^\d{1,2}\s+[а-яіїєґ]{3,}\.?,?/i;
function evListParse(html, before) {
  var d = new DOMParser().parseFromString(html, 'text/html'), out = [];
  [].slice.call(d.querySelectorAll('a[href*="/events/"]')).forEach(function (a) {
    var h = a.querySelector('h3'), slug = slugOf(a.getAttribute('href'), 'events'); if (!h || !slug || out.some(function (x) { return x.s === slug; })) return;
    var sp = [].slice.call(a.querySelectorAll('span')).map(function (x) { return cl(x.textContent); }), done = sp.indexOf('Завершено') >= 0, past = done || before < Infinity;
    var dt = sp.map(function (x) { return EVD.test(x) ? evDate(x, past, before) : null; }).filter(Boolean)[0]; if (!dt) return;
    var di = sp.findIndex(function (x) { return EVD.test(x); }), pl = sp[di + 1] || '';
    if (past) before = dt.t;
    var last = a.querySelector('.border-t span');
    out.push({ s: slug, n: cl(h.textContent), ch: last ? cl(last.textContent) : '', pl: pl === '-' || (last && pl === cl(last.textContent)) ? '' : pl, t: dt.t, end: dt.end, done: done });
  });
  return out;
}
/* /events/<slug>/broadcast: сітка (раунди, пари), п'єдестал, кваліфікація або «Таблиця дня» */
function evParse(html, slug) {
  var d = new DOMParser().parseFromString(html, 'text/html'), me = 'a[href$="/drivers/' + slug + '"]', r = { p: null, r: '', q: null, b: [] }, found = false, round = '', main = d.querySelector('main') || d.body;
  if (!main || !main.querySelector(me)) return null;
  [].slice.call(main.querySelectorAll('div,span,a,tr,h3')).forEach(function (el) {
    var t = [].slice.call(el.childNodes).every(function (z) { return z.nodeType !== 1 || /^svg$/i.test(z.nodeName); }) ? cl(el.textContent) : '';
    if (/^(Топ-\d+|Півфінал|Фінал|1-2 місце|3-4 місце.*)$/i.test(t)) { round = /^1-2/.test(t) ? 'Фінал' : /^3-4/.test(t) ? 'За 3 місце' : t; return; }
    if (/^match_/.test(el.id || '') && el.querySelector(me)) {
      found = true;
      var ps = [].slice.call(el.querySelectorAll('a[href*="/drivers/"]')).map(function (a) { var row = a.closest('.group') || a.parentElement, sp = row.querySelectorAll('span'); return { s: slugOf(a.getAttribute('href'), 'drivers'), num: sp[0] ? cl(sp[0].textContent) : '', name: sp[1] ? cl(sp[1].textContent) : '', w: /(^|\s)font-bold(\s|$)/.test(row.className), l: /opacity-50/.test(row.className) }; });
      var a1 = ps.filter(function (x) { return x.s === slug; })[0], o1 = ps.filter(function (x) { return x.s !== slug; })[0];
      r.b.push({ r: round, opp: o1 ? o1.name : '', num: o1 ? o1.num : '', res: a1.w ? 'w' : a1.l ? 'l' : '' }); r.r = round;
      if (round === 'За 3 місце' && a1.l) r.p = 4;
    }
    if (el.tagName === 'A' && slugOf(el.getAttribute('href'), 'drivers') === slug) { var pm = /(\d+)-е місце/.exec(cl(el.textContent)); if (pm) { r.p = +pm[1]; found = true; } }
    if (el.tagName === 'TR' && el.querySelector(me)) {
      found = true; var pl = el.querySelector('[data-place]');
      if (pl) { var n = parseInt(cl(pl.textContent), 10); if (!isNaN(n)) r.p = n; }
      else if (r.q == null) { var q = parseInt(cl(el.cells[0] && el.cells[0].textContent), 10); if (!isNaN(q)) r.q = q; }
    }
  });
  var rank = function (x) { return x === 'Фінал' ? 0 : x === 'За 3 місце' ? 1 : x === 'Півфінал' ? 2 : +(/\d+/.exec(x) || [99])[0]; };
  r.b.sort(function (a, b) { return rank(b.r) - rank(a.r); }); r.r = r.b.length ? r.b[r.b.length - 1].r : '';
  return found ? r : { p: null, r: '', q: null, b: [] };
}
function udlSlugs() { return S.pilots.map(function (p) { return p.udl; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); }
var evScanP = null;
function evScan(force) {
  if (evScanP) return evScanP;
  var U = S.udlEv = S.udlEv || { ts: 0, list: [], seen: {}, pl: {} }, sl = udlSlugs(), now = Date.now();
  if (!force && now - U.ts < 3e5 && sl.every(function (x) { return U.pl[x]; })) return Promise.resolve(U);
  var list = [];
  function pg(i) { return hget(UDL_HOST + '/events' + (i > 1 ? '?page=' + i : ''), force).then(function (h) { var last = list.filter(function (x) { return x.done; }).pop(), nw = evListParse(h, last ? last.t : Infinity).filter(function (x) { return !list.some(function (y) { return y.s === x.s; }); }); list = list.concat(nw); if (nw.length && i < 12) return pg(i + 1); }); }
  evScanP = pg(1).then(function () {
    if (!list.length) throw new Error('список подій порожній');
    if (sl.some(function (x) { return !U.pl[x]; })) U.seen = {};
    sl.forEach(function (x) { U.pl[x] = U.pl[x] || {}; });
    U.list = list; var fail = 0;
    // завершений етап читається один раз; ще два тижні після фінішу — повторно, бо результати доповнюють
    var need = list.filter(function (x) { return x.t < now + 14 * 864e5 && !(U.seen[x.s] > x.end + 15 * 864e5); });
    return pool(need, 3, function (x) {
      return hget(UDL_HOST + '/events/' + x.s + '/broadcast', force).then(function (h) { sl.forEach(function (z) { var v = evParse(h, z); if (v) U.pl[z][x.s] = v; else delete U.pl[z][x.s]; }); U.seen[x.s] = now; }).catch(function () { fail++; });
    }).then(function () { if (!fail) U.ts = Date.now(); save(); return U; });
  });
  var fin = function () { evScanP = null; }; evScanP.then(fin, fin);
  return evScanP;
}
/* рядки зі сторінки пілота + події, яких там немає */
function evMerge(rows, slug) {
  var U = S.udlEv || {}, mine = U.pl && U.pl[slug] || {}, by = {}; rows = rows.map(function (r) { return Object.assign({}, r); });
  rows.forEach(function (r) { by[r.ev] = r; });
  (U.list || []).forEach(function (x) {
    var v = mine[x.s], r = by[x.s]; if (!v) return;
    if (!r) { var dd = new Date(x.t); r = { ev: x.s, name: x.n, champ: x.ch, date: pad2(dd.getDate()) + '.' + pad2(dd.getMonth() + 1) + '.' + String(dd.getFullYear()).slice(2), t: x.t, place: null }; rows.push(r); }
    if (r.place == null) r.place = v.p;
    r.rd = v.r; r.q = v.q; r.b = v.b; r.wait = !x.done && r.place == null && x.end + 864e5 > Date.now();
  });
  return rows.sort(function (a, b) { return b.t - a.t; });
}
function evNote(r) { return [r.place == null && r.rd ? r.rd : '', r.q ? 'квал ' + r.q : ''].filter(Boolean).join(' · '); }
function evRow(r) {
  var info = r.info || evNote(r);
  return '<button class="hev" data-act="web" data-href="' + UDL_HOST + '/events/' + esc(r.ev) + '"><span class="hdt">' + esc(r.date) + '</span><span class="hnm">' + esc(r.name) + (info ? '<small>' + esc(info) + '</small>' : '') + '</span>' + (r.pts != null ? '<b class="hpt">' + fmt(r.pts) + '<small>оч</small></b>' : '') + (r.wait ? '<span class="hwt">очікується</span>' : plTag(r.place)) + '</button>';
}
function pilotHist(p, force) {
  var slug = p.udl;
  return Promise.all([hget(UDL_HOST + '/drivers/' + slug, force), hget(UDL_HOST + '/championships', force).catch(function () { return ''; }), evScan(force).catch(function () { return null; })]).then(function (res) {
    var drv = drvParse(res[0]), list = res[1] ? chListParse(res[1]) : {}, need = {}, stands = {};
    if (!drv.name) throw new Error('профіль не знайдено');
    drv.rows = evMerge(drv.rows, slug);
    drv.rows.forEach(function (r) { var m = list[hKey(r.champ)]; if (m) need[m.slug] = 1; });
    return Promise.all(Object.keys(need).map(function (cs) { return hget(UDL_HOST + '/championships/' + cs, force).then(function (h) { try { stands[cs] = standParse(h, slug); } catch (e) {} }).catch(function () {}); })).then(function () {
      var h = histBuild(drv, list, stands), e0 = ev(), evs = e0.udlEvt ? null : drv.rows.filter(function (r) { return !r.wait; })[0];
      var bu = e0.udlEvt ? e0.udlEvt.replace(/\/?(broadcast)?\/?$/, '') + '/broadcast' : evs ? UDL_HOST + '/events/' + evs.ev + '/broadcast' : '';
      if (!bu) return h;
      if (evs && evs.b && evs.b.length) { h.br = { title: evs.name, date: evs.date, place: evs.place, rd: evs.rd, q: evs.q, b: evs.b, url: UDL_HOST + '/events/' + evs.ev }; return h; }
      return hget(bu, force).then(function (t) { var dp = dayParse(t, h.name || p.name); dp.url = bu.replace(/\/broadcast$/, ''); if (evs) { dp.date = evs.date; dp.place = evs.place; } h.day = dp; return h; }).catch(function () { return h; });
    });
  }).then(function (h) { S.udlHist = S.udlHist || {}; S.udlHist[slug] = h; save(); return h; });
}
/* оновлення всієї команди: після запуску, при поверненні в додаток, появі інтернету і щогодини */
var teamP = null, teamErr = '';
function teamRefresh(force) {
  if (teamP) return teamP; if (!isNative() && !udlProxy()) return Promise.resolve();
  var H = S.udlHist || {}, now = Date.now(), todo = S.pilots.filter(function (p) { return p.udl && (force || !H[p.udl] || !(H[p.udl].v >= 20) || now - H[p.udl].ts > UDL_EVERY); });
  if (!todo.length || navigator.onLine === false) return Promise.resolve();
  var bad = 0; teamErr = ''; pilComp();
  teamP = pool(todo, 2, function (p) { return pilotHist(p, force).catch(function () { bad++; }); }).then(function () { teamP = null; teamErr = bad ? 'не все оновилось' : ''; if (ui.tab === 'pil' && !ui.edit && !ui.pOpen) render(); else pilComp(); });
  return teamP;
}
function compCard(p) {
  if (!p.udl) return '<div class="kl">Змагання</div><div class="empty">Прив’яжіть профіль UDL, і тут з’являться всі етапи пілота.</div><button class="btn s" data-act="hist" data-id="' + p.id + '">Прив’язати профіль</button>';
  var h = (S.udlHist || {})[p.udl], rows = h ? h.champs.reduce(function (a, c) { return a.concat(c.ev.map(function (r) { return [r, c]; })); }, []).sort(function (a, b) { return b[0].t - a[0].t; }) : [];
  var st = teamP ? 'оновлюю…' : h ? (dayStr(h.ts) === dayStr(Date.now()) ? hhmm(h.ts) : dm(dayStr(h.ts))) + (teamErr ? ' · ' + teamErr : '') : '';
  return '<div class="rw"><span class="kl">Змагання' + (rows.length ? ' · ' + rows.length : '') + '</span><button class="lnk cpr" data-act="compRel"' + (teamP ? ' disabled' : '') + '>' + (teamP ? st : 'Оновити' + (st ? ' · ' + st : '')) + '</button></div>' +
    (rows.length ? '<div class="hevl cpl">' + rows.slice(0, 6).map(function (x) { return evRow(x[0]); }).join('') + '</div>' + (rows.length > 6 ? '<button class="btn s" data-act="hist" data-id="' + p.id + '">Усі змагання й таблиці · ' + rows.length + '</button>' : '') :
      '<div class="empty">' + (teamP ? 'Завантажую змагання…' : h ? 'На UDL ще немає виступів.' : 'Змагання ще не завантажено.') + '</div>');
}
function pilComp() { var el = $('pcomp'), p = el && pilotById(ui.pSel); if (p) el.innerHTML = compCard(p); }
function histBuild(drv, list, stands) {
  var champs = [], by = {};
  drv.rows.forEach(function (r) {
    var k = hKey(r.champ) || '—', c = by[k];
    if (!c) { var meta = list[k] || null; c = by[k] = { name: r.champ || 'Окремі змагання', slug: meta ? meta.slug : '', cls: meta ? meta.cls : '', ev: [], last: 0 }; champs.push(c); }
    c.ev.push(r); if (r.t > c.last) c.last = r.t;
  });
  champs.forEach(function (c) {
    var s = c.slug && stands[c.slug]; c.ok = !!(s && s.me); if (!c.ok) return;
    c.pos = s.me.pos; c.total = s.me.total; c.n = s.n;
    c.stages = s.stages.map(function (x, i) { var cell = s.me.cells[i] || {}; return { t: x.t, city: x.city, v: cell.v, info: cell.info || '' }; });
    c.ev.forEach(function (r) { c.stages.forEach(function (x, i) { if (hKey(x.t) === hKey(r.name)) { r.pts = x.v; r.info = x.info; r.si = i + 1; } }); });
  });
  champs.sort(function (a, b) { return b.last - a.last; });
  champs.forEach(function (c) { c.ev.sort(function (a, b) { return b.t - a.t; }); });
  var pl = drv.rows.map(function (r) { return r.place; }).filter(function (x) { return x; });
  var st = drv.stats, cnt = function (k) { return pl.filter(function (x) { return x <= k; }).length; };
  st = { ev: Math.max(st.ev || 0, drv.rows.filter(function (r) { return !r.wait; }).length), win: Math.max(st.win || 0, cnt(1)), pod: Math.max(st.pod || 0, cnt(3)) };
  return { v: 20, name: drv.name, stats: st, best: pl.length ? Math.min.apply(null, pl) : null, champs: champs, ts: Date.now() };
}
/* 0.24: кубок за призове місце — золотий, срібний, бронзовий */
var CUP_N = ['', 'Золотий кубок, 1 місце', 'Срібний кубок, 2 місце', 'Бронзовий кубок, 3 місце'];
function cup(n) { return CUP_N[n] ? '<svg class="cup c' + n + '" viewBox="0 0 24 24" role="img" aria-label="' + CUP_N[n] + '"><path class="h" d="M7 5H3.5v1.5A4.5 4.5 0 008 11M17 5h3.5v1.5A4.5 4.5 0 0116 11"/><path d="M6.5 3h11v6.5a5.5 5.5 0 01-11 0zM10.8 14h2.4v3.5h-2.4zM7.5 17.5h9V21h-9z"/></svg>' : ''; }
function plTag(n) { return cup(n) + '<i class="hpl' + (n === 1 ? ' p1' : n && n <= 3 ? ' p3' : '') + '">' + (n ? n : '—') + '</i>'; }
function drvListParse(html) {
  var d = new DOMParser().parseFromString(html, 'text/html'), out = [];
  [].slice.call(d.querySelectorAll('a[href*="/drivers/"]')).forEach(function (a) { var h = a.querySelector('h2,h3,h4'); if (!h) return; var slug = slugOf(a.getAttribute('href'), 'drivers'), pp = a.querySelector('p'); if (slug) out.push({ slug: slug, name: cl(h.textContent), car: pp ? cl(pp.textContent) : '' }); });
  return out;
}
function drvAll() {
  var c = S.udlDrv; if (c && c.list && c.list.length && Date.now() - c.ts < 864e5) return Promise.resolve(c.list);
  var all = [], seen = {};
  function pg(i) { return httpText(UDL_HOST + '/drivers?page=' + i).then(function (h) { var l = drvListParse(h), nw = 0; l.forEach(function (x) { if (!seen[x.slug]) { seen[x.slug] = 1; all.push(x); nw++; } }); if (nw && i < 30) return pg(i + 1); }); }
  return pg(1).then(function () { if (all.length) { S.udlDrv = { ts: Date.now(), list: all }; save(); } return all; }, function (e) { if (all.length) return all; if (c && c.list) return c.list; throw e; });
}
function udlNorm(s) { return String(s || '').toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е'); }
function histOpen(pid) {
  var p = pilotById(pid); if (!p) return; var old = $('hist'); if (old) old.remove();
  var o = document.createElement('div'); o.id = 'hist'; o.className = 'cpk';
  o.innerHTML = '<div class="pkw" data-close="1"></div><div class="pk2 in udlb" role="dialog" aria-label="Рейтинг"><div class="grab"></div><div id="histc"></div></div>';
  function web(u) { if (window.PWNative && PWNative.open) nat('open', u); else window.open(u, '_blank'); }
  o.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) return o.remove();
    if (e.target.closest('[data-rel]')) return load(true);
    if (e.target.closest('[data-bind]') || e.target.closest('[data-rebind]')) { o.remove(); return udlOpen(pid, true); }
    var w = e.target.closest('[data-href]'); if (w && !w.getAttribute('data-act')) web(w.getAttribute('data-href'));
  });
  document.body.appendChild(o);
  function hd(h) { return '<div class="udh">' + avatar(p, 'md') + '<div><b class="udn">' + esc(h && h.name || p.name) + '</b><small>Рейтинг і виступи · udl.com.ua</small></div></div>'; }
  function paint(h, err) {
    var c = $('histc'); if (!c) return;
    if (!p.udl) { c.innerHTML = hd() + '<div class="empty">Профіль UDL не прив’язано. Відкрийте рейтинг і оберіть пілота в таблиці — один раз.</div><div class="f2"><button class="btn" data-bind="1">Прив’язати профіль</button></div>'; hydrate(); return; }
    if (!h) { c.innerHTML = hd() + '<div class="empty">' + (err ? 'Не вдалося завантажити: ' + esc(err) : 'Завантажую історію…') + '</div>' + (err ? '<div class="f2"><button class="btn s" data-rel="1">Ще раз</button><button class="btn s" data-href="' + UDL_HOST + '/drivers/' + esc(p.udl) + '">На сайті</button></div><button class="lnk" data-rebind="1">Змінити профіль UDL</button>' : ''); hydrate(); return; }
    var s = h.stats || {};
    var kp = '<div class="hk4"><div><span class="kl">Подій</span><b>' + (s.ev != null ? s.ev : h.champs.reduce(function (a, c) { return a + c.ev.length; }, 0)) + '</b></div><div><span class="kl">Перемог</span><b>' + (s.win || 0) + '</b></div><div><span class="kl">Подіумів</span><b>' + (s.pod || 0) + '</b></div><div><span class="kl">Найкраще</span><b>' + (h.best ? 'P' + h.best : '—') + '</b></div></div>';
    var ch = h.champs.map(function (cc, i) {
      var url = cc.slug ? UDL_HOST + '/championships/' + cc.slug : '';
      var strip = cc.ok ? '<div class="hst">' + cc.stages.map(function (x, k) { return '<span class="' + (x.v == null ? 'no' : '') + '" title="' + esc(x.t + (x.info ? ' · ' + x.info : '')) + '"><small>Е' + (k + 1) + '</small>' + (x.v == null ? '—' : fmt(x.v)) + '</span>'; }).join('') + '</div>' : '';
      var evs = cc.ev.map(evRow).join('');
      return '<details class="hch"' + (i === 0 ? ' open' : '') + '><summary><span class="hcn"><b>' + esc(cc.name) + '</b><small>' + esc([cc.cls, cc.ev.length + ' ' + (cc.ev.length === 1 ? 'подія' : cc.ev.length < 5 ? 'події' : 'подій')].filter(Boolean).join(' · ')) + '</small></span>' +
        (cc.ok ? '<span class="hcp"><b>' + (cc.pos ? 'P' + cc.pos : '—') + '</b><small>' + fmt(cc.total) + ' оч' + (cc.n ? ' · з ' + cc.n : '') + '</small></span>' : '<span class="hcp"><small>без таблиці</small></span>') + '</summary>' +
        strip + '<div class="hevl">' + evs + '</div>' + (url ? '<button class="lnk" data-href="' + url + '">Турнірна таблиця на сайті</button>' : '') + '</details>';
    }).join('');
    var dy = h.day && h.day.me ? h.day : null, dyb = '';
    if (dy) {
      var D = dy.me, w = 0, l = 0; D.b.forEach(function (x) { if (x.res === 'w') w++; if (x.res === 'l') l++; });
      dyb = '<div class="hday"><div class="hdh"><span class="kl">Етап' + (dy.date ? ' · ' + esc(dy.date) : '') + '</span><b>' + esc(dy.title || '') + '</b></div>' +
        '<div class="hk4"><div><span class="kl">Місце дня</span><b>' + (D.place ? 'P' + D.place : '—') + cup(D.place) + '</b></div><div><span class="kl">Разом</span><b>' + fmt(D.total) + '</b></div><div><span class="kl">Лід · Чейз</span><b>' + D.lead + '·' + D.chase + '</b></div><div><span class="kl">Квал</span><b>' + (D.qual != null ? (D.qual > 0 ? '+' : '') + D.qual : '—') + '</b>' + (D.qplace ? '<small>' + D.qplace + ' місце</small>' : '') + '</div></div>' +
        '<div class="tm">' + w + ' ' + plur(w, 'перемога', 'перемоги', 'перемог') + ' · ' + l + ' ' + plur(l, 'поразка', 'поразки', 'поразок') + ' · бали «лід-чейз»</div><div class="hbt">' + D.b.map(function (x) { return '<div class="hbr ' + x.res + '"><span><small>№' + esc(x.num) + '</small>' + esc(x.opp) + '</span><b>' + x.l + '-' + x.c + '</b><i>' + (x.res === 'w' ? 'В' : x.res === 'l' ? 'П' : x.res === 'd' ? '=' : '') + '</i><b class="op">' + (x.ol != null ? x.ol + '-' + x.oc : '—') + '</b></div>'; }).join('') + '</div>' +
        '<button class="lnk" data-href="' + esc(dy.url) + '/broadcast">Таблиця етапу на сайті</button></div>';
    }
    var br = h.br;
    if (br) dyb = '<div class="hday"><div class="hdh"><span class="kl">Останній етап · ' + esc(br.date) + '</span><b>' + esc(br.title) + '</b></div><div class="hk4 k3"><div><span class="kl">Місце</span><b>' + (br.place ? 'P' + br.place : '—') + cup(br.place) + '</b></div><div><span class="kl">Стадія</span><b class="rd">' + esc(br.rd || '—') + '</b></div><div><span class="kl">Квал</span><b>' + (br.q ? 'P' + br.q : '—') + '</b></div></div>' +
      '<div class="hbt">' + br.b.map(function (x) { return '<div class="hbr ' + x.res + '"><span><small>' + esc(x.r) + '</small>' + (x.opp ? esc(x.opp) : 'без суперника') + '</span><i>' + (x.res === 'w' ? 'В' : x.res === 'l' ? 'П' : '') + '</i></div>'; }).join('') + '</div><button class="lnk" data-href="' + esc(br.url) + '/broadcast">Сітка етапу на сайті</button></div>';
    c.innerHTML = hd(h) + kp + dyb + (h.champs.length ? '<div class="hchl">' + ch + '</div>' : '<div class="empty">На UDL ще немає виступів.</div>') +
      '<div class="udf"><span class="tm">udl.com.ua · ' + hhmm(h.ts) + (err ? ' · офлайн' : '') + '</span><button class="lnk" data-rel="1">Оновити</button><button class="lnk" data-href="' + UDL_HOST + '/drivers/' + esc(p.udl) + '">На сайті</button></div><button class="lnk" data-rebind="1">Не той пілот? Змінити профіль</button>';
    hydrate();
  }
  function load(force) {
    S.udlHist = S.udlHist || {}; var slug = p.udl, cache = slug ? S.udlHist[slug] : null; paint(cache || null);
    if (!slug) return;
    pilotHist(p, force).then(function (h) { if (p.udl === slug) paint(h); if (!ui.edit) render();
    }).catch(function (e) { paint(cache || null, String(e && e.message || e)); });
  }
  load();
}
function carPick(pid) {
  var p = pilotById(pid), e = ev(); if (!p) return; var cs = carsOf(p), cur = carOf(p, e), old = $('cpk'); if (old) old.remove();
  var o = document.createElement('div'); o.id = 'cpk'; o.className = 'cpk';
  o.innerHTML = '<div class="pkw" data-close="1"></div><div class="pk2 in" role="dialog" aria-label="Авто пілота"><div class="grab"></div><div class="kl">' + esc(p.name) + ' · авто на ' + (isTrain(e) ? 'тренування' : 'змагання') + '</div>' +
    (cs.length ? cs.map(function (c) { return '<button class="cpr' + (cur && cur.id === c.id ? ' on' : '') + '" data-act="carSet" data-p="' + p.id + '" data-id="' + c.id + '"><b>' + esc(c.name) + '</b><small>' + esc([c.season, c.purpose === 'train' ? 'тренування' : c.purpose === 'comp' ? 'змагання' : ''].filter(Boolean).join(' · ')) + '</small><i></i></button>'; }).join('') : '<div class="empty">У профілі пілота ще немає авто. Додайте його у вкладці «Команда».</div>') +
    '<button class="btn s" data-close="1">Закрити</button></div>';
  o.addEventListener('click', function (e2) { if (e2.target.closest('[data-close]')) o.remove(); });
  document.body.appendChild(o);
}

/* ---------- export ---------- */
function isNative() { return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform(); }
function b64FromBytes(u8) { var s = '', i; for (i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); }
function saveFile(name, bytes, mime) {
  if (isNative() && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem && window.Capacitor.Plugins.Share) {
    var P = window.Capacitor.Plugins;
    return P.Filesystem.writeFile({ path: name, data: b64FromBytes(bytes), directory: 'CACHE' }).then(function (r) {
      return P.Share.share({ title: name, url: r.uri, dialogTitle: 'Зберегти або надіслати' });
    }).then(function () { toast('Готово'); }).catch(function (err) { if (!/cancel/i.test(String(err && err.message))) toast('Не вдалося зберегти'); });
  }
  try {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Збережено');
  } catch (e) { toast('Не вдалося зберегти'); }
  return Promise.resolve();
}
var TR = { а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e', ъ: '' };
function pName(s) { return String(s || 'event').toLowerCase().replace(/[а-яіїєґыэъ]/g, function (c) { return TR[c] || ''; }).replace(/[^\w]+/g, '_').replace(/^_|_$/g, '') || 'event'; }
function exportXlsx() {
  if (!window.XLSX) { toast('Експорт недоступний'); return; }
  var c = calc(), l = c.l.slice().sort(function (a, b) { return a.ts - b.ts; });
  var T = { time: 'Час тренування', tire_replace: 'Заміна гуми', tire_mount: 'Шиномонтаж', fuel_barrel: 'Бочка', fuel_canister: 'Каністра з бочки', can_new: 'Нова каністра', can_use: 'Каністра: використано', can_fill: 'Каністра: долили', expense: 'Витрата' };
  var pay = function (x) { return x.pay === 'cash' ? 'Готівка' : x.pay === 'card' ? 'Безнал' : ''; };
  var log = [['Дата', 'Час', 'Тип', 'Пілот', 'Сесія', 'Категорія', 'К-сть шт', 'Літри', 'Сума ₴', 'Оплата', 'Коментар']];
  l.forEach(function (x) { log.push([x.day || '', hhmm(x.ts), T[x.t] || x.t, x.pilot || '', x.ses || '', x.cat || '', x.qty != null ? x.qty : '', x.l != null ? x.l : '', x.amt != null ? x.amt : '', pay(x), (x.t === 'time' ? [dfmt(x.ms), x.note].filter(Boolean).join(' · ') : (x.note || ''))]); });
  var exr = [['Дата', 'Категорія', 'Опис', 'Сума ₴', 'Оплата']];
  l.filter(function (x) { return x.t === 'expense'; }).forEach(function (x) { exr.push([x.day || '', x.cat || '', x.note || '', x.amt || 0, pay(x)]); });
  var sess = sessionsFor(c.e); c.rep.forEach(function (x) { if (x.ses && sess.indexOf(x.ses) < 0) sess.push(x.ses); });
  var pil = S.pilots.map(function (p) { return p.name; }); c.rep.forEach(function (x) { if (x.pilot && pil.indexOf(x.pilot) < 0) pil.push(x.pilot); });
  var tr = [['Пілот'].concat(sess, ['Разом'])];
  pil.forEach(function (p) { var row = [p], t = 0; sess.forEach(function (s) { var q = sum(c.rep.filter(function (x) { return x.pilot === p && x.ses === s; }), function (x) { return x.qty; }); t += q; row.push(q); }); row.push(t); tr.push(row); });
  var fl = [['Дата', 'Дія', 'Літри', 'Каністра №', 'Коментар']];
  l.filter(function (x) { return x.t !== 'expense' && x.t !== 'time' && !/^tire/.test(x.t); }).forEach(function (x) { fl.push([x.day || '', T[x.t], x.l || 0, x.n || '', x.note || '']); });
  fl.push([]); fl.push(['Формат палива', c.e.fuelFmt === 'cans' ? 'Тільки каністри' : 'Бочка + каністри']);
  if (c.cm) c.cans.forEach(function (v, i) { fl.push(['Каністра №' + (i + 1), '', v]); });
  var pr = [['Пілот', 'Номер', 'Авто', 'Сезон', 'Призначення', 'Номерний знак', 'Двигун', 'Потужність, к.с.', 'КПП', 'Диференціал', 'Підвіска', 'Гальма', 'Кузов / аеро', 'Інше', 'Тюнінг', 'Опис', 'Фото, шт', 'Нотатки']];
  S.pilots.forEach(function (p) { var cs = carsOf(p); if (!cs.length) pr.push([p.name, p.num, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', p.notes || '']); cs.forEach(function (car) { var sp = car.spec || {}; pr.push([p.name, p.num, car.name, car.season, purposeRu(car.purpose), car.plate || '', sp.engine || '', sp.power || '', sp.trans || '', sp.diff || '', sp.susp || '', sp.brakes || '', sp.body || '', sp.other || '', (car.parts || []).join(', '), car.desc || '', car.photos.length, p.notes || '']); }); });
  var tmr = [['Дата', 'Час', 'Тривалість', 'Хвилин', 'Нотатка']];
  c.tms.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (x) { tmr.push([x.day || '', hhmm(x.ts), dfmt(x.ms), Math.round((+x.ms || 0) / 60000), x.note || '']); });
  tmr.push([]); tmr.push(['Разом', '', dfmt(c.timeSaved), Math.round(c.timeSaved / 60000)]);
  var wb = XLSX.utils.book_new();
  [['Лог подій', log], ['Витрати', exr], ['Гума', tr], ['Паливо', fl], ['Пілоти й авто', pr], ['Час', tmr]].forEach(function (p) {
    var ws = XLSX.utils.aoa_to_sheet(p[1]); ws['!cols'] = (p[1][0] || []).map(function () { return { wch: 16 }; }); XLSX.utils.book_append_sheet(wb, ws, p[0]);
  });
  var buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  saveFile('RacingArt_' + pName(c.e.name) + '.xlsx', new Uint8Array(buf), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
function backup() {
  var bytes = new TextEncoder().encode(JSON.stringify(S));
  saveFile('RacingArt_backup_' + dayStr(Date.now()) + '.json', bytes, 'application/json');
}

function refreshStrip() {
  var ed = ui.edit, el = $('pstrip'); if (!ed || !el) return;
  var photos = ed.id ? (carById(ed.id) || { photos: [] }).photos : (ed.pend || []);
  el.innerHTML = stripHtml(photos, ed.id || ''); var n = $('pcnt'); if (n) n.textContent = photos.length; hydrate();
}

/* ---------- photo viewer ---------- */
function showPhoto(carId, pid) {
  pUrl(pid).then(function (u) {
    if (!u) return toast('Фото недоступне');
    var o = document.createElement('div'); o.className = 'ov'; o.id = 'ov';
    o.innerHTML = '<img src="' + u + '" alt=""><div class="f2"><button class="btn s" data-act="ovClose">Закрити</button><button class="btn d" data-act="ovDel" data-id="' + carId + '" data-pid="' + pid + '">Видалити</button></div>';
    document.body.appendChild(o);
  });
}

/* ---------- 0.20: конфігурація траси (зображення) для кожного етапу ---------- */
function cfgBlock() {
  var evs = S.events.slice().sort(function (a, b) { return a.id === S.cur ? -1 : b.id === S.cur ? 1 : String(b.start || '').localeCompare(String(a.start || '')); });
  return '<div class="tm">Схема траси, зони, кліпи — будь-яке зображення з телефона. Поточний етап відкривається кнопкою «Траса» вгорі екрана.</div>' + evs.map(function (e) {
    return '<div class="cfe"><div class="rw"><b>' + esc(e.name) + '</b><span class="tm">' + (e.id === S.cur ? 'зараз' : e.start ? dm(e.start) + '.' + e.start.slice(0, 4) : '') + '</span></div><div class="strip">' +
      (e.cfg || []).map(function (pid, i) { return '<button class="th cft" data-act="cfgOpen" data-id="' + e.id + '" data-i="' + i + '" data-pid="' + pid + '" aria-label="Схема ' + (i + 1) + ' · ' + esc(e.name) + '"></button>'; }).join('') +
      '<button class="add cft" data-act="cfgAdd" data-id="' + e.id + '" aria-label="Додати схему · ' + esc(e.name) + '">+</button></div></div>';
  }).join('') + '<input type="file" id="cff" accept="image/*" multiple hidden>';
}
function cfgAddFiles(eid, files) {
  var bad = 0, ok = 0;
  return [].slice.call(files).reduce(function (pr, f) {
    return pr.then(function () { return shrink(f, 2560, 0.9); }).then(function (b) { var pid = uid('cf'); return pPut(pid, b).then(function () { var e = evById(eid); if (!e) return pDel(pid); e.cfg.push(pid); ok++; save(); }); }).catch(function () { bad++; });
  }, Promise.resolve()).then(function () { render(); toast(bad ? 'Не вдалося прочитати: ' + bad + (ok ? ' · додано: ' + ok : '') : ok === 1 ? 'Схему додано' : 'Додано схем: ' + ok); });
}
function cfgClose() { var o = $('cfv'); if (!o) return; o.remove(); sysTheme(); if (cfgPop) { cfgPop = false; try { history.back(); } catch (e) {} } }
var cfgPop = false;
window.addEventListener('popstate', function () { if ($('cfv')) { cfgPop = false; cfgClose(); } });
function cfgOpen(eid, i) {
  var e = evById(eid); if (!e || !e.cfg.length) return; var old = $('cfv'); if (old) old.remove();
  i = Math.max(0, Math.min(e.cfg.length - 1, i || 0));
  var o = document.createElement('div'), n = e.cfg.length, z = { k: 1, x: 0, y: 0 }, pts = {}, g = null, mv = 0, tap = 0;
  o.id = 'cfv'; o.className = 'cfv'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Конфігурація траси');
  o.innerHTML = '<div class="cfh"><span><b>' + esc(e.name) + '</b><small>Конфігурація траси' + (n > 1 ? ' · ' + (i + 1) + ' з ' + n : '') + '</small></span><button data-act="cfgClose" aria-label="Закрити">×</button></div>' +
    '<div class="cfs"><img alt="Конфігурація траси · ' + esc(e.name) + '" draggable="false"></div>' +
    '<div class="cfb">' + (n > 1 ? '<button class="btn s" data-act="cfgOpen" data-id="' + e.id + '" data-i="' + ((i + n - 1) % n) + '" aria-label="Попередня">‹</button><button class="btn s" data-act="cfgOpen" data-id="' + e.id + '" data-i="' + ((i + 1) % n) + '" aria-label="Наступна">›</button>' : '') +
    '<button class="btn s" data-act="cfgShare" data-id="' + e.id + '" data-i="' + i + '">Поділитись</button><button class="btn d" data-act="cfgDel" data-id="' + e.id + '" data-i="' + i + '">Видалити</button></div>';
  document.body.appendChild(o); sysTheme();
  if (!cfgPop) try { history.pushState({ cf: 1 }, ''); cfgPop = true; } catch (x) {}
  var s = o.querySelector('.cfs'), im = o.querySelector('img');
  pUrl(e.cfg[i]).then(function (u) { if (u) im.src = u; else s.innerHTML = '<div class="empty">Зображення немає на цьому телефоні.</div>'; });
  // масштаб двома пальцями, перетягування, подвійний тап
  function put() { var mx = s.clientWidth * (z.k - 1) / 2, my = s.clientHeight * (z.k - 1) / 2; z.x = Math.max(-mx, Math.min(mx, z.x)); z.y = Math.max(-my, Math.min(my, z.y)); im.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px) scale(' + z.k + ')'; }
  function at(x, y, k) { var r = s.getBoundingClientRect(), cx = x - r.left - r.width / 2, cy = y - r.top - r.height / 2, f; k = Math.max(1, Math.min(6, k)); f = k / z.k; z.x = cx - (cx - z.x) * f; z.y = cy - (cy - z.y) * f; z.k = k; put(); }
  function mid() { var a = Object.keys(pts).map(function (k) { return pts[k]; }); return a.length < 2 ? { x: a[0].x, y: a[0].y, d: 0 } : { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1 }; }
  s.addEventListener('pointerdown', function (ev1) { try { s.setPointerCapture(ev1.pointerId); } catch (x) {} if (!Object.keys(pts).length) mv = 0; else mv = 99; pts[ev1.pointerId] = { x: ev1.clientX, y: ev1.clientY }; g = mid(); });
  s.addEventListener('pointermove', function (ev1) { if (!pts[ev1.pointerId]) return; pts[ev1.pointerId] = { x: ev1.clientX, y: ev1.clientY }; var m = mid(); mv += Math.abs(m.x - g.x) + Math.abs(m.y - g.y); z.x += m.x - g.x; z.y += m.y - g.y; if (m.d && g.d) at(m.x, m.y, z.k * m.d / g.d); else put(); g = m; });
  function up(ev1) { if (!pts[ev1.pointerId]) return; delete pts[ev1.pointerId]; if (Object.keys(pts).length) { g = mid(); return; } if (ev1.type === 'pointerup' && mv < 10) { var t = Date.now(); if (t - tap < 320) { at(ev1.clientX, ev1.clientY, z.k > 1 ? 1 : 2.5); tap = 0; } else tap = t; } }
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
}

/* ---------- actions ---------- */
function val(id) { var e = $(id); return e ? e.value : ''; }
var arm = null;
function enqAll() {
  S.events.forEach(enqEvent); S.pilots.forEach(enqPilot); S.cars.forEach(enqCar);
  S.log.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (l) { if (evById(l.ev)) enqLog(l); });
}
var A = {
  fab: function () { if (ui.sh) shClose(); else shOpen('menu'); },
  shClose: shClose,
  shMenu: function () { snapF(); ui.sh = 'menu'; shRender(); },
  shGo: function (b) { shOpen(b.getAttribute('data-v')); },
  goPilot: function (b) { ui.pSel = b.getAttribute('data-id'); ui.tab = 'pil'; ui.edit = null; render(); $('view').scrollTop = 0; },
  lf: function (b) { ui.lf = b.getAttribute('data-v'); render(); },
  fMode: function (b) {
    var m = b.getAttribute('data-v'); ui.f.mode = m;
    ui.f.qty = m === 'mnt' ? 4 : m === 'fb' ? 100 : m === 'fc' ? S.cap : 2; shRender();
  },
  fPilot: function (b) { ui.f.pilot = b.getAttribute('data-v'); shRender(); },
  fSes: function (b) { ui.f.ses = b.getAttribute('data-v'); shRender(); },
  fCat: function (b) { snapF(); ui.f.cat = b.getAttribute('data-v'); shRender(); },
  fPay: function (b) { snapF(); ui.f.pay = b.getAttribute('data-v'); shRender(); },
  fCan: function (b) { ui.f.can = +b.getAttribute('data-v'); shRender(); },
  fQty: function (b) { ui.f.qty = Math.max(1, (+ui.f.qty || 0) + (+b.getAttribute('data-v'))); shRender(); },
  fSet: function (b) { ui.f.qty = +b.getAttribute('data-v'); shRender(); },
  doRep: function () { var f = ui.f; if (!f.pilot) return toast('Додай пілота у вкладці «Команда»'); addLog({ t: 'tire_replace', pilot: f.pilot, ses: f.ses, qty: f.qty }, false, f.pilot + ' · ' + f.ses + ' · ' + fmt(f.qty) + ' шт'); shClose(); },
  doMnt: function () { addLog({ t: 'tire_mount', qty: ui.f.qty, note: 'шиномонтаж' }, false, 'Шиномонтаж +' + fmt(ui.f.qty) + ' шт'); shClose(); },
  doBarrel: function () { addLog({ t: 'fuel_barrel', l: ui.f.qty }, false, 'У бочку +' + fmt(ui.f.qty) + ' л'); shClose(); },
  doCanister: function () { addLog({ t: 'fuel_canister', l: ui.f.qty, qty: 1 }, false, 'Каністра ' + fmt(ui.f.qty) + ' л'); shClose(); },
  doCanNew: function () { addLog({ t: 'can_new', l: S.cap }, false, 'Нова каністра ' + fmt(S.cap) + ' л'); shClose(); },
  doCanUse: function () { if (!calc().cans.length) return toast('Немає каністр'); addLog({ t: 'can_use', n: ui.f.can, l: ui.f.qty }, false, '№' + ui.f.can + ': −' + fmt(ui.f.qty) + ' л'); shClose(); },
  doCanFill: function () { if (!calc().cans.length) return toast('Немає каністр'); addLog({ t: 'can_fill', n: ui.f.can, l: ui.f.qty }, false, '№' + ui.f.can + ': +' + fmt(ui.f.qty) + ' л'); shClose(); },
  doExp: function () { snapF(); var a = num(ui.f.amt); if (!(a > 0)) return toast('Вкажи суму'); var g = CW.charge(ui.f); if (typeof g === 'string') return toast(g); var x = { t: 'expense', cat: ui.f.cat, amt: a, pay: ui.f.pay, note: (ui.f.note || '').trim() }; if (g) x.chg = g; addLog(x, false, ui.f.cat + ' ' + fmtH(a)); shClose(); },
  togDay: function () { S.ui.day = !S.ui.day; save(); applyPrefs(); render(); },
  togBig: function () { S.ui.big = !S.ui.big; save(); applyPrefs(); render(); },
  syGo: function () { syncNow(true); },
  shareCard: function () {
    var cv = document.createElement('canvas');
    loadImgs().then(function () {
      drawReport(cv, 1080);
      cv.toBlob(function (b) { if (!b) return toast('Не вдалося створити картку'); b.arrayBuffer().then(function (ab) { saveFile('RacingArt_' + pName(ev().name) + '.png', new Uint8Array(ab), 'image/png'); }); }, 'image/png');
    });
  },
  sharePdf: function () {
    var cv = document.createElement('canvas');
    loadImgs().then(function () {
      drawReport(cv, 1080);
      var u = cv.toDataURL('image/jpeg', 0.92).split(',')[1], bin = atob(u), jpg = new Uint8Array(bin.length), i;
      for (i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
      saveFile('RacingArt_' + pName(ev().name) + '.pdf', makePdf(jpg, cv.width, cv.height), 'application/pdf');
    });
  },
  del: function (b) {
    if (CW.locked(b.getAttribute('data-id'))) return toast('Суму вже зафіксовано: спершу відкрий подію в «Хто був»');
    var rec = rmLog(b.getAttribute('data-id'));
    if (rec) toast('Видалено', function () { S.log.push(rec); save(); enqLog(rec); CW.touch(evById(rec.ev)); render(); toast('Повернуто'); });
  },
  selPilot: function (b) { ui.pSel = b.getAttribute('data-id'); render(); },
  newPilot: function () { ui.edit = { k: 'pilot', id: null, pend: '' }; render(); },
  editPilot: function (b) { ui.edit = { k: 'pilot', id: b.getAttribute('data-id') }; render(); },
  newCar: function (b) { ui.edit = { k: 'car', id: null, pilotId: b.getAttribute('data-id'), pend: [] }; render(); },
  viewCar: function (b) { ui.edit = { k: 'carView', id: b.getAttribute('data-id') }; render(); $('view').scrollTop = 0; },
  editCar: function (b) { ui.edit = { k: 'car', id: b.getAttribute('data-id') }; render(); $('view').scrollTop = 0; },
  cancel: function () {
    var ed = ui.edit;
    if (ed && !ed.id) { if (ed.pend) [].concat(ed.pend).forEach(function (x) { if (x) pDel(x); }); }
    ui.edit = ed && ed.k === 'car' && ed.id && carById(ed.id) ? { k: 'carView', id: ed.id } : null; render();
  },
  savePilot: function () {
    var n = val('pn').trim(); if (!n) return toast('Вкажи імʼя');
    var id = ui.edit.id, p = id ? pilotById(id) : null;
    var fresh = !p;
    if (!p) { p = { id: uid('p'), carId: '', photo: ui.edit.pend || '' }; S.pilots.push(p); ev().pids.push(p.id); }
    var old = p.name; p.name = n; p.num = val('pu').trim(); p.notes = val('po').trim(); p.ig = val('pg').trim(); var ul = val('pl').trim(); p.udl = ul ? (ul.split('/drivers/')[1] || ul).split(/[?#\/]/)[0] : '';
    if (old && old !== n) S.log.forEach(function (x) { if (x.pilot === old) x.pilot = n; });
    ui.pSel = p.id; ui.edit = null; save(); enqPilot(p); enqEvent(ev()); if (fresh && p.photo) q({ op: 'photo', pilotId: p.id, photoId: p.photo }); render(); toast('Збережено');
  },
  delPilot: function (b) { var id = b.getAttribute('data-id'); var dp = pilotById(id); if (dp && dp.photo) pDel(dp.photo); S.pilots = S.pilots.filter(function (x) { return x.id !== id; }); S.events.forEach(function (e) { e.pids = e.pids.filter(function (z) { return z !== id; }); delete e.carMap[id]; }); S.cars.forEach(function (c) { if (c.pilotId === id) c.pilotId = ''; }); ui.edit = null; ui.pSel = ''; save(); q({ op: 'del', sheet: 'Пілоти', id: id }); render(); toast('Видалено'); },
  saveCar: function () {
    var n = val('cn').trim(); if (!n) return toast('Вкажи авто');
    var id = ui.edit.id, c = id ? carById(id) : null;
    var fresh = !c, pend = ui.edit.pend || [];
    if (!c) { c = { id: uid('c'), pilotId: ui.edit.pilotId || '', photos: pend.slice() }; S.cars.push(c); }
    c.name = n; c.season = val('cy').trim(); c.purpose = val('cu2') || 'comp'; c.plate = val('cp').trim(); c.desc = val('cd2').trim(); c.notes = val('co').trim();
    c.spec = {}; SPEC.forEach(function (f) { var v = val('sp_' + f[0]).trim(); if (v) c.spec[f[0]] = v; });
    c.parts = val('cr').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    ui.edit = { k: 'carView', id: c.id }; save(); enqCar(c); enqEvent(ev()); if (fresh) c.photos.forEach(function (pid) { q({ op: 'photo', carId: c.id, photoId: pid }); }); render(); $('view').scrollTop = 0; toast('Збережено');
  },
  delCar: function (b) {
    var id = b.getAttribute('data-id'), c = carById(id);
    if (c) c.photos.forEach(pDel);
    S.cars = S.cars.filter(function (x) { return x.id !== id; }); ui.edit = null; save(); q({ op: 'del', sheet: 'Авто', id: id }); render(); toast('Видалено');
  },
  addPhoto: function () { var f = $('pf'); if (f) f.click(); },
  addPPhoto: function () { var f = $('ppf'); if (f) f.click(); },
  viewPhoto: function (b) { showPhoto(b.getAttribute('data-id'), b.getAttribute('data-pid')); },
  ovClose: function () { var o = $('ov'); if (o) o.remove(); },
  ovDel: function (b) {
    var c = carById(b.getAttribute('data-id')), pid = b.getAttribute('data-pid');
    if (c) c.photos = c.photos.filter(function (x) { return x !== pid; });
    if (ui.edit && ui.edit.pend && Array.isArray(ui.edit.pend)) ui.edit.pend = ui.edit.pend.filter(function (x) { return x !== pid; });
    pDel(pid); delete urlCache[pid]; save(); A.ovClose(); if (ui.edit && ui.edit.k === 'car') refreshStrip(); else render(); toast('Фото видалено');
  },
  setMode: function (b) { var e = ev(); e.mode = b.getAttribute('data-v'); if (e.mode === 'train' && !e.venue) e.venue = S.venues[0]; save(); enqEvent(e); render(); },
  venue: function (b) { var e = ev(); e.mode = 'train'; e.venue = b.getAttribute('data-v'); save(); enqEvent(e); render(); },
  addVenue: function () { var n = val('nv').trim(); if (!n) return toast('Вкажи назву'); if (S.venues.indexOf(n) < 0) S.venues.push(n); var e = ev(); e.mode = 'train'; e.venue = n; save(); enqEvent(e); render(); toast('Додано'); },
  setFuel: function (b) { var e = ev(); e.fuelFmt = b.getAttribute('data-v'); save(); enqEvent(e); render(); },
  saveFuelCfg: function () { var e = ev(); S.cap = num(val('cap')) > 0 ? num(val('cap')) : 20; e.cans0 = Math.max(0, Math.round(num(val('c0')))); save(); enqEvent(e); render(); toast('Збережено'); },
  switchEv: function () { S.cur = val('es'); save(); render(); toast('Подію змінено'); },
  /* 0.22: одним натиском зберегти поточну подію й почати чисту. Спільне (пілоти, авто, ставки, склад гуми, категорії, таблиця) не чіпаємо. */
  nextEv: function () {
    var old = ev(), t0 = S.timer, ms = elapsed(), tl = null;
    if (old.name === NEW && !old.pids.length && !logsOf(old).length && !CW.has(old) && ms < 1000 && !(+old.tiresReady || +old.barrel || +old.cans0 || +old.budget || old.cfg.length)) return toast('Подія вже порожня');
    if (ms >= 1000) tl = addLog({ t: 'time', ms: ms, note: 'записано автоматично' }, true);
    S.timer = { run: false, start: 0, acc: 0 };
    var back = CW.finish(old), e = newEvent({ name: NEW, start: dayStr(Date.now()), pids: [], fuelFmt: old.fuelFmt });
    S.events.push(e); S.cur = e.id; ui.setOpen = ''; save(); enqEvent(e); tmLoop(); render(); $('view').scrollTop = 0;
    toast(old.name + (back ? ' збережено й закрито' : ' збережено'), function () {
      S.log = S.log.filter(function (l) { return l.ev !== e.id; }); S.events = S.events.filter(function (x) { return x !== e; }); S.cur = old.id; S.timer = t0;
      CW.drop(e); q({ op: 'del', sheet: 'Події', id: e.id }); if (back) back(); if (tl) rmLog(tl.id); save(); tmLoop(); render(); toast('Повернуто');
    });
  },
  saveEv: function () {
    var e = ev(); e.name = val('en').trim() || e.name; e.tire = val('et'); e.budget = num(val('eb')); e.start = val('es1'); e.end = val('ee'); e.tiresReady = num(val('er')); e.barrel = num(val('el'));
    save(); enqEvent(e); render(); toast('Збережено');
  },
  spOpen: function () { spOpen(false); },
  runAdd: function (b) { var p = pilotById(b.getAttribute('data-id')); if (!p) return; var e = ev(), o = { id: uid('l'), t: 'run', ts: Date.now(), day: dayStr(Date.now()), ev: e.id, pid: p.id, pilot: p.name, ses: sessionsFor(e)[0] || 'Треня' };
    S.log.push(o); o.no = runsOf(p).n; save(); CW.touch(e); vib(25); render(); toast(p.name + ' · ' + o.no + '-й заїзд', function () { S.log = S.log.filter(function (x) { return x.id !== o.id; }); save(); CW.touch(e); render(); }); },
  spExit: function () { spExit(); },
  spList: function () { if (CAM.rec) return; ui.spList = !ui.spList; spRender(); if (!ui.spList) camStart(); },
  spLib: function () { spOpen(true); },
  spPick: function () { if (CAM.rec) return; ui.spPick = !ui.spPick; ui.spPickA = ui.spPick; spRender(); ui.spPickA = false; },
  spTan: function (b) { ui.spTan = b.getAttribute('data-v') === '1'; if (!ui.spTan) ui.spIds = (ui.spIds || []).slice(0, 1); spRender(); },
  spPilot: function (b) {
    var id = b.getAttribute('data-id'), s2 = (ui.spIds || []).slice();
    if (!ui.spTan) { ui.spIds = [id]; ui.spPick = false; spRender(); return; }
    var k = s2.indexOf(id); if (k >= 0) s2.splice(k, 1); else { if (s2.length >= 2) s2.shift(); s2.push(id); }
    ui.spIds = s2; spRender();
  },
  spSes: function (b) { ui.spSes = b.getAttribute('data-v'); spRender(); },
  spRec: function () { if (CAM.rec) camStop(true); else recStart(); },
  spFlip: function () { if (CAM.rec) return; CAM.facing = CAM.facing === 'environment' ? 'user' : 'environment'; CAM.z = lensOn() ? LENS.f : 1; camOff(); camStart(); },
  spZ: function (b) { camZoom(+b.getAttribute('data-v')); },
  tgSend: function (b) { var id = b.getAttribute('data-id'); (S.clips || []).forEach(function (c) { if (c.id === id) tgQueue(c); }); var el = document.querySelector('[data-tgs="' + id + '"]'); (S.clips || []).forEach(function (c) { if (c.id === id && el) el.outerHTML = tgBtn(c); }); },
  tgSaveTok: function () { var t = val('tgk').trim(); if (t !== S.tg.token) { S.tg.token = t; S.tg.chat = ''; S.tg.thread = ''; S.tg.title = ''; } save(); render(); toast(t ? 'Токен збережено' : 'Токен видалено'); },
  tgBind: function () { if (ui.tgBinding) { ui.tgBinding = false; render(); return; } tgBind(); },
  togTgAuto: function () { S.tg.auto = !S.tg.auto; save(); render(); },
  spMk: function (b) { spMark(b.getAttribute('data-v')); },
  spQ: function () { if (CAM.rec) return; ui.spQ = !ui.spQ; ui.spPick = false; ui.spQA = ui.spQ; spRender(); ui.spQA = false; },
  spRes: function (b) { S.ui.spRes = +b.getAttribute('data-v'); save(); camOff(); spRender(); camStart(); },
  spLite: function (b) { S.ui.spLite = b.getAttribute('data-v') === '1'; save(); camOff(); spRender(); camStart(); },
  spFps: function (b) { S.ui.spFps = +b.getAttribute('data-v'); save(); camOff(); spRender(); camStart(); },
  togSpMic: function () { S.ui.spMicOff = !S.ui.spMicOff; save(); micApply(); render(); },
  togSpWc: function () { if (S.ui.spWcBad || WC.bad) { S.ui.spWcBad = ''; WC.bad = false; S.ui.spWc = true; } else S.ui.spWc = S.ui.spWc === false; save(); render(); },
  spDiagCopy: function () { var pm = micPerm(), t = 'Pit Wall ' + (window.APP_V || '') + ' · ' + navigator.userAgent + '\nдозволи: ' + (pm ? 'mic=' + pm.mic + ' cam=' + pm.cam : '?') + ' · WebCodecs=' + !!(window.VideoEncoder && window.MediaStreamTrackProcessor) + ' · AudioEncoder=' + !!window.AudioEncoder + ' · фоновий запис=' + (wcCan() ? 'так' : 'ні' + (S.ui.spWcBad ? ' (' + S.ui.spWcBad + ')' : '')) + ' · кліпів: ' + (S.clips || []).length + '\n' + ((S.spDiag || []).join('\n') || '(журнал порожній — відкрийте Спотер і зніміть кліп)'); copyText(t, 'Діагностику скопійовано — вставте в чат'); },
  togSpGal: function () { S.ui.spGal = S.ui.spGal === false; save(); render(); },
  spPlayId: function (b) { spoPlay(b.getAttribute('data-id')); },
  carPick: function (b) { carPick(b.getAttribute('data-id')); },
  udl: function (b) { histOpen(b.getAttribute('data-id')); },
  hist: function (b) { histOpen(b.getAttribute('data-id')); },
  pOpen: function (b) {
    var id = b.getAttribute('data-id'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var done = function () { ui.pSel = id; ui.pOpen = true; ui.wRet = false; ui.wFrom = ''; render(); $('view').scrollTop = 0; };
    vib(10);
    if (document.startViewTransition && !reduce) { b.style.viewTransitionName = 'wcard'; document.documentElement.setAttribute('data-vt', 'card'); var t = document.startViewTransition(done); t.finished.then(function () { document.documentElement.removeAttribute('data-vt'); }); return; }
    done();
  },
  pClose: function () {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, from = ui.pSel;
    var done = function () { ui.pOpen = false; ui.wFrom = from; render(); $('view').scrollTop = 0; };
    if (document.startViewTransition && !reduce) { document.documentElement.setAttribute('data-vt', 'card'); var t = document.startViewTransition(done); t.finished.then(function () { document.documentElement.removeAttribute('data-vt'); ui.wFrom = ''; var c = document.querySelector('.wc[style*="wcard"]'); if (c) c.style.viewTransitionName = ''; }); return; }
    ui.wRet = true; done(); setTimeout(function () { ui.wRet = false; ui.wFrom = ''; }, 600);
  },
  ig: function (b) { var p = pilotById(b.getAttribute('data-id')), u = p && igUrl(p.ig); if (!u) return; if (window.PWNative && PWNative.open) nat('open', u); else window.open(u, '_blank'); },
  carSet: function (b) { var e = ev(), pid = b.getAttribute('data-p'); e.carMap = e.carMap || {}; e.carMap[pid] = b.getAttribute('data-id'); save(); enqEvent(e); var o = $('cpk'); if (o) o.remove(); render(); toast('Авто на цей етап змінено'); },
  togSpPre: function () { S.ui.spPre = S.ui.spPre === false; save(); render(); },
  spPlay: function (b) { spoPlay(b.getAttribute('data-id')); },
  spClose: function () { var o = $('spov'); if (o) o.remove(); },
  spDrive: function (b) { var id = b.getAttribute('data-id'); S.clips.forEach(function (c) { if (c.id === id && c.url) window.open(c.url, '_blank'); }); },
  spFree: function (b) { var id = b.getAttribute('data-id'); S.clips.forEach(function (c) { if (c.id === id && c.st === 'dr') { pDel('clip_' + id); c.has = false; save(); } }); A.spClose(); if (spOn) spRender(); toast('Пам’ять звільнено'); },
  spDel: function (b) { var v = document.querySelector('#spov video'); if (v) try { v.pause(); } catch (e) {} delAsk(b.getAttribute('data-id')); },
  spDelNo: function () { delClose(); },
  spDelYes: function (b) { delClose(); A.spClose(); clipDel(b.getAttribute('data-id'), b.getAttribute('data-gal') === '1'); if (spOn) spRender(); else render(); },
  spSyncNow: function () { if (S.sync.url) toast(upBusy ? 'Вже вивантажую на Диск' : navigator.onLine === false ? 'Немає інтернету' : 'Вивантажую на Диск'); clipSync(true); },
  togSpWifi: function () { S.ui.spWifi = !S.ui.spWifi; save(); render(); },
  togSpFree: function () { S.ui.spFree = !S.ui.spFree; save(); render(); },
  update: function () { updGo(); },
  spMic: function () {
    if (!CAM.noMic) { S.ui.spMicOff = !S.ui.spMicOff; save(); micApply(); vib(20); return toast(micOff() ? 'Звук вимкнено — відео без звуку' : 'Звук увімкнено'); }
    if (CAM.rec) return;
    var p = micPerm();
    if (p && !p.mic && p.canAsk) { camOff(); return camStart(); }
    if (p && !p.mic) { toast('Дозволи → Мікрофон → Дозволити'); return nat('appSettings'); }
    camOff(); camStart();
  },
  spGal: function (b) { var id = b.getAttribute('data-id'); (S.clips || []).forEach(function (c) { if (c.id === id) toGallery(c, true); }); },
  spGalAll: function () { toast('Зберігаю в Галерею телефона'); (S.clips || []).slice().reverse().forEach(function (c) { if (!c.gal && c.has !== false) toGallery(c, true); }); },
  spPhotos: function () { nat('photos'); },
  spView: function (b) { var id = b.getAttribute('data-id'); (S.clips || []).forEach(function (c) { if (c.id === id && c.galUri) { var v = document.querySelector('#spov video'); if (v) try { v.pause(); } catch (e) {} nat('view', c.galUri); } }); },
  spShare: function (b) { var id = b.getAttribute('data-id'), c = null; S.clips.forEach(function (x) { if (x.id === id) c = x; }); if (!c) return;
    vidFix(c).then(function () { return pGet('clip_' + c.id); }).then(function (blob) { if (!blob) return toast('Файл видалено');
      var ext = (c.mime || '').indexOf('webm') >= 0 ? '.webm' : '.mp4', f = new File([blob], 'RacingArt_' + fsafe(c.pilot) + '_' + c.id + ext, { type: (c.mime || 'video/mp4').split(';')[0] });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { c.gal = true; save(); }).catch(function () {}); else toast('Телефон не дає поділитися файлом');
    }); },
  joinCopy: function () { var u = joinUrl(); if (navigator.share) navigator.share({ title: 'Racing Art · Pit Wall', text: 'Pit Wall для iPhone: відкрийте в Safari → Поділитися → На початковий екран', url: u }).catch(function () {}); else copyText(u); },
  joinCopyTxt: function () { copyText(joinUrl()); },
  joinPaste: function () { var v = val('jin').trim(); if (joinApply(v, true)) { render(); } else toast('Посилання не розпізнано'); },
  togJoinTg: function () { S.ui.joinTg = !S.ui.joinTg; save(); render(); },
  updCheck: function () { updCheck(true); },
  autoSave: function () {
    var e = ev(), ch = false;
    if ($('eu')) e.udl = val('eu').trim();
    if ($('en')) { e.name = val('en').trim() || e.name; e.budget = num(val('eb')); e.start = val('es1'); e.end = val('ee'); ch = true; }
    if ($('er')) { e.tiresReady = num(val('er')); e.tire = val('et'); ch = true; }
    if ($('tf')) { S.tires.fund = num(val('tf')); S.tires.bu = num(val('tb')); S.tires.written = num(val('tw')); }
    if ($('cap')) { S.cap = num(val('cap')) > 0 ? num(val('cap')) : 20; e.cans0 = Math.max(0, Math.round(num(val('c0')))); ch = true; if ($('el')) e.barrel = num(val('el')); }
    save(); if (ch) enqEvent(e); renderHdr();
    var h = document.querySelector('.ac.on .ah small'); if (h && $('er')) h.textContent = stockSub();
  },
  saveStock: function () { S.tires.fund = num(val('tf')); S.tires.bu = num(val('tb')); S.tires.written = num(val('tw')); save(); render(); toast('Оновлено'); },
  setSec: function (b) {
    var k = b.getAttribute('data-v'), y = b.getBoundingClientRect().top; ui.setOpen = ui.setOpen === k ? '' : k; ui.catEdit = -1; render(); setShow(k, y);
  },
  setGrp: function (b) { ui.setGrp = b.getAttribute('data-v'); ui.setOpen = ''; ui.catEdit = -1; render(); $('view').scrollTop = 0; },
  partTog: function (b) {
    var e = ev(), id = b.getAttribute('data-id'), i = e.pids.indexOf(id);
    if (i >= 0) e.pids.splice(i, 1); else e.pids.push(id);
    save(); enqEvent(e); render();
  },
  partAll: function () { var e = ev(); e.pids = S.pilots.map(function (p) { return p.id; }); save(); enqEvent(e); render(); },
  partNone: function () { var e = ev(); e.pids = []; save(); enqEvent(e); render(); },
  catEdit: function (b) { ui.catEdit = +b.getAttribute('data-i'); render(); var i = $('ce'); if (i) { i.focus(); i.select(); } },
  catCancel: function () { ui.catEdit = -1; render(); },
  catSave: function (b) {
    var i = +b.getAttribute('data-i'), n = val('ce').trim(), old = S.cats[i];
    if (!n) return toast('Вкажи назву');
    if (S.cats.some(function (z, k) { return k !== i && z.toLowerCase() === n.toLowerCase(); })) return toast('Така категорія вже є');
    S.cats[i] = n; ui.catEdit = -1;
    if (n !== old) S.log.forEach(function (x) { if (x.t === 'expense' && x.cat === old) { x.cat = n; q({ op: 'upsert', sheet: 'Витрати', id: x.id, row: rowFor(x) }); CW.touch(evById(x.ev)); } });
    if (ui.f.cat === old) ui.f.cat = n;
    save(); render(); toast('Збережено');
  },
  catDel: function (b) {
    var i = +b.getAttribute('data-i'); if (S.cats.length <= 1) return toast('Потрібна хоча б одна категорія');
    var old = S.cats.slice(); S.cats.splice(i, 1); ui.catEdit = -1; if (ui.f.cat === old[i]) ui.f.cat = S.cats[0]; save(); render();
    toast('Категорію видалено', function () { S.cats = old; save(); render(); toast('Повернуто'); });
  },
  addCat: function () { var n = val('nc').trim(); if (!n) { var f = $('nc'); if (f) f.focus(); return toast('Впишіть назву категорії'); } if (S.cats.indexOf(n) < 0) S.cats.push(n); save(); render(); toast('Додано'); },
  syAuto: function () { S.sync.auto = !S.sync.auto; save(); render(); if (S.sync.auto) syncSoon(300); },
  sySave: function () {
    S.sync.url = val('sy').trim(); S.sync.token = val('st').trim(); S.sync.err = ''; save(); render();
    if (!S.sync.url) return toast('Збережено');
    fetch(S.sync.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: S.sync.token, items: [] }) }).then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.ok) { toast('Звʼязок є'); syncSoon(300); } else { S.sync.err = String(r && r.error || 'помилка'); save(); render(); toast('Скрипт відповів помилкою'); } })
      .catch(function () { toast('Немає звʼязку зі скриптом'); });
  },
  syNow: function () { S.sync.url = val('sy').trim() || S.sync.url; S.sync.token = val('st').trim(); save(); syncNow(true); },
  syAll: function () { S.sync.url = val('sy').trim() || S.sync.url; S.sync.token = val('st').trim(); if (!S.sync.url) return toast('Вкажи адресу скрипта'); enqAll(); S.cars.forEach(function (c) { c.photos.forEach(function (pid) { q({ op: 'photo', carId: c.id, photoId: pid }); }); }); S.pilots.forEach(function (p) { if (p.photo) q({ op: 'photo', pilotId: p.id, photoId: p.photo }); }); render(); syncSoon(300); toast('Поставлено в чергу'); },
  tmGo: function () {
    var t = S.timer;
    if (t.run) { t.acc += Date.now() - t.start; t.run = false; t.start = 0; } else { t.start = Date.now(); t.run = true; }
    save(); tmLoop(); refresh();
  },
  tmReset: function () { S.timer = { run: false, start: 0, acc: 0 }; save(); tmLoop(); refresh(); },
  tmSave: function () {
    var ms = elapsed(); if (ms < 1000) return toast('Таймер порожній');
    var note = (val('tn') || '').trim(); S.timer = { run: false, start: 0, acc: 0 }; tmLoop();
    snapF(); addLog({ t: 'time', ms: ms, note: note }, false, 'Час збережено · ' + dfmt(ms)); shClose();
  },
  xlsx: exportXlsx, backup: backup,
  web: function (b) { var u = b.getAttribute('data-href'); if (window.PWNative && PWNative.open) nat('open', u); else window.open(u, '_blank'); },
  compRel: function () { teamRefresh(true); },
  cfgAdd: function (b) { ui.cfgEv = b.getAttribute('data-id'); var f = $('cff'); if (f) f.click(); },
  cfgOpen: function (b) { cfgOpen(b.getAttribute('data-id') || S.cur, +b.getAttribute('data-i') || 0); },
  cfgClose: cfgClose,
  cfgShare: function (b) { var e = evById(b.getAttribute('data-id')), i = +b.getAttribute('data-i'); if (!e) return; pGet(e.cfg[i]).then(function (bl) { if (!bl) return toast('Зображення недоступне'); return bl.arrayBuffer().then(function (ab) { return saveFile('Trasa_' + pName(e.name) + (i ? '_' + (i + 1) : '') + '.jpg', new Uint8Array(ab), 'image/jpeg'); }); }); },
  cfgDel: function (b) {
    var e = evById(b.getAttribute('data-id')), i = +b.getAttribute('data-i'), pid = e && e.cfg[i]; if (!pid) return;
    e.cfg.splice(i, 1); save(); cfgClose(); render();
    var tm = setTimeout(function () { pDel(pid); delete urlCache[pid]; }, 15000);
    toast('Схему видалено', function () { clearTimeout(tm); e.cfg.splice(i, 0, pid); save(); render(); toast('Повернуто'); });
  }
};
function goTab(nt, open) {
  var oldTab = ui.tab; if (nt === 'set' && oldTab === 'set') nt = 'dash';
  if (nt === 'pil' && oldTab === 'pil' && ui.pOpen) { A.pClose(); return; }
  if (nt === 'pil' && oldTab !== 'pil') ui.pOpen = false; if (nt !== oldTab) ui.anim = true; ui.tab = nt;
  if (nt === 'set') { ui.setOpen = open || ''; ui.setScroll = !!open; if (open) ui.setGrp = setGrpOf(open); }
  ui.edit = null; shClose();
  var ord = ['dash', 'log', 'rep', 'pil', 'set'], reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (nt !== oldTab && document.startViewTransition && !reduce) { document.documentElement.setAttribute('data-dir', ord.indexOf(nt) >= ord.indexOf(oldTab) ? 'f' : 'b'); document.startViewTransition(function () { render(); $('view').scrollTop = 0; }); }
  else { render(); $('view').scrollTop = 0; }
}
for (var cwA in CW.actions) A[cwA] = CW.actions[cwA];
for (var exA in EX.actions) A[exA] = EX.actions[exA];
document.addEventListener('click', function (e) {
  if (e.target.id === 'tu') { if (tUndo) { var f = tUndo; tUndo = null; $('toast').classList.remove('show'); f(); } return; }
  var t = e.target.closest('[data-tab]');
  var hb = e.target.closest('button'); if (hb && hb.getAttribute('data-act') !== 'spRec') vib(8);
  if (t) { goTab(t.getAttribute('data-tab'), t.getAttribute('data-open')); return; }
  var b = e.target.closest('[data-act]');
  if (b && A[b.getAttribute('data-act')]) A[b.getAttribute('data-act')](b);
});
document.addEventListener('submit', function (e) {
  if (e.target.id === 'qf') {
    e.preventDefault(); var i = $('qi'), v = i.value.trim(); if (!v) return; i.value = '';
    var lines = chatDo(v).filter(Boolean); render(); $('qr').innerHTML = lines.join('');
  }
});
document.addEventListener('change', function (e) {
  if (e.target.id === 'es') { A.switchEv(); return; }
  if (CW.change(e.target)) return;
  if (e.target.getAttribute && e.target.getAttribute('data-as')) { A.autoSave(); return; }
  var co = e.target.getAttribute && e.target.getAttribute('data-car-of');
  if (co) { var ev0 = ev(); ev0.carMap[co] = e.target.value; save(); enqEvent(ev0); render(); return; }
  var u = e.target.getAttribute && e.target.getAttribute('data-ui');
  if (u) ui[u] = e.target.value;
  if (e.target.id === 'rf' && e.target.files && e.target.files[0]) {
    var r = new FileReader();
    r.onload = function () { try { var d = JSON.parse(r.result); if (d && (d.v === 1 || d.v === 2) && d.events && d.events.length) { S = normalize(EX.merge(d)); save(); render(); toast('Відновлено'); } else toast('Невірний файл'); } catch (x) { toast('Невірний файл'); } };
    r.readAsText(e.target.files[0]);
  }
  if (e.target.id === 'cff' && e.target.files && e.target.files.length) { cfgAddFiles(ui.cfgEv || S.cur, [].slice.call(e.target.files)); e.target.value = ''; return; }
  if (e.target.id === 'pf' && e.target.files && e.target.files[0] && ui.edit && ui.edit.k === 'car') {
    var f = e.target.files[0], ed = ui.edit;
    shrink(f).then(function (b) { var pid = uid('ph'); return pPut(pid, b).then(function () {
      if (ed.id) { var car = carById(ed.id); if (!car) return; car.photos.push(pid); save(); q({ op: 'photo', carId: car.id, photoId: pid }); }
      else { (ed.pend = ed.pend || []).push(pid); }
      refreshStrip(); toast('Фото додано');
    }); }).catch(function () { toast('Не вдалося додати фото'); });
    e.target.value = '';
  }
  if (e.target.id === 'ppf' && e.target.files && e.target.files[0] && ui.edit && ui.edit.k === 'pilot') {
    var f2 = e.target.files[0], ed2 = ui.edit;
    shrink(f2).then(function (b) { var pid = uid('ph'); return pPut(pid, b).then(function () {
      var old = '';
      if (ed2.id) { var pl = pilotById(ed2.id); if (!pl) return; old = pl.photo; pl.photo = pid; save(); q({ op: 'photo', pilotId: pl.id, photoId: pid }); }
      else { old = ed2.pend; ed2.pend = pid; }
      if (old) { pDel(old); delete urlCache[old]; }
      var av = $('pav'); if (av) { av.setAttribute('data-pid', pid); av.classList.remove('has'); av.style.backgroundImage = ''; hydrate(); }
      toast('Фото додано');
    }); }).catch(function () { toast('Не вдалося додати фото'); });
    e.target.value = '';
  }
});
var tx0 = 0, ty0 = 0, tOn = false;
document.addEventListener('touchstart', function (e) { tOn = ui.tab === 'pil' && ui.pOpen && !ui.edit && !ui.sh && e.touches.length === 1 && !!(e.target.closest && e.target.closest('#view') && !e.target.closest('.pchips, input, select, textarea, .sheet')); if (tOn) { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; } }, { passive: true });
document.addEventListener('touchend', function (e) {
  if (!tOn) return; tOn = false;
  var t = e.changedTouches[0], dx = t.clientX - tx0, dy = t.clientY - ty0;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  var i = 0; S.pilots.forEach(function (p, k) { if (p.id === ui.pSel) i = k; });
  var j = i + (dx < 0 ? 1 : -1); if (j < 0 || j >= S.pilots.length) return;
  ui.pSel = S.pilots[j].id; ui.slide = dx < 0 ? 'l' : 'r'; render();
}, { passive: true });
/* 0.22: свайп між вкладками Box → Журнал → Спотер → Команда. Працює на всьому екрані між верхом і нижньою панеллю.
   Не перехоплює шторку «+», поля вводу, ряди з горизонтальною прокруткою, відкриту картку пілота (там свайп гортає пілотів) і форми редагування.
   У Спотері свайп посередині й далі міняє пілота, тому перехід — від краю екрана. */
var SWT = ['dash', 'log', 'spot', 'pil'], sw0 = null;
function swAxis(t) { var r = spOn ? MOT.rot : 0, w = innerWidth, h = innerHeight; return r === 90 ? { a: t.clientY, b: t.clientX, len: h } : r === -90 ? { a: h - t.clientY, b: t.clientX, len: h } : { a: t.clientX, b: t.clientY, len: w }; }
function swScrolls(el) { for (; el && el.id !== 'view' && el !== document.body; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false; }
function swTo(dir) {
  if (!spOn && ui.tab === 'set') { var ks = SETG.map(function (z) { return z[0]; }), k = ks[ks.indexOf(ui.setGrp) + dir]; if (k) { ui.setGrp = k; ui.setOpen = ''; ui.catEdit = -1; vib(8); render(); $('view').scrollTop = 0; } return; }
  var i = spOn ? 2 : SWT.indexOf(ui.tab === 'rep' ? 'log' : ui.tab), nt = i < 0 ? '' : SWT[i + dir]; if (!nt) return;
  vib(8);
  if (nt === 'spot') return spOpen(false);
  if (spOn) { ui.tab = nt; ui.pOpen = false; ui.edit = null; ui.anim = true; spExit(); $('view').scrollTop = 0; return; }
  goTab(nt);
}
document.addEventListener('touchstart', function (e) {
  sw0 = null; var el = e.target, t = e.touches[0]; if (e.touches.length !== 1 || !el.closest || el.closest('input, select, textarea')) return;
  var p = swAxis(t);
  if (spOn) {
    if (ui.spList || ui.spPick || CAM.rec || !el.closest('#spm') || el.closest('button')) return;
    var z = Math.max(36, p.len * .12); p.edge = p.a < z ? -1 : p.a > p.len - z ? 1 : 0; if (!p.edge) return;
  } else if (!el.closest('#view, .hd') || ui.edit || ui.sh || (ui.tab === 'pil' && ui.pOpen) || swScrolls(el)) return;
  sw0 = p;
}, { passive: true, capture: true });
document.addEventListener('touchcancel', function () { sw0 = null; }, { passive: true, capture: true });
document.addEventListener('touchend', function (e) {
  var s = sw0; sw0 = null; if (!s || e.touches.length || CAM.rec) return;
  var p = swAxis(e.changedTouches[0]), d = p.a - s.a; if (Math.abs(d) < 56 || Math.abs(d) < Math.abs(p.b - s.b) * 1.4) return;
  var dir = d < 0 ? 1 : -1; if (s.edge) { if (s.edge !== dir) return; e.stopPropagation(); }
  swTo(dir);
}, { passive: true, capture: true });
document.addEventListener('input', function (e) { if (e.target.id === 'xa' || e.target.id === 'xfx') CW.input(); });
window.addEventListener('online', function () { syncSoon(500); CW.soon(900); clipSoon(1500); tgSoon(2500); });
document.addEventListener('visibilitychange', function () { if (document.hidden && (CAM.on || CAM.rec)) camStop(true); else if (!document.hidden && spOn) spStart(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) { syncSoon(800); CW.soon(1200); } });

var PWA_URL = 'https://vlnsk.github.io/PitWall-releases/app/';
function isStandalone() { return !!(window.navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); }
function b64u(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
function copyText(t, msg) { try { navigator.clipboard.writeText(t).then(function () { toast(msg || 'Посилання скопійовано'); }, function () { prompt('Скопіюйте посилання', t); }); } catch (e) { prompt('Скопіюйте посилання', t); } }
function joinUrl() {
  var j = { v: 1, ts: Date.now(), px: S.udlProxy || S.sync.url || '', u: (ev().udl || ''), p: S.pilots.map(function (p) { return [p.name, p.num || '', p.udl || '', p.ig || '']; }) };
  if (S.ui.joinTg && S.tg.token && S.tg.chat) j.tg = [S.tg.token, S.tg.chat, S.tg.thread || '', S.tg.title || ''];
  return PWA_URL + '#join=' + b64u(JSON.stringify(j));
}
function joinApply(str, manual) {
  var m = /#?join=([A-Za-z0-9_\-]+)/.exec(str || ''); if (!m) return false; var j;
  try { j = JSON.parse(unb64u(m[1])); } catch (e) { return false; }
  if (!j || !j.v) return false; if (!manual && S.joinTs && S.joinTs >= j.ts) return true;
  if (j.px) S.udlProxy = j.px; if (j.u && !ev().udl) ev().udl = j.u;
  (j.p || []).forEach(function (a) {
    var p = null; S.pilots.forEach(function (x) { if (x.name.toLowerCase() === String(a[0]).toLowerCase()) p = x; });
    if (!p) { p = { id: uid('p'), name: a[0], num: '', carId: '', notes: '' }; S.pilots.push(p); }
    if (a[1]) p.num = a[1]; if (a[2]) p.udl = a[2]; if (a[3]) p.ig = a[3];
  });
  if (j.tg) { S.tg.token = j.tg[0]; S.tg.chat = j.tg[1]; S.tg.thread = j.tg[2]; S.tg.title = j.tg[3]; }
  S.joinTs = j.ts; save(); toast('Команду Racing Art підключено'); return true;
}
function pwaBoot() {
  if (isNative()) return;
  joinApply(location.hash, false);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !/localhost/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(function () {});
}
document.addEventListener('visibilitychange', function () { if (!document.hidden && isNative() && Date.now() - UPD.at > 60000) updCheck(false); });
window.pwOpen = function (what) { if (what === 'spotter' && !spOn) { try { var o = $('sheet'); if (o) o.remove(); } catch (e) {} spOpen(false); } };
setTimeout(function () { try { var w = window.PWNative && PWNative.pending && PWNative.pending(); if (w) window.pwOpen(w); } catch (e) {} }, 300);
setTimeout(function () { teamRefresh(); }, 6000); setInterval(function () { if (!document.hidden && !CAM.rec) teamRefresh(); }, 6e5);
window.addEventListener('online', function () { setTimeout(teamRefresh, 4000); });
document.addEventListener('visibilitychange', function () { if (!document.hidden && !spOn) setTimeout(teamRefresh, 2000); });
pwaBoot(); applyPrefs(); buildTabs(); window.pwIns(); render(); tmLoop(); syncSoon(1500); CW.soon(2500); EX.soon(20000); clipSoon(5000); setTimeout(function () { updCheck(false); }, 2500); tgSoon(4000);
})();
