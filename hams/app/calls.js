/* همس للويب — المكالمات الصوتية (v0.10)
   الصوت مباشر بين الجهازين (WebRTC)، وبدء المكالمة يمر داخل قناة التشفير نفسها ومعه بصمة مفتاح الصوت. */
"use strict";
window.HamsCalls = function (api) {
  const RING_MS = 45000, CONNECT_MS = 25000, ID = /^[0-9a-f]{32}$/;
  const supported = !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  let c = null; // {id, peer, out, phase, since, muted, weak, end}
  let pc = null, mic = null, chan = null, offer = "", timers = [], ringer = null, ice = null, iceAt = 0;
  const seen = [];
  const audio = document.createElement("audio");
  audio.autoplay = true; audio.setAttribute("playsinline", "");

  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const live = (id) => (c && c.id === id && c.phase !== "ended" ? c : null);
  const set = (o) => { Object.assign(c, o); api.changed(); };
  const remember = (id) => { if (seen.includes(id)) return false; seen.push(id); if (seen.length > 60) seen.shift(); return true; };
  const busy = () => !!c && c.phase !== "ended";
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");

  // ---------- النغمات ----------
  let actx = null;
  function tone(kind) {
    clearInterval(ringer); ringer = null;
    if (navigator.vibrate) try { navigator.vibrate(0); } catch (e) {}
    if (!kind) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) { return; }
    const beep = (f, at, len, vol) => {
      const o = actx.createOscillator(), g = actx.createGain(), s = actx.currentTime + at;
      o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .03);
      g.gain.setValueAtTime(vol, s + len - .05); g.gain.linearRampToValueAtTime(0, s + len);
      o.connect(g).connect(actx.destination); o.start(s); o.stop(s + len);
    };
    const go = kind === "in"
      ? () => { [0, .25, .5].forEach((x, i) => beep([660, 880, 990][i], x, .22, .18)); if (navigator.vibrate) try { navigator.vibrate([500, 300, 500]); } catch (e) {} }
      : () => beep(425, 0, 1, .06);
    go(); ringer = setInterval(go, kind === "in" ? 2200 : 4000);
  }

  // ---------- الربط ----------
  async function servers() {
    const basic = [{ urls: "stun:stun.cloudflare.com:3478" }];
    if (ice && Date.now() - iceAt < 45 * 60000) return basic.concat(ice);
    const r = await Promise.race([api.turn(), new Promise((ok) => setTimeout(ok, 4000))]);
    if (r && Array.isArray(r.ice) && r.ice.length) { ice = r.ice; iceAt = Date.now(); return basic.concat(ice); }
    return basic;
  }
  async function build(id) {
    const [srv, stream] = await Promise.all([servers(), mic || navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })]);
    if (!live(id)) { if (stream !== mic) stream.getTracks().forEach((x) => x.stop()); throw new Error("gone"); }
    mic = stream;
    const p = new RTCPeerConnection({ iceServers: srv, bundlePolicy: "max-bundle" });
    pc = p;
    stream.getTracks().forEach((x) => { x.enabled = !c.muted; p.addTrack(x, stream); });
    p.ontrack = (e) => { audio.srcObject = e.streams[0] || new MediaStream([e.track]); audio.play().catch(() => {}); };
    p.ondatachannel = (e) => listen(id, e.channel);
    p.oniceconnectionstatechange = () => onIce(id, p);
    if (c.out) listen(id, p.createDataChannel("c"));
    return p;
  }
  function listen(id, d) { chan = d; d.onmessage = (e) => { const v = typeof e.data === "string" ? e.data : new TextDecoder().decode(e.data); if (v === "bye" && live(id)) remoteEnd(""); }; }
  // وصف واحد كامل بعد جمع العناوين (أو 2.5 ثانية) بدل عشرات الرسائل
  const gathered = (p) => new Promise((ok) => {
    if (p.iceGatheringState === "complete") return ok();
    p.addEventListener("icegatheringstatechange", () => p.iceGatheringState === "complete" && ok());
    setTimeout(ok, 2500);
  });
  function onIce(id, p) {
    if (!live(id) || p !== pc) return;
    const s = p.iceConnectionState;
    if (s === "connected" || s === "completed") {
      if (c.phase !== "active") { clear(); tone(null); set({ phase: "active", since: Date.now() }); api.log(c.peer, c.out, "ok", 0, Date.now(), id); }
      else if (c.weak) set({ weak: false });
    } else if (s === "disconnected" && c.phase === "active") {
      set({ weak: true }); later(() => live(id) && c.weak && finish("ok", "lost", true), 15000);
    } else if (s === "failed") {
      if (c.phase === "active") finish("ok", "lost", true); else if (c.phase === "connecting") finish("fail", "fail", true);
    }
  }
  const connectTimeout = (id) => later(() => live(id) && c.phase === "connecting" && finish("fail", "fail", true), CONNECT_MS);

  // ---------- أفعال المستخدم ----------
  async function start(peer) {
    if (busy()) return;
    clear(); release();
    const id = newId(); remember(id);
    c = { id, peer, out: true, phase: "calling", since: 0, muted: false, weak: false, end: "" };
    api.changed(); api.pollSoon();
    later(() => live(id) && (c.phase === "calling" || c.phase === "ringing") && finish("noanswer", "noanswer", true), RING_MS);
    try {
      const p = await build(id);
      await p.setLocalDescription(await p.createOffer());
      await gathered(p);
      if (!live(id) || p !== pc) return;
      if (!(await api.send(peer, { c: id, a: "offer", s: p.localDescription.sdp, ts: Date.now() }, true)) && live(id)) finish("fail", "fail", false);
    } catch (e) { if (live(id)) finish("fail", e && e.name === "NotAllowedError" ? "mic" : "fail", true); }
  }
  async function answer() {
    if (!c || c.phase !== "incoming") return;
    const id = c.id; clear(); tone(null);
    set({ phase: "connecting" }); api.pollSoon(); connectTimeout(id);
    try {
      audio.play().catch(() => {}); // داخل ضغطة المستخدم (شرط سفاري)
      const p = await build(id);
      await p.setRemoteDescription({ type: "offer", sdp: offer });
      await p.setLocalDescription(await p.createAnswer());
      await gathered(p);
      if (!live(id) || p !== pc) return;
      if (!(await api.send(c.peer, { c: id, a: "answer", s: p.localDescription.sdp, ts: Date.now() }, false)) && live(id)) finish("fail", "fail", false);
    } catch (e) { if (live(id)) finish("fail", e && e.name === "NotAllowedError" ? "mic" : "fail", true); }
  }
  function hangup() {
    if (!c) return;
    if (c.phase === "incoming") finish("declined", "declined", true, "declined");
    else if (c.phase === "calling" || c.phase === "ringing") finish("cancel", "ended", true, "cancel");
    else if (c.phase !== "ended") finish("ok", "ended", true);
    else { c = null; api.changed(); }
  }
  function mute() { if (!c) return; if (mic) mic.getTracks().forEach((x) => { x.enabled = c.muted; }); set({ muted: !c.muted }); }

  // ---------- إشارات الطرف الآخر ----------
  function signal(peer, j) {
    const id = String(j.c || ""); if (!ID.test(id)) return;
    const mine = live(id) && c.peer === peer;
    if (j.a === "offer") return onOffer(peer, id, j);
    if (j.a === "ring" && mine && c.phase === "calling") { set({ phase: "ringing" }); tone("out"); }
    else if (j.a === "answer" && mine && c.out && pc && (c.phase === "calling" || c.phase === "ringing")) {
      const s = String(j.s || ""); if (s.length < 20 || s.length > 24000) return;
      clear(); tone(null); set({ phase: "connecting" }); connectTimeout(id);
      pc.setRemoteDescription({ type: "answer", sdp: s }).catch(() => live(id) && finish("fail", "fail", true));
    } else if (j.a === "end") { if (mine) remoteEnd(String(j.r || "")); else remember(id); }
  }
  function remoteEnd(r) {
    if (c.phase === "incoming") finish("missed", "missed", false);
    else if (c.phase === "active" || c.phase === "connecting") finish("ok", "ended", false);
    else if (r === "busy" || r === "declined") finish(r, r, false);
    else finish("noanswer", "noanswer", false);
  }
  function onOffer(peer, id, j) {
    if (!remember(id)) return;
    const s = String(j.s || ""), ts = +j.ts || 0; if (s.length < 20 || s.length > 24000) return;
    if (!supported || Math.abs(Date.now() - ts) > RING_MS + 20000) return api.log(peer, false, "missed", 0, ts, id);
    if (busy()) {
      const crossed = c.peer === peer && c.out && (c.phase === "calling" || c.phase === "ringing");
      if (!crossed) { api.send(peer, { c: id, a: "end", r: "busy" }, false); return api.log(peer, false, "missed", 0, ts, id); }
      if (api.first(peer)) return; // اتصلنا ببعضنا معاً: القاعدة نفسها عند الطرفين تقرر أي مكالمة تبقى
      clear(); tone(null); closePeer(); offer = s;
      c = { id, peer, out: false, phase: "incoming", since: 0, muted: c.muted, weak: false, end: "" };
      answer(); return; // بلا انتظار: الاستدعاء من داخل طابور التشفير
    }
    clear(); release(); offer = s;
    c = { id, peer, out: false, phase: "incoming", since: 0, muted: false, weak: false, end: "" };
    api.log(peer, false, "missed", 0, ts, id);
    api.send(peer, { c: id, a: "ring" }, false);
    if (!api.muted(peer)) tone("in");
    api.changed(); api.pollSoon();
    later(() => live(id) && c.phase === "incoming" && finish("missed", "missed", false), RING_MS);
  }

  // ---------- النهاية ----------
  function finish(result, text, tell, reason) {
    if (!busy()) return;
    clear(); tone(null);
    const was = c.phase, me = c;
    if (tell) {
      try { if (chan && chan.readyState === "open") chan.send("bye"); } catch (e) {}
      api.send(c.peer, { c: c.id, a: "end", r: reason || "" }, c.out && (was === "calling" || was === "ringing"));
    }
    const dur = c.since ? Date.now() - c.since : 0;
    api.log(c.peer, c.out, result === "ok" && !dur ? "fail" : result, dur, Date.now(), c.id);
    set({ phase: "ended", end: text, weak: false });
    later(release, 250);
    later(() => { if (c === me) { c = null; api.changed(); } }, text === "mic" ? 4000 : 1800);
  }
  function closePeer() { try { if (chan) chan.onmessage = null; if (pc) { pc.oniceconnectionstatechange = null; pc.close(); } } catch (e) {} pc = null; chan = null; }
  function release() { closePeer(); if (mic) mic.getTracks().forEach((x) => x.stop()); mic = null; audio.srcObject = null; offer = ""; }

  return { supported, start, answer, hangup, mute, signal, get state() { return c; }, busy, hurry: () => busy() && c.phase !== "active" };
};
