/* Racing Art · Pit Wall 0.12 — запис Спотера у фоновому потоці.
   Кадри камери (MediaStreamTrackProcessor) → OffscreenCanvas (поворот, зум, водяний знак) →
   апаратний H.264 (WebCodecs VideoEncoder) → MP4 (mp4-muxer). Головний потік у запис не втручається,
   тому підвисання інтерфейсу більше не дають «смикання» у відео. Запис «до натискання» —
   кільцевий буфер уже закодованих кадрів (один кодер, ключовий кадр щосекунди). */
importScripts('mp4-muxer.js');

var V = {
  rd: null, ard: null, enc: null, aenc: null, cfg: null, codec: '', dc: null, adc: null, acodec: '', arate: 0, ach: 0,
  cv: null, x: null, W: 0, H: 0, rot: 0, dz: 1, mirror: false, long: 1920, fps: 30, bps: 8e6,
  wm: null, wmW: 0, wmH: 0, pre: true, preMs: 3000, ring: [], aring: [], lastKey: -1e12, forceKey: true,
  rec: null, newest: 0, dropped: 0, frames: 0, closed: false, reconf: false, busy: false
};

function post(m, tr) { try { self.postMessage(m, tr || []); } catch (e) {} }
function fail(why) { post({ t: 'fail', why: String(why && why.message || why) }); }

var AVC = ['avc1.640033', 'avc1.64002A', 'avc1.640028', 'avc1.4D4033', 'avc1.4D402A', 'avc1.4D4028', 'avc1.42E033', 'avc1.42E02A', 'avc1.42E01F'];
function pickCodec(W, H) {
  var tries = [], i = 0;
  ['prefer-hardware', 'no-preference'].forEach(function (hw) { AVC.forEach(function (c) { tries.push({ codec: c, width: W, height: H, bitrate: V.bps, framerate: V.fps, hardwareAcceleration: hw, avc: { format: 'avc' }, latencyMode: 'quality', bitrateMode: 'variable' }); }); });
  function next() {
    if (i >= tries.length) return Promise.reject(new Error('H.264 недоступний'));
    var c = tries[i++];
    return VideoEncoder.isConfigSupported(c).then(function (r) { return r.supported ? r.config : next(); }, next);
  }
  return next();
}
function dims(fw, fh) {
  var s = Math.min(1, V.long / Math.max(fw, fh)), dw = Math.round(fw * s / 2) * 2, dh = Math.round(fh * s / 2) * 2;
  return V.rot ? { dw: dw, dh: dh, W: dh, H: dw } : { dw: dw, dh: dh, W: dw, H: dh };
}

function mkEnc(W, H) {
  V.busy = true;
  return pickCodec(W, H).then(function (cfg) {
    if (V.enc) try { V.enc.close(); } catch (e) {}
    V.cfg = cfg; V.codec = cfg.codec; V.dc = null; V.ring = []; V.forceKey = true;
    V.enc = new VideoEncoder({ output: onChunk, error: function (e) { fail(e); } });
    V.enc.configure(cfg);
    V.W = W; V.H = H; V.cv = new OffscreenCanvas(W, H); V.x = V.cv.getContext('2d', { alpha: false });
    V.busy = false;
    post({ t: 'size', W: W, H: H, codec: cfg.codec });
  }).catch(function (e) { V.busy = false; fail(e); });
}

function active() { return !!(V.rec || V.pre); }

