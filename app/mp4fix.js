/* Racing Art · Pit Wall 0.15 — фрагментований MP4 (MediaRecorder) → звичайний MP4, і перевірка файлу.
   Без перекодування і без Android MediaMuxer: кадри й звук переносяться байт-у-байт, тому звук (Opus/AAC) не губиться.
   op 'fix'   → {ok, blob, info}   (якщо файл уже звичайний — повертає його як є)
   op 'probe' → {ok, info}          info: { frag, dur, tracks: [{type, codec, n, dur}] } */
function u32(d, o) { return d.getUint32(o); }
function u64(d, o) { return d.getUint32(o) * 4294967296 + d.getUint32(o + 4); }
function typ(d, o) { return String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3)); }
function boxes(d, s, e) {
  var out = [], p = s;
  while (p + 8 <= e) {
    var sz = u32(d, p), t = typ(d, p + 4), hs = 8;
    if (sz === 1) { sz = u64(d, p + 8); hs = 16; } else if (sz === 0) sz = e - p;
    if (sz < hs || p + sz > e) { out.push({ t: t, s: p, e: e, h: p + hs, bad: true }); break; }
    out.push({ t: t, s: p, e: p + sz, h: p + hs });
    p += sz;
  }
  return out;
}
function find(d, b, t) { var r = boxes(d, b.h, b.e); for (var i = 0; i < r.length; i++) if (r[i].t === t) return r[i]; return null; }
function findAll(d, b, t) { return boxes(d, b.h, b.e).filter(function (x) { return x.t === t; }); }
function path(d, b, ts) { for (var i = 0; i < ts.length && b; i++) b = find(d, b, ts[i]); return b; }

function parseMoov(d, moov) {
  var mvhd = find(d, moov, 'mvhd'), mv = d.getUint8(mvhd.h), mts = u32(d, mvhd.h + (mv ? 20 : 12));
  var tracks = findAll(d, moov, 'trak').map(function (tr) {
    var tkhd = find(d, tr, 'tkhd'), tv = d.getUint8(tkhd.h), id = u32(d, tkhd.h + (tv ? 20 : 12));
    var mdia = find(d, tr, 'mdia'), mdhd = find(d, mdia, 'mdhd'), hv = d.getUint8(mdhd.h), ts = u32(d, mdhd.h + (hv ? 20 : 12));
    var mdur = hv ? u64(d, mdhd.h + 24) : u32(d, mdhd.h + 16);
    var hdlr = find(d, mdia, 'hdlr'), ht = typ(d, hdlr.h + 8);
    var stbl = path(d, mdia, ['minf', 'stbl']), stsd = find(d, stbl, 'stsd'), codec = typ(d, stsd.h + 8 + 4);
    var stsz = find(d, stbl, 'stsz'), n = 0;
    if (stsz) n = u32(d, stsz.h + 8);
    var stz2 = find(d, stbl, 'stz2'); if (!n && stz2) n = u32(d, stz2.h + 8);
    return { tr: tr, id: id, ts: ts, type: ht === 'vide' ? 'video' : ht === 'soun' ? 'audio' : ht, codec: codec, n: n, mdur: mdur, smp: [] };
  });
  var trex = {}, mvex = find(d, moov, 'mvex');
  if (mvex) findAll(d, mvex, 'trex').forEach(function (x) { trex[u32(d, x.h + 4)] = { sdi: u32(d, x.h + 8), dur: u32(d, x.h + 12), size: u32(d, x.h + 16), flags: u32(d, x.h + 20) }; });
  return { mvhd: mvhd, mts: mts, tracks: tracks, trex: trex, frag: !!mvex };
}

