/* 0.22: подія з календаря UDL і автоматичний бекап на Диск через скрипт таблиці. */
window.PWExtra = function (X) {
'use strict';
var esc = X.esc, DAY = 864e5, HOUR = 36e5;
var U = { list: null, busy: false, err: '', all: false };
var B = { busy: false, tm: 0 };
function S() { return X.S(); }
function p2(n) { return ('0' + n).slice(-2); }
function iso(t) { var d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
function dmy(t) { var d = new Date(t); return p2(d.getDate()) + '.' + p2(d.getMonth() + 1); }

/* ---------- календар UDL ---------- */
function load(force) {
  if (U.busy) return; U.busy = true; U.err = '';
  X.hget(X.host + '/events', force).then(function (h) {
    var l = X.evListParse(h, Infinity); if (!l.length) throw new Error('список подій порожній');
    U.list = l;
  }).catch(function (e) {
    U.err = String(e && e.message || e); if (!U.list && S().udlEv && (S().udlEv.list || []).length) U.list = S().udlEv.list;
  }).then(function () { U.busy = false; if (X.ui.sh === 'udl') X.shRender(); });
}
function sheet() {
  var h = X.shHead('Календар UDL'), l = U.list || [], t0 = new Date(); t0.setHours(0, 0, 0, 0); t0 = t0.getTime();
  var next = l.filter(function (x) { return x.end >= t0; }).sort(function (a, b) { return a.t - b.t; }), past = l.filter(function (x) { return x.end < t0; }).sort(function (a, b) { return b.t - a.t; });
  var row = function (x) {
    return '<button class="uev" data-act="udlPick" data-v="' + esc(x.s) + '"><span class="ud">' + dmy(x.t) + (x.end > x.t ? '<br>–' + dmy(x.end) : '') + '</span><span class="un">' + esc(x.n) + '<small>' + esc([x.pl, x.ch].filter(Boolean).join(' · ')) + '</small></span></button>';
  };
  h += '<div class="tm">' + (busyEv(X.ev()) ? 'У «' + esc(X.ev().name) + '» уже є записи. Вона збережеться й закриється, а обраний етап стане новою подією.' : 'Обери етап: назва й дати заповняться самі.') + '</div>';
  if (!l.length) return h + (U.busy ? '<div class="empty">Завантажую календар…</div>' : '<div class="empty">Календар недоступний: ' + esc(U.err || 'немає звʼязку') + '</div><button class="btn s" data-act="udlReload">Спробувати ще</button>');
  if (U.err) h += '<div class="tm warn">Немає звʼязку, показую збережений список.</div>';
  h += '<div class="kl">Найближчі</div>' + (next.length ? next.map(row).join('') : '<div class="empty">Нових етапів у календарі поки немає.</div>');
  if (past.length) h += '<div class="kl" style="margin-top:8px">Минулі</div>' + past.slice(0, U.all ? 99 : 4).map(row).join('') + (!U.all && past.length > 4 ? '<button class="btn s" data-act="udlAll">Показати ще</button>' : '');
  return h;
}
/* Подію з назвою й записами вибір етапу не переписує: спершу створюється чиста. */
function busyEv(e) { return e.name !== X.NEW && X.hasData(e); }
function pick(b) {
  var s = b.getAttribute('data-v'), x = (U.list || []).filter(function (z) { return z.s === s; })[0], e = X.ev(), undoNew = null; if (!x) return;
  if (busyEv(e)) { undoNew = X.nextEv(); e = X.ev(); }
  var keys = ['name', 'mode', 'start', 'end', 'udlEvt'], old = {}; keys.forEach(function (k) { old[k] = e[k]; });
  e.name = x.n; e.mode = 'comp'; e.start = iso(x.t); e.end = iso(x.end); e.udlEvt = X.host + '/events/' + x.s + '/broadcast';
  var done = function () { X.save(); X.enqEvent(e); X.render(); };
  X.shClose(); done();
  X.toast(undoNew ? 'Нова подія з календаря' : 'Подію заповнено з календаря', undoNew || function () { keys.forEach(function (k) { if (old[k] === undefined) delete e[k]; else e[k] = old[k]; }); done(); X.toast('Повернуто'); });
}

/* ---------- бекап ---------- */
function bk() { var s = S(), b = s.bk = s.bk || {}; if (!b.dev) b.dev = Math.random().toString(36).slice(2, 8); b.on = b.on !== false; b.ts = +b.ts || 0; b.tried = +b.tried || 0; return b; }
/* Без ключів і токенів: файл лежить на Диску. Кеш UDL і діагностика відновлюються самі. */
function dump() {
  var o = JSON.parse(JSON.stringify(S())); o.auto = 1;
  delete o.bk; delete o.udlEv; delete o.spDiag;
  if (o.sync) { delete o.sync.token; delete o.sync.queue; delete o.sync.err; delete o.sync.last; }
  if (o.tg) delete o.tg.token;
  if (o.pay) { delete o.pay.key; delete o.pay.q; delete o.pay.err; delete o.pay.last; }
  return JSON.stringify(o);
}
function hash(t) { var h = 5381, i; for (i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.length + '.' + h.toString(36); }
/* Відновлення з автобекапу: ключі, яких у файлі немає, лишаються з цього телефона. */
function merge(d) {
  if (!d || !d.auto) return d; var s = S(); delete d.auto;
  d.sync = Object.assign({}, d.sync, { token: s.sync.token, queue: [] }); if (!d.sync.url) d.sync.url = s.sync.url;
  d.tg = Object.assign({}, d.tg, { token: s.tg.token }); d.pay = Object.assign({}, d.pay, { key: s.pay.key }); d.bk = s.bk; return d;
}
function run(manual) {
  var b = bk(), sy = S().sync;
  if (!sy.url) { if (manual) X.toast('Спершу підключіть Google Таблицю'); return Promise.resolve(); }
  if (B.busy || (!manual && (!b.on || X.busy() || Date.now() - b.tried < HOUR))) return Promise.resolve();
  var data = dump(), h = hash(data); if (!manual && h === b.h && !b.err) return Promise.resolve();
  B.busy = true; b.tried = Date.now();
  return fetch(sy.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: sy.token, backup: { dev: b.dev, day: iso(Date.now()), data: data } }) })
    .then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.ok) throw new Error(r && r.error || 'помилка');
      if (!r.backup) throw new Error('оновіть скрипт таблиці');
      b.ts = Date.now(); b.h = h; b.err = ''; b.url = /^https:\/\//.test(r.backup.url || '') ? r.backup.url : '';
      if (manual) X.toast('Бекап збережено на Диск');
    }).catch(function (e) { b.err = /fetch|network/i.test(String(e && e.message)) ? 'немає звʼязку' : String(e && e.message || e); if (manual) X.toast('Бекап: ' + b.err); })
    .then(function () { B.busy = false; X.save(); if (X.ui.tab === 'set' && X.ui.setOpen === 'bk' && !X.ui.sh) X.render(); });
}
function when(ts) { var d = new Date(ts); return (iso(ts) === iso(Date.now()) ? 'сьогодні' : dmy(ts)) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
function sub() { var b = bk(); return !S().sync.url || !b.on ? 'вручну' : b.err ? 'помилка' : b.ts ? when(b.ts).replace(/^(сьогодні) .*/, '$1') : 'ще не було'; }
function body(sw) {
  var b = bk(), has = !!S().sync.url;
  return '<div class="rw tg2"><span>Автоматично на Диск<br><span class="tm">' + (has ? 'після змін, не частіше ніж раз на годину' : 'потрібна підключена Google Таблиця') + '</span></span>' + sw('bkTog', has && b.on) + '</div>' +
    (has ? '<div class="rw"><span>Останній</span><b>' + (b.ts ? when(b.ts) : 'ще не було') + '</b></div>' + (b.err ? '<div class="tm r">Не вдалося: ' + esc(b.err) + '</div>' : '') +
      '<div class="f2"><button class="btn s" data-act="bkNow">' + (B.busy ? 'Зберігаю…' : 'Зберегти зараз') + '</button>' + (b.url ? '<button class="btn s" data-act="web" data-href="' + esc(b.url) + '">Відкрити папку</button>' : '') + '</div>' +
      '<div class="tm">Папка «Racing Art · Бекап» на твоєму Диску, файл на кожен день, зберігаються останні 14. Ключі й токени у файл не входять.</div>' : '');
}
function soon(ms) { clearTimeout(B.tm); B.tm = setTimeout(function () { run(false); }, ms || 20000); }
setInterval(function () { if (!document.hidden) run(false); }, 6e5);
document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(8000); });
window.addEventListener('online', function () { soon(12000); });

return { sheet: sheet, body: body, sub: sub, merge: merge, soon: soon, err: function () { return !!S().sync.url && bk().on && !!bk().err; }, actions: {
  udlOpen: function () { U.all = false; load(false); X.shOpen('udl'); },
  udlReload: function () { load(true); X.shRender(); },
  udlAll: function () { U.all = true; X.shRender(); },
  udlPick: pick,
  bkTog: function () { var b = bk(); if (!S().sync.url) return X.toast('Спершу підключіть Google Таблицю'); b.on = !b.on; b.tried = 0; X.save(); X.render(); if (b.on) soon(500); },
  bkNow: function () { run(true); X.render(); }
} };
};