function onFrame(f) {
  V.frames++;
  if (V.busy || V.closed) { f.close(); return; }
  var fw = f.displayWidth, fh = f.displayHeight, d = dims(fw, fh);
  if (!V.enc || d.W !== V.W || d.H !== V.H || V.reconf) {
    V.reconf = false;
    if (V.rec) { // поворот під час запису не міняємо: кадр лишається в тому ж розмірі
      if (d.W !== V.W || d.H !== V.H) { d = V.rot ? { dw: V.H, dh: V.W, W: V.W, H: V.H } : { dw: V.W, dh: V.H, W: V.W, H: V.H }; }
    } else { f.close(); mkEnc(d.W, d.H); return; }
  }
  if (!active()) { f.close(); return; } // кодер готовий, але без запису «до натискання» кадри не кодуємо
  if (V.enc.encodeQueueSize > 4) { V.dropped++; f.close(); return; } // кодер не встигає — краще пропустити кадр, ніж накопичити затримку
  var x = V.x, W = V.W, H = V.H, z = V.dz || 1, sw = fw / z, sh = fh / z;
  x.save();
  if (V.rot === 90) { x.translate(0, H); x.rotate(-Math.PI / 2); }
  else if (V.rot === -90) { x.translate(W, 0); x.rotate(Math.PI / 2); }
  x.drawImage(f, (fw - sw) / 2, (fh - sh) / 2, sw, sh, 0, 0, V.rot ? H : W, V.rot ? W : H);
  x.restore();
  if (V.wm && V.wmW === W && V.wmH === H) x.drawImage(V.wm, 0, 0);
  var du = f.duration || Math.round(1e6 / V.fps), raw = f.timestamp, ts;
  // 0.18: годинник камери може «стрибнути» (інше джерело часу, сон, перезапуск) — тримаємо мітки рівними
  if (V.lastRaw != null) { var gap = raw - V.lastRaw; if (gap <= 0 || gap > 1e6) { V.tOff = (V.tOff || 0) + (V.lastTs + du) - (raw + (V.tOff || 0)); V.jumps = (V.jumps || 0) + 1; } }
  ts = raw + (V.tOff || 0); V.lastRaw = raw; V.lastTs = ts;
  if (V.vClk == null) V.vClk = ts - performance.now() * 1000;
  f.close();
  var vf = new VideoFrame(V.cv, { timestamp: ts, duration: du });
  var key = V.forceKey || ts - V.lastKey >= 1e6;
  if (key) { V.lastKey = ts; V.forceKey = false; }
  try { V.enc.encode(vf, { keyFrame: key }); } catch (e) { fail(e); }
  vf.close();
  if (ts > V.newest) V.newest = ts;
}

function onChunk(ch, meta) {
  if (meta && meta.decoderConfig) V.dc = meta.decoderConfig;
  var it = { c: ch, ts: ch.timestamp, key: ch.type === 'key', dc: V.dc };
  var R = V.rec;
  if (R && ch.timestamp >= R.base && ch.timestamp <= R.until) { addV(R, it); return; }
  if (!V.pre) return;
  V.ring.push(it); trimRing();
}
function trimRing() {
  var cut = V.newest - V.preMs * 1000, k = -1, i;
  for (i = 0; i < V.ring.length; i++) if (V.ring[i].key && V.ring[i].ts <= cut) k = i;
  if (k > 0) V.ring.splice(0, k);
  var acut = cut - 1.5e6; while (V.aring.length && V.aring[0].ts < acut) V.aring.shift();
}

function addV(R, it) {
  if (!R.vfirst) { if (!it.key) return; R.vfirst = true; }
  R.mux.addVideoChunk(it.c, R.vmeta ? undefined : { decoderConfig: it.dc || V.dc }, it.ts - R.base);
  R.vmeta = true; R.vn++; R.last = Math.max(R.last, it.ts);
}
function addA(R, it) {
  if (!R.audio || it.ts < R.base) return;
  R.mux.addAudioChunk(it.c, R.ameta ? undefined : { decoderConfig: it.dc || V.adc }, it.ts - R.base);
  R.ameta = true; R.an++;
}