function collect(d, top, M) {
  var byId = {}; M.tracks.forEach(function (t) { byId[t.id] = t; });
  top.forEach(function (moof) {
    if (moof.t !== 'moof') return;
    findAll(d, moof, 'traf').forEach(function (traf) {
      var tfhd = find(d, traf, 'tfhd'), fl = u32(d, tfhd.h) & 0xffffff, id = u32(d, tfhd.h + 4), q = tfhd.h + 8, T = byId[id]; if (!T) return;
      var X = M.trex[id] || { dur: 0, size: 0, flags: 0 }, base = moof.s, ddur = X.dur, dsize = X.size, dflags = X.flags;
      if (fl & 0x1) { base = u64(d, q); q += 8; }
      if (fl & 0x2) q += 4;
      if (fl & 0x8) { ddur = u32(d, q); q += 4; }
      if (fl & 0x10) { dsize = u32(d, q); q += 4; }
      if (fl & 0x20) { dflags = u32(d, q); q += 4; }
      var tfdt = find(d, traf, 'tfdt'), dts = T.next || 0;
      if (tfdt) dts = d.getUint8(tfdt.h) ? u64(d, tfdt.h + 4) : u32(d, tfdt.h + 4);
      var ptr = null;
      findAll(d, traf, 'trun').forEach(function (tr) {
        var v = d.getUint8(tr.h), f = u32(d, tr.h) & 0xffffff, n = u32(d, tr.h + 4), o = tr.h + 8, ffl = null;
        if (f & 0x1) { ptr = base + d.getInt32(o); o += 4; } else if (ptr === null) ptr = base;
        if (f & 0x4) { ffl = u32(d, o); o += 4; }
        for (var i = 0; i < n; i++) {
          var du = ddur, sz = dsize, sf = dflags, ct = 0;
          if (f & 0x100) { du = u32(d, o); o += 4; }
          if (f & 0x200) { sz = u32(d, o); o += 4; }
          if (f & 0x400) { sf = u32(d, o); o += 4; } else if (i === 0 && ffl !== null) sf = ffl;
          if (f & 0x800) { ct = v ? d.getInt32(o) : u32(d, o); o += 4; }
          T.smp.push({ off: ptr, size: sz, dur: du, dts: dts, cts: ct, sync: T.type !== 'video' || !((sf >> 16) & 1) });
          ptr += sz; dts += du;
        }
      });
      T.next = dts;
    });
  });
}

/* --- запис боксів --- */
function retime(T) { // 0.18: тривалість кадру = різниця міток; стрибок годинника (>1 с або «назад») → звичайна тривалість кадру
  var S = T.smp, i, g = [];
  for (i = 1; i < S.length; i++) { var d = S[i].dts - S[i - 1].dts; if (d > 0) g.push(d); }
  g.sort(function (a, b) { return a - b; });
  var med = g.length ? g[g.length >> 1] : (S[0] && S[0].dur > 0 ? S[0].dur : 1), cap = Math.max(med * 8, T.ts || 1000);
  T.jumps = 0;
  for (i = 0; i < S.length - 1; i++) { var gap = S[i + 1].dts - S[i].dts; if (gap > 0 && gap <= cap) S[i].dur = gap; else { S[i].dur = med; T.jumps++; } }
  if (S.length) { var l = S[S.length - 1]; if (!(l.dur > 0 && l.dur <= cap)) l.dur = med; }
  for (i = 0; i < S.length; i++) if (Math.abs(S[i].cts) > cap) { S[i].cts = 0; T.jumps++; } // зсув показу кадру теж не може бути «годинами»
}
function W(n) { this.b = new Uint8Array(n); this.d = new DataView(this.b.buffer); this.p = 0; }
function bytesBox(t, body) { var o = new Uint8Array(8 + body.length), d = new DataView(o.buffer); d.setUint32(0, o.length); for (var i = 0; i < 4; i++) o[4 + i] = t.charCodeAt(i); o.set(body, 8); return o; }
function cat(arr) { var n = 0, i; for (i = 0; i < arr.length; i++) n += arr[i].length; var o = new Uint8Array(n), p = 0; for (i = 0; i < arr.length; i++) { o.set(arr[i], p); p += arr[i].length; } return o; }
function full(t, ver, flags, body) { var h = new Uint8Array(4); h[0] = ver; h[1] = flags >> 16 & 255; h[2] = flags >> 8 & 255; h[3] = flags & 255; return bytesBox(t, cat([h, body])); }
function ints(list, signed) { var o = new Uint8Array(list.length * 4), d = new DataView(o.buffer); list.forEach(function (v, i) { if (signed) d.setInt32(i * 4, v); else d.setUint32(i * 4, v >>> 0); }); return o; }
function raw(d, b) { return new Uint8Array(d.buffer, d.byteOffset + b.s, b.e - b.s).slice(); }
function patchDur(d, b, movie, dur) { // копія mvhd/tkhd/mdhd з новою тривалістю
  var o = raw(d, b), v = o[8], dv = new DataView(o.buffer), off;
  if (b.t === 'mvhd' || b.t === 'mdhd') off = v ? 8 + 4 + 16 + 4 : 8 + 4 + 8 + 4;
  else off = v ? 8 + 4 + 16 + 4 + 4 : 8 + 4 + 8 + 4 + 4; // tkhd: + track_ID + reserved
  if (v) { dv.setUint32(off, Math.floor(dur / 4294967296)); dv.setUint32(off + 4, dur >>> 0); } else dv.setUint32(off, Math.min(dur, 4294967295));
  return o;
}