/* звук */
function audioPump() {
  if (!V.ard) return;
  V.ard.read().then(function (r) {
    if (r.done) return;
    var a = r.value;
    if (V.closed) { a.close(); return; }
    if (V.aClk == null) V.aClk = a.timestamp - performance.now() * 1000;
    if (!V.aenc && !V.aBusy) aSetup(a.sampleRate, a.numberOfChannels);
    if (!active()) { a.close(); return audioPump(); }
    if (V.aenc && V.aenc.state === 'configured') { try { V.aenc.encode(a); } catch (e) {} }
    a.close(); audioPump();
  }).catch(function () {});
}
function aSetup(rate, ch) {
  V.aBusy = true;
  var c1 = { codec: 'mp4a.40.2', sampleRate: rate, numberOfChannels: ch, bitrate: 128000 }, c2 = { codec: 'opus', sampleRate: rate, numberOfChannels: ch, bitrate: 128000 };
  AudioEncoder.isConfigSupported(c1).then(function (r) { if (r.supported) return [c1, 'aac']; return AudioEncoder.isConfigSupported(c2).then(function (q) { return q.supported ? [c2, 'opus'] : null; }); })
    .then(function (p) {
      post({ t: 'dbg', s: 'audio cfg ' + (p ? p[1] + ' ' + rate + 'Hz ch' + ch : 'none') });
      post({ t: 'aud', ok: !!p, codec: p ? p[1] : '' });
      if (!p) { V.ard = null; return; }
      V.aenc = new AudioEncoder({ output: function (ch, meta) {
        if (meta && meta.decoderConfig) V.adc = meta.decoderConfig;
        if (V.vClk == null || V.aClk == null) return; // поки немає жодного кадру камери — звуку нема до чого прив'язати
        var du = ch.duration || 20000, t0 = ch.timestamp + (V.vClk - V.aClk) + (V.aOff || 0);
        if (V.aLast != null && (t0 <= V.aLast || t0 - V.aLast > 1e6)) { V.aOff = (V.aOff || 0) + (V.aLast + du) - t0; t0 = V.aLast + du; }
        V.aLast = t0;
        var it = { c: ch, ts: t0, dc: V.adc }, R = V.rec;
        if (R && it.ts <= R.until) addA(R, it); else if (V.pre) { V.aring.push(it); trimRing(); }
      }, error: function (e) { post({ t: 'dbg', s: 'audio error ' + (e && e.message) }); post({ t: 'aud', ok: false }); V.aenc = null; V.acodec = ''; } });
      V.aenc.configure(p[0]); V.acodec = p[1]; V.arate = p[0].sampleRate; V.ach = ch;
    }).catch(function () { V.ard = null; });
}

function videoPump() {
  V.rd.read().then(function (r) { if (r.done || V.closed) return; onFrame(r.value); videoPump(); }).catch(function (e) { if (!V.closed) fail(e); });
}

function startRec(m) {
  if (V.rec || !V.enc) return post({ t: 'started', ok: false });
  var base = null, i;
  if (V.pre && m.pre) { var cut = V.newest - m.pre * 1000; for (i = 0; i < V.ring.length; i++) if (V.ring[i].key && (base === null || V.ring[i].ts <= cut)) base = V.ring[i].ts; }
  var parts = [], len = 0;
  var tgt = new Mp4Muxer.StreamTarget({ onData: function (data, pos) {
    if (pos === len) { parts.push(data.slice()); len += data.byteLength; return; }
    var off = 0, k, p, s, e; // дописування заголовка mdat у вже записані байти
    for (k = 0; k < parts.length; k++) {
      p = parts[k]; s = Math.max(pos, off); e = Math.min(pos + data.byteLength, off + p.byteLength);
      if (s < e) p.set(data.subarray(s - pos, e - pos), s - off);
      off += p.byteLength;
    }
    if (pos + data.byteLength > len) { var tail = data.slice(len - pos); parts.push(tail); len += tail.byteLength; }
  } });
  var audio = !!(V.aenc && V.acodec);
  var mux = new Mp4Muxer.Muxer({ target: tgt, fastStart: false, firstTimestampBehavior: 'cross-track-offset',
    video: { codec: 'avc', width: V.W, height: V.H, frameRate: V.fps },
    audio: audio ? { codec: V.acodec, sampleRate: V.arate, numberOfChannels: V.ach } : undefined });
  var R = { mux: mux, parts: parts, base: base === null ? V.newest + 1 : base, until: 1e15, vfirst: false, vmeta: false, ameta: false, vn: 0, an: 0, audio: audio, last: 0, t0: m.t0 };
  if (base === null) V.forceKey = true;
  V.rec = R;
  if (base !== null) {
    V.ring.forEach(function (it) { if (it.ts >= base) addV(R, it); });
    V.aring.forEach(function (it) { addA(R, it); });
  }
  V.ring = []; V.aring = [];
  post({ t: 'started', ok: true, pre: base === null ? 0 : Math.max(0, Math.round((V.newest - base) / 1000)), W: V.W, H: V.H, codec: V.codec, audio: audio ? V.acodec : '' });
}