function build(d, M, ftyp, src) {
  var order = []; M.tracks.forEach(function (t, k) { t.smp.forEach(function (s) { order.push([s.off, k, s]); }); });
  order.sort(function (a, b) { return a[0] - b[0]; });
  var mdatSize = 0; order.forEach(function (x) { mdatSize += x[2].size; });
  var big = mdatSize + 16 > 4294967295;
  function moovBytes(dataStart) {
    var pos = dataStart; order.forEach(function (x) { x[2].no = pos; pos += x[2].size; });
    var maxMovie = 0;
    var traks = M.tracks.map(function (T) {
      var S = T.smp, n = S.length, durTs = 0, stts = [], ctts = [], stss = [], sizes = [], offs = [], anyCts = false, negCts = false, allSync = true;
      S.forEach(function (s, i) {
        durTs += s.dur;
        if (stts.length && stts[stts.length - 2] !== undefined && stts[stts.length - 1] === s.dur) stts[stts.length - 2]++; else stts.push(1, s.dur);
        if (ctts.length && ctts[ctts.length - 1] === s.cts) ctts[ctts.length - 2]++; else ctts.push(1, s.cts);
        if (s.cts) anyCts = true; if (s.cts < 0) negCts = true;
        if (s.sync) stss.push(i + 1); else allSync = false;
        sizes.push(s.size); offs.push(s.no);
      });
      var movieDur = Math.round(durTs * M.mts / (T.ts || 1)); if (movieDur > maxMovie) maxMovie = movieDur;
      var tr = T.tr, mdia = find(d, tr, 'mdia'), minf = find(d, mdia, 'minf'), stbl = find(d, minf, 'stbl');
      var stblKids = [raw(d, find(d, stbl, 'stsd')), full('stts', 0, 0, cat([ints([stts.length / 2]), ints(stts)]))];
      if (anyCts) stblKids.push(full('ctts', negCts ? 1 : 0, 0, cat([ints([ctts.length / 2]), ints(ctts, negCts)])));
      if (T.type === 'video' && !allSync) stblKids.push(full('stss', 0, 0, cat([ints([stss.length]), ints(stss)])));
      stblKids.push(full('stsc', 0, 0, ints([1, 1, 1, 1])));
      stblKids.push(full('stsz', 0, 0, cat([ints([0, n]), ints(sizes)])));
      if (big) { var co = new Uint8Array(4 + 8 * n), cd = new DataView(co.buffer); cd.setUint32(0, n); offs.forEach(function (v, i) { cd.setUint32(4 + i * 8, Math.floor(v / 4294967296)); cd.setUint32(8 + i * 8, v >>> 0); }); stblKids.push(full('co64', 0, 0, co)); }
      else stblKids.push(full('stco', 0, 0, cat([ints([n]), ints(offs)])));
      var minfKids = boxes(d, minf.h, minf.e).filter(function (b) { return b.t !== 'stbl'; }).map(function (b) { return raw(d, b); });
      minfKids.push(bytesBox('stbl', cat(stblKids)));
      var mdiaKids = boxes(d, mdia.h, mdia.e).map(function (b) { return b.t === 'minf' ? bytesBox('minf', cat(minfKids)) : b.t === 'mdhd' ? patchDur(d, b, false, durTs) : raw(d, b); });
      var trKids = boxes(d, tr.h, tr.e).map(function (b) { return b.t === 'mdia' ? bytesBox('mdia', cat(mdiaKids)) : b.t === 'tkhd' ? patchDur(d, b, true, movieDur) : raw(d, b); });
      T.out = { n: n, dur: durTs / (T.ts || 1) };
      return bytesBox('trak', cat(trKids));
    });
    var moov = find(d, { h: 0, e: d.byteLength }, 'moov');
    var kids = boxes(d, moov.h, moov.e).filter(function (b) { return b.t !== 'trak' && b.t !== 'mvex'; }).map(function (b) { return b.t === 'mvhd' ? patchDur(d, b, true, maxMovie) : raw(d, b); });
    return bytesBox('moov', cat(kids.concat(traks)));
  }
  var ft = raw(d, ftyp), mdh = big ? 16 : 8;
  var m1 = moovBytes(0), start = ft.length + m1.length + mdh, m2 = moovBytes(start);
  if (m2.length !== m1.length) { start = ft.length + m2.length + mdh; m2 = moovBytes(start); }
  var head = new Uint8Array(mdh), hd = new DataView(head.buffer);
  if (big) { hd.setUint32(0, 1); head.set([109, 100, 97, 116], 4); hd.setUint32(8, Math.floor((mdatSize + 16) / 4294967296)); hd.setUint32(12, (mdatSize + 16) >>> 0); }
  else { hd.setUint32(0, mdatSize + 8); head.set([109, 100, 97, 116], 4); }
  var parts = [ft, m2, head], i = 0;
  while (i < order.length) { var s0 = order[i][0], e0 = s0 + order[i][2].size, j = i + 1; while (j < order.length && order[j][0] === e0) { e0 += order[j][2].size; j++; } parts.push(src.slice(s0, e0)); i = j; }
  return new Blob(parts, { type: 'video/mp4' });
}

function u32set(d, o, v) { d.setUint32(o, v >>> 0); }
function sane(d, moov, M) { // звичайний MP4: кадр довший за 1 с → тривалість звичайного кадру; правимо moov на місці (розміри не змінюються)
  var fixed = 0, maxMovie = 0;
  M.tracks.forEach(function (T) {
    var stbl = path(d, T.tr, ['mdia', 'minf', 'stbl']), stts = stbl && find(d, stbl, 'stts'); if (!stts) return;
    var n = u32(d, stts.h + 4), e = [], k, cnt = 0, tot = 0;
    for (k = 0; k < n; k++) e.push([u32(d, stts.h + 8 + k * 8), u32(d, stts.h + 12 + k * 8)]);
    var best = 0, med = 0; e.forEach(function (x) { if (x[0] > best && x[1] > 0) { best = x[0]; med = x[1]; } });
    var cap = Math.max(med * 8, T.ts || 1000);
    e.forEach(function (x, k2) { if (med && (x[1] > cap || x[1] === 0 && x[0] > 0 && k2 < e.length - 1)) { u32set(d, stts.h + 12 + k2 * 8, med); x[1] = med; fixed++; } cnt += x[0]; tot += x[0] * x[1]; });
    T.n = T.n || cnt; T.mdur = tot;
    var ctts = find(d, stbl, 'ctts');
    if (ctts && med) { var cn = u32(d, ctts.h + 4); for (k = 0; k < cn; k++) { var off = ctts.h + 12 + k * 8, cv = d.getInt32(off); if (Math.abs(cv) > cap) { d.setInt32(off, 0); fixed++; } } }
    var mdhd = path(d, T.tr, ['mdia', 'mdhd']), hv = d.getUint8(mdhd.h);
    if (hv) { u32set(d, mdhd.h + 24, Math.floor(tot / 4294967296)); u32set(d, mdhd.h + 28, tot); } else u32set(d, mdhd.h + 16, tot);
    var mv = Math.round(tot * M.mts / (T.ts || 1)); if (mv > maxMovie) maxMovie = mv;
    var tkhd = find(d, T.tr, 'tkhd'), tv = d.getUint8(tkhd.h);
    if (tv) { u32set(d, tkhd.h + 28, Math.floor(mv / 4294967296)); u32set(d, tkhd.h + 32, mv); } else u32set(d, tkhd.h + 20, mv);
    var elst = path(d, T.tr, ['edts', 'elst']);
    if (elst) { var ev = d.getUint8(elst.h), en = u32(d, elst.h + 4); for (k = 0; k < en; k++) { var o = elst.h + 8 + k * (ev ? 20 : 12), mt = ev ? d.getInt32(o + 12) : d.getInt32(o + 4); if (mt >= 0) { if (ev) { u32set(d, o, Math.floor(mv / 4294967296)); u32set(d, o + 4, mv); } else u32set(d, o, mv); } } }
  });
  var mvhd = M.mvhd, vv = d.getUint8(mvhd.h);
  if (vv) { u32set(d, mvhd.h + 24, Math.floor(maxMovie / 4294967296)); u32set(d, mvhd.h + 28, maxMovie); } else u32set(d, mvhd.h + 16, maxMovie);
  return fixed;
}
function info(M, frag) {
  var tr = M.tracks.map(function (t) { return { type: t.type, codec: t.codec, n: t.out ? t.out.n : t.n, dur: t.out ? +t.out.dur.toFixed(2) : +(t.mdur / (t.ts || 1)).toFixed(2) }; });
  var dur = 0; tr.forEach(function (t) { if (t.type === 'video' || t.type === 'audio') dur = Math.max(dur, t.dur); });
  return { frag: frag, dur: dur, tracks: tr };
}