function stopRec(m) {
  var R = V.rec; if (!R) return post({ t: 'done', ok: false });
  R.until = V.newest;
  var fl = [V.enc ? V.enc.flush().catch(function () {}) : null, V.aenc ? V.aenc.flush().catch(function () {}) : null];
  Promise.all(fl).then(function () {
    V.rec = null; V.forceKey = true;
    if (m.save === false || !R.vfirst) return post({ t: 'done', ok: false });
    try { R.mux.finalize(); } catch (e) { return post({ t: 'done', ok: false, why: String(e) }); }
    var blob = new Blob(R.parts, { type: 'video/mp4' });
    var tw = 320, th = Math.round(320 * V.H / V.W), tc = new OffscreenCanvas(tw, th);
    tc.getContext('2d').drawImage(V.cv, 0, 0, tw, th);
    tc.convertToBlob({ type: 'image/jpeg', quality: 0.7 }).catch(function () { return null; }).then(function (thumb) {
      post({ t: 'done', ok: true, blob: blob, thumb: thumb, dur: Math.round((R.last - R.base) / 1000) + Math.round(1000 / V.fps), W: V.W, H: V.H, land: V.W > V.H, dropped: V.dropped, codec: V.codec, audio: R.audio ? V.acodec : '', vn: R.vn, an: R.an, jumps: V.jumps || 0 });
      V.dropped = 0;
    });
  });
}

self.onmessage = function (e) {
  var m = e.data || {};
  if (m.t === 'init') {
    if (!self.VideoEncoder || !self.OffscreenCanvas || !self.VideoFrame) return fail('WebCodecs недоступний');
    V.long = m.long || 1920; V.fps = m.fps || 30; V.bps = m.bps || 8e6; V.rot = m.rot || 0; V.dz = m.dz || 1; V.pre = !!m.pre; V.preMs = m.preMs || 3000;
    V.rd = m.v.getReader(); V.ard = m.a ? m.a.getReader() : null;
    post({ t: 'dbg', s: 'audio stream=' + !!m.a + ' AudioEncoder=' + !!self.AudioEncoder });
    videoPump(); if (V.ard && self.AudioEncoder) audioPump(); else post({ t: 'aud', ok: false, codec: '' });
    setInterval(function () { post({ t: 'stat', frames: V.frames }); }, 1000);
    post({ t: 'ready' });
  } else if (m.t === 'opt') {
    if (m.rot != null && m.rot !== V.rot) { V.rot = m.rot; if (!V.rec) V.reconf = true; }
    if (m.dz != null) V.dz = m.dz;
    if (m.pre != null) { V.pre = !!m.pre; if (!V.pre) { V.ring = []; V.aring = []; } }
    if (m.bps && m.bps !== V.bps) { V.bps = m.bps; V.fps = m.fps || V.fps; V.long = m.long || V.long; if (!V.rec) V.reconf = true; }
  } else if (m.t === 'wm') {
    if (V.wm && V.wm.close) try { V.wm.close(); } catch (x) {}
    V.wm = m.bmp; V.wmW = m.W; V.wmH = m.H;
  } else if (m.t === 'start') startRec(m);
  else if (m.t === 'stop') stopRec(m);
  else if (m.t === 'close') {
    V.closed = true; try { V.rd && V.rd.cancel(); } catch (x) {} try { V.ard && V.ard.cancel(); } catch (x) {}
    try { V.enc && V.enc.close(); } catch (x) {} try { V.aenc && V.aenc.close(); } catch (x) {}
    self.close();
  }
};