self.onmessage = function (e) {
  var m = e.data || {}, blob = m.blob;
  blob.arrayBuffer().then(function (ab) {
    var d = new DataView(ab), top = boxes(d, 0, ab.byteLength), ftyp = top.filter(function (b) { return b.t === 'ftyp'; })[0], moov = top.filter(function (b) { return b.t === 'moov'; })[0];
    if (!moov) throw new Error('немає moov');
    var M = parseMoov(d, moov), frag = M.frag || top.some(function (b) { return b.t === 'moof'; });
    if (!frag) {
      var moovCopy = new DataView(ab.slice(moov.s, moov.e)), M2 = parseMoov(moovCopy, { h: 8, e: moov.e - moov.s }), nf = sane(moovCopy, null, M2), I2 = info(M2, false); I2.jumps = nf;
      if (!nf || m.op === 'probe') return self.postMessage({ id: m.id, ok: true, info: I2, blob: m.op === 'fix' ? blob : null, changed: false });
      var out2 = new Blob([blob.slice(0, moov.s), new Uint8Array(moovCopy.buffer), blob.slice(moov.e)], { type: 'video/mp4' });
      return self.postMessage({ id: m.id, ok: true, info: I2, blob: out2, changed: true });
    }
    if (m.op === 'probe') return self.postMessage({ id: m.id, ok: true, info: info(M, frag), blob: null });
    collect(d, top, M); M.tracks.forEach(retime);
    if (!M.tracks.some(function (t) { return t.type === 'video' && t.smp.length; })) throw new Error('немає кадрів');
    var out = build(d, M, ftyp || { s: 0, e: 0 }, blob);
    var I3 = info(M, true); I3.jumps = M.tracks.reduce(function (a, t) { return a + (t.jumps || 0); }, 0);
    self.postMessage({ id: m.id, ok: true, blob: out, info: I3, changed: true });
  }).catch(function (err) { self.postMessage({ id: m.id, ok: false, error: String(err && err.message || err) }); });
};
